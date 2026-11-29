/* =========================================================
   3. SA CAPS VISUAL GENERATORS (CLOCKS, RULERS, CHARTS, SHAPES)
========================================================= */
function buildClockSVG(hour12, minute) {
  const hAngle = ((hour12 % 12) + minute / 60) * 30 - 90;
  const mAngle = minute * 6 - 90;
  const hx = 80 + 36 * Math.cos((hAngle * Math.PI) / 180);
  const hy = 80 + 36 * Math.sin((hAngle * Math.PI) / 180);
  const mx = 80 + 54 * Math.cos((mAngle * Math.PI) / 180);
  const my = 80 + 54 * Math.sin((mAngle * Math.PI) / 180);

  let ticks = '';
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 - 90) * (Math.PI / 180);
    const isMajor = i % 5 === 0;
    const r1 = isMajor ? 64 : 68;
    const r2 = 72;
    ticks += `<line x1="${80 + r1 * Math.cos(a)}" y1="${80 + r1 * Math.sin(a)}" x2="${80 + r2 * Math.cos(a)}" y2="${80 + r2 * Math.sin(a)}" stroke="${isMajor ? '#1e293b' : '#94a3b8'}" stroke-width="${isMajor ? 2.5 : 1}" />`;
  }

  let nums = '';
  for (let n = 1; n <= 12; n++) {
    const a = (n * 30 - 90) * (Math.PI / 180);
    const nx = 80 + 52 * Math.cos(a);
    const ny = 80 + 52 * Math.sin(a) + 4;
    nums += `<text x="${nx}" y="${ny}" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">${n}</text>`;
  }

  return `
    <svg width="150" height="150" viewBox="0 0 160 160" aria-label="Analogue Clock">
      <circle cx="80" cy="80" r="75" fill="#ffffff" stroke="#0284c7" stroke-width="5" />
      ${ticks}
      ${nums}
      <line x1="80" y1="80" x2="${hx}" y2="${hy}" stroke="#0f172a" stroke-width="5.5" stroke-linecap="round" />
      <line x1="80" y1="80" x2="${mx}" y2="${my}" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round" />
      <circle cx="80" cy="80" r="4.5" fill="#f97316" />
    </svg>
    <div style="font-size:0.78rem; color:#475569; font-weight:700;">Short black hand = Hour · Long red hand = Minutes</div>
  `;
}

function buildBlockRulerSVG(blocksCount, itemLabel) {
  let blocks = '';
  for (let i = 0; i < blocksCount; i++) {
    const fill = i % 2 === 0 ? '#38bdf8' : '#7dd3fc';
    blocks += `<rect x="${20 + i * 28}" y="46" width="26" height="22" rx="4" fill="${fill}" stroke="#0284c7" stroke-width="2" />`;
  }
  const barW = blocksCount * 28;
  return `
    <svg width="100%" height="84" viewBox="0 0 360 84" style="max-width:360px;">
      <rect x="20" y="16" width="${barW}" height="18" rx="9" fill="#fb923c" stroke="#c2410c" stroke-width="2" />
      <polygon points="${20 + barW},16 ${34 + barW},25 ${20 + barW},34" fill="#fde047" stroke="#c2410c" stroke-width="1.5" />
      <text x="24" y="29" font-size="11" font-weight="800" fill="#fff">${itemLabel}</text>
      ${blocks}
    </svg>
  `;
}

function buildMetricRulerSVG(cmVal, maxCm = 15) {
  const scale = 300 / maxCm;
  let ticks = '';
  for (let i = 0; i <= maxCm; i++) {
    const x = 25 + i * scale;
    ticks += `<line x1="${x}" y1="42" x2="${x}" y2="58" stroke="#0f172a" stroke-width="2" />`;
    ticks += `<text x="${x}" y="72" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">${i}</text>`;
  }
  return `
    <svg width="100%" height="84" viewBox="0 0 350 84" style="max-width:360px;">
      <rect x="25" y="14" width="${cmVal * scale}" height="18" rx="5" fill="#22c55e" stroke="#15803d" stroke-width="2" />
      <rect x="18" y="42" width="314" height="36" rx="6" fill="#fef08a" stroke="#ca8a04" stroke-width="2" />
      ${ticks}
    </svg>
  `;
}

