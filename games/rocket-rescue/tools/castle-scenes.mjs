// Unit 3 (multiplying and dividing): reads the numbers out of the words of a question, in both languages, and works the answer out again.
// Throws when a question cannot be read or when the marked answer is another one: then nothing is written.
// So far Lessons 1 and 2. For Lessons 3 to 6 add rules to READ, and their kinds to build/js/castle-rules.js.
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
const READ = {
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
  'Undoing a wrong operation': ['N', ({ text, n }) => {
    const m = text.match(/multiplied by (\d+), but (\d+) was (subtracted|added) by mistake, giving ([\d,]+)\./);
    return m && n.length === 3 && n[0] === n[1] ? { kind: 'undo', by: n[0], was: m[3] === 'added' ? '+' : '-', wrong: n[2] } : null;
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
  const entry = READ[q.skill.en];
  if (!entry) return stop(`no rule for the skill "${q.skill.en}"`);
  const n = ints(q.question.en), sorted = list => [...list].sort((a, b) => a - b).join(); // the order of the words differs between the languages
  if (sorted(n) !== sorted(ints(q.question.ko)) && q.skill.en !== 'Undoing a wrong operation') stop('the numbers differ between Korean and English');
  if (sorted(new Set(n)) !== sorted(new Set(ints(q.question.ko)))) stop('the numbers differ between Korean and English');
  if (q.choices.ko.some((c, i) => ints(c).join() !== ints(q.choices.en[i]).join())) stop('the choices differ between Korean and English');
  const read = entry[1]({ text: q.question.en, n, choices: q.choices.en });
  if (!read) return stop('the words are not the expected ones');
  const castle = { way: entry[0], ...read }, unit = castle.way === 'N' ? unitOf(q) : null;
  if (unit) castle.unit = unit;
  const wrong = C.problem({ ...q, castle });
  if (wrong) stop(wrong === 'answer' ? `the answer worked out again is ${C.answer(castle)}, the marked one is ${q.choices.ko[q.answer]}` : `the numbers do not fit (${wrong})`);
  if (castle.way === 'N' && q.typed_answer !== C.answer(castle)) stop(`typed_answer is ${q.typed_answer}, worked out ${C.answer(castle)}`);
  if (castle.way === 'B' && q.typed_answer !== null) stop('the file wants a written number, but the castle shows choices');
  if (q.image) stop('a picture is not expected here');
  return { castle, nudge: C.tip(castle, null) };
}
