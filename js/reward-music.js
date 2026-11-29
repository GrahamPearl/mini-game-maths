/* =========================================================
   16b. REWARD MUSIC (teacher list; unlocked by completing assessments)
========================================================= */
const rewards = () => teacherConfig.rewards || [];
function parseRewards(txt) {
  return txt.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const [a, ...b] = l.split('|'), url = (b.length ? b.join('|') : a).trim();
    return { title: (b.length ? a : url.split('/').pop().replace(/\.[a-z0-9]+$/i, '')).trim(), url };
  });
}
function fillRewards() { $('rwList').value = rewards().map(t => t.title + ' | ' + t.url).join('\n'); }
$('btnRwSave').addEventListener('click', () => {
  teacherConfig.rewards = parseRewards($('rwList').value); saveTeacher();
  alert(`Saved ${teacherConfig.rewards.length} reward track(s). Publish the roster (or export the class file) to send them to students.`);
});
$('btnRwScan').addEventListener('click', async () => {
  if (!NET) { alert('Open this page through the classroom server to scan its music folder.'); return; }
  const L = await getJ('/api/music').catch(() => []);
  if (!L.length) { alert("No audio files found in the server's music folder."); return; }
  $('rwList').value = L.map(t => t.title + ' | ' + t.url).join('\n');
});
function rewardOpts() {
  const un = (state.student && state.student.unlocked) || [];
  return rewards().map(t => `<option value="r:${esc(t.url)}" ${un.includes(t.url) ? '' : 'disabled'}>${un.includes(t.url) ? '🎁' : '🔒'} ${esc(t.title)}</option>`).join('');
}
function unlockReward(reason) {
  const st = state.student, list = rewards();
  if (!st || !/^Completed all/.test(reason) || !list.length) return;
  st.unlocked = st.unlocked || [];
  const t = list.find(x => !st.unlocked.includes(x.url)); if (!t) return;
  st.unlocked.push(t.url); saveRoster(); syncResults();
  $('rwName').textContent = '🎵 ' + t.title; $('rewardModal').dataset.url = t.url; $('rewardModal').classList.add('open'); sfx('up');
}
$('rwPlay').addEventListener('click', () => { aud.on = true; aud.track = 'r:' + $('rewardModal').dataset.url; saveAud(); actx(); startMusic(); $('rewardModal').classList.remove('open'); });
$('rwLater').addEventListener('click', () => $('rewardModal').classList.remove('open'));
