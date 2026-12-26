// node --test tests/developer/dock.test.mjs
// Rules of the Star Dock (Unit 4, Lessons 1 to 5): answers, tips, words, flights, importer. No browser.
// LESSON_SOURCE_4=<original file> also compares every word with the original and tries the importer on damaged questions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, content, loadGame } from './lib.mjs';
import { importUnit } from '../../tools/import-lessons.mjs';

const read = path => JSON.parse(readFileSync(join(root, path), 'utf8')), copy = v => JSON.parse(JSON.stringify(v));
const RR = loadGame(), D = RR.dock, unit = read('lessons/4-1-U4.json'), en = content().ui, ko = read('content.ko.json').ui, L1 = '4-1-U4-L1', L2 = '4-1-U4-L2', LS = [1, 2, 3, 4, 5].map(n => `4-1-U4-L${n}`);
RR.uiKo = ko;
const all = unit.questions, at = n => all.find(q => q.id === `4-1-U4-${n}`), wrongs = q => [0, 1, 2, 3].filter(i => i !== q.answer), way = q => D.way(q.dock);
const source = process.env.LESSON_SOURCE_4 && JSON.parse(readFileSync(process.env.LESSON_SOURCE_4, 'utf8')), raw = q => source.questions.find(x => x.id === q.id);
const count = list => list.reduce((o, v) => ({ ...o, [v]: (o[v] || 0) + 1 }), {});

const KINDS34 = { flip: 22, facts: 6, arrowflip: 12, flips: 14, unflip: 12, digits: 14, cardflip: 10, flipped: 10, turn: 24, arrowturn: 8, match: 8, turns: 14, turned: 13, unturn: 13, cardturn: 14, clock: 6 }, KINDS5 = { made: 22, next: 18, gap: 16, near: 12, says: 12, far: 10, tally: 10 };

test('the file: five lessons, all open with 100 questions each, and the ways of learning-unit4.md, section 2', () => {
  assert.deepEqual(copy(RR.validateLessons(unit)), []);
  assert.deepEqual(LS.map(l => all.filter(q => q.lesson === l).length), [100, 100, 100, 100, 100]);
  assert.equal(all.length, 500);
  assert.deepEqual(unit.lessons.map(l => !!l.coming), [false, false, false, false, false]);
  assert.deepEqual(count(all.map(way)), { P: 28, M: 122, N: 66, D: 159, B: 80, E: 45 });
  assert.deepEqual(count(all.filter(q => /L[34]-/.test(q.id)).map(way)), { D: 113, N: 30, E: 23, B: 34 });
  assert.deepEqual(count(all.map(q => q.dock.kind)), { land: 14, tell: 14, back: 19, more: 6, start: 14, many: 13, lines: 13, rest: 10, times: 10, pads: 12, slid: 16, words: 12, twice: 14, corner: 13, round: 10, both: 10, ...KINDS34, ...KINDS5 });
  assert.equal(content().planets.find(p => p.id === 'p8').unit, '4-1-U4');
  for (const l of unit.lessons) for (const key of ['ask', 'paper', 'title', 'goal']) for (const lang of ['ko', 'en']) assert.ok(l[key][lang].length > 3, `${l.id} ${key}`);
});

test('question, choices, answer and explanation are those of the original, letter for letter', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_4=<original file>');
  for (const q of all) for (const key of ['id', 'lesson', 'level', 'skill', 'question', 'choices', 'answer', 'explanation']) assert.equal(JSON.stringify(q[key]), JSON.stringify(raw(q)[key]), `${q.id} ${key}`);
  assert.deepEqual(copy(importUnit(copy(source), '4-1-U4').file), unit);
});

// Another reader than the importer's: Korean words and the numbers in the owner's explanations and choices only
test('check 1: the moves in the questions and the marked choice agree, and every answer can be entered on the lines that are there', () => {
  const WAY = { 왼: [-1, 0], 오른: [1, 0], 위: [0, -1], 아래: [0, 1] };
  const moves = text => [...text.matchAll(/(왼|오른|위|아래)쪽으로 (\d+)/g)].map(m => WAY[m[1]].map(v => v * m[2])), sum = list => list.reduce((p, v) => [p[0] + v[0], p[1] + v[1]], [0, 0]).map(v => v + 0);
  for (const q of all.filter(z => !D.moves(z.dock) && !D.row(z.dock))) {
    const c = q.dock, y = copy(D.answer(c)), asked = moves(q.question.ko), marked = moves(q.choices.ko[q.answer]);
    if (way(q) === 'M') {
      assert.deepEqual(sum(marked), y, q.id);
      const lines = D.lines(c);
      assert.ok(lines.length === 2 || y.filter(Boolean).length === 1, q.id + ' fits the lines');
      assert.ok(y.every(v => Math.abs(v) <= 99), q.id + ' two digits');
      assert.ok(D.fits(c, y), q.id);
    }
    if (c.kind === 'back') assert.deepEqual(sum(asked).map(v => -v + 0), y, q.id);
    if (['more', 'twice', 'many'].includes(c.kind) && asked.length === c.by.length) assert.deepEqual(sum(asked), y, q.id);
    if (c.kind === 'land') { assert.deepEqual(sum([c.a, ...asked]), y, q.id); assert.deepEqual(copy(c.pts['①②③④'.indexOf(q.choices.ko[q.answer].trim())]), y, q.id); }
    if (c.kind === 'start') assert.deepEqual(sum([y, ...asked]), copy(c.a), q.id);
    if (c.kind === 'rest') assert.deepEqual(sum([c.a, ...asked, y]), copy(c.b), q.id);
    if (way(q) === 'N') assert.equal(Number(q.choices.ko[q.answer].match(/\d+/)[0]), y, q.id);
    for (let i = 0; i < 4; i++) for (const lang of ['ko', 'en']) assert.equal(D.right(q, D.value(q, i, lang)), i === q.answer, `${q.id} ${i}`);
    // each kind has the same lines, so that they tell nothing
    assert.equal(D.lines(c).length, ['tell', 'rest', 'many', 'times', 'both'].includes(c.kind) ? 2 : 1, q.id);
  }
});

