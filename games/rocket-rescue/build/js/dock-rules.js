/* Star Dock (Unit 4, moving figures): what a question asks, the answer worked out from its numbers and its picture, tips, words for the
   picture, spoken form, and where the ship flies. Pure rules: no drawing, no storage.
   A place or a move is [across, down] in whole steps; a move to the left or up is negative. A figure is a list of such places, one for each block.
   How she answers (design-dock.md, "Decisions after the reviews"): P she puts a marker on a point of the grid, M she enters a move with arrows and
   numbers, N she writes a number, D she picks one of the owner's four pads, B one of his four sentences.
   What she sent is a value: P the place [across, down], M the move, N the number, D and B the place of the choice in the file.
   q.dock = { kind, ...numbers, unit }     unit: 'step' (a space of the grid) or 'cm'
   Points (Lesson 1). a and b are the points ㉠ and ㉡ of the owner's picture, 11 steps wide and 8 high; pts are his points ① to ④:
     land a, pts, by: where the point lands (P)                 start a, pts, by: where it started, when ㉠ is the end (P)
     tell a, b: the move from ㉠ to ㉡ (M)                       lines a, b: how far along the grid lines (N)
     rest a, b, by: the move that is missing after `by` (M)     back by: the way back (M)
     more by: [v, v] the same way twice (M)                     many by: [v, v, v] (M)        times by, k: repeated k times (M)
   Figures (Lesson 2):
     pads a, pads, by: which of four figures is a after a slide (D); the blocks stand in a field of 4 by 4
     slid, both a, b, size: the slide from a to b on a grid of size [across, down], in one or in two directions (M)
     twice by: [v, v] (M)     round by: [v, v], k: both, k times (M)     corner w, gap, by: a rectangle w wide leaves a gap; how far it slid (N)
     words want, list: four sentences, each [is it true, what it is about] (B)
   Lessons 3 to 5 add their kinds here. */
