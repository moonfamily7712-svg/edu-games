// Works out how to show the maths for one question, from its Korean text.
// Returns null unless the question can be read with certainty AND the result agrees with the marked answer.
import { parseKorean, placeOf, mixedKorean, withCommas } from './korean-numbers.mjs';

const NUM = '(\\d[\\d만억조천백십 ]*\\d*|[일이삼사오육칠팔구십백천만억조][일이삼사오육칠팔구십백천만억조 ]*)';
const lastLine = text => text.split('\n').at(-1);
const all = (re, text) => [...text.matchAll(re)].map(m => m.slice(1));
const digitAt = (n, place) => Number(n / 10n ** BigInt(place) % 10n);
const size = n => String(n).length;
const plain = text => /^\d+$/.test(text);

/* ---------- altitude: the moons in order of size ---------- */
function altitude(values, answer, goal, extra = {}) {
  if (values.some(v => v === null) || new Set(values.map(String)).size !== values.length) return null;
  const bad = extra.bad || values.map(() => false);
  const [low, high] = extra.rails || [];
  const fits = values.map((v, i) => !bad[i] && (low === undefined || (v > low && v < high)));
  const pool = values.filter((v, i) => fits[i]);
  const best = goal === 'between' ? (pool.length === 1 ? pool[0] : null)
    : pool.reduce((a, b) => ((goal === 'max') === (a > b) ? a : b), pool[0]);
  if (best === null || values.indexOf(best) !== answer || !fits[answer]) return null;
  const rows = values.map((v, c) => ({ c, v: String(v), ...(bad[c] ? { bad: true } : {}) }))
    .sort((a, b) => (BigInt(b.v) > BigInt(a.v) ? 1 : -1));
  return { type: 'altitude', goal, rows, ...(extra.rails ? { rails: extra.rails.map(String) } : {}), ...(extra.show ? { show: true } : {}) };
}

/* ---------- place chart ---------- */
const chart = (values, ring = [], extra = {}) => ({ type: 'chart', rows: values.map(String), ...(ring.length ? { ring } : {}), ...extra });
const answerChart = (value, choice, ring) => (value !== null && value === choice ? chart([value], ring) : null);
const zeroPlaces = n => [...String(n)].reverse().flatMap((d, i) => (d === '0' ? [i] : []));
const firstDifference = (a, b) => {
  for (let p = Math.max(size(a), size(b)) - 1; p >= 0; p--) if (digitAt(a, p) !== digitAt(b, p)) return p;
  return -1;
};

/* ---------- hops ---------- */
const both = (n, korean) => ({ ko: korean === 'digits' ? String(n) : mixedKorean(n), en: withCommas(n) });

// Several equal hops worked out from numbers, used when the question gives only the start or the end
function hops(from, step, count, back, hole, style) {
  const points = Array.from({ length: count + 1 }, (_, i) => both(back ? from - step * BigInt(i) : from + step * BigInt(i), style));
  return { type: 'jumps', points, hole, op: back ? '-' : '+', step: both(step, style) };
}

// The question lists the numbers itself: a → b → □ → d
function hopsInList(x, times) {
  const ko = lastLine(x.question.ko).split('→').map(s => s.trim());
  const en = lastLine(x.question.en).split('→').map(s => s.trim());
  const hole = ko.indexOf('□');
  if (ko.length < 3 || ko.length !== en.length || en.indexOf('□') !== hole) return null;
  if (hole >= 0) {
    ko[hole] = x.choices.ko[x.answer];
    en[hole] = x.choices.en[x.answer];
  }
  const n = ko.map(parseKorean);
  if (n.includes(null)) return null;
  const points = ko.map((k, i) => ({ ko: k, en: en[i] }));
  if (times) {
    if (!n.every((v, i) => !i || v === n[i - 1] * 10n)) return null;
    return { type: 'jumps', points, hole, op: '×', step: { ko: '10', en: '10' } };
  }
  const step = n[1] - n[0];
  if (!step || !n.every((v, i) => !i || v - n[i - 1] === step)) return null;
  const abs = step < 0n ? -step : step;
  const style = ko.every(plain) ? 'digits' : 'mixed';
  return { type: 'jumps', points, hole, op: step < 0n ? '-' : '+', step: both(abs, style) };
}

/* ---------- one entry per skill: [nudge, how to read it] ---------- */
const readNumber = (x, v) => answerChart(BigInt(x.question.ko.match(/^\d+/)[0]), v[x.answer]);
const biggest = (x, v) => altitude(v, x.answer, 'max');
const smallest = (x, v) => altitude(v, x.answer, 'min');
const wantsMost = q => /가장 큰/.test(q);

