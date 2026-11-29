/* =========================================================
   13a. STUDENT LOGIN, PROGRESSION (GRADES 1–5), AVATAR & EYE BREAK
========================================================= */
let roster = { students: [] };
try { const x = JSON.parse(localStorage.getItem(STORAGE_ROSTER) || 'null'); if (x && Array.isArray(x.students)) roster = x; } catch (e) {}
function saveRoster() { try { localStorage.setItem(STORAGE_ROSTER, JSON.stringify(roster)); } catch (e) {} }
function saveTeacher() { try { localStorage.setItem(STORAGE_TEACHER, JSON.stringify(teacherConfig)); } catch (e) {} }

// 15 progressive levels across Grades 1 to 5 (3 difficulty steps per grade)
const startLevel = g => Math.min(15, Math.max(1, (g - 1) * 3 + 1));
const DL = ['easy', 'medium', 'hard'];

function applyLevel() {
  const st = state.student;
  if (!st || state.isAssessment || state.track === 'sr') return;
  const L = st.lock || st.level || startLevel(st.grade);
  st.level = st.level || L;
  state.grade = Math.min(5, Math.max(1, 1 + Math.floor((L - 1) / 3)));
  state.diff = DL[(L - 1) % 3];
  state.ops = st.domain
    ? { add: false, sub: false, mul: false, div: false, pat: false, meas: false, shape: false, data: false, frac: false, ord: false, [st.domain]: true }
    : { ...ALLOPS };
  syncToggleUI();
  $('modeIndicator').textContent = `${st.avatar ? st.avatar.e : '🐰'} ${st.first} · Level ${L} (Gr ${state.grade}, ${state.diff})${st.lock ? ' 🔒' : ''}`;
}

function progress() {
  const st = state.student;
  if (!st || state.isAssessment || st.lock || state.track === 'sr') return;
  const rows = loadLog().records.filter(x => x.student === st.id && x.level === st.level).slice(-10);
  if (rows.length < 10) return;
  const p = pctOf(rows);
  if (p >= 80 && st.level < 15) { st.level++; setMascot('happy', `Level up! 🎉 Welcome to Level ${st.level}!`); }
  else if (p < 40 && st.level > startLevel(st.grade)) { st.level--; setMascot('pointing', `Let's practise Level ${st.level} a bit more.`); }
  saveRoster();
}

function paintWho() {
  const s = state.student;
  $('btnLogout').textContent = s ? '🚪 Log out' : '👤 Log in';
  ['btnAvatar', 'btnSend'].forEach(i => $(i).style.display = s ? '' : 'none');
  const a = s && s.avatar;
  $('brandBadge').textContent = a ? a.e : '🐰';
  $('brandBadge').style.background = a ? a.c : '';
  $('btnDuel').style.display = '';
  $('btnMusic').style.display = audOK() ? '' : 'none';
  if (s) netConnect(); else netDisconnect();
  paintCrowd();
}

function loginAs(s) {
  state.student = s;
  state.played = 0;
  $('loginModal').classList.remove('open');
  $('lgId').value = '';
  $('lgPin').value = '';
  $('lgMsg').textContent = '';
  paintWho();
  loadNextQuestion();
}

$('btnLogin').addEventListener('click', () => {
  const s2 = roster.students.find(x => x.id === $('lgId').value.trim());
  if (!s2 || s2.pin !== $('lgPin').value.trim()) { $('lgMsg').textContent = 'Hmm, that admin number or PIN is not right. Try again!'; return; }
  loginAs(s2);
});
$('lgPin').addEventListener('keydown', e => { if (e.key === 'Enter') $('btnLogin').click(); });
$('btnGuest').addEventListener('click', () => $('loginModal').classList.remove('open'));
$('btnLgTeacher').addEventListener('click', () => { $('loginModal').classList.remove('open'); $('btnOpenTeacher').click(); });
$('btnLogout').addEventListener('click', () => {
  if (state.isAssessment || state.duel) return;
  if (state.student) {
    saveRoster();
    syncResults();
    state.student = null;
    state.ops = { ...ALLOPS };
    paintWho();
    syncToggleUI();
  }
  $('loginModal').classList.add('open');
});

// Avatar customization
const AV_E = ['🐰', '🐱', '🦊', '🐼', '🐸', '🦁', '🐵', '🦄'], AV_C = ['#fde68a', '#bfdbfe', '#fecaca', '#bbf7d0', '#e9d5ff', '#fed7aa'];
$('btnAvatar').addEventListener('click', () => {
  const st = state.student;
  st.avatar = st.avatar || { e: '🐰', c: '#fde68a' };
  const paint = () => {
    $('avEmoji').innerHTML = AV_E.map(e => `<button class="star-btn" data-e="${e}" style="${st.avatar.e === e ? 'color:#000;outline:3px solid #a855f7;border-radius:12px' : ''}">${e}</button>`).join('');
    $('avColor').innerHTML = AV_C.map(c => `<button data-c="${c}" style="width:36px;height:36px;border-radius:50%;margin:4px;cursor:pointer;background:${c};border:${st.avatar.c === c ? '4px solid #a855f7' : '2px solid #cbd5e1'}"></button>`).join('');
    paintWho();
    applyLevel();
  };
  $('avEmoji').onclick = e => { const b = e.target.closest('[data-e]'); if (b) { st.avatar.e = b.dataset.e; saveRoster(); paint(); } };
  $('avColor').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { st.avatar.c = b.dataset.c; saveRoster(); paint(); } };
  paint();
  $('avatarModal').classList.add('open');
});
$('btnAvDone').addEventListener('click', () => $('avatarModal').classList.remove('open'));

// Session eye break
function startEye() {
  const st = state.student;
  state.played = 0;
  st.breaks = (st.breaks || 0) + 1;
  saveRoster();
  let n = 10;
  $('eyeCount').textContent = n;
  $('eyeModal').classList.add('open');
  const t0 = performance.now();
  const iv = setInterval(() => {
    n--;
    $('eyeCount').textContent = n;
    if (n <= 0) { clearInterval(iv); $('eyeModal').classList.remove('open'); state.qStartTime += performance.now() - t0; }
  }, 1000);
}
setInterval(() => {
  const st = state.student;
  if (!st || state.isAssessment || state.duel || document.querySelector('.modal-backdrop.open')) return;
  state.played++;
  st.playSec = (st.playSec || 0) + 1;
  if (state.played >= (teacherConfig.sessionMin || 5) * 60) startEye();
  else if (state.played % 15 === 0) saveRoster();
}, 1000);
