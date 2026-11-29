/* =========================================================
   3c. GRADES 5–7 SENIOR PHASE TRACK: CAPS MAP + GENERATORS
========================================================= */
const SRT = { sign: 'Sign / Integer Rule Error', frac: 'Fraction / Percent / Ratio Concept Error', form: 'Formula / Unit Error',
  inv: 'Inverse Operation / Algebra Error', ctr: 'Data Measure / Probability Error', pow: 'Power / Root Misconception',
  fac: 'Factor / Multiple Mix-Up', rnd: 'Rounding Rule Error' };
const NUM = 'Numbers, Operations & Relationships';
const SR = [
  ['pv', 'Place Value & Rounding', NUM, [['pv_val', 'Value of a digit', [5, 6, 7]], ['pv_rnd', 'Rounding whole numbers', [5, 6, 7]]]],
  ['fac', 'Factors, Multiples & Primes', NUM, [['fac_cnt', 'Counting factors', [5, 6, 7]], ['fac_lcm', 'Lowest common multiple', [5, 6, 7]], ['fac_hcf', 'Highest common factor', [6, 7]], ['fac_prm', 'Prime numbers', [6, 7]]]],
  ['frc', 'Common Fractions', NUM, [['frc_eq', 'Equivalent fractions', [5, 6]], ['frc_add', 'Add / subtract fractions', [5, 6, 7]], ['frc_mix', 'Mixed numbers', [5, 6, 7]], ['frc_of', 'Fraction of an amount', [5, 6, 7]], ['frc_mul', 'Multiply fractions', [6, 7]]]],
  ['dec', 'Decimal Fractions', NUM, [['dec_add', 'Add / subtract decimals', [5, 6, 7]], ['dec_mul', 'Multiply decimals', [6, 7]], ['dec_div', 'Divide decimals', [6, 7]], ['dec_rnd', 'Round decimals', [5, 6, 7]]]],
  ['pct', 'Percentages', NUM, [['pct_of', 'Percentage of an amount', [5, 6, 7]], ['pct_conv', 'Fraction to percentage', [5, 6, 7]], ['pct_chg', 'Discount / percentage change', [7]]]],
  ['rat', 'Ratio & Rate', NUM, [['rat_simp', 'Equivalent ratios', [6, 7]], ['rat_shr', 'Sharing in a ratio', [6, 7]], ['rat_rate', 'Rate / average speed', [6, 7]]]],
  ['int', 'Integers', NUM, [['int_add', 'Add integers', [7]], ['int_sub', 'Subtract integers', [7]], ['int_mul', 'Multiply / divide integers', [7]]]],
  ['exp', 'Exponents & Roots', NUM, [['exp_sq', 'Squares & cubes', [6, 7]], ['exp_rt', 'Square & cube roots', [6, 7]], ['exp_pow', 'Powers', [7]]]],
  ['alg', 'Patterns & Algebra', 'Patterns, Functions & Algebra', [['alg_sub', 'Substitution', [5, 6, 7]], ['alg_eq', 'Solve equations', [6, 7]], ['alg_nth', 'Number patterns & rules', [5, 6, 7]]]],
  ['geo', 'Geometry, Area & Volume', 'Space & Shape / Measurement', [['geo_ang', 'Angles', [5, 6, 7]], ['geo_per', 'Perimeter / circumference', [5, 6, 7]], ['geo_area', 'Area', [5, 6, 7]], ['geo_vol', 'Volume', [5, 6, 7]]]],
  ['mea', 'Measurement', 'Measurement', [['mea_conv', 'Unit conversions', [5, 6, 7]], ['mea_time', 'Time & duration', [5, 6, 7]]]],
  ['dat', 'Data & Probability', 'Data Handling', [['dat_ctr', 'Mean, median, mode & range', [5, 6, 7]], ['dat_prb', 'Probability', [7]]]]
];
const SR_SUBS = SR.flatMap(s => s[3].map(x => ({ k: x[0], n: x[1], g: x[2], sk: s[0] })));
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const g3 = (g, a, b, c) => g === 5 ? a : g === 6 ? b : c;
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;
const ng = x => x < 0 ? ['(', '−' + (-x), ')'] : [String(x)];
const mk = (prompt, tokens, answer, extra) => ({ prompt, tokens, answer, ...extra });
const uniq = n => { const s = new Set(); while (s.size < n) s.add(r(2, 25)); return [...s]; };
const sum = a => a.reduce((x, y) => x + y, 0);