const SKILLS = {
  'Finding the greatest number': ['nudgeCompare', biggest],
  'Finding the smallest number': ['nudgeCompare', smallest],
  'Comparing different forms': ['nudgeSameForm', (x, v) => altitude(v, x.answer, wantsMost(x.question.ko) ? 'max' : 'min', { show: true })],
  'The place that decides': ['nudgePlace', x => {
    const [a, b] = x.question.ko.match(/^(\d+)\D+(\d+)/).slice(1).map(BigInt);
    const place = firstDifference(a, b);
    return placeOf(x.choices.ko[x.answer].replace(/의 자리$/, '')) === place ? chart([a, b], [place], { compare: true }) : null;
  }],
  'Correct comparisons': ['nudgeSign', x => {
    const read = x.choices.ko.map(c => c.match(/^(\d+) ([<>]) (\d+)$/)).map(m => m && [BigInt(m[1]), m[2], BigInt(m[3])]);
    if (read.includes(null)) return null;
    const right = read.map(([a, sign, b]) => (sign === '<' ? a < b : a > b));
    if (right.filter(Boolean).length !== 1 || !right[x.answer]) return null;
    const [a, sign, b] = read[x.answer];
    return chart([a, b], [firstDifference(a, b)], { sign, compare: true });
  }],
  'Comparing in real life': ['nudgeLife', x => {
    const parts = lastLine(x.question.ko).split(',').map(p => p.split(':').map(s => s.trim()));
    const data = Object.fromEntries(parts.map(([name, value]) => [name, parseKorean(value || '')]));
    const least = /적은|작은|낮은|가까운|짧은/.test(x.question.ko);
    return altitude(x.choices.ko.map(c => data[c] ?? null), x.answer, least ? 'min' : 'max', { show: true });
  }],
  'Numbers in between': ['nudgeBetween', (x, v) => {
    const [low, high] = x.question.ko.match(/\d+/g).map(BigInt);
    return altitude(v, x.answer, 'between', { rails: [low, high] });
  }],
  'Digits that fit in the box': ['nudgeBox', x => {
    const [a, sign, b] = lastLine(x.question.ko).split(' ');
    const fill = (s, d) => BigInt(s.replace('□', d));
    const fits = [...'0123456789'].filter(d => (sign === '<' ? fill(a, d) < fill(b, d) : fill(a, d) > fill(b, d))).map(Number);
    if (parseKorean(x.choices.ko[x.answer]) !== BigInt(fits.length)) return null;
    return { type: 'digits', fits, line: { ko: lastLine(x.question.ko), en: lastLine(x.question.en) } };
  }],
  'Making a number to fit': ['nudgeFit', cards],
  'Digit cards': ['nudgeCards', cards],
  'Greatest and smallest numbers': ['nudgeCards', (x, v) => {
    const q = x.question.ko, digits = q.match(/(\d+)자리 수/);
    if (!digits || v.includes(null)) return null;
    const fixed = all(/(\S+)의 자리 숫자가 (\d)/g, q);
    const bad = v.map(n => size(n) !== Number(digits[1]) || fixed.some(([p, d]) => digitAt(n, placeOf(p)) !== Number(d)));
    return altitude(v, x.answer, wantsMost(q) ? 'max' : 'min', { bad });
  }],

  'Reading numbers': ['nudgeRead', readNumber],
  'Writing numbers': ['nudgeWrite', (x, v) => answerChart(parseKorean(lastLine(x.question.ko)), v[x.answer])],
  'Finding a digit': ['nudgeDigit', x => {
    const [, number, name] = x.question.ko.match(/^(\d+)에서 (\S+)의 자리/);
    const n = BigInt(number), place = placeOf(name);
    return digitAt(n, place) === Number(x.choices.ko[x.answer]) ? chart([n], [place]) : null;
  }],
  'Value of a digit': ['nudgeValue', (x, v) => {
    const [, number, digit] = x.question.ko.match(/^(\d+)에서 숫자 (\d)/);
    if (number.split(digit).length !== 2) return null;
    const place = number.length - 1 - number.indexOf(digit);
    return BigInt(digit) * 10n ** BigInt(place) === v[x.answer] ? chart([number], [place]) : null;
  }],
  'Finding a number by value': ['nudgeValue', (x, v) => {
    const [, digit, value] = x.question.ko.match(new RegExp('숫자 (\\d)[이가] ' + NUM + '[을를]'));
    const place = size(parseKorean(value)) - 1;
    const right = v.map(n => n !== null && digitAt(n, place) === Number(digit));
    return right.filter(Boolean).length === 1 && right[x.answer] ? chart([v[x.answer]], [place]) : null;
  }],
  'Building a number': ['nudgeBuild', building],
  'Using Korean number units': ['nudgeBuild', building],
  'More than ten of a unit': ['nudgeCarry', building],
  'Counting zeros': ['nudgeZeros', x => {
    const n = parseKorean(x.question.ko.match(/‘(.+?)’/)[1]);
    if (n === null) return null;
    const zeros = zeroPlaces(n);
    return BigInt(zeros.length) === parseKorean(x.choices.ko[x.answer]) ? chart([n], zeros) : null;
  }],
  'How many times as much': ['nudgeTimes', (x, v) => {
    const n = x.question.ko.match(/^\d+/)[0], [a, b] = all(/(\S+)의 자리 숫자/g, x.question.ko).map(([p]) => placeOf(p));
    return 10n ** BigInt(a - b) === v[x.answer] ? chart([n], [a, b]) : null;
  }],
  'Ten times relations': ['nudgeZeroGap', (x, v) => ratio(x, v, /^(\S+?)[은는] (\S+?)의 몇 배/)],
  'Changing units': ['nudgeZeroGap', (x, v) => ratio(x, v, /^(\S+?)[은는] (\S+?)[이가] 몇 개/)],
  'Making 10,000 from groups': ['nudgeZeroGap', (x, v) => ratio(x, v, /^(\d+)[은는] (\d+)[이가] 몇 개/)],
  'Counting money': ['nudgeMoney', money],
  'Counting large amounts': ['nudgeMoney', money],
  'Making an amount with bills': ['nudgeZeroGap', (x, v) => ratio(x, v, /^(.+?) 원을 .*?(\S+) 원짜리/)],
  'Naming with 억 and 만': ['nudgeUnits', readNumber],
  'Naming with 조 and 억': ['nudgeUnits', readNumber],
  'Number riddles': ['nudgeBuild', (x, v) => (v[x.answer] === null ? null : chart([v[x.answer]]))],
  'Groups that make tens of thousands': ['nudgeZeroGap', (x, v) => {
    const m = x.question.ko.match(/^(\d+)[이가] (\d+)개인/);
    return m ? answerChart(BigInt(m[1]) * BigInt(m[2]), v[x.answer]) : null;
  }],

  'Finding the next number': ['nudgeJump', x => hopsInList(x)],
  'Finding a missing number': ['nudgeJump', x => hopsInList(x)],
  'Skip counting backward': ['nudgeJumpBack', x => hopsInList(x)],
  'Counting on to 10,000': ['nudgeJump', x => hopsInList(x)],
  'Multiplying by 10 each time': ['nudgeTen', x => hopsInList(x, true)],
  'Finding the size of the jump': ['nudgeJump', (x, v) => {
    const found = hopsInList(x), n = found && found.points.map(p => parseKorean(p.ko));
    return found && (n[1] - n[0] === v[x.answer] || n[0] - n[1] === v[x.answer]) ? found : null;
  }],
  'Several jumps': ['nudgeHops', (x, v) => {
    const [, from, step, count] = x.question.ko.match(new RegExp(NUM + '에서 (?:거꾸로 )?' + NUM + '씩 (?:거꾸로 )?(\\d+)번'));
    const back = /거꾸로/.test(x.question.ko);
    return landsOn(hops(parseKorean(from), parseKorean(step), Number(count), back, Number(count)), v[x.answer]);
  }],
  'Finding the starting number': ['nudgeUndo', (x, v) => {
    const [, step, count] = x.question.ko.match(new RegExp('어떤 수에서 (?:거꾸로 )?' + NUM + '씩 (?:거꾸로 )?(\\d+)번'));
    const end = parseKorean(x.question.ko.match(new RegExp('더니 ' + NUM + '[이가]'))[1]);
    const back = /거꾸로/.test(x.question.ko), way = parseKorean(step) * BigInt(count);
    return landsOn(hops(back ? end + way : end - way, parseKorean(step), Number(count), back, 0), v[x.answer]);
  }],
  'Saving problems': ['nudgeSave', (x, v) => {
    const [, from, step, count] = x.question.ko.match(new RegExp(NUM + ' ?원이 있.*?' + NUM + ' ?원씩.*?(\\d+)개월'));
    return landsOn(hops(parseKorean(from), parseKorean(step), Number(count), false, Number(count)), v[x.answer]);
  }],
  'Distance to 10,000': ['nudgeToTen', (x, v) => {
    const from = x.question.ko.match(/10000은 (\d+)보다/) || x.question.ko.match(/(\d+)보다 얼마만큼/);
    return from && 10000n - BigInt(from[1]) === v[x.answer] ? hops(BigInt(from[1]), v[x.answer], 1, false, -1, 'digits') : null;
  }],
  'Making up 10,000 won': ['nudgeToTen', (x, v) => {
    const have = all(/(\d+)원짜리 \S+ (\d+)[장개]/g, x.question.ko).reduce((s, [a, b]) => s + BigInt(a) * BigInt(b), 0n);
    return have && 10000n - have === v[x.answer] ? hops(have, v[x.answer], 1, false, -1, 'digits') : null;
  }],

  'Reading a number line': ['nudgeLine', null],
  'Packing boxes': ['nudgeStory', null],
  'How long it takes to save': ['nudgeStory', null],
  'Finding the odd one out': ['nudgeOdd', null],
  // Unit 2, Lesson 2. Its drawings are made in sling-scenes.mjs
  'Reading from 0 on the right': ['nudgeRow', null],
  'Reading from 0 on the left': ['nudgeRow', null],
  'How to use a protractor': ['nudgeTool', null],
  'Measuring without starting at 0': ['nudgeSides', null],
  'Who read it correctly': ['nudgeWho', null],
  'Fixing a wrong reading': ['nudgeOther', null],
  'Three rays on a protractor': ['nudgeThree', null],
  'Difference of two angles': ['nudgeApart', null],
  // Unit 2, Lessons 1 and 3. Their drawings are made in angle-scenes.mjs and sling-scenes.mjs
  'Finding the biggest angle': ['nudgeOpen', null],
  'Finding the smallest angle': ['nudgeOpen', null],
  'The second biggest angle': ['nudgeSecond', null],
  'Comparing with a right angle': ['nudgeSquare', null],
  'Counting equal pieces': ['nudgeFans', null],
  'What angle size means': ['nudgeMeaning', null],
  'Angles made by clock hands': ['nudgeClock', null],
  'Side length and angle': ['nudgeLength', null],
  'Putting angles in order': ['nudgeOrder', null],
  'Counting angles in a figure': ['nudgeGroups', null],
  'Marking the dot (0 on the right)': ['nudgeDot', null],
  'Marking the dot (0 on the left)': ['nudgeDot', null],
  'Finding the angle drawn correctly': ['nudgeDraw', null],
  'Steps for drawing': ['nudgeSteps', null],
  'Drawing with the wrong row': ['nudgeOther', null],
  'How much more to open': ['nudgeMore', null],
  'Drawing one angle next to another': ['nudgeJoin', null],
  'Drawing one angle inside another': ['nudgeInside', null],
  // Unit 2, Lessons 4 and 5
  'Sorting by degrees': ['nudgeCorner', null],
  'Finding it in a picture': ['nudgeFindName', null],
  'Choosing acute or obtuse': ['nudgePickName', null],
  'Counting angles in a list': ['nudgeCountNames', null],
  'Angles on a clock': ['nudgeHands', null],
  'True statements': ['nudgeSentences', null],
  'Counting acute and obtuse angles in a figure': ['nudgeLines', null],
  'What kind is the sum?': ['nudgeSum', null],
  'Estimating from a picture': ['nudgeGuess', null],
  'Difference from the measured angle': ['nudgeOff', null],
  'Angles of set squares': ['nudgeSets', null],
  'The closest estimate': ['nudgeClosest', null],
  'Finding an angle of about that size': ['nudgeAbout', null],
  'Choosing a sensible range': ['nudgeRange', null],
  'Working back to the measured angle': ['nudgeBack', null],
  'Estimating by splitting': ['nudgeSplit', null],
  // Unit 2, Lesson 6
  'Adding angles': ['nudgeAddAngles', null],
  'Subtracting angles': ['nudgeTakeAngles', null],
  'Angles on a straight line': ['nudgeStraight', null],
  'What is left of a right angle': ['nudgeSquareLeft', null],
  'Three angles on a straight line': ['nudgeThreeLine', null],
  'Biggest and smallest': ['nudgeEnds', null],
  'Angles in real life': ['nudgeThings', null],
  'Making angles with set squares': ['nudgeMake', null],
  'Overlapping angles': ['nudgeOverlap', null],
  // Unit 2, Lessons 7 and 8. Their figures are read in crystal-scenes.mjs. Two names stand in both lessons
  'Missing angle in a picture': ['nudgeCornerLeft', null],
  'When two angles are known': ['nudgeTwoKnown', null],
  'The sum of the three angles': ['nudgeCornersLine', null],
  'Triangles with a right angle': ['nudgeSquareMark', null],
  'Angles that can make a triangle': ['nudgeFitsLine', null],
  'Finding a measuring mistake': ['nudgeMistake', null],
  'Sum of two unknown angles': ['nudgePair', null],
  'The angle outside a triangle': ['nudgeOutside', null],
  'Finding angles from clues': ['nudgeClues', null],
  'When three angles are known': ['nudgeThreeKnown', null],
  'The sum of the four angles': ['nudgeCornersTurn', null],
  'Quadrilaterals with two right angles': ['nudgeSquareMarks', null],
  'Angles that can make a quadrilateral': ['nudgeFitsTurn', null],
  'Triangles and quadrilaterals': ['nudgeBothShapes', null],
  'The angle outside a quadrilateral': ['nudgeOutside', null]
};

