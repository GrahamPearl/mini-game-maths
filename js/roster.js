/* =========================================================
   13b. ROSTER MANAGEMENT (CSV / EXCEL / JSON IMPORT, STUDENT EDITOR)
========================================================= */
function upsert(list) {
  list.forEach(x => {
    const id = String(x.id || '').trim(), first = String(x.first || '').trim();
    if (!id || !first) return;
    const g = Math.min(5, Math.max(1, parseInt(x.grade, 10) || 2));
    const f = { id, first, last: String(x.last || '').trim(), grade: g, pin: String(x.pin || '').trim() || String(randInt(1000, 9999)), email: String(x.email || '').trim() };
    if (x.lock !== undefined) { f.lock = x.lock || null; f.domain = x.domain || ''; }
    const ex = roster.students.find(y => y.id === id);
    if (ex) Object.assign(ex, f);
    else roster.students.push({ ...f, level: startLevel(g), lock: f.lock || null, domain: f.domain || '', playSec: 0, breaks: 0 });
  });
  saveRoster();
  renderStu();
}

function parseCSV(t) {
  const rows = []; let row = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"' && t[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(c); c = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(c); c = ''; if (row.some(v => v.trim())) rows.push(row); row = []; }
    else c += ch;
  }
  row.push(c);
  if (row.some(v => v.trim())) rows.push(row);
  return rows;
}

function importRows(rows) {
  if (!rows.length) return;
  let ix = { id: 0, first: 1, last: 2, grade: 3, pin: 4, email: 5 };
  if (/admin|first|last|grade|pass/i.test(rows[0].join(' '))) {
    const h = rows.shift().map(v => v.toLowerCase());
    const f = (re, d) => { const k = h.findIndex(v => re.test(v)); return k < 0 ? d : k; };
    ix = { id: f(/admin|id|no/, 0), first: f(/first/, 1), last: f(/last|sur/, 2), grade: f(/grade|year/, 3), pin: f(/pass|pin/, 4), email: f(/mail/, 5) };
  }
  upsert(rows.map(w => ({ id: w[ix.id], first: w[ix.first], last: w[ix.last], grade: w[ix.grade], pin: w[ix.pin], email: w[ix.email] })));
}

function readRosterFile(f) {
  const ext = f.name.split('.').pop().toLowerCase(), rd = new FileReader();
  if (ext === 'json') {
    rd.onload = () => {
      try {
        const o = JSON.parse(rd.result);
        if (o.settings) { if (o.settings.sessionMin) teacherConfig.sessionMin = o.settings.sessionMin; if (o.settings.rewards) teacherConfig.rewards = o.settings.rewards; if (o.settings.blocked) teacherConfig.blocked = o.settings.blocked; if (o.settings.bank) teacherConfig.bank = o.settings.bank; if (o.settings.lang) { teacherConfig.lang = o.settings.lang; applyLang(); } saveTeacher(); }
        upsert(o.students || []);
      } catch (e) {}
    };
    rd.readAsText(f);
  } else if (/^xlsx?$/.test(ext)) {
    if (!window.XLSX) return;
    rd.onload = () => { const wb = XLSX.read(rd.result, { type: 'array' }); importRows(parseCSV(XLSX.utils.sheet_to_csv(wb.Sheets[wb.SheetNames[0]]))); };
    rd.readAsArrayBuffer(f);
  } else {
    rd.onload = () => importRows(parseCSV(rd.result));
    rd.readAsText(f);
  }
}

$('btnLoadClass').addEventListener('click', () => $('classFile').click());
$('classFile').addEventListener('change', e => { if (e.target.files[0]) readRosterFile(e.target.files[0]); e.target.value = ''; });
$('btnUploadRoster').addEventListener('click', () => $('rosterFile').click());
$('rosterFile').addEventListener('change', e => { if (e.target.files[0]) readRosterFile(e.target.files[0]); e.target.value = ''; });

function dl(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/csv' }));
  a.download = name;
  a.click();
}
const csvq = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
const toCsv = rows => rows.map(w => w.map(csvq).join(',')).join('\n');

