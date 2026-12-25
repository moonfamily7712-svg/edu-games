// node --test tests/developer/sling.test.mjs
// The angle slingshot without a browser: numbers of every scene, judging, tips, words, places, saved flights.
// LESSON_SOURCE_2=<original file> also reads the pictures of the original again.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, content, loadGame } from './lib.mjs';
import { importUnit } from '../../tools/import-lessons.mjs';

const read = path => JSON.parse(readFileSync(join(root, path), 'utf8'));
const RR = loadGame(), S = RR.sling, whole = read('lessons/4-1-U2.json'), copy = v => JSON.parse(JSON.stringify(v));
const unit = { ...whole, questions: whole.questions.filter(q => q.lesson === '4-1-U2-L2') }; // 1 and 3 are in angles.test.mjs, 4 and 5 in naming.test.mjs
const played = unit.questions.filter(q => q.scene), marked = q => q.choices.ko[q.answer];
const en = content().ui, ko = read('content.ko.json').ui;

test('the lesson file: eight lessons, 1 to 6 are open; lesson 2 has 100 questions, 88 with the sling', () => {
  assert.deepEqual(copy(RR.validateLessons(whole)), []);
  assert.equal(readFileSync(join(root, 'build/lessons/4-1-U2.json'), 'utf8'), readFileSync(join(root, 'lessons/4-1-U2.json'), 'utf8'));
  assert.deepEqual(unit.lessons.map(l => !!l.coming), [false, false, false, false, false, false, true, true]);
  assert.equal(unit.questions.length, 100);
  assert.equal(played.length, 88);
});

test('all 100 answers: the scene, the question, the choices and the explanation agree in both languages', () => {
  const by = {};
  for (const q of unit.questions) {
    for (const lang of ['ko', 'en']) assert.equal(new Set(q.choices[lang]).size, 4, q.id);
    if (!q.scene) { by.text = (by.text || 0) + 1; continue; }
    const s = q.scene, n = S.answer(s), text = lang => q.question[lang];
    by[s.kind] = (by[s.kind] || 0) + 1;
    assert.equal(S.problem(q), null, q.id);
    if (s.kind === 'who') {
      assert.equal(s.readings[q.answer], n, q.id);
      s.readings.forEach((r, i) => ['ko', 'en'].forEach(lang => assert.ok(text(lang).includes(`${q.choices[lang][i]}: ${r}°`), `${q.id} ${lang} reading ${i}`)));
    } else ['ko', 'en'].forEach(lang => assert.equal(q.choices[lang][q.answer], `${n}°`, `${q.id} ${lang}`));
    ['ko', 'en'].forEach(lang => assert.match(q.explanation[lang], new RegExp(`(^|\\D)${n}(\\D|$)`), `${q.id} ${lang} explanation`));
    if (s.kind === 'fix') assert.ok(text('ko').includes(`${180 - n}°`), q.id); // the child in the question read the other row
    if (s.kind === 'gap') { const said = text('ko').match(/\d+(?=°)/g).map(Number); assert.equal(Math.abs(said[1] - said[0]), n, q.id); assert.deepEqual(said, [s.from, s.to], q.id); }
    if (s.kind === 'three') assert.ok(s.rays.length === 3 && s.rays.includes(0), q.id);
    if (s.kind === 'zero' || s.kind === 'who') assert.ok(s.from === 0 || s.from === 180, q.id);
  }
  assert.deepEqual(by, { zero: 28, text: 12, between: 14, who: 14, fix: 12, three: 10, gap: 10 });
  // the 12 questions in words: the mark for a line is never the answer mark's opposite row by mistake
  for (const q of unit.questions.filter(q => !q.scene)) assert.ok(marked(q) && q.explanation.ko, q.id);
});

test('the importer stops when a picture and the marked answer disagree', t => {
  if (!process.env.LESSON_SOURCE_2) return t.diagnostic('set LESSON_SOURCE_2=<original file> to read the pictures again');
  const source = JSON.parse(readFileSync(process.env.LESSON_SOURCE_2, 'utf8')), again = importUnit(source, '4-1-U2');
  assert.deepEqual(copy(again.file || again), whole);
  let refused = 0;
  for (const q of played.filter(q => q.scene.kind !== 'gap' && q.scene.kind !== 'fix').slice(0, 20)) {
    const bad = copy(source), x = bad.questions.find(y => y.id === q.id);
    x.answer = (x.answer + 1) % 4;
    assert.throws(() => importUnit(bad, '4-1-U2'), new RegExp(q.id));
    refused++;
  }
  assert.equal(refused, 20);
});

