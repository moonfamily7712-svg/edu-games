// node --test tests/developer/dock.test.mjs
// Rules of the Star Dock (Unit 4, Lessons 1 and 2): answers, tips, words, flights, importer. No browser.
// LESSON_SOURCE_4=<original file> also compares every word with the original and tries the importer on damaged questions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, content, loadGame } from './lib.mjs';
import { importUnit } from '../../tools/import-lessons.mjs';

const read = path => JSON.parse(readFileSync(join(root, path), 'utf8')), copy = v => JSON.parse(JSON.stringify(v));
const RR = loadGame(), D = RR.dock, unit = read('lessons/4-1-U4.json'), en = content().ui, ko = read('content.ko.json').ui, L1 = '4-1-U4-L1', L2 = '4-1-U4-L2';
RR.uiKo = ko;
const all = unit.questions, at = n => all.find(q => q.id === `4-1-U4-${n}`), wrongs = q => [0, 1, 2, 3].filter(i => i !== q.answer), way = q => D.way(q.dock);
const source = process.env.LESSON_SOURCE_4 && JSON.parse(readFileSync(process.env.LESSON_SOURCE_4, 'utf8')), raw = q => source.questions.find(x => x.id === q.id);
const count = list => list.reduce((o, v) => ({ ...o, [v]: (o[v] || 0) + 1 }), {});

