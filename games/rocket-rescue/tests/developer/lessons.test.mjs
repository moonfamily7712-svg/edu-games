// node --test tests/developer/lessons.test.mjs
// Lesson files: import, safety, question selection, reveals, nudges and Korean text.
// The reveals are worked out from the KOREAN text by tools/lesson-reveals.mjs.
// Here they are worked out again from the ENGLISH text with separate code, so one mistake cannot hide in both.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { root, content, loadGame } from './lib.mjs';
import { importUnit } from '../../tools/import-lessons.mjs';

const read = path => readFileSync(join(root, path), 'utf8');
const unit = JSON.parse(read('lessons/4-1-U1.json'));
const korean = JSON.parse(read('content.ko.json'));
const RR = loadGame();
const copy = value => JSON.parse(JSON.stringify(value));

/* ---------- reading English numbers ---------- */
const UNITS = { 만: 10n ** 4n, 억: 10n ** 8n, 조: 10n ** 12n };
const SCALES = { thousand: 10n ** 3n, million: 10n ** 6n, billion: 10n ** 9n, trillion: 10n ** 12n, quadrillion: 10n ** 15n };
const SMALL = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const PLACE_NAMES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions', 'hundred millions',
  'billions', 'ten billions', 'hundred billions', 'trillions', 'ten trillions', 'hundred trillions', 'quadrillions'];

function english(text) {
  const s = text.trim().replace(/ (won|people|books|times|weeks)$/, '');
  if (/^[\d,]+$/.test(s)) return BigInt(s.replaceAll(',', ''));
  if (/^[\d,]+[만억조]( [\d,]+[만억조])*( [\d,]+)?$/.test(s)) {
    return s.split(' ').reduce((sum, part) => sum + BigInt(part.replace(/[,만억조]/g, '')) * (UNITS[part.at(-1)] || 1n), 0n);
  }
  let total = 0n, group = 0n;
  for (const word of s.toLowerCase().split(/[\s-]+/)) {
    if (SMALL.includes(word)) group += BigInt(SMALL.indexOf(word));
    else if (TENS.includes(word)) group += BigInt(TENS.indexOf(word) + 2) * 10n;
    else if (word === 'hundred') group *= 100n;
    else if (SCALES[word]) { total += group * SCALES[word]; group = 0n; } else return null;
  }
  return total + group;
}
const numbersIn = text => (text.match(/\d[\d,]*\d|\d/g) || []).map(n => BigInt(n.replaceAll(',', '')));
const digit = (n, place) => BigInt(String(n).padStart(20, '0').at(-1 - place));

/* ---------- checking each kind of reveal ---------- */
function checkOrder(q, r) {
  const said = q.question.en.replaceAll('\n', ' ');
  const goal = /between|greater than [\d,]+ and less than/.test(said) && !/greatest|smallest|largest/.test(said) ? 'between'
    : /smallest|least|fewest|lowest|shortest|cheapest|nearest|closest/.test(said) ? 'min' : 'max';
  assert.equal(r.goal, goal, `${q.id} goal: ${said}`);
  const labelled = Object.fromEntries([...said.matchAll(/([A-Z][a-z]+ [A-D]|[A-D]): ([\d,]+)/g)].map(m => [m[1], english(m[2])]));
  const values = r.rows.map(row => {
    const text = q.choices.en[row.c], want = labelled[text] ?? english(text);
    assert.equal(BigInt(row.v), want, `${q.id} ${text}`);
    return want;
  });
  values.forEach((v, i) => assert.ok(!i || values[i - 1] > v, `${q.id} is in order, greatest first`));
  const rails = (r.rails || []).map(BigInt);
  if (rails.length) assert.deepEqual(rails, said.match(/greater than ([\d,]+) and less than ([\d,]+)/).slice(1).map(english), q.id);
  const cards = said.match(/every card ([\d, ]+?) once/)?.[1].split(', ').sort().join('');
  const allowed = r.rows.filter((row, i) => {
    const fitsCards = !cards || [...row.v].sort().join('') === cards;
    if (cards) assert.equal(!!row.bad, !fitsCards, `${q.id} cards`);
    return !row.bad && (!rails.length || (values[i] > rails[0] && values[i] < rails[1]));
  });
  const best = goal === 'min' ? allowed.at(-1) : allowed[0];
  if (goal === 'between') assert.equal(allowed.length, 1, q.id);
  assert.equal(best.c, q.answer, `${q.id}: the order points at the marked answer`);
}

