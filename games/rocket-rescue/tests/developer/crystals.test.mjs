// node --test tests/developer/crystals.test.mjs
// Unit 2 Lessons 7 and 8 (the angles of triangles and quadrilaterals) without a browser.
// LESSON_SOURCE_2=<original file> also measures the original pictures with its own small ruler and compares every word.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { root, content, loadGame } from './lib.mjs';
import { importUnit } from '../../tools/import-lessons.mjs';
import { readFigure } from '../../tools/crystal-scenes.mjs';

const read = path => JSON.parse(readFileSync(join(root, path), 'utf8')), copy = v => JSON.parse(JSON.stringify(v));
const RR = loadGame(), S = RR.sling, K = RR.crystals, unit = read('lessons/4-1-U2.json'), en = content().ui, ko = read('content.ko.json').ui;
RR.uiKo = ko;
const L7 = '4-1-U2-L7', L8 = '4-1-U2-L8', of = l => unit.questions.filter(q => q.lesson === l), seven = of(L7), eight = of(L8), all = [...seven, ...eight], scenes = all.filter(q => q.scene);
const at = n => all.find(q => q.id === `4-1-U2-${n}`), nr = q => Number(q.id.slice(-3)), three = q => q.lesson === L7, marked = q => q.choices.ko[q.answer];
const source = process.env.LESSON_SOURCE_2 && JSON.parse(readFileSync(process.env.LESSON_SOURCE_2, 'utf8')), raw = q => source.questions.find(x => x.id === q.id);
const degrees = text => (text.match(/\d+(?=°)/g) || []).map(Number), sum = list => list.reduce((a, b) => a + b, 0);

// Another ruler than the importer's: the angle between two sides from the law of cosines
const corners = points => points.map((p, i) => {
  const n = points.length, a = points[(i + n - 1) % n], b = points[(i + 1) % n], d = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]), x = d(p, a), y = d(p, b), z = d(a, b);
  return Math.acos((x * x + y * y - z * z) / (2 * x * y)) * 180 / Math.PI;
});
const figure = q => {
  const svg = source.images[raw(q).image.ko], points = svg.match(/<polygon points="([^"]+)"/)[1].split(' ').map(p => p.split(',').map(Number));
  return { size: corners(points), printed: [...svg.matchAll(/>(\d+)°</g)].map(m => Number(m[1])), squares: (svg.match(/<polyline/g) || []).length };
};

test('the file: eight open lessons and 800 questions; Lessons 7 and 8 have the kinds of the design', () => {
  assert.deepEqual(copy(RR.validateLessons(unit)), []);
  assert.equal(unit.questions.length, 800);
  assert.ok(unit.lessons.every(l => !l.coming));
  for (const l of unit.lessons.slice(6)) assert.ok(!l.boss && l.ask.ko && l.ask.en && l.paper.ko && l.paper.en);
  const kind = (list, a, b) => [...new Set(list.slice(a - 1, b).map(q => [q.scene ? `${q.scene.way}/${q.scene.step}` : 'moons', q.reveal.type, q.crystal ? 'figure' : 'words'].join()))].sort();
  for (const list of [seven, eight]) {
    assert.equal(list.length, 100);
    assert.deepEqual(kind(list, 1, 14), ['left/5,shards,figure']);
    assert.deepEqual(kind(list, 15, 28), ['left/1,shards,words']);
    assert.deepEqual(kind(list, 29, 40), ['moons,shards,words']);
    assert.deepEqual(kind(list, 41, 50), ['left/1,shards,figure']);
    assert.deepEqual(kind(list, 51, 60), ['moons,fits,words']);
    assert.deepEqual(kind(list, 81, 90), ['out/5,shards,figure']);
  }
  assert.deepEqual(kind(seven, 61, 70), ['left/5,shards,words']);
  assert.deepEqual(kind(seven, 71, 80), ['pair/5,shards,figure']);
  assert.deepEqual(kind(seven, 91, 100), ['same/1,shards,words', 'times/1,shards,words']);
  assert.deepEqual(kind(eight, 61, 70), ['moons,shards,figure']);
  assert.deepEqual(kind(eight, 71, 80), ['both/5,shards,words']);
  assert.deepEqual(kind(eight, 91, 100), ['more/5,shards,words', 'same/5,shards,words', 'times/5,shards,words']);
  assert.deepEqual([scenes.length, all.filter(q => q.crystal).length], [146, 88]);
  assert.ok(scenes.every(q => q.scene.hidden && q.scene.bare && q.image === null)); // clouds and no numbers until the answer
});

