// node --test tests/developer/castle.test.mjs
// Unit 3 Lessons 1 and 2 (multiplying, the ice castle) without a browser.
// LESSON_SOURCE_3=<original file> also compares every word with the original and tries the importer on damaged questions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, content, loadGame } from './lib.mjs';
import { importUnit } from '../../tools/import-lessons.mjs';

const read = path => JSON.parse(readFileSync(join(root, path), 'utf8')), copy = v => JSON.parse(JSON.stringify(v));
const RR = loadGame(), C = RR.castle, unit = read('lessons/4-1-U3.json'), en = content().ui, ko = read('content.ko.json').ui, words = { ko, en };
RR.uiKo = ko;
const all = unit.questions, L1 = '4-1-U3-L1', L2 = '4-1-U3-L2', at = n => all.find(q => q.id === `4-1-U3-${n}`);
const source = process.env.LESSON_SOURCE_3 && JSON.parse(readFileSync(process.env.LESSON_SOURCE_3, 'utf8')), raw = q => source.questions.find(x => x.id === q.id);
const ints = text => (text.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+/g) || []).map(Number), typed = all.filter(q => q.castle.way === 'N'), picked = all.filter(q => q.castle.way === 'B');
const given = (q, i) => (C.typed(q.castle) ? ints(q.choices.ko[i])[0] : q.choices.ko[i]), wrongs = q => [0, 1, 2, 3].filter(i => i !== q.answer);

test('the file: two open lessons with 100 questions each, four to come; the ways of learning-unit3.md', () => {
  assert.deepEqual(copy(RR.validateLessons(unit)), []);
  assert.deepEqual([L1, L2].map(l => all.filter(q => q.lesson === l).length), [100, 100]);
  assert.equal(all.length, 200);
  assert.deepEqual(unit.lessons.map(l => !!l.coming), [false, false, true, true, true, true]);
  assert.deepEqual([typed.length, picked.length], [155, 45]);
  const ways = {};
  for (const q of all) (ways[q.skill.en] ??= new Set()).add(q.castle.way);
  for (const [skill, set] of Object.entries(ways)) assert.equal([...set].sort().join(), /Splitting/.test(skill) ? 'B,N' : /Estimating|Equal|Comparing/.test(skill) ? 'B' : 'N', skill);
  assert.ok(content().planets.find(p => p.id === 'p7'));
});

test('question, choices, answer and explanation are those of the original, letter for letter', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_3=<original file>');
  for (const q of all) for (const key of ['id', 'lesson', 'level', 'skill', 'question', 'choices', 'answer', 'explanation']) assert.equal(JSON.stringify(q[key]), JSON.stringify(raw(q)[key]), `${q.id} ${key}`);
  assert.deepEqual(copy(importUnit(copy(source), '4-1-U3').file), unit);
});

// Another reader than the importer's: it goes by the Korean words only
test('every answer worked out again from the Korean words', () => {
  for (const q of all) {
    const text = q.question.ko, n = ints(text), s = q.skill.en, marked = q.choices.ko[q.answer], values = q.choices.ko.map(c => ints(c)), second = text.split('\n')[1] || '';
    let want;
    if (/^(Hundreds × tens|Three-digit|Multiplication in real)/.test(s)) want = n[0] * n[1];
    else if (s === 'Using 10 times') want = n[2] * 10;
    else if (s === 'Two-step multiplication') want = n[0] * n[1] * n[2];
    else if (s === 'Cost and change') want = Math.max(...n) - [...n].sort((a, b) => a - b).slice(0, 2).reduce((a, b) => a * b);
    else if (s === 'Finding a missing number') want = ints(second)[1] / ints(second)[0];
    else if (s === 'Finding the mistake') want = n[0] * n[1];
    else if (s === 'Undoing a wrong operation') { const by = n[0], result = n.at(-1); want = (/뺐/.test(text) ? result + by : result - by) * by; }
    else if (s === 'The greatest number that fits') { const [, a, limit] = second.replace(/,/g, '').match(/(\d+) × □0 < (\d+)/); want = [9, 8, 7, 6, 5, 4, 3, 2, 1].find(d => a * d * 10 < limit); assert.ok([1, 2, 3, 4, 5, 6, 7, 8, 9].every(d => a * d * 10 !== Number(limit)), q.id); }
    else if (s === 'Finding a missing digit') { const [, left, by, to] = second.replace(/,/g, '').match(/([\d□]{3}) × (\d+) = (\d+)/); const fits = [...'0123456789'].filter(d => left.replace('□', d) * by === Number(to)); assert.equal(fits.length, 1, q.id); want = Number(fits[0]); }
    else if (s === 'Splitting into tens and ones') { want = n[1] - n[3]; if (q.castle.way === 'B') { assert.deepEqual(ints(marked), [n[0], want], q.id); continue; } }
    else if (s === 'Estimating a product') want = Math.round(n[0] / 100) * 100 * Math.round(n[1] / 10) * 10;
    else if (s === 'Equal products') { assert.deepEqual(values.filter(([a, b]) => a * b === n[0] * n[1]), [ints(marked)], q.id); continue; }
    else if (s === 'Comparing products') { const size = values.map(([a, b]) => a * b), best = Math[/가장 큰/.test(text) ? 'max' : 'min'](...size); assert.deepEqual(size.map((v, i) => (v === best ? i : -1)).filter(i => i >= 0), [q.answer], q.id); continue; }
    else assert.fail(`${q.id}: ${s}`);
    assert.equal(ints(marked)[0], want, q.id);
    assert.equal(C.answer(q.castle), want, q.id);
  }
});