function checkChart(q, r) {
  const rows = r.rows.map(BigInt), ring = r.ring || [], said = q.question.en, right = q.choices.en[q.answer], skill = q.skill.en;
  const same = (a, b) => assert.deepEqual(a, b, `${q.id} ${skill}: ${said} -> ${right}`);
  const isPlace = text => PLACE_NAMES.indexOf(text.replace(/ place$/, ''));
  if (skill === 'The place that decides' || skill === 'Correct comparisons') {
    const pair = skill === 'Correct comparisons' ? right : said;
    same(rows, numbersIn(pair).slice(0, 2));
    let first = 19;
    while (digit(rows[0], first) === digit(rows[1], first)) first--;
    if (String(rows[0]).length === String(rows[1]).length || ring.length) same(ring, [first]);
    if (skill === 'The place that decides') return same(isPlace(right), first);
    same(right.includes('<'), rows[0] < rows[1]);
    same(r.sign, rows[0] < rows[1] ? '<' : '>');
    return q.choices.en.forEach((c, i) => { const [a, b] = numbersIn(c); assert.equal(c.includes('<') ? a < b : a > b, i === q.answer, q.id); });
  }
  if (skill === 'Reading numbers') return same([rows[0], english(right)], [numbersIn(said)[0], rows[0]]);
  if (skill === 'Finding a digit') {
    const place = isPlace(said.match(/in the (.+?) place/)[1]);
    return same([rows[0], ring, digit(rows[0], place)], [numbersIn(said).at(-1), [place], english(right)]);
  }
  if (skill === 'Value of a digit') return same([rows[0], digit(rows[0], ring[0]) * 10n ** BigInt(ring[0])], [numbersIn(said)[0], english(right)]);
  if (skill === 'Finding a number by value') {
    return same([rows[0], digit(rows[0], ring[0]) * 10n ** BigInt(ring[0])], [english(right), numbersIn(said).at(-1)]);
  }
  if (skill === 'Counting zeros') {
    const n = english(said.match(/“(.+?)”/)[1]);
    return same([rows[0], BigInt(ring.length), ring], [n, english(right), [...String(n)].reverse().flatMap((d, i) => (d === '0' ? [i] : []))]);
  }
  if (skill === 'How many times as much') {
    const places = [...said.matchAll(/in the ([a-z ]+?) place/g)].map(m => isPlace(m[1]));
    return same([rows[0], ring, 10n ** BigInt(places[0] - places[1])], [numbersIn(said)[0], places, english(right)]);
  }
  if (rows.length === 2) return same(rows[0], rows[1] * english(right)); // how many of one number make the other
  if (skill === 'Writing numbers') same(english(said.split('\n').at(-1)), rows[0]);
  return same([rows[0], ring], [english(right), []]);
}

function checkDigits(q, r) {
  const line = q.question.en.split('\n').at(-1);
  const fits = [...'0123456789'].filter(d => {
    const [a, sign, b] = line.replace('□', d).split(' ');
    return sign === '<' ? english(a) < english(b) : english(a) > english(b);
  }).map(Number);
  assert.deepEqual(r.fits, fits, q.id);
  assert.equal(english(q.choices.en[q.answer]), BigInt(fits.length), q.id);
  assert.equal(r.line.en, line, q.id);
}

function checkJumps(q, r) {
  const points = r.points.map(p => english(p.en)), step = english(r.step.en), right = english(q.choices.en[q.answer]);
  points.forEach((v, i) => {
    if (i) assert.equal(v, r.op === '+' ? points[i - 1] + step : r.op === '-' ? points[i - 1] - step : points[i - 1] * step, `${q.id} hop ${i}`);
  });
  assert.equal(r.hole >= 0 ? points[r.hole] : step, right, q.id);
  // every number she was given is on the picture (counts such as "9 jumps" or "3 bills" are not numbers on the line)
  if (q.question.en.includes('→')) assert.deepEqual(points.filter((v, i) => i !== r.hole), numbersIn(q.question.en.split('\n').at(-1)), q.id);
}

