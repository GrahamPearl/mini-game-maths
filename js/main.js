/* =========================================================
   14. BOOTSTRAP — runs last, after every other script has loaded
========================================================= */
applyA11y();

// Offer the login screen when a roster already exists
if (roster.students.length) $('loginModal').classList.add('open');

// Crowd meter + class-server roster
paintCrowd();
if (NET) pullRoster().then(() => { if (roster.students.length && !state.student) $('loginModal').classList.add('open'); });

// Offline / install support (needs http(s), served by server.js)
if ('serviceWorker' in navigator && window.isSecureContext && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

applyBackgroundAsset();
renderAssetGrid();
syncToggleUI();
updateStatChips();
loadNextQuestion();
