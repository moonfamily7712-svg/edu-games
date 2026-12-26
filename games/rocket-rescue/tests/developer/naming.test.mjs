// node --test tests/developer/naming.test.mjs
// Unit 2 Lessons 4 (acute, right, obtuse) and 5 (estimating) without a browser. LESSON_SOURCE_2=<original file> also measures the
// original pictures with its own small ruler and works out every answer again from the question alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, content, loadGame } from './lib.mjs';
import { importUnit } from '../../tools/import-lessons.mjs';

const read = path => JSON.parse(readFileSync(join(root, path), 'utf8')), copy = v => JSON.parse(JSON.stringify(v));
const RR = loadGame(), A = RR.angles, S = RR.sling, unit = read('lessons/4-1-U2.json'), en = content().ui, ko = read('content.ko.json').ui;
RR.uiKo = ko;
const L4 = '4-1-U2-L4', L5 = '4-1-U2-L5', of = l => unit.questions.filter(q => q.lesson === l), all = [...of(L4), ...of(L5)];
const doors = all.filter(q => q.door), scenes = all.filter(q => q.scene), fours = all.filter(q => q.angles), kind = k => scenes.filter(q => q.scene.kind === k);
const marked = q => q.choices.ko[q.answer], source = process.env.LESSON_SOURCE_2 && JSON.parse(readFileSync(process.env.LESSON_SOURCE_2, 'utf8'));
const raw = q => source.questions.find(x => x.id === q.id), picture = q => source.images[raw(q).image.ko];
const tally = (list, f) => list.reduce((o, q) => { const k = f(q); if (k) o[k] = (o[k] || 0) + 1; return o; }, {});

// my own ruler: every line of a picture as { from corner, direction in degrees anticlockwise from the right, length }
const lines = svg => [...svg.matchAll(/M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)/g)].map(m => m.slice(1).map(Number)).map(([x, y, X, Y]) => ({ at: `${x},${y}`, x, y, dir: (Math.atan2(y - Y, X - x) * 180 / Math.PI + 360) % 360, long: Math.hypot(X - x, Y - y) }));
const between = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
const nameOf = v => (Math.abs(v - 90) < .3 ? '직각' : v < 90 ? '예각' : '둔각');

test('the file: 100 questions in each lesson, sound for the game, Hugsby and the captain, the kinds of the design', () => {
  assert.deepEqual(copy(RR.validateLessons(unit)), []);
  assert.deepEqual([of(L4).length, of(L5).length], [100, 100]);
  assert.equal(unit.lessons[3].boss, 'hugsby');
  assert.equal(unit.lessons[4].boss, undefined);
  assert.deepEqual(tally(doors, q => q.door.kind), { size: 14, clock: 14, join: 8 });
  assert.deepEqual(tally(scenes, q => q.scene.kind), { pick: 12, guess: 16, off: 12, back: 10, build: 10 });
  assert.deepEqual(tally(fours, q => q.angles.goal), { under: 5, over: 9, size: 14 });
  assert.deepEqual(tally(all, q => q.reveal?.type), { sort: 12, proof: 14, lines: 12, sets: 3, beside: 9, closest: 14, range: 12 });
  assert.equal(doors.length + scenes.length + fours.length + all.filter(q => q.reveal).length, 200);
  for (const l of unit.lessons.filter(l => !l.coming)) assert.ok(l.ask.ko && l.ask.en);
});

test('question, choices, answer and explanation are those of the original, letter for letter', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_2=<original file>');
  for (const q of all) for (const key of ['id', 'lesson', 'level', 'skill', 'question', 'choices', 'answer', 'explanation']) assert.equal(JSON.stringify(q[key]), JSON.stringify(raw(q)[key]), `${q.id} ${key}`);
  assert.deepEqual(copy(importUnit(copy(source), '4-1-U2').file), unit);
});

