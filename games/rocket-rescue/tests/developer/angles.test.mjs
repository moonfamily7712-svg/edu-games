// node --test tests/developer/angles.test.mjs
// Unit 2 Lessons 1 and 3 without a browser. LESSON_SOURCE_2=<original file> also measures the original pictures again,
// with its own small ruler, not with the reader of the importer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, content, loadGame } from './lib.mjs';
import { importUnit } from '../../tools/import-lessons.mjs';

const read = path => JSON.parse(readFileSync(join(root, path), 'utf8')), copy = v => JSON.parse(JSON.stringify(v));
const RR = loadGame(), A = RR.angles, S = RR.sling, unit = read('lessons/4-1-U2.json'), en = content().ui, ko = read('content.ko.json').ui;
RR.uiKo = ko;
const L1 = '4-1-U2-L1', L3 = '4-1-U2-L3', of = l => unit.questions.filter(q => q.lesson === l), fours = [...of(L1), ...of(L3)].filter(q => q.angles), scenes = of(L3).filter(q => q.scene);
const marked = q => q.choices.ko[q.answer], source = process.env.LESSON_SOURCE_2 && JSON.parse(readFileSync(process.env.LESSON_SOURCE_2, 'utf8'));
const lineup = q => copy(q.choices.ko).map(A.label);
const raw = q => source.questions.find(x => x.id === q.id);

// my own ruler: groups the lines of a picture by their corner and gives the opening in degrees
function openings(svg) {
  const byCorner = {};
  for (const [, x1, y1, x2, y2] of svg.matchAll(/M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)/g)) (byCorner[`${x1},${y1}`] ||= []).push([x2 - x1, y1 - y2]);
  return Object.entries(byCorner).filter(([, v]) => v.length > 1).map(([at, v]) => {
    const [[ax, ay], [bx, by]] = [v[0], v.at(-1)];
    return { at: at.split(',').map(Number), rays: v.length, open: Math.acos((ax * bx + ay * by) / Math.hypot(ax, ay) / Math.hypot(bx, by)) * 180 / Math.PI };
  });
}

test('the file: 100 questions in each open lesson, sound for the game, boss and kinds of question', () => {
  assert.deepEqual(copy(RR.validateLessons(unit)), []);
  assert.deepEqual([L1, '4-1-U2-L2', L3].map(l => of(l).length), [100, 100, 100]);
  assert.equal(unit.lessons[0].boss, 'hungry');
  assert.deepEqual([fours.filter(q => q.lesson === L1).length, fours.filter(q => q.lesson === L3).length, scenes.length], [54, 16, 74]);
  const goals = {}, kinds = {}, after = {};
  fours.forEach(q => { goals[q.angles.goal] = (goals[q.angles.goal] || 0) + 1; });
  scenes.forEach(q => { kinds[q.scene.kind] = (kinds[q.scene.kind] || 0) + 1; });
  [...of(L1), ...of(L3)].filter(q => q.reveal).forEach(q => { after[q.reveal.type] = (after[q.reveal.type] || 0) + 1; });
  assert.deepEqual(kinds, { dot: 24, fix: 15, more: 15, join: 10, inside: 10 });
  assert.deepEqual(after, { fans: 8, clocks: 10, pair: 10, count: 10, steps: 10 });
  assert.equal(Object.values(goals).reduce((a, b) => a + b), 70);
  for (const text of unit.lessons.filter(l => !l.coming)) assert.ok(text.ask.ko && text.ask.en);
});

test('question, choices, answer and explanation are those of the original, letter for letter; lesson 2 has not changed', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_2=<original file>');
  for (const q of unit.questions) for (const key of ['id', 'lesson', 'level', 'skill', 'question', 'choices', 'answer', 'explanation']) assert.equal(JSON.stringify(q[key]), JSON.stringify(raw(q)[key]), `${q.id} ${key}`);
  assert.deepEqual(copy(importUnit(copy(source), '4-1-U2').file), unit);
});