const SRGEN = {
  pv_val(g) {
    const n = g3(g, 6, 7, 9); let s, p, dg, t = 0;
    do { s = String(r(1, 9)) + Array.from({ length: n - 1 }, () => r(0, 9)).join(''); p = r(0, n - 1); dg = s[p]; t++; }
    while (t < 40 && (dg === '0' || s.split(dg).length !== 2));
    return mk(`What is the VALUE of the digit ${dg} in ${fmt(s)}?`, ['Value', '=', '?'], +dg * 10 ** (n - 1 - p));
  },
  pv_rnd(g) {
    const p = pick(g3(g, [10, 100], [100, 1000, 10000], [1000, 10000, 100000])), n = r(1001, g3(g, 99999, 999999, 9999999));
    return mk(`Round ${fmt(n)} to the nearest ${fmt(p)}.`, ['≈', '?'], Math.round(n / p) * p, { alt: [Math.floor(n / p) * p], altTag: SRT.rnd });
  },
  fac_cnt(g) {
    const n = pick(g === 5 ? [12, 18, 20, 24, 28, 30, 36] : [48, 60, 72, 84, 90, 100, 120]); let c = 0;
    for (let i = 1; i <= n; i++) if (n % i === 0) c++;
    return mk(`How many factors does ${n} have?`, ['Factors', '=', '?'], c);
  },
  fac_lcm(g) {
    const m = g3(g, 8, 12, 18), a = r(2, m), b = r(2, m);
    return mk(`Find the lowest common multiple (LCM) of ${a} and ${b}.`, ['LCM', '=', '?'], lcm(a, b), { alt: [a * b], altTag: SRT.fac });
  },
  fac_hcf(g) {
    const k = r(2, g3(g, 6, 9, 12)), a = k * r(2, 9), b = k * r(2, 9);
    return mk(`Find the highest common factor (HCF) of ${a} and ${b}.`, ['HCF', '=', '?'], gcd(a, b), { alt: [lcm(a, b)], altTag: SRT.fac });
  },
  fac_prm() {
    const a = r(1, 30), b = a + r(8, 20); let c = 0;
    for (let n = Math.max(a, 2); n <= b; n++) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) c++; }
    return mk(`How many prime numbers are there from ${a} to ${b} (inclusive)?`, ['Primes', '=', '?'], c);
  },
  frc_eq(g) {
    const b = pick([2, 3, 4, 5, 6]), a = r(1, b - 1), k = r(2, g3(g, 5, 9, 12));
    return mk('Complete the equivalent fraction.', [a + '/' + b, '=', '?/' + b * k], a * k);
  },
  frc_add(g) {
    let b, e, den, n1, n2;
    if (g === 5) { b = pick([2, 3, 4, 5]); e = b * pick([2, 3]); den = e; }
    else { b = pick([2, 3, 4, 5, 6]); e = pick([3, 4, 5, 7, 8].filter(x => x !== b)); den = b * e; }
    const a = r(1, b - 1), c = r(1, e - 1);
    n1 = g === 5 ? a * (e / b) : a * e; n2 = g === 5 ? c : c * b;
    const sub = g > 5 && r(0, 1) && n1 > n2;
    return mk('Add or subtract. Give the numerator over the common denominator.', [a + '/' + b, sub ? '−' : '+', c + '/' + e, '=', '?/' + den], sub ? n1 - n2 : n1 + n2);
  },
  frc_mix() {
    const d = pick([3, 4, 5, 6, 8]), w = r(1, 9), n = r(1, d - 1);
    return mk('Change the mixed number to an improper fraction.', [w, n + '/' + d, '=', '?/' + d], w * d + n);
  },
  frc_of(g) {
    const d = pick(g3(g, [2, 4, 5, 10], [3, 4, 5, 6, 8], [6, 7, 8, 9, 12])), n = r(1, d - 1), k = r(2, g3(g, 10, 15, 20));
    return mk(`Find ${n}/${d} of ${d * k}.`, ['Answer', '=', '?'], n * k);
  },
  frc_mul() {
    const b = r(2, 6), d = r(2, 6), a = r(1, b - 1), c = r(1, d - 1);
    return mk('Multiply the fractions (do not simplify).', [a + '/' + b, '×', c + '/' + d, '=', '?/' + b * d], a * c);
  },
  dec_add(g, d) {
    const hu = g > 5 || d > 0, f = hu ? 100 : 10, x = r(11, hu ? 999 : 99) / f, y = r(11, hu ? 999 : 99) / f, sub = r(0, 1) && x > y;
    return mk('', [x, sub ? '−' : '+', y, '=', '?'], R(sub ? x - y : x + y));
  },
  dec_mul(g) {
    const x = r(11, 99) / 10;
    if (g === 6) { const y = r(2, 9); return mk('', [x, '×', y, '=', '?'], R(x * y)); }
    const y = r(11, 99) / 10; return mk('', [x, '×', y, '=', '?'], R(x * y));
  },
  dec_div() { const q = r(11, 99) / 10, b = r(2, 9); return mk('', [R(q * b), '÷', b, '=', '?'], q); },
  dec_rnd() {
    const n = r(1001, 9999), w = r(0, 1);
    return mk(`Round ${(n / 1000).toFixed(3)} to the nearest ${w ? 'whole number' : 'tenth'}.`, ['≈', '?'], w ? Math.round(n / 1000) : Math.round(n / 100) / 10);
  },
  pct_of(g) {
    const p = pick(g3(g, [10, 25, 50], [10, 20, 25, 50, 75], [5, 15, 30, 35, 40, 60])), N = 20 * r(1, g3(g, 10, 15, 25));
    return mk(`Calculate ${p}% of ${N}.`, [p + '%', 'of', N, '=', '?'], R(p * N / 100));
  },
  pct_conv() {
    const b = pick([2, 4, 5, 10, 20, 25, 50]), a = r(1, b - 1);
    return mk(`Write ${a}/${b} as a percentage.`, [a + '/' + b, '=', '?', '%'], R(100 * a / b));
  },
  pct_chg() {
    const P = 20 * r(2, 25), x = pick([10, 20, 25, 50]);
    return mk(`A R${P} item has a ${x}% discount. What is the NEW price (R)?`, ['New price', '=', '?'], R(P * (100 - x) / 100), { alt: [R(P * x / 100)], altTag: SRT.frac });
  },
  rat_simp(g) {
    const k = r(2, g3(g, 5, 9, 12)), x = r(1, 6), y = r(x + 1, 9);
    return mk('Simplify the ratio.', [`${k * x} : ${k * y}`, '=', `${x} :`, '?'], y);
  },
  rat_shr(g) {
    const m = r(1, 4), n = r(m + 1, 6), u = r(2, g3(g, 10, 20, 40));
    return mk(`Share R${u * (m + n)} in the ratio ${m} : ${n}. How much is the BIGGER share (R)?`, ['Bigger share', '=', '?'], u * n, { alt: [u * m, u], altTag: SRT.frac });
  },
  rat_rate(g) {
    const t = r(2, g3(g, 5, 8, 10)), s = r(4, g3(g, 12, 20, 30)) * 5;
    return mk(`A bus travels ${s * t} km in ${t} hours. What is its average speed in km/h?`, ['Speed', '=', '?', 'km/h'], s, { alt: [s * t * t], altTag: SRT.form });
  },
  int_add() {
    const a = -r(2, 15), b = r(2, 20) * (r(0, 1) ? 1 : -1);
    return mk('', [...ng(a), '+', ...ng(b), '=', '?'], a + b, { allowNeg: true });
  },
  int_sub() {
    const a = r(-12, 12) || 5, b = r(-12, 12) || -3;
    return mk('', [...ng(a), '−', ...ng(b), '=', '?'], a - b, { allowNeg: true });
  },
  int_mul() {
    const a = r(-9, 9) || -4, b = r(2, 9) * (r(0, 1) ? 1 : -1);
    return r(0, 1) ? mk('', [...ng(a * b), '÷', ...ng(b), '=', '?'], a, { allowNeg: true })
                   : mk('', [...ng(a), '×', ...ng(b), '=', '?'], a * b, { allowNeg: true });
  },
  exp_sq(g) {
    if (r(0, 2) === 0) { const m = r(2, g3(g, 5, 8, 10)); return mk('', [m + '³', '=', '?'], m ** 3, { alt: [m * 3], altTag: SRT.pow }); }
    const n = r(2, g3(g, 12, 15, 20)); return mk('', [n + '²', '=', '?'], n * n, { alt: [n * 2], altTag: SRT.pow });
  },
  exp_rt(g) {
    if (g === 7 && r(0, 2) === 0) { const m = r(2, 9); return mk('', ['∛' + m ** 3, '=', '?'], m); }
    const n = r(2, g3(g, 12, 15, 20)); return mk('', ['√' + n * n, '=', '?'], n, { alt: [n * n / 2], altTag: SRT.pow });
  },
  exp_pow() { const b = r(2, 5), e = r(2, 4); return mk('', [b + '^' + e, '=', '?'], b ** e, { alt: [b * e], altTag: SRT.pow }); },
  alg_sub() {
    const n = r(2, 10), a = r(2, 9), b = r(1, 15);
    return mk(`If n = ${n}, what is the value of ${a}n + ${b}?`, ['Value', '=', '?'], a * n + b, { alt: [a + n + b], altTag: SRT.inv });
  },
  alg_eq(g) {
    const x = r(2, 12), a = r(2, 9), sub = g === 7 && r(0, 1), b = r(1, sub ? Math.min(20, a * x - 1) : 20), c = sub ? a * x - b : a * x + b;
    return mk('Solve for x.', [a + 'x', sub ? '−' : '+', b, '=', c, '→ x =', '?'], x, { alt: [sub ? c + b : c - b], altTag: SRT.inv });
  },
  alg_nth(g) {
    const a = r(2, 9), d = r(2, 9), k = r(8, 20);
    if (g === 5) return mk(`What is the next number in the pattern? ${[0, 1, 2, 3].map(i => a + d * i).join(', ')}, …`, ['Next', '=', '?'], a + d * 4);
    if (g === 6) return mk(`A pattern starts at ${a} and adds ${d} each time. What is term ${k}?`, ['Term ' + k, '=', '?'], a + d * (k - 1), { alt: [a + d * k], altTag: T_PAT });
    return mk(`The rule is T = ${d}n + ${a}. Find T when n = ${k}.`, ['T', '=', '?'], d * k + a, { alt: [d + k + a], altTag: T_PAT });
  },
  geo_ang(g) {
    const a = r(25, 85), b = r(30, 70);
    if (g === 5) return mk(`Two angles sit on a straight line. One is ${a}°. What is the other angle (°)?`, ['Angle', '=', '?', '°'], 180 - a, { alt: [90 - a], altTag: SRT.form });
    if (g === 6) return mk(`Two angles of a triangle are ${a}° and ${b}°. What is the third angle (°)?`, ['Angle', '=', '?', '°'], 180 - a - b, { alt: [360 - a - b], altTag: SRT.form });
    const ap = r(2, 8) * 10;
    return mk(`An isosceles triangle has an apex angle of ${ap}°. What is ONE base angle (°)?`, ['Base angle', '=', '?', '°'], (180 - ap) / 2, { alt: [180 - ap], altTag: SRT.form });
  },
  geo_per(g) {
    if (g === 5) { const l = r(4, 20), w = r(3, 12); return mk(`Perimeter of a rectangle ${l} cm × ${w} cm (cm)?`, ['Perimeter', '=', '?', 'cm'], 2 * (l + w), { alt: [l * w], altTag: SRT.form }); }
    if (g === 6) { const s = r(3, 15), n = pick([5, 6, 8]); return mk(`Perimeter of a regular ${n === 5 ? 'pentagon' : n === 6 ? 'hexagon' : 'octagon'} with side ${s} cm (cm)?`, ['Perimeter', '=', '?', 'cm'], s * n, { alt: [s * s], altTag: SRT.form }); }
    const rr = r(2, 12); return mk(`Circumference of a circle with radius ${rr} cm. Use π = 3.14 (cm).`, ['C', '=', '?', 'cm'], R(2 * 3.14 * rr), { alt: [R(3.14 * rr * rr)], altTag: SRT.form });
  },
  geo_area(g) {
    if (g === 5) { const l = r(4, 20), w = r(3, 12); return mk(`Area of a rectangle ${l} cm × ${w} cm (cm²)?`, ['Area', '=', '?', 'cm²'], l * w, { alt: [2 * (l + w)], altTag: SRT.form }); }
    if (g === 6) { const b = 2 * r(3, 10), h = r(4, 12); return mk(`Area of a triangle: base ${b} cm, height ${h} cm (cm²)?`, ['Area', '=', '?', 'cm²'], b * h / 2, { alt: [b * h], altTag: SRT.form }); }
    const rr = r(2, 10); return mk(`Area of a circle with radius ${rr} cm. Use π = 3.14 (cm²).`, ['Area', '=', '?', 'cm²'], R(3.14 * rr * rr), { alt: [R(2 * 3.14 * rr)], altTag: SRT.form });
  },
  geo_vol(g) {
    const l = r(2, g3(g, 6, 10, 12)), w = r(2, g3(g, 5, 8, 10)), h = r(2, g3(g, 5, 8, 10));
    if (g < 7) return mk(`Volume of a rectangular prism ${l} cm × ${w} cm × ${h} cm (cm³)?`, ['Volume', '=', '?', 'cm³'], l * w * h, { alt: [l * w + h], altTag: SRT.form });
    const b = 2 * r(2, 6), hh = r(3, 8);
    return mk(`A triangular prism has a triangular base (base ${b} cm, height ${hh} cm) and length ${l} cm. Volume (cm³)?`, ['Volume', '=', '?', 'cm³'], b * hh / 2 * l, { alt: [b * hh * l], altTag: SRT.form });
  },
  mea_conv(g) {
    const c = pick([['m', 'cm', 100], ['km', 'm', 1000], ['kg', 'g', 1000], ['l', 'ml', 1000], ['cm', 'mm', 10]].slice(0, g3(g, 3, 5, 5))), v = r(2, g3(g, 9, 25, 99));
    if (r(0, 1)) return mk('', [v, c[0], '=', '?', c[1]], v * c[2], { alt: [v / c[2]], altTag: T_SCL });
    const x = g === 5 ? v : r(11, 99) / 10;
    return mk('', [R(x * c[2]), c[1], '=', '?', c[0]], x, { alt: [R(x * c[2] * c[2])], altTag: T_SCL });
  },
  mea_time(g) {
    const h1 = r(6, 16), m1 = pick([0, 10, 15, 20, 30, 45, 50]), dur = g === 5 ? pick([30, 45, 60, 75, 90, 105]) : pick([95, 130, 155, 170, 205, 240, 265]);
    const f = t => `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
    return mk(`A film starts at ${f(h1 * 60 + m1)} and ends at ${f(h1 * 60 + m1 + dur)}. How many MINUTES long is it?`, ['Duration', '=', '?', 'min'], dur);
  },
  dat_ctr(g) {
    const kind = pick(g3(g, ['range', 'mode'], ['mean', 'median'], ['mean', 'median', 'range'])); let L, ans;
    if (kind === 'mode') { const u = uniq(4); L = [...u, u[0], u[0]].sort(() => Math.random() - 0.5); ans = u[0]; }
    else {
      const n = pick([5, 7]); L = uniq(n);
      if (kind === 'mean') L[0] += (n - sum(L) % n) % n;
      const so = [...L].sort((a, b) => a - b);
      ans = kind === 'mean' ? sum(L) / n : kind === 'median' ? so[(n - 1) / 2] : so[n - 1] - so[0];
    }
    return mk(`Data set: ${L.join(', ')}. Find the ${kind}.`, [kind[0].toUpperCase() + kind.slice(1), '=', '?'], ans);
  },
  dat_prb() {
    const a = r(1, 8), b = r(1, 8), c = r(0, 6);
    return mk(`A bag holds ${a} red, ${b} blue and ${c} green marbles. One is picked at random. P(red) = ?`, ['P(red)', '=', '?/' + (a + b + c)], a);
  }
};

function srQuestion() {
  const on = SR_SUBS.filter(x => x.g.includes(state.srGrade));
  const sel = on.filter(x => state.srOn[x.sk]);
  const sub = pick(sel.length ? sel : on);
  const d = { easy: 0, medium: 1, hard: 2 }[state.diff] || 0;
  const q = SRGEN[sub.k](state.srGrade, d);
  q.tokens = q.tokens.map(String);
  q.domain = sub.k; q.skill = sub.sk; q.track = 'sr'; q.grade = state.srGrade; q.diff = state.diff;
  q.text = (q.prompt ? q.prompt + ' | ' : '') + q.tokens.join(' ');
  q.decimal = !Number.isInteger(q.answer) || q.tokens.some(t => t.includes('.'));
  return q;
}

function srClassify(q, gs) {
  const a = Number(q.answer);
  if (!isNaN(gs) && !isNaN(a)) {
    if (a !== 0 && gs !== 0 && [10, 100, 1000, 0.1, 0.01].some(f => Math.abs(gs / a - f) < 1e-6)) return T_PV;
    if (q.skill === 'int' && Math.abs(gs) === Math.abs(a)) return SRT.sign;
    if (q.alt && q.alt.includes(gs)) return q.altTag || T_OP;
  }
  return { frc: SRT.frac, pct: SRT.frac, rat: SRT.frac, geo: SRT.form, mea: SRT.form, alg: SRT.inv, dat: SRT.ctr, exp: SRT.pow, fac: SRT.fac, pv: SRT.rnd }[q.skill] || T_SLIP;
}