test('the importer stops at every wrong marked answer, wrong written answer and changed number', t => {
  if (!source) return t.diagnostic('set LESSON_SOURCE_3=<original file>');
  const one = x => () => importUnit({ ...source, questions: [x] }, '4-1-U3', [1, 2]);
  for (const q of all) {
    const x = copy(raw(q));
    assert.throws(one({ ...x, answer: (x.answer + 1) % 4 }), new RegExp(q.id), q.id);
    if (x.typed_answer !== null) assert.throws(one({ ...x, typed_answer: x.typed_answer + 1 }), new RegExp(q.id), q.id);
    assert.throws(one({ ...x, question: { ...x.question, en: x.question.en.replace(/\d+/, v => Number(v) + 10) } }), new RegExp(q.id), q.id);
    assert.throws(one({ ...x, skill: { ...x.skill, en: 'Something new' } }), new RegExp(q.id), q.id);
  }
});

test('the game refuses castles that do not lead to the marked answer, or are badly formed', () => {
  for (const q of all) for (const i of wrongs(q)) assert.equal(C.problem({ ...q, answer: i }), 'answer', q.id);
  const refused = (n, f) => { const file = copy(unit); f(file.questions.find(q => q.id === `4-1-U3-${n}`).castle, file.questions.find(q => q.id === `4-1-U3-${n}`)); return copy(RR.validateLessons(file)).some(line => line.includes(n)); };
  for (const [n, f] of [['L1-001', c => { c.a++; }], ['L1-001', c => { c.a = '200'; }], ['L1-001', c => { c.a = -200; }], ['L1-001', c => { c.a = 1e12; }], ['L1-001', c => { c.b = 25; }], ['L1-001', c => { c.kind = 'constructor'; }], ['L1-001', c => { c.kind = '<b>'; }], ['L1-001', c => { c.way = 'A'; }], ['L1-001', c => { c.way = 'B'; }], ['L1-001', c => { c.unit = { ko: '<b>', en: 'x' }; }], ['L1-001', c => { c.unit = { ko: '개 5', en: 'x' }; }], ['L1-001', (c, q) => { q.castle = []; }],
    ['L1-041', c => { c.way = 'N'; }], ['L1-073', c => { c.to++; }], ['L1-088', c => { c.under = 1e7; }], ['L2-072', c => { c.list.pop(); }], ['L2-072', c => { c.list = 'x'; }], ['L2-072', c => { c.goal = 'most'; }], ['L2-086', c => { c.was = 'x'; }], ['L2-094', c => { c.left = '□□1'; }], ['L2-027', c => { c.part = 3; }]]) assert.ok(refused(n, f), `${n} ${f}`);
});