test('all 700 reveals agree with the English text and the marked answer', () => {
  const count = {}, checks = { altitude: checkOrder, chart: checkChart, digits: checkDigits, jumps: checkJumps };
  unit.questions.forEach(q => {
    const type = q.reveal ? q.reveal.type : 'none';
    count[type] = (count[type] || 0) + 1;
    if (q.reveal) checks[type](q, q.reveal);
  });
  assert.equal(unit.questions.length, 700);
  console.log('# reveals checked: ' + JSON.stringify(count));
  assert.ok(unit.questions.filter(q => q.lesson.endsWith('L7')).every(q => q.reveal), 'every Lesson 7 question has a picture of the maths');
});

test('a nudge never says the answer, and says something in both languages', () => {
  const ui = content().ui;
  unit.questions.forEach(q => {
    for (const [words, lang] of [[ui, 'en'], [korean.ui, 'ko']]) {
      const nudge = words[q.nudge], answer = q.choices[lang][q.answer].trim();
      assert.ok(nudge, `${q.nudge} ${lang}`);
      const safe = answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      assert.ok(!new RegExp(`(^|[^\\d\\p{L}])${safe}($|[^\\d\\p{L}])`, 'u').test(nudge), `${q.id}: "${answer}" is in "${nudge}"`);
    }
  });
});

test('no Korean text is missing, and every {value} is kept', () => {
  const file = content(), names = text => (text.match(/\{\w+\}/g) || []).sort().join();
  const compare = (en, ko, path) => Object.entries(en).forEach(([key, text]) => {
    assert.equal(typeof ko[key], 'string', `${path}.${key}`);
    if (text) assert.ok(ko[key].trim(), `${path}.${key} is empty`);
    assert.equal(names(ko[key]), names(text), `${path}.${key}`);
  });
  compare(file.ui, korean.ui, 'ui');
  assert.deepEqual(Object.keys(korean.ui).filter(key => !(key in file.ui)), [], 'no leftover keys');
  // every sentence a player can meet on a planet: after localising, no English sentence is left
  RR.lang = 'ko';
  const local = RR.localize(file, korean), left = [];
  RR.lang = 'en';
  const walk = (en, ko, path) => {
    if (typeof en === 'string') {
      if (/[a-z]{2,} [a-z]{2,}/i.test(en) && !/[가-힣]/.test(ko)) left.push(`${path}: ${ko}`);
    } else if (en && typeof en === 'object') Object.keys(en).forEach(key => walk(en[key], ko[key], `${path}.${key}`));
  };
  walk(file.planets, local.planets, 'planets');
  walk(file.bands, local.bands, 'bands');
  assert.deepEqual(left, []);
});

test('Korean particles follow the sound of the word or digit before them', () => {
  for (const [text, want] of [
    ['5[으로/로]', '5로'], ['3[은/는]', '3은'], ['2[은/는]', '2는'], ['10[을/를]', '10을'], ['허그비[이/가]', '허그비가'], ['행성[이/가]', '행성이'], ['8[으로/로]', '8로'], ['7[으로/로]', '7로']
  ]) assert.equal(RR.josa(text), want);
  Object.entries(korean.ui).forEach(([key, text]) => assert.doesNotMatch(RR.josa(RR.fill(text, {})), /\[[가-힣]+\/[가-힣]+\]/, key));
});

test('the import gives the same file again, keeps every word, and refuses unknown units', async t => {
  assert.deepEqual(copy(RR.validateLessons(unit)), []);
  assert.equal(read('build/lessons/4-1-U1.json'), read('lessons/4-1-U1.json'), 'the build has the same lessons');
  unit.lessons.forEach(l => assert.equal(unit.questions.filter(q => q.lesson === l.id).length, 100));
  if (!process.env.LESSON_SOURCE) return t.diagnostic('set LESSON_SOURCE=<original file> to compare with the original');
  const source = JSON.parse(readFileSync(process.env.LESSON_SOURCE, 'utf8')), again = importUnit(source, '4-1-U1');
  assert.deepEqual(copy(again.file || again), unit);
  const original = new Map(source.questions.map(q => [q.id, q]));
  unit.questions.forEach(q => ['question', 'choices', 'answer', 'explanation', 'level', 'skill', 'lesson'].forEach(key => {
    assert.deepEqual(q[key], original.get(q.id)[key], `${q.id} ${key}`);
  }));
  assert.throws(() => importUnit(source, 'no-such-unit'));
});