function buildBeakerSVG(mlVal, maxMl = 1000) {
  const fillH = Math.round((mlVal / maxMl) * 90);
  const yTop = 105 - fillH;
  let marks = '';
  const steps = maxMl === 1000 ? [250, 500, 750, 1000] : [200, 400, 600, 800, 1000];
  steps.forEach(v => {
    const y = 105 - (v / maxMl) * 90;
    marks += `<line x1="65" y1="${y}" x2="82" y2="${y}" stroke="#0f172a" stroke-width="2" />`;
    marks += `<text x="87" y="${y + 4}" font-size="10" font-weight="800" fill="#0f172a">${v} ml</text>`;
  });
  return `
    <svg width="170" height="120" viewBox="0 0 170 120">
      <rect x="35" y="${yTop}" width="45" height="${fillH}" fill="#38bdf8" opacity="0.85" />
      <rect x="35" y="15" width="45" height="90" rx="4" fill="none" stroke="#1e293b" stroke-width="3" />
      ${marks}
    </svg>
  `;
}

function buildPictographHTML(rows, scale = 1, unitName = 'item') {
  const trs = rows.map(r => {
    const countIcons = Math.round(r.val / scale);
    const icons = Array.from({ length: countIcons }, () => r.icon).join('');
    return `<tr><td>${r.label}</td><td>${icons}</td></tr>`;
  }).join('');
  return `
    <div style="width:100%;">
      <div style="display:flex; justify-content:flex-end; margin-bottom:6px;">
        <span class="key-badge">Key: 1 ${rows[0].icon} = ${scale} ${unitName}${scale > 1 ? 's' : ''}</span>
      </div>
      <table class="picto-table">${trs}</table>
    </div>
  `;
}

