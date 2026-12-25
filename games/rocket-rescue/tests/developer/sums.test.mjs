// node --test tests/developer/sums.test.mjs
// Unit 2 Lesson 6 (sums and differences of angles) and the words, tips and scenes that Lessons 7 and 8 will share, without a browser.
// LESSON_SOURCE_2=<original file> also measures the original pictures with its own small ruler and compares every word.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, content, loadGame } from './lib.mjs';
import { importUnit } from '../../tools/import-lessons.mjs';
import { readSplit } from '../../tools/sling-scenes.mjs';

const read = path => JSON.parse(readFileSync(join(root, path), 'utf8')), copy = v => JSON.parse(JSON.stringify(v));
const RR = loadGame(), A = RR.angles, S = RR.sling, unit = read('lessons/4-1-U2.json'), en = content().ui, ko = read('content.ko.json').ui;
RR.uiKo = ko;
const L6 = '4-1-U2-L6', all = unit.questions.filter(q => q.lesson === L6), scenes = all.filter(q => q.scene), at = n => all.find(q => q.id === `${L6}-${n}`);
const source = process.env.LESSON_SOURCE_2 && JSON.parse(readFileSync(process.env.LESSON_SOURCE_2, 'utf8')), raw = q => source.questions.find(x => x.id === q.id);
const num = q => (q.question.ko.match(/\d+(?=°)/g) || []).map(Number), marked = q => q.choices.ko[q.answer];

test('the file: 100 questions, 90 with the sling and 10 with moons, the kinds of the design, the captain at the end', () => {
  assert.deepEqual(copy(RR.validateLessons(unit)), []);
  assert.equal(all.length, 100);
  const lesson = unit.lessons[5];
  assert.ok(!lesson.coming && !lesson.boss && lesson.ask.ko && lesson.ask.en && lesson.paper.ko);
  const kind = (a, b) => [...new Set(all.slice(a - 1, b).map(q => [q.scene?.kind, q.scene?.step, !!q.scene?.list, !!q.scene?.thing].join()))];
  assert.deepEqual(kind(1, 14), ['join,1,false,false']);
  assert.deepEqual(kind(15, 28), ['inside,1,false,false']);
  assert.deepEqual(kind(29, 40), ['fill,5,false,false']);
  assert.deepEqual(kind(41, 50), ['fill,1,false,false']);
  assert.deepEqual(kind(51, 60), ['fill,5,false,false']);
  assert.deepEqual(kind(61, 70).sort(), ['inside,5,true,false', 'join,5,true,false']);
  assert.deepEqual(kind(71, 80).sort(), ['inside,5,false,true', 'join,5,false,true']);
  assert.deepEqual(kind(91, 100), ['overlap,5,false,false']);
  assert.ok(all.slice(80, 90).every(q => ['combine', 'cannot'].includes(q.reveal.type)));
  assert.ok(scenes.every(q => q.scene.bare && q.image === null && (q.scene.kind === 'fill') === !q.scene.hidden));
});

test('question, choices, answer and explanation are those of the original, letter for letter; Lessons 1 to 5 come out of the importer as before', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_2=<original file>');
  for (const q of all) for (const key of ['id', 'lesson', 'level', 'skill', 'question', 'choices', 'answer', 'explanation']) assert.equal(JSON.stringify(q[key]), JSON.stringify(raw(q)[key]), `${q.id} ${key}`);
  const five = importUnit(copy(source), '4-1-U2', [1, 2, 3, 4, 5]).file;
  assert.deepEqual(five.questions, unit.questions.filter(q => q.lesson < L6));
  assert.deepEqual(five.images, unit.images);
  assert.deepEqual(copy(importUnit(copy(source), '4-1-U2').file), unit);
});

