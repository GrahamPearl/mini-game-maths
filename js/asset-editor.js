/* =========================================================
   10. CRAFTPIX & CAPS ASSET DROP-IN EDITOR
========================================================= */
function detectSlotFromFilename(filename) {
  const clean = filename.toLowerCase().replace(/\.[^/.]+$/, '');
  if (/(plus|add|\+)/.test(clean)) return 'op_add';
  if (/(minus|sub|-)/.test(clean) && !/num/.test(clean)) return 'op_sub';
  if (/(mult|times|x)/.test(clean) && !/box|text/.test(clean)) return 'op_mul';
  if (/(div|divide)/.test(clean)) return 'op_div';
  if (/(equal|eq|=)/.test(clean)) return 'op_eq';
  if (/circle/.test(clean)) return 'pat_circle';
  if (/square/.test(clean)) return 'pat_square';
  if (/tri/.test(clean)) return 'pat_tri';
  if (/clock/.test(clean)) return 'meas_clock';
  if (/ruler/.test(clean)) return 'meas_ruler';
  if (/apple/.test(clean)) return 'data_apple';
  if (/banana/.test(clean)) return 'data_banana';
  if (/car/.test(clean)) return 'data_car';
  if (/rabbit|bunny|mascot|character/.test(clean)) {
    if (/happy|win|celebrat|joy/.test(clean)) return 'rabbit_happy';
    if (/think|count|wonder/.test(clean)) return 'rabbit_thinking';
    if (/point|hint|help/.test(clean)) return 'rabbit_pointing';
    return 'rabbit_idle';
  }
  if (/star/.test(clean)) return 'icon_star';
  if (/trophy|cup|medal/.test(clean)) return 'icon_trophy';
  if (/bg|background|meadow|forest|sky/.test(clean)) return 'bg_main';
  const numMatch = clean.match(/(?:^|[^0-9])(20|1[0-9]|[0-9])(?:[^0-9]|$)/);
  if (numMatch) return `num_${parseInt(numMatch[1], 10)}`;
  return null;
}

function renderAssetGrid() {
  const grid = $('assetGrid');
  grid.innerHTML = '';
  let mapped = 0;

  ASSET_SLOTS.forEach(slot => {
    const hasImg = !!assets[slot.key];
    if (hasImg) mapped += 1;
    const card = document.createElement('div');
    card.className = `asset-slot ${hasImg ? 'mapped' : ''}`;
    card.innerHTML = `
      <div>${slot.label}</div>
      <div class="asset-preview">
        ${hasImg ? `<img src="${assets[slot.key]}" alt="${slot.label}" />` : `<span style="font-size:1.3rem;">${slot.fallback}</span>`}
      </div>
      <label style="cursor:pointer; color:#2563eb; text-decoration:underline; font-size:0.74rem;">
        ${hasImg ? 'Replace' : 'Upload'}
        <input type="file" accept="image/*" data-slot="${slot.key}" style="display:none;" />
      </label>
    `;
    grid.appendChild(card);
  });

  $('mappedCount').textContent = mapped;

  grid.querySelectorAll('input[type="file"]').forEach(inp => {
    inp.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        assets[e.target.dataset.slot] = reader.result;
        saveAssets();
      };
      reader.readAsDataURL(file);
    });
  });
}

function saveAssets() {
  try { localStorage.setItem(STORAGE_ASSETS, JSON.stringify(assets)); } catch (e) {}
  applyBackgroundAsset();
  renderAssetGrid();
  updateStatChips();
  renderEquationStage();
  setMascot('idle');
}

function handleBulkFiles(fileList) {
  const files = Array.from(fileList);
  if (!files.length) return;
  let remaining = files.length;
  files.forEach(file => {
    const slotKey = detectSlotFromFilename(file.name);
    if (!slotKey) {
      remaining -= 1;
      if (remaining === 0) saveAssets();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      assets[slotKey] = reader.result;
      remaining -= 1;
      if (remaining === 0) saveAssets();
    };
    reader.readAsDataURL(file);
  });
}

$('dropZone').addEventListener('click', () => $('assetFileInput').click());
$('assetFileInput').addEventListener('change', (e) => handleBulkFiles(e.target.files));
$('dropZone').addEventListener('dragover', (e) => { e.preventDefault(); $('dropZone').classList.add('dragover'); });
$('dropZone').addEventListener('dragleave', () => $('dropZone').classList.remove('dragover'));
$('dropZone').addEventListener('drop', (e) => { e.preventDefault(); $('dropZone').classList.remove('dragover'); handleBulkFiles(e.dataTransfer.files); });
$('btnOpenAssets').addEventListener('click', () => { renderAssetGrid(); $('assetModal').classList.add('open'); });
$('btnCloseAssets').addEventListener('click', () => $('assetModal').classList.remove('open'));
$('btnClearAssets').addEventListener('click', () => { assets = {}; localStorage.removeItem(STORAGE_ASSETS); saveAssets(); });