test('every answer worked out again from the words of the question', () => {
  let done = 0;
  const num = text => (text.match(/\d+(?=°)/g) || []).map(Number);
  for (const q of all) {
    const n = num(q.question.ko), said = marked(q);
    if (q.door?.kind === 'size') assert.equal(nameOf(n[0]), said, q.id);
    else if (q.door?.kind === 'join') { assert.equal(nameOf(n[0] + n[1]), said, q.id); assert.deepEqual(q.door.parts, n, q.id); }
    else if (q.door?.kind === 'clock') {
      const [, h, m] = q.question.ko.match(/(\d+)시(?: (\d+)분)?/), half = /시 반/.test(q.question.ko) ? 30 : 0, minute = Number(m || half);
      const v = between((h % 12) * 30 + minute / 2, minute * 6);
      assert.equal(nameOf(v), said, q.id); assert.equal(q.door.size, v, q.id);
    } else if (q.scene?.kind === 'pick') {
      const want = q.question.ko.includes('예각') ? '예각' : '둔각', fits = q.choices.ko.filter(c => nameOf(parseInt(c, 10)) === want);
      assert.deepEqual(fits, [said], q.id);
    } else if (q.scene?.kind === 'off') assert.equal(`${Math.abs(n[0] - n[1])}°`, said, q.id);
    else if (q.scene?.kind === 'back') {
      const [first, d1, d2] = n, small = /작았어요/.test(q.question.ko.split('.')[0]), plus = /크게/.test(q.question.ko.split('.')[1]), measured = first + (small ? d1 : -d1);
      assert.equal(`${measured + (plus ? d2 : -d2)}°`, said, q.id); assert.deepEqual(q.scene.parts, [first, measured], q.id);
    } else if (q.scene?.kind === 'build') {
      const times = Number(q.question.ko.match(/각 (\d)개/)[1]), less = /만큼 더 작아/.test(q.question.ko);
      assert.equal(`${n[0] * times + (less ? -n[1] : n[1])}°`, said, q.id);
    } else if (q.reveal?.type === 'sort') {
      const want = q.question.ko.startsWith('예각') ? '예각' : '둔각';
      assert.equal(`${n.filter(v => nameOf(v) === want).length}개`, said, q.id);
    } else if (q.reveal?.type === 'closest') {
      const [size, ...four] = n, off = four.map(v => Math.abs(v - size));
      assert.equal(q.question.ko.split('\n')[1].match(/[가-힣]+(?=:)/g)[off.indexOf(Math.min(...off))], said, q.id); assert.equal(off.filter(v => v === Math.min(...off)).length, 1, q.id);
    } else if (q.reveal?.type === 'range') {
      const fits = q.choices.ko.filter(c => { const [a, b] = num(c); return a < n[0] && n[0] < b; });
      assert.deepEqual(fits, [said], q.id);
    } else continue;
    done++;
  }
  assert.equal(done, 36 + 12 + 32 + 12 + 14 + 12);
});

test('every picture measured again with another ruler gives the marked answer', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_2=<original file>');
  let pictures = 0;
  for (const q of all.filter(q => raw(q).image)) {
    const found = lines(picture(q)).filter(l => l.at !== '220,8' && l.at !== '8,160'), said = marked(q);
    if (q.angles) {
      const sizes = [0, 1, 2, 3].map(i => { const two = found.filter(l => (l.x > 220) + 2 * (l.y > 160) === i); assert.equal(two.length, 2, q.id); return between(two[0].dir, two[1].dir); });
      sizes.forEach((v, i) => assert.ok(Math.abs(v - A.size(q.angles.items[i])) < .3, `${q.id} ${i}: ${v}`));
      const n = Number((q.question.ko.match(/(\d+)°/) || [])[1]), fits = q.angles.goal === 'size' ? sizes.map((v, i) => i).filter(i => Math.abs(sizes[i] - n) < .4) : sizes.map((v, i) => i).filter(i => nameOf(sizes[i]) === (q.angles.goal === 'over' ? '둔각' : '예각'));
      assert.deepEqual(fits.map(i => A.LABELS[i]), [said], q.id);
    } else if (q.door) {
      const [long, short] = found.sort((a, b) => b.long - a.long);
      assert.ok(Math.abs(between(long.dir, short.dir) - q.door.size) < .4, q.id);
      assert.equal(nameOf(between(long.dir, short.dir)), said, q.id);
    } else if (q.reveal) {
      assert.equal(new Set(found.map(l => l.at)).size, 1, q.id);
      const dirs = found.map(l => (l.dir > 350 ? l.dir - 360 : l.dir)), want = q.question.ko.includes('예각') ? '예각' : '둔각';
      const sizes = dirs.flatMap((a, i) => dirs.slice(i + 1).map(b => Math.abs(a - b)));
      assert.equal(`${sizes.filter(v => nameOf(v) === want).length}개`, said, q.id);
      assert.equal(sizes.length, A.allAngles(q.reveal.parts, q.reveal.from).length, q.id);
    } else {
      const v = between(found[0].dir, found[1].dir), four = q.choices.ko.map(c => parseInt(c, 10));
      assert.equal(`${four.sort((a, b) => Math.abs(a - v) - Math.abs(b - v))[0]}°`, said, q.id);
      assert.ok(Math.abs(v - S.answer(q.scene)) < .5, `${q.id}: ${v}`);
    }
    pictures++;
  }
  t.diagnostic(`${pictures} pictures`);
  assert.equal(pictures, 28 + 14 + 12 + 16);
});