// A reader of its own for flips and turns: figures as pictures of 4 rows, turned and mirrored as text, and the owner's Korean words only
const picture = cells => { const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]), x0 = Math.min(...xs), y0 = Math.min(...ys); return Array.from({ length: Math.max(...ys) - y0 + 1 }, (_, y) => Array.from({ length: Math.max(...xs) - x0 + 1 }, (_, x) => (cells.some(c => c[0] - x0 === x && c[1] - y0 === y) ? '#' : '.')).join('')); };
const mirrored = rows => rows.map(r => [...r].reverse().join('')), upside = rows => [...rows].reverse(), quarter = rows => [...rows[0]].map((_, x) => rows.map(r => r[x]).reverse().join(''));
const moveIn = text => { const turn = text.match(/시계 (반대 )?방향으로 (\d+)°(?:씩 (\d+)번)?/), flip = text.match(/(왼|오른|위|아래)쪽(?:이나 (?:오른|아래)쪽)?으로 (?:(\d+)번 )?뒤집/); return turn ? rows => { for (let i = (turn[1] ? 3 : 1) * turn[2] / 90 * (turn[3] || 1); i > 0; i--) rows = quarter(rows); return rows; } : flip ? rows => { for (let i = Number(flip[2] || 1); i > 0; i--) rows = /왼|오른/.test(flip[1]) ? mirrored(rows) : upside(rows); return rows; } : null; };
test('check 1 for flips and turns: another reader moves the picture as the question says, and gets the marked choice and only that one', () => {
  let n = 0;
  for (const q of all.filter(z => D.moves(z.dock))) {
    const c = q.dock, move = moveIn(q.question.ko), marks = [0, 1, 2, 3];
    if (c.pads) {
      const fit = marks.filter(i => { const pad = picture(c.pads['①②③④'.indexOf(q.choices.ko[i].trim())]), given = picture(c.a), [from, to] = ['unflip', 'unturn'].includes(c.kind) ? [pad, given] : [given, pad]; return String(move(from)) === String(to); });
      assert.deepEqual(fit, [q.answer], q.id);
    } else if (way(q) === 'E') assert.deepEqual(marks.filter(i => String(moveIn(q.choices.ko[i])(picture(c.a))) === String(picture(c.b))), [q.answer], q.id);
    else if (c.kind === 'match') { const ell = ['###', '#..', '...']; assert.deepEqual(marks.filter(i => String(moveIn(q.choices.ko[i])(ell)) === String(move(ell))), [q.answer], q.id); }
    else if (c.kind === 'clock') { const from = Number(q.question.ko.match(/숫자 (\d+)/)[1]), [, other, deg] = q.question.ko.match(/시계 (반대 )?방향으로 (\d+)°/), to = ((from + (other ? -1 : 1) * deg / 30 + 24) % 12) || 12; assert.deepEqual(marks.filter(i => Number(q.choices.ko[i].match(/\d+/)[0]) === to), [q.answer], q.id); assert.equal(D.answer(c), to, q.id); }
    else if (c.at) { // an arrow is one block away from the middle of a field of three
      const place = ko => { const m = [1, 1]; if (/왼/.test(ko)) m[0] = 0; if (/오른/.test(ko)) m[0] = 2; if (/위/.test(ko)) m[1] = 0; if (/아래/.test(ko)) m[1] = 2; return ['...', '...', '...'].map((r, y) => [...r].map((v, x) => (x === m[0] && y === m[1] ? '#' : v)).join('')); };
      const start = q.question.ko.split('화살표')[0];
      assert.deepEqual(marks.filter(i => String(place(q.choices.ko[i])) === String(move(place(start)))), [q.answer], q.id);
    } else if (c.kind === 'facts') { n--; }
    n++;
  }
  assert.ok(n > 130, String(n));
});
test('number cards: every digit after a flip or half a turn looks like the picture of the new digit', () => {
  // corners of the strokes on a place 2 wide and 4 high; half a turn and a flip down, done on the strokes themselves
  const at = { A: [1, 0], B: [0, 1], C: [2, 1], D: [1, 2], E: [0, 3], F: [2, 3], G: [1, 4] }, name = ([x, y]) => Object.keys(at).find(k => at[k][0] === x && at[k][1] === y), LIT = { 0: 'ABCEFG', 1: 'CF', 2: 'ACDEG', 3: 'ACDFG', 4: 'BCDF', 5: 'ABDFG', 6: 'ABDEFG', 7: 'ACF', 8: 'ABCDEFG', 9: 'ABCDFG' };
  const find = marks => { const s = marks.sort().join(''); return s === 'BE' ? 1 : Object.keys(LIT).map(Number).find(d => LIT[d] === s) ?? null; };
  const by = { v: ([x, y]) => [x, 4 - y], h: ([x, y]) => [2 - x, y], 180: ([x, y]) => [2 - x, 4 - y] };
  for (const mark of ['v', 'h', '180']) for (let d = 0; d < 10; d++) assert.equal(D.digitAfter(d, mark), find([...LIT[d]].map(k => name(by[mark](at[k])))), `${d} ${mark}`);
  for (const q of all.filter(z => ['cardflip', 'cardturn'].includes(z.dock.kind))) {
    const c = q.dock, list = [...String(c.n)].map(d => find([...LIT[d]].map(k => name(by[c.kind === 'cardflip' ? 'v' : '180'](at[k]))))), made = Number((c.kind === 'cardflip' ? list : list.reverse()).join(''));
    const y = /합/.test(q.question.ko) ? made + c.n : /차/.test(q.question.ko) ? Math.abs(made - c.n) : made;
    assert.equal(D.answer(c), y, q.id);
    assert.deepEqual([0, 1, 2, 3].filter(i => Number(q.choices.ko[i].replace(/\D/g, '')) === y), [q.answer], q.id);
  }
});

