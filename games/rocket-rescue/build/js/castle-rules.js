/* Castle Smash (Unit 3, multiplying and dividing): what a question asks, the answer worked out from its numbers, tips, spoken form, and how
   the ice melts. Pure rules: no drawing, no storage.
   q.castle = { way, kind, ...numbers, unit }
     way: N she writes the number, B she picks one of the four choices. (Lessons 3 to 6 add A, the throw dials, and A4, throws and then what is left:
       give them a row in WAYS, their kinds in KINDS, and a control in castle-flight.js.)
     unit: { ko, en } what is counted, shown beside her number
   Kinds, with their numbers:
     tens a, b: a × b with b a whole number of tens        ten a, b: the same when a × (b ÷ 10) is given in the question
     product a, b                                          mistake a, b: the tens digit was used as ones
     change a, b, paid                                     bags a, b, c: a in a bag, b bags in a box, c boxes
     undo by, was ('+' or '-'), wrong: the first number was changed by `by` with the wrong sign and gave `wrong`
     hole a, to: a × □ = to                                fit a, under: the greatest digit in a × □0 < under
     digit left, by, to: "22□" × by = to                   split a, b, part: a × b = a × part + a × ?
     estimate a, b                                         same a, b          compare goal ('max' or 'min'), list: [a, b] in the order of the choices */