test('question, choices, answer and explanation are those of the original, letter for letter; Lessons 1 to 6 are what they were', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_2=<original file>');
  for (const q of all) for (const key of ['id', 'lesson', 'level', 'skill', 'question', 'choices', 'answer', 'explanation']) assert.equal(JSON.stringify(q[key]), JSON.stringify(raw(q)[key]), `${q.id} ${key}`);
  const six = importUnit(copy(source), '4-1-U2', [1, 2, 3, 4, 5, 6]).file;
  assert.deepEqual(six.questions, unit.questions.filter(q => q.lesson < L7));
  assert.deepEqual(six.images, unit.images);
  assert.deepEqual(six.lessons.slice(0, 6), unit.lessons.slice(0, 6));
  assert.deepEqual(copy(importUnit(copy(source), '4-1-U2').file), unit);
  const before = process.env.LESSON_BEFORE; // the lesson file from before Lessons 7 and 8, if it is still there
  if (before && existsSync(before)) assert.equal(JSON.stringify(JSON.parse(readFileSync(before, 'utf8')).questions), JSON.stringify(six.questions));
});

test('every answer worked out again: from the words, and from the pictures with another ruler', t => {
  let pictures = 0;
  for (const q of all) {
    const i = nr(q), n = three(q) ? 3 : 4, whole = (n - 2) * 180, text = q.question.ko, d = degrees(text);
    let want;
    if (q.crystal) {
      if (!source) continue;
      const seen = figure(q), known = [...seen.printed, ...Array(seen.squares).fill(90)], left = whole - sum(known);
      assert.ok(Math.abs(sum(seen.size) - whole) < .01, q.id);
      for (const v of new Set(known)) assert.ok(seen.size.filter(a => Math.abs(a - v) < .1).length >= known.filter(k => k === v).length, `${q.id} ${v}`);
      K.measure(q.crystal.points).forEach((v, k) => assert.ok(Math.abs(v - seen.size[k]) < .01, q.id));
      want = i > 80 ? 180 - left : left;
      pictures++;
    } else if (i <= 28) want = whole - sum(d);
    else if (i <= 40) want = d.length ? whole - d[0] : /크기가 모두 같은/.test(text) ? whole / n : /직각이에요/.test(text) ? whole - 90 : whole;
    else if (i <= 60) {
      const fits = q.choices.ko.filter(c => (sum(degrees(c)) === whole) === !text.includes('없는'));
      assert.deepEqual(fits, [marked(q)], q.id);
      continue;
    } else if (three(q) && i <= 70) want = whole - d[0] - d[1];
    else if (i <= 80) want = 180 - d[0] - d[1] + 360 - d[2] - d[3] - d[4];
    else {
      const times = text.match(/(\d)배/), more = /더 커요/.test(text), left = whole - sum(more ? d.slice(0, -1) : d);
      want = more ? (left - d.at(-1)) / 2 : times ? left / (Number(times[1]) + 1) : left / 2;
    }
    assert.equal(marked(q), `${want}°`, q.id);
    if (q.scene) assert.equal(S.answer(q.scene), want, q.id);
    assert.equal(K.size(q.reveal), want, q.id);
    assert.equal(RR.revealAnswer(q.reveal, q), q.answer, q.id);
  }
  if (source) assert.equal(pictures, 88);
});

