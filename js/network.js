/* =========================================================
   15d. CLASS SERVER LINK: roster, results sync, live heartbeat
========================================================= */
let es = null, lobbyList = [], duelPhase = 'lobby';
const myLvl = () => { const st = state.student; return state.track === 'sr' ? 12 + state.srGrade : (st && (st.lock || st.level)) || (state.grade - 1) * 3 + 1; };
const myCfg = () => ({ track: state.track, grade: state.grade, diff: state.diff, ops: state.ops, srGrade: state.srGrade, srOn: state.srOn });
function hb() {
  const st = state.student; if (!NET || !st) return;
  post('/api/hb', { id: st.id, name: st.first + ' ' + (st.last || '').charAt(0), info: { lvl: myLvl(), cfg: myCfg(), grade: state.track === 'sr' ? state.srGrade : state.grade,
    score: state.score, streak: state.streak, fame: st.fame || 0, state: state.duel ? 'duel' : state.isAssessment ? 'assessment' : $('eyeModal').classList.contains('open') ? 'eye break' : 'playing' } });
}
setInterval(hb, 8000);
function syncResults() {
  const st = state.student; if (!NET || !st) return; const L = loadLog();
  post('/api/results', { id: st.id, payload: { v: 1, student: { id: st.id, level: st.level, playSec: st.playSec || 0, breaks: st.breaks || 0, fame: st.fame || 0, unlocked: st.unlocked || [] },
    records: L.records.filter(x => x.student === st.id), reflections: L.reflections.filter(x => x.student === st.id) } });
}
setInterval(syncResults, 120000);
async function pullRoster() {
  if (!NET) return;
  try {
    const o = await getJ('/api/roster');
    (o.students || []).forEach(x => {
      const ex = roster.students.find(y => y.id === x.id);
      if (ex) Object.assign(ex, { first: x.first, last: x.last, grade: x.grade, pin: x.pin, email: x.email, lock: x.lock || null, domain: x.domain || '' });
      else roster.students.push({ ...x, lock: x.lock || null, domain: x.domain || '', playSec: 0, breaks: 0 });
    });
    if (o.settings) { if (o.settings.sessionMin) teacherConfig.sessionMin = o.settings.sessionMin; if (typeof o.settings.audio === 'boolean') teacherConfig.audio = o.settings.audio; if (o.settings.rewards) teacherConfig.rewards = o.settings.rewards; if (o.settings.blocked) teacherConfig.blocked = o.settings.blocked; if (o.settings.bank) teacherConfig.bank = o.settings.bank; if (o.settings.lang) { teacherConfig.lang = o.settings.lang; applyLang(); } saveTeacher(); }
    saveRoster(); paintWho();
  } catch (e) {}
}
