/* =========================================================
   9d. GRADES 5–7 TRACK UI + SEPARATE HEATMAP
========================================================= */
Object.assign(state, { track: 'caps', srGrade: 5, srOn: Object.fromEntries(SR.map(x => [x[0], true])) });

function paintSr() {
  document.querySelectorAll('#srGrades .diff-btn').forEach(b => b.classList.toggle('active', +b.dataset.g === state.srGrade));
  document.querySelectorAll('#srDiff .diff-btn').forEach(b => b.classList.toggle('active', b.dataset.diff === state.diff));
  $('srSkills').innerHTML = SR.map(([k, n, area, subs]) => {
    const gl = [...new Set(subs.flatMap(x => x[2]))].sort(), ok = subs.some(x => x[2].includes(state.srGrade));
    return `<label class="sr-skill" style="${ok ? '' : 'opacity:.45'}"><span>${n}<small>${area} · Gr ${gl[0]}–${gl[gl.length - 1]}</small></span><input type="checkbox" data-sk="${k}" ${state.srOn[k] ? 'checked' : ''}></label>`;
  }).join('');
  if (state.track === 'sr') $('modeIndicator').textContent = `🚀 Senior Phase Track · Grade ${state.srGrade} · ${state.diff}`;
}
function setTrack(t, quiet) {
  if ((state.isAssessment || state.duel) && !quiet) return;
  state.track = t;
  document.body.classList.toggle('sr-mode', t === 'sr');
  $('srPanel').style.display = t === 'sr' ? 'block' : 'none';
  $('btnTrack').textContent = t === 'sr' ? '🐰 Back to Grades 1–5' : '🚀 Grades 5–7 Track';
  if (t === 'sr') paintSr(); else $('modeIndicator').textContent = 'Student Practice Mode';
  if (!quiet) loadNextQuestion();
}
$('btnTrack').addEventListener('click', () => setTrack(state.track === 'sr' ? 'caps' : 'sr'));
$('srGrades').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b && !state.isAssessment && !state.duel) { state.srGrade = +b.dataset.g; paintSr(); loadNextQuestion(); } });
$('srDiff').addEventListener('click', e => { const b = e.target.closest('[data-diff]'); if (b && !state.isAssessment && !state.duel) { state.diff = b.dataset.diff; paintSr(); loadNextQuestion(); } });
$('srSkills').addEventListener('change', e => { const k = e.target.dataset.sk; if (k && !state.isAssessment && !state.duel) { state.srOn[k] = e.target.checked; loadNextQuestion(); } });
$('btnNeg').addEventListener('click', () => appendDigit('-'));
window.addEventListener('keydown', e => {
  if (e.key === '-' && !document.querySelector('.modal-backdrop.open') && state.currentQ && state.currentQ.allowNeg) appendDigit('-');
});

const srStat = (rows, k) => {
  const att = rows.reduce((a, x) => a + x.attempts, 0), cell = (v, x) => `<td class="hc" data-d="${k}" data-g="all" style="background:#f1f5f9;${x || ''}">${v}</td>`;
  return cell(rows.length) + cell(rows.length ? Math.round(100 * rows.length / att) + '%' : '—') +
    cell(rows.length ? (rows.reduce((a, x) => a + x.elapsed, 0) / rows.length).toFixed(1) + 's' : '—') + cell(esc(topErr(rows)), 'font-size:.74rem');
};
function renderSr() {
  const cur = $('srStu').value;
  $('srStu').innerHTML = '<option value="">All students</option>' + roster.students.map(x => `<option value="${esc(x.id)}">${esc(x.first)} ${esc(x.last)} (${esc(x.id)})</option>`).join('');
  $('srStu').value = cur;
  const rec = loadLog().records.filter(x => x.track === 'sr' && (!cur || x.student === cur));
  let h = '<table class="heat"><tr><th>CAPS area / skill</th><th>Gr 5</th><th>Gr 6</th><th>Gr 7</th><th>Questions</th><th>Overall<br>Accuracy</th><th>Avg Speed</th><th>Top Error</th></tr>';
  SR.forEach(([k, n, area, subs]) => {
    const rows = rec.filter(x => x.domain.startsWith(k + '_'));
    h += `<tr><th style="text-align:left;background:#ede9fe">${n}<br><small style="font-weight:600;color:#6d28d9">${area}</small></th>` +
      [5, 6, 7].map(g => hcell(pctOf(rows.filter(x => x.grade === g)), k, g)).join('') + srStat(rows, k) + '</tr>';
    subs.forEach(([sk, sn, gl]) => {
      const sr_ = rec.filter(x => x.domain === sk);
      h += `<tr><td style="text-align:left;padding-left:18px;font-size:.84rem">${sn}</td>` +
        [5, 6, 7].map(g => gl.includes(g) ? hcell(pctOf(sr_.filter(x => x.grade === g)), sk, g) : '<td style="background:#f8fafc;color:#cbd5e1">—</td>').join('') + srStat(sr_, sk) + '</tr>';
    });
  });
  $('srGrid').innerHTML = h + '</table>'; $('srDrill').innerHTML = '';
}
$('srStu').addEventListener('change', renderSr);
$('tabBtnSr').addEventListener('click', () => showTab('sr'));
$('srGrid').addEventListener('click', e => {
  const t = e.target.closest('[data-d]'); if (!t) return;
  const d = t.dataset.d, g = t.dataset.g, sel = $('srStu').value;
  const rows = loadLog().records.filter(x => x.track === 'sr' && (!sel || x.student === sel) && (x.domain === d || x.domain.startsWith(d + '_')) && (g === 'all' || String(x.grade) === g)).slice(-15).reverse();
  const nm = (SR_SUBS.find(x => x.k === d) || {}).n || (SR.find(x => x[0] === d) || [])[1];
  $('srDrill').innerHTML = `<h3 style="margin:14px 0 4px">🔎 ${esc(nm)} — ${g === 'all' ? 'all grades' : 'Grade ' + g}</h3>` + (rows.length
    ? '<table class="report-table"><tr><th>Gr</th><th>Task</th><th>Student answers</th><th>Error diagnostics</th><th>Time</th></tr>' +
      rows.map(x => `<tr><td>${x.grade}</td><td>${esc(x.eq)}</td><td>${x.wrong.length ? esc(x.wrong.join(', ')) + ' ✗ → ✓' : '✓ first try'}</td><td>${esc((x.errors || []).join('; ') || '—')}</td><td>${x.elapsed}s</td></tr>`).join('') + '</table>'
    : '<p style="color:#64748b">No attempts recorded for this skill yet.</p>');
});
$('btnSrCsv').addEventListener('click', () => {
  const m = {}; loadLog().records.filter(x => x.track === 'sr').forEach(x => { (m[x.student + '|' + x.domain + '|' + x.grade] = m[x.student + '|' + x.domain + '|' + x.grade] || []).push(x); });
  const out = [['admin_no', 'name', 'skill', 'sub_skill', 'grade', 'questions', 'first_try_pct', 'avg_seconds', 'top_error']];
  Object.keys(m).forEach(k => {
    const rows = m[k], x = rows[0], st = roster.students.find(z => z.id === x.student), sub = SR_SUBS.find(z => z.k === x.domain) || {};
    out.push([x.student, st ? st.first + ' ' + st.last : '', (SR.find(z => z[0] === sub.sk) || [])[1] || '', sub.n || x.domain, x.grade, rows.length, pctOf(rows), +(rows.reduce((a, v) => a + v.elapsed, 0) / rows.length).toFixed(1), topErr(rows)]);
  });
  dl('result_class_gr5-7.csv', toCsv(out));
});