(function (g) {
  'use strict';
  const RR = g.RR = g.RR || {};
  const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  const isGroup = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const add = (...list) => list.reduce(([x, y], [u, v]) => [x + u, y + v], [0, 0]), sub = (p, q) => [p[0] - q[0], p[1] - q[1]], times = (v, k) => [v[0] * k + 0, v[1] * k + 0]; // + 0: never a negative zero
  const same = (p, q) => p[0] === q[0] && p[1] === q[1], size = v => [Math.abs(v[0]), Math.abs(v[1])], far = v => Math.abs(v[0]) + Math.abs(v[1]);
  const straight = v => (v[0] === 0) !== (v[1] === 0);
  const GRID = [11, 8], FIELD = 4, RINGS = '①②③④', MOST = 99;

  /* ---------- reading a move out of the owner's words ---------- */
  const WAYS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], 왼: [-1, 0], 오른: [1, 0], 위: [0, -1], 아래: [0, 1] };
  // every "3 right", "5 cm up", "오른쪽으로 3칸" in the text, in order
  function legs(text, lang) {
    if (lang === 'ko') return [...String(text).matchAll(/(왼|오른|위|아래)쪽으로 (\d+)/g)].map(m => times(WAYS[m[1]], Number(m[2])));
    return [...String(text).matchAll(/(\d+) (?:cm |spaces? )?(left|right|up|down)/g)].map(m => times(WAYS[m[2]], Number(m[1])));
  }
  const numbers = text => (String(text).match(/\d+/g) || []).map(Number);

  /* ---------- figures ---------- */
  const isPlace = (v, w, ht) => Array.isArray(v) && v.length === 2 && whole(v[0], 0, w) && whole(v[1], 0, ht);
  const corner = cells => [Math.min(...cells.map(c => c[0])), Math.min(...cells.map(c => c[1]))];
  const shape = cells => { const at = corner(cells); return cells.map(c => sub(c, at)).sort((p, q) => p[1] - q[1] || p[0] - q[0]); };
  const key = cells => shape(cells).join(' ');
  const inside = (cells, [w, ht]) => Array.isArray(cells) && cells.length > 0 && cells.length <= 12 && cells.every(c => isPlace(c, w - 1, ht - 1)) && new Set(cells.map(String)).size === cells.length;
  const isMove = v => Array.isArray(v) && v.length === 2 && v.every(n => whole(n, -MOST, MOST)) && !same(v, [0, 0]);
  const isPoint = v => isPlace(v, ...GRID);
  // the empty spaces between two figures, across (first) and down (second): between their boxes, and in every row or column that both of them touch
  function gaps(a, b) {
    return [0, 1].map(i => {
      const other = 1 - i, out = new Set(), ends = cells => { const z = cells.map(c => c[i]); return [Math.min(...z), Math.max(...z)]; }, [m, n] = [ends(a), ends(b)].sort((p, q) => p[0] - q[0]);
      if (n[0] > m[1]) out.add(n[0] - m[1] - 1);
      a.forEach(p => {
        const line = cells => cells.filter(z => z[other] === p[other]).map(z => z[i]), m = line(a), n = line(b);
        if (!n.length) return;
        const [low, high] = Math.min(...m) < Math.min(...n) ? [m, n] : [n, m], gap = Math.min(...high) - Math.max(...low) - 1;
        if (gap >= 0) out.add(gap);
      });
      return out;
    });
  }

  /* For each kind: way (see above); lines: the lines of the move panel, fixed for the kind and never for the question; ok: are its numbers sensible;
     want: the answer as a value, for pads the shape and for sentences whether it is a true one that is asked for */
  const twoMoves = c => Array.isArray(c.by) && c.by.length === 2 && c.by.every(v => isMove(v) && straight(v));
  const twoPoints = c => isPoint(c.a) && isPoint(c.b) && !same(c.a, c.b);
  const fourPoints = c => isPoint(c.a) && isMove(c.by) && Array.isArray(c.pts) && c.pts.length === 4 && c.pts.every(isPoint) && new Set(c.pts.map(String)).size === 4;
  const twoFigures = c => Array.isArray(c.size) && c.size.length === 2 && c.size.every(n => whole(n, 1, 20)) && inside(c.a, c.size) && inside(c.b, c.size) && key(c.a) === key(c.b);
  const KINDS = {
    land: { way: 'P', ok: fourPoints, want: c => add(c.a, c.by) },
    start: { way: 'P', ok: fourPoints, want: c => sub(c.a, c.by) },
    tell: { way: 'M', lines: 2, ok: twoPoints, want: c => sub(c.b, c.a) },
    lines: { way: 'N', ok: twoPoints, want: c => far(sub(c.b, c.a)) },
    rest: { way: 'M', lines: 2, ok: c => twoPoints(c) && isMove(c.by), want: c => sub(sub(c.b, c.a), c.by) },
    back: { way: 'M', lines: 1, ok: c => isMove(c.by) && straight(c.by), want: c => times(c.by, -1) },
    more: { way: 'M', lines: 1, ok: c => twoMoves(c) && [0, 1].every(i => Math.sign(c.by[0][i]) === Math.sign(c.by[1][i])), want: c => add(...c.by) },
    many: { way: 'M', lines: 2, ok: c => Array.isArray(c.by) && c.by.length === 3 && c.by.every(v => isMove(v) && straight(v)), want: c => add(...c.by) },
    times: { way: 'M', lines: 2, ok: c => isMove(c.by) && whole(c.k, 2, 9), want: c => times(c.by, c.k) },
    pads: { way: 'D', ok: c => inside(c.a, [FIELD, FIELD]) && isMove(c.by) && straight(c.by) && Array.isArray(c.pads) && c.pads.length === 4 && c.pads.every(p => inside(p, [FIELD, FIELD])) && new Set(c.pads.map(key)).size === 4, want: c => key(c.a) },
    slid: { way: 'M', lines: 1, ok: twoFigures, want: c => sub(corner(c.b), corner(c.a)) },
    both: { way: 'M', lines: 2, ok: twoFigures, want: c => sub(corner(c.b), corner(c.a)) },
    twice: { way: 'M', lines: 1, ok: twoMoves, want: c => add(...c.by) },
    round: { way: 'M', lines: 1, ok: c => twoMoves(c) && whole(c.k, 2, 9), want: c => times(add(...c.by), c.k) },
    corner: { way: 'N', ok: c => whole(c.w, 1, 40) && whole(c.gap, 1, 40) && isMove(c.by) && c.by[1] === 0 && far(c.by) === 1, want: c => c.w + c.gap },
    words: { way: 'B', ok: c => typeof c.want === 'boolean' && Array.isArray(c.list) && c.list.length === 4 && c.list.every(v => Array.isArray(v) && v.length === 2 && typeof v[0] === 'boolean' && ['size', 'sides', 'facing', 'place', 'shape', 'back', 'tell'].includes(v[1])), want: c => c.want }
  };
  const known = c => (isGroup(c) && Object.prototype.hasOwnProperty.call(KINDS, c.kind) ? KINDS[c.kind] : null);
  const ring = text => RINGS.indexOf(String(text).trim());

  const D = RR.dock = {
    GRID, FIELD, MOST, RINGS, KINDS: Object.keys(KINDS), legs, numbers, add, sub, times, same, size, far, straight, shape, corner, gaps,
    way: c => KINDS[c.kind].way,
    typed: c => D.way(c) === 'N',
    picked: c => ['D', 'B'].includes(D.way(c)), // she picks one of the owner's four choices
    /* Does it count as evidence of the goal? Not the sentences: the same twelve come back (learning-unit4.md, section 3) */
    proof: c => D.way(c) !== 'B',
    lines: c => (KINDS[c.kind].lines === 2 ? [['left', 'right'], ['up', 'down']] : [['left', 'right', 'up', 'down']]),
    toward: name => WAYS[name],
    answer: c => KINDS[c.kind].want(c),
    grid: c => ['land', 'start', 'tell', 'lines', 'rest', 'slid', 'both'].includes(c.kind), // the picture has a grid to count on
    figure: c => ['pads', 'slid', 'both', 'twice', 'round', 'corner', 'words'].includes(c.kind) || !!c.figure,
    /* What choice i of the owner stands for, as the value she would have sent. null when the words hold no such value */
    value(q, i, lang = 'en') {
      const c = q.dock, text = q.choices[lang][i];
      switch (D.way(c)) {
        case 'P': return c.pts[ring(text)] || null;
        case 'N': return numbers(text).length === 1 ? numbers(text)[0] : null;
        case 'M': { const list = legs(text, lang); return list.length ? add(...list) : null; }
        default: return i;
      }
    },
    right(q, value) {
      const c = q.dock, y = D.answer(c);
      switch (D.way(c)) {
        case 'N': return value === y;
        case 'D': return key(c.pads[ring(q.choices.ko[value])]) === y;
        case 'B': return c.list[value][0] === y;
        default: return Array.isArray(value) && same(value, y);
      }
    },
    /* A value as one whole number, for the saved flight, and back. D and B are saved as places, like every picked choice */
    pack: (c, v) => (D.way(c) === 'P' ? v[1] * 100 + v[0] : D.way(c) === 'M' ? (v[0] + 100) * 1000 + v[1] + 100 : v),
    unpack: (c, n) => (D.way(c) === 'P' ? [n % 100, Math.floor(n / 100)] : D.way(c) === 'M' ? [Math.floor(n / 1000) - 100, n % 1000 - 100] : n),
    // could she have sent this? Used for saved flights, which may have been altered
    fits(c, v) {
      switch (D.way(c)) {
        case 'P': return isPoint(v) && !same(v, c.a);
        case 'M': return isMove(v) && (D.lines(c).length === 2 || straight(v));
        case 'N': return whole(v, 1, 999);
        default: return whole(v, 0, 3);
      }
    },
    /* What is wrong with a question for the dock, or null. The answer is worked out from the numbers and must be the marked choice, and only that one */
    problem(q) {
      const c = q.dock, kind = known(c);
      if (!kind || !['step', 'cm'].includes(c.unit) || (c.figure !== undefined && c.figure !== true)) return 'shape';
      if (!kind.ok(c)) return 'numbers';
      if ((kind.way === 'P' || kind.way === 'D') && ['ko', 'en'].some(lang => q.choices[lang].map(ring).sort().join() !== '0,1,2,3')) return 'choices';
      for (const lang of ['ko', 'en']) for (let i = 0; i < 4; i++) {
        const v = D.value(q, i, lang);
        if (v === null || D.right(q, v) !== (i === q.answer)) return 'answer';
      }
      if (!D.picked(c) && !D.fits(c, D.answer(c))) return 'entry'; // the answer can be entered on the lines that are there
      return null;
    }
  };

  /* ---------- tips after a first miss: learning-unit4.md, section 4. The first test that fits ----------
     h is the move she sent (for a point: the way from ㉠ to it) or her number, y the right one, c the question */
  const reversed = (h, y) => same(size(h), size(y)) && !same(h, y);
  const swapped = (h, y) => Math.abs(h[0]) === Math.abs(y[1]) && Math.abs(h[1]) === Math.abs(y[0]) && !same(size(h), size(y));
  const nearBy = (h, y) => Math.abs(h[0] - y[0]) + Math.abs(h[1] - y[1]) === 1;
  const apart = c => Math.abs(far(c.by[0]) - far(c.by[1])), joined = c => far(c.by[0]) + far(c.by[1]);
  const V11 = ['V11', (h, y, c) => same(h, c.by)], V13 = ['V13', reversed], V14 = ['V14', swapped], V16 = ['V16', nearBy], V17 = ['V17', nearBy];
  const V15 = ['V15', (h, y) => straight(h) && straight(y) && far(h) === far(y) && (h[0] === 0) !== (y[0] === 0)];
  // her number counts only the empty spaces, in the direction that is not right yet
  const V7 = ['V7', (h, y, c) => { const free = gaps(c.a, c.b); return [0, 1].some(i => Math.abs(h[i]) !== Math.abs(y[i]) && free[i].has(Math.abs(h[i]))); }];
  const TIPS = {
    land: [V13, V14, V16],
    start: [V11, ['V12', (h, y) => reversed(h, y) && (h[0] === y[0] || h[1] === y[1])], V13, V14, V16],
    tell: [V13, V14, V16],
    rest: [['V1', (h, y, c) => same(h, sub(c.b, c.a))], V13, V15, V16],
    back: [V11, V13, V15, V17],
    more: [['V6', (h, y, c) => far(h) === apart(c)], V13, V15, V17],
    many: [['V2', (h, y, c) => [0, 1].some(i => { const list = c.by.filter(v => v[i]).map(far); return list.length > 1 && Math.abs(h[i]) === list.reduce((p, n) => p + n); })], V13, V17],
    times: [['V3', (h, y, c) => same(h, [y[0], c.by[1]]) || same(h, [c.by[0], y[1]])], ['V4', (h, y, c) => same(h, times(c.by, c.k - 1)) || same(h, times(c.by, c.k + 1))], ['V5', (h, y, c) => same(h, c.by)], V13, V17],
    slid: [V7, V13, V15, V16],
    both: [V7, V13, V14, V16],
    twice: [['V8', (h, y, c) => [joined(c), apart(c)].includes(far(h)) && far(h) !== far(y)], V13, V17],
    round: [['V9', (h, y, c) => far(h) === joined(c) * c.k], ['V10', (h, y, c) => far(h) === apart(c) && far(h) !== far(y)], V13, V17],
    lines: [['N1', (h, y, c) => size(sub(c.b, c.a)).includes(h)], ['N2', (h, y) => Math.abs(h - y) === 1]],
    corner: [['N4', (h, y, c) => h === c.gap], ['N5', (h, y, c) => h === c.w]]
  };
  const REST = { lines: 'N3', corner: 'N6', pads: 'S1' };
  // given: the value she sent. Nothing given: the tip of the hint button, before any try
  D.tip = (q, given = null) => {
    const c = q.dock, none = given === null;
    if (c.kind === 'words') {
      if (none) return 'dockS6';
      if (!c.want) return 'dockS2';
      return 'dock' + ({ size: 'S3', sides: 'S3', facing: 'S4', place: 'S5' }[c.list[given][1]] || 'S6');
    }
    const h = none || c.kind === 'pads' ? null : D.way(c) === 'P' ? sub(given, c.a) : given, y = D.way(c) === 'P' ? sub(D.answer(c), c.a) : D.answer(c);
    const row = h === null ? null : (TIPS[c.kind] || []).find(([, test]) => test(h, y, c));
    return 'dock' + (row ? row[0] : REST[c.kind] || 'V18');
  };

  /* ---------- words ---------- */
  const NAMES = { ko: { left: '왼쪽', right: '오른쪽', up: '위쪽', down: '아래쪽' }, en: { left: 'left', right: 'right', up: 'up', down: 'down' } };
  D.parts = v => [v[0] && [v[0] < 0 ? 'left' : 'right', Math.abs(v[0])], v[1] && [v[1] < 0 ? 'up' : 'down', Math.abs(v[1])]].filter(Boolean);
  // "3 right, 1 up", "28 cm up", in the form of the owner's choices
  D.phrase = (v, unit, lang) => D.parts(v).map(([way, n]) => (lang === 'ko' ? `${NAMES.ko[way]}으로 ${n}${unit === 'cm' ? ' cm' : '칸'}` : `${n}${unit === 'cm' ? ' cm' : ''} ${way}`)).join(', ');
  // A figure by its own box, so that equal figures have equal words and nothing tells how two of them lie to each other
  D.rows = cells => {
    const own = shape(cells), high = Math.max(...own.map(c => c[1])) + 1, rows = Array.from({ length: high }, (_, y) => own.filter(c => c[1] === y).map(c => c[0] + 1));
    return { ko: `${high}줄. ${rows.map((r, i) => `${i + 1}줄: ${r.join(', ')}.`).join(' ')}`, en: `${high} ${high === 1 ? 'row' : 'rows'}. ${rows.map((r, i) => `Row ${i + 1}: ${r.join(', ')}.`).join(' ')}` };
  };
  D.spot = ([x, y]) => ({ ko: `왼쪽에서 ${x + 1}번째 줄, 위에서 ${y + 1}번째 줄`, en: `column ${x + 1} from the left, row ${y + 1} from the top` });
  /* The picture in words: what is drawn and where, never how two points or figures lie to each other (learning-unit4.md, section 5; D5).
     The points ① to ④ are in it only at the end, when they are in the picture too. null: there is no picture to describe */
  D.words = (c, done = false) => {
    const out = { ko: [], en: [] }, say = (ko, en) => { out.ko.push(ko); out.en.push(en); }, point = (ko, en, p) => { const s = D.spot(p); say(`${ko}: ${s.ko}.`, `${en}: ${s.en}.`); };
    if (c.kind === 'pads') {
      const first = D.rows(c.a);
      say(`처음 도형: ${first.ko}`, `Start: ${first.en}`);
      c.pads.forEach((p, i) => { const r = D.rows(p); say(`${RINGS[i]}: ${r.ko}`, `${RINGS[i]}: ${r.en}`); });
    } else if (c.kind === 'slid' || c.kind === 'both') {
      say(`모눈 그림. 가로 ${c.size[0]}칸, 세로 ${c.size[1]}칸.`, `Grid, ${c.size[0]} squares across and ${c.size[1]} squares down.`);
      [['가', 'A', c.a], ['나', 'B', c.b]].forEach(([ko, en, cells]) => {
        const r = D.rows(cells), [x, y] = corner(cells);
        say(`${ko} 도형: ${r.ko} 왼쪽 끝은 왼쪽에서 ${x + 1}번째 칸, 위쪽 끝은 위에서 ${y + 1}번째 칸.`, `Figure ${en}: ${r.en} Its left edge is in column ${x + 1} from the left, its top edge in row ${y + 1} from the top.`);
      });
    } else if (D.grid(c)) {
      say(`모눈 그림. 세로줄 ${GRID[0] + 1}개, 가로줄 ${GRID[1] + 1}개.`, `Grid with ${GRID[0] + 1} columns and ${GRID[1] + 1} rows of points.`);
      point('점 ㉠', 'Point ㉠', c.a);
      if (c.b) point('점 ㉡', 'Point ㉡', c.b);
      if (done && c.pts) c.pts.forEach((p, i) => point(`점 ${RINGS[i]}`, `Point ${RINGS[i]}`, p));
    } else return null;
    return { ko: out.ko.join(' '), en: out.en.join(' ') };
  };
  /* Signs as words, before the rest of the game's spoken form. ㉠ is a point here, not an angle */
  D.speak = (text, lang) => {
    let s = String(text).replace(/[“”]/g, '').replace(/ - (?=\d)/g, lang === 'ko' ? ' 빼기 ' : ' minus ');
    if (lang === 'ko') return s.replace(/([①-④])번(?!째)/g, (m, r) => ring(r) + 1 + '번').replace(/(\d) ?cm(?![a-z])/g, '$1 센티미터');
    s = s.replace(/[㉠-㉣]/g, ch => 'ABCD'['㉠㉡㉢㉣'.indexOf(ch)]);
    return s.replace(/\b1 cm\b/g, '1 centimeter').replace(/(\d) cm\b/g, '$1 centimeters').replace(/, in cm\b/g, ', in centimeters');
  };

  /* ---------- where the ship flies ----------
     The show after an answer. given: the value she sent and missed with; null: the right answer. After a miss only her own move is in it,
     never the asked one. null: there is nothing of hers to fly (a number, a pad, a sentence).
     grid   { view: 'grid', size: the grid in steps, from: where the drawing begins when it is wider than the owner's, cells: the blocks of the ship or null for a pod,
              start, legs, to: where it stops, out: her move leaves the picture, before: { at, legs } a move made already, tag: [ko, en] at the start }
     lanes  { view: 'lanes', way: 0 across, 1 down, lanes: [{ from, v, kind, hops }], unit }: moves on one line under each other, to scale.
              kind: 'made' (in the question, done), 'fly' (flown now), 'net' (the one move that does the same), 'asked' (a move of the question, from the start line), 'own' (her move)
     plane  { view: 'plane', legs, net, k: how many times the first legs come back, asked: moves of the question as small signs, own }
     pads   { view: 'pads', to: the pad, by }      corner { view: 'corner', w, gap, by, n: how far, only at the end }      sample { view: 'sample', legs } for a sentence */
  const split = v => [[v[0], 0], [0, v[1]]].filter(p => p[0] || p[1]);
  // a flight over the owner's grid, stopped at its edge
  function over(f, own = [[0, 0]]) {
    const [x0, y0] = f.from, [x1, y1] = f.last, free = p => own.every(z => p[0] + z[0] >= x0 && p[1] + z[1] >= y0 && p[0] + z[0] <= x1 && p[1] + z[1] <= y1), flown = [];
    let at = f.start, out = false;
    for (const leg of f.legs) {
      const n = far(leg), step = [Math.sign(leg[0]), Math.sign(leg[1])];
      let k = 0;
      while (k < n && free(add(at, times(step, k + 1)))) k++;
      at = add(at, times(step, k));
      if (k) flown.push(times(step, k));
      if (k < n) { out = true; break; }
    }
    return { ...f, legs: flown, to: at, out };
  }
  D.flight = (q, given = null) => {
    const c = q.dock, hit = given === null, y = D.answer(c), base = { hit, unit: c.unit, view: 'grid', from: [0, 0], cells: null, before: null };
    if (!hit && ['N', 'D', 'B'].includes(D.way(c))) return c.kind === 'corner' ? { ...base, view: 'corner', w: c.w, gap: c.gap, by: c.by, n: null } : null;
    const mine = hit ? y : given, points = { ...base, last: GRID, start: c.a, tag: ['㉠', '㉠'] };
    switch (c.kind) {
      case 'land': return over({ ...points, legs: split(sub(mine, c.a)) });
      case 'start': return over({ ...points, start: mine, tag: null, legs: split(sub(c.a, mine)) }); // from her point the way that really leads to ㉠
      case 'tell': return over({ ...points, legs: split(mine) });
      case 'lines': return over({ ...points, legs: split(sub(c.b, c.a)) });
      case 'rest': { // three of these points lie outside the owner's grid: it is drawn wider then
        const half = add(c.a, c.by);
        return over({ ...points, from: [Math.min(0, half[0]), Math.min(0, half[1])], last: [Math.max(GRID[0], half[0]), Math.max(GRID[1], half[1])], start: half, tag: null, legs: split(mine), before: { at: c.a, legs: split(c.by) } });
      }
      case 'slid': case 'both': return over({ ...base, last: sub(c.size, [1, 1]), cells: shape(c.a), start: corner(c.a), tag: ['가', 'A'], legs: split(mine) }, shape(c.a));
      case 'pads': return { ...base, view: 'pads', to: ring(q.choices.ko[q.answer]), by: c.by };
      case 'corner': return { ...base, view: 'corner', w: c.w, gap: c.gap, by: c.by, n: y };
      case 'words': return { ...base, view: 'sample', legs: c.list.some(v => v[0] && v[1] === 'back') ? [[4, 0], [-4, 0]] : [[5, 0]] };
      default: {
        const asked = c.kind === 'times' ? split(c.by) : c.kind === 'back' ? [c.by] : c.by, flat = [0, 1].find(i => [...asked, mine].every(v => straight(v) && v[i]));
        if (flat === undefined) return hit ? { ...base, view: 'plane', legs: c.kind === 'times' ? Array.from({ length: c.k }, () => split(c.by)).flat() : asked, net: y, k: c.k || 1 } : { ...base, view: 'plane', legs: split(mine), asked, own: true };
        const n = v => v[flat], lane = (from, v, kind, hops = 1) => ({ from, v, kind, hops }), out = { ...base, view: 'lanes', way: flat };
        if (!hit) return { ...out, lanes: [...asked.map(v => lane(0, n(v), 'asked')), lane(0, n(mine), 'own')] };
        if (c.kind === 'back') return { ...out, lanes: [lane(0, n(c.by), 'made'), lane(n(c.by), n(y), 'fly')] };
        return { ...out, lanes: [lane(0, n(c.by[0]), 'fly'), lane(n(c.by[0]), n(c.by[1]), 'fly'), lane(0, n(y), 'net', c.kind === 'round' ? c.k : 1)] };
      }
    }
  };
  /* What her first miss was, in words: [key, values]. The same that the picture shows, and nothing about the right one */
  D.told = (q, given, lang) => {
    const c = q.dock, f = D.flight(q, given), out = f && f.out ? [['dockOut', {}]] : [];
    if (D.way(c) === 'P') return [c.kind === 'land' ? ['dockOwnPoint', { move: D.phrase(sub(given, c.a), c.unit, lang) }] : ['dockOwnStart', { move: D.phrase(sub(c.a, given), c.unit, lang) }]];
    if (D.way(c) === 'M') return [['dockOwnMove', { move: D.phrase(given, c.unit, lang) }], ...out];
    if (D.way(c) === 'D') return [['dockPadMiss', { pad: q.choices.ko[given].trim() }]];
    return [];
  };
})(typeof window !== 'undefined' ? window : globalThis);
