// node --test tests/developer/logic.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { loadGame, content } from './lib.mjs';
const RR = loadGame(), F = RR.types['fuel-sum'], L = RR.types['line-path'], C = content(), eq = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b);
const errs = change => { const c = content(); change(c); return [...RR.validateContent(c)]; }, z = (c, id) => c.puzzles.find(p => p.id === id);
const has = (list, re) => assert.ok(list.some(m => re.test(m)), `expected ${re} in:\n${list.join('\n')}`);

test('sample content passes the validator', () => eq(RR.validateContent(C), []));
test('fallback strings match content.json', () => { for (const k in RR.FALLBACK) assert.equal(RR.FALLBACK[k], C.ui[k], k); assert.deepEqual([...RR.UI_KEYS], Object.keys(C.ui)); });
test('no message leaves a placeholder unfilled', () => {
  const all = [e => { e.schemaVersion = 1; }, e => { z(e, 'p1-a-06').params.distance = 13.5; }, e => { z(e, 'p2-a-08').params.gate = [6, 1]; }, e => { z(e, 'p2-a-08').params.moon = [11, 1]; }, e => { e.puzzles.pop(); }, e => { z(e, 'p1-a-04').params.cells = [9, 3, 2, 5]; }].flatMap(errs);
  assert.ok(all.length >= 6); all.forEach(m => assert.doesNotMatch(m, /\{\w+\}|undefined|NaN/));
});
test('validator: each rule rejects a bad file in plain words', () => {
  has(errs(c => { c.schemaVersion = 1; }), /schemaVersion 2/);
  has(errs(c => { c.puzzles[1].id = 'p1-a-01'; }), /more than once/);
  has(errs(c => { c.planets[0].band = 'x'; }), /band x/);
  has(errs(c => { c.planets[0].puzzleType = 'x'; }), /puzzle type x/);
  has(errs(c => { delete c.ui.launch; }), /ui\.launch/);
  has(errs(c => { c.puzzles.splice(3, 1); }), /found 1 puzzles, but it needs 2/);
  has(errs(c => { c.puzzles = c.puzzles.filter(p => p.planet !== 'p1' || p.set === 'a'); }), /at least two full sets/);
  has(errs(c => { c.puzzles[0].step = 9; }), /no step 9/);
  has(errs(c => { z(c, 'p1-a-06').params = { distance: 14, cells: [8, 8, 3, 7, 2] }; }), /p1-a-06: no group of cells makes 14/);
  has(errs(c => { z(c, 'p1-a-02').params = { distance: 9, cells: [1, 2, 3, 3] }; }), /must make more than 9/);
  has(errs(c => { z(c, 'p1-a-02').params.distance = 6; }), /already 6/);
  has(errs(c => { z(c, 'p1-a-06').params.cells = [9, 9, 9, 5, 4]; }), /track ends at 30/);
  has(errs(c => { z(c, 'p1-a-03').params.cells = [1, 9, 2, 2, 3]; }), /at least 2 ways/);
  has(errs(c => { z(c, 'p1-a-06').params = { distance: 20, cells: [5, 5, 5, 5, 2] }; }), /uses 4 cells/);
  has(errs(c => { z(c, 'p1-a-04').params.cells = [9, 3, 2, 4]; }), /exactly one cell of 10/);
  has(errs(c => { z(c, 'p2-a-03').params.moon = [3, -12]; }), /off the grid/);
  has(errs(c => { z(c, 'p2-a-03').params.moon = [3, 9]; }), /does not use that slope/);
  has(errs(c => { z(c, 'p2-a-07').params = { gate: [1, 4], moon: [4, 10] }; }), /p2-a-07: m and b are both 2/);
  has(errs(c => { z(c, 'p2-a-08').params = { gate: [1, 2], moon: [4, 8] }; }), /b cannot be 0/);
  has(errs(c => { z(c, 'p2-a-08').params = { gate: [5, 1], moon: [6, 4] }; }), /to the left of the moon|must be from/);
  has(errs(c => { z(c, 'p2-a-09').params = { gate: [2, -2], moon: [8, 1] }; }), /at least one negative slope/);
});
test('validator survives nonsense and finds the line of a JSON mistake', () => {
  for (const v of [null, 3, {}, [], { schemaVersion: 2 }, { schemaVersion: 2, planets: [null], puzzles: [null, 4] }]) assert.ok(RR.validateContent(v).length);
  assert.ok(errs(c => { c.puzzles[0].params = null; c.puzzles[40].params = { gate: 'x', moon: null }; }).length);
  assert.match(RR.parseContent('{\n "a": 1,\n "b": 2\n "c": 3\n}').errors[0], /line 4/); assert.match(RR.parseContent('{"a":[1,2,}').errors[0], /line 1/);
});

