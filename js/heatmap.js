/* =========================================================
   12. CAPS SKILL HEATMAP, DIAGNOSTIC DRILL-DOWN & CHECK-IN
========================================================= */
const DOMS = [
  ['add', 'Addition (+)'],
  ['sub', 'Subtraction (−)'],
  ['mul', 'Multiplication (×)'],
  ['div', 'Division (÷)'],
  ['pat', '🔷 Patterns & Algebra'],
  ['meas', '🕒 Measurement'],
  ['shape', '📐 Space & Shape'],
  ['data', '📊 Data Handling'],
  ['frac', 'Fractions & Decimals'],
  ['ord', 'Order of Operations']
];

const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pctOf = a => a.length ? Math.round(100 * a.filter(x => x.firstTry).length / a.length) : null;
const hcol = p => p === null ? ['#e2e8f0', '#64748b'] : p < 60 ? ['#fecdd3', '#9f1239'] : p < 80 ? ['#fde68a', '#92400e'] : ['#a7f3d0', '#065f46'];
const topErr = rows => {
  const t = {};
  rows.forEach(x => (x.errors || []).forEach(e => t[e] = (t[e] || 0) + 1));
  return Object.keys(t).sort((a, b) => t[b] - t[a])[0] || '—';
};
const hcell = (p, d, g) => {
  const [c, f] = hcol(p);
  return `<td class="hc" data-d="${d}" data-g="${g}" style="background:${c};color:${f}">${p === null ? 'No data' : (p >= 80 ? '✔ ' : p >= 60 ? '▲ ' : '✖ ') + p + '%'}</td>`;
};

function renderHeat() {
  const L = loadLog(), rec = L.records.filter(x => !window.heatSel || x.student === window.heatSel);
  let h = '<table class="heat"><tr><th>CAPS Strand / Skill</th><th>Gr 1<br>FP</th><th>Gr 2<br>FP</th><th>Gr 3<br>FP</th><th>Gr 4–5<br>IP</th><th>Overall<br>Accuracy</th><th>Avg Speed</th><th>Top Diagnostic Error</th></tr>';
  DOMS.forEach(([k, n]) => {
    const rows = rec.filter(x => x.domain === k);
    h += `<tr><th style="text-align:left">${n}</th>`;
    [1, 2, 3].forEach(g => { h += hcell(pctOf(rows.filter(x => x.grade === g)), k, g); });
    h += hcell(pctOf(rows.filter(x => x.grade >= 4)), k, '4-5');
    const att = rows.reduce((s2, x) => s2 + x.attempts, 0);
    h += hcell(rows.length ? Math.round(100 * rows.length / att) : null, k, 'all');
    const sp = rows.length ? (rows.reduce((s2, x) => s2 + x.elapsed, 0) / rows.length).toFixed(1) + 's' : '—';
    h += `<td class="hc" data-d="${k}" data-g="all" style="background:#f1f5f9">${sp}</td>`;
    h += `<td class="hc" data-d="${k}" data-g="all" style="background:#f1f5f9;font-size:.76rem">${esc(topErr(rows))}</td></tr>`;
  });
  $('heatGrid').innerHTML = h + '</table>';
  $('drill').innerHTML = '';

  const fb = L.reflections.slice(-20).reverse().map(x => `<div class="fb-item"><strong>${'★'.repeat(x.conf)}${'☆'.repeat(5 - x.conf)}</strong>
    ${esc(x.student || 'Student')} · ${esc(x.mode)} · Gr ${esc(x.grades || '?')} · ${new Date(x.ts).toLocaleString()}
    <div style="color:#64748b">${x.n} questions · 1st-try ${x.firstTryPct === null ? '—' : x.firstTryPct + '%'} · avg ${x.avgSec === null ? '—' : x.avgSec + 's'}</div>
    ${x.tags.length ? '<div>' + x.tags.map(esc).join(' · ') + '</div>' : ''}${x.note ? '<div>“' + esc(x.note) + '”</div>' : ''}</div>`).join('');
  $('fbFeed').innerHTML = fb || '<p style="color:#64748b">No student check-ins yet.</p>';
}

$('heatGrid').addEventListener('click', e => {
  const t = e.target.closest('[data-d]');
  if (!t) return;
  const d = t.dataset.d, g = t.dataset.g;
  const rows = loadLog().records.filter(x => {
    if (window.heatSel && x.student !== window.heatSel) return false;
    if (x.domain !== d) return false;
    if (g === 'all') return true;
    if (g === '4-5') return x.grade >= 4;
    return String(x.grade) === g;
  }).slice(-15).reverse();

  const name = DOMS.find(x => x[0] === d)[1];
  const gLabel = g === 'all' ? 'All Grades' : g === '4-5' ? 'Grades 4–5' : 'Grade ' + g;
  $('drill').innerHTML = `<h3 style="margin:14px 0 4px">🔎 ${name} — ${gLabel}</h3>` +
    (rows.length ? `<table class="report-table"><tr><th>Gr</th><th>Task / Prompt</th><th>Student answers</th><th>CAPS Error Diagnostics</th><th>Time</th></tr>` +
      rows.map(x => `<tr><td>${x.grade}</td><td>${esc(x.eq)}</td><td>${x.wrong.length ? esc(x.wrong.join(', ')) + ' ✗ → ✓' : '✓ first try'}</td><td>${esc((x.errors || []).join('; ') || '—')}</td><td>${x.elapsed}s</td></tr>`).join('') + '</table>'
      : '<p style="color:#64748b">No attempts recorded for this CAPS strand yet.</p>');
});