// learning-unit4.md, section 9, check 4
test('check 4: after the move that is asked for, a slide of at most one block brings the figure onto the pad; the groups end as the single moves do', () => {
  let most = 0;
  for (const q of all.filter(z => z.dock.pads && D.moves(z.dock))) {
    const c = q.dock, pad = c.pads['①②③④'.indexOf(q.choices.ko[q.answer].trim())], [from, to] = D.before(c) ? [pad, c.a] : [c.a, pad], end = D.stills(from, c.by).at(-1), slide = D.sub(D.corner(to), D.corner(end));
    assert.deepEqual(copy(end.map(p => D.add(p, slide)).map(String).sort()), copy(to.map(String).sort()), q.id);
    most = Math.max(most, ...slide.map(Math.abs));
  }
  assert.ok(most <= 1, String(most));
  for (const q of all.filter(z => D.moves(z.dock))) for (const m of [q.dock.by, ...(way(q) === 'E' ? q.dock.list : [])].filter(z => z)) assert.ok(D.steps(m).length <= 4, q.id);
  for (const way of ['left', 'right', 'up', 'down', 'h', 'v', 'cw', 'ccw']) for (const deg of SPINS(way)) for (let k = 1; k <= 12; k++) {
    const m = { way, ...(deg ? { deg } : {}), k }, list = D.steps(m), all1 = deg ? deg / 90 * k : k;
    assert.equal(list.reduce((a, b) => a + b, 0), all1, JSON.stringify(m));
    if (all1 <= 10) assert.ok(list.length <= 4, JSON.stringify(m) + list);
    const cells = [[0, 0], [1, 0], [2, 0], [0, 1]];
    assert.equal(String(D.shape(D.stills(cells, m).at(-1))), String(D.shape(D.inField(cells, D.net(m)))), JSON.stringify(m));
  }
  assert.deepEqual([D.groups({ way: 'cw', deg: 90, k: 9 }, 'en'), D.groups({ way: 'up', k: 7 }, 'en')], ['9 = 4 + 4 + 1', '7 = 6 + 1']);
});
// QA-73: what is really moved. Whole groups rest, the rest is played; with nothing left over the first group is the example
test('the show moves only what is left after full groups, or one group as an example, and the counter names the same numbers (QA-73)', () => {
  const real = m => D.plays(m).filter(z => !z.calm).length, calm = m => copy(D.plays(m).filter(z => z.calm).map(z => z.n)), flips = k => ({ way: 'right', k }), turns = k => ({ way: 'cw', deg: 90, k });
  assert.deepEqual([1, 2, 3, 4, 6, 7, 8, 9].map(k => [real(flips(k)), calm(flips(k))]), [[1, []], [2, []], [1, [2]], [2, [2]], [2, [2, 2]], [1, [6]], [2, [2, 2, 2]], [1, [8]]]);
  assert.deepEqual([1, 2, 3, 4, 6, 7, 8, 9].map(k => [real(turns(k)), calm(turns(k))]), [[1, []], [2, []], [3, []], [4, []], [2, [4]], [3, [4]], [4, [4]], [1, [4, 4]]]);
  assert.deepEqual([D.groups(flips(6), 'en'), D.groups(flips(3), 'en'), D.groups(turns(8), 'ko'), D.groups(turns(4), 'en'), D.groups(flips(2), 'en')], ['6 = 2 + 2 + 2', '3 = 2 + 1', '8번 = 4번 + 4번', null, null]);
  for (const q of all.filter(z => D.moves(z.dock))) for (const m of [q.dock.by, ...(way(q) === 'E' ? q.dock.list : [])].filter(z => z)) {
    const list = D.plays(m), one = m.deg ? { way: m.way, deg: 90 } : { way: m.way };
    assert.ok(real(m) >= 1 && real(m) <= 4, q.id);
    for (const z of list.filter(v => v.calm)) assert.equal(D.net({ ...one, k: z.n }), 'same', q.id); // a ship that rests looks like the start
    assert.equal(D.net({ ...one, k: real(m) }), D.net(m), q.id); // and what is seen leads to the answer
    assert.deepEqual(copy(D.steps(m).map((n, part) => list.filter(z => z.part === part).reduce((a, z) => a + z.n, 0))), copy(D.steps(m)), q.id);
  }
});
test('the question for the figure before: B1 for a pad that looks like "Now", never F1 or T1, and her own move is named (QA-72)', () => {
  let same = 0;
  for (const q of all.filter(z => D.before(z.dock))) for (const i of wrongs(q)) {
    const c = q.dock, tip = D.tip(q, i), pad = c.pads['①②③④'.indexOf(q.choices.ko[i].trim())], now = String(copy(D.shape(pad))) === String(copy(D.shape(c.a)));
    assert.ok(!['dockF1', 'dockT1'].includes(tip), q.id);
    assert.equal(tip === 'dockB1', now, q.id);
    if (now) same++;
  }
  assert.equal(same, 16);
  const told = (id, i, lang) => D.told(at(id), i, lang).map(([key, v]) => (lang === 'ko' ? ko : en)[key].replace('{move}', v.move))[0], pick = (id, ring) => at(id).choices.ko.findIndex(v => v.trim() === ring);
  assert.equal(told('L3-056', pick('L3-056', '④'), 'en'), 'Flip ④ to the right: it does not become the figure “Now”.');
  assert.equal(told('L3-056', pick('L3-056', '④'), 'ko'), '④번 도형을 오른쪽으로 뒤집어도 지금 도형이 되지 않아요.');
  assert.equal(told('L4-069', pick('L4-069', '③'), 'en'), 'Turn ③ 90° clockwise: it does not become the figure “Now”.');
  assert.equal(told('L4-069', pick('L4-069', '③'), 'ko'), '③번 도형을 시계 방향으로 90° 돌려도 지금 도형이 되지 않아요.');
});
test('carrying and borrowing are named only where there is some (QA-76)', () => {
  assert.equal(D.tip(at('L3-081'), 310), 'dockC9'); // 503 − 203
  let some = 0;
  for (const q of all.filter(z => ['sum', 'diff'].includes(z.dock.ask))) {
    const c = q.dock, y = D.newCard(c), [a, b] = [Math.max(c.n, y), Math.min(c.n, y)], tens = [1, 10, 100, 1000], over = tens.some(z => (c.ask === 'sum' ? a % (z * 10) + b % (z * 10) >= z * 10 && z < 1000 : a % (z * 10) < b % (z * 10)));
    if (over) some++;
    assert.equal(D.tip(q, D.answer(c) + 10), over ? 'dockC3' : 'dockC9', q.id);
  }
  assert.ok(some > 0);
});
const SPINS = way => (/cw$/.test(way) ? [90, 180, 270, 360] : [0]);

