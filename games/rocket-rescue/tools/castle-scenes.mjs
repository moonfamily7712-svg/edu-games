// Unit 3 (multiplying and dividing): reads the numbers out of the words of a question, in both languages, and works the answer out again.
// Throws when a question cannot be read or when the marked answer is another one: then nothing is written.
// All six lessons. New kinds of questions go into READ here and into build/js/castle-rules.js. A skill that needs other words in a later
// lesson gets its rule under "L5 <skill>".
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context = vm.createContext({ console });
for (const file of ['strings', 'core', 'castle-rules']) vm.runInContext(readFileSync(new URL(`../build/js/${file}.js`, import.meta.url), 'utf8'), context, { filename: file });
const C = vm.runInContext('RR.castle', context), ints = text => [...C.numbers(text)];

const second = text => text.split('\n')[1] ?? '';
// Each rule: [the skill, way, reads the English question { text, n: its numbers, choices } into the castle, or null when the words are not the expected ones]
const product = (x, more) => ({ kind: x.n.at(-1) % 10 ? 'product' : 'tens', a: x.n.at(-2), b: x.n.at(-1), ...more });
const story = x => {
  const { text, n } = x;
  if (n.length !== 2) return null;
  if (/^There are \d+ strings, each \d+ cm long/.test(text)) return product({ n: [n[1], n[0]] }, { story: true });
  return /^(Each \w+ holds|One train can carry|\w+ jumps rope)/.test(text) ? product(x, { story: true }) : null;
};
const plain = x => x.n.length === 2 && x.n[0] % x.n[1] === 0;
// Sharing, cutting, reading: what is counted and what one throw stands for
const sharing = ({ text, n }) => {
  if (/^\d+ [\w ]+ are shared equally among \d+ people\. How many does each person get\?$/.test(text) && n.length === 2) return { kind: 'quot', a: n[0], b: n[1], per: 'people' };
  if (/^A \d+ cm string is cut into \d+ cm pieces\. How many \d+ cm pieces are there\?$/.test(text) && n.length === 3 && n[1] === n[2]) return { kind: 'quot', a: n[0], b: n[1], per: 'piece' };
  if (/^\w+ reads \d+ pages a day of an? \d+-page book\. How many days will it take\?$/.test(text) && n.length === 2) return { kind: 'quot', a: n[1], b: n[0], per: 'day' };
  return null;
};
const leftOver = ({ text, n }) => {
  if (n.length !== 2) return null;
  if (/^\d+ cookies are put into bags of \d+\. How many cookies are left over\?$/.test(text)) return { way: 'A4', kind: 'rest', ask: 'rest', a: n[0], b: n[1], per: 'bag' };
  if (/packed \d+ to a box\. Only full boxes can be sold\. How many boxes can be sold\?$/.test(text)) return { way: 'N', kind: 'full', a: n[0], b: n[1] };
  return /^\d+ students ride buses with \d+ seats each\. What is the least number of buses needed for everyone\?$/.test(text) ? { way: 'N', kind: 'bus', a: n[0], b: n[1] } : null;
};
const divided = ({ text, n }) => {
  const want = /^What is the smallest whole number that gives a quotient of \d+ when divided by \d+\?$/.test(text) ? 'least' : /^What is the greatest whole number that gives a quotient of \d+ when divided by \d+\?$/.test(text) ? 'most' : null;
  if (want) return n.length === 2 ? { kind: 'number', want, b: n[1], q: n[0], r: want === 'most' ? n[1] - 1 : 0 } : null;
  return /^A number divided by \d+ gives \d+ remainder \d+\. What is the number\?$/.test(text) && n.length === 3 ? { kind: 'number', want: 'given', b: n[0], q: n[1], r: n[2] } : null;
};
// Boxes, then people: how many there are in all has to be found first
const boxes = ({ text, n }) => (/^There are \d+ boxes with \d+ [\w ]+ in each\. \d+ people share them equally\. How many does each person get\?$/.test(text) && n.length === 3 ? { kind: 'two', n: n[0], each: n[1], b: n[2], per: 'people' } : null);
const spaced = ({ text, n }) => {
  const road = text.match(/^(Tree|Bench)(?:es|s) are (?:planted|placed) every \d+ m along one side of a straight \d+ m road, from start to end\./), lake = text.match(/^(Tree|Bench)(?:es|s) are (?:planted|placed) every \d+ m around a round lake that is \d+ m around\./), m = road || lake;
  return m && n.length === 2 ? { kind: road ? 'road' : 'lake', a: n[1], b: n[0], thing: m[1].toLowerCase() } : null;
};
const READ = {
  'L6 Finding the quotient': ['A', ({ text, n }) => (/^What is the quotient of \d+ ÷ \d+\? \(Ignore the remainder\.\)$/.test(text) && n.length === 2 ? { kind: 'only', a: n[0], b: n[1] } : null)],
  'L6 Finding the mistake': ['A4', ({ text, n }) => (/^\w+ wrote \d+ ÷ \d+ = \d+ remainder \d+\. That is wrong\. Which is correct\?$/.test(text) && n.length === 4 ? { kind: 'fix', a: n[0], b: n[1], x: n[2], y: n[3] } : null)],
  'Finding the quotient': ['A', x => (/^What is the quotient of \d+ ÷ \d+\?$/.test(x.text) && plain(x) ? { kind: 'quot', a: x.n[0], b: x.n[1] } : null)],
  'Two-step problems': ['A', boxes],
  'Spacing things equally': ['N', spaced],
  'How many digits in the quotient': ['B', ({ text, choices }) => { const m = text.match(/^Which division has a (one|two)-digit quotient\?$/); return m ? { kind: 'digits', want: m[1] === 'one' ? 1 : 2, list: choices.map(ints) } : null; }],
  'Steps in the division': ['N', ({ text, n }) => { const [a, b, b2, t, p, a2] = n; return /^You are working out \d+ ÷ \d+\. Take \d+ × \d+ = \d+ away from \d+\. What is left\?$/.test(text) && n.length === 6 && a === a2 && b === b2 && b * t === p ? { kind: 'step', a, b, t } : null; }],
  'Multiplication and division': ['A', x => { const n = ints(second(x.text)); return /^What number goes in the box\?\n\d+ × □ = \d+$/.test(x.text) && n[1] % n[0] === 0 ? { kind: 'quot', a: n[1], b: n[0], per: 'box' } : null; }],
  'Finding the divisor': ['N', x => { const n = ints(second(x.text)); return /^What number goes in the box\?\n\d+ ÷ □ = \d+$/.test(x.text) ? { kind: 'divisor', a: n[0], q: n[1] } : null; }],
  'Making a division with cards': ['A4', ({ text, n }) => {
    const m = text.match(/^Use the cards \d, \d, \d, \d, \d once each\. Make the (smallest|greatest) three-digit number and divide it by the (smallest|greatest) two-digit number made from the cards left\. What do you get\?$/);
    return m && m[1] !== m[2] && n.length === 5 ? { kind: 'cards', cards: n, want: m[1] === 'smallest' ? 'least' : 'most' } : null;
  }],
  'Dividing exactly by tens': ['A', x => (/^What is the quotient of \d+ ÷ \d+\?$/.test(x.text) && plain(x) && x.n[1] % 10 === 0 ? { kind: 'quot', a: x.n[0], b: x.n[1] } : null)],
  'Dividing exactly': ['A', x => (/^What is the quotient of \d+ ÷ \d+\?$/.test(x.text) && plain(x) ? { kind: 'quot', a: x.n[0], b: x.n[1] } : null)],
  'Quotient and remainder': ['A4', ({ text, n }) => (/^Which is correct for \d+ ÷ \d+\?$/.test(text) && n.length === 2 ? { kind: 'rest', ask: 'both', a: n[0], b: n[1] } : null)],
  'Finding the remainder': ['A4', ({ text, n }) => (/^What is the remainder of \d+ ÷ \d+\?$/.test(text) && n.length === 2 ? { kind: 'rest', ask: 'rest', a: n[0], b: n[1] } : null)],
  'Sharing and grouping problems': ['A', sharing],
  'Thinking about the remainder': ['', leftOver],
  'Checking a division': ['B', ({ text, n }) => (/^Which equation checks that \d+ ÷ \d+ = \d+ remainder \d+\?$/.test(text) && n.length === 4 && n[1] * n[2] + n[3] === n[0] && n[3] < n[1] ? { kind: 'check', a: n[0], b: n[1] } : null)],
  'Possible remainders': ['', ({ text, n }) => (n.length !== 1 ? null : /What is the greatest possible remainder\?$/.test(text) ? { way: 'N', kind: 'most', b: n[0] } : /Which cannot be the remainder\?$/.test(text) ? { way: 'B', kind: 'cannot', b: n[0] } : null)],
  'Finding the number that was divided': ['N', divided],
  'Estimating the quotient': ['N', ({ text, n }) => (/^Estimate \d+ ÷ \d+\. Think of \d+ as \d+ and \d+ as \d+\. About what is the quotient\?$/.test(text) && n.length === 6 && n[0] === n[2] && n[1] === n[4] && Math.abs(n[3] - n[0]) <= 10 && n[5] === Math.round(n[1] / 10) * 10 ? { kind: 'guess', a: n[0], b: n[1], a2: n[3], b2: n[5] } : null)],
  'Comparing quotients': ['B', ({ text, choices }) => {
    const goal = /^Which quotient is the greatest\?/.test(text) ? 'max' : /^Which quotient is the smallest\?/.test(text) ? 'min' : null, listed = second(text).split(' / ').sort().join();
    return goal && listed === [...choices].sort().join() ? { kind: 'order', goal, list: choices.map(ints) } : null;
  }],
  'Hundreds × tens': ['N', x => (x.n.length === 2 && /^What is \d+ × \d+\?$/.test(x.text) ? product(x) : null)],
  'Three-digit × tens': ['N', x => (x.n.length === 2 && /^What is \d+ × \d+\?$/.test(x.text) ? product(x) : null)],
  'Three-digit × two-digit': ['N', x => (x.n.length === 2 && /^What is \d+ × \d+\?$/.test(x.text) ? product(x) : null)],
  'Using 10 times': ['N', ({ n }) => (n.length === 5 && n[0] === n[3] && n[4] === n[1] * 10 && n[0] * n[1] === n[2] ? { kind: 'ten', a: n[3], b: n[4] } : null)],
  'Multiplication in real life': ['N', story],
  'Finding a missing number': ['N', x => { const n = ints(second(x.text)); return /^\d+ × □ = [\d,]+$/.test(second(x.text)) ? { kind: 'hole', a: n[0], to: n[1] } : null; }],
  'Cost and change': ['N', ({ text, n }) => (/buys \d+ .* at \d+ won each and pays [\d,]+ won/.test(text) && n.length === 3 ? { kind: 'change', a: n[1], b: n[0], paid: n[2] } : null)],
  'The greatest number that fits': ['N', x => { const m = second(x.text).match(/^(\d+) × □0 < ([\d,]+)$/); return m && /greatest digit from 1 to 9/.test(x.text) ? { kind: 'fit', a: Number(m[1]), under: ints(m[2])[0] } : null; }],
  'Two-step multiplication': ['N', ({ text, n }) => (/^Each bag has \d+ .* each box has \d+ bags\..* in \d+ boxes\?$/.test(text) && n.length === 3 ? { kind: 'bags', a: n[0], b: n[1], c: n[2] } : null)],
  'Finding the mistake': ['N', ({ text, n }) => {
    const [a, b, a1, one, p, a2, digit, r, p2, r2, s] = n; // the wrong way must really be this mistake
    return n.length === 11 && /That is wrong/.test(text) && a === a1 && a === a2 && b === digit * 10 + one && a * one === p && a * digit === r && p2 === p && r2 === r && p + r === s ? { kind: 'mistake', a, b } : null;
  }],
  'Undoing a wrong operation': ['', ({ text, n }) => {
    const d = text.match(/^A number should have been divided by (\d+), but (\d+) was (subtracted|added) by mistake, giving (\d+)\. What are the correct quotient and remainder\?$/);
    if (d) return n.length === 3 && n[0] === n[1] ? { way: 'A4', kind: 'back', by: n[0], was: d[3] === 'added' ? '+' : '-', wrong: n[2] } : null;
    const m = text.match(/multiplied by (\d+), but (\d+) was (subtracted|added) by mistake, giving ([\d,]+)\./);
    return m && n.length === 3 && n[0] === n[1] ? { way: 'N', kind: 'undo', by: n[0], was: m[3] === 'added' ? '+' : '-', wrong: n[2] } : null;
  }],
  'Finding a missing digit': ['N', x => { const m = second(x.text).match(/^([\d□]{3}) × (\d+) = ([\d,]+)$/); return m ? { kind: 'digit', left: m[1], by: Number(m[2]), to: ints(m[3])[0] } : null; }],
  'Splitting into tens and ones': ['', x => {
    const { n, text } = x;
    if (/one more product\. Which one\?$/.test(text)) return n.length === 4 && n[0] === n[2] ? { way: 'B', kind: 'split', a: n[0], b: n[1], part: n[3] } : null;
    return /^\d+ × \d+ = \d+ × \d+ \+ \d+ × □$/.test(second(text)) && n.length === 5 && n[0] === n[2] && n[0] === n[4] ? { way: 'N', kind: 'split', a: n[0], b: n[1], part: n[3] } : null;
  }],
  'Estimating a product': ['B', ({ text, n }) => (/nearest hundred and ten/.test(text) && n.length === 2 ? { kind: 'estimate', a: n[0], b: n[1] } : null)],
  'Equal products': ['B', ({ text, n }) => (/same product/.test(text) && n.length === 2 ? { kind: 'same', a: n[0], b: n[1] } : null)],
  'Comparing products': ['B', ({ text, choices }) => {
    const goal = /greatest\?/.test(text) ? 'max' : /smallest\?/.test(text) ? 'min' : null, listed = second(text).split(' / ').sort().join();
    return goal && listed === [...choices].sort().join() ? { kind: 'compare', goal, list: choices.map(ints) } : null;
  }]
};