test('tips: the planned mistake of each skill, the general tip when two mistakes fit, and all 600 wrong choices', () => {
  for (const [n, value, key] of [['L1-001', 400, 1], ['L1-001', 40000, 1], ['L1-001', 6000, 1], ['L1-001', 3900, 8]]) assert.equal(C.tip(at(n).castle, value), 'castleM' + key, `${n} ${value}`);
  const c = (kind, more) => ({ way: 'N', kind, ...more });
  for (const [castle, x, key] of [
    [c('ten', { a: 45, b: 30 }), 135, 2], [c('ten', { a: 45, b: 30 }), 145, 3], [c('ten', { a: 45, b: 30 }), 13500, 4],
    [c('product', { a: 213, b: 34 }), 213 * 7, 5], [c('product', { a: 213, b: 34, story: true }), 213 * 7, 29], [c('product', { a: 213, b: 34 }), 213 * 33, 7], [c('product', { a: 213, b: 34 }), 213 * 44, 7], [c('product', { a: 213, b: 34 }), 213 * 34 + 100, 8], [c('product', { a: 213, b: 34 }), 5, 29],
    [c('product', { a: 100, b: 34 }), 3300, 29], // one group fewer and a carrying slip of 100: nobody knows which
    [c('mistake', { a: 213, b: 34 }), 213 * 7, 5], [c('mistake', { a: 213, b: 34 }), 2130 * 7, 6],
    [c('change', { a: 850, b: 12, paid: 20000 }), 10200, 20], [c('change', { a: 850, b: 12, paid: 20000 }), 9800 + 850, 21], [c('change', { a: 850, b: 12, paid: 20000 }), 1, 22],
    [c('bags', { a: 25, b: 4, c: 30 }), 750, 23], [c('bags', { a: 25, b: 4, c: 30 }), 300, 1], [c('bags', { a: 25, b: 4, c: 30 }), 7, 24],
    [c('undo', { by: 26, was: '-', wrong: 182 }), 182 * 26, 25], [c('undo', { by: 26, was: '-', wrong: 182 }), 156 * 26, 26],
    [c('hole', { a: 300, to: 12000 }), 4, 16], [c('hole', { a: 300, to: 12000 }), 50, 17], [c('fit', { a: 40, under: 2500 }), 5, 19],
    [c('digit', { left: '22□', by: 49, to: 11221 }), 1, 18], [c('digit', { left: '2□9', by: 49, to: 11221 }), 1, 17]
  ]) assert.equal(C.tip(castle, x), 'castleM' + key, `${JSON.stringify(castle)} ${x}`);
  const seen = new Set();
  for (const q of all) {
    const y = C.answer(q.castle), keys = [C.tip(q.castle, null), ...wrongs(q).map(i => C.tip(q.castle, given(q, i)))];
    if (C.typed(q.castle)) for (const x of [0, 1, y - 1, y + 1, y * 10, C.MOST]) if (x !== y) keys.push(C.tip(q.castle, x));
    for (const key of keys) {
      seen.add(key);
      for (const lang of ['ko', 'en']) {
        const text = words[lang][key];
        assert.ok(text, `${q.id} ${key}`);
        assert.ok((text.match(/\d+/g) || []).every(d => ['0', '1', '10'].includes(d)), `${q.id} ${key}`);
        assert.doesNotMatch(text, /too (big|small|many|few)|너무|더 (커|작)|[{}]/i, key);
      }
    }
    assert.equal(q.nudge, C.tip(q.castle, null));
  }
  const never = Array.from({ length: 29 }, (v, i) => `castleM${i + 1}`).filter(key => !seen.has(key));
  assert.deepEqual(never, []);
});

test('the ice: hits add up to the product, at most seven, tens before ones', () => {
  for (let b = 10; b < 100; b++) {
    const c = { kind: b % 10 ? 'product' : 'tens', a: 213, b }, hits = C.hits(c);
    assert.ok(hits.length <= 7, b);
    assert.equal(hits[0].throws, Math.floor(b / 10) * 10);
    assert.equal(hits.reduce((n, v) => n + v.count, 0), b);
    assert.deepEqual([hits.at(-1).throws, hits.at(-1).sum, hits.at(-1).part], [b, 213 * b, 1]);
    hits.forEach((v, i) => assert.ok(v.sum === 213 * v.throws && (!i || v.part > hits[i - 1].part)));
  }
  for (const q of all) { const hits = C.hits(q.castle); assert.equal(hits.at(-1).part, 1); if (hits[0].sum !== null) assert.equal(hits.at(-1).sum, C.answer(q.castle), q.id); }
});

test('the steps after the answer: complete in both languages, every sum in them right, and the answer among them', () => {
  for (const q of all) for (const lang of ['ko', 'en']) {
    const text = C.steps(q)[lang];
    assert.doesNotMatch(text, /[{}[\]]|undefined|NaN|null/, `${q.id} ${text}`);
    if (q.castle.kind !== 'mistake') for (const [, a, b, y] of text.replace(/(\d),(?=\d{3})/g, '$1').matchAll(/(?<![\d+] )(\d+) × (\d+) = (\d+)/g)) assert.equal(a * b, Number(y), `${q.id} ${text}`);
    for (const v of ints(q.choices[lang][q.answer])) assert.ok(ints(text).includes(v), `${q.id} ${lang} ${v}: ${text}`);
  }
});

test('signs are spoken as words, in the owner\'s text and in ours', () => {
  const say = (text, lang) => RR.spokenIn(lang, C.speak(text, lang));
  for (const [text, a, b] of [['22□ × 49', /22, 빈칸/, /22, blank/], ['30 × □0', /빈칸, 영/, /blank, then zero/], ['17 … 5', /나머지 5/, /remainder 5/], ['3 - 2', /빼기/, /minus/]]) { assert.match(say(text, 'ko'), a); assert.match(say(text, 'en'), b); }
  const every = source ? source.questions.filter(q => /-U3-/.test(q.id)) : all;
  for (const q of every) for (const lang of ['ko', 'en']) for (const text of [q.question[lang], q.explanation[lang], ...q.choices[lang], ...(q.castle ? [C.steps(q)[lang]] : [])]) assert.doesNotMatch(say(text, lang), /[□…/<>=+×÷\u2212{}]| - |undefined/, `${q.id} ${lang}: ${say(text, lang)}`);
  return every.length;
});