test('the file: five lessons, two open with 100 questions each, and the ways of learning-unit4.md, section 2', () => {
  assert.deepEqual(copy(RR.validateLessons(unit)), []);
  assert.deepEqual([L1, L2].map(l => all.filter(q => q.lesson === l).length), [100, 100]);
  assert.equal(all.length, 200);
  assert.deepEqual(unit.lessons.map(l => !!l.coming), [false, false, true, true, true]);
  assert.deepEqual(count(all.map(way)), { P: 28, M: 122, N: 26, D: 12, B: 12 });
  assert.deepEqual(count(all.map(q => q.dock.kind)), { land: 14, tell: 14, back: 19, more: 6, start: 14, many: 13, lines: 13, rest: 10, times: 10, pads: 12, slid: 16, words: 12, twice: 14, corner: 13, round: 10, both: 10 });
  assert.equal(content().planets.find(p => p.id === 'p8').unit, '4-1-U4');
  for (const l of unit.lessons.slice(0, 2)) for (const key of ['ask', 'paper', 'title', 'goal']) for (const lang of ['ko', 'en']) assert.ok(l[key][lang].length > 3, `${l.id} ${key}`);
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
  for (const q of all) {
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

test('check 2: every wrong choice gets the tip of the first test that fits, and the "Seen" numbers of section 4 come out', () => {
  const seen = count(all.flatMap(q => wrongs(q).map(i => D.tip(q, D.value(q, i)))));
  // S2 is 18 and S3 is 9 here: the other 18 and 6 belong to the sentences on patterns in Lesson 5
  assert.deepEqual(seen, Object.fromEntries(Object.entries({ V2: 13, V3: 10, V4: 20, V6: 4, V7: 26, V8: 14, V9: 10, V10: 10, V11: 21, V12: 9, V13: 164, V14: 5, V15: 42, V16: 74, V17: 28, N1: 5, N2: 21, N3: 13, N4: 13, N5: 12, N6: 14, S1: 36, S2: 18, S3: 9, S4: 5, S5: 4 }).map(([k, v]) => ['dock' + k, v]).sort((a, b) => Object.keys(seen).indexOf(a[0]) - Object.keys(seen).indexOf(b[0]))));
  assert.equal(Object.values(seen).reduce((a, b) => a + b), 600);
  // her own entries, not among the owner's choices
  const rest = all.find(q => q.dock.kind === 'rest'), times = all.find(q => q.dock.kind === 'times');
  assert.equal(D.tip(rest, D.sub(rest.dock.b, rest.dock.a)), 'dockV1');
  assert.equal(D.tip(times, times.dock.by), 'dockV5');
  for (const q of all) { const h = D.tip(q); assert.ok(en[h] && ko[h], q.id + ' hint ' + h); }
});

test('check 3: her flight after a first miss holds nothing of the right answer', () => {
  for (const q of all) for (const i of wrongs(q)) {
    const c = q.dock, given = D.value(q, i), f = copy(D.flight(q, given)), y = copy(D.answer(c));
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
  for (const q of all) {
    const c = q.dock, f = copy(D.flight(q)), y = copy(D.answer(c));
    assert.equal(f.hit, true);
    if (f.view === 'grid') { assert.equal(f.out, false, q.id); if (c.b) assert.deepEqual(f.to, copy(c.size ? D.corner(c.b) : c.b), q.id); if (c.kind === 'land') assert.deepEqual(f.to, y); if (c.kind === 'start') assert.deepEqual(f.to, copy(c.a)); }
    if (f.view === 'plane') assert.deepEqual(copy(D.add(...f.legs)), y, q.id);
    if (f.view === 'lanes') { const net = f.lanes.at(-1); if (net.kind === 'net') { assert.equal(net.from + net.v, y[f.way], q.id); assert.equal(Math.abs(net.v % net.hops), 0, q.id + ' equal hops'); } }
    if (f.view === 'pads') assert.equal(f.to, '①②③④'.indexOf(q.choices.ko[q.answer].trim()));
    if (f.view === 'corner') assert.equal(f.n, y);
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
    if (c.kind === 'pads') for (const cells of [c.a, ...c.pads]) for (const lang of ['ko', 'en']) assert.match(D.rows(cells)[lang], row[lang], q.id);
    if (!w) { assert.ok(!D.grid(c)); continue; }
    assert.doesNotMatch(w.en + w.ko, /same|mirror|turn|flip|slid|left of|between|같|뒤집|돌린|사이|다르/, q.id);
    if (c.pts) { assert.doesNotMatch(w.en, /[①-④]/, q.id); assert.match(D.words(c, true).en, /①.*②.*③.*④/, q.id); }
  }
  for (const lang of ['ko', 'en']) for (const q of all) for (const text of [q.question[lang], ...q.choices[lang], q.explanation[lang]]) assert.doesNotMatch(D.speak(text, lang), lang === 'en' ? /[㉠㉡“”]|\d ?cm\b/ : /[“”]|\d ?cm\b/, `${q.id}: ${D.speak(text, lang)}`);
});

test('the importer stops at every wrong marked answer, changed number and unknown skill', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_4=<original file>');
  const one = x => () => importUnit({ ...source, questions: [x] }, '4-1-U4', [1, 2]);
  for (const q of all) {
    const x = copy(raw(q));
    assert.throws(one({ ...x, answer: (x.answer + 1) % 4 }), new RegExp(q.id), q.id);
    assert.throws(one({ ...x, skill: { ...x.skill, en: 'Something new' } }), new RegExp(q.id), q.id);
    if (/\d/.test(x.question.en) && way(q) !== 'D') assert.throws(one({ ...x, question: { ...x.question, en: x.question.en.replace(/\d+/, v => Number(v) + 10) } }), new RegExp(q.id), q.id);
    if (x.choices.ko.some(c => /[오왼]/.test(c)) && way(q) === 'M') assert.throws(one({ ...x, choices: { ...x.choices, ko: x.choices.ko.map((c, i) => (i === x.answer ? c.replace(/\d+/, v => Number(v) + 1) : c)) } }), new RegExp(q.id), q.id);
  }
});

test('the game refuses scenes that do not lead to the marked answer, or are badly formed', () => {
  for (const q of all) for (const i of wrongs(q)) assert.ok(D.problem({ ...copy(q), answer: i }), q.id);
  const refused = (n, f) => { const file = copy(unit), q = file.questions.find(x => x.id === `4-1-U4-${n}`); f(q.dock, q); return copy(RR.validateLessons(file)).some(line => line.includes(n)); };
  for (const [n, f] of [['L1-001', c => { c.a = [20, 2]; }], ['L1-001', c => { c.by = [8, 3]; }], ['L1-001', c => { c.pts.pop(); }], ['L1-001', c => { c.pts[1] = c.pts[0]; }], ['L1-001', c => { c.kind = 'constructor'; }], ['L1-001', c => { c.kind = '<b>'; }], ['L1-001', c => { c.unit = '<b>'; }], ['L1-001', (c, q) => { q.dock = []; }], ['L1-015', c => { c.b = c.a; }], ['L1-015', c => { c.a = 'x'; }], ['L1-029', c => { c.by = [0, 0]; }], ['L1-029', c => { c.by = [1e9, 0]; }], ['L1-055', c => { c.by[0] = [7, 1]; }], ['L1-091', c => { c.k = 2; }], ['L1-091', c => { c.k = 1e6; }],
    ['L2-001', c => { c.pads[2] = c.pads[1]; }], ['L2-001', c => { c.pads[0] = [[9, 9]]; }], ['L2-001', c => { c.a = []; }], ['L2-013', c => { c.b[0] = [0, 0]; }], ['L2-013', c => { c.size = [1, 1]; }], ['L2-029', c => { c.list[1] = [true, '<b>']; }], ['L2-029', c => { c.want = 1; }], ['L2-068', c => { c.w = 6; }], ['L2-068', c => { c.by = [0, 1]; }], ['L2-081', c => { c.k = 3; }]]) assert.ok(refused(n, f), `${n} ${f}`);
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
  assert.deepEqual(unit.lessons.slice(0, 2).map(l => l.opening), ['Finding where the point lands', 'Finding the figure after a slide']);
  assert.deepEqual(unit.lessons.slice(0, 2).map(l => l.boss || 'captain'), ['hugsby', 'captain']);
  for (const q of all) assert.equal(D.proof(q.dock), q.dock.kind !== 'words');
});

test('words: both languages, the same values, no long dash, and every key that the dock uses is there', () => {
  const values = text => [...new Set(text.match(/\{\w+\}/g) || [])].sort().join(), keys = Object.keys(en).filter(k => /^dock|^errLessonDock/.test(k));
  assert.ok(keys.length > 90, String(keys.length));
  assert.deepEqual(Object.keys(ko).filter(k => /^dock/.test(k)).sort(), Object.keys(en).filter(k => /^dock/.test(k)).sort());
  for (const key of keys) { assert.ok(ko[key], key); assert.equal(values(ko[key]), values(en[key]), key); assert.doesNotMatch(ko[key] + en[key], /[\u2013\u2014]/, key); }
  for (const file of ['rules', 'panel', 'flight', 'art']) for (const [, key] of readFileSync(join(root, `build/js/dock-${file}.js`), 'utf8').matchAll(/'(dock[A-Z][A-Za-z0-9]*)'/g)) assert.ok(en[key] || key === 'dockGateHit', `${key} is used in dock-${file}.js`);
});