const SEEN34 = { F1: 14, B1: 16, F2: 21, F3: 83, F4: 9, F5: 11, F6: 42, F7: 10, F8: 26, F9: 18, F10: 20, F11: 10, T1: 19, T2: 66, T3: 21, T4: 7, T5: 17, T6: 39, T7: 13, T8: 8, T9: 6, T10: 10, T11: 4, T12: 20, C1: 12, C2: 17, C3: 9, C9: 13, C4: 7, C5: 6, C6: 3, C7: 3, C8: 2, K1: 6, K2: 4, K3: 8 }, SEEN5 = { P1: 8, P2: 4, P3: 28, P4: 26, P5: 22, P6: 4, P7: 76, P8: 10, P9: 56, R1: 7, R2: 4, R3: 19 };
test('check 2: every wrong choice gets the tip of the first test that fits, and the "Seen" numbers of section 4 come out', () => {
  const seen = count(all.flatMap(q => wrongs(q).map(i => D.tip(q, D.value(q, i)))));
  // four of the 74 for V16 are V19 since QA-65: her count was right, one direction was missing
  assert.deepEqual(seen, Object.fromEntries(Object.entries({ V2: 13, V3: 10, V4: 20, V6: 4, V7: 26, V8: 14, V9: 10, V10: 10, V11: 21, V12: 9, V13: 164, V14: 5, V15: 42, V16: 70, V17: 28, V19: 4, N1: 5, N2: 21, N3: 13, N4: 13, N5: 12, N6: 14, S1: 36, S2: 36, S3: 15, S4: 5, S5: 4, S6: 12, ...SEEN34, ...SEEN5 }).map(([k, v]) => ['dock' + k, v]).sort((a, b) => Object.keys(seen).indexOf(a[0]) - Object.keys(seen).indexOf(b[0]))));
  assert.equal(Object.values(seen).reduce((a, b) => a + b), 1500);
  // her own entries, not among the owner's choices
  const rest = all.find(q => q.dock.kind === 'rest'), times = all.find(q => q.dock.kind === 'times');
  assert.equal(D.tip(rest, D.sub(rest.dock.b, rest.dock.a)), 'dockV1');
  assert.equal(D.tip(times, times.dock.by), 'dockV5');
  for (const q of all) { const h = D.tip(q); assert.ok(en[h] && ko[h], q.id + ' hint ' + h); }
});