(function (g) {
  'use strict';
  const RR = g.RR = g.RR || {};
  const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  const nearest = (n, step) => Math.floor((n + step / 2) / step) * step;
  const commas = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  const numbers = text => (String(text).replace(/(\d),(?=\d{3})/g, '$1').match(/\d+/g) || []).map(Number);
  const MOST = 999999; // the largest number she can write: six digits
  const WAYS = { N: true, B: true };
  const tens = b => Math.floor(b / 10) * 10, ones = b => b % 10, digitUp = b => Math.floor(b / 10);
  const zeros = n => /0*$/.exec(String(n))[0].length, bare = n => Number(String(n).replace(/0+$/, ''));
  const byZeros = (x, y) => x * 10 === y || x === y * 10;
  const slip = (x, y) => [10, 100, 1000].includes(Math.abs(x - y));
  const factor = v => whole(v, 2, 9999);

  /* For each kind: are its numbers sensible, the answer (a number, or the test a choice must pass), the rows of the tip table
     [does it fit her number x, tip], the tip when none fits or two different ones do, and the tip for a hint before any miss */
  const KINDS = {
    tens: {
      ok: c => factor(c.a) && whole(c.b, 10, 90) && c.b % 10 === 0, answer: c => c.a * c.b,
      rows: [[(x, y) => byZeros(x, y) || x * 100 === y, 1], [(x, y, c) => [c.a, c.a * 10].includes(Math.abs(x - y)), 1], [slip, 8]], other: 1, hint: 1
    },
    ten: {
      ok: c => KINDS.tens.ok(c), answer: c => c.a * c.b,
      rows: [[(x, y) => x * 10 === y, 2], [(x, y) => x === y / 10 + 10, 3], [(x, y) => x === y * 10, 4], [(x, y, c) => [c.a, c.a * 10].includes(Math.abs(x - y)), 1], [slip, 8]], other: 1, hint: 2
    },
    product: {
      ok: c => factor(c.a) && whole(c.b, 11, 99) && c.b % 10 > 0, answer: c => c.a * c.b,
      rows: [[(x, y, c) => !c.story && x === c.a * digitUp(c.b) + c.a * ones(c.b), 5], [(x, y, c) => [c.a, c.a * 10].includes(Math.abs(x - y)), 7], [slip, 8]], other: 29, hint: 29
    },
    mistake: {
      ok: c => KINDS.product.ok(c), answer: c => c.a * c.b,
      rows: [[(x, y, c) => x === c.a * digitUp(c.b) + c.a * ones(c.b), 5], [(x, y, c) => x === 10 * (c.a * digitUp(c.b) + c.a * ones(c.b)), 6], [(x, y, c) => [c.a, c.a * 10].includes(Math.abs(x - y)), 7], [slip, 8]], other: 29, hint: 5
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
      rows: [[(x, y, c) => x === c.wrong * c.by, 25], [(x, y, c) => x === (c.wrong + (c.was === '+' ? c.by : -c.by)) * c.by, 26], [(x, y, c) => [C.first(c), C.first(c) * 10].includes(Math.abs(x - y)), 7], [slip, 8]], other: 29, hint: 26
    },
    hole: { ok: c => factor(c.a) && whole(c.to, c.a, MOST) && c.to % c.a === 0, answer: c => c.to / c.a, rows: [[byZeros, 16]], other: 17, hint: 17 },
    fit: {
      ok: c => factor(c.a) && whole(c.under, c.a * 10 + 1, MOST) && KINDS.fit.answer(c) < 9, answer: c => Math.min(9, Math.ceil(c.under / (c.a * 10)) - 1),
      rows: [], other: 19, hint: 19
    },
    digit: {
      ok: c => typeof c.left === 'string' && /^(?=\d*□\d*$)[\d□]{3}$/.test(c.left) && whole(c.by, 2, 99) && whole(c.to, 1, MOST) && fitting(c).length === 1, answer: c => fitting(c)[0],
      rows: [], other: c => (c.left.endsWith('□') ? 18 : 17), hint: c => (c.left.endsWith('□') ? 18 : 17)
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
    }
  };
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
    /* What is wrong with a question for the castle, or null. The answer is worked out from the numbers and must be the marked choice, and only that one */
    problem(q) {
      const c = q.castle, kind = known(c);
      if (!kind || !WAYS[c.way] || (c.unit !== undefined && !pair(c.unit))) return 'shape';
      if ((c.way === 'B') !== !!kind.right && c.kind !== 'split') return 'way';
      if (!kind.ok(c)) return 'numbers';
      const right = text => (c.way === 'B' ? kind.right(numbers(text), c) : numbers(text).length === 1 && numbers(text)[0] === kind.answer(c));
      for (const lang of ['ko', 'en']) if (q.choices[lang].some((text, i) => right(text) !== (i === q.answer))) return 'answer';
      return null;
    },
    /* The tip for her first miss (learning-unit3.md, section 5): given is her number, or the words of the choice she picked. Nothing given: the tip of the hint button.
       The first row that fits; when two rows with different tips fit, nobody knows which mistake it was, so the general tip of the skill is used */
    tip(c, given) {
      const kind = KINDS[c.kind];
      if (given === null || given === undefined) return 'castleM' + pick(kind.hint, c);
      const x = typeof given === 'number' ? given : kind.seen(numbers(given)), y = kind.answer(c);
      const fits = new Set(kind.rows.filter(([test]) => test(x, y, c)).map(row => row[1]));
      return 'castleM' + (fits.size === 1 ? [...fits][0] : pick(kind.other, c));
    },

    /* How the ice melts. Only a plain product is counted: the tens in one basketful, then the ones, up to six one by one, seven to nine by threes.
       Everywhere else the castle melts in one throw, because its blocks would stand for nothing in the question.
       Each hit: { throws, count: throws at once, sum: blocks melted so far, part: 0 to 1 of the castle }. At most seven hits, a third of a second or more apart */
    hits(c) {
      if (!['tens', 'ten', 'product', 'mistake'].includes(c.kind)) return [{ throws: 1, count: 1, sum: null, part: 1 }];
      const out = [], add = count => { const throws = (out.length ? out[out.length - 1].throws : 0) + count; out.push({ throws, count, sum: throws * c.a, part: throws / c.b }); };
      add(tens(c.b));
      const left = ones(c.b), by = left > 6 ? 3 : 1;
      for (let n = left; n > 0; n -= by) add(Math.min(by, n));
      return out;
    },

    /* Signs as words, before the rest of the game's spoken form (C12). Works on the owner's text too */
    speak(text, lang) {
      const ko = lang === 'ko', blank = ko ? '빈칸' : 'blank';
      let s = String(text).replace(/(\d) ?… ?(\d)/g, ko ? '$1, 나머지 $2' : '$1, remainder $2').replace(/ \/ /g, ', ').replace(/ [-\u2212] /g, ko ? ' 빼기 ' : ' minus ');
      s = s.replace(/^(.*\S) ([<>]) (\S+)$/gm, (all, a, sign, b) => (ko ? RR.josa(`${a}[은/는] ${b}보다 ${sign === '<' ? '작다' : '크다'}`) : `${a} is ${sign === '<' ? 'less' : 'greater'} than ${b}`));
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
      default: { const list = c.list.map(([a, b]) => `${a} × ${b} = ${n(a * b)}`), size = i => c.list[i][0] * c.list[i][1]; return each(c.goal === 'max' ? 'castleSayMost' : 'castleSayLeast', { list: [0, 1, 2, 3].sort((i, k) => (c.goal === 'max' ? size(k) - size(i) : size(i) - size(k))).map(i => list[i]).join(', ') }); }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