/* =========================================================
   3b. SA CAPS SPACE & SHAPE (GEOMETRY) VISUAL SVG HELPERS
========================================================= */
function buildGeometrySVG(kind, opts = {}) {
  const svgWrap = (inner, w = 220, h = 155) =>
    `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="max-width:100%;">${inner}</svg>`;

  switch (kind) {
    case 'circle':
      return svgWrap(`<circle cx="110" cy="78" r="54" fill="#fca5a5" stroke="#dc2626" stroke-width="4" />`);
    case 'triangle':
      return svgWrap(`<polygon points="110,20 46,132 174,132" fill="#fde047" stroke="#ca8a04" stroke-width="4" stroke-linejoin="round" />`);
    case 'square':
      return svgWrap(`<rect x="56" y="24" width="108" height="108" fill="#93c5fd" stroke="#2563eb" stroke-width="4" />`);
    case 'rectangle':
      return svgWrap(`
        <rect x="36" y="38" width="148" height="80" fill="#86efac" stroke="#16a34a" stroke-width="4" />
        ${opts.topLbl ? `<text x="110" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${opts.topLbl}</text>` : ''}
        ${opts.sideLbl ? `<text x="192" y="82" text-anchor="start" font-size="13" font-weight="800" fill="#0f172a">${opts.sideLbl}</text>` : ''}
      `, 245, 155);
    case 'pentagon':
      return svgWrap(`<polygon points="110,18 172,62 148,134 72,134 48,62" fill="#d8b4fe" stroke="#7e22ce" stroke-width="4" stroke-linejoin="round" />`);
    case 'hexagon':
      return svgWrap(`<polygon points="76,22 144,22 178,78 144,134 76,134 42,78" fill="#fbcfe8" stroke="#db2777" stroke-width="4" stroke-linejoin="round" />`);
    case 'octagon':
      return svgWrap(`<polygon points="84,18 136,18 172,54 172,104 136,140 84,140 48,104 48,54" fill="#fed7aa" stroke="#ea580c" stroke-width="4" stroke-linejoin="round" />`);
    case 'irregular_pentagon':
      return svgWrap(`<polygon points="65,24 168,36 178,118 104,138 42,96" fill="#cbd5e1" stroke="#334155" stroke-width="4" stroke-linejoin="round" />`);
    case 'sphere':
      return svgWrap(`
        <defs><radialGradient id="sphGrad" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#1d4ed8"/></radialGradient></defs>
        <circle cx="110" cy="78" r="54" fill="url(#sphGrad)" stroke="#1e3a8a" stroke-width="3" />
        <ellipse cx="110" cy="78" rx="54" ry="16" fill="none" stroke="#dbeafe" stroke-width="2" stroke-dasharray="5 4" />
      `);
    case 'cube':
      return svgWrap(`
        <polygon points="64,54 128,54 128,118 64,118" fill="#93c5fd" stroke="#1d4ed8" stroke-width="3" />
        <polygon points="64,54 94,28 158,28 128,54" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="3" />
        <polygon points="128,54 158,28 158,92 128,118" fill="#60a5fa" stroke="#1d4ed8" stroke-width="3" />
      `);
    case 'rect_prism':
      return svgWrap(`
        <polygon points="40,62 142,62 142,122 40,122" fill="#86efac" stroke="#15803d" stroke-width="3" />
        <polygon points="40,62 74,34 176,34 142,62" fill="#bbf7d0" stroke="#15803d" stroke-width="3" />
        <polygon points="142,62 176,34 176,94 142,122" fill="#4ade80" stroke="#15803d" stroke-width="3" />
      `);
    case 'cylinder':
      return svgWrap(`
        <path d="M68,40 L68,116 A42,16 0 0,0 152,116 L152,40 Z" fill="#fde047" stroke="#ca8a04" stroke-width="3" />
        <ellipse cx="110" cy="40" rx="42" ry="16" fill="#fef08a" stroke="#ca8a04" stroke-width="3" />
      `);
    case 'cone':
      return svgWrap(`
        <path d="M110,20 L62,116 A48,16 0 0,0 158,116 Z" fill="#fdba74" stroke="#c2410c" stroke-width="3" />
        <ellipse cx="110" cy="116" rx="48" ry="16" fill="#fed7aa" stroke="#c2410c" stroke-width="3" />
      `);
    case 'pyramid':
      return svgWrap(`
        <polygon points="110,20 52,114 126,128" fill="#d8b4fe" stroke="#6b21a8" stroke-width="3" />
        <polygon points="110,20 126,128 168,100" fill="#c084fc" stroke="#6b21a8" stroke-width="3" />
      `);
    case 'sym_butterfly':
      return svgWrap(`
        <ellipse cx="86" cy="58" rx="28" ry="22" fill="#f472b6" stroke="#be185d" stroke-width="3"/>
        <ellipse cx="134" cy="58" rx="28" ry="22" fill="#f472b6" stroke="#be185d" stroke-width="3"/>
        <ellipse cx="90" cy="98" rx="22" ry="18" fill="#fb7185" stroke="#be185d" stroke-width="3"/>
        <ellipse cx="130" cy="98" rx="22" ry="18" fill="#fb7185" stroke="#be185d" stroke-width="3"/>
        <rect x="106" y="34" width="8" height="88" rx="4" fill="#334155"/>
        <line x1="110" y1="14" x2="110" y2="142" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 5"/>
      `);
    case 'sym_bad_flag':
      return svgWrap(`
        <rect x="64" y="24" width="8" height="112" fill="#475569"/>
        <polygon points="72,26 164,50 72,74" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/>
        <line x1="110" y1="14" x2="110" y2="142" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 5"/>
      `);
    case 'sym_heart':
      return svgWrap(`
        <path d="M110,130 C55,92 48,44 82,36 C98,32 108,45 110,54 C112,45 122,32 138,36 C172,44 165,92 110,130 Z" fill="#fca5a5" stroke="#dc2626" stroke-width="3"/>
        <line x1="110" y1="14" x2="110" y2="142" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 5"/>
      `);
    case 'sym_bad_diag_rect':
      return svgWrap(`
        <rect x="42" y="42" width="136" height="72" fill="#a7f3d0" stroke="#059669" stroke-width="3"/>
        <line x1="32" y1="36" x2="188" y2="120" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 5"/>
      `);
    case 'pos_rel': {
      const { rel } = opts;
      const rabbitPos = {
        left: { x: 52, y: 86 },
        right: { x: 168, y: 86 },
        above: { x: 110, y: 34 },
        below: { x: 110, y: 134 }
      }[rel];
      return svgWrap(`
        <rect x="86" y="62" width="48" height="48" rx="10" fill="#fde047" stroke="#ca8a04" stroke-width="3"/>
        <text x="110" y="92" text-anchor="middle" font-size="24">📦</text>
        <text x="${rabbitPos.x}" y="${rabbitPos.y}" text-anchor="middle" font-size="28">🐰</text>
      `);
    }
    case 'grid_nav': {
      const { start, landmarks } = opts;
      let cells = '';
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
          const x = 22 + col * 52;
          const y = 12 + row * 44;
          cells += `<rect x="${x}" y="${y}" width="48" height="40" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>`;
          if (col === start.c && row === start.r) {
            cells += `<text x="${x + 24}" y="${y + 27}" text-anchor="middle" font-size="22">🐰</text>`;
          }
          const lm = landmarks.find(l => l.c === col && l.r === row);
          if (lm) {
            cells += `<text x="${x + 24}" y="${y + 27}" text-anchor="middle" font-size="22">${lm.icon}</text>`;
          }
        }
      }
      return svgWrap(cells, 250, 152);
    }
    default:
      return '';
  }
}
