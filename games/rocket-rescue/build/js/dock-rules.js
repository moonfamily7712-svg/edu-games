/* Star Dock (Unit 4, moving figures): what a question asks, the answer worked out from its numbers and its picture, tips, words for the
   picture, spoken form, and where the ship flies. Pure rules: no drawing, no storage.
   A place or a move is [across, down] in whole steps; a move to the left or up is negative. A figure is a list of such places, one for each block.
   How she answers (design-dock.md, "Decisions after the reviews"): P she puts a marker on a point of the grid, M she enters a move with arrows and
   numbers, N she writes a number, D she picks one of the owner's four pads, B one of his four sentences.
   E one of the owner's four moves (flips and turns).
   What she sent is a value: P the place [across, down], M the move, N the number, D, B and E the place of the choice in the file.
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
   Flips and turns (Lessons 3 and 4). A move is { way, k } for k flips, or { way: 'cw' or 'ccw', deg, k } for k turns of deg degrees.
   way of a flip: left, right, up, down, or 'h' (left or right) and 'v' (up or down), where the owner leaves the side open:
     flip, flips, turn, turns     a, pads, by: which figure is a after the move (D)
     unflip, unturn               a, pads, by: which figure became a (D)
     digits list, by: four digits, which one looks the same after the flip (D)
     cardflip, cardturn n, by, ask: a number card; the new number, or its sum or difference with n (N)
     flipped, turned a, b, list: four moves, which one makes b out of a (E)
     arrowflip, arrowturn at, by, list: where an arrow points then; directions as [across, down] (B)
     facts ask, way, list: what a flip does, in marks (B)       match by, list: four turns, which one ends like `by` (B)
     clock from, by: the number a hand points at then (N)
   Patterns (Lesson 5), drawn by dock-pattern.js. A row is a list of figures, one for each dock light; null is the gap. by is the move from each light to the next;
   { way: 'slide', k: 1 } is a plain slide:
     made row, list: four moves, which one makes the row (E)     next, gap row, pads, by: which figure goes into the gap (D)
     near, far row, by, n, list: like which of the first four lights is light n; list holds the four numbers (B)
     tally row, by, n: how many of n lights look like the first (N)     says want, list: four sentences, as names in SAYS (B) */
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
    if (lang === 'ko') return [...String(text).matchAll(/(왼|오른|위|아래)쪽으로 (\d+)(?!\d*번)/g)].map(m => times(WAYS[m[1]], Number(m[2])));
    return [...String(text).matchAll(/(\d+) (?:cm |spaces? )?(left|right|up|down)/g)].map(m => times(WAYS[m[2]], Number(m[1])));
  }
  const numbers = text => (String(text).replace(/(\d),(?=\d{3}(?!\d))/g, '$1').match(/\d+/g) || []).map(Number);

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

  /* ---------- flips and turns ---------- */
  const SIDES = { left: 'h', right: 'h', h: 'h', up: 'v', down: 'v', v: 'v' }, SPIN = { cw: 1, ccw: -1 };
  const isAct = m => isGroup(m) && whole(m.k, 1, 12) && (Object.prototype.hasOwnProperty.call(SIDES, m.way) ? m.deg === undefined : Object.prototype.hasOwnProperty.call(SPIN, m.way) && [90, 180, 270, 360].includes(m.deg));
  const isTurn = m => isAct(m) && m.way in SPIN, isFlip = m => isAct(m) && m.way in SIDES;
  // a move in the owner's words, or null
  function act(text, lang) {
    const s = String(text).replace(/\btwice\b/, '2 times'), out = (way, k, deg) => ({ way, ...(deg ? { deg: Number(deg) } : {}), k: Number(k || 1) });
    if (lang === 'ko') {
      if (s.trim() === '밀기') return out('slide', 1);
      const turn = s.match(/시계 (반대 )?방향으로 (\d+)°(?:씩 (\d+)번)?/), flip = s.match(/(왼쪽이나 오른쪽|위쪽이나 아래쪽|왼쪽|오른쪽|위쪽|아래쪽)으로 (?:(\d+)번 )?뒤집/);
      return turn ? out(turn[1] ? 'ccw' : 'cw', turn[3], turn[2]) : flip ? out({ '왼쪽이나 오른쪽': 'h', '위쪽이나 아래쪽': 'v', 왼쪽: 'left', 오른쪽: 'right', 위쪽: 'up', 아래쪽: 'down' }[flip[1]], flip[2]) : null;
    }
    const turn = s.match(/(\d+)° (clockwise|counterclockwise)(?:, (\d+) times)?/), flip = s.match(/flip\w* (?:a figure )?(?:to the )?(left or right|up or down|left|right|up|down)(?: (\d+) times?)?/);
    if (/^sliding$/.test(s.trim())) return out('slide', 1);
    return turn ? out(turn[2] === 'clockwise' ? 'cw' : 'ccw', turn[3], turn[1]) : flip ? out({ 'left or right': 'h', 'up or down': 'v' }[flip[1]] || flip[1], flip[2]) : null;
  }
  const quarters = m => SPIN[m.way] * m.deg / 90 * m.k; // clockwise counts forward
  // what is left of a move: 'same', 'h' (left and right swapped), 'v', or 90, 180, 270 clockwise
  const net = m => (m.way === 'slide' ? 'same' : m.way in SPIN ? [0, 90, 180, 270][((quarters(m) % 4) + 4) % 4] || 'same' : m.k % 2 ? SIDES[m.way] : 'same');
  // one block, or one point of a digit, in a field `last` + 1 wide: the field itself flips or turns
  const FIELDS = { same: p => p, h: ([x, y], n) => [n - x, y], v: ([x, y], n) => [x, n - y], 90: ([x, y], n) => [n - y, x], 180: ([x, y], n) => [n - x, n - y], 270: ([x, y], n) => [y, n - x] };
  const inField = (cells, mark) => cells.map(c => FIELDS[mark](c, FIELD - 1)), after = (cells, m) => key(inField(cells, net(m)));
  const back = m => ({ ...m, way: { left: 'right', right: 'left', up: 'down', down: 'up', h: 'h', v: 'v', cw: 'ccw', ccw: 'cw' }[m.way] });
  // which move makes the one figure out of the other. No figure of the owner has a symmetry, so there is one at most
  const relation = (from, to) => Object.keys(FIELDS).find(mark => key(inField(from, mark)) === key(to)) || null;
  /* The parts of a move, as numbers of single moves: 2 flips or 4 turns are a full group and end as they began. Up to one group its moves stand one by one;
     more go in groups, and what is left over one by one: 7 flips = 6 + 1, 6 flips = 2 + 2 + 2, 9 turns = 4 + 4 + 1. A turn of 270° is three quarter turns */
  function steps(m) {
    const ones = n => Array.from({ length: n }, () => 1), spin = m.way in SPIN, k = spin ? m.deg / 90 * m.k : m.k;
    if (k <= (spin ? 4 : 2)) return ones(k);
    if (spin) return Array.from({ length: Math.floor(k / 4) }, () => 4).concat(ones(k % 4));
    return k % 2 ? [k - 1, 1] : k <= 8 ? Array.from({ length: k / 2 }, () => 2) : [2, k - 2];
  }
  /* What is really moved in the show, step by step (QA-73): { part: which part it belongs to, n, calm, last: does it end its part }.
     A full group is calm: the ship stays, only the counter goes on. When nothing is left over, the first group is played as an example */
  const plays = m => { const list = steps(m), example = list.every(n => n > 1); return list.flatMap((n, part) => (n === 1 || example && !part ? Array.from({ length: n }, (_, i) => ({ part, n: 1, calm: false, last: i === n - 1 })) : [{ part, n, calm: true, last: true }])); };

  /* ---------- number cards: the seven strokes of a digit ----------
     A top, B upper left, C upper right, D middle, E lower left, F lower right, G bottom */
  const DIGITS = { 0: 'ABCEFG', 1: 'CF', 2: 'ACDEG', 3: 'ACDFG', 4: 'BCDF', 5: 'ABDFG', 6: 'ABDEFG', 7: 'ACF', 8: 'ABCDEFG', 9: 'ABCDFG' };
  const STROKES = { h: { B: 'C', C: 'B', E: 'F', F: 'E' }, v: { A: 'G', G: 'A', B: 'E', E: 'B', C: 'F', F: 'C' }, 180: { A: 'G', G: 'A', B: 'F', F: 'B', C: 'E', E: 'C' } };
  // a digit after a flip or half a turn, or null. A 1 that was turned stands on the left of its place and is still a 1
  function digitAfter(d, mark) {
    const now = [...DIGITS[d]].map(s => STROKES[mark][s] || s).sort().join('');
    return now === 'BE' ? 1 : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find(n => DIGITS[n] === now) ?? null;
  }
  const digitsOf = n => [...String(n)].map(Number), numberOf = list => (list.includes(null) ? null : Number(list.join('')));
  const cardAfter = (n, mark) => { const list = digitsOf(n).map(d => digitAfter(d, mark)); return numberOf(mark === 'v' ? list : list.reverse()); };
  const newCard = c => cardAfter(c.n, net(c.by)), cardAnswer = c => { const y = newCard(c); return c.ask === 'new' ? y : c.ask === 'sum' ? y + c.n : Math.abs(y - c.n); };

  /* For each kind: way (see above); lines: the lines of the move panel, fixed for the kind and never for the question; ok: are its numbers sensible;
     want: the answer as a value, for pads the shape and for sentences whether it is a true one that is asked for */
  const twoMoves = c => Array.isArray(c.by) && c.by.length === 2 && c.by.every(v => isMove(v) && straight(v));
  const twoPoints = c => isPoint(c.a) && isPoint(c.b) && !same(c.a, c.b);
  const fourPoints = c => isPoint(c.a) && isMove(c.by) && Array.isArray(c.pts) && c.pts.length === 4 && c.pts.every(isPoint) && new Set(c.pts.map(String)).size === 4;
  const twoFigures = c => Array.isArray(c.size) && c.size.length === 2 && c.size.every(n => whole(n, 1, 20)) && inside(c.a, c.size) && inside(c.b, c.size) && key(c.a) === key(c.b);
  const fourPads = c => inside(c.a, [FIELD, FIELD]) && Array.isArray(c.pads) && c.pads.length === 4 && c.pads.every(p => inside(p, [FIELD, FIELD])) && new Set(c.pads.map(key)).size === 4;
  const padsKind = (test, want) => ({ way: 'D', moves: true, ok: c => fourPads(c) && test(c.by), want });
  const four = (list, test) => Array.isArray(list) && list.length === 4 && list.every(test);
  const isWay = v => Array.isArray(v) && v.length === 2 && v.every(n => whole(n, -1, 1)) && !same(v, [0, 0]);
  const pointed = (v, m) => { const [x, y] = FIELDS[net(m)](v, 0); return [x + 0, y + 0]; };
  const cardKind = test => ({ way: 'N', moves: true, digits: 4, ok: c => whole(c.n, 100, 999) && test(c.by) && ['new', 'sum', 'diff'].includes(c.ask) && newCard(c) !== null && cardAnswer(c) > 0, want: cardAnswer });
  const whichMove = test => ({ way: 'E', moves: true, ok: c => inside(c.a, [FIELD, FIELD]) && inside(c.b, [FIELD, FIELD]) && four(c.list, test), want: c => key(c.b) });
  const arrowKind = test => ({ way: 'B', moves: true, ok: c => isWay(c.at) && test(c.by) && four(c.list, isWay), want: c => pointed(c.at, c.by) });
  // "What a flip does": what is asked, for a flip to which side, and what each choice stands for
  const FACTS = { swap: c => SIDES[c.way], like: c => back({ way: c.way }).way, twice: () => 'same', never: () => 'size' }, MARKS = ['h', 'v', 'size', 'sides', 'same', 'big', 'facing', 'left', 'right', 'up', 'down', 'slide'];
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
    words: { way: 'B', ok: c => typeof c.want === 'boolean' && Array.isArray(c.list) && c.list.length === 4 && c.list.every(v => Array.isArray(v) && v.length === 2 && typeof v[0] === 'boolean' && ['size', 'sides', 'facing', 'place', 'shape', 'back', 'tell'].includes(v[1])), want: c => c.want },
    flip: padsKind(m => isFlip(m) && m.k === 1, c => after(c.a, c.by)),
    flips: padsKind(m => isFlip(m) && m.k > 1, c => after(c.a, c.by)),
    unflip: padsKind(m => isFlip(m) && m.k === 1, c => after(c.a, back(c.by))),
    turn: padsKind(m => isTurn(m) && m.k === 1, c => after(c.a, c.by)),
    turns: padsKind(m => isTurn(m) && m.k > 1, c => after(c.a, c.by)),
    unturn: padsKind(m => isTurn(m) && m.k === 1, c => after(c.a, back(c.by))),
    digits: { way: 'D', moves: true, ok: c => four(c.list, d => whole(d, 0, 9)) && new Set(c.list).size === 4 && isFlip(c.by) && c.by.k === 1, want: c => c.list.find(d => digitAfter(d, net(c.by)) === d && d !== 1) },
    cardflip: cardKind(m => isFlip(m) && m.k === 1 && SIDES[m.way] === 'v'),
    cardturn: cardKind(m => isTurn(m) && m.deg === 180 && m.k === 1),
    flipped: whichMove(isFlip),
    turned: whichMove(isTurn),
    arrowflip: arrowKind(m => isFlip(m) && m.k === 1),
    arrowturn: arrowKind(m => isTurn(m) && m.k === 1),
    facts: { way: 'B', moves: true, ok: c => Object.prototype.hasOwnProperty.call(FACTS, c.ask) && ['left', 'right', 'up', 'down'].includes(c.way) && four(c.list, v => MARKS.includes(v)), want: c => FACTS[c.ask](c) },
    match: { way: 'B', moves: true, ok: c => isTurn(c.by) && c.by.k === 1 && four(c.list, m => isTurn(m) && m.k === 1), want: c => net(c.by) },
    clock: { way: 'N', moves: true, digits: 2, ok: c => whole(c.from, 1, 12) && isTurn(c.by) && c.by.k === 1, want: c => (((c.from + quarters(c.by) * 3) % 12) + 12) % 12 || 12 }
  };
  /* ---------- patterns ---------- */
  const isLink = m => (isGroup(m) && m.way === 'slide' ? m.k === 1 && m.deg === undefined : isAct(m) && m.k === 1);
  const period = m => { const z = net(m); return z === 'same' ? 1 : z === '90' || z === '270' || z === 90 || z === 270 ? 4 : 2; }; // after how many lights the first figure comes back
  // the row goes on by this move everywhere, the gap left out
  const follows = (row, m) => row.every((cells, i) => !i || !cells || !row[i - 1] || after(row[i - 1], m) === key(cells));
  const isRow = (row, n) => Array.isArray(row) && row.length === n && row.every(cells => cells === null || inside(cells, [FIELD, FIELD]));
  const fullRow = (c, n) => isRow(c.row, n) && !c.row.includes(null);
  const gapKind = lights => ({ way: 'D', row: true, ok: c => isRow(c.row, lights) && c.row.filter(v => v === null).length === 1 && c.row[0] !== null && isLink(c.by) && c.by.way !== 'slide' && follows(c.row, c.by) && fourPads({ ...c, a: c.row[0] }), want: c => after(c.row[c.row.indexOf(null) - 1], c.by) });
  const likeKind = { way: 'B', row: true, ok: c => fullRow(c, 4) && isLink(c.by) && follows(c.row, c.by) && whole(c.n, 5, 99) && four(c.list, v => whole(v, 1, 4)) && new Set(c.list).size === 4, want: c => (c.n - 1) % period(c.by) + 1 };
  // the sentences on patterns: [is it true, what it is about (for the tips), the move of the small example, does the example show where the first figure comes back]
  const Q90 = { way: 'cw', deg: 90, k: 1 }, Q180 = { way: 'cw', deg: 180, k: 1 }, FLIP = { way: 'right', k: 1 }, SLIDE = { way: 'slide', k: 1 };
  const SAYS = {
    sides: [false, 'sides', FLIP], smaller: [false, 'size', FLIP], size: [true, 'size', Q90], slideface: [true, 'facing', SLIDE], slidetwo: [false, 'facing', SLIDE], turnface: [false, 'facing', Q90],
    three: [false, 'back', Q90, true], four: [true, 'back', Q90, true], half: [true, 'back', Q180, true], flips: [true, 'back', FLIP, true], tell: [true, 'rule', FLIP], norule: [false, 'rule', FLIP]
  };
  Object.assign(KINDS, {
    made: { way: 'E', row: true, ok: c => fullRow(c, 5) && four(c.list, isLink), want: c => relation(c.row[0], c.row[1]) },
    next: gapKind(5), gap: gapKind(6), near: likeKind, far: likeKind,
    tally: { way: 'N', row: true, ok: c => fullRow(c, 5) && isLink(c.by) && follows(c.row, c.by) && whole(c.n, 6, 60), want: c => Math.ceil(c.n / period(c.by)) },
    says: { way: 'B', row: true, ok: c => typeof c.want === 'boolean' && four(c.list, v => Object.prototype.hasOwnProperty.call(SAYS, v)), want: c => c.want }
  });
  const known = c => (isGroup(c) && Object.prototype.hasOwnProperty.call(KINDS, c.kind) ? KINDS[c.kind] : null);
  const ring = text => RINGS.indexOf(String(text).trim());

  const D = RR.dock = {
    GRID, FIELD, MOST, RINGS, KINDS: Object.keys(KINDS), SAYS, period, legs, numbers, add, sub, times, same, size, far, straight, shape, corner, gaps, act, net, steps, back, relation, inField, digitAfter, DIGITS, newCard, FIELDS, plays,
    way: c => KINDS[c.kind].way,
    typed: c => D.way(c) === 'N' && c.kind !== 'clock', // the owner's file names a number to write
    picked: c => ['D', 'B', 'E'].includes(D.way(c)), // she picks one of the owner's four choices
    moves: c => !!KINDS[c.kind].moves, // flips and turns: drawn by dock-moves.js
    row: c => !!KINDS[c.kind].row, // patterns: drawn by dock-pattern.js
    digits: c => KINDS[c.kind].digits || 3, // how many she can write
    /* Does it count as evidence of the goal? Not the sentences: the same twelve come back. And not "Which flip was it?": two of its four are never right, nor "Finding the next shape": it is always the first one (learning-unit4.md, section 3) */
    proof: c => D.way(c) !== 'B' && !['flipped', 'next'].includes(c.kind),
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
        case 'D': return c.kind === 'digits' ? c.list[value] === y : key(c.pads[ring(q.choices.ko[value])]) === y;
        case 'E': return c.kind === 'made' ? follows(c.row, c.list[value]) : after(c.a, c.list[value]) === y;
        case 'B': return c.kind === 'says' ? SAYS[c.list[value]][0] === y : D.row(c) ? (c.list[value] - 1) % period(c.by) + 1 === y : c.kind === 'words' ? c.list[value][0] === y : c.kind === 'match' ? net(c.list[value]) === y : c.kind === 'facts' ? c.list[value] === y : same(c.list[value], y);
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
        case 'N': return c.kind === 'clock' ? whole(v, 1, 12) : whole(v, 0, 10 ** D.digits(c) - 1); // 0 can no longer be sent, but flights kept before that hold it (QA-60)
        default: return whole(v, 0, 3);
      }
    },
    /* What is wrong with a question for the dock, or null. The answer is worked out from the numbers and must be the marked choice, and only that one */
    problem(q) {
      const c = q.dock, kind = known(c);
      if (!kind || !['step', 'cm', 'none'].includes(c.unit) || (c.figure !== undefined && c.figure !== true)) return 'shape';
      if (!kind.ok(c)) return 'numbers';
      if ((kind.way === 'P' || kind.way === 'D' && c.kind !== 'digits') && ['ko', 'en'].some(lang => q.choices[lang].map(ring).sort().join() !== '0,1,2,3')) return 'choices';
      for (const lang of ['ko', 'en']) for (let i = 0; i < 4; i++) {
        const v = D.value(q, i, lang);
        if (v === null || D.right(q, v) !== (i === q.answer)) return 'answer';
        if (c.kind === 'digits' && Number(q.choices[lang][i]) !== c.list[i]) return 'choices';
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
  const V11 = ['V11', (h, y, c) => same(h, c.by)], V13 = ['V13', reversed], V14 = ['V14', swapped], V19 = ['V19', (h, y) => far(h) > 0 && [0, 1].some(i => !h[i] && y[i])], V16 = ['V16', nearBy], V17 = ['V17', nearBy];
  const V15 = ['V15', (h, y) => straight(h) && straight(y) && far(h) === far(y) && (h[0] === 0) !== (y[0] === 0)];
  // her number counts only the empty spaces, in the direction that is not right yet
  const V7 = ['V7', (h, y, c) => { const free = gaps(c.a, c.b); return [0, 1].some(i => Math.abs(h[i]) !== Math.abs(y[i]) && free[i].has(Math.abs(h[i]))); }];
  const TIPS = {
    land: [V13, V14, V19, V16],
    start: [V11, ['V12', (h, y) => reversed(h, y) && (h[0] === y[0] || h[1] === y[1])], V13, V14, V19, V16],
    tell: [V13, V14, V19, V16],
    rest: [['V1', (h, y, c) => same(h, sub(c.b, c.a))], V13, V15, V16],
    back: [V11, V13, V15, V17],
    more: [['V6', (h, y, c) => far(h) === apart(c)], V13, V15, V17],
    many: [['V2', (h, y, c) => [0, 1].some(i => { const list = c.by.filter(v => v[i]).map(far); return list.length > 1 && Math.abs(h[i]) === list.reduce((p, n) => p + n); })], V13, V19, V17],
    times: [['V3', (h, y, c) => same(h, [y[0], c.by[1]]) || same(h, [c.by[0], y[1]])], ['V4', (h, y, c) => same(h, times(c.by, c.k - 1)) || same(h, times(c.by, c.k + 1))], ['V5', (h, y, c) => same(h, c.by)], V13, V19, V17],
    slid: [V7, V13, V15, V16],
    both: [V7, V13, V14, V19, V16],
    twice: [['V8', (h, y, c) => [joined(c), apart(c)].includes(far(h)) && far(h) !== far(y)], V13, V17],
    round: [['V9', (h, y, c) => far(h) === joined(c) * c.k], ['V10', (h, y, c) => far(h) === apart(c) && far(h) !== far(y)], V13, V17],
    lines: [['N1', (h, y, c) => size(sub(c.b, c.a)).includes(h)], ['N2', (h, y) => Math.abs(h - y) === 1]],
    corner: [['N4', (h, y, c) => h === c.gap], ['N5', (h, y, c) => h === c.w]]
  };
  /* B1: in a question about the figure before the move, the pad that looks like the figure "Now". F1 and T1 would say there that she is right (QA-72).
     Pictures, moves, arrows and turns: h is what she picked, as the move that really makes it (see relation), y the same for the right one */
  const isSpin = v => ['90', '180', '270'].includes(String(v)), opposite = (h, y) => isSpin(h) && isSpin(y) && Number(h) + Number(y) === 360;
  const T1 = ['T1', h => h === 'same'], T2 = ['T2', h => h === 'h' || h === 'v'], F3 = ['F3', isSpin];
  const B1 = ['B1', h => h === 'same'], flipTips = [['F1', h => h === 'same'], ['F2', h => h === 'h' || h === 'v'], F3], T3 = ['T3', opposite];
  const other = c => (c.ask === 'sum' ? Math.abs(newCard(c) - c.n) : newCard(c) + c.n), mirror = n => Number(digitsOf(n).reverse().join('')), sums = c => c.ask !== 'new';
  // is anything carried or borrowed on the way to the answer?
  const carries = c => { const y = newCard(c), [a, b] = [Math.max(c.n, y), Math.min(c.n, y)].map(n => digitsOf(n).reverse()); return b.some((d, i) => (c.ask === 'sum' ? a[i] + d > 9 : a[i] < d)); };
  const cardTips = [['C1', (h, y, c) => sums(c) && h === newCard(c)], ['C2', (h, y, c) => sums(c) && h === other(c)], ['C3', (h, y, c) => sums(c) && Math.abs(h - y) === 10 && carries(c)], ['C9', (h, y, c) => sums(c) && Math.abs(h - y) === 10], ['C4', (h, y, c) => !sums(c) && h === c.n]];
  Object.assign(TIPS, {
    flip: flipTips, unflip: [B1, ...flipTips.slice(1)],
    flips: [F3, ['F4', (h, y, c) => (h === 'same' ? c.by.k % 2 === 1 : c.by.k % 2 === 0 && h === SIDES[c.by.way])], ['F5', () => true]],
    turn: [T1, T2, T3], turns: [T1, T2, T3, ['T5', isSpin]], unturn: [B1, T2, ['T4', (h, y, c) => String(h) === String(net(c.by))]],
    cardflip: [...cardTips, ['C5', (h, y, c) => !sums(c) && [mirror(c.n), mirror(newCard(c))].includes(h)]],
    cardturn: [...cardTips, ['C6', (h, y, c) => !sums(c) && h === mirror(newCard(c))], ['C7', (h, y, c) => !sums(c) && h === mirror(c.n)]],
    flipped: [['F10', (h, y, c, m) => m.k % 2 === 0]],
    turned: [T3, ['T7', (h, y, c, m) => m.deg === 360]],
    arrowflip: [['F7', (h, y, c) => same(h, c.at)]],
    arrowturn: [['T8', (h, y, c) => same(h, c.at)], ['T9', (h, y, c) => same(h, pointed(c.at, back(c.by)))]],
    match: [['T11', (h, y, c, m) => m.deg === c.by.deg]],
    clock: [['K1', (h, y, c) => h === c.from], ['K2', (h, y, c) => h === KINDS.clock.want({ ...c, by: back(c.by) })]]
  });
  // what fits nothing above, and the hint button. FIRST: a hint before any try must not speak of a figure she has not picked yet
  const REST = { lines: 'N3', corner: 'N6', pads: 'S1', turn: 'T6', turns: 'T6', unturn: 'T6', digits: 'F6', cardflip: 'C8', cardturn: 'C8', flipped: 'F11', turned: 'T6', arrowflip: 'F8', arrowturn: 'T10', facts: 'F9', match: 'T12', clock: 'K3' };
  const FIRST = { flip: 'F9', unflip: 'F9', flips: 'F4' };
  // her pick as the move that makes it, or as the direction or number that it is
  const picture = (q, i) => { const c = q.dock; return c.pads ? relation(c.a, c.pads[ring(q.choices.ko[i])]) : D.way(c) === 'E' ? net(c.list[i]) : c.kind === 'digits' ? c.list[i] : c.kind === 'match' ? net(c.list[i]) : c.list[i]; };
  function patternTip(q, given) {
    const c = q.dock, none = given === null;
    switch (c.kind) {
      case 'made': {
        const h = none ? null : c.list[given], y = c.list[q.answer];
        return none ? 'P4' : h.way === 'slide' ? 'P1' : opposite(net(h), net(y)) ? 'P2' : isFlip(h) && isTurn(y) || isTurn(h) && isFlip(y) ? 'P3' : 'P4';
      }
      case 'next': case 'gap': {
        const at = c.row.indexOf(null), h = none ? '' : key(c.pads[ring(q.choices.ko[given])]);
        return h === key(c.row[at - 1]) ? 'P5' : c.row[at + 1] && h === key(c.row[at + 1]) ? 'P6' : 'P7';
      }
      case 'tally': { const rest = c.n % period(c.by); return !none && rest && given === (c.n - rest) / period(c.by) ? 'R1' : !none && given === c.n - D.answer(c) ? 'R2' : 'R3'; }
      case 'says': return none ? 'S6' : !c.want ? 'S2' : ['size', 'sides'].includes(SAYS[c.list[given]][1]) ? 'S3' : 'S6';
      default: return !none && c.n % period(c.by) === 0 && c.list[given] === 1 ? 'P8' : 'P9';
    }
  }
  // given: the value she sent. Nothing given: the tip of the hint button, before any try
  D.tip = (q, given = null) => {
    const c = q.dock, none = given === null;
    if (c.kind === 'words') {
      if (none) return 'dockS6';
      if (!c.want) return 'dockS2';
      return 'dock' + ({ size: 'S3', sides: 'S3', facing: 'S4', place: 'S5' }[c.list[given][1]] || 'S6');
    }
    if (KINDS[c.kind].row) return 'dock' + patternTip(q, given);
    if (KINDS[c.kind].moves) {
      if (none) return 'dock' + (FIRST[c.kind] || REST[c.kind]);
      const typed = D.way(c) === 'N', h = typed ? given : picture(q, given), y = typed ? D.answer(c) : picture(q, q.answer), row = (TIPS[c.kind] || []).find(([, test]) => test(h, y, c, c.list && c.list[given]));
      return 'dock' + (row ? row[0] : REST[c.kind]);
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
  D.before = c => c.kind === 'unflip' || c.kind === 'unturn'; // the figure of the question is the one after the move
  /* The picture in words: what is drawn and where, never how two points or figures lie to each other (learning-unit4.md, section 5; D5).
     The points ① to ④ are in it only at the end, when they are in the picture too. null: there is no picture to describe */
  const STROKE_NAMES = { ko: { A: '위', B: '왼쪽 위', C: '오른쪽 위', D: '가운데', E: '왼쪽 아래', F: '오른쪽 아래', G: '아래' }, en: { A: 'top', B: 'upper left', C: 'upper right', D: 'middle', E: 'lower left', F: 'lower right', G: 'bottom' } };
  D.strokes = d => ({ ko: [...DIGITS[d]].map(s => STROKE_NAMES.ko[s]).join(', '), en: [...DIGITS[d]].map(s => STROKE_NAMES.en[s]).join(', ') });
  const cardWords = (ko, en, n) => { const list = digitsOf(n).map(d => [d, D.strokes(d)]); return [`${ko} ${n}. ${list.map(([d, s]) => `${d}: ${s.ko}.`).join(' ')}`, `${en} ${n}. ${list.map(([d, s]) => `${d}: ${s.en}.`).join(' ')}`]; };
  /* The name of a move in our own words, short: "오른쪽으로 7번 뒤집기", "turn 90° clockwise, 9 times" */
  D.actWords = (m, lang, times = true) => {
    if (m.way === 'slide') return lang === 'ko' ? '밀기' : 'slide';
    const k = times && m.k > 1 ? m.k : 0;
    if (m.way in SPIN) return lang === 'ko' ? `시계 ${m.way === 'cw' ? '' : '반대 '}방향으로 ${m.deg}°${m.k > 1 ? '씩' : ''}${k ? ` ${k}번` : ''} 돌리기` : `turn ${m.deg}° ${m.way === 'cw' ? 'clockwise' : 'counterclockwise'}${k ? `, ${k} times` : ''}`;
    return lang === 'ko' ? `${{ ...NAMES.ko, h: '왼쪽이나 오른쪽', v: '위쪽이나 아래쪽' }[m.way]}으로${k ? ` ${k}번` : ''} 뒤집기` : `flip ${{ left: 'to the left', right: 'to the right', up: 'up', down: 'down', h: 'left or right', v: 'up or down' }[m.way]}${k ? `, ${k} times` : ''}`;
  };
  // the move made by one of the pads: "Flip ④ to the right", "④번 도형을 오른쪽으로 뒤집어도"
  D.actOn = (m, pad, lang) => { const way = D.actWords(m, lang, false); return lang === 'ko' ? `${pad}번 도형을 ${way.replace(/뒤집기$/, '뒤집어도').replace(/돌리기$/, '돌려도')}` : way.replace(/^(\w)(\w+)/, (_, a, b) => `${a.toUpperCase()}${b} ${pad}`); };
  // still shorter, for the line above the picture: "시계 방향 90°", "90° clockwise"
  D.turnWords = (m, lang, deg = true) => (lang === 'ko' ? `시계 ${m.way === 'cw' ? '' : '반대 '}방향${deg ? ` ${m.deg}°` : ''}` : `${deg ? `${m.deg}° ` : ''}${m.way === 'cw' ? 'clockwise' : 'counterclockwise'}`);
  // "7 = 6 + 1", only when there are full groups
  D.groups = (m, lang) => { const list = D.terms(m).map(z => z.n), n = v => (lang === 'ko' ? v + '번' : String(v)), all = list.reduce((a, b) => a + b, 0); return list.length > 1 ? `${n(all)} = ${list.map(n).join(' + ')}` : null; };
  // the groups, single moves at the end counted together, and which steps of the show belong to each: 7 turns = 4 + 3
  D.terms = m => { const list = steps(m), big = list.filter(n => n > 1).map((n, i) => ({ n, steps: [i] })), ones = list.length - big.length; return ones ? [...big, { n: ones, steps: list.map((n, i) => i).slice(big.length) }] : big; };
  // the figure in its field, at the start and after each step of the show
  D.stills = (cells, m) => { let now = cells; return [cells, ...steps(m).map(n => { now = inField(now, net(m.way in SPIN ? { way: m.way, deg: 90, k: n } : { way: m.way, k: n })); return now; })]; };
  // given: what she missed with. The rows of Lesson 5 show it, so it is in their words too
  D.words = (c, done = false, given = null) => {
    if (D.row(c)) return rowWords(c, done, given);
    const out = { ko: [], en: [] }, say = (ko, en) => { out.ko.push(ko); out.en.push(en); }, point = (ko, en, p) => { const s = D.spot(p); say(`${ko}: ${s.ko}.`, `${en}: ${s.en}.`); };
    const figure = (ko, en, cells) => { const r = D.rows(cells); say(`${ko}: ${r.ko}`, `${en}: ${r.en}`); };
    if (c.kind === 'digits') c.list.forEach((d, i) => { const r = D.strokes(d); say(`숫자 ${d}: ${r.ko}.`, `Digit ${d}: ${r.en}.`); });
    else if (c.ask && c.n) { say(...cardWords('수 카드', 'Number card', c.n)); if (done) say(...cardWords('움직인 다음', 'After the move', newCard(c))); }
    else if (c.kind === 'clock') say(`시계 그림. 바늘이 ${done ? D.answer(c) : c.from}에 있어요.`, `Clock. The hand is at ${done ? D.answer(c) : c.from}.`);
    else if (D.way(c) === 'E') { figure('가 도형', 'Figure A', c.a); figure('나 도형', 'Figure B', c.b); }
    else if (D.moves(c) && c.pads) { figure(...(D.before(c) ? ['지금 도형', 'Now'] : ['처음 도형', 'Start']), c.a); c.pads.forEach((p, i) => figure(RINGS[i], RINGS[i], p)); }
    else if (D.moves(c)) return null;
    else if (c.kind === 'pads') {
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
  function rowWords(c, done, given) {
    if (c.kind === 'says') return null;
    const out = { ko: [], en: [] }, say = (ko, en) => { out.ko.push(ko); out.en.push(en); }, shape0 = (ko, en, cells) => { const r = D.rows(cells); say(`${ko}: ${r.ko}`, `${en}: ${r.en}`); };
    const f = done ? D.pattern(c) : given === null ? null : D.pattern(c, given), row = f && f.fill ? c.row.map(cells => cells || f.fill) : f && f.more ? [...c.row, f.more] : c.row;
    const all = done && c.kind === 'tally' ? c.n : row.length; // at the end of a count the whole row lies there (QA-81)
    say(`한 줄에 모양 ${all}개.${all > row.length ? ' 처음 다섯 개는 이래요.' : ''}`, `A row of ${all} shapes.${all > row.length ? ' The first five:' : ''}`);
    row.forEach((cells, i) => (cells ? shape0(`${i + 1}번째`, `Shape ${i + 1}`, cells) : say(`${i + 1}번째: 물음표.`, `Shape ${i + 1}: question mark.`)));
    if (c.pads) c.pads.forEach((p, i) => shape0(RINGS[i], RINGS[i], p));
    if (f && f.own) shape0('내가 움직인 모양', 'After your move', f.own);
    if (f && f.rings && c.kind === 'tally') { const list = f.rings.map(i => i + 1).join(', '); say(`고리를 두른 자리: ${list}.`, `With a ring: ${list}.`); }
    if (done && f.as) shape0(`${c.n}번째`, `Shape ${c.n}`, c.row[f.as - 1]);
    return { ko: out.ko.join(' '), en: out.en.join(' ') };
  }
  /* What the row of lights shows after an answer (view 'row'). given: her miss, null: the right answer. Numbers in rings begin at 0.
     made    by, own: what her move makes of light 1             next, gap    fill: the figure in the gap, at: its place, pad: where it comes from, by: only at the end
     near, far   more: light 5 after a miss. At the end per, full: groups that are quite full, last: how many lights the last group has, as: the light that n is like
     tally   rings: the lights like the first; at the end of all n       says    row, by, rings: a small example, only at the end */
  D.pattern = (c, given = null, pad = null) => {
    const hit = given === null, base = { hit, view: 'row', kind: c.kind }, next = (cells, m) => shape(inField(cells, net(m))), every = (n, per) => Array.from({ length: n }, (_, i) => i).filter(i => i % per === 0);
    switch (c.kind) {
      case 'made': { const by = hit ? c.list.find(m => follows(c.row, m)) : c.list[given]; return { ...base, by, ...(hit ? {} : { own: next(c.row[0], by) }) }; }
      case 'next': case 'gap': { const at = c.row.indexOf(null), y = D.answer(c), k = hit ? c.pads.findIndex(p => key(p) === y) : pad ?? given; return { ...base, at, pad: k, fill: c.pads[k], ...(hit ? { by: c.by } : {}) }; }
      case 'near': case 'far': { const per = period(c.by), last = c.n % 4 || 4; return hit ? { ...base, by: c.by, per, full: (c.n - last) / 4, last, as: D.answer(c) } : { ...base, by: c.by, more: next(c.row[3], c.by) }; }
      case 'tally': return { ...base, by: c.by, rings: every(hit ? c.n : 5, period(c.by)) };
      default: { if (!hit) return null; const [, , by, back0] = SAYS[c.list.find(v => SAYS[v][0] === c.want)]; return { ...base, by, rings: back0 ? every(5, period(by)) : [] }; }
    }
  };
  /* Signs as words, before the rest of the game's spoken form. ㉠ is a point here, not an angle */
  D.speak = (text, lang) => {
    let s = String(text).replace(/[“”]/g, '').replace(/ - (?=\d)/g, lang === 'ko' ? ' 빼기 ' : ' minus ').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/(\d) … (?=\d)/g, lang === 'ko' ? '$1, 나머지 ' : '$1 remainder ');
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
     turns  { view: 'moves', list: [{ by, cells }] } flips and turns, see dock-moves.js: by is the move, cells the figure that makes it. For a clock after a miss only { way }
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
    if (D.row(q.dock)) return D.pattern(q.dock, given, given !== null && q.dock.pads ? ring(q.choices.ko[given]) : null);
    const c = q.dock, hit = given === null, y = D.answer(c), base = { hit, unit: c.unit, view: 'grid', from: [0, 0], cells: null, before: null };
    if (D.moves(c)) { // a wrong pad, number or direction: her tip only. A wrong move is played, because it is hers
      if (!hit) return D.way(c) === 'E' ? { hit, view: 'moves', list: [{ by: c.list[given], cells: c.a }] } : c.kind === 'clock' ? { hit, view: 'moves', list: [{ by: { way: c.by.way }, cells: null }] } : null;
      const pad = c.pads && c.pads[ring(q.choices.ko[q.answer])], one = (by, cells = null) => ({ by, cells });
      return { hit, view: 'moves', list: D.before(c) ? [one(c.by, pad)] : c.pads ? [one(c.by, c.a)] : D.way(c) === 'E' ? [one(c.list[q.answer], c.a)] : c.kind === 'match' ? [one(c.by), one(c.list[q.answer])]
        : c.kind === 'facts' ? (c.ask === 'like' ? [one({ way: c.way, k: 1 }), one({ way: y, k: 1 })] : [one({ way: c.way, k: c.ask === 'twice' ? 2 : 1 })]) : [one(c.by)] };
    }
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
    if (D.row(c)) return { made: [['dockOwnLink', { move: D.way(c) === 'E' ? q.choices[lang][given] : '' }]], next: [['dockGapMiss', { pad: q.choices.ko[given]?.trim() }]], gap: [['dockGapMiss', { pad: q.choices.ko[given]?.trim() }]], near: [['dockFifth', {}]], far: [['dockFifth', {}]], tally: [['dockRinged', {}]] }[c.kind] || [];
    if (D.way(c) === 'P') return [c.kind === 'land' ? ['dockOwnPoint', { move: D.phrase(sub(given, c.a), c.unit, lang) }] : ['dockOwnStart', { move: D.phrase(sub(c.a, given), c.unit, lang) }]];
    if (D.way(c) === 'M') return [['dockOwnMove', { move: D.phrase(given, c.unit, lang) }], ...out];
    if (D.way(c) === 'E') return [['dockOwnAct', { move: q.choices[lang][given] }]];
    if (c.kind === 'digits') return [['dockDigitMiss', { digit: c.list[given] }]];
    if (D.way(c) === 'D' && D.before(c)) return [['dockPadMissBack', { move: D.actOn(c.by, q.choices.ko[given].trim(), lang) }]];
    if (D.way(c) === 'D') return [['dockPadMiss', { pad: q.choices.ko[given].trim() }]];
    return [];
  };
})(typeof window !== 'undefined' ? window : globalThis);
