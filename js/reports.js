/* =========================================================
   13c. CLASS REPORTS, RESULT COLLECTION & BACKUP / RESTORE
========================================================= */
function classRows() {
  const log = loadLog().records;
  return roster.students.map(x => {
    const rows = log.filter(v => v.student === x.id), att = rows.reduce((a, v) => a + v.attempts, 0);
    const dom = DOMS.map(([k, n]) => { const d = rows.filter(v => v.domain === k); return { n, p: d.length >= 3 ? pctOf(d) : null }; }).filter(v => v.p !== null).sort((a, b) => a.p - b.p);
    const ft = pctOf(rows), last = rows.length ? rows[rows.length - 1].ts : 0, why = [];
    if (!rows.length) why.push('No data');
    else {
      if (ft < 60) why.push('Low first-try accuracy');
      if (Date.now() - last > 7 * 864e5) why.push('Inactive 7+ days');
    }
    return {
      s: x, n: rows.length, ft, acc: rows.length ? Math.round(100 * rows.length / att) : null,
      avg: rows.length ? +(rows.reduce((a, v) => a + v.elapsed, 0) / rows.length).toFixed(1) : null,
      mins: Math.round((x.playSec || 0) / 60), breaks: x.breaks || 0, err: topErr(rows),
      weak: dom[0] ? `${dom[0].n} (${dom[0].p}%)` : '—', why
    };
  });
}

const mean = a => { const v = a.filter(z => z !== null); return v.length ? Math.round(10 * v.reduce((p, c) => p + c, 0) / v.length) / 10 : null; };
function renderClass() {
  const cr = classRows(), avgFt = mean(cr.map(x => x.ft));
  $('classTbl').innerHTML = '<table class="report-table"><tr><th>Student</th><th>Gr</th><th>Level</th><th>Qs</th><th>1st-try %</th><th>vs class</th><th>Avg sec</th><th>Play min</th><th>Eye breaks</th><th>Top error</th><th>Weakest CAPS strand</th><th>Flag</th></tr>' +
    cr.map(x => `<tr style="${x.why.length ? 'background:#fff1f2' : ''}"><td>${esc(x.s.first)} ${esc(x.s.last)}</td><td>${x.s.grade}</td><td>${x.s.lock || x.s.level}</td><td>${x.n}</td><td>${x.ft === null ? '—' : x.ft}</td><td>${x.ft === null || avgFt === null ? '—' : (x.ft - avgFt > 0 ? '+' : '') + Math.round(x.ft - avgFt)}</td><td>${x.avg === null ? '—' : x.avg}</td><td>${x.mins}</td><td>${x.breaks}</td><td>${esc(x.err)}</td><td>${esc(x.weak)}</td><td>${esc(x.why.join('; ') || 'OK')}</td></tr>`).join('') + '</table>';
}

$('btnRepStu').addEventListener('click', () => {
  const id = $('repStu').value;
  if (!id) return;
  const st = roster.students.find(x => x.id === id), rows = loadLog().records.filter(x => x.student === id);
  const out = [['Student', st ? st.first + ' ' + st.last : id, 'Admin No.', id], [],
    ['date', 'level', 'grade', 'skill', 'difficulty', 'question', 'correct_answer', 'student_wrong_answers', 'time_seconds', 'attempts', 'first_try', 'error_tags']]
    .concat(rows.map(x => [new Date(x.ts).toLocaleString(), x.level || '', x.grade, x.domain, x.diff, x.q || x.eq, x.ans !== undefined ? x.ans : '', (x.wrong || []).join(' | '), x.elapsed, x.attempts, x.firstTry, (x.errors || []).join(' | ')]));
  dl(`result_student_${id}.csv`, toCsv(out));
});