test('check 3: her flight after a first miss holds nothing of the right answer', () => {
  for (const q of all.filter(z => !D.row(z.dock))) for (const i of wrongs(q)) {
    const c = q.dock, given = D.value(q, i), f = copy(D.flight(q, given)), y = copy(D.answer(c));
    if (way(q) === 'E') { // her own move and what it makes, which is not figure B; no word of the right move
      assert.deepEqual(f.list.map(l => l.by), [copy(c.list[i])], q.id);
      assert.notEqual(String(picture(D.stills(c.a, c.list[i]).at(-1))), String(picture(c.b)), q.id);
      for (const lang of ['ko', 'en']) { const text = JSON.stringify(D.told(q, given, lang)); assert.ok(text.includes(q.choices[lang][i]) && !text.includes(q.choices[lang][q.answer]), q.id); }
      continue;
    }
    if (c.kind === 'clock') { assert.deepEqual(f.list, [{ by: { way: c.by.way }, cells: null }], q.id); continue; } // the direction, not how far
    if (D.moves(c)) { assert.equal(f, null, q.id); for (const lang of ['ko', 'en']) for (const [key, vals] of D.told(q, given, lang)) { assert.ok(en[key] && ko[key], key); assert.ok(!Object.values(vals).map(String).includes(q.choices[lang][q.answer].trim()), q.id); } continue; }
    if (['N', 'D', 'B'].includes(way(q))) { assert.ok(f === null || (f.view === 'corner' && f.n === null), q.id); continue; }
    assert.equal(f.hit, false);
    if (c.kind === 'start') assert.deepEqual(copy(D.add(f.start, ...f.legs)), copy(c.a), q.id); // from her point to ㉠
    else if (f.view === 'grid') assert.notDeepEqual(f.to, c.pts ? y : copy(D.add(f.start, y)), q.id);
    if (f.view === 'lanes') { assert.ok(f.lanes.every(l => ['asked', 'own'].includes(l.kind) && l.from === 0 || l.kind === 'made'), q.id); }
    if (f.view === 'plane') assert.equal(f.net, undefined, q.id);
    for (const lang of ['ko', 'en']) for (const [key, vals] of D.told(q, given, lang)) { assert.ok(en[key] && ko[key], key); if (way(q) === 'M') assert.notEqual(vals.move, D.phrase(y, c.unit, lang), q.id); }
  }
});

test('the flight after the answer ends where the answer is, and a move out of the picture stops at its edge', () => {
  for (const q of all.filter(z => !D.row(z.dock))) {
    const c = q.dock, f = copy(D.flight(q)), y = copy(D.answer(c));
    assert.equal(f.hit, true);
    if (f.view === 'grid') { assert.equal(f.out, false, q.id); if (c.b) assert.deepEqual(f.to, copy(c.size ? D.corner(c.b) : c.b), q.id); if (c.kind === 'land') assert.deepEqual(f.to, y); if (c.kind === 'start') assert.deepEqual(f.to, copy(c.a)); }
    if (f.view === 'plane') assert.deepEqual(copy(D.add(...f.legs)), y, q.id);
    if (f.view === 'lanes') { const net = f.lanes.at(-1); if (net.kind === 'net') { assert.equal(net.from + net.v, y[f.way], q.id); assert.equal(Math.abs(net.v % net.hops), 0, q.id + ' equal hops'); } }
    if (f.view === 'pads') assert.equal(f.to, '①②③④'.indexOf(q.choices.ko[q.answer].trim()));
    if (f.view === 'corner') assert.equal(f.n, y);
    assert.equal(f.view === 'moves', D.moves(c), q.id);
  }
  const q = at('L1-015'), f = D.flight(q, [0, -5]);
  assert.equal(f.out, true);
  assert.deepEqual(copy(f.to), [4, 0]);
  assert.ok(D.told(q, [0, -5], 'en').some(([key]) => key === 'dockOut'));
});

test('check 5: the words of the picture have one form for all pads, tell nothing, and leave the four points to the end', () => {
  const row = { ko: /^\d줄\. (\d줄: \d(, \d)*\. ?)+$/, en: /^\d rows?\. (Row \d: \d(, \d)*\. ?)+$/ };
  for (const q of all) {
    const c = q.dock, w = D.words(c);
    if (D.row(c)) continue; // see the patterns below
    if (c.pads) for (const cells of [c.a, ...c.pads]) for (const lang of ['ko', 'en']) assert.match(D.rows(cells)[lang], row[lang], q.id);
    if (!w) { assert.ok(!D.grid(c)); continue; }
    if (D.moves(c) && way(q) !== 'E') { const h = String(way(q) === 'N' && c.n ? D.newCard(c) : ''); if (h && h !== String(c.n)) assert.ok(!(w.ko + w.en).includes(h), q.id + ' the new number is in the words'); }
    assert.doesNotMatch(w.en + w.ko, /same|mirror|turn|flip|slid|left of|between|같|뒤집|돌린|사이|다르/, q.id);
    if (c.pts) { assert.doesNotMatch(w.en, /[①-④]/, q.id); assert.match(D.words(c, true).en, /①.*②.*③.*④/, q.id); }
  }
  for (const lang of ['ko', 'en']) for (const q of all) for (const text of [q.question[lang], ...q.choices[lang], q.explanation[lang]]) assert.doesNotMatch(D.speak(text, lang), lang === 'en' ? /[㉠㉡“”]|\d ?cm\b/ : /[“”]|\d ?cm\b/, `${q.id}: ${D.speak(text, lang)}`);
});

