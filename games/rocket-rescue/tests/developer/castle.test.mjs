// node --test tests/developer/castle.test.mjs
// Unit 3, all six lessons (multiplying and dividing, the ice castle) without a browser.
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
const all = unit.questions, L1 = '4-1-U3-L1', L2 = '4-1-U3-L2', L3 = '4-1-U3-L3', L4 = '4-1-U3-L4', L5 = '4-1-U3-L5', L6 = '4-1-U3-L6', EVERY = [L1, L2, L3, L4, L5, L6], at = n => all.find(q => q.id === `4-1-U3-${n}`);
const source = process.env.LESSON_SOURCE_3 && JSON.parse(readFileSync(process.env.LESSON_SOURCE_3, 'utf8')), raw = q => source.questions.find(x => x.id === q.id);
const ints = text => (text.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+/g) || []).map(Number), way = w => all.filter(q => q.castle.way === w), dialled = all.filter(q => C.dials(q.castle));
const given = (q, i) => (C.typed(q.castle) || q.castle.way === 'A' ? ints(q.choices.ko[i])[0] : q.choices.ko[i]), wrongs = q => [0, 1, 2, 3].filter(i => i !== q.answer);

test('the file: six open lessons with 100 questions each; the ways of learning-unit3.md, section 3', () => {
  assert.deepEqual(copy(RR.validateLessons(unit)), []);
  assert.deepEqual(EVERY.map(l => all.filter(q => q.lesson === l).length), [100, 100, 100, 100, 100, 100]);
  assert.equal(all.length, 600);
  assert.deepEqual(unit.lessons.map(l => !!l.coming), [false, false, false, false, false, false]);
  assert.deepEqual(['N', 'A', 'A4', 'B'].map(w => way(w).length), [258, 110, 127, 105]);
  const WAY = { 'Splitting into tens and ones': 'B,N', 'Estimating a product': 'B', 'Equal products': 'B', 'Comparing products': 'B', 'Dividing exactly by tens': 'A', 'Dividing exactly': 'A', 'Sharing and grouping problems': 'A', 'Quotient and remainder': 'A4', 'Finding the remainder': 'A4', 'Checking a division': 'B', 'Possible remainders': 'B,N', 'Thinking about the remainder': 'A4,N', 'Finding the number that was divided': 'N', 'Estimating the quotient': 'N', 'Comparing quotients': 'B', 'Finding the quotient': 'A', 'Two-step problems': 'A', 'Multiplication and division': 'A', 'How many digits in the quotient': 'B', 'Making a division with cards': 'A4' };
  const ways = {};
  for (const q of all) (ways[(q.lesson < L3 ? '' : 'd ') + q.skill.en] ??= new Set()).add(q.castle.way);
  for (const [name, set] of Object.entries(ways)) assert.equal([...set].sort().join(), ['d Undoing a wrong operation', 'd Finding the mistake'].includes(name) ? 'A4' : WAY[name.replace(/^d /, '')] || 'N', name);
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
    else if (s === 'Finding the quotient') { want = Math.floor(n[0] / n[1]); assert.ok(q.lesson === L6 || n[0] % n[1] === 0, q.id); }
    else if (s === 'How many digits in the quotient') { const digits = /두 자리 수인/.test(text) ? 2 : 1; assert.deepEqual(values.map(([a, b], i) => (String(Math.floor(a / b)).length === digits ? i : -1)).filter(i => i >= 0), [q.answer], q.id); continue; }
    else if (s === 'Steps in the division') { const [a, b, a2, b2, tens, p] = n; assert.ok(a === a2 && b === b2 && b * tens === p, q.id); want = a - p; }
    else if (s === 'Multiplication and division') { want = ints(second)[1] / ints(second)[0]; assert.ok(Number.isInteger(want)); }
    else if (s === 'Finding the divisor') { want = ints(second)[0] / ints(second)[1]; assert.ok(Number.isInteger(want)); }
    else if (s === 'Spacing things equally') { const [long, gap] = n; assert.equal(long % gap, 0); want = long / gap + (/원 모양 호수/.test(text) ? 0 : 1); assert.ok(/원 모양 호수|곧은 길의 한쪽에 처음부터 끝까지/.test(text), q.id); }
    else if (s === 'Two-step problems') { want = n[0] * n[1] / n[2]; assert.ok(Number.isInteger(want)); }
    else if (s === 'Making a division with cards') {
      const cards = n.slice(0, 5).sort((a, b) => a - b), least = /가장 작은 세 자리/.test(text), a = Number((least ? cards.slice(0, 3) : cards.slice(2).reverse()).join('')), b = Number((least ? cards.slice(3).reverse() : cards.slice(0, 2)).join(''));
      assert.ok(cards[0] > 0); assert.deepEqual(ints(marked), [Math.floor(a / b), a % b], q.id); assert.deepEqual(copy(C.goals(q.castle)), ints(marked), q.id); continue;
    }
    else if (s === 'Finding the mistake' && q.lesson === L6) { const [a, b, x, y] = n; assert.ok(b * x + y === a && y >= b, q.id); assert.deepEqual(ints(marked), [Math.floor(a / b), a % b], q.id); assert.deepEqual(copy(C.goals(q.castle)), ints(marked), q.id); continue; }
    else if (s === 'Finding the mistake') want = n[0] * n[1];
    else if (/^(Dividing exactly|Sharing and grouping)/.test(s)) { want = n[0] / n[1]; assert.ok(Number.isInteger(want), q.id); }
    else if (s === 'Quotient and remainder') { assert.deepEqual(ints(marked), [Math.floor(n[0] / n[1]), n[0] % n[1]], q.id); assert.deepEqual(copy(C.goals(q.castle)), ints(marked), q.id); continue; }
    else if (s === 'Finding the remainder') { want = n[0] % n[1]; assert.deepEqual(copy(C.goals(q.castle)), [Math.floor(n[0] / n[1]), want], q.id); }
    else if (s === 'Thinking about the remainder') want = /남나요/.test(text) ? n[0] % n[1] : /적어도/.test(text) ? Math.ceil(n[0] / n[1]) : Math.floor(n[0] / n[1]);
    else if (s === 'Checking a division') { const [x, y, a, b] = n; assert.ok(x === y * a + b); assert.equal(marked, `${y} × ${a} + ${b} = ${x}`, q.id); continue; }
    else if (s === 'Possible remainders') { if (/없는/.test(text)) { assert.deepEqual(q.choices.ko.map((v, i) => (ints(v)[0] < n[0] ? -1 : i)).filter(i => i >= 0), [q.answer], q.id); continue; } want = n[0] - 1; }
    else if (s === 'Finding the number that was divided') { const fit = Array.from({ length: 10000 }, (v, x) => x).filter(x => Math.floor(x / n[0]) === n[1] && (n.length < 3 || x % n[0] === n[2])); want = /가장 큰/.test(text) ? fit.at(-1) : fit[0]; assert.ok(fit.length === 1 || /가장/.test(text), q.id); }
    else if (s === 'Estimating the quotient') { const [, , , a, , b] = n; want = a / b; assert.ok(Number.isInteger(want), q.id); }
    else if (s === 'Comparing quotients') { const size = values.map(([a, b]) => Math.floor(a / b)), best = Math[/가장 큰/.test(text) ? 'max' : 'min'](...size); assert.deepEqual(size.map((v, i) => (v === best ? i : -1)).filter(i => i >= 0), [q.answer], q.id); continue; }
    else if (s === 'Undoing a wrong operation' && q.lesson >= L3) { const by = n[0], first = /뺐/.test(text) ? n.at(-1) + by : n.at(-1) - by; assert.deepEqual(ints(marked), [Math.floor(first / by), first % by], q.id); assert.deepEqual(copy(C.goals(q.castle)), ints(marked), q.id); continue; }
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
  const one = x => () => importUnit({ ...source, questions: [x] }, '4-1-U3', [1, 2, 3, 4, 5, 6]);
  for (const q of all) {
    const x = copy(raw(q));
    assert.throws(one({ ...x, answer: (x.answer + 1) % 4 }), new RegExp(q.id), q.id);
    if (x.typed_answer !== null) assert.throws(one({ ...x, typed_answer: x.typed_answer + 1 }), new RegExp(q.id), q.id);
    if (/\d/.test(x.question.en)) assert.throws(one({ ...x, question: { ...x.question, en: x.question.en.replace(/\d+/, v => Number(v) + 10) } }), new RegExp(q.id), q.id);
    assert.throws(one({ ...x, skill: { ...x.skill, en: 'Something new' } }), new RegExp(q.id), q.id);
  }
});