test('the importer stops at every wrong marked answer that is tried: one in five of the 200, and all about set squares', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_2=<original file>');
  const sample = all.filter((q, i) => i % 5 === 2 || ['sets', 'beside'].includes(q.reveal?.type));
  for (const q of sample) {
    const x = raw(q), was = x.answer;
    x.answer = (was + 1) % 4;
    assert.throws(() => { const said = RR.validateLessons(importUnit(source, '4-1-U2').file); if (said.length) throw new Error(said.join('\n')); }, new RegExp(q.id), q.id);
    x.answer = was;
  }
  t.diagnostic(`${sample.length} changed answers refused`);
});

test('the game refuses doors, scenes and pictures that do not lead to the marked answer, or are badly formed', () => {
  for (const q of doors) {
    assert.equal(A.doorProblem(q), null, q.id);
    for (let d = 1; d < 4; d++) assert.equal(A.doorProblem({ ...copy(q), answer: (q.answer + d) % 4 }), 'answer', q.id);
  }
  for (const q of scenes) {
    assert.equal(S.problem(q), null, q.id);
    for (let d = 1; d < 4; d++) assert.equal(S.problem({ ...copy(q), answer: (q.answer + d) % 4 }), 'answer', q.id);
  }
  for (const q of all.filter(q => q.reveal)) assert.equal(A.revealAnswer(q.reveal, q), q.answer, q.id);
  const change = (id, f) => { const bad = copy(unit), q = bad.questions.find(x => x.id === id); f(q); return copy(RR.validateLessons(bad)); };
  for (const [id, f] of [['4-1-U2-L4-003', q => { q.door.size = 0; }], ['4-1-U2-L4-003', q => { q.door.size = '<b>'; }], ['4-1-U2-L4-053', q => { q.door.clock = [3, 0]; }], ['4-1-U2-L4-053', q => { delete q.image; }], ['4-1-U2-L4-093', q => { q.door.parts = [40, 40]; }],
    ['4-1-U2-L4-003', q => { q.scene = {}; }], ['4-1-U2-L5-017', q => { q.scene.est = 7; }], ['4-1-U2-L5-081', q => { q.scene.parts = [170, 20]; }], ['4-1-U2-L5-091', q => { q.scene.parts = [30, 2]; }], ['4-1-U2-L4-029', q => { q.scene.readings[0] = 20; }], ['4-1-U2-L4-067', q => { q.reveal.key = 'constructor'; }], ['4-1-U2-L5-041', q => { q.reveal.said = [1, 2, 3]; }]]) assert.ok(change(id, f).length, `${id} ${f}`);
});

test('nothing said before the answer gives it away, in both languages', () => {
  for (const q of scenes) {
    const s = q.scene, n = S.answer(s), said = S.describe(s, false, q.choices.ko);
    for (const lang of ['ko', 'en']) {
      assert.doesNotMatch(said[lang], /[{}]|undefined|정답/, q.id);
      if (s.kind === 'guess') assert.doesNotMatch(said[lang], /°|degree|\d도|예각|둔각|acute|obtuse/, `${q.id}: ${said[lang]}`);
      else if (s.kind === 'off') assert.doesNotMatch(said[lang], new RegExp(`(차|difference)[^.]*(^|\\D)${n}°`), q.id);
      else assert.doesNotMatch(said[lang], new RegExp(`(^|\\D)(${s.to}|${180 - s.to}|${n})°?(\\D|$)|예각|둔각|acute|obtuse`), `${q.id}: ${said[lang]}`);
      const open = S.describe(s, true, q.choices.ko)[lang];
      assert.doesNotMatch(open, /[{}]|undefined/, q.id);
      if (s.kind !== 'pick') assert.match(open, new RegExp(`(^|\\D)${s.kind === 'off' ? n : s.kind === 'guess' ? n : s.to}(\\D|$)`), `${q.id}: ${open}`);
    }
    if (s.kind === 'guess') { // the clock words alone lead to the best estimate
      const [a, b] = said.en.match(/minute (\d+)/g).map(v => Number(v.slice(7))), gap = between(a * 6, b * 6);
      assert.equal([...s.readings].sort((x, y) => Math.abs(x - gap) - Math.abs(y - gap))[0], n, `${q.id} ${gap}`);
    }
  }
  for (const text of [ko.doorScene, en.doorScene]) assert.doesNotMatch(text, /\d°(?<!90°)|예각|둔각|acute|obtuse/);
});

