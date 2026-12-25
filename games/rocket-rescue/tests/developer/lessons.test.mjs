// node --test tests/developer/lessons.test.mjs
// Lesson files: import, safety, question selection, reveals, nudges and Korean text.
// The reveals are worked out from the KOREAN text by tools/lesson-reveals.mjs.
// Here they are worked out again from the ENGLISH text with separate code, so one mistake cannot hide in both.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { root, content, loadGame } from './lib.mjs';
import { importUnit, closingQuestion } from '../../tools/import-lessons.mjs';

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
  assert.deepEqual(one.q, { a: [2, 2, 0] });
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

/* ---------- why the answer is the answer (LE-01) ---------- */
const deciding = unit.questions.filter(q => q.reveal && q.reveal.type === 'altitude' && q.reveal.goal !== 'between');
test('LE-01: the computed line is right for every greatest and smallest question, in both languages', () => {
  RR.uiKo = korean.ui;
  const count = {}, sound = { 0: '과', 1: '과', 2: '와', 3: '과', 4: '와', 5: '와', 6: '과', 7: '과', 8: '과', 9: '와' };
  const topic = { 0: '은', 1: '은', 2: '는', 3: '은', 4: '는', 5: '는', 6: '은', 7: '은', 8: '은', 9: '는' };
  deciding.forEach(q => {
    // worked out again from the English choices and question, not from the reveal rows
    const said = q.question.en.replaceAll('\n', ' '), min = /smallest|least|fewest|lowest|shortest|cheapest|nearest|closest/.test(said);
    const labelled = Object.fromEntries([...said.matchAll(/([A-Z][a-z]+ [A-D]|[A-D]): ([\d,]+)/g)].map(m => [m[1], english(m[2])]));
    const bad = new Set(q.reveal.rows.filter(r => r.bad).map(r => r.c));
    const values = q.choices.en.map((c, i) => (bad.has(i) ? null : labelled[c] ?? english(c)));
    const answer = values[q.answer], others = values.filter((v, i) => v !== null && i !== q.answer);
    const rival = others.reduce((a, b) => ((min ? b < a : b > a) ? b : a));
    const a = String(answer), b = String(rival), sign = min ? '<' : '>', line = copy(RR.reveals.decisionText(q.reveal)), comma = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
    let want;
    if (a.length !== b.length) {
      want = { ko: `${a}${topic[a.at(-1)]} ${a.length}자리, ${b}${topic[b.at(-1)]} ${b.length}자리: ${a.length} ${sign} ${b.length}`, en: `${comma(a)} has ${a.length} digits and ${comma(b)} has ${b.length} digits: ${a.length} ${sign} ${b.length}` };
    } else {
      let place = 19;
      while (digit(answer, place) === digit(rival, place)) place--;
      const name = ['일', '십', '백', '천', '만', '십만', '백만', '천만', '억', '십억', '백억', '천억', '조', '십조', '백조', '천조'][place];
      const x = digit(answer, place), y = digit(rival, place);
      assert.ok(min ? x < y : x > y, q.id);
      want = { ko: `${a}${sound[a.at(-1)]} ${b}: ${name}의 자리에서 ${x} ${sign} ${y}`, en: `${comma(a)} and ${comma(b)}: ${x} ${sign} ${y} in the ${PLACE_NAMES[place]} place` };
    }
    assert.deepEqual(line, want, q.id);
    if (q.lesson.endsWith('L7')) count[q.skill.en] = (count[q.skill.en] || 0) + 1;
  });
  assert.deepEqual(count, { 'Finding the greatest number': 14, 'Finding the smallest number': 13, 'Comparing different forms': 10, 'Comparing in real life': 10, 'Making a number to fit': 10 });
  assert.equal(RR.reveals.decisionText(unit.questions.find(q => q.id.endsWith('L7-004')).reveal).ko, '2525004와 2525001: 일의 자리에서 4 > 1');
  assert.deepEqual(copy(RR.reveals.decisionText({ type: 'altitude', goal: 'max', rows: [{ c: 0, v: '12345678' }, { c: 1, v: '9999999' }, { c: 2, v: '5' }, { c: 3, v: '4' }] })),
    { ko: '12345678은 8자리, 9999999는 7자리: 8 > 7', en: '12,345,678 has 8 digits and 9,999,999 has 7 digits: 8 > 7' });
});

