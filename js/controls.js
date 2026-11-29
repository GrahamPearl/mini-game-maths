/* =========================================================
   8. STUDENT TOGGLES, GRADES & DIFFICULTY CONTROLS
========================================================= */
function syncGrade() {
  document.querySelectorAll('#gradeGroup .diff-btn').forEach(b => {
    b.classList.toggle('active', +b.dataset.grade === state.grade);
    b.disabled = state.isAssessment;
  });
  if (!state.student && !state.isAssessment) {
    const phase = state.grade <= 3 ? 'Foundation Phase CAPS' : 'Intermediate Phase';
    $('modeIndicator').textContent = `Grade ${state.grade} ${phase} · Practice`;
  }
}

function syncToggleUI() {
  syncGrade();
  const map = [
    ['chkAdd', 'add'],
    ['chkSub', 'sub'],
    ['chkMul', 'mul'],
    ['chkDiv', 'div'],
    ['chkPat', 'pat'],
    ['chkMeas', 'meas'],
    ['chkShape', 'shape'],
    ['chkData', 'data'],
    ['chkFrac', 'frac'],
    ['chkOrd', 'ord']
  ];
  map.forEach(([id, op]) => {
    const el = $(id);
    if (!el) return;
    el.checked = !!state.ops[op];
    el.disabled = state.isAssessment;
    const row = el.closest('.toggle-row');
    row.classList.toggle('checked', el.checked);
  });

  document.querySelectorAll('#diffGroup .diff-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.diff === state.diff);
    btn.disabled = state.isAssessment;
  });
}

['chkAdd', 'chkSub', 'chkMul', 'chkDiv', 'chkPat', 'chkMeas', 'chkShape', 'chkData', 'chkFrac', 'chkOrd'].forEach(id => {
  $(id).addEventListener('change', (e) => {
    if (state.isAssessment || state.student) return;
    const op = e.target.closest('.toggle-row').dataset.op;
    const nextState = { ...state.ops, [op]: e.target.checked };
    if (!Object.values(nextState).some(Boolean)) {
      e.target.checked = true;
      setFeedback('At least one CAPS topic must stay active!', 'bad');
      return;
    }
    state.ops = nextState;
    syncToggleUI();
    loadNextQuestion();
  });
});

document.querySelectorAll('#gradeGroup .diff-btn').forEach(b => b.addEventListener('click', () => {
  if (state.isAssessment || state.student) return;
  state.grade = +b.dataset.grade;
  syncToggleUI();
  loadNextQuestion();
}));

document.querySelectorAll('#diffGroup .diff-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (state.isAssessment || state.student) return;
    state.diff = btn.dataset.diff;
    syncToggleUI();
    loadNextQuestion();
  });
});

$('btnResetSession').addEventListener('click', () => {
  if (state.isAssessment || state.student) return;
  state.score = 0;
  state.streak = 0;
  updateStatChips();
  loadNextQuestion();
});
