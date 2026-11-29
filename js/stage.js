/* =========================================================
   6. EQUATION & VISUAL STAGE RENDERER
========================================================= */
const SYM = { '+': 'op_add', '−': 'op_sub', '×': 'op_mul', '÷': 'op_div', '=': 'op_eq' };

function makeSlot(cls) {
  const s = document.createElement('div');
  s.className = ('answer-slot ' + (cls || '')).trim();
  if (!state.userInput) {
    const p = document.createElement('span');
    p.style.cssText = 'font-size:1.9rem;font-weight:900;color:#93c5fd';
    p.textContent = '?';
    s.appendChild(p);
  } else if (state.currentQ && state.currentQ.isChoiceOnly) {
    s.innerHTML = shapeTile(state.userInput);
  } else {
    for (const ch of state.userInput) {
      const u = document.createElement('div');
      u.className = 'tile-unit' + (ch === '.' || ch === ':' ? ' dot' : '');
      const k = assets['num_' + ch];
      if (k) {
        const i = document.createElement('img');
        i.src = k;
        i.alt = ch;
        u.appendChild(i);
      } else {
        u.textContent = ch;
      }
      s.appendChild(u);
    }
  }
  return s;
}

function fracEl(t, cls) {
  const [n, d] = t.split('/');
  const w = document.createElement('div');
  w.className = 'frac';
  const top = n === '?' ? makeSlot(cls) : Object.assign(document.createElement('span'), { textContent: n });
  const bar = document.createElement('div');
  bar.className = 'bar';
  w.append(top, bar, Object.assign(document.createElement('span'), { textContent: d }));
  return w;
}

function renderEquationStage(statusClass = '') {
  const stage = $('equationStage');
  stage.innerHTML = '';
  const q = state.currentQ;

  // Render CAPS visual / contextual card if present
  if (q.prompt || q.visualHtml) {
    const vCard = document.createElement('div');
    vCard.className = 'visual-card';
    if (q.prompt) {
      const pTitle = document.createElement('div');
      pTitle.className = 'visual-prompt-title';
      pTitle.textContent = q.prompt;
      vCard.appendChild(pTitle);
    }
    if (q.visualHtml) {
      const vBody = document.createElement('div');
      vBody.style.width = '100%';
      vBody.style.display = 'flex';
      vBody.style.flexDirection = 'column';
      vBody.style.alignItems = 'center';
      vBody.innerHTML = q.visualHtml;
      vCard.appendChild(vBody);
    }
    stage.appendChild(vCard);
  }

  // Render token row
  const row = document.createElement('div');
  row.className = 'token-row';
  q.tokens.forEach(t => {
    if (t === '?') row.appendChild(makeSlot(statusClass));
    else if (SYM[t]) row.appendChild(renderOperatorTile(SYM[t], t));
    else if (/^[\d.]+$/.test(t)) row.appendChild(renderNumberTiles(t));
    else if (/^(\?|\d+)\/\d+$/.test(t)) row.appendChild(fracEl(t, statusClass));
    else if (/^[()]$/.test(t)) {
      const u = document.createElement('div');
      u.className = 'op-unit';
      u.style.cssText = 'width:36px;background:#f1f5f9;border-color:#cbd5e1;color:#475569';
      u.textContent = t;
      row.appendChild(u);
    } else {
      const l = document.createElement('span');
      l.className = 'lbl';
      l.textContent = t;
      row.appendChild(l);
    }
  });
  stage.appendChild(row);

  const typed = state.userInput ? (q.answerDisplay && state.userInput === q.answer ? q.answerDisplay : state.userInput) : '?';
  $('cleanReadout').textContent = 'Prompt:  ' +
    q.tokens.map(t => t === '?' ? typed : t.startsWith('?/') ? typed + t.slice(1) : t).join('  ');

  // Configure Keypad vs Quick Choices
  const choicePad = $('choicePad');
  const keypad = $('keypad');
  if (q.choices && q.choices.length) {
    choicePad.style.display = 'flex';
    choicePad.innerHTML = q.choices.map(c => `<button class="choice-btn" data-val="${c.value}">${c.html}</button>`).join('');
    choicePad.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.locked) return;
        state.userInput = btn.dataset.val;
        renderEquationStage();
        checkAnswer();
      });
    });
  } else {
    choicePad.style.display = 'none';
    choicePad.innerHTML = '';
  }

  keypad.style.display = q.isChoiceOnly ? 'none' : 'grid';
  $('btnDot').disabled = !q.decimal;
  $('btnColon').disabled = !q.allowColon;
  $('btnNeg').disabled = !q.allowNeg;
}

function loadNextQuestion() {
  applyLevel();
  state.currentQ = nextQuestion();
  state.hinted = false; clearHint(); autoRead();
  state.userInput = '';
  state.attempts = 0;
  state.wrongs = [];
  state.tags = [];
  state.locked = false;
  state.qStartTime = performance.now();
  renderEquationStage();
  setFeedback(
    state.currentQ.isChoiceOnly
      ? 'Tap the matching shape button below!'
      : 'Type your answer using the buttons or your keyboard!',
    'info'
  );
  setMascot('thinking', state.currentQ.prompt || 'Take your time and solve for the missing value!');
}

function appendDigit(d) {
  if (state.locked || (state.currentQ && state.currentQ.isChoiceOnly)) return;
  if (d === '.') {
    if (!state.currentQ.decimal || state.userInput.includes('.')) return;
    if (!state.userInput) state.userInput = '0';
    if (state.userInput.length >= 12) return;
    state.userInput += '.';
  } else if (d === '-') {
    if (!state.currentQ.allowNeg) return;
    state.userInput = state.userInput.startsWith('-') ? state.userInput.slice(1) : '-' + state.userInput;
  } else if (d === ':') {
    if (!state.currentQ.allowColon || state.userInput.includes(':') || !state.userInput) return;
    state.userInput += ':';
  } else {
    if (state.userInput.length >= 12) return;
    state.userInput = state.userInput === '0' ? d : state.userInput + d;
  }
  renderEquationStage();
}

function backspaceDigit() {
  if (state.locked) return;
  state.userInput = state.userInput.slice(0, -1);
  renderEquationStage();
}

function clearDigits() {
  if (state.locked) return;
  state.userInput = '';
  renderEquationStage();
}

function setFeedback(text, kind) {
  text = tr(text);
  const bar = $('feedbackBar');
  bar.className = `feedback-bar ${kind}`;
  bar.textContent = text;
}

function updateStatChips() {
  const starPrefix = assets.icon_star ? `<img src="${assets.icon_star}" alt="star" />` : '⭐';
  $('chipScore').innerHTML = `${starPrefix} Score: ${state.score}`;
  $('chipStreak').textContent = `🔥 Streak: ${state.streak}`;
}
