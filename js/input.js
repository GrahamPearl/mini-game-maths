/* =========================================================
   11. KEYPAD, KEYBOARD & LIVE QUESTION TIMER
========================================================= */
document.querySelectorAll('#keypad .key-btn[data-digit]').forEach(btn => {
  btn.addEventListener('click', () => appendDigit(btn.dataset.digit));
});
$('btnDot').addEventListener('click', () => appendDigit('.'));
$('btnColon').addEventListener('click', () => appendDigit(':'));
$('btnBackspace').addEventListener('click', backspaceDigit);
$('btnClear').addEventListener('click', clearDigits);
$('btnSubmit').addEventListener('click', checkAnswer);

window.addEventListener('keydown', (e) => {
  if (document.querySelector('.modal-backdrop.open')) return;
  if (e.key >= '0' && e.key <= '9') appendDigit(e.key);
  else if (e.key === '.') appendDigit('.');
  else if (e.key === ':') appendDigit(':');
  else if (e.key === 'Backspace') { e.preventDefault(); backspaceDigit(); }
  else if (e.key === 'Escape') clearDigits();
  else if (e.key === 'Enter') { e.preventDefault(); checkAnswer(); }
});

state.qTimerInterval = setInterval(() => {
  if (!state.locked) {
    const sec = ((performance.now() - state.qStartTime) / 1000).toFixed(1);
    $('chipQTime').textContent = `⏱️ ${sec}s`;
  }
}, 100);
