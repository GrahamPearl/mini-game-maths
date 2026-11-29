/* =========================================================
   9. TEACHER CONTROLLED TIMED ASSESSMENT
========================================================= */
function populateTeacherForm() {
  $('tTitle').value = teacherConfig.title;
  $('tStudent').value = teacherConfig.student || '';
  $('tMinutes').value = teacherConfig.minutes;
  $('tCount').value = teacherConfig.count;
  $('tDiff').value = teacherConfig.diff;
  $('tPin').value = teacherConfig.pin || '';
  $('tOpAdd').checked = !!teacherConfig.ops.add;
  $('tOpSub').checked = !!teacherConfig.ops.sub;
  $('tOpMul').checked = !!teacherConfig.ops.mul;
  $('tOpDiv').checked = !!teacherConfig.ops.div;
  $('tOpPat').checked = !!teacherConfig.ops.pat;
  $('tOpMeas').checked = !!teacherConfig.ops.meas;
  $('tOpData').checked = !!teacherConfig.ops.data;
  $('tBankMode').value = teacherConfig.bankMode || 'gen'; $('tTrack').value = teacherConfig.track || 'caps';
  $('tOpShape').checked = !!teacherConfig.ops.shape;
  $('tOpFrac').checked = !!teacherConfig.ops.frac;
  $('tOpOrd').checked = !!teacherConfig.ops.ord;
  $('tGrade').value = String(teacherConfig.grade || 2);
}

function readTeacherForm() {
  const ops = {
    add: $('tOpAdd').checked,
    sub: $('tOpSub').checked,
    mul: $('tOpMul').checked,
    div: $('tOpDiv').checked,
    pat: $('tOpPat').checked,
    meas: $('tOpMeas').checked,
    data: $('tOpData').checked,
    shape: $('tOpShape').checked,
    frac: $('tOpFrac').checked,
    ord: $('tOpOrd').checked
  };
  if (!Object.values(ops).some(Boolean)) ops.add = true;
  teacherConfig = {
    title: $('tTitle').value.trim() || 'CAPS Math Assessment',
    student: $('tStudent').value.trim(),
    minutes: Math.max(1, Math.min(60, parseInt($('tMinutes').value, 10) || 5)),
    count: Math.max(3, Math.min(50, parseInt($('tCount').value, 10) || 10)),
    diff: $('tDiff').value,
    grade: parseInt($('tGrade').value, 10) || 2,
    sessionMin: teacherConfig.sessionMin || 5,
    audio: teacherConfig.audio,
    rewards: teacherConfig.rewards,
    blocked: teacherConfig.blocked, bank: teacherConfig.bank, lang: teacherConfig.lang,
    bankMode: $('tBankMode').value, track: $('tTrack').value,
    pin: $('tPin').value.trim(),
    ops
  };
  localStorage.setItem(STORAGE_TEACHER, JSON.stringify(teacherConfig));
}

$('btnOpenTeacher').addEventListener('click', () => {
  populateTeacherForm();
  const gate = $('teacherPinGate');
  const body = $('teacherControlsBody');
  if (teacherConfig.pin) {
    gate.style.display = 'block';
    body.style.display = 'none';
    $('pinVerifyInput').value = '';
  } else {
    gate.style.display = 'none';
    body.style.display = 'block';
  }
  showTab('setup');
  $('teacherModal').classList.add('open');
});

$('btnUnlockPin').addEventListener('click', () => {
  if ($('pinVerifyInput').value.trim() === teacherConfig.pin) {
    $('teacherPinGate').style.display = 'none';
    $('teacherControlsBody').style.display = 'block';
  } else {
    setFeedback('Incorrect Teacher PIN.', 'bad');
  }
});

$('btnCloseTeacher').addEventListener('click', () => $('teacherModal').classList.remove('open'));
$('btnSaveTeacherConfig').addEventListener('click', () => {
  readTeacherForm();
  setFeedback('Teacher assessment settings saved!', 'good');
});