test('every picture measured again with another ruler gives the angles of the game and the marked answer', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_2=<original file>');
  let pictures = 0;
  for (const q of fours) {
    const o = openings(source.images[raw(q).image.ko]), sizes = [0, 1, 2, 3].map(i => o.find(v => (v.at[0] > 220) + 2 * (v.at[1] > 160) === i).open);
    sizes.forEach((v, i) => assert.ok(Math.abs(v - A.size(q.angles.items[i])) < .2, `${q.id} ${i}: ${v}`));
    const order = [0, 1, 2, 3].sort((a, b) => sizes[b] - sizes[a]), { goal, size } = q.angles;
    if (goal === 'order') assert.equal(order.map(i => A.LABELS[i]).join(', '), marked(q), q.id);
    else {
      const right = { max: () => order[0], min: () => order[3], second: () => order[1], over: () => sizes.findIndex(v => v > 90.5), under: () => sizes.findIndex(v => v < 89.5), size: () => sizes.findIndex(v => Math.abs(v - size) < .2) }[goal]();
      assert.equal(A.LABELS[right], marked(q), q.id);
      if (goal === 'over') assert.equal(sizes.filter(v => v > 90.5).length, 1, q.id);
      if (goal === 'under') assert.equal(sizes.filter(v => v < 89.5).length, 1, q.id);
      if (goal === 'size') assert.equal(sizes.filter(v => Math.abs(v - size) < .2).length, 1, q.id);
    }
    pictures++;
  }
  for (const q of of(L1).filter(q => q.reveal?.type === 'fans')) {
    for (const lang of ['ko', 'en']) assert.deepEqual(openings(source.images[raw(q).image[lang]]).sort((a, b) => a.at[0] - b.at[0]).map(v => v.rays - 1), q.reveal.pieces, q.id);
    const [a, b] = q.reveal.pieces;
    assert.ok(marked(q) === (a === b ? '두 각의 크기는 같아요' : `${a > b ? '가' : '나'}가 조각 ${Math.abs(a - b)}개만큼 더 커요`), q.id);
    pictures++;
  }
  for (const q of of(L1).filter(q => q.reveal?.type === 'count')) {
    const [fan] = openings(source.images[raw(q).image.ko]);
    assert.equal(fan.rays - 1, q.reveal.small, q.id);
    assert.equal(marked(q), `${q.reveal.small - q.reveal.group + 1}개`, q.id);
    pictures++;
  }
  for (const q of scenes.filter(q => q.scene.kind === 'dot')) {
    const wanted = Number(q.question.ko.match(/(\d+)°인/)[1]), n = q.choices.ko.indexOf(marked(q));
    assert.equal(q.scene.readings[n], wanted, q.id);
    assert.equal(q.scene.readings.filter(v => v === wanted).length, 1, q.id);
    pictures++;
  }
  t.diagnostic(`${pictures} pictures`);
  assert.equal(pictures, 70 + 8 + 10 + 24);
});

test('the importer stops at a wrong marked answer: one in six of the four-angle, dot, number and reveal questions', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_2=<original file>');
  const all = [...of(L1), ...of(L3)].filter(q => q.angles || q.scene || q.reveal), sample = all.filter((q, i) => i % 6 === 0);
  for (const q of sample) {
    const x = source.questions.find(y => y.id === q.id), was = x.answer;
    x.answer = (was + 1) % 4;
    // what the command does: import, check, and write only when there is nothing to say
    assert.throws(() => { const said = RR.validateLessons(importUnit(source, '4-1-U2').file); if (said.length) throw new Error(said.join('\n')); }, new RegExp(q.id), q.id);
    x.answer = was;
  }
  t.diagnostic(`${sample.length} changed answers refused`);
});

test('the game refuses a lesson whose four angles do not give the marked answer', () => {
  for (const q of fours) {
    for (let d = 1; d < 4; d++) assert.equal(A.problem({ ...copy(q), answer: (q.answer + d) % 4 }), 'answer', q.id);
    assert.equal(A.problem(q), null, q.id);
  }
  const bad = copy(unit), q = bad.questions.find(x => x.angles);
  q.angles.items[0].b[0] = 'x';
  assert.ok(RR.validateLessons(bad).length);
});