test('the game refuses castles that do not lead to the marked answer, or are badly formed', () => {
  for (const q of all) for (const i of wrongs(q)) assert.equal(C.problem({ ...q, answer: i }), 'answer', q.id);
  const refused = (n, f) => { const file = copy(unit); f(file.questions.find(q => q.id === `4-1-U3-${n}`).castle, file.questions.find(q => q.id === `4-1-U3-${n}`)); return copy(RR.validateLessons(file)).some(line => line.includes(n)); };
  for (const [n, f] of [['L1-001', c => { c.a++; }], ['L1-001', c => { c.a = '200'; }], ['L1-001', c => { c.a = -200; }], ['L1-001', c => { c.a = 1e12; }], ['L1-001', c => { c.b = 25; }], ['L1-001', c => { c.kind = 'constructor'; }], ['L1-001', c => { c.kind = '<b>'; }], ['L1-001', c => { c.way = 'A'; }], ['L1-001', c => { c.way = 'B'; }], ['L1-001', c => { c.unit = { ko: '<b>', en: 'x' }; }], ['L1-001', c => { c.unit = { ko: '개 5', en: 'x' }; }], ['L1-001', (c, q) => { q.castle = []; }],
    ['L1-041', c => { c.way = 'N'; }], ['L1-073', c => { c.to++; }], ['L1-088', c => { c.under = 1e7; }], ['L2-072', c => { c.list.pop(); }], ['L2-072', c => { c.list = 'x'; }], ['L2-072', c => { c.goal = 'most'; }], ['L2-086', c => { c.was = 'x'; }], ['L2-094', c => { c.left = '□□1'; }], ['L2-027', c => { c.part = 3; }],
    ['L3-001', c => { c.way = 'A4'; }], ['L3-001', c => { c.way = 'N'; }], ['L3-001', c => { c.a++; }], ['L3-001', c => { c.per = 'x'; }], ['L3-014', c => { c.way = 'A'; }], ['L3-014', c => { c.ask = 'x'; }], ['L3-014', c => { c.b = 0; }], ['L3-014', c => { c.ask = 'rest'; }], ['L3-091', c => { c.was = '*'; }], ['L3-091', c => { c.wrong = 81; }], ['L3-085', c => { c.r = 50; }], ['L3-084', c => { c.want = 'least'; }], ['L3-052', c => { c.way = 'N'; }], ['L4-028', c => { c.a2++; }], ['L4-071', c => { c.list[0] = [1, 2]; }], ['L3-041', c => { c.a = 70; }],
    ['L6-059', c => { c.kind = 'quot'; }], ['L6-059', c => { c.a++; c.b--; }], ['L5-091', c => { c.each++; }], ['L5-091', c => { c.per = 'day'; }], ['L6-069', c => { c.x++; }], ['L6-069', c => { c.y = 32; c.x = 16; }], ['L6-091', c => { c.want = 'most'; }], ['L6-091', c => { c.cards.pop(); }], ['L6-091', c => { c.cards = [1, 1, 7, 8, 9]; }], ['L6-091', c => { c.cards = '17968'; }], ['L5-021', c => { c.want = 1; }], ['L5-021', c => { c.list = null; }], ['L5-031', c => { c.t = 20; }], ['L5-031', c => { c.t = 90; }], ['L5-072', c => { c.q = 15; }], ['L5-081', c => { c.kind = 'lake'; }], ['L5-081', c => { c.thing = '<b>'; }], ['L5-063', c => { c.per = 'boxes'; }]]) assert.ok(refused(n, f), `${n} ${f}`);
});

