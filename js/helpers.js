/* =========================================================
   Shared helpers: error-tag labels, random utilities, expression evaluators
========================================================= */
const T_PV = 'Place Value / Decimal Shift',
      T_OP = 'Operation Mix-Up',
      T_ORD = 'Order of Operations / Relational',
      T_SLIP = 'Calculation / Fact Slip',
      T_PAT = 'Pattern Step / Rule Error',
      T_CLK = 'Clock Hand / Interval Misread',
      T_SCL = 'Scale / Unit Conversion Error',
      T_DAT = 'Graph Key / Comparison Error',
      T_2D3D = '2D vs 3D Confusion',
      T_PROP = 'Property / Vertex Count Error',
      T_SYM = 'Symmetry / Orientation Misconception';

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const r = randInt;
const pick = a => a[r(0, a.length - 1)];
const R = x => Math.round(x * 100) / 100;

const evalE = e => R(Function('return ' + e.join(' ').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'))());
const ltrE = e => {
  const t = e.filter(x => x !== '(' && x !== ')');
  let v = t[0];
  for (let i = 1; i < t.length; i += 2) {
    const o = t[i], n = t[i + 1];
    v = o === '+' ? v + n : o === '−' ? v - n : o === '×' ? v * n : v / n;
  }
  return R(v);
};
