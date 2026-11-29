/* =========================================================
   15c. MUSIC & SOUND (generated rock loop + uploaded tracks)
========================================================= */
const aud = Object.assign({ on: false, sfx: true, vol: 0.5, track: 'gen' }, (() => { try { return JSON.parse(localStorage.getItem('rabbit_math_audio_v1')) || {}; } catch (e) { return {}; } })());
const saveAud = () => { try { localStorage.setItem('rabbit_math_audio_v1', JSON.stringify(aud)); } catch (e) {} };
const audOK = () => teacherConfig.audio !== false;
const quiet = () => state.isAssessment || $('eyeModal').classList.contains('open');
let ac, master, nb, mTimer, mStep = 0, mEl = null;
function actx() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = aud.vol; master.connect(ac.destination); }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(f, t, d, type, v) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d);
}
function noise(t, d, v, f) {
  if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s2 = ac.createBufferSource(), h = ac.createBiquadFilter(), g = ac.createGain(); s2.buffer = nb; h.type = 'highpass'; h.frequency.value = f;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s2.connect(h); h.connect(g); g.connect(master); s2.start(t); s2.stop(t + d);
}
const kick = t => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
  g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.25); };
const PROG = [[110, [220, 261.6, 329.6]], [87.3, [174.6, 220, 261.6]], [130.8, [261.6, 329.6, 392]], [98, [196, 246.9, 293.7]]];
function loop() {
  if (!aud.on || aud.track !== 'gen' || !audOK()) return;
  if (!quiet()) {
    const t = ac.currentTime + 0.05, bar = Math.floor(mStep / 16) % 4, k = mStep % 16, [root, ch] = PROG[bar];
    if (k % 4 === 0) kick(t); if (k === 4 || k === 12) noise(t, 0.14, 0.3, 1500); if (k % 2 === 0) noise(t, 0.04, 0.12, 7000);
    if (k % 2 === 0) tone(root, t, 0.22, 'triangle', 0.3);
    if (k % 2 === 1 || k % 4 === 2) tone(ch[(k >> 1) % 3] * (k % 8 === 6 ? 2 : 1), t, 0.14, 'square', 0.06 + 0.02 * crowdLv());
  }
  mStep++; mTimer = setTimeout(loop, 15000 / (112 + crowdLv() * 6));
}
const idb = () => new Promise((res, rej) => { const q = indexedDB.open('rabbit_math_audio', 1); q.onupgradeneeded = () => q.result.createObjectStore('t', { keyPath: 'id' }); q.onsuccess = () => res(q.result); q.onerror = rej; });
const idbAll = () => idb().then(db => new Promise(r => { const q = db.transaction('t').objectStore('t').getAll(); q.onsuccess = () => r(q.result); })).catch(() => []);
const idbPut = o => idb().then(db => db.transaction('t', 'readwrite').objectStore('t').put(o));
const idbDel = id => idb().then(db => db.transaction('t', 'readwrite').objectStore('t').delete(id));
function stopMusic() { clearTimeout(mTimer); mTimer = null; if (mEl) { mEl.pause(); mEl = null; } }
async function startMusic() {
  stopMusic(); if (!aud.on || !audOK()) return; actx();
  if (aud.track === 'gen') { loop(); return; }
  if (aud.track.startsWith('r:')) { mEl = new Audio(aud.track.slice(2)); mEl.loop = true; mEl.volume = aud.vol; mEl.play().catch(() => {}); return; }
  const t = (await idbAll()).find(x => x.id === aud.track);
  if (!t) { aud.track = 'gen'; saveAud(); loop(); return; }
  mEl = new Audio(URL.createObjectURL(t.blob)); mEl.loop = true; mEl.volume = aud.vol; mEl.play().catch(() => {});
}
function sfx(k) {
  if (!aud.sfx || !audOK() || !ac) return; actx(); const t = ac.currentTime;
  if (k === 'ok') [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.07, 0.18, 'triangle', 0.25));
  else if (k === 'bad') tone(150, t, 0.3, 'sawtooth', 0.2);
  else if (k === 'up') [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.08, 0.22, 'square', 0.15));
  else if (k === 'go') [392, 392, 523].forEach((f, i) => tone(f, t + i * 0.12, 0.2, 'square', 0.18));
}
async function paintMusic() {
  $('auOn').checked = aud.on; $('auSfx').checked = aud.sfx; $('auVol').value = aud.vol * 100;
  const all = await idbAll();
  $('auTrack').innerHTML = '<option value="gen">🎸 Generated rock loop</option>' + all.map(t => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('') + rewardOpts();
  $('auTrack').value = aud.track;
}
$('btnMusic').addEventListener('click', () => { actx(); paintMusic(); $('musicModal').classList.add('open'); });
$('btnMusicDone').addEventListener('click', () => $('musicModal').classList.remove('open'));
$('auOn').addEventListener('change', e => { aud.on = e.target.checked; saveAud(); if (aud.on) startMusic(); else stopMusic(); });
$('auSfx').addEventListener('change', e => { aud.sfx = e.target.checked; saveAud(); });
$('auVol').addEventListener('input', e => { aud.vol = e.target.value / 100; saveAud(); if (master) master.gain.value = aud.vol; if (mEl) mEl.volume = aud.vol; });
$('auTrack').addEventListener('change', e => { aud.track = e.target.value; saveAud(); if (aud.on) startMusic(); });
$('auUp').addEventListener('click', () => $('auFile').click());
$('auFile').addEventListener('change', async e => {
  for (const f of e.target.files) await idbPut({ id: 'u' + Date.now() + Math.random().toString(36).slice(2, 5), name: f.name, blob: f });
  e.target.value = ''; paintMusic();
});
$('auDel').addEventListener('click', async () => { if (aud.track !== 'gen' && !aud.track.startsWith('r:')) { await idbDel(aud.track); aud.track = 'gen'; saveAud(); paintMusic(); if (aud.on) startMusic(); } });
document.addEventListener('click', () => { if (aud.on && !mTimer && !mEl) startMusic(); }, { once: true });
setInterval(() => { if (mEl) mEl.muted = quiet(); }, 1000);
