/* =========================================================
   5. DIAGNOSTIC ERROR CLASSIFICATION (CAPS ALIGNED) & ATTEMPT LOGGING
========================================================= */
function classify(q, rawGuess) {
  const gs = parseFloat(rawGuess);
  if (q.domain === 'custom') return T_SLIP;
  if (q.track === 'sr') return srClassify(q, gs);

  if (q.domain === 'pat') {
    if (q.rel && q.rel.includes(gs)) return T_ORD;
    return T_PAT;
  }

  if (q.domain === 'meas') {
    if (q.clockInfo) return T_CLK;
    if (q.scaleInfo) return T_SCL;
    return T_SCL;
  }

  if (q.domain === 'shape') {
    if (q.shapeSub === '2d3d_id') return T_2D3D;
    if (q.shapeSub === 'sym_orient') return T_SYM;
    return T_PROP;
  }

  if (q.domain === 'data') {
    return T_DAT;
  }

  const a = Number(q.answer);
  if (!isNaN(gs) && !isNaN(a)) {
    if ((a !== 0 && gs !== 0 && [10, 100, 1000, 0.1, 0.01].some(f => Math.abs(gs / a - f) < 1e-6)) ||
        [10, 100, 1000].some(f => Math.abs(Math.abs(gs - a) - f) < 1e-6)) return T_PV;
    if ((q.rel && q.rel.includes(gs)) || (q.ltr !== undefined && q.ltr !== a && gs === q.ltr)) return T_ORD;
    if (q.nums) {
      const [x, y] = q.nums;
      if ([x + y, Math.abs(x - y), x * y, y ? x / y : NaN].some(v => R(v) === gs && R(v) !== a)) return T_OP;
    }
  }
  return T_SLIP;
}

function logAttempt(q, sec) {
  const L = loadLog();
  L.records.push({
    ts: Date.now(),
    session: state.sessionId,
    mode: state.isAssessment ? 'assessment' : 'practice',
    student: state.student ? state.student.id : (state.isAssessment ? (teacherConfig.student || '') : ''),
    level: q.track === 'sr' ? 0 : (state.student ? (state.student.lock || state.student.level) : 0),
    grade: q.grade,
    domain: q.domain,
    track: q.track || 'caps', hint: !!state.hinted,
    diff: q.diff,
    eq: q.text.replace('?', q.answerDisplay || q.answer),
    q: q.text,
    ans: q.answerDisplay || q.answer,
    elapsed: +sec.toFixed(1),
    attempts: state.attempts + 1,
    firstTry: state.attempts === 0,
    errors: state.tags.slice(),
    wrong: state.wrongs.slice()
  });
  if (L.records.length > 3000) L.records.splice(0, L.records.length - 3000);
  saveLog(L);
}