/* ---------- Lesson 5: patterns ---------- */
const word5 = { 첫째: 1, 둘째: 2, 셋째: 3, 넷째: 4 }, ways5 = q => moveIn(q.question.ko) || (rows => rows);
test('patterns, check 1: another reader goes along the row and finds the marked choice and only that one', () => {
  for (const q of all.filter(z => D.row(z.dock))) {
    const c = q.dock, marks = [0, 1, 2, 3], row = (c.row || []).map(z => z && picture(z)), eq = (a, b) => String(a) === String(b);
    const holds = (list, move) => list.every((z, i) => !i || !z || !list[i - 1] || eq(move(list[i - 1]), z));
    if (c.kind === 'made') assert.deepEqual(marks.filter(i => holds(row, moveIn(q.choices.ko[i]) || (z => z))), [q.answer], q.id);
    if (c.kind === 'next' || c.kind === 'gap') {
      const links = [quarter, z => quarter(quarter(z)), z => quarter(quarter(quarter(z))), mirrored, upside].filter(m => holds(row, m)), hole = row.indexOf(null);
      const fits = marks.filter(i => { const pad = picture(c.pads['①②③④'.indexOf(q.choices.ko[i].trim())]); return links.some(m => holds(row.map((z, k) => (k === hole ? pad : z)), m)); });
      assert.deepEqual(fits, [q.answer], q.id);
    }
    if (['near', 'far', 'tally'].includes(c.kind)) {
      const n = Number(q.question.ko.match(c.kind === 'tally' ? /모양 (\d+)개/ : /(\d+)번째/)[1]), long = [row[0]];
      while (long.length < n) long.push(ways5(q)(long.at(-1)));
      assert.ok(row.every((z, i) => eq(z, long[i])), q.id + ' the row that is drawn');
      if (c.kind === 'tally') assert.equal(long.filter(z => eq(z, row[0])).length, Number(q.choices.ko[q.answer].match(/\d+/)[0]), q.id);
      else assert.deepEqual(marks.filter(i => eq(long[word5[q.choices.ko[i].match(/첫째|둘째|셋째|넷째/)[0]] - 1], long[n - 1])), [q.answer], q.id);
    }
  }
});
test('patterns, check 3: after a first miss only her own figure, light 5 or the rings of the first five; at the end the numbers are true', () => {
  for (const q of all.filter(z => D.row(z.dock))) {
    const c = q.dock, y = D.answer(c), end = copy(D.flight(q));
    for (const i of wrongs(q)) for (const v of [D.picked(c) ? i : D.value(q, i)]) {
      const f = copy(D.flight(q, v));
      if (c.kind === 'says') { assert.equal(f, null, q.id); continue; }
      assert.equal(f.hit, false);
      for (const key of ['per', 'full', 'last', 'as']) assert.equal(f[key], undefined, `${q.id} ${key}`);
      if (c.kind === 'made') { assert.deepEqual(f.by, copy(c.list[i])); assert.notEqual(String(picture(f.own)), String(picture(c.row[1])), q.id); }
      if (c.kind === 'next' || c.kind === 'gap') { assert.equal(f.by, undefined, q.id + ' no move'); assert.equal(f.pad, '①②③④'.indexOf(q.choices.ko[i].trim())); assert.deepEqual(f.fill, copy(c.pads[f.pad])); }
      if (c.kind === 'near' || c.kind === 'far') assert.equal(String(picture(f.more)), String(ways5(q)(picture(c.row[3]))), q.id);
      if (c.kind === 'tally') assert.ok(f.rings.every(k => k < 5 && String(picture(c.row[k])) === String(picture(c.row[0]))), q.id);
      for (const lang of ['ko', 'en']) for (const [key, vals] of D.told(q, v, lang)) { assert.ok(en[key] && ko[key], key); assert.ok(!Object.values(vals).map(String).includes(q.choices[lang][q.answer].trim()), q.id); }
    }
    if (c.kind === 'near' || c.kind === 'far') { assert.equal(end.full * 4 + end.last, c.n, q.id); assert.ok(end.last >= 1 && end.last <= 4); assert.equal(end.as, y); }
    if (c.kind === 'tally') assert.equal(end.rings.length, y, q.id);
    // the words: question mark and figures before, nothing about the move; the figure in the gap only when it is hers or the answer is known
    const w = D.words(c);
    if (c.kind === 'says') { assert.equal(w, null); continue; }
    assert.doesNotMatch(w.en + w.ko, /same|mirror|turn|flip|slid|between|같|뒤집|돌|밀|사이|다르/, q.id);
    assert.equal(/question mark/.test(w.en), c.row.includes(null), q.id);
    assert.doesNotMatch(D.words(c, true).en, /question mark/, q.id);
  }
});
test('V19: one of two directions is missing and what is there is right: the tip names the forgotten way without saying which (QA-65)', () => {
  let n = 0;
  for (const q of all.filter(z => ['land', 'tell', 'many', 'times', 'both', 'start'].includes(z.dock.kind))) {
    const c = q.dock, y = D.answer(c), v = c.kind === 'land' || c.kind === 'start' ? D.sub(y, c.a) : y;
    if (!v[0] || !v[1]) continue;
    for (const only of [[v[0], 0], [0, v[1]]]) { const given = c.kind === 'land' || c.kind === 'start' ? D.add(c.a, only) : only; if (all.some(z => z === q && wrongs(q).some(i => D.same(D.value(q, i), given)))) continue; if (D.tip(q, given) === 'dockV7') continue; /* the same number as the gap */ assert.equal(D.tip(q, given), 'dockV19', q.id + only); n++; }
  }
  assert.ok(n > 80, String(n));
  assert.doesNotMatch(ko.dockV19 + en.dockV19, /왼|오른|위|아래|left|right|up |down/);
});
test('the plan: 40 first flights without a miss open and reach the boss as section 6 says (QA-71); "next" waits for "made", Predicting for Shapes that repeat', () => {
  for (const lesson of unit.lessons) {
    const list = all.filter(q => q.lesson === lesson.id);
    for (let k = 0; k < 40; k++) {
      const record = RR.newLessonRecord(), flight = { used: [], missed: [], plan: RR.firstPlan(lesson, list, record), review: [], reviewLeft: 2 }, seen = [];
      for (let i = 0; i < 10; i++) { const { q } = RR.nextQuestion(list, RR.FLIGHT_LEVELS[i], record, flight, Math.random, lesson); seen.push(q.skill.en); RR.recordFirstLaunch(record, flight, q, true); }
      assert.equal(seen[0], lesson.opening, lesson.id);
      assert.equal(seen[7], lesson.gate, lesson.id);
      for (const [late, early] of Object.entries(lesson.after || {})) if (seen.includes(late)) assert.ok(seen.includes(early) && seen.indexOf(early) < seen.indexOf(late), `${lesson.id}: ${late} before ${early}: ${seen}`);
    }
  }
});

