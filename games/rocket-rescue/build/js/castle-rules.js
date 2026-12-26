/* Castle Smash (Unit 3, multiplying and dividing): what a question asks, the answer worked out from its numbers, tips, spoken form, and how
   the ice melts. Pure rules: no drawing, no storage.
   q.castle = { way, kind, ...numbers, unit }
     way: N she writes the number, B she picks one of the four choices, A she sets the number of throws, A4 the throws and then what is left.
     unit: { ko, en } what is counted, shown beside her number
   Kinds, with their numbers:
     tens a, b: a × b with b a whole number of tens        ten a, b: the same when a × (b ÷ 10) is given in the question
     product a, b                                          mistake a, b: the tens digit was used as ones
     change a, b, paid                                     bags a, b, c: a in a bag, b bags in a box, c boxes
     undo by, was ('+' or '-'), wrong: the first number was changed by `by` with the wrong sign and gave `wrong`
     hole a, to: a × □ = to                                fit a, under: the greatest digit in a × □0 < under
     digit left, by, to: "22□" × by = to                   split a, b, part: a × b = a × part + a × ?
     estimate a, b                                         same a, b          compare goal ('max' or 'min'), list: [a, b] in the order of the choices
   Dividing (a ÷ b = quotient q, remainder r):
     quot a, b: exact, way A                               rest a, b, ask ('both' or 'rest'), way A4: 'rest' when only the remainder is asked
     back by, was, wrong: as undo, but then divided, way A4. The first number is hidden until she has it
       per: what one throw stands for in the story: people, piece, day or bag
     full a, b: full boxes      bus a, b: buses for all    most b: the greatest remainder       cannot b: which cannot be a remainder (B)
     number b, q, r, want ('least', 'most' or 'given'): the number that was divided              guess a, b, a2, b2: a2 ÷ b2 as an estimate of a ÷ b
     check a, b: the equation that checks it (B)           order goal, list: quotients to compare (B)
     only a, b: something is left, but only the quotient is asked, way A
     two n, each, b: n boxes of `each`, shared among b people, way A. How many there are in all is hidden until the question is done
     fix a, b, x, y: x throws with y left were made already and are wrong, way A4. She starts from them
     cards cards, want ('least' or 'most'): the least (greatest) three-digit number from five cards, divided by the greatest (least) two-digit number
       from the other two, way A4. Both numbers are hidden, and the ice that is left too, because nothing may be left
     digits a list, want (1 or 2): which quotient has that many digits (B)                       step a, b, t: a take away b × t
     divisor a, q: a ÷ □ = q                               road, lake a, b, thing ('tree' or 'bench'): one every b along a. A road has one at both ends */