// What is counted: the words after the number in the choices, or the thing the English question asks for
function unitOf(q) {
  const word = lang => q.choices[lang][q.answer].replace(/[\d,]+/g, '').trim(), ko = word('ko'), en = word('en') || q.question.en.match(/How many (.+?) are in/)?.[1] || '';
  return ko || en ? { ko, en } : null;
}

export const isCastle = q => /-U3-L\d+$/.test(q.lesson);
export function castleFor(q) {
  const stop = why => { throw new Error(`${q.id}: ${why}. ${q.question.en}`); };
  const entry = READ[`${q.lesson.slice(-2)} ${q.skill.en}`] || READ[q.skill.en];
  if (!entry) return stop(`no rule for the skill "${q.skill.en}"`);
  const n = ints(q.question.en), sorted = list => [...list].sort((a, b) => a - b).join(); // the order of the words differs between the languages
  if (sorted(n) !== sorted(ints(q.question.ko)) && q.skill.en !== 'Undoing a wrong operation') stop('the numbers differ between Korean and English');
  // The numbers alone could stand for another question in the other language: the story words must be there in both
  const both = [[/smallest/, /가장 작은/], [/greatest/, /가장 큰/], [/was added/, /더했/], [/was subtracted/, /뺐/], [/remainder of/, /나머지는 얼마/], [/(left over|What is left)\?/, /남나요/], [/cannot be/, /없는/], [/full boxes/, /팔 수 있는/], [/shared? (them )?equally/, /똑같이 나누/],
    [/two-digit quotient/, /몫이 두 자리 수인/], [/one-digit quotient/, /몫이 한 자리 수인/], [/straight/, /곧은 길의 한쪽에 처음부터 끝까지/], [/round lake/, /원 모양 호수/], [/smallest three-digit/, /가장 작은 세 자리 수/], [/greatest three-digit/, /가장 큰 세 자리 수/], [/remainder \d+\. That is wrong/, /… \d+(으?로) 잘못 계산했어요/]];
  for (const [a, b] of both) if (a.test(q.question.en) !== b.test(q.question.ko)) stop('the words differ between Korean and English');
  if (sorted(new Set(n)) !== sorted(new Set(ints(q.question.ko)))) stop('the numbers differ between Korean and English');
  if (q.choices.ko.some((c, i) => ints(c).join() !== ints(q.choices.en[i]).join())) stop('the choices differ between Korean and English');
  const read = entry[1]({ text: q.question.en, n, choices: q.choices.en });
  if (!read) return stop('the words are not the expected ones');
  const castle = { way: entry[0], ...read }, unit = castle.way !== 'B' && (castle.way !== 'A4' || castle.ask === 'rest') ? unitOf(q) : null;
  if (unit) castle.unit = unit;
  const wrong = C.problem({ ...q, castle });
  if (wrong) stop(wrong === 'answer' ? `the answer worked out again is ${C.answer(castle)}, the marked one is ${q.choices.ko[q.answer]}` : `the numbers do not fit (${wrong})`);
  const pair = castle.way === 'A4' && castle.ask !== 'rest'; // quotient and remainder: the file has no single number
  if (pair ? q.typed_answer !== null : castle.way !== 'B' && q.typed_answer !== C.answer(castle)) stop(`typed_answer is ${q.typed_answer}, worked out ${C.answer(castle)}`);
  if (castle.way === 'B' && q.typed_answer !== null) stop('the file wants a written number, but the castle shows choices');
  if (q.image) stop('a picture is not expected here');
  return { castle, nudge: C.tip(castle, null) };
}