test('A11Y-D01: the clock words alone give the answer and the full order; they never say wide, narrow, degrees or the answer', () => {
  const gapOf = text => { const [, a, b] = text.match(/minute (\d+) .*minute (\d+) /).map(Number); return (a - b + 60) % 60; };
  for (const q of fours) {
    const kind = A.kind(q.angles), said = A.describe(q.angles.items, kind), gaps = copy(said.map(s => gapOf(s.en))), size = i => A.size(q.angles.items[i]);
    said.forEach((s, i) => {
      for (const lang of ['ko', 'en']) {
        assert.doesNotMatch(s[lang], /[{}]|undefined|°|degree|\bwide|narrow|biggest|smallest|넓|좁|각도|정답|가장/, q.id);
        assert.deepEqual(s[lang].match(/\d+/g).map(Number).sort(), s.en.match(/\d+/g).map(Number).sort());
      }
      assert.ok(Math.abs(gaps[i] * 6 - size(i)) <= 6, `${q.id} ${i}`);
    });
    const { goal } = q.angles, order = [0, 1, 2, 3].sort((a, b) => gaps[b] - gaps[a]), right = goal === 'order' ? null : lineup(q)[q.answer];
    if (goal === 'order') assert.equal(order.map(i => A.LABELS[i]).join(', '), marked(q), q.id);
    if (['max', 'second', 'min', 'order'].includes(goal)) assert.equal(new Set(gaps).size, 4, `${q.id}: four different gaps ${gaps}`);
    if (goal === 'max') assert.equal(order[0], right, q.id);
    if (goal === 'second') assert.equal(order[1], right, q.id);
    if (goal === 'min') assert.equal(order[3], right, q.id);
    if (goal === 'over') assert.deepEqual([0, 1, 2, 3].filter(i => gaps[i] > 15), [right], q.id);
    if (goal === 'under') assert.deepEqual([0, 1, 2, 3].filter(i => gaps[i] < 15), [right], q.id);
    if (goal === 'size') assert.equal([0, 1, 2, 3].sort((a, b) => Math.abs(gaps[a] * 6 - q.angles.size) - Math.abs(gaps[b] * 6 - q.angles.size))[0], right, q.id);
  }
});

test('A11Y-D04: every angle with its Muncher fits the same drawing area at the same scale', () => {
  for (const q of fours) q.angles.items.forEach((v, i) => {
    const c = A.corner(v);
    assert.ok(c.w <= A.AREA[0] && c.h <= A.AREA[1], `${q.id} ${i}: ${c.w | 0} x ${c.h | 0}`);
    assert.ok(A.BODY.r <= 38 && A.BODY.r < Math.min(v.a[1], v.b[1]));
  });
});

test('A11Y-D08: badges on the overlaid angles never touch, on a small phone and on a desktop', () => {
  for (const q of fours.filter(q => A.kind(q.angles) === 'muncher')) for (const k of [.9, 1.2, 2.2]) {
    const s = A.overlap(q.angles.items, k);
    s.forEach((a, i) => s.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 25.9, q.id)));
  }
});

test('A11Y-D03: the words for the dots name both rows for every dot, never the row to use or the answer', () => {
  for (const q of scenes.filter(q => q.scene.kind === 'dot')) {
    const said = S.describe(q.scene, false, q.choices.ko), dots = S.dots(q.scene, q.choices.ko), n = S.answer(q.scene);
    assert.deepEqual(copy(dots.map(d => d.n)), [1, 2, 3, 4]);
    for (const lang of ['ko', 'en']) {
      assert.doesNotMatch(said[lang], /[{}]|undefined|starts|시작|정답/, q.id);
      const numbers = said[lang].match(/\d+/g).map(Number).slice(-12);
      dots.forEach((d, i) => { assert.deepEqual(numbers.slice(i * 3, i * 3 + 3), [d.n, d.at, 180 - d.at], q.id); });
    }
    assert.ok(dots.every(d => d.at >= 15 && d.at <= 165));
    assert.equal(dots.find(d => d.value === n).n, A.label(marked(q)) + 1, q.id);
    // a dot on the wrong row gets its own question; every other miss the tip of the skill
    for (const v of q.scene.readings) if (v !== n) assert.ok(['dotTip', q.nudge].includes(S.tip(q, v)), q.id);
    if (q.scene.readings.includes(180 - n) && n !== 90) assert.equal(S.tip(q, 180 - n), 'dotTip', q.id);
  }
});

test('A11Y-D06 and numbers with the sling: the answer of the plan, words that keep the tower secret, a total past 180 is told apart', () => {
  for (const q of scenes.filter(q => q.scene.kind !== 'dot')) {
    const s = q.scene, n = S.answer(s), numbers = q.question.ko.match(/\d+(?=°)/g).map(Number);
    const plan = { fix: v => 180 - v[0], more: ([a, b]) => a - b, join: ([a, b]) => a + b, inside: ([a, b]) => a - b }[s.kind](numbers);
    assert.equal(marked(q), `${plan}°`, q.id);
    assert.equal(n, plan, q.id);
    for (const lang of ['ko', 'en']) assert.doesNotMatch(S.describe(s)[lang], new RegExp(`(^|\\D)(${s.to}|${180 - s.to}|${n})°?(\\D|$)`), q.id);
    if (s.kind === 'more') for (let v = 0; v <= 180; v += 5) if (s.from + v > 180) assert.equal(S.tip(q, v), 'morePast', `${q.id} ${v}`);
  }
});