function showTab(n) {
  const M = { setup: 'Setup', heat: 'Heat', stu: 'Stu', rep: 'Rep', sr: 'Sr', live: 'Live', q: 'Q' };
  Object.keys(M).forEach(k => {
    $('tab' + M[k]).style.display = k === n ? 'block' : 'none';
    $('tabBtn' + M[k]).classList.toggle('on', k === n);
  });
  if (n === 'heat') { fillStuSelects(); renderHeat(); }
  if (n === 'stu') renderStu();
  if (n === 'sr') renderSr();
  if (n === 'q') renderQ();
  clearInterval(window.__liveT); if (n === 'live') { fillRewards(); renderLive(); window.__liveT = setInterval(renderLive, 3000); }
  if (n === 'rep') { fillStuSelects(); renderClass(); }
}
$('tabBtnSetup').addEventListener('click', () => showTab('setup'));
$('tabBtnHeat').addEventListener('click', () => showTab('heat'));
$('tabBtnStu').addEventListener('click', () => showTab('stu'));
$('tabBtnRep').addEventListener('click', () => showTab('rep'));

$('btnExportCsv').addEventListener('click', () => {
  const L = loadLog(), q = v => '"' + String(v).replace(/"/g, '""') + '"';
  let out = 'ATTEMPTS\ndate,session,mode,student,grade,domain,difficulty,question,seconds,attempts,first_try,wrong_answers,error_tags\n';
  L.records.forEach(x => { out += [new Date(x.ts).toISOString(), x.session, x.mode, x.student, x.grade, x.domain, x.diff, x.eq, x.elapsed, x.attempts, x.firstTry, x.wrong.join(' | '), x.errors.join(' | ')].map(q).join(',') + '\n'; });
  out += '\nREFLECTIONS\ndate,session,mode,student,grades,confidence_1to5,tags,note,questions,first_try_pct,avg_seconds\n';
  L.reflections.forEach(x => { out += [new Date(x.ts).toISOString(), x.session, x.mode, x.student, x.grades, x.conf, x.tags.join(' | '), x.note, x.n, x.firstTryPct, x.avgSec].map(q).join(',') + '\n'; });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([out], { type: 'text/csv' }));
  a.download = 'rabbit_math_caps_report.csv';
  a.click();
});

$('btnClearData').addEventListener('click', () => {
  localStorage.removeItem(STORAGE_LOG);
  renderHeat();
});

let ckStars = 0;
function paintStars() { document.querySelectorAll('.star-btn').forEach(b => b.classList.toggle('on', +b.dataset.s <= ckStars)); }
function openCheckin() {
  ckStars = 0;
  paintStars();
  document.querySelectorAll('.rchip').forEach(c => c.classList.remove('on'));
  $('ckNote').value = '';
  $('checkinModal').classList.add('open');
}
function closeCheckin() { $('checkinModal').classList.remove('open'); state.sessionId = Date.now(); }
document.querySelectorAll('.star-btn').forEach(b => b.addEventListener('click', () => { ckStars = +b.dataset.s; paintStars(); }));
document.querySelectorAll('.rchip').forEach(c => c.addEventListener('click', () => c.classList.toggle('on')));
$('btnCkSkip').addEventListener('click', closeCheckin);
$('btnCkSave').addEventListener('click', () => {
  if (!ckStars) return;
  const L = loadLog(), rows = L.records.filter(x => x.session === state.sessionId);
  L.reflections.push({
    ts: Date.now(),
    session: state.sessionId,
    student: state.student ? state.student.id : (rows[0] ? rows[0].student : ''),
    mode: rows[0] ? rows[0].mode : 'practice',
    conf: ckStars,
    tags: [...document.querySelectorAll('.rchip.on')].map(c => c.textContent),
    note: $('ckNote').value.trim(),
    n: rows.length,
    firstTryPct: pctOf(rows),
    avgSec: rows.length ? +(rows.reduce((s2, x) => s2 + x.elapsed, 0) / rows.length).toFixed(1) : null,
    grades: [...new Set(rows.map(x => x.grade))].join('/') || String(state.grade)
  });
  saveLog(L);
  closeCheckin();
  setMascot('happy', 'Thanks for sharing how your CAPS math session went! 🐰');
});
$('btnReflect').addEventListener('click', () => { if (!state.isAssessment) openCheckin(); });