$('btnRosterOut').addEventListener('click', () => dl('class_roster.json', JSON.stringify({ v: 2, settings: { sessionMin: teacherConfig.sessionMin || 5, rewards: teacherConfig.rewards || [], blocked: teacherConfig.blocked || {}, bank: teacherConfig.bank || [], lang: teacherConfig.lang || 'en' }, students: roster.students }), 'application/json'));
$('sessMin').addEventListener('change', e => { teacherConfig.sessionMin = Math.min(10, Math.max(5, parseInt(e.target.value, 10) || 5)); e.target.value = teacherConfig.sessionMin; saveTeacher(); });

function clearForm() { ['sId', 'sFirst', 'sLast', 'sPin', 'sEmail'].forEach(i => $(i).value = ''); $('sGrade').value = '2'; $('sId').dataset.edit = ''; }
$('btnClearForm').addEventListener('click', clearForm);
$('btnSaveStu').addEventListener('click', () => {
  const id = $('sId').value.trim(), first = $('sFirst').value.trim();
  if (!id || !first) return;
  const ed = $('sId').dataset.edit;
  if (!ed && roster.students.some(x => x.id === id)) return;
  const f = { id, first, last: $('sLast').value.trim(), grade: parseInt($('sGrade').value, 10), pin: $('sPin').value.trim() || String(randInt(1000, 9999)), email: $('sEmail').value.trim() };
  const ex = ed ? roster.students[+ed] : null;
  if (ex) Object.assign(ex, f);
  else roster.students.push({ ...f, level: startLevel(f.grade), lock: null, domain: '', playSec: 0, breaks: 0 });
  saveRoster();
  clearForm();
  renderStu();
});

function renderStu() {
  $('sessMin').value = teacherConfig.sessionMin || 5;
  $('stuBody').innerHTML = roster.students.map((x, i) => `<tr><td>${esc(x.id)}</td><td>${esc(x.first)} ${esc(x.last)}</td><td>${x.grade}</td><td>${esc(x.pin)}</td><td>${esc(x.email || '')}</td>
    <td><select data-lock="${i}"><option value="">Auto (L${x.level})</option>${Array.from({ length: 15 }, (_, idx) => idx + 1).map(k => `<option value="${k}" ${x.lock === k ? 'selected' : ''}>Lock L${k}</option>`).join('')}</select></td>
    <td><select data-dom="${i}"><option value="">All CAPS Strands</option>${DOMS.map(([k, n]) => `<option value="${k}" ${x.domain === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td>
    <td style="white-space:nowrap"><button data-edit="${i}">✏️</button> <button data-pin="${i}" title="Reset PIN">🔑</button> <button data-del="${i}">🗑</button></td></tr>`).join('')
    || '<tr><td colspan="8" style="text-align:center;color:#64748b">No students yet. Add one above or upload a CSV/Excel roster.</td></tr>';
}

$('stuBody').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.edit !== undefined) {
    const x = roster.students[+d.edit];
    $('sId').value = x.id; $('sFirst').value = x.first; $('sLast').value = x.last; $('sGrade').value = String(x.grade); $('sPin').value = x.pin; $('sEmail').value = x.email || ''; $('sId').dataset.edit = d.edit;
  } else if (d.pin !== undefined) {
    roster.students[+d.pin].pin = String(randInt(1000, 9999));
    saveRoster();
    renderStu();
  } else if (d.del !== undefined) {
    roster.students.splice(+d.del, 1);
    saveRoster();
    renderStu();
  }
});

$('stuBody').addEventListener('change', e => {
  const d = e.target.dataset;
  if (d.lock !== undefined) roster.students[+d.lock].lock = parseInt(e.target.value, 10) || null;
  if (d.dom !== undefined) roster.students[+d.dom].domain = e.target.value;
  saveRoster();
});

function fillStuSelects() {
  const opts = roster.students.map(x => `<option value="${esc(x.id)}">${esc(x.first)} ${esc(x.last)} (${esc(x.id)})</option>`).join('');
  $('heatStu').innerHTML = '<option value="">All students</option>' + opts;
  $('heatStu').value = window.heatSel || '';
  $('repStu').innerHTML = '<option value="">Select a student…</option>' + opts;
}
$('heatStu').addEventListener('change', e => { window.heatSel = e.target.value; renderHeat(); });