test('words: both languages, the same values, no long dash', () => {
  const values = text => [...new Set(text.match(/\{\w+\}/g) || [])].sort().join(), keys = Object.keys(en).filter(k => /^castle|^errLessonCastle/.test(k));
  assert.ok(keys.length > 60, String(keys.length));
  assert.deepEqual(Object.keys(ko).filter(k => /^castle/.test(k)).sort(), Object.keys(en).filter(k => /^castle/.test(k)).sort());
  for (const key of keys) { assert.ok(ko[key], key); if (!/^castleSay/.test(key)) assert.equal(values(ko[key]), values(en[key]), key); assert.doesNotMatch(ko[key] + en[key], /[\u2013\u2014]/, key); }
});

test('an unfinished flight is kept with her numbers, and damaged values are dropped', () => {
  for (const list of [L1, L2].map(l => all.filter(q => q.lesson === l))) {
    const record = RR.newLessonRecord(), flight = RR.newFlight(record);
    for (let i = 0; i < 10; i++) { const { q } = RR.nextQuestion(list, RR.FLIGHT_LEVELS[i], record, flight); assert.equal(q.level, RR.FLIGHT_LEVELS[i]); assert.equal(q.lesson, list[0].lesson); }
  }
  const items = RR.FLIGHT_LEVELS.slice(0, 1).map(() => ['4-1-U3-L1-001', '0123', '', 'pick', 0, [400]]), now = { i: 0, items, missed: [], plan: null, review: [], left: 2, counted: true }, list = all.filter(q => q.lesson === L1);
  const back = items => { // through the reader of saved data, as after a reload
    const record = RR.newLessonRecord();
    record.now = copy({ ...now, items });
    const clean = RR.cleanLessons(JSON.parse(JSON.stringify({ [L1]: record })))[L1];
    return clean?.now ? RR.unpackFlight(list, clean.now) : null;
  };
  assert.deepEqual(copy(back(items).items[0].misses), [400]);
  assert.deepEqual(copy(back([['4-1-U3-L1-001', '0123', '', 'done', 0, [400, 40000]]]).items[0].misses), [400, 40000]);
  for (const bad of [['x'], [-1], [1e9], [1.5], 'x', { a: 1 }, [400, 401, 402, 403], [4000]]) assert.equal(back([['4-1-U3-L1-001', '0123', '', 'pick', 0, bad]]), null, JSON.stringify(bad)); // the last one is the right answer
  assert.equal(back([['4-1-U3-L1-001', '0123', '', 'collect', 0, [400, 40000]]]), null);
  assert.equal(back([['4-1-U3-L1-001', '0123', '0', 'pick', 0]]), null, 'a written question has no picked places');
});

// learning-unit3.md, section 7, number 4: a child who only guesses. Seeded, so that the numbers are the same every time
test('guessing earns little: position tricks and random picks in 400 flights a lesson', t => {
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const small = (q, n) => q.choices.ko.map((c, i) => [ints(c).reduce((a, b) => a * b, 1), i]).sort((a, b) => a[0] - b[0])[n][1];
  const pickers = { 'second smallest': q => small(q, 1), 'second largest': q => small(q, 2), random: () => Math.floor(random() * 4) }, notes = [];
  for (const lesson of [L1, L2]) for (const [name, pick] of Object.entries(pickers)) {
    let stars = 0, number = 0, asked = 0;
    for (let f = 0; f < 400; f++) {
      const record = RR.newLessonRecord(), flight = RR.newFlight(record), list = all.filter(q => q.lesson === lesson);
      for (let i = 0; i < 10; i++) {
        const { q } = RR.nextQuestion(list, RR.FLIGHT_LEVELS[i], record, flight);
        // a number has to be thought up: the best trick without the skill is all digits right but the zeros guessed, 1 in 4 where there are only zeros to count
        if (C.typed(q.castle)) { asked++; if (q.castle.kind === 'digit' || q.castle.kind === 'fit') number += random() < .1; continue; }
        if (pick(q) === q.answer) stars++;
      }
    }
    notes.push(`${lesson.slice(-2)} ${name}: four answers ${(stars / 400).toFixed(2)}, numbers ${(number / 400).toFixed(2)} of ${(asked / 400).toFixed(1)}`);
    assert.ok((stars + number) / 400 <= 2.5, notes.at(-1));
  }
  t.diagnostic(notes.join('; '));
});