function formatClock(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

function updateAssessmentBanner() {
  $('bannerTitle').textContent = teacherConfig.student ? `${teacherConfig.title} (${teacherConfig.student})` : teacherConfig.title;
  $('bannerProgress').textContent = `${Math.min(state.assessIndex + 1, state.assessTotal)} / ${state.assessTotal}`;
  $('assessmentClock').textContent = formatClock(state.assessTimeLeft);
}

$('btnStartAssessment').addEventListener('click', () => {
  readTeacherForm();
  $('teacherModal').classList.remove('open');

  state.isAssessment = true;
  state.preTrack = state.track; state.bankUsed = [];
  { const tk = teacherConfig.track || 'caps'; if (tk.startsWith('sr')) { setTrack('sr', true); state.srGrade = +tk.slice(2); } else if (state.track === 'sr') setTrack('caps', true); }
  state.ops = { ...teacherConfig.ops };
  state.diff = teacherConfig.diff;
  state.grade = teacherConfig.grade || 2;
  state.sessionId = Date.now();
  state.score = 0;
  state.streak = 0;
  state.assessIndex = 0;
  state.assessTotal = teacherConfig.count;
  state.assessHistory = [];
  state.assessTimeLeft = teacherConfig.minutes * 60;

  syncToggleUI();
  updateStatChips();
  $('assessmentBanner').classList.add('active');
  $('modeIndicator').textContent = `🔒 Grade ${state.grade} Timed Assessment`;
  $('btnResetSession').disabled = true;
  updateAssessmentBanner();

  clearInterval(state.assessTimerInterval);
  state.assessTimerInterval = setInterval(() => {
    state.assessTimeLeft -= 1;
    updateAssessmentBanner();
    if (state.assessTimeLeft <= 0) finishAssessment('Time is up!');
  }, 1000);

  loadNextQuestion();
});

$('btnEndAssessmentEarly').addEventListener('click', () => finishAssessment('Assessment finished early.'));

function finishAssessment(reason) {
  clearInterval(state.assessTimerInterval);
  state.isAssessment = false;
  $('assessmentBanner').classList.remove('active');
  $('btnResetSession').disabled = false;
  syncToggleUI();

  const solved = state.assessHistory.length;
  const firstTryCount = state.assessHistory.filter(r => r.attempts === 1).length;
  const accuracyPct = solved ? Math.round((firstTryCount / solved) * 100) : 0;

  let rowsHtml = state.assessHistory.map((item, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td><strong>${esc(item.equation)}</strong></td>
      <td>${item.attempts}</td>
      <td>${item.timeSec}s</td>
      <td>+${item.points}</td>
    </tr>
  `).join('');

  if (!rowsHtml) {
    rowsHtml = `<tr><td colspan="5" style="text-align:center;">No questions were completed before the timer ended.</td></tr>`;
  }

  $('reportSummary').innerHTML = `
    <p style="font-weight:700; color:#4f46e5; margin-top:0;">${reason}</p>
    <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-bottom:14px;">
      <div class="chip score" style="justify-content:center;">⭐ Total Score: ${state.score}</div>
      <div class="chip streak" style="justify-content:center;">✅ Solved: ${solved} / ${state.assessTotal}</div>
      <div class="chip qtime" style="justify-content:center;">🎯 1st-Try Accuracy: ${accuracyPct}%</div>
    </div>
    <table class="report-table">
      <thead><tr><th>#</th><th>Task / Equation</th><th>Attempts</th><th>Time</th><th>Points</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;

  unlockReward(reason);
  if (state.preTrack) { setTrack(state.preTrack, true); state.preTrack = null; }
  $('reportModal').classList.add('open');
  openCheckin();
  loadNextQuestion();
}

$('btnCloseReport').addEventListener('click', () => $('reportModal').classList.remove('open'));