$('btnRepClass').addEventListener('click', () => {
  const cr = classRows(), recs = loadLog().records, ft = mean(cr.map(x => x.ft));
  const out = [['RESULT OF CLASS (SA CAPS)', new Date().toLocaleString()], [],
    ['admin_no', 'name', 'grade', 'level', 'questions', 'first_try_pct', 'diff_vs_class_avg', 'overall_accuracy_pct', 'avg_seconds', 'play_minutes', 'eye_breaks', 'top_error', 'weakest_skill', 'flag']]
    .concat(cr.map(x => [x.s.id, x.s.first + ' ' + x.s.last, x.s.grade, x.s.lock || x.s.level, x.n, x.ft, x.ft === null || ft === null ? '' : Math.round(x.ft - ft), x.acc, x.avg, x.mins, x.breaks, x.err, x.weak, x.why.join('; ') || 'OK']))
    .concat([['CLASS AVERAGE', '', '', '', '', ft, '', mean(cr.map(x => x.acc)), mean(cr.map(x => x.avg)), mean(cr.map(x => x.mins)), mean(cr.map(x => x.breaks))], [], ['CAPS STRAND SUMMARY', 'questions', 'first_try_pct', 'avg_seconds', 'top_error']])
    .concat(DOMS.map(([k, n]) => { const d = recs.filter(x => x.domain === k); return [n, d.length, pctOf(d), d.length ? +(d.reduce((a, x) => a + x.elapsed, 0) / d.length).toFixed(1) : '', topErr(d)]; }));
  dl('result_class_caps.csv', toCsv(out));
});

$('btnPrint').addEventListener('click', () => {
  renderClass();
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write('<title>Result of class</title><style>body{font-family:sans-serif}table{border-collapse:collapse;font-size:12px}td,th{border:1px solid #999;padding:4px 8px}</style><h2>Result of class — ' + new Date().toLocaleDateString() + '</h2>' + $('classTbl').innerHTML);
  w.document.close();
  w.print();
});

$('btnClrStu').addEventListener('click', () => {
  const id = $('repStu').value;
  if (!id) return;
  const L = loadLog();
  L.records = L.records.filter(x => x.student !== id);
  L.reflections = L.reflections.filter(x => x.student !== id);
  saveLog(L);
  const st = roster.students.find(x => x.id === id);
  if (st) { st.playSec = 0; st.breaks = 0; }
  saveRoster();
  renderClass();
});

$('btnClrClass').addEventListener('click', () => {
  saveLog({ v: 2, records: [], reflections: [] });
  roster.students.forEach(x => { x.playSec = 0; x.breaks = 0; });
  saveRoster();
  renderClass();
});

$('btnSend').addEventListener('click', () => {
  const st = state.student;
  if (!st) return;
  saveRoster();
  const L = loadLog();
  const j = JSON.stringify({
    v: 2,
    student: { id: st.id, level: st.level, playSec: st.playSec || 0, breaks: st.breaks || 0 },
    records: L.records.filter(x => x.student === st.id),
    reflections: L.reflections.filter(x => x.student === st.id)
  });
  dl('results_' + st.id + '.json', j, 'application/json');
  setFeedback('Results file downloaded for your teacher!', 'good');
});

function importPayload(p) {
  if (!p || !p.student || !Array.isArray(p.records)) throw new Error('bad');
  const id = String(p.student.id), L = loadLog();
  L.records = L.records.filter(x => x.student !== id).concat(p.records.map(x => ({ ...x, student: id })));
  L.reflections = L.reflections.filter(x => x.student !== id).concat((p.reflections || []).map(x => ({ ...x, student: id })));
  saveLog(L);
  const st = roster.students.find(x => x.id === id);
  if (st) { st.level = p.student.level || st.level; st.playSec = p.student.playSec || 0; st.breaks = p.student.breaks || 0; st.fame = p.student.fame || st.fame || 0; st.unlocked = p.student.unlocked || st.unlocked; saveRoster(); }
}

$('impRes').addEventListener('change', e => {
  const fs = [...e.target.files];
  Promise.all(fs.map(f => f.text().then(t => { try { importPayload(JSON.parse(t)); } catch (x) {} }))).then(() => renderClass());
  e.target.value = '';
});

$('btnImpCode').addEventListener('click', () => {
  try {
    importPayload(JSON.parse(decodeURIComponent(escape(atob($('impCode').value.trim())))));
    $('impCode').value = '';
    renderClass();
  } catch (e) {}
});

$('btnBackup').addEventListener('click', () => dl('rabbit_math_backup.json', JSON.stringify({ v: 2, roster, log: loadLog(), settings: teacherConfig }), 'application/json'));
$('btnRestore').addEventListener('click', () => $('restoreFile').click());
$('restoreFile').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  f.text().then(t => {
    try {
      const o = JSON.parse(t);
      if (!o.roster || !o.log) return;
      roster = o.roster;
      saveRoster();
      saveLog(o.log);
      if (o.settings) { teacherConfig = { ...teacherConfig, ...o.settings }; saveTeacher(); }
      renderStu();
      renderClass();
    } catch (x) {}
  });
  e.target.value = '';
});