test('the importer stops at every wrong marked answer, and at a picture whose number is not the one drawn', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_2=<original file>');
  const small = { ...source, questions: source.questions.filter(q => [L7, L8].includes(q.lesson)) };
  for (const q of all) {
    const x = raw(q), was = x.answer;
    x.answer = (was + 1) % 4;
    assert.throws(() => importUnit({ ...small, questions: [x] }, '4-1-U2', [7, 8]), new RegExp(q.id), q.id);
    x.answer = was;
  }
  for (const n of ['L7-001', 'L7-041', 'L7-081', 'L8-001', 'L8-041', 'L8-061', 'L8-081']) {
    const svg = source.images[raw(at(n)).image.ko], printed = svg.match(/>(\d+)°</);
    assert.ok(readFigure(svg), n);
    assert.equal(readFigure(svg.replace(printed[0], `>${Number(printed[1]) + 5}°<`)), null, n); // another number
    assert.equal(readFigure(svg.replace(/(<polygon points=")([\d.]+)/, (m, a, b) => a + (Number(b) + 9))), null, n); // another corner
  }
});

test('the game refuses figures, drawings and scenes that do not lead to the marked answer, or are badly formed', () => {
  for (const q of all) for (let d = 1; d < 4; d++) {
    const wrong = { ...copy(q), answer: (q.answer + d) % 4 };
    if (q.scene) assert.equal(S.problem(wrong), 'answer', q.id);
    assert.notEqual(RR.revealAnswer(q.reveal, wrong), wrong.answer, q.id);
  }
  const bad = (n, f) => { const file = copy(unit); f(file.questions.find(q => q.id === `4-1-U2-${n}`)); return copy(RR.validateLessons(file)).some(line => line.includes(n)); };
  for (const [n, f] of [
    ['L7-001', q => { q.crystal.points[0][0] += 20; }], ['L7-001', q => { q.crystal.points[0] = ['<b>', 1]; }], ['L7-001', q => { q.crystal.points.pop(); }], ['L7-001', q => { q.crystal.marks[0] = '60°'; }], ['L7-001', q => { q.crystal.marks[0] = '<img src=x>'; }], ['L7-001', q => { q.crystal.marks[0] = null; }],
    ['L7-041', q => { q.crystal.square = [1]; }], ['L7-041', q => { q.crystal.square = 'x'; }], ['L7-081', q => { delete q.crystal.out; }], ['L7-081', q => { q.crystal.out[0] = 7; }], ['L7-081', q => { delete q.reveal.out; }],
    ['L7-015', q => { q.reveal.sets[0].angles[0]++; }], ['L7-015', q => { q.reveal.sets[0].angles = ['<b>', 60, 60]; }], ['L7-015', q => { q.reveal.sets[0].ask = [9]; }], ['L7-015', q => { q.reveal.look = '<b>'; }], ['L7-015', q => { q.reveal.sets = []; }],
    ['L7-051', q => { q.reveal.sets[0][0]++; }], ['L7-051', q => { q.reveal.whole = 200; }], ['L8-051', q => { q.reveal.sets.pop(); }],
    ['L7-015', q => { q.scene.parts = [56]; }], ['L7-015', q => { q.scene.whole = 270; }], ['L7-015', q => { q.scene.way = 'x'; }], ['L7-015', q => { delete q.scene.hidden; }], ['L7-015', q => { delete q.scene.bare; }], ['L7-015', q => { q.scene.by = 2; }], ['L7-091', q => { q.scene.by = '3'; }], ['L8-071', q => { delete q.scene.other; }], ['L8-092', q => { q.scene.by += 2; }]]) assert.ok(bad(n, f), `${n} ${f}`);
});

test('the star shards: exact angles, no gap and no overlap, and a gap or an overlap shown where a set does not fit', () => {
  for (const q of all) for (const set of q.reveal.type === 'shards' ? q.reveal.sets : []) {
    const laid = K.lay(set), whole = K.whole(set.angles.length);
    K.measure(K.shape(set.angles)).forEach((v, i) => assert.ok(Math.abs(v - set.angles[i]) < 1e-6, `${q.id} ${i} ${v}`)); // the figure on the card
    laid.forEach((v, i) => { assert.equal(v.size, set.angles[v.corner], q.id); assert.equal(v.at + v.size, i ? laid[i - 1].at : 180, q.id); });
    assert.equal(laid.at(-1).at, 180 - whole, q.id);
    assert.equal(new Set(laid.map(v => v.corner)).size, set.angles.length, q.id);
  }
  // any triangle and any quadrilateral, not only those of the questions
  for (let a = 10; a <= 150; a += 10) for (let b = 10; a + b <= 170; b += 10) K.measure(K.shape([a, b, 180 - a - b])).forEach((v, i) => assert.ok(Math.abs(v - [a, b, 180 - a - b][i]) < 1e-6));
  for (const q of all.filter(q => q.reveal.type === 'fits')) {
    const gaps = q.reveal.sets.map(v => K.pile(v, q.reveal.whole).gap), odd = gaps.filter(v => (v === 0) !== q.question.ko.includes('없는'));
    assert.equal(odd.length, 1, `${q.id} ${gaps}`);
    q.reveal.sets.forEach((v, i) => assert.equal(gaps[i], q.reveal.whole - sum(v), q.id));
  }
});

test('nothing said before the answer gives it away, in both languages', () => {
  for (const q of all) for (const lang of ['ko', 'en']) {
    if (q.crystal) {
      const said = K.describe(q.crystal)[lang];
      assert.deepEqual(degrees(said).sort(), q.crystal.marks.filter(m => /°/.test(m || '')).map(m => parseInt(m, 10)).sort(), `${q.id}: ${said}`); // what is printed, never more
      assert.equal((said.match(lang === 'ko' ? /직각/g : /right angle/g) || []).length, (q.crystal.square || []).length, said);
      assert.doesNotMatch(said, /[{}]|undefined/);
    }
    if (!q.scene) continue;
    const before = S.describe(q.scene, false, q.choices.ko)[lang], open = S.describe(q.scene, true, q.choices.ko)[lang];
    assert.doesNotMatch(before, /\d|[{}]|undefined/, `${q.id}: ${before}`);
    assert.match(open, new RegExp(`(^|\\D)${S.answer(q.scene)}(\\D|$)`), `${q.id}: ${open}`);
    assert.doesNotMatch(open, /[{}]|undefined/, q.id);
    assert.ok(S.secret(q.scene), q.id);
  }
});

test('each planned mistake has its own tip, and no tip tells the answer', () => {
  for (const [n, v, key] of [
    ['L7-001', 115, 'tipStopLine'], ['L7-001', 55, 'tipKnownCorner'], ['L7-001', 125, 'tipOneCorner'], ['L7-041', 135, 'tipStopLine'], ['L7-061', 100, 'tipSaid'], ['L7-071', 75, 'tipPairHalf'], ['L7-081', 100, 'tipInside'],
    ['L7-091', 80, 'tipShare'], ['L7-091', 60, 'tipSmaller'], ['L7-091', 40, 'tipNotSame'], ['L7-092', 92, 'tipShareSame'],
    ['L8-005', 55, 'tipHalfTurn'], ['L8-071', 50, 'tipOneFigure'], ['L8-071', 75, 'tipOneFigure'], ['L8-081', 70, 'tipInside'], ['L8-092', 120, 'tipSmaller'], ['L8-092', 100, 'tipDifference']
  ]) assert.equal(S.tip(at(n), v), key, `${n} ${v}`);
  const seen = new Set();
  for (const q of all) {
    const keys = new Set([q.nudge]);
    if (q.scene) for (let v = 0; v <= 180; v++) if (v !== S.answer(q.scene)) keys.add(S.tip(q, v));
    for (const key of keys) for (const text of [ko[key], en[key]]) {
      assert.ok(text, `${q.id} ${key}`);
      assert.doesNotMatch(text, /\d/, `${q.id} ${key}`); // no number at all, so never the answer
    }
    keys.forEach(key => seen.add(key));
  }
  for (const key of Object.keys(en).filter(k => /^(tipStop|tipHalfTurn|tipSquareToo|tipOneCorner|tipKnownCorner|tipSaid|tipInside|tipPairHalf|tipShare|tipSmaller|tipNotSame|tipDifference|tipOneFigure)/.test(k))) assert.ok(seen.has(key), `${key} is never shown`);
  // a wrong choice that can be fired has a tip of its own, unless it is a slip of up to 10 in the sum. 13 others fit no mistake, or a rare one, and get the general nudge
  const rest = scenes.flatMap(q => q.choices.ko.map(c => parseInt(c, 10)).filter(v => v !== S.answer(q.scene) && v <= 180 && S.tip(q, v) === q.nudge && Math.abs(v - S.answer(q.scene)) > 10).map(v => `${q.id.slice(7)} ${v}`));
  assert.equal(rest.length, 13, rest.join());
});

test('new words are in both languages with the same values, without a long dash; signs and circled marks are spoken as words', () => {
  const values = text => (text.match(/\{\w+\}/g) || []).sort().join(), keys = Object.keys(en).filter(k => /^(crystal|shard|fits|sceneCorner|slingCoachCorner|nudge|tip[A-Z])/.test(k));
  assert.ok(keys.length > 70, keys.length);
  for (const key of keys) {
    assert.ok(ko[key], key);
    assert.equal(values(ko[key]), values(en[key]), key);
    assert.doesNotMatch(ko[key] + en[key], /[\u2013\u2014]/, key);
  }
  for (const q of all) for (const lang of ['ko', 'en']) for (const text of [q.question[lang], q.explanation[lang], ...q.choices[lang], ...(q.crystal ? [K.describe(q.crystal)[lang]] : []), ...(q.scene ? [S.describe(q.scene, true)[lang]] : [])]) assert.doesNotMatch(RR.spokenIn(lang, text), /[㉠-㉭①-④+=×÷]| - |undefined/, `${q.id} ${lang}: ${RR.spokenIn(lang, text)}`);
});

test('places: every hidden tower stands in one place, whatever the answer', () => {
  for (const [W, H] of [[390, 560], [360, 420], [360, 250], [320, 300], [768, 700], [850, 722], [480, 310]]) for (const captain of [false, true])
    assert.equal(new Set(scenes.map(q => { const L = S.layout({ W, H, scene: q.scene, captain, storeys: captain ? 3 : 1 }); return [L.cx, L.cy, L.R].join(); })).size, 1, `${W}x${H} ${captain}`);
});

test('flights: ten questions of the right levels in both lessons', () => {
  for (const list of [seven, eight]) {
    const record = RR.newLessonRecord(), flight = RR.newFlight(record);
    for (let i = 0; i < 10; i++) { const { q } = RR.nextQuestion(list, RR.FLIGHT_LEVELS[i], record, flight); assert.equal(q.level, RR.FLIGHT_LEVELS[i]); assert.equal(q.lesson, list[0].lesson); }
  }
});
