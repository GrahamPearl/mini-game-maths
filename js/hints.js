/* =========================================================
   17a. HINTS & WORKED EXAMPLES
========================================================= */
const TIPS = {
  pat: 'Look at how each step changes. Find the rule (add, subtract or repeat), then use it for the next step.',
  meas: 'Check the units first: 1 m = 100 cm, 1 kg = 1 000 g, 1 l = 1 000 ml. On a clock the short hand shows the hour.',
  shape: 'Sides are straight edges. Corners (vertices) are where sides meet. On 3D shapes, faces are flat surfaces and edges are where faces meet.',
  data: 'Read the key first (one picture = how many?). Count the pictures in each row, then multiply by the key.',
  add: 'Line up the place values and add from the ones, carrying when you reach 10.', sub: 'Line up the place values and subtract from the ones, borrowing when you need to.',
  mul: 'Break the multiplication into easier parts, or use skip counting.', div: 'Division is sharing equally. Use the matching multiplication fact.',
  frac: 'The bottom number shows how many equal parts. The top number shows how many parts we have.',
  ord: 'Brackets first, then × and ÷, then + and −. Work from left to right.',
  pv: 'Write the number in a place-value chart. The value of a digit = the digit × its place (ones, tens, hundreds…).',
  fac: 'Factors multiply to make the number. Multiples are in its times table. LCM: list multiples. HCF: list factors.',
  frc: 'Make the bottoms (denominators) the same before adding or subtracting. Then work with the tops (numerators).',
  dec: 'Line up the decimal points. For × and ÷ ignore the point, calculate, then put it back.',
  pct: 'Percent means "out of 100". 10% = ÷10, 50% = half, 25% = a quarter.', rat: 'A ratio compares amounts. Divide or multiply both parts by the same number.',
  int: 'Same signs: add and keep the sign. Different signs: subtract and keep the sign of the bigger number. Negative × negative = positive.',
  exp: 'A square is a number times itself (n × n). A cube is n × n × n. Roots go the other way.', alg: 'Do the opposite operation on both sides until x is alone.',
  geo: 'Rectangle area = l × w. Triangle area = ½ × b × h. Circle: area = π × r², circumference = 2 × π × r. Angles: straight line = 180°, triangle = 180°.',
  mea: 'Check the units first, then convert. For time, count up in hours and minutes.', dat: 'Mean = total ÷ count. Median = middle after ordering. Mode = most often. Range = biggest − smallest.'
};
const bar = (n, d) => `<div class="fb">${Array.from({ length: d }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
const dots = (a, b) => a * b > 144 ? '' : `<div style="display:inline-grid;grid-template-columns:repeat(${b},16px);gap:3px;margin:6px 0">${'<span class="dot"></span>'.repeat(a * b)}</div>`;
const nline = (a, b, sub) => `<svg viewBox="0 0 320 70" width="300" height="66"><line x1="20" y1="48" x2="300" y2="48" stroke="#334155" stroke-width="3"/>
  <circle cx="50" cy="48" r="6" fill="#f97316"/><circle cx="270" cy="48" r="6" fill="#a855f7"/>
  <path d="M${sub ? 270 : 50} 40 Q160 0 ${sub ? 50 : 270} 40" fill="none" stroke="#3b82f6" stroke-width="3"/>
  <text x="${sub ? 270 : 50}" y="66" text-anchor="middle" font-weight="800">${sub ? a : a}</text><text x="${sub ? 50 : 270}" y="66" text-anchor="middle" font-weight="800">?</text>
  <text x="160" y="16" text-anchor="middle" font-weight="800" fill="#1d4ed8">${sub ? '−' : '+'}${b}</text></svg>`;
function buildHint(q) {
  const t = q.tokens, eq = t.indexOf('='), L = eq < 0 ? t : t.slice(0, eq), isN = x => /^-?[\d.]+$/.test(x);
  let steps = [], vis = '';
  if (L.length === 3 && isN(L[0]) && isN(L[2]) && '+−×÷'.includes(L[1])) {
    const a = +L[0], b = +L[2], op = L[1], whole = Number.isInteger(a) && Number.isInteger(b), tn = Math.floor(b / 10) * 10, on = b % 10;
    if (op === '+') {
      if (whole && b >= 10 && on) steps = [`Break ${b} into ${tn} and ${on}.`, `Add the tens: ${a} + ${tn} = ${a + tn}.`, `Now add the ones: ${a + tn} + ${on} = ?`];
      else steps = ['Line up the digits (or decimal points) and add column by column, starting at the ones.'];
      if (whole && a + b <= 200) vis = nline(a, b, false);
    } else if (op === '−') {
      if (whole && b >= 10 && on) steps = [`Break ${b} into ${tn} and ${on}.`, `Take away the tens: ${a} − ${tn} = ${a - tn}.`, `Now take away the ones: ${a - tn} − ${on} = ?`];
      else steps = [`Think: how far is it from ${b} up to ${a}?`, 'Or line up the digits and subtract column by column, borrowing when needed.'];
      if (whole && a <= 200) vis = nline(a, b, true);
    } else if (op === '×') {
      if (whole && b >= 10 && on && a < 1000) steps = [`Break ${b} into ${tn} and ${on}.`, `${a} × ${tn} = ${a * tn}`, `${a} × ${on} = ${a * on}`, `Add the two parts: ${a * tn} + ${a * on} = ?`];
      else if (whole && a <= 12 && b <= 12) { steps = [`Think of ${a} rows with ${b} in each row.`, `Skip count by ${b}, ${a} times.`]; vis = dots(a, b); }
      else steps = ['Ignore any decimal points and multiply. Then count the decimal places and put the point back.'];
    } else {
      steps = [`Ask: ${b} × ? = ${a}.`, `Count up in the ${b} times table (${b}, ${b * 2}, ${b * 3}, …) until you reach ${a}.`];
      if (whole && a <= 60 && b > 0 && a % b === 0) vis = `<div>Share ${a} into groups of ${b}:</div>` + dots(a / b, b);
    }
  } else if (L.includes('?') && L.includes('×') && eq >= 0 && isN(t[eq + 1] || '') && isN(L[0])) {
    steps = [`${L[0]} × ? = ${t[eq + 1]}. Use division: ${t[eq + 1]} ÷ ${L[0]} = ?`];
  } else if (t.some(x => /^(\d+|\?)\/\d+$/.test(x))) {
    t.filter(x => /^\d+\/\d+$/.test(x)).slice(0, 2).forEach(f => { const [n, d] = f.split('/').map(Number); if (d <= 12) vis += `<div>${f}</div>` + bar(n, d); });
    const eqf = t.find(x => /^\?\/\d+$/.test(x)), f0 = t.find(x => /^\d+\/\d+$/.test(x));
    if (t.includes('=') && eqf && f0 && t.length === 3) { const [, b] = f0.split('/').map(Number), n2 = +eqf.split('/')[1]; if (b && n2 % b === 0) steps = [`The bottom changed from ${b} to ${n2}: ${n2} ÷ ${b} = ${n2 / b}.`, `Do the same to the top number.`]; }
    else if (t.includes('+') || t.includes('−')) steps = ['Same bottom number? Then add or subtract only the top numbers.', 'Different bottoms? Change them to a common bottom number first.'];
  } else if (t.includes('(')) {
    const i = t.indexOf('('), j = t.indexOf(')', i);
    try { const inner = t.slice(i + 1, j).join(' ').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); steps = ['Brackets first!', `( ${t.slice(i + 1, j).join(' ')} ) = ${Function('return ' + inner)()}`, 'Then × and ÷, then + and −, from left to right.']; } catch (e) {}
  }
  return { vis, steps, tip: TIPS[q.skill] || TIPS[q.domain] || '' };
}
function clearHint() {
  $('hintBody').style.display = 'none'; $('hintBody').innerHTML = ''; $('btnHint').classList.remove('pulse');
  const q = state.currentQ; $('hintBar').style.display = (state.isAssessment || state.duel) ? 'none' : '';
  $('btnHint').style.display = q && q.domain === 'custom' ? 'none' : '';
}
function offerHint() { if (state.attempts >= 2) $('btnHint').classList.add('pulse'); }
$('btnHint').addEventListener('click', () => {
  const h = buildHint(state.currentQ); state.hinted = true; $('btnHint').classList.remove('pulse');
  $('hintBody').innerHTML = h.vis + (h.steps.length ? '<ol>' + h.steps.map(x => `<li>${esc(tr(x))}</li>`).join('') + '</ol>' : '') + (h.tip ? `<div class="tip">💡 ${esc(h.tip)}</div>` : '');
  $('hintBody').style.display = 'block';
});
