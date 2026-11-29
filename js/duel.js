/* =========================================================
   15e. DUEL (server lobby mode; the same handlers also serve the code-only mode)
========================================================= */
function seeded(seed, fn) {
  const o = Math.random; let a = seed >>> 0;
  Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { return fn(); } finally { Math.random = o; }
}
function netConnect() {
  const st = state.student; if (!NET || !st || es) return;
  es = new EventSource('/events?id=' + encodeURIComponent(st.id) + '&name=' + encodeURIComponent(st.first + ' ' + (st.last || '').charAt(0)));
  const on = (n, f) => es.addEventListener(n, e => f(JSON.parse(e.data)));
  on('lobby', L => { lobbyList = L; if ($('duelModal').classList.contains('open') && duelPhase === 'lobby') showLobby(); });
  on('challenge', onChallenge); on('start', onStart); on('round', onRound); on('roundEnd', onRoundEnd); on('end', onEnd);
  on('declined', d => { duelPhase = 'lobby'; showLobby(); $('duelBody').insertAdjacentHTML('afterbegin', `<p style="color:#b91c1c;font-weight:700">${esc(d.name)} said not now.</p>`); });
  setTimeout(hb, 400);
}
function netDisconnect() { if (es) { es.close(); es = null; } }
function showLobby() {
  duelPhase = 'lobby'; const me = state.student;
  const rows = lobbyList.filter(p => p.id !== me.id).map(p => `<div class="fb-item" style="display:flex;justify-content:space-between;align-items:center"><span>${esc(p.name)} <small>${p.duel ? '⚔️ in a duel' : '🟢 free'}</small></span>${p.duel ? '' : `<button class="btn btn-primary" data-ch="${esc(p.id)}" data-nm="${esc(p.name)}">⚔️ Challenge</button>`}</div>`).join('')
    || '<p style="color:#64748b">No one else is online yet. Ask a classmate to log in on this network!</p>';
  $('duelBody').innerHTML = '<p style="margin-top:0">Same question for both players. First correct answer = <b>100</b> pts, second = <b>50</b>. Wrong answer = 3-second lockout. 5 rounds. Questions follow the lower-level player.</p>' + rows;
}
$('btnDuel').addEventListener('click', () => { if (state.isAssessment || state.duel) return; if (state.student) hb(); showDuelHome(); $('duelModal').classList.add('open'); });
$('dClose').addEventListener('click', () => $('duelModal').classList.remove('open'));
$('duelBody').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.ch) {
    const r = await post('/api/duel/challenge', { from: state.student.id, to: b.dataset.ch });
    duelPhase = 'wait'; $('duelBody').innerHTML = r.ok ? `<p>⏳ Waiting for ${esc(b.dataset.nm)} to accept…</p>` : '<p>That player is busy. Try someone else.</p>';
  } else if (b.id === 'dAcc' || b.id === 'dDec') {
    hb(); post('/api/duel/respond', { id: state.student.id, accept: b.id === 'dAcc' });
    if (b.id === 'dDec') $('duelModal').classList.remove('open'); else $('duelBody').innerHTML = '<p>Starting…</p>';
  } else if (b.id === 'dBack') { $('duelModal').classList.remove('open'); }
});
function onChallenge(d) {
  if (state.isAssessment || state.duel) { post('/api/duel/respond', { id: state.student.id, accept: false }); return; }
  duelPhase = 'ask'; sfx('go');
  $('duelBody').innerHTML = `<h3 style="margin-top:0">⚔️ ${esc(d.from.name)} challenges you!</h3><div style="display:flex;gap:10px"><button class="btn btn-success" id="dAcc">Accept</button><button class="btn btn-secondary" id="dDec">Not now</button></div>`;
  $('duelModal').classList.add('open');
}
const paintBar = () => { const du = state.duel; $('dbOpp').textContent = du.oppName; $('dbRound').textContent = du.round + '/' + du.rounds; $('dbMe').textContent = du.me; $('dbThem').textContent = du.opp; };
function onStart(d) {
  const me = state.student || { id: d.myId, fame: 0 }, meId = d.myId || me.id, oppId = Object.keys(d.names).find(k => k !== meId);
  state.duel = { id: d.duel, myId: meId, p2p: !!d.p2p, rounds: d.rounds, round: 0, me: 0, opp: 0, oppId, oppName: d.names[oppId], done: true,
    prev: { track: state.track, grade: state.grade, diff: state.diff, ops: { ...state.ops }, srGrade: state.srGrade, srOn: { ...state.srOn } } };
  const c = d.cfg;
  if (c) { setTrack(c.track, true); Object.assign(state, { grade: c.grade, diff: c.diff, ops: { ...c.ops }, srGrade: c.srGrade, srOn: { ...c.srOn } }); }
  $('duelModal').classList.remove('open'); $('duelBar').classList.add('active'); paintBar(); clearHint();
  state.locked = true; state.userInput = ''; setFeedback('⚔️ Duel vs ' + state.duel.oppName + ' — get ready!', 'info');
  setMascot('pointing', 'Same question for both of you. First correct answer wins the points!'); sfx('go');
}
function onRound(d) {
  const du = state.duel; if (!du) return;
  du.round = d.n; du.done = false;
  state.currentQ = seeded(d.seed, generateQuestion);
  state.userInput = ''; state.attempts = 0; state.wrongs = []; state.tags = []; state.locked = false; state.qStartTime = performance.now();
  renderEquationStage(); paintBar(); setFeedback(`Round ${d.n}/${d.of} — GO!`, 'info'); setMascot('thinking', state.currentQ.prompt || 'First correct answer wins!');
}
function duelCorrect() {
  state.locked = true; renderEquationStage('correct');
  duelAnswer();
  setFeedback('✅ Correct! Waiting for the result…', 'good'); sfx('ok');
}
function duelWrong() {
  state.locked = true; renderEquationStage('wrong'); state.userInput = ''; setFeedback('❌ Wrong — locked out for 3 seconds!', 'bad'); sfx('bad');
  setTimeout(() => { if (state.duel && !state.duel.done) { state.locked = false; renderEquationStage(); setFeedback('Try again!', 'info'); } }, 3000);
}
function onRoundEnd(d) {
  const du = state.duel; if (!du) return;
  du.done = true; state.locked = true;
  const me = du.myId; du.me = d.scores[me] || 0; du.opp = d.scores[du.oppId] || 0; paintBar();
  const q = state.currentQ, a = q.answerDisplay || q.answer;
  setFeedback(d.winner === me ? `⚡ You were first! +100 (answer: ${a})` : d.pts[me] ? `👍 Correct, +50 (answer: ${a})` : d.winner ? `${du.oppName} was first. Answer: ${a}` : `⏱️ Time's up. Answer: ${a}`, d.pts[me] ? 'good' : 'bad');
}
function onEnd(d) {
  const du = state.duel; if (!du) return;
  const me = state.student || { id: du.myId, fame: 0 }, m = d.scores[du.myId] || 0, o = d.scores[du.oppId] || 0;
  const res = d.forfeit ? (d.forfeit === du.myId ? 'forfeit' : 'win') : m > o ? 'win' : m < o ? 'loss' : 'draw';
  try { const L = JSON.parse(localStorage.getItem('rabbit_math_duels_v1') || '[]'); L.push({ ts: Date.now(), me: me.id, opp: du.oppId, oppName: du.oppName, myScore: m, oppScore: o, result: res }); localStorage.setItem('rabbit_math_duels_v1', JSON.stringify(L.slice(-200))); } catch (e) {}
  const pv = du.prev; state.duel = null; setTrack(pv.track, true);
  Object.assign(state, { grade: pv.grade, diff: pv.diff, ops: pv.ops, srGrade: pv.srGrade, srOn: pv.srOn });
  $('duelBar').classList.remove('active');
  me.fame = (me.fame || 0) + (res === 'win' ? 100 : 30); saveRoster(); paintCrowd();
  duelPhase = 'done';
  $('duelBody').innerHTML = `<h3 style="margin-top:0">${res === 'win' ? '🏆 You win!' : res === 'draw' ? '🤝 Draw!' : 'Good game!'}</h3><p>You ${m} – ${o} ${esc(du.oppName)}${d.forfeit ? ' (forfeit)' : ''}</p><button class="btn btn-success" id="dBack">Back to practice</button>`;
  $('duelModal').classList.add('open'); sfx(res === 'win' ? 'up' : 'ok'); loadNextQuestion();
}
$('btnForfeit').addEventListener('click', () => { if (state.duel) duelLeave(); });