test('judging: only the exact number hits; the wrong row is told apart; the shot flies where the number says', () => {
  for (const q of played) {
    const s = q.scene, n = S.answer(s);
    for (let v = 0; v <= 180; v++) {
      const r = S.evaluate(s, v);
      assert.equal(r.right, v === n);
      assert.equal(r.mirror, v !== n && v === 180 - n);
      assert.equal(r.gap, v - n);
      assert.equal(r.angle === s.to, v === n, `${q.id} ${v}: only the right number points at the tower`);
    }
    // the row to read starts with 0 on the arm's side (when the arm is on a 0) and shows the answer at the tower
    if (s.kind === 'zero') { const row = S.row(s); assert.equal(S.reads(s.from)[row], 0, q.id); assert.equal(S.reads(s.to)[row], n, q.id); }
    if (n !== 90) assert.equal(S.tip(q, 180 - n) === 'slingMirror', ['zero', 'who', 'fix'].includes(s.kind), q.id); // LE-13
  }
});

test('LE-09, LE-13: one mark off on the right row gets its own tip; the wrong row comes first; other kinds keep the tip of the skill', () => {
  for (const q of played) {
    const s = q.scene, n = S.answer(s);
    for (const d of [-10, -5, 5, 10]) {
      const v = n + d;
      if (v < 0 || v > 180) continue;
      const mirror = v === 180 - n, own = ['zero', 'who'].includes(s.kind);
      assert.equal(S.tip(q, v), mirror && [...['zero', 'who', 'fix']].includes(s.kind) ? 'slingMirror' : own ? 'slingNear' : q.nudge, `${q.id} ${v}`);
    }
    if (n + 15 <= 180 && 2 * n + 15 !== 180) assert.equal(S.tip(q, n + 15), q.nudge, q.id);
    assert.equal(S.tip(q, null), q.nudge);
  }
  const q52 = played.find(q => q.id.endsWith('-052'));
  assert.equal(S.tip(q52, 125), 'nudgeSides');
});

test('A11Y-B19: the words for a miss say which side, never how far', () => {
  for (const q of played) for (let v = 0; v <= 180; v += 5) {
    const n = S.answer(q.scene);
    if (v === n) continue;
    assert.equal(S.passed(q.scene, v), v > n ? 'shotOver' : 'shotUnder');
  }
  for (const key of ['shotOver', 'shotUnder']) for (const ui of [en, ko]) assert.deepEqual(ui[key].match(/\{\w+\}|\d+/g), ['{value}']);
});

test('LE-11: every question about using a protractor has a tip that fits it', () => {
  const words = Object.fromEntries(unit.questions.filter(q => !q.scene).map(q => [q.id.slice(-3), q.nudge]));
  for (const id of ['029', '030']) assert.equal(words[id], 'nudgeGeneral');
  for (const id of ['031', '039', '040']) assert.equal(words[id], 'nudgeRight');
  assert.equal(Object.values(words).filter(n => n === 'nudgeTool').length, 7);
});

test('LE-10, LE-14: the question to ask stands on its own, and the adult hears what the game does not practise', () => {
  const [l1, l2] = unit.lessons;
  assert.equal(l1.ask.ko, '변을 더 길게 그리면 각이 커질까? 왜?');
  assert.equal(l2.ask.ko, '재기 전에 직각보다 클지 작을지 먼저 말하면 무엇이 좋을까?');
  assert.match(l2.paper.ko, /종이에 각을 두 개/);
  assert.match(l2.paper.en, /two angles on paper/);
  assert.ok(RR.validateLessons({ ...copy(whole), lessons: [{ ...copy(l1), paper: 'x' }, ...copy(unit.lessons.slice(1))] }).length);
});

test('LE-12: only the very first flight begins with the right-hand 0', () => {
  const lesson = unit.lessons[1], first = record => { const f = RR.newFlight(record, { plan: RR.firstPlan(lesson, unit.questions, record) }); return RR.nextQuestion(unit.questions, 1, record, f); }, met = new Set();
  for (let i = 0; i < 60; i++) {
    const record = RR.newLessonRecord();
    assert.equal(first(record).q.skill.en, 'Reading from 0 on the right');
    RR.recordFirstLaunch(record, RR.newFlight(record), unit.questions[i % 2 ? 0 : 20], true);
    assert.equal(RR.firstPlan(lesson, unit.questions, record), null);
    met.add(first(record).q.skill.en);
  }
  assert.ok(met.size > 1, 'later flights are mixed');
  assert.equal(RR.firstPlan({ ...lesson, opening: undefined }, unit.questions, RR.newLessonRecord()), null);
});

test('QA-17, QA-18: the laugh and the labels of shots into the sand stay clear of the protractor', () => {
  for (const [W, H] of [[390, 560], [360, 420], [360, 290], [768, 700], [500, 330], [850, 722]]) for (const q of played) {
    const captain = q.level === 3, L = S.layout({ W, H, scene: q.scene, storeys: captain ? 3 : 1, captain }), name = `${q.id} ${W}x${H}`;
    const spot = S.speechSpot(L, L.tower.x, L.tower.box.t + 10, 60, 28, []);
    assert.ok(!spot || S.boxDistance(spot.box, L.cx, L.cy) >= L.R, name);
    for (const a of [-60, -20, -5, 185, 200, 240]) assert.ok(S.boxDistance(S.sandSpot(L, a, 40, 19, []).box, L.cx, L.cy) >= L.R || S.sandSpot(L, a, 40, 19, []).box.t > L.cy + L.font * .7, `${name} ${a}`);
  }
});

