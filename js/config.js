/* =========================================================
   1. STATE & STORAGE
   Shared globals (classic scripts share one global scope, so the
   files in js/ must be loaded in the order listed in index.html).
========================================================= */
const STORAGE_ASSETS = 'rabbit_math_g3_assets_v1';
const STORAGE_TEACHER = 'rabbit_math_g3_teacher_v1';
const STORAGE_LOG = 'rabbit_math_analytics_v1';
const STORAGE_ROSTER = 'rabbit_math_roster_v1';

const ASSET_SLOTS = [
  ...Array.from({ length: 21 }, (_, i) => ({ key: `num_${i}`, label: `Number ${i}`, fallback: `${i}` })),
  { key: 'op_add', label: 'Plus (+)', fallback: '+' },
  { key: 'op_sub', label: 'Minus (−)', fallback: '−' },
  { key: 'op_mul', label: 'Multiply (×)', fallback: '×' },
  { key: 'op_div', label: 'Divide (÷)', fallback: '÷' },
  { key: 'op_eq', label: 'Equals (=)', fallback: '=' },
  { key: 'pat_circle', label: 'Pattern Circle', fallback: '🔴' },
  { key: 'pat_square', label: 'Pattern Square', fallback: '🟦' },
  { key: 'pat_tri', label: 'Pattern Triangle', fallback: '🔺' },
  { key: 'pat_star', label: 'Pattern Star', fallback: '⭐' },
  { key: 'meas_clock', label: 'Clock Badge', fallback: '🕒' },
  { key: 'meas_ruler', label: 'Ruler Badge', fallback: '📏' },
  { key: 'data_apple', label: 'Data Apple', fallback: '🍎' },
  { key: 'data_banana', label: 'Data Banana', fallback: '🍌' },
  { key: 'data_car', label: 'Data Car', fallback: '🚗' },
  { key: 'rabbit_idle', label: 'Rabbit Idle', fallback: '🐰' },
  { key: 'rabbit_thinking', label: 'Rabbit Thinking', fallback: '🤔' },
  { key: 'rabbit_happy', label: 'Rabbit Happy', fallback: '🥳' },
  { key: 'rabbit_pointing', label: 'Rabbit Hint', fallback: '👉' },
  { key: 'icon_star', label: 'Star Icon', fallback: '⭐' },
  { key: 'icon_trophy', label: 'Trophy Icon', fallback: '🏆' },
  { key: 'bg_main', label: 'Background', fallback: '🌄' }
];

let assets = {};
try {
  assets = JSON.parse(localStorage.getItem(STORAGE_ASSETS) || '{}');
} catch (e) {
  assets = {};
}

const ALLOPS = { add: true, sub: true, mul: true, div: true, pat: true, meas: true, shape: true, data: true, frac: true, ord: true };

let teacherConfig = {
  title: 'Grade 2 CAPS Term Check',
  student: '',
  minutes: 5,
  count: 10,
  diff: 'medium',
  grade: 2,
  sessionMin: 5,
  pin: '',
  ops: { ...ALLOPS }
};
try {
  const savedT = JSON.parse(localStorage.getItem(STORAGE_TEACHER) || 'null');
  if (savedT) {
    teacherConfig = { ...teacherConfig, ...savedT, ops: { ...ALLOPS, ...(savedT.ops || {}) } };
  }
} catch (e) {}

const state = {
  ops: { ...ALLOPS },
  grade: 1,
  diff: 'easy',
  score: 0,
  streak: 0,
  sessionId: Date.now(),
  currentQ: null,
  userInput: '',
  attempts: 0,
  wrongs: [],
  tags: [],
  qStartTime: performance.now(),
  qTimerInterval: null,
  locked: false,
  student: null,
  played: 0,
  // Assessment state
  isAssessment: false,
  assessTimeLeft: 0,
  assessTimerInterval: null,
  assessIndex: 0,
  assessTotal: 10,
  assessHistory: []
};

function $(id) { return document.getElementById(id); }

function loadLog() {
  try {
    const L = JSON.parse(localStorage.getItem(STORAGE_LOG) || 'null');
    if (L && Array.isArray(L.records)) return { v: 2, records: L.records, reflections: L.reflections || [] };
  } catch (e) {}
  return { v: 2, records: [], reflections: [] };
}
function saveLog(L) { try { localStorage.setItem(STORAGE_LOG, JSON.stringify(L)); } catch (e) {} }
