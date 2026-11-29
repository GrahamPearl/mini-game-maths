/* =========================================================
   15f. TEACHER: LIVE CLASS TAB (needs server.js)
========================================================= */
async function renderLive() {
  if ($('tabLive').style.display === 'none') { clearInterval(window.__liveT); return; }
  $('liveAudio').checked = teacherConfig.audio !== false;
  if (!NET) { $('liveBody').innerHTML = '<p style="color:#64748b">Open this page through the classroom server (<code>node server.js</code>) to use live class features.</p>'; return; }
  const L = await getJ('/api/live').catch(() => []);
  const a = $('lvA') && $('lvA').value, b = $('lvB') && $('lvB').value;
  const opts = L.filter(p => !p.duel).map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
  $('liveBody').innerHTML = '<table class="report-table"><tr><th>Student</th><th>Status</th><th>Level</th><th>Grade</th><th>Score</th><th>Streak</th><th>Rank</th></tr>' +
    L.map(p => { const i = p.info || {}, rk = rankOf(i.fame || 0); return `<tr><td>${esc(p.name)}</td><td>${p.duel ? '⚔️ duel' : esc(i.state || 'online')}</td><td>${i.lvl || ''}</td><td>${i.grade || ''}</td><td>${i.score || 0}</td><td>${i.streak || 0}</td><td>${rk[2]} ${rk[1]}</td></tr>`; }).join('') + '</table>' +
    (L.length ? '' : '<p style="color:#64748b">No students online yet.</p>') +
    `<div style="margin-top:10px">⚔️ Pair two players: <select id="lvA">${opts}</select> vs <select id="lvB">${opts}</select> <button class="btn btn-purple" id="btnPair">Start duel</button></div>`;
  if (a) $('lvA').value = a; if (b) $('lvB').value = b;
}
$('tabBtnLive').addEventListener('click', () => showTab('live'));
$('liveBody').addEventListener('click', async e => {
  if (e.target.id !== 'btnPair') return;
  const r = await post('/api/duel/pair', { a: $('lvA').value, b: $('lvB').value });
  if (!r.ok) alert('Could not start the duel (two different players must be online and free).');
});
$('btnPublish').addEventListener('click', async () => {
  if (!NET) { alert('Open this page through the classroom server first.'); return; }
  await post('/api/roster', { students: roster.students.map(x => ({ id: x.id, first: x.first, last: x.last, grade: x.grade, pin: x.pin, email: x.email, level: x.level, lock: x.lock, domain: x.domain })),
    settings: { sessionMin: teacherConfig.sessionMin || 5, audio: teacherConfig.audio !== false, rewards: teacherConfig.rewards || [], blocked: teacherConfig.blocked || {}, bank: teacherConfig.bank || [], lang: teacherConfig.lang || 'en' } });
  alert('Roster published. Student devices on this network receive it automatically.');
});
$('btnPullRes').addEventListener('click', async () => {
  if (!NET) { alert('Open this page through the classroom server first.'); return; }
  const o = await getJ('/api/results').catch(() => ({})); let n = 0;
  Object.values(o).forEach(p => { try { importPayload(p); n++; } catch (e) {} });
  alert(`Imported results for ${n} student(s).`); renderClass();
});
$('liveAudio').addEventListener('change', e => { teacherConfig.audio = e.target.checked; saveTeacher(); paintWho(); if (!audOK()) stopMusic(); });