test('places: a hidden tower stands in one place, and the four dots fit from 320 px up', () => {
  for (const [W, H] of [[390, 560], [360, 420], [320, 300], [768, 700], [850, 722]]) {
    const places = new Set();
    for (const q of scenes) {
      const dots = q.scene.kind === 'dot', L = S.layout({ W, H, scene: q.scene, dots });
      if (!dots && q.scene.hidden) places.add([L.cx, L.cy, L.R].join());
      if (dots) assert.ok(L.cx - L.R >= 24 && L.cx + L.R <= W - 24 && L.font >= 12, q.id);
      const open = S.layout({ W, H, scene: q.scene });
      if (dots) assert.ok(open.tower.box.l >= 2 && open.tower.box.r <= W - 2, `${q.id} ${W}`);
    }
    assert.equal(places.size, 1, `${W}x${H}`);
  }
  assert.ok(S.layout({ W: 320, H: 340, scene: scenes[0].scene, dots: true }).R >= 131, 'the size the design asks for at 320 px');
  assert.ok(S.layout({ W: 360, H: 380, scene: scenes[0].scene, dots: true }).R >= 146, 'the size the design asks for at 360 px');
});

test('a tip never tells the answer, and every new text is there in both languages with the same values', () => {
  const values = text => (String(text).match(/\{[^}]+\}/g) || []).filter(v => !/[가-힣]/.test(v)).map(v => v).sort().join();
  const keys = Object.keys(en).filter(k => /^(clock|len[SML]|munch|draw|dot|pick|over|square|measure|lineup|fans|pair|count|step|more|hungry|nudge|slingCoach|slingFirst|slingSame|scene|errLessonAngles)/.test(k));
  assert.ok(keys.length > 80);
  for (const key of keys) {
    assert.ok(ko[key], `${key} in Korean`);
    assert.equal(values(ko[key]), values(en[key]), key);
  }
  for (const q of [...of(L1), ...of(L3)]) {
    const n = q.scene ? S.answer(q.scene) : null, tips = new Set([q.nudge]);
    if (q.scene) for (let v = 0; v <= 180; v += 5) if (v !== n) tips.add(S.tip(q, v));
    for (const key of tips) for (const text of [ko[key], en[key]]) {
      assert.ok(text, `${q.id} ${key}`);
      assert.ok(!text.includes(marked(q)) && !text.includes(q.choices.en[q.answer]), `${q.id} ${key}`);
      if (n !== null) assert.doesNotMatch(text, new RegExp(`(^|\\D)${n}(\\D|$)`), `${q.id} ${key}`);
      assert.doesNotMatch(text, /inner|outer|안쪽 눈금|바깥쪽 눈금/, `${q.id} ${key}`);
    }
  }
});

test('drawings after an answer lead to the marked answer and to no other', () => {
  for (const q of [...of(L1), ...of(L3)].filter(q => q.reveal)) assert.equal(A.revealAnswer(q.reveal, q), q.answer, q.id);
});

test('flights: ten questions of the right levels, order lists are mixed, picture labels stay in counting order, misses are kept', () => {
  for (const l of [L1, L3]) {
    const record = RR.newLessonRecord(), flight = RR.newFlight(record), seen = new Set();
    for (let i = 0; i < 10; i++) { const { q } = RR.nextQuestion(of(l), RR.FLIGHT_LEVELS[i], record, flight); assert.equal(q.level, RR.FLIGHT_LEVELS[i]); seen.add(q.lesson); }
    assert.deepEqual([...seen], [l]);
  }
  for (const q of fours.filter(q => q.angles.goal !== 'order')) assert.equal(copy(RR.choiceOrder(q, Math.random)).map(i => q.choices.ko[i]).join(''), '①②③④', q.id);
  const order = fours.find(q => q.angles.goal === 'order');
  assert.ok(new Set(Array.from({ length: 40 }, () => copy(RR.choiceOrder(order, Math.random)).join(''))).size > 5);
});

test('read aloud: the circled labels become numbers in all 200 explanations and every choice, with no sign left over (A11Y-B29)', () => {
  let read = 0;
  for (const q of [...of(L1), ...of(L3)]) {
    for (const lang of ['ko', 'en']) for (const text of [q.explanation[lang], ...q.choices[lang]]) {
      const said = RR.spokenIn(lang, text);
      assert.doesNotMatch(said, /[①-④>]|greater than \d$/, `${q.id} ${lang}: ${said}`);
      if (/[①-④]/.test(text)) read++;
    }
  }
  assert.ok(read > 200, `${read} texts with labels`);
  assert.equal(RR.spokenIn('ko', '② > ① > ③예요.'), '2번, 그다음 1번, 그다음 3번이에요.');
  assert.equal(RR.spokenIn('en', '② > ① > ③'), '2, then 1, then 3');
});