test('getAnswer is correct for all 70 puzzles, using only allowed controls', () => {
  assert.equal(C.puzzles.length, 70);
  for (const p of C.puzzles) {
    const T = p.planet === 'p1' ? F : L, a = T.getAnswer(p.params), r = T.evaluate(p.params, a); assert.ok(r.correct, p.id); assert.equal(r.tag, null);
    if (T === L) { assert.ok(Number.isInteger(a.rise) && Math.abs(a.rise) <= 9 && a.run >= 1 && a.run <= 9 && Number.isInteger(a.b) && Math.abs(a.b) <= 9, p.id); if (p.params.b != null) assert.equal(a.b, p.params.b); }
  }
});
test('fuel: every group of every puzzle is judged by its true total', () => {
  for (const p of C.puzzles.filter(q => q.planet === 'p1')) for (let m = 1; m < 1 << p.params.cells.length; m++) {
    const cells = p.params.cells.map((v, i) => i).filter(i => m >> i & 1), sum = cells.reduce((s, i) => s + p.params.cells[i], 0), r = F.evaluate(p.params, { cells });
    assert.equal(r.correct, sum === p.params.distance); assert.equal(r.gaps[0].value, Math.abs(sum - p.params.distance)); assert.equal(r.total, sum);
  }
});
test('fuel tags', () => {
  const p = { distance: 14, cells: [8, 4, 3, 9, 5] }, tag = cells => F.evaluate(p, { cells }).tag;
  assert.equal(tag([3]), 'biggest_only'); assert.equal(tag([0, 1, 2, 3, 4]), 'all_cells'); assert.equal(tag([0, 4]), 'off_by_one'); assert.equal(tag([0, 1, 2]), 'off_by_one'); assert.equal(tag([1, 2]), 'other');
  assert.equal(F.evaluate({ distance: 4, cells: [3, 1, 3] }, { cells: [0] }).tag, 'other', 'two tags match, so other');
  eq(F.evaluate(p, { cells: [3, 1] }).gaps[0], { target: 'moon', value: 1, direction: 'short', label: '1 short' });
});
test('D-01: every gate puzzle allows exactly one line, and needs both points', () => {
  for (const p of C.puzzles.filter(q => q.params.gate)) {
    const lines = new Set(), g = p.params.gate, m = p.params.moon; assert.notEqual(g[0], m[0]);
    let gateOnly = 0;
    for (let rise = -9; rise <= 9; rise++) for (let run = 1; run <= 9; run++) for (let b = -9; b <= 9; b++) {
      const r = L.evaluate(p.params, { rise, run, b }); if (r.correct) lines.add(RR.equation(rise, run, b)); else if (r.gaps[0].n === 0) gateOnly++;
      assert.equal(r.correct, rise * g[0] + b * run === g[1] * run && rise * m[0] + b * run === m[1] * run);
    }
    assert.equal(lines.size, 1, p.id); assert.ok(gateOnly > 0, 'the gate alone must not be enough');
  }
});
test('line tags, including the one_point_only decision', () => {
  const g2 = { b: 4, moon: [6, 1] }, g3 = { gate: [2, 1], moon: [5, 7] }, t = (p, rise, run, b) => L.evaluate(p, { rise, run, b }).tag;
  assert.equal(t(g2, 1, 2, 4), 'sign_error'); assert.equal(t(g2, -2, 1, 4), 'rise_run_swap'); assert.equal(t(g2, 1, 6, 4), 'ignored_b'); assert.equal(t(g2, 5, 1, 4), 'other');
  assert.equal(t(g3, -3, 1, 2), 'm_b_swap'); assert.equal(t(g3, 1, 1, -1), 'one_point_only'); assert.equal(t(g3, 0, 1, 7), 'one_point_only'); assert.equal(t(g3, -2, 1, -3), 'sign_error');
  const step4 = { gate: [0, -8], moon: [4, 4] }; // the gate is always reached here with the right b
  assert.equal(t(step4, -3, 1, -8), 'sign_error'); assert.equal(t(step4, 1, 3, -8), 'rise_run_swap'); assert.equal(t(step4, 2, 1, -8), 'one_point_only');
  assert.ok(L.evaluate(g3, { rise: 4, run: 2, b: -3 }).correct, 'equal slopes both hit');
});
test('gaps, equations and spoken maths', () => {
  const r = L.evaluate({ b: 4, moon: [7, 4] }, { rise: 1, run: 3, b: 4 }); assert.equal(r.gaps[0].label, '2 1/3 above'); assert.equal(RR.spoken(r.gaps[0].text), 'Your path is 2 and 1 third above the moon.');
  assert.equal(RR.equation(-4, 6, 4), 'y = \u22122/3x + 4'); assert.equal(RR.spoken('y = \u22122/3x + 4'), 'y equals negative 2 thirds x plus 4'); assert.equal(RR.equation(3, 3, -2), 'y = x \u2212 2'); assert.equal(RR.equation(0, 5, -2), 'y = \u22122'); assert.equal(RR.equation(-1, 1, 0), 'y = \u2212x');
  assert.equal(RR.spoken('(3, \u22122)'), 'point 3, negative 2'); assert.equal(RR.spoken('y = 3x \u2212 5'), 'y equals 3 x minus 5'); assert.equal(RR.spoken('8 + 5 = 13'), '8 plus 5 equals 13');
});
test('describe never gives the total away before launch', () => {
  const s = F.describe({ distance: 14, cells: [9, 5, 3, 6, 2] }, { cells: [0, 2] }); assert.equal(s, 'Moon at distance 14. Cells 9, 5, 3, 6, 2. In tank: 9, 3.'); assert.doesNotMatch(s, /12/);
});