test('clock pictures are told by their hands, never by the name or the size of the angle', () => {
  for (const q of doors.filter(q => q.door.kind === 'clock')) for (const lang of ['ko', 'en']) {
    assert.ok(q.alt[lang].length > 12, q.id);
    assert.doesNotMatch(q.alt[lang], /[{}]|°|예각|직각|둔각|acute|right angle|obtuse/, `${q.id}: ${q.alt[lang]}`);
  }
  for (const q of all.filter(q => q.reveal?.type === 'lines')) for (const lang of ['ko', 'en']) assert.doesNotMatch(q.alt[lang], /[{}]|undefined|예각|둔각|acute|obtuse|정답/, `${q.id}: ${q.alt[lang]}`);
});

test('a tip never tells the answer', () => {
  for (const q of all) {
    const n = q.scene ? S.answer(q.scene) : null, tips = new Set([q.nudge]);
    if (q.scene) (q.scene.readings || Array.from({ length: 37 }, (_, i) => i * 5)).forEach(v => { if (v !== n) tips.add(S.tip(q, v)); });
    for (const key of tips) for (const [lang, text] of [['ko', ko[key]], ['en', en[key]]]) {
      assert.ok(text, `${q.id} ${key}`);
      if (!/^[①-④]$/.test(marked(q)) && !q.door) assert.ok(!text.includes(q.choices[lang][q.answer]), `${q.id} ${key}`);
      if (q.door) assert.doesNotMatch(text, /예각|둔각|acute|obtuse/, `${q.id} ${key}`);
      if (n !== null) assert.doesNotMatch(text, new RegExp(`(^|\\D)${n}(\\D|$)`), `${q.id} ${key}`);
    }
  }
  for (const q of kind('off')) for (let v = 5; v <= 180; v += 5) if (q.scene.from + v > 180) { assert.equal(S.tip(q, v), 'offPast', q.id); assert.equal(S.angle(q.scene, v), 180); }
  for (const q of scenes) assert.equal(S.secret(q.scene), q.scene.kind !== 'guess', q.id); // QA-33: every tower in the clouds
});

test('new words are there in both languages with the same values, and have no long dash', () => {
  const values = text => (String(text).match(/\{[^}]+\}/g) || []).filter(v => !/[가-힣]/.test(v)).sort().join();
  assert.deepEqual(Object.keys(en).filter(k => !(k in ko)), Object.keys(content().ui).filter(k => !(k in ko)));
  const keys = Object.keys(en).filter(k => /^(door|acute|right|obtuse|guess|off|about|scene|tag|nudge|sort|proof|lines|sets|beside|half|closest|range|slingCoach|slingFirst|pickGroup)/.test(k));
  assert.ok(keys.length > 80, keys.length);
  for (const key of keys) {
    assert.ok(ko[key], `${key} in Korean`);
    assert.equal(values(ko[key]), values(en[key]), key);
  }
  for (const [key, text] of [...Object.entries(ko), ...Object.entries(en)]) assert.doesNotMatch(String(text), /[\u2013\u2014]/, key);
});

test('read aloud: labels become numbers in all 200 explanations and choices, no sign is left over', () => {
  for (const q of all) for (const lang of ['ko', 'en']) for (const text of [q.explanation[lang], ...q.choices[lang]]) assert.doesNotMatch(RR.spokenIn(lang, text), /[①-④>]/, `${q.id} ${lang}`);
});

test('places: a hidden tower stands in one place; the angles to estimate and their labels stay in the picture', () => {
  for (const [W, H] of [[390, 560], [360, 420], [320, 300], [768, 700], [850, 722]]) {
    const places = {};
    for (const q of scenes) {
      const L = S.layout({ W, H, scene: q.scene });
      if (q.scene.hidden) (places[q.scene.kind] ||= new Set()).add([L.cx, L.cy, L.R].join());
      else assert.ok(L.tower.box.l >= 0 && L.tower.box.r <= W && L.tower.box.t >= -2, `${q.id} ${W}x${H}`);
    }
    for (const k in places) assert.equal(places[k].size, 1, `${k} ${W}x${H}`);
  }
});

test('flights: ten questions of the right levels; the words of the door stay in the order of the file', () => {
  for (const l of [L4, L5]) {
    const record = RR.newLessonRecord(), flight = RR.newFlight(record);
    for (let i = 0; i < 10; i++) { const { q } = RR.nextQuestion(of(l), RR.FLIGHT_LEVELS[i], record, flight); assert.equal(q.level, RR.FLIGHT_LEVELS[i]); assert.equal(q.lesson, l); }
  }
  for (const q of doors) assert.deepEqual(copy(RR.choiceOrder(q, Math.random)), [0, 1, 2, 3], q.id);
  for (const q of fours) assert.equal(copy(RR.choiceOrder(q, Math.random)).map(i => q.choices.ko[i]).join(''), '①②③④', q.id);
});