function landsOn(result, answer) {
  const point = result.points[result.hole];
  return point && parseKorean(point.ko) === answer ? result : null;
}

function building(x, v) {
  const parts = all(/([\d만억조]+)[이가] (\d+)개/g, x.question.ko);
  if (!parts.length) return null;
  return answerChart(parts.reduce((s, [a, b]) => s + parseKorean(a) * BigInt(b), 0n), v[x.answer]);
}

function money(x, v) {
  const parts = all(/([\d만억]+)원짜리(?: \S+?)? (\d+)[장개]/g, x.question.ko);
  if (!parts.length) return null;
  return answerChart(parts.reduce((s, [a, b]) => s + parseKorean(a) * BigInt(b), 0n), v[x.answer]);
}

function ratio(x, v, re) {
  const m = x.question.ko.match(re);
  if (!m) return null;
  const a = parseKorean(m[1]), b = parseKorean(m[2]);
  return a && b && a === b * v[x.answer] ? chart([a, b]) : null;
}

function cards(x, v) {
  const q = x.question.ko, deck = q.match(/카드 ([\d, ]+)/)[1].match(/\d/g).sort().join('');
  const bad = v.map(n => n === null || [...String(n)].sort().join('') !== deck);
  const between = q.match(/(\d+)보다 크고 (\d+)보다 작은/);
  return altitude(v, x.answer, /가장 큰/.test(q) ? 'max' : 'min', { bad, ...(between ? { rails: between.slice(1).map(BigInt) } : {}) });
}