test('LE-05: only questions about different forms hold the digits back', () => {
  assert.deepEqual([...new Set(unit.questions.filter(q => RR.needsConverting(q)).map(q => q.skill.en))], ['Comparing different forms']);
  assert.equal(unit.questions.filter(q => RR.needsConverting(q)).length, 10);
});

test('LE-06: closing questions come from the lesson plan', () => {
  assert.equal(unit.lessons[6].ask.ko, '자릿수가 다를 때와 같을 때 어떻게 비교해?');
  assert.match(unit.lessons[6].ask.en, /^How do you compare/);
  assert.equal(unit.lessons[1].ask, undefined, 'a plan without a question in quotation marks has none');
  assert.equal(closingQuestion({ ko: '“왜?”', en: 'Explain.' }), null);
});

test('A11Y-B09: spoken Korean for every question has no signs left and joins no broken sentence', () => {
  RR.lang = 'ko';
  const say = text => RR.spoken(text);
  for (const [text, want] of [
    ['5500000 < 5523379 < 5600000이에요.', '5523379는 5500000보다 크고 5600000보다 작아요.'],
    ['214076 < 8735640이 맞아요.', '214076은 8735640보다 작다가 맞아요.'],
    ['9억 800만 > 9억 80만', '9억 800만은 9억 80만보다 크다'],
    ['2525004와 2525001: 일의 자리에서 4 > 1', '2525004와 2525001: 일의 자리에서 4는 1보다 크다'],
    ['5□5188 > 578640', '5빈칸5188은 578640보다 크다'],
    ['10000 - 9900 = 100이에요.', '10000 빼기 9900은 100이에요.'], ['7 + 8 = 15', '7 더하기 8은 15']
  ]) assert.equal(say(text), want);
  unit.questions.forEach(q => {
    const texts = [q.question.ko, q.explanation.ko, ...q.choices.ko];
    const line = RR.reveals.decisionText(q.reveal);
    if (line) texts.push(line.ko);
    texts.flatMap(t => t.split('\n')).forEach(t => {
      const spoken = say(t);
      assert.doesNotMatch(spoken, /[<>=□]|\d - \d/, `${q.id}: ${t} -> ${spoken}`);
      assert.doesNotMatch(spoken, /다이에요|다예요|다[이] |[가-힣]가보다|보다보다/, `${q.id}: ${t} -> ${spoken}`);
      assert.doesNotMatch(spoken, /\[[가-힣]+\//, q.id);
    });
  });
  RR.lang = 'en';
});

test('S-09: only the drawing parts in use are allowed in pictures', () => {
  const wrap = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9">${inner}</svg>`;
  assert.ok(RR.safeSvg(wrap('<rect x="1" y="1" width="2" height="2" fill="#fff"/><text x="1" y="2">10만 → 20만</text>')));
  for (const bad of ['<x:script xmlns:x="http://www.w3.org/2000/svg">1</x:script>', '<g/>', '<path style="x"/>', '<path fill="url(#a)"/>', '<path d="M0 0" onclick="x()"/>', '<path d="M0 0"onclick="x"/>',
    '<text x=1>a</text>', '<text>&#60;script&#62;</text>', '<!-- x -->', '<rect fill="&#117;rl(x)"/>', '<path d=\'M0\'/>', '< path/>', '<rect href="x"/>']) assert.equal(RR.safeSvg(wrap(bad)), false, bad);
});

/* ---------- unfinished flights and the adult record ---------- */
test('QA-13: a flight can be packed and taken up again at every point; damaged ones are dropped', () => {
  const questions = unit.questions.filter(q => q.lesson.endsWith('L7'));
  for (let seed = 1; seed <= 30; seed++) {
    const record = RR.newLessonRecord(), random = seeded(seed), flight = RR.newFlight(record), items = [];
    for (let i = 0; i < 10; i++) {
      const { q } = RR.nextQuestion(questions, RR.FLIGHT_LEVELS[i], record, flight, random), order = RR.choiceOrder(q, random);
      const wrong = [0, 1, 2, 3].filter(k => order[k] !== q.answer), misses = Math.floor(random() * 3), st = { q, order, visited: [], phase: 'pick', hint: 0, tries: 0, firstTry: false, misses: [] };
      items.push(st);
      const check = index => {
        const now = RR.packFlight(index, items, flight), kept = RR.cleanLessons(JSON.parse(JSON.stringify({ L: { ...record, now } }))).L.now, back = RR.unpackFlight(questions, kept);
        assert.ok(back, `seed ${seed} question ${i} ${st.phase}`);
        assert.equal(back.i, index);
        assert.deepEqual(copy(back.items), copy(items));
        assert.deepEqual(copy({ ...back.flight, used: 0 }), copy({ ...flight, used: 0 }));
        assert.equal(back.flight.used.map(x => x.id).join(), flight.used.map(x => x.id).join());
      };
      check(i);
      RR.recordFirstLaunch(record, flight, q, !misses);
      for (let m = 0; m < misses; m++) { st.visited.push(wrong[m]); st.tries++; st.phase = m ? 'collect' : 'pick'; check(i); }
      st.tries++; st.phase = 'done'; st.firstTry = !misses;
      check(i);
      if (i < 9) check(i + 1);
    }
    const good = JSON.parse(JSON.stringify(RR.packFlight(9, items, flight)));
    for (const spoil of [n => { n.i = 3; }, n => { n.i = 10; }, n => { n.items[2][0] = 'nope'; }, n => { n.items[0][3] = 'pick'; n.items[0][2] = ''; }, n => { n.items[1][1] = '0012'; }, n => { n.items = 5; },
      n => { n.items[3] = n.items[2]; }, n => { n.items[9][2] = String(items[9].order.indexOf(items[9].q.answer)); }, n => { delete n.missed; }, n => { n.items[0] = null; }]) {
      const n = copy(good);
      spoil(n);
      const kept = RR.cleanLessons({ L: { q: {}, now: n } }).L.now;
      assert.equal(kept ? RR.unpackFlight(questions, kept) : null, null, spoil.toString());
    }
  }
});

test('LE-02: alone, with a hint and missed are counted apart, and older records say what is not known', () => {
  const questions = unit.questions.filter(q => q.lesson.endsWith('L7')), [a, b, c, d] = questions, record = RR.newLessonRecord(), flight = RR.newFlight(record);
  RR.recordFirstLaunch(record, flight, a, true);
  RR.recordFirstLaunch(record, flight, b, false, true);
  RR.recordFirstLaunch(record, flight, c, false);
  let [row] = RR.skillTable(questions, record);
  assert.deepEqual([row.seen, row.right, row.hinted, row.missed, row.unknown, copy(row.last)], [3, 1, 1, 1, 0, [1, 1, 1]]);
  RR.recordFirstLaunch(record, RR.newFlight(record), d, true);
  [row] = RR.skillTable(questions, record);
  assert.deepEqual([row.seen, row.right, copy(row.last)], [4, 2, [1, 0, 0]], 'the latest flight starts again');
  // a record saved by the version before this one
  const old = RR.cleanLessons({ L: { q: { [a.id]: [3, 1], [b.id]: [1, 1] }, review: { [a.skill.en]: 1 }, flights: 2, best: 6 } }).L;
  assert.deepEqual(copy(old), { q: { [a.id]: [3, 1, 0, 2], [b.id]: [1, 1, 0] }, review: { [a.skill.en]: 1 }, flights: 2, best: 6, last: {} });
  RR.recordFirstLaunch(old, RR.newFlight(old), a, false, true);
  [row] = RR.skillTable(questions, old);
  assert.deepEqual([row.seen, row.right, row.hinted, row.missed, row.unknown], [5, 2, 1, 0, 2]);
  assert.deepEqual(copy(RR.cleanLessons(JSON.parse(JSON.stringify({ L: old }))).L), copy(old), 'and it survives another save');
});

test('QA-16: messages about a damaged lesson file follow the language', () => {
  const f = copy(unit);
  f.questions[0].answer = 9;
  RR.lang = 'ko';
  RR.addUnit('4-1-U1', JSON.stringify(f));
  assert.match(RR.units['4-1-U1'].problems[0], /[가-힣]/);
  RR.lang = 'en';
  assert.equal(RR.units['4-1-U1'].problems[0], '4-1-U1-L1-001: the answer must be a position from 0 to 3.');
  assert.equal(RR.units['4-1-U1'].file, null);
});
