/* =========================================================
   2. ASSET RENDERING HELPERS
========================================================= */
function applyBackgroundAsset() {
  document.body.style.backgroundImage = assets.bg_main ? `url("${assets.bg_main}")` : '';
}

function renderNumberTiles(numVal) {
  const str = String(numVal);
  const wrap = document.createElement('div');
  wrap.className = 'number-group';

  const directKey = `num_${numVal}`;
  if (numVal >= 0 && numVal <= 20 && assets[directKey]) {
    const unit = document.createElement('div');
    unit.className = 'tile-unit';
    const img = document.createElement('img');
    img.src = assets[directKey];
    img.alt = str;
    unit.appendChild(img);
    wrap.appendChild(unit);
    return wrap;
  }

  for (const ch of str) {
    const unit = document.createElement('div');
    unit.className = 'tile-unit';
    const dKey = `num_${ch}`;
    if (ch === '.' || ch === ':') unit.classList.add('dot');
    if (assets[dKey]) {
      const img = document.createElement('img');
      img.src = assets[dKey];
      img.alt = ch;
      unit.appendChild(img);
    } else {
      unit.textContent = ch;
    }
    wrap.appendChild(unit);
  }
  return wrap;
}

function renderOperatorTile(opKey, symbolChar) {
  const unit = document.createElement('div');
  unit.className = 'op-unit';
  if (assets[opKey]) {
    const img = document.createElement('img');
    img.src = assets[opKey];
    img.alt = symbolChar;
    unit.appendChild(img);
  } else {
    unit.textContent = symbolChar;
  }
  return unit;
}

function setMascot(mood, message) {
  if (message) message = tr(message);
  const avatar = $('mascotAvatar');
  const speech = $('mascotSpeech');
  const map = {
    idle: { key: 'rabbit_idle', emoji: '🐰' },
    thinking: { key: 'rabbit_thinking', emoji: '🤔' },
    happy: { key: 'rabbit_happy', emoji: '🥳' },
    pointing: { key: 'rabbit_pointing', emoji: '👉' }
  };
  const chosen = map[mood] || map.idle;
  if (assets[chosen.key]) {
    avatar.innerHTML = `<img src="${assets[chosen.key]}" alt="Rabbit Mascot" />`;
  } else {
    avatar.textContent = chosen.emoji;
  }
  if (message) speech.textContent = message;
}
