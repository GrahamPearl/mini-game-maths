/* =========================================================
   17b. QUESTION SOURCE: blocked skills, teacher bank, Questions tab
========================================================= */
const blocked = () => teacherConfig.blocked || (teacherConfig.blocked = {});
const bkey = q => q.track === 'sr' ? `s:${q.domain}:${q.grade}` : `c:${q.grade}:${q.domain}`;
function parseBank(txt) {
  const out = []; let bad = 0;
  txt.split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2 || !p[0] || !p[1]) { bad++; return; }
    const wrong = (p[2] || '').split(';').map(x => x.trim()).filter(Boolean);
    if (wrong.length) out.push({ q: p[0], a: p[1], w: wrong });
    else if (!isNaN(parseFloat(p[1])) && isFinite(p[1])) out.push({ q: p[0], a: p[1] });
    else bad++;
  });
  return { out, bad };
}
function bankQuestion() {
  const B = teacherConfig.bank || []; if (!B.length) return null;
  state.bankUsed = state.bankUsed || [];
  let pool = B.map((_, i) => i).filter(i => !state.bankUsed.includes(i)); if (!pool.length) { state.bankUsed = []; pool = B.map((_, i) => i); }
  const i = pool[Math.floor(Math.random() * pool.length)], b = B[i]; state.bankUsed.push(i);
  const q = { domain: 'custom', skill: 'custom', grade: state.grade, diff: state.diff, prompt: b.q, tokens: ['?'], text: b.q + ' | ?', decimal: !Number.isInteger(+b.a) };
  if (b.w) { q.isChoiceOnly = true; q.answer = b.a; q.choices = [b.a, ...b.w].sort(() => Math.random() - 0.5).map(c => ({ value: c, html: esc(c) })); }
  else q.answer = +b.a;
  return q;
}
function nextQuestion() {
  const mode = teacherConfig.bankMode || 'gen';
  if (state.isAssessment && mode !== 'gen' && (mode === 'bank' || Math.random() < 0.5)) { const b = bankQuestion(); if (b) return b; }
  let q; for (let i = 0; i < 30; i++) { q = generateQuestion(); if (!blocked()[bkey(q)]) break; } return q;
}

// ---- Teacher: Questions tab (preview + switch off + bank) ----
function qFill() {
  const sr = $('qTrack').value === 'sr', g = $('qGrade'), sk = $('qSkill'), cg = +g.value || (sr ? 5 : 3);
  g.innerHTML = (sr ? [5, 6, 7] : [1, 2, 3, 4, 5]).map(x => `<option value="${x}" ${x === cg ? 'selected' : ''}>Grade ${x}</option>`).join('');
  const gg = +g.value;
  sk.innerHTML = sr ? SR_SUBS.filter(x => x.g.includes(gg)).map(x => `<option value="${x.k}">${esc(x.n)}</option>`).join('') : DOMS.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('');
  qSyncAllow();
}
function qCurKey() { const sr = $('qTrack').value === 'sr'; return sr ? `s:${$('qSkill').value}:${$('qGrade').value}` : `c:${$('qGrade').value}:${$('qSkill').value}`; }
function qSyncAllow() { $('qAllow').checked = !blocked()[qCurKey()]; }
function renderBlocked() {
  const ks = Object.keys(blocked()).filter(k => blocked()[k]);
  $('qBlocked').innerHTML = ks.length ? ks.map(k => `<span class="rchip on" style="background:#fee2e2;border-color:#fecaca;color:#991b1b;margin:0 6px 6px 0;display:inline-block">${esc(k.startsWith('s:') ? 'Gr ' + k.split(':')[2] + ' ' + (SR_SUBS.find(x => x.k === k.split(':')[1]) || { n: k }).n : 'Gr ' + k.split(':')[1] + ' ' + ((DOMS.find(x => x[0] === k.split(':')[2]) || [0, k])[1]))} <b data-un="${esc(k)}" style="cursor:pointer">✕</b></span>`).join('') : '<span style="color:#64748b">Nothing switched off.</span>';
}
function qSample() {
  const sr = $('qTrack').value === 'sr', g = +$('qGrade').value, sk = $('qSkill').value, snap = { track: state.track, grade: state.grade, diff: state.diff, ops: state.ops, srGrade: state.srGrade, srOn: state.srOn };
  const rows = [];
  try {
    state.diff = $('qDiff').value;
    if (sr) { state.track = 'sr'; state.srGrade = g; state.srOn = Object.fromEntries(SR.map(x => [x[0], x[0] === (SR_SUBS.find(z => z.k === sk) || {}).sk])); }
    else { state.track = 'caps'; state.grade = g; state.ops = Object.fromEntries(DOMS.map(([k]) => [k, k === sk])); }
    for (let i = 0, tries = 0; rows.length < 20 && tries < 400; tries++) { const q = generateQuestion(); if (sr && q.domain !== sk) continue; rows.push(q); i++; }
  } finally { Object.assign(state, snap); }
  $('qPreview').innerHTML = '<table class="report-table"><tr><th>#</th><th>Question</th><th>Answer</th></tr>' + rows.map((q, i) => `<tr><td>${i + 1}</td><td>${esc((q.prompt ? q.prompt + ' — ' : '') + q.tokens.join(' '))}</td><td>${esc(q.answerDisplay || q.answer)}</td></tr>`).join('') + '</table>';
}
function renderQ() { if (!$('qGrade').options.length) qFill(); renderBlocked(); $('qBank').value = (teacherConfig.bank || []).map(b => b.q + ' | ' + b.a + (b.w ? ' | ' + b.w.join(' ; ') : '')).join('\n'); }
$('tabBtnQ').addEventListener('click', () => showTab('q'));
$('qTrack').addEventListener('change', () => { $('qGrade').innerHTML = ''; qFill(); });
$('qGrade').addEventListener('change', qFill); $('qSkill').addEventListener('change', qSyncAllow);
$('btnQGen').addEventListener('click', qSample);
$('qAllow').addEventListener('change', e => { blocked()[qCurKey()] = !e.target.checked; saveTeacher(); renderBlocked(); });
$('qBlocked').addEventListener('click', e => { const k = e.target.dataset.un; if (k) { delete blocked()[k]; saveTeacher(); renderBlocked(); qSyncAllow(); } });
$('btnQBank').addEventListener('click', () => {
  const r = parseBank($('qBank').value); teacherConfig.bank = r.out; saveTeacher();
  $('qBankMsg').textContent = `Saved ${r.out.length} question(s)` + (r.bad ? `, skipped ${r.bad} line(s) (check the format)` : '') + '. Publish the roster to send them to students.';
});