test('every answer worked out again: from the words, and from the pictures with another ruler', t => {
  let pictures = 0;
  const makes = new Set([30, 60, 90].flatMap(a => [45, 90].flatMap(b => [a + b, Math.abs(a - b)])));
  makes.delete(0);
  assert.deepEqual([...new Set(copy(A.MADE).map(m => m.size))].sort((a, b) => a - b), [...makes].sort((a, b) => a - b));
  for (const q of all) {
    const n = num(q), text = q.question.ko, i = Number(q.id.slice(-3));
    let want;
    if (i <= 14) want = n[0] + n[1];
    else if (i <= 28) want = n[0] - n[1];
    else if (i <= 60) {
      if (!source) continue;
      const lines = [...source.images[raw(q).image.ko].matchAll(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g)].map(m => m.slice(1).map(Number)), turns = lines.map(([x, y, X, Y]) => Math.atan2(y - Y, X - x) * 180 / Math.PI).sort((a, b) => a - b);
      const gaps = turns.slice(1).map((v, k) => v - turns[k]), printed = [...source.images[raw(q).image.ko].matchAll(/>(\d+)°</g)].map(m => Number(m[1]));
      want = (i <= 40 || i > 50 ? 180 : 90) - printed.reduce((a, b) => a + b);
      assert.ok(gaps.some(v => Math.abs(v - want) < .1), q.id);
      assert.deepEqual(copy(q.scene.parts), printed, q.id);
      q.scene.rays.forEach((v, k) => assert.ok(Math.abs(v - turns[k]) < .1, q.id));
      pictures++;
    } else if (i <= 70) want = text.includes('합') ? Math.max(...n) + Math.min(...n) : Math.max(...n) - Math.min(...n);
    else if (i <= 80) want = text.includes('오므렸') ? n[0] - n[1] : n[0] + n[1];
    else if (i <= 90) {
      const fits = q.choices.ko.filter(c => makes.has(parseInt(c, 10)) === !text.includes('없는'));
      assert.deepEqual(fits, [marked(q)], q.id);
      continue;
    } else want = n[0] + n[1] - n[2];
    assert.equal(marked(q), `${want}°`, q.id);
    if (q.scene) assert.equal(S.answer(q.scene), want, q.id);
  }
  t.diagnostic(`${pictures} pictures`);
});

test('the importer stops at every wrong marked answer, and at a picture whose number is not the one drawn', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_2=<original file>');
  const small = { ...source, questions: source.questions.filter(q => q.lesson === L6) };
  for (const q of all) {
    const x = raw(q), was = x.answer;
    x.answer = (was + 1) % 4;
    assert.throws(() => { const said = copy(RR.validateLessons(importUnit(small, '4-1-U2', [6]).file)); if (said.length) throw new Error(said.join('\n')); }, new RegExp(q.id), q.id);
    x.answer = was;
  }
  const svg = source.images[raw(at('029')).image.ko];
  assert.ok(readSplit(svg));
  assert.equal(readSplit(svg.replace('>85°<', '>75°<')), null);
  assert.equal(readSplit(svg.replace('㉠', '95°')), null);
  assert.equal(readSplit(svg.replace('L30 170', 'L30 160')), null);
});

test('the game refuses scenes that do not lead to the marked answer, or are badly formed', () => {
  for (const q of scenes) {
    assert.equal(S.problem(q), null, q.id);
    for (let d = 1; d < 4; d++) assert.equal(S.problem({ ...copy(q), answer: (q.answer + d) % 4 }), 'answer', q.id);
  }
  for (const q of all.filter(q => q.reveal)) {
    assert.equal(RR.revealAnswer(q.reveal, q), q.answer, q.id);
    assert.notEqual(RR.revealAnswer(q.reveal, { ...q, question: { ko: q.question.ko.replace(/만들 수 (있|없)는/, m => (m.includes('있') ? '만들 수 없는' : '만들 수 있는')) } }), q.answer, q.id);
  }
  const change = (n, f) => { const q = copy(at(n)); f(q.scene); return S.problem(q); };
  for (const [n, f] of [['001', s => { s.bare = 1; }], ['001', s => { s.thing = '<b>'; }], ['001', s => { s.parts = [100, 100]; }], ['029', s => { s.parts = [80]; }], ['029', s => { s.rays = [0, 85, 170]; }], ['029', s => { delete s.bare; }], ['029', s => { s.hidden = true; }],
    ['051', s => { s.parts.reverse(); }], ['061', s => { s.list = [1, 2, 3, 4]; }], ['061', s => { s.list = 'x'; }], ['071', s => { delete s.bare; }], ['091', s => { s.parts = [100, 80]; }], ['091', s => { s.parts = [100, 80, 90]; }], ['091', s => { s.thing = 'book'; }]]) assert.ok(change(n, f), `${n} ${f}`);
});

test('nothing said before the answer gives it away, in both languages', () => {
  for (const q of scenes) for (const lang of ['ko', 'en']) {
    const s = q.scene, n = S.answer(s), said = S.describe(s, false, q.choices.ko)[lang], open = S.describe(s, true, q.choices.ko)[lang];
    const known = s.kind === 'fill' ? s.parts : [];
    assert.doesNotMatch(said, /[{}]|undefined|정답/, q.id);
    assert.deepEqual((said.match(/\d+/g) || []).map(Number), copy(known), `${q.id}: ${said}`); // only the numbers that are printed
    assert.match(open, new RegExp(`(^|\\D)${n}(\\D|$)`), `${q.id}: ${open}`);
    assert.doesNotMatch(open, /[{}]|undefined/, q.id);
    assert.equal(S.secret(s), s.kind !== 'fill', q.id);
  }
});

