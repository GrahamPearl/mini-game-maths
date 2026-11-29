/* =========================================================
   4. SA CAPS CURRICULUM QUESTION GENERATOR (GRADES 1–5)
========================================================= */
function shapeTile(code) {
  const map = {
    C: { key: 'pat_circle', icon: '🔴', name: 'Red Circle' },
    S: { key: 'pat_square', icon: '🟦', name: 'Blue Square' },
    T: { key: 'pat_tri', icon: '🔺', name: 'Triangle' },
    R: { key: 'pat_star', icon: '⭐', name: 'Star' }
  };
  const item = map[code];
  if (!item) return `<span style="font-size:1.05rem;font-weight:800;color:#1e293b;padding:0 6px">${esc(code)}</span>`;
  if (assets[item.key]) {
    return `<img src="${assets[item.key]}" alt="${item.name}" style="width:34px;height:34px;object-fit:contain;" />`;
  }
  return `<span style="font-size:1.85rem;">${item.icon}</span>`;
}

const GEN = {
  add(g, d) {
    let x, y;
    if (g === 1) {
      const max = [10, 15, 20][d];
      x = r(1, Math.max(2, max - 2));
      y = r(1, Math.max(1, max - x));
    } else if (g === 2) {
      const max = [30, 60, 99][d];
      x = r(5, Math.floor(max * 0.6));
      y = r(4, max - x);
    } else if (g === 3) {
      x = r(10, [45, 99, 499][d]);
      y = r(10, [45, 99, 480][d]);
    } else if (g === 4) {
      x = r(1000, [3500, 4500, 5000][d]);
      y = r(1000, [3500, 4500, 4900][d]);
    } else {
      x = d ? r(101, 999) / 100 : r(11, 99) / 10;
      y = (d && r(0, 1)) ? r(101, 999) / 100 : r(11, 99) / 10;
    }
    return { tokens: [x, '+', y, '=', '?'], answer: R(x + y), nums: [x, y] };
  },

  sub(g, d) {
    if (g <= 2) {
      const p = GEN.add(g, d).nums;
      const b = p[0], a = p[0] + p[1];
      return { tokens: [a, '−', b, '=', '?'], answer: a - b, nums: [a, b] };
    }
    let a, b;
    if (g === 3 && d && r(0, 1)) {
      a = r(2, 9) * 100;
      b = r(11, 99);
    } else {
      const p = GEN.add(g, d).nums;
      b = p[0];
      a = R(p[0] + p[1]);
    }
    return { tokens: [a, '−', b, '=', '?'], answer: R(a - b), nums: [a, b] };
  },

  mul(g, d) {
    if (g === 1) {
      // CAPS Gr 1: repeated addition / groups of 2, 5, 10 up to 20
      const step = pick([2, 5, 10]);
      const groups = step === 10 ? 2 : r(2, step === 5 ? 4 : 5);
      return {
        prompt: `Repeated addition: ${groups} groups of ${step}`,
        tokens: [groups, '×', step, '=', '?'],
        answer: groups * step,
        nums: [groups, step]
      };
    }
    if (g === 2) {
      // CAPS Gr 2: multiply numbers 1 to 10 by 2, 3, 4, 5
      const b = pick([2, 3, 4, 5]);
      const a = r(2, [6, 8, 10][d]);
      return { tokens: [a, '×', b, '=', '?'], answer: a * b, nums: [a, b] };
    }
    let a, b;
    if (g === 3) {
      const m = [5, 10, 12][d];
      a = r(2, m);
      b = r(2, m);
      const p = a * b;
      return r(0, 2) === 0
        ? { tokens: [a, '×', '?', '=', p], answer: b, nums: [a, p] }
        : { tokens: [a, '×', b, '=', '?'], answer: p, nums: [a, b] };
    }
    if (g === 4) {
      if (d === 2 || (d === 1 && r(0, 1))) { a = r(11, 39); b = r(11, 29); }
      else { a = r(12, 99); b = r(2, 9); }
    } else if (d === 0 || r(0, 1)) {
      a = r(11, 99) / 10;
      b = r(2, 9);
    } else {
      a = r(101, [300, 500, 999][d]);
      b = r(11, [25, 49, 99][d]);
    }
    return { tokens: [a, '×', b, '=', '?'], answer: R(a * b), nums: [a, b] };
  },

  div(g, d) {
    if (g === 1) {
      // CAPS Gr 1: equal sharing into 2 or 5 groups up to 20
      const b = pick([2, 5]);
      const q = r(1, b === 2 ? 10 : 4);
      const a = b * q;
      return {
        prompt: `Share ${a} sweets equally between ${b} friends:`,
        tokens: [a, '÷', b, '=', '?'],
        answer: q,
        nums: [a, b]
      };
    }
    if (g === 2) {
      // CAPS Gr 2: divide numbers up to 50 by 2, 3, 4, 5
      const b = pick([2, 3, 4, 5]);
      const q = r(2, [6, 8, 10][d]);
      const a = b * q;
      return { tokens: [a, '÷', b, '=', '?'], answer: q, nums: [a, b] };
    }
    let b, q;
    if (g === 3) { b = r(2, [5, 10, 12][d]); q = r(2, [10, 12, 12][d]); }
    else if (g === 4) { b = r(2, 9); q = r([10, 20, 60][d], [30, 70, 110][d]); }
    else if (d && r(0, 1)) { b = 2 * r(6, 24); q = r(2, 40) + 0.5; }
    else { b = r(11, [19, 29, 49][d]); q = r(5, [30, 60, 99][d]); }
    const a = R(b * q);
    return { tokens: [a, '÷', b, '=', '?'], answer: q, nums: [a, b] };
  },

  /* CAPS DOMAIN: PATTERNS, FUNCTIONS & ALGEBRA */
  pat(g, d) {
    if (g === 1) {
      if (d === 0 || r(0, 1) === 0) {
        // Repeating visual shape/colour pattern with quick-tap choices
        const patterns = [
          { seq: ['C', 'S', 'C', 'S', 'C'], ans: 'S', label: 'Blue Square' },
          { seq: ['T', 'T', 'C', 'T', 'T'], ans: 'C', label: 'Red Circle' },
          { seq: ['C', 'S', 'T', 'C', 'S'], ans: 'T', label: 'Triangle' },
          { seq: ['R', 'C', 'R', 'C', 'R'], ans: 'C', label: 'Red Circle' }
        ];
        const chosen = pick(patterns);
        const strip = chosen.seq.map(c => `<div style="padding:6px 10px;background:#f8fafc;border:2px solid #cbd5e1;border-radius:12px;">${shapeTile(c)}</div>`).join('');
        return {
          prompt: 'Which shape comes next in the repeating pattern?',
          visualHtml: `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;">${strip}<div style="padding:6px 14px;border:3px dashed #8b5cf6;border-radius:12px;font-weight:900;font-size:1.5rem;color:#8b5cf6;">?</div></div>`,
          tokens: ['Pattern', '→', '?'],
          answer: chosen.ans,
          answerDisplay: chosen.label,
          isChoiceOnly: true,
          choices: [
            { value: 'C', html: `${shapeTile('C')} Circle` },
            { value: 'S', html: `${shapeTile('S')} Square` },
            { value: 'T', html: `${shapeTile('T')} Triangle` },
            { value: 'R', html: `${shapeTile('R')} Star` }
          ]
        };
      } else {
        // Grade 1 numeric skip-counting in 1s, 2s, 5s, 10s up to 20
        const step = pick([1, 2, 5]);
        const start = step === 5 ? 5 : r(1, 6) * step;
        const seq = [start, start + step, start + 2 * step, start + 3 * step];
        return {
          prompt: `Complete the number pattern (counting in ${step}s):`,
          tokens: [seq[0], ',', seq[1], ',', seq[2], ',', '?'],
          answer: seq[3],
          step
        };
      }
    }

    if (g === 2) {
      if (d === 2 && r(0, 1)) {
        // Growing dot pattern
        const step = pick([2, 3]);
        const rows = [1, 2, 3].map(k => {
          const dots = '🟣'.repeat(k * step);
          return `<div style="text-align:center;background:#f8fafc;padding:6px 10px;border-radius:12px;border:1px solid #cbd5e1;"><div>${dots}</div><small style="font-weight:800;">Step ${k} (${k * step})</small></div>`;
        }).join('');
        return {
          prompt: 'Growing Pattern: How many purple dots are in Step 4?',
          visualHtml: `<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">${rows}</div>`,
          tokens: ['Step 4', '=', '?'],
          answer: 4 * step,
          step
        };
      }
      // Skip-counting forward or backward (2s, 3s, 4s, 5s, 10s) with missing middle or end term
      const step = pick([2, 3, 4, 5, 10]);
      const dir = d === 0 ? 1 : pick([1, -1]);
      const base = dir === 1 ? r(2, 12) * step : r(8, 18) * step;
      const seq = [0, 1, 2, 3].map(i => base + dir * i * step);
      const missIdx = d === 0 ? 3 : pick([1, 2, 3]);
      const ans = seq[missIdx];
      const disp = seq.map((v, i) => (i === missIdx ? '?' : v));
      return {
        prompt: `Find the missing number in the ${dir === 1 ? 'forward' : 'backward'} pattern:`,
        tokens: [disp[0], ',', disp[1], ',', disp[2], ',', disp[3]],
        answer: ans,
        step: dir * step
      };
    }

    // Grades 3–5: Input-output function machine OR multi-step sequence OR relational equation
    const mode = r(0, 2);
    if (mode === 0) {
      const inp = g === 3 ? r(12, 85) : r(25, 250);
      const addRule = g === 3 ? pick([10, 15, 20, 25, 50]) : pick([25, 45, 75, 120]);
      const op = r(0, 1) ? '+' : '−';
      const startIn = op === '−' ? inp + addRule : inp;
      const ans = op === '+' ? startIn + addRule : startIn - addRule;
      return {
        prompt: 'Function Machine: Apply the rule to find the Output number!',
        visualHtml: `<div class="fn-machine"><div class="number-group" style="font-size:1.5rem;font-weight:900;">In: ${startIn}</div><span>➡️</span><div class="fn-box">Rule: ${op} ${addRule}</div><span>➡️</span><div class="number-group" style="font-size:1.5rem;font-weight:900;color:#8b5cf6;">Out: ?</div></div>`,
        tokens: [startIn, op, addRule, '=', '?'],
        answer: ans,
        step: addRule
      };
    } else if (mode === 1) {
      const step = g === 3 ? pick([25, 50, 100, 3, 4]) : pick([75, 125, 150, 250]);
      const dir = pick([1, -1]);
      const start = dir === 1 ? r(1, 6) * step : r(6, 12) * step;
      const seq = [0, 1, 2, 3].map(i => start + dir * i * step);
      const missIdx = pick([1, 2, 3]);
      const ans = seq[missIdx];
      const disp = seq.map((v, i) => (i === missIdx ? '?' : v));
      return {
        prompt: 'Complete the number sequence:',
        tokens: [disp[0], ',', disp[1], ',', disp[2], ',', disp[3]],
        answer: ans,
        step: dir * step
      };
    } else {
      const a = r(5, 25), c = r(6, 25), e = r(3, 18);
      const ans = c + e - a;
      if (ans < 1) return GEN.pat(g, d);
      return {
        prompt: 'Balance both sides of the equals sign:',
        tokens: [a, '+', '?', '=', c, '+', e],
        answer: ans,
        rel: [c, a + c, e]
      };
    }
  },

  /* CAPS DOMAIN: MEASUREMENT */
  meas(g, d) {
    if (g === 1) {
      if (d === 0 || r(0, 1)) {
        // O'clock analogue clock
        const hr = r(1, 12);
        return {
          prompt: 'Look at the clock. What hour (o’clock) is it?',
          visualHtml: buildClockSVG(hr, 0),
          tokens: ['?', 'o’clock'],
          answer: hr,
          clockInfo: { hr, min: 0 }
        };
      } else {
        // Non-standard unit length (blocks)
        const blocks = r(3, 10);
        const obj = pick(['Pencil', 'Crayon', 'Ribbon', 'Stick']);
        return {
          prompt: `How many blue blocks long is the ${obj}?`,
          visualHtml: buildBlockRulerSVG(blocks, obj),
          tokens: ['?', 'blocks'],
          answer: blocks,
          scaleInfo: { val: blocks, factor: 1 }
        };
      }
    }

    if (g === 2) {
      const subType = r(0, 2);
      if (subType === 0) {
        // O'clock or half-past digital reading
        const hr = r(1, 12);
        const min = pick([0, 30]);
        const ansStr = `${hr}:${min === 0 ? '00' : '30'}`;
        return {
          prompt: 'Write the digital time shown on the clock (e.g. 3:30):',
          visualHtml: buildClockSVG(hr, min),
          tokens: ['Time', '=', '?'],
          answer: ansStr,
          isStringAns: true,
          allowColon: true,
          clockInfo: { hr, min },
          choices: [
            { value: `${hr}:00`, html: `${hr}:00` },
            { value: `${hr}:30`, html: `${hr}:30` },
            { value: `${(hr % 12) + 1}:30`, html: `${(hr % 12) + 1}:30` },
            { value: `${hr}:06`, html: `${hr}:06` }
          ]
        };
      } else if (subType === 1) {
        // Standard ruler in cm
        const cm = r(2, 14);
        return {
          prompt: 'Measure the green bar using the ruler (in cm):',
          visualHtml: buildMetricRulerSVG(cm, 15),
          tokens: ['?', 'cm'],
          answer: cm,
          scaleInfo: { val: cm, factor: 10 }
        };
      } else {
        // Calendar days in weeks
        const weeks = r(2, 5);
        return {
          prompt: `There are 7 days in 1 week. How many days are in ${weeks} weeks?`,
          tokens: [weeks, 'weeks', '=', '?', 'days'],
          answer: weeks * 7,
          scaleInfo: { val: weeks * 7, factor: 7 }
        };
      }
    }

    // Grades 3–5: Quarter-past / quarter-to / 5-min clock OR beaker capacity OR metric conversion
    const mode = r(0, 2);
    if (mode === 0) {
      const hr = r(1, 12);
      const min = g === 3 ? pick([15, 30, 45]) : pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
      const ansStr = `${hr}:${String(min).padStart(2, '0')}`;
      const wrongHandMin = Math.round(min / 5) || 12;
      return {
        prompt: 'Read the analogue clock and enter the digital time (H:MM):',
        visualHtml: buildClockSVG(hr, min),
        tokens: ['Time', '=', '?'],
        answer: ansStr,
        isStringAns: true,
        allowColon: true,
        clockInfo: { hr, min },
        choices: [
          { value: ansStr, html: ansStr },
          { value: `${(hr % 12) + 1}:${String(min).padStart(2, '0')}`, html: `${(hr % 12) + 1}:${String(min).padStart(2, '0')}` },
          { value: `${hr}:${String(wrongHandMin).padStart(2, '0')}`, html: `${hr}:${String(wrongHandMin).padStart(2, '0')}` }
        ]
      };
    } else if (mode === 1) {
      const ml = pick([250, 500, 750, 1000]);
      return {
        prompt: 'How many millilitres (ml) of water are in the measuring jug?',
        visualHtml: buildBeakerSVG(ml, 1000),
        tokens: ['?', 'ml'],
        answer: ml,
        scaleInfo: { val: ml, factor: 1000 }
      };
    } else {
      // Metric conversions: m -> cm, l -> ml, kg -> g
      if (g === 3) {
        const m = r(2, 9);
        return {
          prompt: `Convert metres to centimetres (1 m = 100 cm):`,
          tokens: [m, 'm', '=', '?', 'cm'],
          answer: m * 100,
          scaleInfo: { val: m * 100, factor: 100 }
        };
      } else {
        const kg = r(2, 8);
        return {
          prompt: `Convert kilograms to grams (1 kg = 1 000 g):`,
          tokens: [kg, 'kg', '=', '?', 'g'],
          answer: kg * 1000,
          scaleInfo: { val: kg * 1000, factor: 1000 }
        };
      }
    }
  },

  /* CAPS DOMAIN: SPACE & SHAPE (GEOMETRY) */
  shape(g, d) {
    if (g === 1) {
      const sub = d === 0 ? 0 : r(0, 2);
      if (sub === 0) {
        // Identify 2D shapes vs 3D objects
        const items = [
          { kind: 'circle', ans: 'Circle', disp: 'Circle', dim: '2D', choices: ['Circle', 'Sphere (Ball)', 'Square', 'Triangle'] },
          { kind: 'triangle', ans: 'Triangle', disp: 'Triangle', dim: '2D', choices: ['Triangle', 'Cone', 'Square', 'Rectangle'] },
          { kind: 'square', ans: 'Square', disp: 'Square', dim: '2D', choices: ['Square', 'Box (Cube)', 'Rectangle', 'Circle'] },
          { kind: 'rectangle', ans: 'Rectangle', disp: 'Rectangle', dim: '2D', choices: ['Rectangle', 'Square', 'Box (Cube)', 'Triangle'] },
          { kind: 'sphere', ans: 'Sphere (Ball)', disp: 'Sphere (Ball)', dim: '3D', choices: ['Sphere (Ball)', 'Circle', 'Cone', 'Cylinder'] },
          { kind: 'cube', ans: 'Box (Cube)', disp: 'Box (Cube)', dim: '3D', choices: ['Box (Cube)', 'Square', 'Cylinder', 'Cone'] },
          { kind: 'cone', ans: 'Cone', disp: 'Cone', dim: '3D', choices: ['Cone', 'Triangle', 'Cylinder', 'Sphere (Ball)'] },
          { kind: 'cylinder', ans: 'Cylinder', disp: 'Cylinder', dim: '3D', choices: ['Cylinder', 'Circle', 'Box (Cube)', 'Cone'] }
        ];
        const chosen = pick(items);
        return {
          prompt: `Name this ${chosen.dim} shape / object:`,
          visualHtml: buildGeometrySVG(chosen.kind),
          tokens: ['Shape', '=', '?'],
          answer: chosen.ans,
          answerDisplay: chosen.disp,
          isChoiceOnly: true,
          shapeSub: '2d3d_id',
          choices: chosen.choices.map(c => ({ value: c, html: c }))
        };
      } else if (sub === 1) {
        // Sort straight vs curved sides
        const items = [
          { kind: 'circle', name: 'Circle', ans: 'Curved side' },
          { kind: 'triangle', name: 'Triangle', ans: 'Straight sides' },
          { kind: 'square', name: 'Square', ans: 'Straight sides' },
          { kind: 'rectangle', name: 'Rectangle', ans: 'Straight sides' }
        ];
        const chosen = pick(items);
        return {
          prompt: `Does a ${chosen.name} have straight sides or a curved side?`,
          visualHtml: buildGeometrySVG(chosen.kind),
          tokens: [chosen.name, '→', '?'],
          answer: chosen.ans,
          answerDisplay: chosen.ans,
          isChoiceOnly: true,
          shapeSub: 'prop',
          choices: [
            { value: 'Straight sides', html: '📏 Straight sides' },
            { value: 'Curved side', html: '⭕ Curved side' }
          ]
        };
      } else {
        // Position & direction relative to box
        const dirs = [
          { rel: 'left', ans: 'Left of the box' },
          { rel: 'right', ans: 'Right of the box' },
          { rel: 'above', ans: 'Above the box' },
          { rel: 'below', ans: 'Below the box' }
        ];
        const chosen = pick(dirs);
        return {
          prompt: 'Where is Rabbit 🐰 in relation to the yellow box 📦?',
          visualHtml: buildGeometrySVG('pos_rel', { rel: chosen.rel }),
          tokens: ['Position', '=', '?'],
          answer: chosen.ans,
          answerDisplay: chosen.ans,
          isChoiceOnly: true,
          shapeSub: 'sym_orient',
          choices: dirs.map(x => ({ value: x.ans, html: x.ans }))
        };
      }
    }

    if (g === 2) {
      const sub = r(0, 2);
      if (sub === 0) {
        // Count sides or corners of 2D shapes
        const shapes = [
          { kind: 'circle', name: 'Circle', sides: 0, corners: 0 },
          { kind: 'triangle', name: 'Triangle', sides: 3, corners: 3 },
          { kind: 'square', name: 'Square', sides: 4, corners: 4 },
          { kind: 'rectangle', name: 'Rectangle', sides: 4, corners: 4 }
        ];
        const chosen = pick(shapes);
        const askSides = r(0, 1) === 0;
        return {
          prompt: `How many ${askSides ? 'straight sides' : 'corners'} does this ${chosen.name} have?`,
          visualHtml: buildGeometrySVG(chosen.kind),
          tokens: [askSides ? 'Sides' : 'Corners', '=', '?'],
          answer: askSides ? chosen.sides : chosen.corners,
          shapeSub: 'prop'
        };
      } else if (sub === 1) {
        // 3D objects: roll, slide, or both
        const objs = [
          { kind: 'sphere', name: 'Sphere (Ball)', ans: 'Roll only' },
          { kind: 'cube', name: 'Box (Cube)', ans: 'Slide only' },
          { kind: 'cylinder', name: 'Cylinder', ans: 'Both roll and slide' },
          { kind: 'cone', name: 'Cone', ans: 'Both roll and slide' }
        ];
        const chosen = pick(objs);
        return {
          prompt: `Can this ${chosen.name} roll, slide, or both?`,
          visualHtml: buildGeometrySVG(chosen.kind),
          tokens: [chosen.name, '→', '?'],
          answer: chosen.ans,
          answerDisplay: chosen.ans,
          isChoiceOnly: true,
          shapeSub: '2d3d_id',
          choices: [
            { value: 'Roll only', html: '⚽ Roll only' },
            { value: 'Slide only', html: '🧊 Slide only' },
            { value: 'Both roll and slide', html: '🔄 Both roll and slide' }
          ]
        };
      } else {
        // Line of symmetry check (Yes / No)
        const folds = [
          { kind: 'sym_butterfly', ans: 'Yes (Symmetrical)' },
          { kind: 'sym_heart', ans: 'Yes (Symmetrical)' },
          { kind: 'sym_bad_flag', ans: 'No (Not symmetrical)' },
          { kind: 'sym_bad_diag_rect', ans: 'No (Not symmetrical)' }
        ];
        const chosen = pick(folds);
        return {
          prompt: 'Is the red dashed line a true line of symmetry (matching halves)?',
          visualHtml: buildGeometrySVG(chosen.kind),
          tokens: ['Symmetrical?', '→', '?'],
          answer: chosen.ans,
          answerDisplay: chosen.ans,
          isChoiceOnly: true,
          shapeSub: 'sym_orient',
          choices: [
            { value: 'Yes (Symmetrical)', html: '✅ Yes (Symmetrical)' },
            { value: 'No (Not symmetrical)', html: '❌ No (Not symmetrical)' }
          ]
        };
      }
    }

    if (g === 3) {
      const sub = r(0, 2);
      if (sub === 0) {
        // 3D object properties: faces, edges, vertices
        const objs = [
          { kind: 'cube', name: 'Cube', faces: 6, edges: 12, vertices: 8 },
          { kind: 'rect_prism', name: 'Rectangular Prism', faces: 6, edges: 12, vertices: 8 },
          { kind: 'pyramid', name: 'Square-based Pyramid', faces: 5, edges: 8, vertices: 5 },
          { kind: 'cylinder', name: 'Cylinder', faces: 3, edges: 2, vertices: 0 },
          { kind: 'cone', name: 'Cone', faces: 2, edges: 1, vertices: 1 }
        ];
        const chosen = pick(objs);
        const prop = pick(['faces', 'edges', 'vertices']);
        return {
          prompt: `How many ${prop} does this ${chosen.name} have?`,
          visualHtml: buildGeometrySVG(chosen.kind),
          tokens: [chosen.name, prop, '=', '?'],
          answer: chosen[prop],
          shapeSub: 'prop'
        };
      } else if (sub === 1) {
        // Lines of symmetry on 2D polygons
        const polys = [
          { kind: 'rectangle', name: 'Rectangle (non-square)', sym: 2 },
          { kind: 'triangle', name: 'Equilateral Triangle', sym: 3 },
          { kind: 'square', name: 'Square', sym: 4 },
          { kind: 'pentagon', name: 'Regular Pentagon', sym: 5 },
          { kind: 'hexagon', name: 'Regular Hexagon', sym: 6 }
        ];
        const chosen = pick(polys);
        return {
          prompt: `How many lines of symmetry does a ${chosen.name} have?`,
          visualHtml: buildGeometrySVG(chosen.kind),
          tokens: ['Lines of symmetry', '=', '?'],
          answer: chosen.sym,
          shapeSub: 'sym_orient'
        };
      } else {
        // 2-step grid navigation (CAPS Grade 3 Position & Direction)
        const scenarios = [
          {
            start: { c: 0, r: 2 },
            steps: '2 steps RIGHT, then 2 steps UP',
            ans: '🥕 Carrot',
            landmarks: [
              { c: 2, r: 0, icon: '🥕', label: '🥕 Carrot' },
              { c: 0, r: 0, icon: '🌳', label: '🌳 Tree' },
              { c: 3, r: 2, icon: '🏠', label: '🏠 House' },
              { c: 2, r: 2, icon: '🌻', label: '🌻 Flower' }
            ]
          },
          {
            start: { c: 3, r: 0 },
            steps: '2 steps LEFT, then 1 step DOWN',
            ans: '🌻 Flower',
            landmarks: [
              { c: 1, r: 1, icon: '🌻', label: '🌻 Flower' },
              { c: 1, r: 0, icon: '🌳', label: '🌳 Tree' },
              { c: 3, r: 2, icon: '🏠', label: '🏠 House' },
              { c: 0, r: 2, icon: '🥕', label: '🥕 Carrot' }
            ]
          },
          {
            start: { c: 1, r: 2 },
            steps: '2 steps RIGHT, then 1 step UP',
            ans: '🏠 House',
            landmarks: [
              { c: 3, r: 1, icon: '🏠', label: '🏠 House' },
              { c: 3, r: 2, icon: '🌳', label: '🌳 Tree' },
              { c: 1, r: 0, icon: '🥕', label: '🥕 Carrot' },
              { c: 0, r: 1, icon: '🌻', label: '🌻 Flower' }
            ]
          }
        ];
        const sc = pick(scenarios);
        return {
          prompt: `Start at Rabbit 🐰. Move ${sc.steps}. What do you reach?`,
          visualHtml: buildGeometrySVG('grid_nav', sc),
          tokens: ['Destination', '=', '?'],
          answer: sc.ans,
          answerDisplay: sc.ans,
          isChoiceOnly: true,
          shapeSub: 'sym_orient',
          choices: sc.landmarks.map(l => ({ value: l.label, html: l.label }))
        };
      }
    }

    // Grades 4–5: Polygons (sides/regular vs irregular), symmetry lines, or rectangle perimeter
    const sub = r(0, 2);
    if (sub === 0) {
      const polys = [
        { kind: 'pentagon', name: 'Pentagon', sides: 5 },
        { kind: 'hexagon', name: 'Hexagon', sides: 6 },
        { kind: 'octagon', name: 'Octagon', sides: 8 },
        { kind: 'irregular_pentagon', name: 'Irregular Pentagon', sides: 5 }
      ];
      const chosen = pick(polys);
      return {
        prompt: `Identify the number of sides on this ${chosen.name}:`,
        visualHtml: buildGeometrySVG(chosen.kind),
        tokens: [chosen.name, 'sides', '=', '?'],
        answer: chosen.sides,
        shapeSub: 'prop'
      };
    } else if (sub === 1) {
      const L = r(5, [12, 18, 25][d]);
      const W = r(2, Math.max(3, L - 2));
      const perim = 2 * (L + W);
      return {
        prompt: `Calculate the total PERIMETER of this rectangle (Length = ${L} cm, Width = ${W} cm):`,
        visualHtml: buildGeometrySVG('rectangle', { topLbl: `${L} cm`, sideLbl: `${W} cm` }),
        tokens: ['Perimeter', '=', '?', 'cm'],
        answer: perim,
        shapeSub: 'prop',
        halfPerim: L + W
      };
    } else {
      const symPolys = [
        { kind: 'irregular_pentagon', name: 'Irregular Pentagon (unequal sides)', sym: 0 },
        { kind: 'rectangle', name: 'Rectangle', sym: 2 },
        { kind: 'hexagon', name: 'Regular Hexagon', sym: 6 },
        { kind: 'octagon', name: 'Regular Octagon', sym: 8 }
      ];
      const chosen = pick(symPolys);
      return {
        prompt: `How many lines of symmetry does this ${chosen.name} have?`,
        visualHtml: buildGeometrySVG(chosen.kind),
        tokens: ['Symmetry lines', '=', '?'],
        answer: chosen.sym,
        shapeSub: 'sym_orient'
      };
    }
  },

  /* CAPS DOMAIN: DATA HANDLING */
  data(g, d) {
    const themes = [
      { title: 'Fruit in our Lunchboxes', unit: 'fruit', items: [{ label: 'Apples', icon: '🍎' }, { label: 'Bananas', icon: '🍌' }, { label: 'Oranges', icon: '🍊' }, { label: 'Pears', icon: '🍐' }] },
      { title: 'How Learners Travel to School', unit: 'learner', items: [{ label: 'Walk', icon: '🚶' }, { label: 'Taxi', icon: '🚐' }, { label: 'Bus', icon: '🚌' }, { label: 'Car', icon: '🚗' }] },
      { title: 'Favourite Wild Animals', unit: 'vote', items: [{ label: 'Lion', icon: '🦁' }, { label: 'Elephant', icon: '🐘' }, { label: 'Zebra', icon: '🦓' }, { label: 'Giraffe', icon: '🦒' }] }
    ];
    const theme = pick(themes);

    if (g === 1) {
      // 3 categories, scale = 1
      const cats = theme.items.slice(0, 3).map(it => ({ ...it, val: r(1, [5, 7, 9][d]) }));
      const askTotal = d === 2 && r(0, 1);
      if (askTotal) {
        const tot = cats.reduce((s, c) => s + c.val, 0);
        return {
          prompt: `${theme.title}: How many ${theme.unit}s are there in total?`,
          visualHtml: buildPictographHTML(cats, 1, theme.unit),
          tokens: ['Total', '=', '?'],
          answer: tot,
          dataInfo: { cats, scale: 1, type: 'total' }
        };
      }
      const target = pick(cats);
      return {
        prompt: `${theme.title}: How many ${target.label} are shown?`,
        visualHtml: buildPictographHTML(cats, 1, theme.unit),
        tokens: [target.label, '=', '?'],
        answer: target.val,
        dataInfo: { cats, scale: 1, type: 'single' }
      };
    }

    if (g === 2) {
      // 4 categories, scale = 1, comparison ("How many more X than Y?") or total
      const cats = theme.items.map(it => ({ ...it, val: r(2, [8, 10, 12][d]) }));
      if (cats[0].val === cats[1].val) cats[0].val += 2;
      const [hi, lo] = cats[0].val > cats[1].val ? [cats[0], cats[1]] : [cats[1], cats[0]];
      if (r(0, 1)) {
        return {
          prompt: `${theme.title}: How many MORE ${hi.label} than ${lo.label}?`,
          visualHtml: buildPictographHTML(cats, 1, theme.unit),
          tokens: [hi.val, '−', lo.val, '=', '?'],
          answer: hi.val - lo.val,
          dataInfo: { cats, scale: 1, type: 'diff', sumInstead: hi.val + lo.val }
        };
      } else {
        const tot = cats.reduce((s, c) => s + c.val, 0);
        return {
          prompt: `${theme.title}: What is the total across all 4 rows?`,
          visualHtml: buildPictographHTML(cats, 1, theme.unit),
          tokens: ['Total', '=', '?'],
          answer: tot,
          dataInfo: { cats, scale: 1, type: 'total' }
        };
      }
    }

    // Grades 3–5: Scaled pictograph (Key: 1 icon = 2 or 5 items)
    const scale = g === 3 ? pick([2, 5]) : pick([5, 10]);
    const cats = theme.items.map(it => {
      const iconCount = r(1, [5, 6, 7][d]);
      return { ...it, iconCount, val: iconCount * scale };
    });
    if (r(0, 1)) {
      const target = pick(cats);
      return {
        prompt: `${theme.title} (Check the Key!): How many ${target.label} are represented?`,
        visualHtml: buildPictographHTML(cats, scale, theme.unit),
        tokens: [target.label, '=', '?'],
        answer: target.val,
        dataInfo: { cats, scale, type: 'scaled_single', unscaled: target.iconCount }
      };
    } else {
      const sorted = [...cats].sort((a, b) => b.val - a.val);
      const hi = sorted[0], lo = sorted[sorted.length - 1];
      if (hi.val === lo.val) hi.val += scale;
      return {
        prompt: `${theme.title} (Check the Key!): Difference between ${hi.label} and ${lo.label}?`,
        visualHtml: buildPictographHTML(cats, scale, theme.unit),
        tokens: ['Difference', '=', '?'],
        answer: hi.val - lo.val,
        dataInfo: { cats, scale, type: 'scaled_diff', unscaled: (hi.val - lo.val) / scale, sumInstead: hi.val + lo.val }
      };
    }
  },

  frac(g, d) {
    if (g <= 2) {
      // Equal sharing halves & quarters in Foundation Phase
      const parts = g === 1 ? 2 : pick([2, 4]);
      const whole = parts * r(2, [5, 8, 10][d]);
      return {
        prompt: `Find 1/${parts} (one ${parts === 2 ? 'half' : 'quarter'}) of ${whole}:`,
        tokens: ['1/' + parts, 'of', whole, '=', '?'],
        answer: whole / parts
      };
    }
    if (g === 3) {
      const n = r(4, [8, 10, 12][d]), x = r(1, n - 3), y = r(1, n - x - 1);
      return r(0, 1)
        ? { tokens: [x + '/' + n, '+', '?/' + n, '=', (x + y) + '/' + n], answer: y }
        : { tokens: [(x + y) + '/' + n, '−', '?/' + n, '=', x + '/' + n], answer: y };
    }
    if (g === 4) {
      if (r(0, 1)) {
        const b = pick([2, 3, 4, 5]), a = r(1, b - 1), k = r(2, [4, 6, 10][d]);
        return { tokens: [a + '/' + b, '=', '?/' + (b * k)], answer: a * k };
      }
      if (r(0, 1)) { const t = r(1, 9); return { tokens: [t + '/10', '=', '?'], answer: t / 10 }; }
      const h = r(11, 99);
      return { tokens: [h + '/100', '=', '?'], answer: R(h / 100) };
    }
    if (r(0, 2) === 0) {
      const n = r(101, 999);
      return { tokens: ['Round', String(n / 100), 'to tenths', '=', '?'], answer: Math.round(n / 10) / 10 };
    }
    const b = pick([2, 3, 4, 5]), k = pick([2, 3, 4]), dn = b * k, a = r(1, b - 1), c = r(1, dn - 1);
    return (r(0, 1) && a * k > c)
      ? { tokens: [a + '/' + b, '−', c + '/' + dn, '=', '?/' + dn], answer: a * k - c }
      : { tokens: [a + '/' + b, '+', c + '/' + dn, '=', '?/' + dn], answer: a * k + c };
  },

  ord(g, d) {
    const m = [6, 9, 12][d];
    if (g <= 3) {
      const max = g === 1 ? 10 : g === 2 ? 15 : 20;
      const a = r(3, max), c = r(3, max), e = r(2, Math.max(3, max - 2)), ans = c + e - a;
      if (ans < 1) return GEN.ord(g, d);
      return { prompt: 'Find the missing number to make both sides equal:', tokens: [a, '+', '?', '=', c, '+', e], answer: ans, rel: [c, a + c, e] };
    }
    let e;
    if (g === 4) {
      const a = r(2, m), b = r(2, m), c = r(2, 20);
      e = pick([['(', a, '×', b, ')', '+', c], [c, '+', '(', a, '×', b, ')'], [a, '×', '(', b, '+', c, ')']]);
    } else {
      const b = r(2, m), c = r(2, m), a = (b + c) * r(2, 9), f = r(2, 9), h = r(2, m), i = r(2, m);
      e = pick([[a, '÷', '(', b, '+', c, ')', '×', f], ['(', h, '+', i, ')', '×', f, '−', r(1, h)], [h, '+', i, '×', '(', b + c, '−', c, ')']]);
    }
    return { tokens: [...e, '=', '?'], answer: evalE(e), ltr: ltrE(e) };
  }
};

function generateQuestion() {
  if (state.track === 'sr') return srQuestion();
  const pool = Object.keys(state.ops).filter(k => state.ops[k]);
  const dom = pool.length ? pick(pool) : 'add';
  const d = { easy: 0, medium: 1, hard: 2 }[state.diff] || 0;
  const q = GEN[dom](state.grade, d);
  q.tokens = q.tokens.map(String);
  q.domain = dom;
  q.grade = state.grade;
  q.diff = state.diff;
  q.text = (q.prompt ? q.prompt + ' | ' : '') + q.tokens.join(' ');
  q.decimal = typeof q.answer === 'number' && (!Number.isInteger(q.answer) || q.tokens.some(t => t.includes('.')));
  return q;
}