test('the importer stops at every wrong marked answer, changed number and unknown skill', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_4=<original file>');
  const one = x => () => importUnit({ ...source, questions: [x] }, '4-1-U4', [1, 2, 3, 4, 5]);
  for (const q of all) {
    const x = copy(raw(q));
    assert.throws(one({ ...x, answer: (x.answer + 1) % 4 }), new RegExp(q.id), q.id);
    assert.throws(one({ ...x, skill: { ...x.skill, en: 'Something new' } }), new RegExp(q.id), q.id);
    if (/\d/.test(x.question.en) && !D.moves(q.dock) && way(q) !== 'D' && !D.row(q.dock)) assert.throws(one({ ...x, question: { ...x.question, en: x.question.en.replace(/\d+/, v => Number(v) + 10) } }), new RegExp(q.id), q.id);
    if (D.moves(q.dock)) { // other sides, other directions, another number
      const other = text => text.replace(/counterclockwise|clockwise|left|right|up|down/g, v => ({ counterclockwise: 'clockwise', clockwise: 'counterclockwise', left: 'up', right: 'down', up: 'left', down: 'right' })[v]), changed = other(x.question.en);
      if (changed !== x.question.en) assert.throws(one({ ...x, question: { ...x.question, en: changed } }), new RegExp(q.id), q.id + ' ' + changed);
    }
    if (x.choices.ko.some(c => /[오왼]/.test(c)) && way(q) === 'M') assert.throws(one({ ...x, choices: { ...x.choices, ko: x.choices.ko.map((c, i) => (i === x.answer ? c.replace(/\d+/, v => Number(v) + 1) : c)) } }), new RegExp(q.id), q.id);
  }
});

test('the game refuses scenes that do not lead to the marked answer, or are badly formed', () => {
  for (const q of all) for (const i of wrongs(q)) assert.ok(D.problem({ ...copy(q), answer: i }), q.id);
  const refused = (n, f) => { const file = copy(unit), q = file.questions.find(x => x.id === `4-1-U4-${n}`); f(q.dock, q); return copy(RR.validateLessons(file)).some(line => line.includes(n)); };
  for (const [n, f] of [['L1-001', c => { c.a = [20, 2]; }], ['L1-001', c => { c.by = [8, 3]; }], ['L1-001', c => { c.pts.pop(); }], ['L1-001', c => { c.pts[1] = c.pts[0]; }], ['L1-001', c => { c.kind = 'constructor'; }], ['L1-001', c => { c.kind = '<b>'; }], ['L1-001', c => { c.unit = '<b>'; }], ['L1-001', (c, q) => { q.dock = []; }], ['L1-015', c => { c.b = c.a; }], ['L1-015', c => { c.a = 'x'; }], ['L1-029', c => { c.by = [0, 0]; }], ['L1-029', c => { c.by = [1e9, 0]; }], ['L1-055', c => { c.by[0] = [7, 1]; }], ['L1-091', c => { c.k = 2; }], ['L1-091', c => { c.k = 1e6; }],
    ['L2-001', c => { c.pads[2] = c.pads[1]; }], ['L2-001', c => { c.pads[0] = [[9, 9]]; }], ['L2-001', c => { c.a = []; }], ['L2-013', c => { c.b[0] = [0, 0]; }], ['L2-013', c => { c.size = [1, 1]; }], ['L2-029', c => { c.list[1] = [true, '<b>']; }], ['L2-029', c => { c.want = 1; }], ['L2-068', c => { c.w = 6; }], ['L2-068', c => { c.by = [0, 1]; }], ['L2-081', c => { c.k = 3; }],
    ['L3-001', c => { c.by.way = 'up'; }], ['L3-001', c => { c.by.way = 'constructor'; }], ['L3-001', c => { c.by.k = 2; }], ['L3-001', c => { c.by.deg = 90; }], ['L3-001', c => { c.pads[0] = c.pads[1]; }], ['L4-068', c => { c.kind = 'turn'; }], ['L3-067', c => { c.list = [1, 2, 3]; }], ['L3-081', c => { c.n = 1e9; }], ['L3-081', c => { c.n = '<b>'; }], ['L3-091', c => { c.list[0] = { way: '<b>', k: 1 }; }], ['L3-091', c => { c.b = c.a; }],
    ['L4-001', c => { c.by.deg = 45; }], ['L4-001', c => { c.by.way = 'ccw'; }], ['L4-041', c => { c.by.k = 1e6; }], ['L4-083', c => { c.ask = 'x'; }], ['L4-095', c => { c.from = 13; }], ['L4-095', c => { c.by = null; }], ['L4-033', c => { c.list[2] = null; }],
    ['L5-001', c => { c.row[2] = c.row[2].slice(1); }], ['L5-005', c => { c.row.pop(); }], ['L5-005', c => { c.list[1] = c.list[0]; c.list[0] = null; }], ['L5-023', c => { c.row[4] = c.row[0]; }], ['L5-023', c => { c.row[0] = null; }], ['L5-023', c => { c.pads[0] = c.pads[1]; }], ['L5-041', c => { c.by.way = 'down'; }], ['L5-058', c => { c.n = 7; }], ['L5-058', c => { c.n = 1e6; }], ['L5-058', c => { c.list[0] = 5; }], ['L5-069', c => { c.list[0] = 'constructor'; }], ['L5-069', c => { c.want = 1; }], ['L5-092', c => { c.n = 17; }], ['L5-092', c => { c.by = { way: 'cw', deg: 90, k: 1 }; }]]) assert.ok(refused(n, f), `${n} ${f}`);
});