test('each planned mistake has its own tip, and no tip tells the answer', () => {
  const tip = (n, v) => S.tip(at(n), v);
  assert.equal(tip('001', 63), 'tipTaken'); // 119 - 56
  assert.equal(tip('020', 170), 'tipAdded'); // 143 + 27
  assert.equal(tip('029', 5), 'tipStraight'); // 90 - 85
  assert.equal(tip('030', 5), 'tipStraight'); // 95 - 90
  assert.equal(tip('029', 85), 'tipKnown');
  assert.equal(tip('041', 156), 'tipSquare'); // 180 - 24
  assert.equal(tip('051', 135), 'tipAddedOnly'); // 85 + 50
  assert.equal(tip('051', 95), 'tipOneLeft'); // 180 - 85
  assert.equal(tip('062', 170), 'tipAdded');
  assert.equal(tip('063', 110), 'tipTaken');
  assert.equal(tip('071', 75), 'tipAdded');
  assert.equal(tip('091', 60), 'tipRest'); // 160 - 100
  assert.equal(tip('098', 160), 'tipTwice');
  assert.equal(tip('001', 165), 'nudgeAddAngles');
  let own = 0;
  for (const q of all) {
    const n = q.scene ? S.answer(q.scene) : null, keys = new Set([q.nudge]);
    if (q.scene) for (let v = 0; v <= 180; v++) if (v !== n) keys.add(S.tip(q, v));
    own += keys.size > 1;
    for (const key of keys) for (const text of [ko[key], en[key]]) {
      assert.ok(text, `${q.id} ${key}`);
      assert.doesNotMatch(text, /\d/, `${q.id} ${key}`); // no number at all, so never the answer
    }
  }
  assert.equal(own, 78); // in the other 12 the planned mistake (a sum past 180) cannot be fired
});

test('new words are in both languages with the same values, without a long dash; signs and circled marks are spoken as words', () => {
  const values = text => (text.match(/\{\w+\}/g) || []).sort().join(), keys = Object.keys(en).filter(k => /^(sceneBare|sceneFill|sceneOverlap|fill|slingCoachSum|slingCoachFill|nudge|tip[A-Z]|biggest|smallest|ends|thing|overlap|made|cannot)/.test(k));
  assert.ok(keys.length > 50, keys.length);
  for (const key of keys) {
    assert.ok(ko[key], key);
    assert.equal(values(ko[key]), values(en[key]), key);
    assert.doesNotMatch(ko[key] + en[key], /[\u2013\u2014]/, key);
  }
  for (const q of all) for (const lang of ['ko', 'en']) for (const text of [q.question[lang], q.explanation[lang], ...q.choices[lang], S.describe(q.scene || scenes[0].scene, true)[lang]]) assert.doesNotMatch(RR.spokenIn(lang, text), /[㉠-㉭①-④+=]| - |undefined/, `${q.id} ${lang}: ${RR.spokenIn(lang, text)}`);
  assert.match(RR.spokenIn('ko', at('016').question.ko), /163° 빼기 71°/);
  assert.match(RR.spokenIn('ko', at('029').question.ko), /기역은 몇 도/);
  assert.match(RR.spokenIn('en', at('029').question.en), /is the marked angle\?/);
  assert.match(RR.spokenIn('en', at('016').question.en), /163° minus 71°/);
});

test('places: hidden towers stand in one place, the others inside the scene', () => {
  for (const [W, H] of [[390, 560], [360, 420], [360, 250], [320, 300], [768, 700], [850, 722], [480, 310]]) for (const captain of [false, true]) {
    const places = new Set();
    for (const q of scenes) {
      const L = S.layout({ W, H, scene: q.scene, captain, storeys: captain ? 3 : 1 });
      if (q.scene.hidden) places.add([L.cx, L.cy, L.R].join());
      else if (H > 260) assert.ok(L.tower.box.l >= 0 && L.tower.box.r <= W + 1 && L.tower.box.t >= -2, `${q.id} ${W}x${H} ${captain} ${JSON.stringify(L.tower.box)}`);
    }
    assert.equal(places.size, 1, `${W}x${H} ${captain}: ${[...places]}`);
  }
});

test('flights: ten questions of the right levels', () => {
  const record = RR.newLessonRecord(), flight = RR.newFlight(record);
  for (let i = 0; i < 10; i++) { const { q } = RR.nextQuestion(all, RR.FLIGHT_LEVELS[i], record, flight); assert.equal(q.level, RR.FLIGHT_LEVELS[i]); assert.equal(q.lesson, L6); }
});