test('tips: the planned mistake of each skill, the general tip when two mistakes fit, and all 1,800 wrong choices', () => {
  for (const [n, value, key] of [['L1-001', 400, 1], ['L1-001', 40000, 1], ['L1-001', 6000, 1], ['L1-001', 3900, 1]]) assert.equal(C.tip(at(n).castle, value), 'castleM' + key, `${n} ${value}`);
  const c = (kind, more) => ({ way: 'N', kind, ...more });
  for (const [castle, x, key] of [
    [c('ten', { a: 45, b: 30 }), 135, 2], [c('ten', { a: 45, b: 30 }), 145, 3], [c('ten', { a: 45, b: 30 }), 13500, 4],
    [c('product', { a: 213, b: 34 }), 213 * 7, 5], [c('product', { a: 213, b: 34, story: true }), 213 * 7, 29], [c('product', { a: 213, b: 34 }), 213 * 33, 7], [c('product', { a: 213, b: 34 }), 213 * 44, 7], [c('product', { a: 213, b: 34 }), 213 * 34 + 100, 8], [c('product', { a: 213, b: 34 }), 5, 29],
    [c('product', { a: 100, b: 34 }), 3300, 7], // one group fewer: nothing is carried in 100 × 34 (QA-52)
    [c('mistake', { a: 213, b: 34 }), 213 * 7, 5], [c('mistake', { a: 213, b: 34 }), 2130 * 7, 6],
    [c('change', { a: 850, b: 12, paid: 20000 }), 10200, 20], [c('change', { a: 850, b: 12, paid: 20000 }), 9800 + 850, 21], [c('change', { a: 850, b: 12, paid: 20000 }), 1, 22],
    [c('bags', { a: 25, b: 4, c: 30 }), 750, 23], [c('bags', { a: 25, b: 4, c: 30 }), 300, 1], [c('bags', { a: 25, b: 4, c: 30 }), 7, 24],
    [c('undo', { by: 26, was: '-', wrong: 182 }), 182 * 26, 25], [c('undo', { by: 26, was: '-', wrong: 182 }), 156 * 26, 26],
    [c('hole', { a: 300, to: 12000 }), 4, 16], [c('hole', { a: 300, to: 12000 }), 50, 17], [c('fit', { a: 40, under: 2500 }), 5, 19], [c('fit', { a: 40, under: 2500 }), 60, 30],
    [c('full', { a: 105, b: 20 }), 6, 'D14'], [c('full', { a: 107, b: 20 }), 7, 'D13'], [c('full', { a: 106, b: 20 }), 6, 'D17'], [c('bus', { a: 578, b: 80 }), 7, 'D15'], [c('bus', { a: 578, b: 80 }), 18, 'D16'], [c('bus', { a: 578, b: 80 }), 9, 'D17'],
    [c('number', { b: 70, q: 2, r: 69, want: 'most' }), 210, 'D19'], [c('number', { b: 70, q: 2, r: 69, want: 'most' }), 208, 'D20'], [c('number', { b: 40, q: 4, r: 0, want: 'least' }), 161, 'D18'],
    [c('number', { b: 50, q: 8, r: 6, want: 'given' }), 400, 'D21'], [c('number', { b: 50, q: 8, r: 6, want: 'given' }), 308, 'D10'], [c('number', { b: 50, q: 8, r: 6, want: 'given' }), 456, 'D23'],
    [c('guess', { a: 631, b: 92, a2: 630, b2: 90 }), 70, 'D1'], [c('guess', { a: 631, b: 92, a2: 630, b2: 90 }), 6, 'D25'], [c('most', { b: 60 }), 60, 'D12'],
    [c('step', { a: 546, b: 14, t: 30 }), 12, 'D29'], [c('step', { a: 546, b: 14, t: 30 }), 136, 'D30b'], [c('step', { a: 512, b: 14, t: 30 }), 102, 'D30'], [c('divisor', { a: 992, q: 16 }), 61, 'D31'], [c('road', { a: 552, b: 23, thing: 'tree' }), 24, 'D32'], [c('road', { a: 552, b: 23, thing: 'tree' }), 26, 'D34'], [c('lake', { a: 814, b: 37, thing: 'bench' }), 23, 'D33'], [c('lake', { a: 814, b: 37, thing: 'bench' }), 44, 'D34'],
    [c('digit', { left: '22□', by: 49, to: 11221 }), 1, 18], [c('digit', { left: '2□9', by: 49, to: 11221 }), 1, 17]
  ]) assert.equal(C.tip(castle, x), 'castle' + (typeof key === 'number' ? 'M' + key : key), `${JSON.stringify(castle)} ${x}`);
  // the dials: section 5, the first rule that fits
  const fix = { way: 'A4', kind: 'fix', a: 704, b: 42, x: 15, y: 74 }, cards = { way: 'A4', kind: 'cards', cards: [1, 7, 9, 6, 8], want: 'least' }; // 16 rest 32; 167 ÷ 98: 1 rest 69
  const rest = { way: 'A4', kind: 'rest', a: 437, b: 80, ask: 'both' }, back = { way: 'A4', kind: 'back', by: 80, was: '+', wrong: 348 }; // 5 rest 37; 268: 3 rest 28
  for (const [castle, x, step, key] of [[rest, null, 1, 'D1'], [rest, 50, 1, 'D1'], [rest, 4, 1, 'D3'], [rest, 6, 1, 'D4'], [{ way: 'A', kind: 'quot', a: 800, b: 40 }, 2, 1, 'D2'],
    [rest, null, 2, 'D8b'], [rest, 5, 2, 'D5'], [rest, 80, 2, 'D6'], [rest, 99, 2, 'D6'], [rest, 43, 2, 'D7'], [rest, 38, 2, 'D8b'], [{ ...rest, a: 5 * 80 + 75 }, 5, 2, 'D8b'], [{ ...rest, b: 85, a: 6 * 85 + 20 }, 21, 2, 'D8b'], [{ ...rest, b: 85, a: 5 * 85 + 80 }, 81, 2, 'D8'], // 5: the throws, or what is missing for one more
    [{ way: 'A', kind: 'two', n: 4, each: 104, b: 16, per: 'people' }, 25, 1, 'D35'], [{ way: 'A', kind: 'two', n: 4, each: 104, b: 16, per: 'people' }, null, 1, 'D35'], [{ way: 'A', kind: 'quot', a: 740, b: 37 }, 2, 1, 'D2'], [{ way: 'A', kind: 'only', a: 936, b: 21 }, 45, 1, 'D4'],
    [fix, null, 1, 'D36'], [fix, 15, 1, 'D36'], [fix, 14, 1, 'D3'], [fix, 17, 1, 'D4'], [fix, 74, 2, 'D37'], [fix, 42, 2, 'D6'], [fix, 16, 2, 'D5'], [fix, 10, 2, 'D7'], [cards, 2, 1, 'D38'], [cards, null, 1, 'D38'], [cards, 98, 2, 'D6'], [cards, 29, 2, 'D7'],
    [back, null, 1, 'M26'], [back, 5, 1, 'M26'], [back, 4, 1, 'D24'], [back, 2, 1, 'D24'], [back, 3, 2, 'D5'], [back, 52, 2, 'D7']]) assert.equal(C.tip(castle, x, step), 'castle' + key, `${JSON.stringify(castle)} ${x} step ${step}`);
  const seen = new Set();
  for (const q of all) {
    const y = C.answer(q.castle), keys = C.dials(q.castle)
      ? C.goals(q.castle).flatMap((goal, s) => [null, ...Array.from({ length: 100 }, (v, x) => x).filter(x => x !== goal && (x || s))].map(x => C.tip(q.castle, x, s + 1)))
      : [C.tip(q.castle, null), ...wrongs(q).map(i => C.tip(q.castle, given(q, i)))];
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
  const never = [...Array.from({ length: 30 }, (v, i) => `castleM${i + 1}`), ...Array.from({ length: 38 }, (v, i) => `castleD${i + 1}`)].filter(key => !seen.has(key) && key !== 'castleD22'); // D22 is D10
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
  for (const [n, want] of [[1, '1'], [6, '1,1,1,1,1,1'], [7, '3,3,1'], [8, '3,3,2'], [9, '3,3,3'], [10, '10'], [26, '20,1,1,1,1,1,1'], [48, '40,3,3,2']]) assert.equal(C.hits({ way: 'A', kind: 'quot', a: n * 12, b: 12 }).map(v => v.count).join(), want, String(n));
  for (const q of all.filter(q => q.castle.kind === 'only')) { const hits = C.hits(q.castle), m = C.math(q.castle); assert.ok(hits.length <= 7); assert.deepEqual([hits.at(-1).left, hits.at(-1).count, hits.at(-1).part, hits.at(-2).part], [m.r, 0, 1, m.q * m.b / m.a], q.id); }
  for (const q of dialled.filter(q => q.castle.kind !== 'only')) { const hits = C.hits(q.castle), m = C.math(q.castle); assert.equal(hits.at(-1).part, m.q * m.b / m.a, q.id); assert.equal(hits[0].sum === null, q.castle.way === 'A4', q.id + ' no running count where a remainder follows'); }
  for (const q of all.filter(q => !C.dials(q.castle))) { const hits = C.hits(q.castle); assert.equal(hits.at(-1).part, 1); if (hits[0].sum !== null) assert.equal(hits.at(-1).sum, C.answer(q.castle), q.id); }
});

test('the steps after the answer: complete in both languages, every sum in them right, and the answer among them', () => {
  for (const q of all) for (const lang of ['ko', 'en']) {
    const text = C.steps(q)[lang];
    assert.doesNotMatch(text, /[{}[\]]|undefined|NaN|null/, `${q.id} ${text}`);
    if (q.castle.kind !== 'mistake') for (const [, a, b, y] of text.replace(/(\d),(?=\d{3})/g, '$1').matchAll(/(?<![\d+] )(\d+) × (\d+) = (\d+)/g)) assert.equal(a * b, Number(y), `${q.id} ${text}`);
    for (const [, a, b, y, z] of text.replace(/(\d),(?=\d{3})/g, '$1').matchAll(/(\d+) ÷ (\d+) = (\d+)(?: … (\d+))?/g)) assert.deepEqual([Math.floor(a / b), a % b], [Number(y), Number(z || 0)], `${q.id} ${text}`);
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
  for (const file of ['rules', 'dials', 'flight', 'figures', 'art']) for (const [, key] of readFileSync(join(root, `build/js/castle-${file}.js`), 'utf8').matchAll(/'(castle[A-Z][A-Za-z0-9]*)'/g)) assert.ok(en[key] || key === 'castlePer', `${key} is used in castle-${file}.js`); // castlePer is only the first half of a key
});

test('an unfinished flight is kept with her numbers, and damaged values are dropped', () => {
  for (const list of EVERY.map(l => all.filter(q => q.lesson === l))) {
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

test('dividing: the unfinished flight keeps the wrong throws and the wrong remainders, and drops what cannot be', () => {
  const id = '4-1-U3-L3-014', list = all.filter(q => q.lesson === L3); // 437 ÷ 80 = 5 … 37
  const back = item => { const record = RR.newLessonRecord(); record.now = copy({ i: 0, items: [item], missed: [], plan: null, review: [], left: 2, counted: true }); const clean = RR.cleanLessons(copy({ [L3]: record }))[L3]; const flight = clean?.now && RR.unpackFlight(list, clean.now); return flight ? copy(flight).items[0] : null; };
  const item = (phase, ...more) => [id, '0123', '', phase, 0, ...more];
  assert.deepEqual([back(item('pick', [4])).misses, back(item('pick', [4])).rests], [[4], undefined]);
  for (const [phase, misses, rests, tries] of [['pick', [], [], 1], ['pick', [4], [], 2], ['pick', [4, 6], [], 2], ['pick', [4, 6], [43], 3], ['done', [], [], 2], ['done', [], [43], 3], ['done', [4, 6], [43, 5], 5]]) {
    const st = back(item(phase, misses, rests));
    assert.ok(st, `${phase} ${misses} ${rests}`);
    assert.deepEqual([st.misses, st.rests, st.tries, st.firstTry], [misses, rests, tries, phase === 'done' && !misses.length && !rests.length]);
  }
  for (const bad of [item('pick', [5]), item('pick', [4, 6]), item('done', [4]), item('pick', [4], [37]), item('pick', [4], [1, 2]), item('pick', [400]), item('pick', [4], [100]), item('pick', [4], 'x'), item('pick', [4], [1.5]), item('pick', [1, 2, 3], [])]) assert.equal(back(bad), null, JSON.stringify(bad));
});

test('dividing: what counts as a miss, as help and as a star (learning-unit3.md, section 4)', () => {
  const both = at('L3-014'), rest = at('L3-028'), quot = at('L3-001'), st = (q, misses, rests, hint = 0) => ({ q, visited: [], misses, hint, ...(rests ? { rests } : {}) });
  for (const [s, miss, star] of [[st(both, [], []), false, true], [st(both, [4], []), true, false], [st(both, [], [3]), true, false], [st(rest, [], []), false, true], [st(rest, [1], []), false, false], [st(rest, [1, 3], []), true, false], [st(rest, [1], [3]), true, false], [st(quot, []), false, true], [st(quot, [2]), true, false], [st(quot, [], undefined, 1), false, false], [st(rest, [], [], 1), false, false]])
    assert.deepEqual([RR.countsAsMiss(s), RR.cleanRun(s)], [miss, star], JSON.stringify([s.q.id, s.misses, s.rests, s.hint]));
  // the two steps are counted apart, cleaned when read, and older saves without them stay as they are
  const record = RR.newLessonRecord();
  RR.recordStep(record, both, 1, false); RR.recordStep(record, both, 2, true); RR.recordStep(record, both, 1, true);
  assert.deepEqual(copy(record.steps), { [both.id]: [2, 1, 1] });
  const clean = steps => copy(RR.cleanLessons(copy({ [L3]: { ...record, steps } }))[L3].steps ?? null);
  assert.deepEqual(clean(record.steps), { [both.id]: [2, 1, 1] });
  assert.deepEqual(clean({ [both.id]: [1, 5, -2] }), { [both.id]: [1, 1, 0] });
  for (const bad of ['x', [], { a: 'x' }, { '<b>': [1, 1, 1] }, { a: [0, 1, 1] }, null]) assert.equal(clean(bad), null, JSON.stringify(bad));
  assert.equal('steps' in RR.cleanLessons(copy({ [L1]: RR.newLessonRecord() }))[L1] ?? {}, false);
});

// learning-unit3.md, section 7, number 4: a child who only guesses. Seeded, so that the numbers are the same every time
test('guessing earns little: position tricks and random picks in 400 flights a lesson', t => {
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const small = (q, n) => q.choices.ko.map((c, i) => [ints(c).reduce((a, b) => a * b, 1), i]).sort((a, b) => a[0] - b[0])[n][1];
  const pickers = { 'second smallest': q => small(q, 1), 'second largest': q => small(q, 2), random: () => Math.floor(random() * 4) }, notes = [];
  for (const lesson of EVERY) for (const [name, pick] of Object.entries(pickers)) {
    let stars = 0, number = 0, asked = 0;
    for (let f = 0; f < 400; f++) {
      const record = RR.newLessonRecord(), flight = RR.newFlight(record), list = all.filter(q => q.lesson === lesson);
      for (let i = 0; i < 10; i++) {
        const { q } = RR.nextQuestion(list, RR.FLIGHT_LEVELS[i], record, flight);
        // a number has to be thought up: the best trick without the skill is all digits right but the zeros guessed, 1 in 4 where there are only zeros to count
        if (C.typed(q.castle)) { asked++; if (q.castle.kind === 'digit' || q.castle.kind === 'fit') number += random() < .1; continue; }
        // the dials: a one-digit guess for the throws is right 1 time in 9; for what is left any number under the divisor
        if (C.dials(q.castle)) { asked++; const m = C.math(q.castle); number += random() < 1 / 9 && (q.castle.way === 'A' || random() < 1 / m.b); continue; }
        if (pick(q) === q.answer) stars++;
      }
    }
    notes.push(`${lesson.slice(-2)} ${name}: four answers ${(stars / 400).toFixed(2)}, numbers ${(number / 400).toFixed(2)} of ${(asked / 400).toFixed(1)}`);
    assert.ok((stars + number) / 400 <= 2.5, notes.at(-1));
  }
  t.diagnostic(notes.join('; '));
});