test('a damaged lesson file is refused in plain words', () => {
  const broken = change => { const f = copy(unit); change(f); return RR.validateLessons(f); };
  const q = 610;
  for (const [name, change] of Object.entries({
    'answer out of range': f => { f.questions[q].answer = 4; },
    'three choices': f => { f.questions[q].choices.en.pop(); },
    'two equal choices': f => { f.questions[q].choices.ko[1] = f.questions[q].choices.ko[0]; },
    'missing Korean': f => { delete f.questions[q].question.ko; },
    'reveal against the answer': f => { f.questions[q].answer = (f.questions[q].answer + 1) % 4; },
    'two questions with one id': f => { f.questions[q].id = f.questions[q + 1].id; },
    'too few questions': f => { f.questions = f.questions.slice(0, 603); },
    'no example': f => { delete f.lessons[6].example; },
    'missing picture': f => { f.images = {}; }
  })) {
    const problems = broken(change);
    assert.ok(problems.length, name);
    problems.forEach(p => assert.doesNotMatch(p, /\{\w+\}|undefined|\[object/, name));
  }
  for (const nonsense of [null, 7, [], {}, { questions: 1 }]) assert.ok(RR.validateLessons(nonsense).length);
  RR.addUnit('4-1-U1', 'not json');
  assert.equal(RR.units['4-1-U1'].file, null);
});

test('pictures: only plain drawing is allowed, and the description does not give the answer', () => {
  for (const bad of [
    '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', '<svg xmlns="http://www.w3.org/2000/svg" onload="x()"></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><image href="https://example.com/a.png"/></svg>', '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject/></svg>',
    '<svg xmlns="http://www.w3.org/2000/svg"><path style="fill:url(//x)"/></svg>', '<p>hello</p>'
  ]) assert.equal(!!RR.safeSvg(bad), false, bad);
  Object.values(unit.images).forEach(svg => assert.ok(RR.safeSvg(svg)));
  unit.questions.filter(q => q.image).forEach(q => ['ko', 'en'].forEach(lang => {
    const numbers = q.alt[lang].replace(/\d+(칸| (equal )?(space|step|part|interval))/g, '').match(/\d[\d,]*[만억조]?( \d+[만억조])*/g) || [];
    assert.ok(q.alt[lang].length > 10);
    assert.ok(!numbers.includes(q.choices[lang][q.answer]), `${q.id}: ${q.alt[lang]}`);
  }));
});

/* ---------- which question comes next ---------- */
const seeded = seed => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
function fly(questions, record, random, right, plan) {
  const flight = RR.newFlight(record, { plan }), review = Object.keys(record.review), log = [];
  for (const level of RR.FLIGHT_LEVELS) {
    const seen = q => (record.q[q.id] || [0])[0], used = log.map(e => e.q.id);
    const least = Math.min(...questions.filter(q => q.level === level && !used.includes(q.id)).map(seen));
    const { q, why } = RR.nextQuestion(questions, level, record, flight, random);
    assert.equal(q.level, level);
    assert.ok(!used.includes(q.id), 'no question twice in a flight');
    assert.equal(seen(q), least, 'new questions come before old ones');
    const ok = right(q);
    RR.recordFirstLaunch(record, flight, q, ok);
    log.push({ q, why, ok });
  }
  return { log, review };
}

test('ten flights in a row show all 100 questions of every lesson once, and each flight spreads the skills', () => {
  for (const lesson of unit.lessons) for (let seed = 1; seed <= 20; seed++) {
    const questions = unit.questions.filter(q => q.lesson === lesson.id), record = RR.newLessonRecord(), random = seeded(seed), all = [];
    for (let n = 0; n < 10; n++) {
      const { log } = fly(questions, record, random, () => true);
      assert.deepEqual(log.map(e => e.q.level), [1, 1, 1, 1, 2, 2, 2, 2, 3, 3]);
      if (n < 5) {
        for (const level of [1, 2, 3]) {
          const mine = log.filter(e => e.q.level === level).map(e => e.q.skill.en);
          const kinds = new Set(questions.filter(q => q.level === level).map(q => q.skill.en)).size;
          assert.ok(new Set(mine).size >= Math.min(mine.length, kinds) - 1, `${lesson.id} flight ${n + 1} level ${level}: ${mine}`);
        }
      }
      all.push(...log.map(e => e.q.id));
    }
    assert.equal(new Set(all).size, 100, lesson.id);
    const eleventh = fly(questions, record, random, () => true).log;
    assert.equal(eleventh.length, 10, 'an eleventh flight still works');
  }
});

test('with misses: the skill comes back in the same flight, then in the next one, until it is right twice', () => {
  const same = { chances: 0, back: 0 };
  for (const lesson of unit.lessons) for (let seed = 1; seed <= 20; seed++) {
    const questions = unit.questions.filter(q => q.lesson === lesson.id), record = RR.newLessonRecord(), random = seeded(seed), all = [];
    for (let n = 0; n < 10; n++) {
      const left = (skill, level) => questions.some(q => q.level === level && q.skill.en === skill && !(q.id in record.q));
      const { log, review } = fly(questions, record, random, () => random() > .3);
      assert.ok(log.filter(e => e.why === 'review').length <= 2, 'at most two from the review list');
      log.filter(e => e.why === 'review').forEach(e => assert.ok(review.includes(e.q.skill.en)));
      log.forEach((e, i) => {
        const next = log[i + 1];
        if (e.ok || !next || next.q.level !== e.q.level) return;
        const again = log.slice(i + 1).some(x => x.q.level === e.q.level && x.q.skill.en === e.q.skill.en);
        if (again || left(e.q.skill.en, e.q.level)) { same.chances++; if (next.q.skill.en === e.q.skill.en || next.why === 'missed') same.back++; }
      });
      all.push(...log.map(e => e.q.id));
    }
    assert.equal(new Set(all).size, 100, 'misses do not make a question repeat before all are seen');
  }
  assert.equal(same.back, same.chances, 'a missed skill is the next question of its level');
  const record = RR.newLessonRecord(), q = unit.questions[600], flight = RR.newFlight(record), skill = q.skill.en;
  RR.recordFirstLaunch(record, flight, q, false);
  assert.equal(record.review[skill], 0);
  RR.recordFirstLaunch(record, flight, q, true);
  assert.equal(record.review[skill], 1);
  RR.recordFirstLaunch(record, flight, q, false);
  assert.equal(record.review[skill], 0, 'a new miss starts the count again');
  RR.recordFirstLaunch(record, flight, q, true);
  RR.recordFirstLaunch(record, flight, q, true);
  assert.equal(skill in record.review, false);
});

test('choices are shuffled evenly, unless they are labels in a picture', () => {
  const random = seeded(3), places = [0, 0, 0, 0], q = unit.questions[600];
  for (let i = 0; i < 4000; i++) places[RR.choiceOrder(q, random).indexOf(q.answer)]++;
  places.forEach(n => assert.ok(Math.abs(n - 1000) < 130, places.join()));
  assert.deepEqual([...RR.choiceOrder({ choices: { ko: ['②', '④', '①', '③'] } }, random)], [2, 0, 3, 1]);
});

test('altered saved lessons are cleaned', () => {
  const odd = { '4-1-U1-L7': { q: { a: [2, 9], b: 'x', c: [-1, 0], d: [1.5, 1] }, review: { s: 1, t: 'x', u: 50 }, flights: -3, best: 99 }, '<b>': {}, x: null };
  const clean = copy(RR.cleanLessons(odd)), one = clean['4-1-U1-L7'];
  assert.deepEqual(one.q, { a: [2, 2] });
  assert.deepEqual(one.review.s, 1);
  assert.equal('t' in one.review, false);
  assert.ok(one.flights >= 0 && one.best <= 10);
  assert.equal('<b>' in clean, false);
  for (const nonsense of [null, 4, 'x', []]) assert.deepEqual(copy(RR.cleanLessons(nonsense)), {});
});

test('every lesson file in lessons/ is used by a planet, and the planet opens on a lesson that exists', () => {
  const planets = content().planets.filter(p => p.status === 'lessons');
  assert.deepEqual(readdirSync(join(root, 'lessons')).sort(), planets.map(p => p.unit + '.json').sort());
  assert.equal(planets[0].currentLesson, 7);
  assert.ok(unit.lessons.some(l => l.number === planets[0].currentLesson));
});