// Lining up a protractor is no help with questions about units or parts of a right angle
function protractorNudge(x) {
  const q = x.question.ko;
  if (/단위|똑같이 90/.test(q)) return 'nudgeGeneral';
  return /^직각은 몇 도|직각을 똑같이 \d개로/.test(q) ? 'nudgeRight' : 'nudgeTool';
}

// What to think of first differs between a triangle and a quadrilateral, where two skills share a name
const FOUR = { nudgeCornerLeft: 'nudgeCornerLeftFour', nudgePair: 'nudgePairFour' };
const partsNudge = x => { const ko = x.question.ko, n = x.lesson.endsWith('7'); return /모두 같은 (삼각형|사각형)의 한 각/.test(ko) ? 'nudgeEqual' : /나머지/.test(ko) ? (n ? 'nudgeRestLine' : 'nudgeRestTurn') : null; };

// "A little bigger than ..." is not about knowing the set squares by heart
const setsNudge = x => (/조금|반쯤|가운데|사이/.test(x.question.ko) ? 'nudgeNear' : 'nudgeSets');

export function revealFor(x) {
  const entry = SKILLS[x.skill.en];
  if (!entry) return { nudge: 'nudgeGeneral', reveal: null, known: false };
  let reveal = null;
  try {
    reveal = entry[1] ? entry[1](x, x.choices.ko.map(parseKorean)) : null;
  } catch {
    reveal = null; // the text did not match what this skill expects: show the written explanation only
  }
  const four = x.lesson === '4-1-U2-L8' && FOUR[entry[0]], rest = /^The sum of the (three|four) angles$/.test(x.skill.en) && partsNudge(x);
  if (four || rest) return { nudge: four || rest, reveal, known: true };
  return { nudge: x.skill.en === 'How to use a protractor' ? protractorNudge(x) : x.skill.en === 'Angles of set squares' ? setsNudge(x) : entry[0], reveal, known: true };
}
