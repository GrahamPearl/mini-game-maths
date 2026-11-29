/* =========================================================
   17c. ACCESSIBILITY, READ ALOUD & LANGUAGES (English / Afrikaans / isiZulu)
========================================================= */
const TR = [['🎉 Awesome!', '🎉 Fantasties!', '🎉 Kuhle kakhulu!'], ['Spot on!', 'Reg so!', 'Kulungile impela!'], ['Not quite', 'Amper reg', 'Akulungile kahle'], ['Try again!', 'Probeer weer!', 'Zama futhi!'],
  ['Take your time and solve for the missing number!', 'Neem jou tyd en vind die ontbrekende getal!', 'Thatha isikhathi sakho uthole inombolo elahlekile!'], ['Level up!', 'Vlak op!', 'Ukhuphuke ileveli!'], ['Look closely and try again!', 'Kyk mooi en probeer weer!', 'Bheka kahle futhi uzame futhi!'],
  ['Type your answer using the number buttons or your keyboard!', 'Tik jou antwoord met die getalknoppies of jou sleutelbord!', 'Thayipha impendulo yakho usebenzisa izinkinobho zezinombolo noma ikhibhodi yakho!'],
  ['Look at something far away and blink slowly.', 'Kyk na iets ver weg en knip stadig.', 'Buka into ekude futhi ucwayize kancane.'], ['Brackets first!', 'Hakies eerste!', 'Okungaphakathi kwamabhrekhethi kuqala!'],
  ['Then × and ÷, then + and −, from left to right.', 'Dan × en ÷, dan + en −, van links na regs.', 'Bese × no ÷, bese + no −, kusuka kwesobunxele kuye kwesokudla.']];
const UI = { btnLogin: ["Let's play!", 'Kom ons speel!', 'Asidlale!'], btnGuest: ['Guest', 'Gas', 'Isivakashi'], btnHint: ['💡 Show me how', '💡 Wys my hoe', '💡 Ngibonise'],
  btnSubmit: ['✓ Check Answer (Enter)', '✓ Kontroleer antwoord (Enter)', '✓ Hlola impendulo (Enter)'], btnClear: ['Clear', 'Vee uit', 'Sula'], btnBackspace: ['⌫ Back', '⌫ Terug', '⌫ Emuva'],
  btnReflect: ['💬 Finish & Reflect', '💬 Klaar & Besin', '💬 Qeda & Cabanga'], btnDuel: ['⚔️ Duel', '⚔️ Tweestryd', '⚔️ Umqhudelwano'], lgH: ['🐰 Student Login', '🐰 Leerder-aanmelding', '🐰 Ukungena Komfundi'],
  eyeH: ['👀 Eye break!', '👀 Oogrus!', '👀 Ukuphumula Amehlo!'], eyeP: ['Look at something far away and blink slowly.', 'Kyk na iets ver weg en knip stadig.', 'Buka into ekude futhi ucwayize kancane.'] };
Object.keys(UI).forEach(id => { UI[id].orig = UI[id][0]; });
const a11y = Object.assign({ lang: '', zoom: '1', hc: false, rm: false, dys: false, auto: false }, (() => { try { return JSON.parse(localStorage.getItem('rabbit_math_a11y_v1')) || {}; } catch (e) { return {}; } })());
const curLang = () => a11y.lang || teacherConfig.lang || 'en', LI = { en: 0, af: 1, zu: 2 };
function tr(txt) { const i = LI[curLang()] || 0; if (!i || typeof txt !== 'string') return txt; TR.forEach(r => { if (txt.includes(r[0])) txt = txt.split(r[0]).join(r[i]); }); return txt; }
function applyLang() { const i = LI[curLang()] || 0; Object.keys(UI).forEach(id => { const el = $(id); if (el && !(id === 'btnLogin' && false)) el.textContent = UI[id][i]; }); }
function applyA11y() {
  document.body.style.zoom = a11y.zoom; document.body.classList.toggle('hc', !!a11y.hc); document.body.classList.toggle('rm', !!a11y.rm); document.body.classList.toggle('dys', !!a11y.dys);
  try { localStorage.setItem('rabbit_math_a11y_v1', JSON.stringify(a11y)); } catch (e) {} applyLang();
}
const SPEAK = { en: ['plus', 'minus', 'times', 'divided by', 'equals', 'what number', 'over'], af: ['plus', 'min', 'maal', 'gedeel deur', 'is gelyk aan', 'watter getal', 'oor'], zu: ['kanye no', 'susa', 'izikhathi', 'hlukanisa ngo', 'kulingana no', 'iyiphi inombolo', 'phezu kwe'] };
function speakQ() {
  if (!window.speechSynthesis || !state.currentQ) return; const q = state.currentQ, w = SPEAK[curLang()] || SPEAK.en;
  const m = { '+': w[0], '−': w[1], '×': w[2], '÷': w[3], '=': w[4] };
  const parts = q.tokens.map(t => m[t] || (t === '?' ? w[5] : /^(\?|\d+)\/\d+$/.test(t) ? t.replace('?', w[5]).replace('/', ' ' + w[6] + ' ') : t));
  const u = new SpeechSynthesisUtterance(((q.prompt ? q.prompt + '. ' : '') + parts.join(' ')).replace(/\|/g, ''));
  u.lang = { en: 'en-ZA', af: 'af-ZA', zu: 'zu-ZA' }[curLang()] || 'en-ZA'; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
function autoRead() { if (a11y.auto) setTimeout(speakQ, 150); }
$('btnSpeak').addEventListener('click', speakQ);
$('btnA11y').addEventListener('click', () => {
  $('a11yLang').value = a11y.lang; $('a11yZoom').value = a11y.zoom; $('a11yHc').checked = a11y.hc; $('a11yRm').checked = a11y.rm; $('a11yDys').checked = a11y.dys; $('a11yAuto').checked = a11y.auto;
  $('a11yModal').classList.add('open');
});
$('btnA11yDone').addEventListener('click', () => $('a11yModal').classList.remove('open'));
[['a11yLang', 'lang'], ['a11yZoom', 'zoom']].forEach(([id, k]) => $(id).addEventListener('change', e => { a11y[k] = e.target.value; applyA11y(); }));
[['a11yHc', 'hc'], ['a11yRm', 'rm'], ['a11yDys', 'dys'], ['a11yAuto', 'auto']].forEach(([id, k]) => $(id).addEventListener('change', e => { a11y[k] = e.target.checked; applyA11y(); }));