(function (g) {
  'use strict';
  const RR = g.RR = g.RR || {};
  const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  const nearest = (n, step) => Math.floor((n + step / 2) / step) * step;
  const commas = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  const numbers = text => (String(text).replace(/(\d),(?=\d{3})/g, '$1').match(/\d+/g) || []).map(Number);
  const MOST = 999999; // the largest number she can write: six digits
  const WAYS = { N: true, B: true, A: true, A4: true };
  const tens = b => Math.floor(b / 10) * 10, ones = b => b % 10, digitUp = b => Math.floor(b / 10);
  const zeros = n => /0*$/.exec(String(n))[0].length, bare = n => Number(String(n).replace(/0+$/, ''));
  const byZeros = (x, y) => x * 10 === y || x === y * 10;
  const slip = (x, y) => [10, 100, 1000].includes(Math.abs(x - y));
  // Is any number carried in the written a × b: while multiplying, or when the rows are added?
  const carries = (a, b) => {
    const digits = n => String(n).split('').reverse().map(Number);
    const once = d => { let up = 0; return digits(a).some((v, i, all) => { const n = v * d + up; up = Math.floor(n / 10); return up > 0 && i < all.length - 1; }); };
    if (digits(b).some(once)) return true;
    if (b % 10 === 0) return false;
    const p = digits(a * ones(b)), r = digits(a * tens(b));
    let up = 0;
    return r.some((v, i) => { up = v + (p[i] || 0) + up > 9 ? 1 : 0; return up > 0 && i < r.length - 1; });
  };
  const carrySlip = (x, y, c) => slip(x, y) && carries(c.a, c.b);
  const factor = v => whole(v, 2, 9999);
  // Is anything borrowed in the written a - b?
  const borrows = (a, b) => [1, 10, 100, 1000].some(p => a % (p * 10) < b % (p * 10));
  const over = (a, b) => ({ a, b, q: Math.floor(a / b), r: a % b });
  const division = c => factor(c.a) && whole(c.b, 2, 99) && c.a >= c.b && over(c.a, c.b).q <= 99;
  const PER = [undefined, 'people', 'piece', 'day', 'bag', 'box'];
  // The cards: every way to lay three and then two of them, a 0 never in front
  function made(c) {
    const lay = (list, n) => (n ? list.flatMap((d, i) => lay(list.filter((_, k) => k !== i), n - 1).map(rest => [d, ...rest])) : [[]]), least = c.want === 'least';
    const best = (list, n, low) => lay(list, n).filter(v => v[0] > 0).map(v => [Number(v.join('')), v]).sort((p, q) => (low ? p[0] - q[0] : q[0] - p[0]))[0];
    const top = best(c.cards, 3, least), under = best(c.cards.filter(d => !top[1].includes(d)), 2, !least);
    return { a: top[0], b: under[0] };
  }

  /* For each kind: are its numbers sensible, the answer (a number, or the test a choice must pass), the rows of the tip table
     [does it fit her number x, tip], the tip when none fits or two different ones do, and the tip for a hint before any miss */
  const KINDS = {
    tens: {
      ok: c => factor(c.a) && whole(c.b, 10, 90) && c.b % 10 === 0, answer: c => c.a * c.b,
      rows: [[(x, y) => byZeros(x, y) || x * 100 === y, 1], [(x, y, c) => [c.a, c.a * 10].includes(Math.abs(x - y)), 1], [carrySlip, 8]], other: 1, hint: 1
    },
    ten: {
      ok: c => KINDS.tens.ok(c), answer: c => c.a * c.b,
      rows: [[(x, y) => x * 10 === y, 2], [(x, y) => x === y / 10 + 10, 3], [(x, y) => x === y * 10, 4], [(x, y, c) => [c.a, c.a * 10].includes(Math.abs(x - y)), 1], [carrySlip, 8]], other: 1, hint: 2
    },
    product: {
      ok: c => factor(c.a) && whole(c.b, 11, 99) && c.b % 10 > 0, answer: c => c.a * c.b,
      rows: [[(x, y, c) => !c.story && x === c.a * digitUp(c.b) + c.a * ones(c.b), 5], [(x, y, c) => [c.a, c.a * 10].includes(Math.abs(x - y)), 7], [carrySlip, 8]], other: 29, hint: 29
    },
    mistake: {
      ok: c => KINDS.product.ok(c), answer: c => c.a * c.b,
      rows: [[(x, y, c) => x === c.a * digitUp(c.b) + c.a * ones(c.b), 5], [(x, y, c) => x === 10 * (c.a * digitUp(c.b) + c.a * ones(c.b)), 6], [(x, y, c) => [c.a, c.a * 10].includes(Math.abs(x - y)), 7], [carrySlip, 8]], other: 29, hint: 5
    },
    change: {
      ok: c => factor(c.a) && whole(c.b, 2, 99) && whole(c.paid, c.a * c.b + 1, MOST), answer: c => c.paid - c.a * c.b,
      rows: [[(x, y, c) => x === c.a * c.b, 20], [(x, y, c) => Math.abs(x - y) === c.a, 21]], other: 22, hint: 22
    },
    bags: {
      ok: c => factor(c.a) && whole(c.b, 2, 9) && whole(c.c, 2, 99), answer: c => c.a * c.b * c.c,
      rows: [[(x, y) => byZeros(x, y) || x * 100 === y, 1], [(x, y, c) => x === c.a * c.c, 23]], other: 24, hint: 24
    },
    undo: {
      ok: c => whole(c.by, 2, 99) && ['+', '-'].includes(c.was) && whole(c.wrong, 1, 9999) && C.first(c) > 0, answer: c => C.first(c) * c.by,
      rows: [[(x, y, c) => x === c.wrong * c.by || x === c.wrong, 25], [(x, y, c) => x === (c.wrong + (c.was === '+' ? c.by : -c.by)) * c.by, 26], [(x, y, c) => [C.first(c), C.first(c) * 10].includes(Math.abs(x - y)), 7], [(x, y, c) => slip(x, y) && carries(C.first(c), c.by), 8]], other: 29, hint: 26
    },
    hole: { ok: c => factor(c.a) && whole(c.to, c.a, MOST) && c.to % c.a === 0, answer: c => c.to / c.a, rows: [[byZeros, 16]], other: 17, hint: 17 },
    fit: {
      ok: c => factor(c.a) && whole(c.under, c.a * 10 + 1, MOST) && KINDS.fit.answer(c) < 9, answer: c => Math.min(9, Math.ceil(c.under / (c.a * 10)) - 1),
      rows: [[(x, y) => x === y * 10, 30]], other: 19, hint: 19
    },
    digit: {
      ok: c => typeof c.left === 'string' && /^(?=\d*□\d*$)[\d□]{3}$/.test(c.left) && whole(c.by, 2, 99) && whole(c.to, 1, MOST) && fitting(c).length === 1, answer: c => fitting(c)[0],
      rows: [[(x, y, c) => x === Number(c.left.replace('□', y)), 30]], other: c => (c.left.endsWith('□') ? 18 : 17), hint: c => (c.left.endsWith('□') ? 18 : 17)
    },
    split: {
      ok: c => factor(c.a) && whole(c.b, 11, 99) && [tens(c.b), ones(c.b)].includes(c.part), answer: c => c.b - c.part,
      right: (list, c) => list.length === 2 && list[0] === c.a && list[1] === c.b - c.part,
      rows: [[(x, y, c) => x === c.b, 10], [(x, y, c) => c.part < 10 && x * 10 === y, 9]], other: 11, hint: 11, seen: list => list[1]
    },
    estimate: {
      ok: c => factor(c.a) && whole(c.b, 11, 99), answer: c => C.near(c)[0] * C.near(c)[1],
      right: (list, c) => list.length === 1 && list[0] === KINDS.estimate.answer(c), rows: [[byZeros, 12]], other: 13, hint: 13, seen: list => list[0]
    },
    same: {
      ok: c => factor(c.a) && whole(c.b, 2, 99), answer: c => c.a * c.b, right: (list, c) => list.length === 2 && list[0] * list[1] === c.a * c.b,
      rows: [[([p, q], y, c) => (p * 10 === c.a && q === c.b) || (p === c.a && q * 10 === c.b), 14]], other: 15, hint: 14, seen: list => list
    },
    compare: {
      ok: c => ['max', 'min'].includes(c.goal) && Array.isArray(c.list) && c.list.length === 4 && c.list.every(p => Array.isArray(p) && p.length === 2 && factor(p[0]) && whole(p[1], 2, 99)) && new Set(c.list.map(([a, b]) => a * b)).size === 4,
      answer: c => Math[c.goal](...c.list.map(([a, b]) => a * b)), right: (list, c) => list.length === 2 && list[0] * list[1] === KINDS.compare.answer(c),
      rows: [[([p], y, c) => p === Math[c.goal](...c.list.map(([a]) => a)), 27]], other: 28, hint: 28, seen: list => list
    },
    /* ---------- dividing ---------- */
    quot: { way: 'A', div: true, ok: c => division(c) && c.a % c.b === 0 && PER.includes(c.per), answer: c => c.a / c.b },
    rest: {
      way: 'A4', div: true, ok: c => division(c) && c.a % c.b > 0 && ['both', 'rest'].includes(c.ask) && PER.includes(c.per), answer: c => c.a % c.b,
      right: (list, c) => (c.ask === 'rest' ? list.length === 1 && list[0] === c.a % c.b : pairIs(list, over(c.a, c.b)))
    },
    back: {
      way: 'A4', div: true, hidden: true, ok: c => whole(c.by, 2, 99) && ['+', '-'].includes(c.was) && whole(c.wrong, 1, 9999) && C.first(c) >= c.by && C.first(c) % c.by > 0 && over(C.first(c), c.by).q <= 99,
      answer: c => C.first(c) % c.by, right: (list, c) => pairIs(list, over(C.first(c), c.by))
    },
    only: { way: 'A', div: true, ok: c => division(c) && c.a % c.b > 0, answer: c => over(c.a, c.b).q },
    two: { way: 'A', div: true, hidden: true, ok: c => whole(c.n, 2, 99) && factor(c.each) && c.per === 'people' && division({ a: c.n * c.each, b: c.b }) && c.n * c.each % c.b === 0, answer: c => c.n * c.each / c.b },
    fix: {
      way: 'A4', div: true, ok: c => division(c) && c.a % c.b > 0 && whole(c.x, 1, 99) && c.b * c.x + c.y === c.a && c.y >= c.b && c.y <= 99, answer: c => c.a % c.b,
      right: (list, c) => pairIs(list, over(c.a, c.b))
    },
    cards: {
      way: 'A4', div: true, hidden: true, ok: c => Array.isArray(c.cards) && c.cards.length === 5 && c.cards.every(d => whole(d, 0, 9)) && new Set(c.cards).size === 5 && ['least', 'most'].includes(c.want) && division(made(c)),
      answer: c => { const m = made(c); return m.a % m.b; }, right: (list, c) => { const m = made(c); return pairIs(list, over(m.a, m.b)); }
    },
    digits: {
      way: 'B', div: true, ok: c => [1, 2].includes(c.want) && Array.isArray(c.list) && c.list.length === 4 && c.list.every(p => Array.isArray(p) && p.length === 2 && division({ a: p[0], b: p[1] })), answer: c => c.want,
      right: (list, c) => list.length === 2 && String(over(...list).q).length === c.want, rows: [], other: 'D28', hint: 'D28', seen: list => list
    },
    step: { div: true, ok: c => division(c) && whole(c.t, 10, 90) && c.t % 10 === 0 && c.b * c.t < c.a, answer: c => c.a - c.b * c.t, rows: [[(x, y) => x === Math.floor(y / 10), 'D29']], other: c => borrows(c.a, c.b * c.t) ? 'D30' : 'D30b', hint: c => borrows(c.a, c.b * c.t) ? 'D30' : 'D30b' },
    divisor: { div: true, ok: c => factor(c.a) && whole(c.q, 2, 99) && c.a % c.q === 0, answer: c => c.a / c.q, rows: [], other: 'D31', hint: 'D31' },
    road: { div: true, ok: c => division(c) && c.a % c.b === 0 && ['tree', 'bench'].includes(c.thing), answer: c => c.a / c.b + 1, rows: [[(x, y) => x === y - 1, 'D32']], other: 'D34', hint: 'D34' },
    lake: { div: true, ok: c => division(c) && c.a % c.b === 0 && ['tree', 'bench'].includes(c.thing), answer: c => c.a / c.b, rows: [[(x, y) => x === y + 1, 'D33']], other: 'D34', hint: 'D34' },
    full: { div: true, ok: c => division(c) && c.a % c.b > 0, answer: c => over(c.a, c.b).q, rows: [[(x, y, c) => x === c.a % c.b, 'D13'], [(x, y) => x === y + 1, 'D14']], other: 'D17', hint: 'D17' },
    bus: { div: true, ok: c => division(c) && c.a % c.b > 0, answer: c => over(c.a, c.b).q + 1, rows: [[(x, y) => x === y - 1, 'D15'], [(x, y, c) => x === c.a % c.b, 'D16']], other: 'D17', hint: 'D17' },
    most: { div: true, ok: c => whole(c.b, 2, 99), answer: c => c.b - 1, rows: [], other: 'D12', hint: 'D12' },
    cannot: { way: 'B', div: true, ok: c => whole(c.b, 2, 99), answer: c => c.b, right: (list, c) => list.length === 1 && list[0] >= c.b, rows: [], other: 'D12', hint: 'D12', seen: list => list[0] },
    number: {
      div: true, ok: c => whole(c.b, 2, 99) && whole(c.q, 1, 99) && ['least', 'most', 'given'].includes(c.want) && whole(c.r, 0, c.b - 1) && c.r === { least: 0, most: c.b - 1, given: c.r }[c.want], answer: c => c.b * c.q + c.r,
      rows: [[(x, y, c) => c.want === 'most' && x === c.b * (c.q + 1), 'D19'], [(x, y, c) => c.want === 'given' && x === c.b * c.q, 'D21'], [(x, y, c) => c.want === 'given' && x === c.b * c.r + c.q, 'D10']],
      other: c => ({ least: 'D18', most: 'D20', given: 'D23' })[c.want], hint: c => ({ least: 'D18', most: 'D20', given: 'D23' })[c.want]
    },
    guess: { div: true, ok: c => division(c) && factor(c.a2) && whole(c.b2, 2, 99) && c.a2 % c.b2 === 0 && c.a2 >= c.b2, answer: c => c.a2 / c.b2, rows: [[(x, y) => x === y * 10, 'D1']], other: 'D25', hint: 'D25' },
    check: {
      way: 'B', div: true, ok: c => division(c) && c.a % c.b > 0, answer: c => c.a, right: (list, c, text) => { const m = over(c.a, c.b); return /^\d+ × \d+ \+ \d+ = [\d,]+$/.test(text.trim()) && list[0] === c.b && list[1] === m.q && list[2] === m.r && list[3] === c.a; },
      rows: [[(x, y, c, text) => /\d [-\u2212] \d/.test(text), 'D9'], [([, p, s], y, c) => p === c.a % c.b && s === over(c.a, c.b).q, 'D10'], [([, p], y, c) => p === over(c.a, c.b).q + 1, 'D11']], other: 'D10', hint: 'D10', seen: list => list
    },
    order: {
      way: 'B', div: true, ok: c => ['max', 'min'].includes(c.goal) && Array.isArray(c.list) && c.list.length === 4 && c.list.every(p => Array.isArray(p) && p.length === 2 && division({ a: p[0], b: p[1] })) && new Set(c.list.map(([a, b]) => over(a, b).q)).size === 4,
      answer: c => Math[c.goal](...c.list.map(([a, b]) => over(a, b).q)), right: (list, c) => list.length === 2 && over(...list).q === KINDS.order.answer(c),
      rows: [[([p], y, c) => p === Math[c.goal](...c.list.map(([a]) => a)), 'D26']], other: 'D27', hint: 'D27', seen: list => list
    }
  };
  const pairIs = (list, m) => list.length === 2 && list[0] === m.q && list[1] === m.r; // "몫 5, 나머지 37"
  // n throws as hits: the tens in one basketful, then the ones, up to six one by one, seven to nine by threes
  function volley(n) {
    const out = [], left = ones(n), by = left > 6 ? 3 : 1, add = count => out.push({ throws: (out.length ? out[out.length - 1].throws : 0) + count, count });
    if (n >= 10) add(tens(n));
    for (let k = left; k > 0; k -= by) add(Math.min(by, k));
    return out;
  }
  /* The dials, learning-unit3.md, section 5: the first rule that fits. null: the hint before any miss */
  function throwTip(c, x) {
    const { q, r, b } = C.math(c), none = x === null || x === undefined;
    if (c.kind === 'two') return 'D35';
    if (c.kind === 'cards') return 'D38';
    if (c.kind === 'fix' && (none || x === c.x)) return 'D36';
    if (C.hidden(c)) return none || x === Math.floor((c.was === '+' ? c.wrong + c.by : c.wrong - c.by) / b) ? 26 : 'D24'; // r is the same either way
    return none || x === q * 10 ? 'D1' : x * 10 === q ? 'D2' : x < q ? 'D3' : 'D4';
  }
  // what is left: when two mistakes give the same number, nobody knows which it was
  function restTip({ a, q, r, b }, x, c) {
    const D8 = borrows(a, b * q) ? 'D8' : 'D8b'; // the borrowing is named only where there is some
    if (x === null || x === undefined) return D8;
    if (c.kind === 'fix' && x === c.y) return 'D37';
    if (x === q) return q < b && x !== b - r ? 'D5' : D8;
    return x >= b ? 'D6' : x === b - r ? 'D7' : D8;
  }
  // the digits that make "22□ × 49 = 11221" true
  const fitting = c => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => Number(c.left.replace('□', d)) * c.by === c.to);
  const known = c => !!c && typeof c === 'object' && !Array.isArray(c) && Object.prototype.hasOwnProperty.call(KINDS, c.kind) ? KINDS[c.kind] : null;
  const pair = v => !!v && typeof v === 'object' && ['ko', 'en'].every(k => typeof v[k] === 'string' && v[k].length <= 30 && !/[\d<>]/.test(v[k]));
  const pick = (v, c) => (typeof v === 'function' ? v(c) : v);

  const C = RR.castle = {
    MOST, commas, numbers, tens, ones, zeros, bare,
    first: c => (c.was === '+' ? c.wrong - c.by : c.wrong + c.by), // undo: the number at the start
    near: c => [nearest(c.a, 100), nearest(c.b, 10)],
    answer: c => KINDS[c.kind].answer(c),
    typed: c => c.way === 'N',
    picked: c => c.way === 'B',
    dials: c => c.way === 'A' || c.way === 'A4',
    divides: c => !!KINDS[c.kind].div,
    hidden: c => !!KINDS[c.kind].hidden, // she has to find the castle's number first: it is "?" until then
    /* The dials: a blocks, b go with each throw, q throws, r left. goals: what has to be set, step by step */
    math: c => { const m = c.kind === 'cards' ? made(c) : c; return c.kind === 'back' ? over(C.first(c), c.by) : c.kind === 'two' ? over(c.n * c.each, c.b) : over(m.a, m.b); },
    veiled: c => c.kind === 'cards', // the number for one throw and what is left are in the clouds too
    goals: c => { const m = C.math(c); return c.way === 'A4' ? [m.q, m.r] : [m.q]; },
    onlyRest: c => c.way === 'A4' && c.ask === 'rest',
    /* Is this a miss for the record? misses: wrong numbers of throws, rests: wrong remainders. Where only the remainder is asked, one corrected quotient is help, not a miss */
    counts: (c, misses, rests) => rests > 0 || misses > (C.onlyRest(c) ? 1 : 0),
    /* What is wrong with a question for the castle, or null. The answer is worked out from the numbers and must be the marked choice, and only that one */
    problem(q) {
      const c = q.castle, kind = known(c);
      if (!kind || !WAYS[c.way] || (c.unit !== undefined && !pair(c.unit))) return 'shape';
      if (kind.div ? c.way !== (kind.way || 'N') : !['N', 'B'].includes(c.way) || ((c.way === 'B') !== !!kind.right && c.kind !== 'split')) return 'way';
      if (!kind.ok(c)) return 'numbers';
      const right = text => (kind.right && c.way !== 'N' ? kind.right(numbers(text), c, text) : numbers(text).length === 1 && numbers(text)[0] === kind.answer(c));
      for (const lang of ['ko', 'en']) if (q.choices[lang].some((text, i) => right(text) !== (i === q.answer))) return 'answer';
      return null;
    },
    /* The tip for her first miss (learning-unit3.md, section 5): given is her number, or the words of the choice she picked. Nothing given: the tip of the hint button.
       The first row that fits; when two rows with different tips fit, nobody knows which mistake it was, so the general tip of the skill is used */
    tip(c, given, step = 1) {
      const kind = KINDS[c.kind], name = id => 'castle' + (typeof id === 'number' ? 'M' + id : id), none = given === null || given === undefined;
      if (C.dials(c)) return name(step === 2 ? restTip(C.math(c), given, c) : throwTip(c, given));
      if (none) return name(pick(kind.hint, c));
      const x = typeof given === 'number' ? given : kind.seen(numbers(given)), y = kind.answer(c);
      const fits = new Set(kind.rows.filter(([test]) => test(x, y, c, given)).map(row => row[1]));
      return name(fits.size === 1 ? [...fits][0] : pick(kind.other, c));
    },

    /* How the ice melts. Only a plain product is counted: the tens in one basketful, then the ones, up to six one by one, seven to nine by threes.
       Everywhere else the castle melts in one throw, because its blocks would stand for nothing in the question.
       Each hit: { throws, count: throws at once, sum: blocks melted so far, part: 0 to 1 of the castle }. At most seven hits, a third of a second or more apart */
    hits(c) {
      if (C.dials(c)) {
        const { a, b, q } = C.math(c);
        const out = volley(q).map(hit => ({ ...hit, sum: c.way === 'A' ? hit.throws * b : null, part: hit.throws * b / a }));
        // only the quotient is asked: what is left melts by itself at the end, with its number
        return c.kind === 'only' ? [...out, { throws: q, count: 0, sum: q * b, left: a - q * b, part: 1 }] : out;
      }
      if (!['tens', 'ten', 'product', 'mistake'].includes(c.kind)) return [{ throws: 1, count: 1, sum: null, part: 1 }];
      return volley(c.b).map(hit => ({ ...hit, sum: hit.throws * c.a, part: hit.throws / c.b }));
    },

    /* Signs as words, before the rest of the game's spoken form (C12). Works on the owner's text too */
    speak(text, lang) {
      const ko = lang === 'ko', blank = ko ? '빈칸' : 'blank';
      let s = String(text).replace(/(\d) ?… ?(\d)/g, ko ? '$1, 나머지 $2' : '$1, remainder $2').replace(/ \/ /g, ', ').replace(/ [-\u2212] /g, ko ? ' 빼기 ' : ' minus ');
      s = s.replace(/^(.*\S) ([<>]) (\S+)$/gm, (all, a, sign, b) => (ko ? RR.josa(`${a}[은/는] ${b}보다 ${sign === '<' ? '작다' : '크다'}`) : `${a} is ${sign === '<' ? 'less' : 'greater'} than ${b}`));
      // "211 × 70 = 14,770은 14,810보다 작아요" has two verbs; the ending after a box follows the word 빈칸
      if (ko) s = s.replace(/(\d+ × \d+) = ([\d,]*\d)[은는] (?=[\d,]*\d보다)/g, (all, sum, y) => RR.josa(`${sum}[은/는] ${y}[이고/고], `)).replace(/□(는|가|를|와|로|예요)(?=[\s.,?]|$)/g, (all, end) => '□' + { 는: '은', 가: '이', 를: '을', 와: '과', 로: '으로', 예요: '이에요' }[end]);
      return s.replace(/(\d)□/g, `$1, ${blank}`).replace(/□0(?!\d)/g, ko ? '빈칸, 영' : 'blank, then zero').replace(/□(?=\d)/g, `${blank}, `).replace(/□(?=\S)/g, blank).replace(/□/g, blank);
    }
  };
  Object.assign(C, { KINDS: Object.keys(KINDS) });

  /* ---------- the written steps, in words (C11): shown beside the picture after the answer, and read aloud ---------- */
  C.steps = q => {
    const { castle: c } = q, y = C.answer(c), n = commas, say = RR.sayPair, unit = c.unit || { ko: '', en: '' }, en = unit.en ? ' ' + unit.en : '';
    const each = (key, values, more = {}) => say(key, { ko: { ...values, ...more.ko }, en: { ...values, ...more.en } });
    const product = (a, b) => each('castleSayProduct', { a, ten: tens(b), p: n(a * tens(b)), one: ones(b), r: n(a * ones(b)), y: n(a * b) });
    const both = (...list) => ({ ko: list.map(v => v.ko).join(' '), en: list.map(v => v.en).join(' ') });
    switch (c.kind) {
      case 'tens': case 'ten': return each('castleSayTens', { a: c.a, d: c.b / 10, p: n(c.a * c.b / 10), b: c.b, y: n(y) });
      case 'product': return product(c.a, c.b);
      case 'mistake': return both(each('castleSayMistake', { b: c.b, d: digitUp(c.b), ten: tens(c.b) }), product(c.a, c.b));
      case 'change': return each('castleSayChange', { a: c.a, b: c.b, cost: n(c.a * c.b), paid: n(c.paid), y: n(y) });
      case 'bags': return each('castleSayBags', { a: c.a, b: c.b, p: n(c.a * c.b), c: c.c, y: n(y) }, { ko: { unit: unit.ko }, en: { unit: en } });
      case 'undo': return each(c.was === '+' ? 'castleSayUndoAdd' : 'castleSayUndoTake', { wrong: c.wrong, by: c.by, first: C.first(c), y: n(y) });
      case 'hole': return each('castleSayBox', { d: y, sum: `${c.a} × ${y} = ${n(c.to)}` });
      case 'digit': return each('castleSayBox', { d: y, sum: `${c.left.replace('□', y)} × ${c.by} = ${n(c.to)}` });
      case 'fit': return each('castleSayFit', { low: `${c.a} × ${y * 10} = ${n(c.a * y * 10)}`, high: `${c.a} × ${(y + 1) * 10} = ${n(c.a * (y + 1) * 10)}`, under: n(c.under), d: y });
      case 'split': return each('castleSaySplit', { a: c.a, b: c.b, ten: tens(c.b), one: ones(c.b) });
      case 'estimate': { const [p, r] = C.near(c); return each(c.b === r ? 'castleSayNearOne' : 'castleSayNear', { a: c.a, b: c.b, p, r, y: n(y), exact: n(c.a * c.b) }); }
      case 'same': { const [a, b] = numbers(q.choices.ko[q.answer]), z = zeros(c.a) + zeros(c.b); return each('castleSaySame', { a: c.a, b: c.b, a2: a, b2: b, s: `${bare(c.a)} × ${bare(c.b)} = ${bare(c.a) * bare(c.b)}`, s2: `${bare(a)} × ${bare(b)} = ${bare(a) * bare(b)}`, z, y: n(y) }); }
      case 'quot': { const { a, b, q } = C.math(c); return each('castleSayExact', { a: n(a), b, q }); }
      case 'rest': { const { a, b, q, r } = C.math(c); return each('castleSayRest', { a: n(a), b, q, p: n(b * q), r }); }
      case 'back': { const { a, b, q, r } = C.math(c); return both(each(c.was === '+' ? 'castleSayBackAdd' : 'castleSayBackTake', { wrong: c.wrong, by: c.by, first: a }), each('castleSayRest', { a: n(a), b, q, p: n(b * q), r })); }
      case 'only': { const { a, b, q, r } = C.math(c); return each('castleSayRest', { a: n(a), b, q, p: n(b * q), r }); }
      case 'two': { const { a, b, q } = C.math(c); return each('castleSayTwo', { n: c.n, each: c.each, a: n(a), b, q }, { ko: { unit: unit.ko }, en: { unit: en } }); }
      case 'fix': { const { a, b, q, r } = C.math(c); return both(each('castleSayFixMore', { y: c.y, b, x: c.x }), each('castleSayRest', { a: n(a), b, q, p: n(b * q), r })); }
      case 'cards': { const { a, b, q, r } = C.math(c); return both(each(c.want === 'least' ? 'castleSayCardsLeast' : 'castleSayCardsMost', { a, b }), each('castleSayRest', { a, b, q, p: n(b * q), r })); }
      case 'digits': { const [a, b] = numbers(q.choices.ko[q.answer]); return each(c.want === 2 ? 'castleSayTwoDigits' : 'castleSayOneDigit', { a, b, p: b * 10 }); }
      case 'step': return each('castleSayStep', { a: n(c.a), b: c.b, t: c.t, p: n(c.b * c.t), y });
      case 'divisor': return each('castleSayDivisor', { a: n(c.a), q: c.q, y });
      case 'road': case 'lake': return each(c.kind === 'road' ? 'castleSayRoad' : 'castleSayLake', { a: n(c.a), b: c.b, g: c.a / c.b, y }, { ko: { unit: unit.ko }, en: { unit: en } });
      case 'full': case 'bus': { const { a, b, q, r } = C.math(c); return each(c.kind === 'full' ? 'castleSayFull' : 'castleSayBus', { a: n(a), b, q, p: n(b * q), r, y }); }
      case 'most': return each('castleSayMostRest', { b: c.b, y });
      case 'cannot': return each('castleSayCannot', { b: c.b, x: numbers(q.choices.ko[q.answer])[0] });
      case 'number': return each({ least: 'castleSayLeastNumber', most: 'castleSayMostNumber', given: 'castleSayNumber' }[c.want], { b: c.b, q: c.q, r: c.r, p: n(c.b * c.q), y: n(y) });
      case 'guess': { const m = over(c.a, c.b); return each(m.r ? 'castleSayGuessRest' : 'castleSayGuess', { a: c.a, b: c.b, a2: c.a2, b2: c.b2, y, q: m.q, r: m.r }); }
      case 'check': { const m = C.math(c); return each('castleSayCheck', { a: n(c.a), b: c.b, q: m.q, p: n(c.b * m.q), r: m.r }); }
      case 'order': {
        const all = c.list.map(([a, b]) => over(a, b)).sort((i, k) => (c.goal === 'max' ? k.q - i.q : i.q - k.q)), text = all.map(m => `${m.a} ÷ ${m.b} = ${m.q}${m.r ? ` … ${m.r}` : ''}`).join(', ');
        return each(c.goal === 'max' ? 'castleSayMost' : 'castleSayLeast', { list: text });
      }
      default: { const list = c.list.map(([a, b]) => `${a} × ${b} = ${n(a * b)}`), size = i => c.list[i][0] * c.list[i][1]; return each(c.goal === 'max' ? 'castleSayMost' : 'castleSayLeast', { list: [0, 1, 2, 3].sort((i, k) => (c.goal === 'max' ? size(k) - size(i) : size(i) - size(k))).map(i => list[i]).join(', ') }); }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