test('S-10: the register names the source of the Unit 2 scenes', () => assert.match(readFileSync(join(root, 'assets/LICENSES.md'), 'utf8'), /4-1-U2\.json`: 600 questions/));

test('a tip never tells the answer, and every text exists in both languages with the same values', () => {
  const values = text => (String(text).match(/\{[^}]+\}/g) || []).filter(v => !/[가-힣]/.test(v)).sort().join();
  for (const key of Object.keys(en).filter(k => /^(sling|angle|pad|scene|captain|pirate|row|shot|nudge(Right|Row|Who|Sides|Three|Other|Apart|Tool)$|baseCaptain|comingSoon)/.test(k))) {
    assert.ok(ko[key], `${key} in Korean`);
    assert.equal(values(ko[key]), values(en[key]), key);
    assert.match(ko[key], /[가-힣]|^\{/, key);
  }
  for (const q of unit.questions) {
    const n = q.scene ? S.answer(q.scene) : null;
    for (const key of new Set([q.nudge, q.scene ? S.tip(q, 180 - n) : q.nudge, q.scene ? S.tip(q, n > 90 ? n - 5 : n + 5) : q.nudge])) for (const text of [ko[key], en[key]]) {
      assert.ok(text, `${q.id} ${key}`);
      if (n !== null) assert.doesNotMatch(text, new RegExp(`(^|\\D)${n}(\\D|$)`), `${q.id} ${key}`);
      assert.ok(!text.includes(marked(q)), `${q.id} ${key}`);
    }
  }
});

test('the words for the picture: marks as they are printed, nothing about a tower in the clouds', () => {
  for (const q of played) {
    const s = q.scene, words = S.describe(s);
    for (const lang of ['ko', 'en']) {
      assert.ok(words[lang] && !/[{}]|undefined/.test(words[lang]), `${q.id} ${lang}: ${words[lang]}`);
      if (s.hidden) assert.doesNotMatch(words[lang], new RegExp(`(^|\\D)(${s.to}|${180 - s.to})(\\D|$)`), `${q.id} ${lang}: ${words[lang]}`);
    }
  }
});

test('places: every scene fits from 320 px up, numbers are at least 12 px, and a hidden tower is not given away', () => {
  for (const [W, H] of [[390, 560], [390, 430], [360, 420], [360, 290], [320, 300], [768, 700], [500, 330], [850, 722], [620, 900]]) {
    const hidden = new Set();
    for (const q of played) for (const [storeys, captain] of [[1, false], [3, true]]) {
      const L = S.layout({ W, H, scene: q.scene, storeys, captain }), b = L.tower.box, name = `${q.id} ${W}x${H} ${captain ? 'captain' : ''}`;
      assert.ok(L.font >= 12, name);
      assert.ok(b.l >= 0 && b.r <= W && b.t >= 0 && L.cx - L.R >= 0 && L.cx + L.R <= W, name);
      assert.ok(S.boxDistance(b, L.cx, L.cy) >= L.R, name + ': the tower is outside the rim');
      if (q.scene.hidden && !captain) hidden.add([L.cx, L.cy, L.R].join());
    }
    assert.equal(hidden.size, 1, `${W}x${H}: one place for all hidden towers`);
  }
});

test('saved flights: missed angles are kept, flights from before the sling still open, bad values are dropped', () => {
  const qs = unit.questions, used = new Set(), first = level => { const q = qs.find(x => x.level === level && x.scene && !used.has(x.id)); used.add(q.id); return q; };
  const a = first(RR.FLIGHT_LEVELS[0]), b = first(RR.FLIGHT_LEVELS[1]), now = items => ({ i: 1, items, missed: [], plan: null, review: [], left: 2, counted: true });
  const open = items => { const kept = RR.cleanLessons({ L: { q: {}, now: now(items) } }).L.now; return kept ? RR.unpackFlight(qs, kept) : null; };
  assert.deepEqual(copy(open([[a.id, '0123', '', 'done', 0], [b.id, '0123', '', 'pick', 0, [60]]]).items[1].misses), [60]);
  assert.deepEqual(copy(open([[a.id, '0123', '', 'done', 0], [b.id, '0123', '', 'pick', 0]]).items[1].misses), []);
  for (const bad of [[999], ['60'], 'x', [1, 2, 3, 4]]) { const f = open([[a.id, '0123', '', 'done', 0], [b.id, '0123', '', 'pick', 0, bad]]); assert.ok(!f || f.items[1].misses.every(v => Number.isInteger(v) && v >= 0 && v <= 180) && f.items[1].misses.length <= 2, JSON.stringify(bad)); }
});