test('an unfinished flight keeps her points and moves as numbers, and damaged values are dropped', () => {
  for (const q of all) for (const i of wrongs(q)) { const v = D.value(q, i); if (D.picked(q.dock)) continue; const n = D.pack(q.dock, v); assert.ok(Number.isInteger(n) && n >= 0 && n <= 999999, q.id); assert.deepEqual(copy(D.unpack(q.dock, n)), copy(v), q.id); assert.ok(D.fits(q.dock, v), q.id); }
  const now = { i: 0, missed: [], plan: null, review: [], left: 2, counted: true }, list = all.filter(q => q.lesson === L1), q = at('L1-001'), c = q.dock;
  const back = items => { const record = RR.newLessonRecord(); record.now = copy({ ...now, items }); const clean = RR.cleanLessons(copy({ [L1]: record }))[L1]; return clean?.now ? RR.unpackFlight(list, clean.now) : null; };
  const a = D.pack(c, [3, 3]), b = D.pack(c, [4, 4]);
  assert.deepEqual(copy(back([[q.id, '0123', '', 'pick', 0, [a]]]).items[0].misses), [a]);
  assert.deepEqual(copy(back([[q.id, '0123', '', 'done', 0, [a, b]]]).items[0].misses), [a, b]);
  for (const bad of [['x'], [-1], [1e9], [1.5], [a, b], [D.pack(c, c.a)], [D.pack(c, D.answer(c))], [9999]]) assert.equal(back([[q.id, '0123', '', 'pick', 0, bad]]), null, JSON.stringify(bad));
  assert.equal(back([[q.id, '0123', '', 'collect', 0, [a, b]]]), null);
  assert.equal(back([[q.id, '0123', '0', 'pick', 0]]), null, 'a point has no picked place');
});

test('stars and the opening: a miss or a hint is no star; the first question ever is the one of section 6', () => {
  const st = (more) => ({ q: at('L1-001'), visited: [], misses: [], hint: 0, ...more });
  assert.equal(RR.cleanRun(st()), true);
  for (const more of [{ hint: 1 }, { misses: [303] }, { visited: [1] }]) assert.equal(RR.cleanRun(st(more)), false);
  assert.deepEqual(unit.lessons.map(l => l.opening), ['Finding where the point lands', 'Finding the figure after a slide', 'Finding the flipped figure', 'Finding the turned figure', 'How the pattern was made']);
  assert.deepEqual(unit.lessons.map(l => l.boss || 'captain'), ['hugsby', 'captain', 'hugsby', 'captain', 'hugsby']);
  for (const q of all) assert.equal(D.proof(q.dock), way(q) !== 'B' && !['flipped', 'next'].includes(q.dock.kind));
});

test('words: both languages, the same values, no long dash, and every key that the dock uses is there', () => {
  const values = text => [...new Set(text.match(/\{\w+\}/g) || [])].sort().join(), keys = Object.keys(en).filter(k => /^dock|^errLessonDock/.test(k));
  assert.ok(keys.length > 90, String(keys.length));
  assert.deepEqual(Object.keys(ko).filter(k => /^dock/.test(k)).sort(), Object.keys(en).filter(k => /^dock/.test(k)).sort());
  for (const key of keys) { assert.ok(ko[key], key); assert.equal(values(ko[key]), values(en[key]), key); assert.doesNotMatch(ko[key] + en[key], /[\u2013\u2014]/, key); }
  for (const file of ['rules', 'panel', 'flight', 'art', 'moves', 'pattern']) for (const [, key] of readFileSync(join(root, `build/js/dock-${file}.js`), 'utf8').matchAll(/'(dock[A-Z][A-Za-z0-9]*)'/g)) assert.ok(en[key] || key === 'dockGateHit', `${key} is used in dock-${file}.js`);
});
