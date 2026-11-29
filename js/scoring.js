/* =========================================================
   7. SCORING & ANSWER CHECKING
========================================================= */
function calculatePoints(elapsedSec, attempts, diff) {
  const multMap = { easy: 1.0, medium: 1.5, hard: 2.0 };
  const targetSecMap = { easy: 15, medium: 20, hard: 25 };

  const mult = multMap[diff] || 1.0;
  const basePts = Math.round(100 * mult);
  const accuracyBonus = Math.max(0, 50 - attempts * 20);
  const targetSec = targetSecMap[diff] || 18;
  const ratio = Math.max(0, Math.min(1, (targetSec - elapsedSec) / targetSec));
  const speedBonus = Math.round(ratio * 50);

  return {
    total: basePts + accuracyBonus + speedBonus,
    basePts,
    accuracyBonus,
    speedBonus
  };
}

function isCorrectAnswer(q, rawInput) {
  if (q.isChoiceOnly || q.isStringAns) {
    return rawInput.trim() === String(q.answer).trim();
  }
  const guess = parseFloat(rawInput);
  return !isNaN(guess) && Math.abs(guess - Number(q.answer)) < 1e-6;
}

function checkAnswer() {
  if (state.locked || !state.userInput) return;
  const q = state.currentQ;
  const elapsedSec = (performance.now() - state.qStartTime) / 1000;

  if (isCorrectAnswer(q, state.userInput)) {
    if (state.duel) { duelCorrect(); return; }
    state.locked = true;
    const pts = calculatePoints(elapsedSec, state.attempts, q.diff);
    state.score += pts.total;
    rockHit(true, pts.total);
    state.streak += 1;
    updateStatChips();

    const dispAns = q.answerDisplay || q.answer;
    const filled = q.tokens.join(' ').replace('?', dispAns);
    renderEquationStage('correct');
    setFeedback(`🎉 Well done! +${pts.total} pts (Base ${pts.basePts} + Accuracy ${pts.accuracyBonus} + Speed ${pts.speedBonus})`, 'good');
    setMascot('happy', `Spot on! ${filled}`);
    logAttempt(q, elapsedSec);
    progress();

    if (state.isAssessment) {
      state.assessHistory.push({
        equation: (q.prompt ? q.prompt + ' ' : '') + filled,
        answer: dispAns,
        attempts: state.attempts + 1,
        timeSec: elapsedSec.toFixed(1),
        points: pts.total,
        correct: true
      });
      state.assessIndex += 1;
      updateAssessmentBanner();
    }

    setTimeout(() => {
      if (state.isAssessment && state.assessIndex >= state.assessTotal) {
        finishAssessment('Completed all CAPS assessment questions!');
      } else {
        loadNextQuestion();
      }
    }, 1150);
  } else {
    if (state.duel) { duelWrong(); return; }
    state.attempts += 1;
    state.streak = 0;
    rockHit(false); offerHint();
    const wrongLabel = q.isChoiceOnly ? (q.choices.find(c => c.value === state.userInput)?.value || state.userInput) : state.userInput;
    state.wrongs.push(wrongLabel);
    state.tags.push(classify(q, state.userInput));
    updateStatChips();
    renderEquationStage('wrong');
    setFeedback(`Not quite (${wrongLabel}). Look closely and try again!`, 'bad');
    setMascot('pointing', `Let’s check the numbers, clock, or key and try again!`);
    state.userInput = '';
    setTimeout(() => { if (!state.locked) renderEquationStage(); }, 550);
  }
}
