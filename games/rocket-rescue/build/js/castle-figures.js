/* Castle Smash, the picture after an answer: one for each kind of question, with the written steps beside it in words (castle-rules.js, steps).
   The pictures are hidden from screen readers, the words are not. Every bar is to scale. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, C = RR.castle, n = C.commas;
  const line = (cls, ...kids) => h('div.' + cls, null, ...kids);
  const pct = v => `${Math.max(0, Math.min(100, v * 100)).toFixed(2)}%`;
  const unitOf = c => (c.unit ? (/^[a-z]/i.test(RR.pick(c.unit)) ? ' ' : '') + RR.pick(c.unit) : '');

  // rows: [{ name, value, parts: [[size, look]], tag, look }], all on one scale. The number stands above its bar, so a short bar loses nothing
  function bars(rows, most, limit) {
    return line('cs-bars', rows.map((r, i) => line('cs-row' + (r.look ? '.' + r.look : ''),
      line('cs-row-text', r.look === 'yes' ? RR.icon('check') : r.look === 'no' ? RR.icon('close') : null, h('span', null, r.name), r.tag ? h('em', null, r.tag) : null, h('b', null, r.value)),
      h('div.cs-track', { style: `--i:${i}` }, r.parts.map(([size, look]) => h('i.' + (look || 'ice'), { style: `width:${pct(size / most)}` })), limit ? h('u', { style: `left:${pct(limit / most)}` }) : null))));
  }
  // a × b cut into the tens and the ones: two pieces of one bar, each with its product, then the sum written one under the other
  function area(a, b) {
    const ten = C.tens(b), one = C.ones(b), key = (look, name, sum, value) => line('cs-part', h('i.' + look), h('small', null, name), h('span', null, sum), h('b', null, value));
    return [
      line('cs-area', h('div.cs-track.tall', null, h('i.ten', { style: `width:${pct(ten / b)}` }), h('i.one', { style: `width:${pct(one / b)}` }))),
      line('cs-keys', key('ten', t('castleTens'), `${a} × ${ten} =`, n(a * ten)), key('one', t('castleOnes'), `${a} × ${one} =`, n(a * one))),
      line('cs-sum', h('span', null, n(a * ten)), h('span', null, '+ ' + n(a * one)), h('b', null, n(a * b)))
    ];
  }
  const step = (text, cls = '') => h('span.cs-step' + cls, null, text), arrow = text => h('span.cs-arrow', null, h('b', null, text), RR.icon('right'));

  /* ---------- dividing ---------- */
  const times = k => (k === 1 ? t('castleOneThrow') : t('castleThrows', { n: k }));
  const key = (look, name, sum, value) => line('cs-part', h('i.' + look), h('small', null, name), sum ? h('span', null, sum) : null, h('b', null, value));
  // a cut into q equal slices and what is left. open: what the rest would still need to be one more
  function slices({ a, b, q, r }, u = '', open = false) {
    const most = open ? b * (q + 1) : a, ten = C.tens(q), one = C.ones(q), thin = r > 0 && r / most < .045;
    const track = h('div.cs-track.tall.cuts', null, ten ? h('i.ten', { style: `width:${pct(ten * b / most)}` }) : null,
      Array.from({ length: one }, (_, i) => h('i.one', { style: `width:${pct(b / most)};--i:${i}` })), r ? h('i.rest', { style: `width:${pct(r / most)}` }) : null, open ? h('i.gap', { style: `width:${pct((b - r) / most)}` }) : null);
    return [line('cs-area', line('cs-row-text', h('span', null, t('castleCastle')), h('b', null, n(a) + u)), track), thin && !open ? closer(b, r) : null];
  }
  // one throw and the rest, both on their own larger scale
  function closer(b, r, hide) {
    return line('cs-closer' + (hide ? '.hid' : ''), h('small', null, t('castleCloser')), bars([{ name: t('castleEach'), value: n(b), parts: [[b, 'one']] }, { name: hide ? t('castleLeftIce') : t('castleMarkR'), value: hide ? '?' : n(r), parts: [[r, 'rest']] }], b));
  }
  RR.castleArt.closer = c => { const { b, r } = C.math(c); return closer(b, r, true); };
  // After a miss: x throws in one closed bar. Too few: the ice that is left, beside one throw. Too many: the bar sticks out past the castle
  RR.castleArt.compare = (c, x) => {
    const { a, b } = C.math(c), sum = x * b, few = sum < a, most = Math.max(a, sum), side = v => `margin-left:${pct(v / most)}`;
    const label = (name, value) => line('cs-row-text', h('span', null, name), h('b', null, value));
    if (few) {
      return line('cs-compare', label(t('castleCastle'), n(a)), h('div.cs-track', null, h('i.gone', { style: `width:${pct(sum / most)}` }), h('i.ice', { style: `width:${pct((a - sum) / most)}` })),
        line('cs-under', h('span', null, `${times(x)} · `, h('b', null, n(sum))), h('span', null, t('castleLeftIce') + ' ', h('b', null, n(a - sum)))),
        h('div.cs-track.bare', null, h('i.one', { style: `width:${pct(b / most)};${side(sum)}` })), line('cs-under.end', h('span', null, t('castleEach') + ' ', h('b', null, n(b)))));
    }
    return line('cs-compare', label(t('castleCastle'), n(a)), h('div.cs-track.bare', null, h('i.ice', { style: `width:${pct(a / most)}` })), label(times(x), n(sum)),
      h('div.cs-track.bare', null, h('i.bad', { style: `width:100%` }), h('u', { style: `left:${pct(a / most)}` })));
  };
  const sum = (...rows) => line('cs-sum', rows.map((v, i) => h(i === rows.length - 1 ? 'b' : 'span', null, v)));
  const shared = (m, u = '') => [key('one', t('castleGone'), `${m.b} × ${m.q} =`, n(m.b * m.q) + u), m.r ? key('rest', t('castleMarkR'), `${n(m.a)} − ${n(m.b * m.q)} =`, n(m.r) + u) : null];
  // d × q put back, then the rest
  const back = (b, q, r) => [line('cs-area', h('div.cs-track.tall.cuts', null, Array.from({ length: q }, () => h('i.one', { style: `width:${pct(b / (b * q + r))}` })), r ? h('i.rest', { style: `width:${pct(r / (b * q + r))}` }) : null)),
    line('cs-keys', key('one', `${b} × ${q}`, '', n(b * q)), key('rest', t('castleMarkR'), '', n(r))), sum(n(b * q), '+ ' + n(r), n(b * q + r))];

  const DRAW = {
    quot: c => { const m = C.math(c); return [slices(m), line('cs-keys', ...shared(m)), line('cs-fill', `${n(c.a)} ÷ ${c.b} = `, h('mark', null, String(m.q)))]; },
    rest: c => { const m = C.math(c); return [slices(m), line('cs-keys', ...shared(m)), line('cs-fill', `${n(m.a)} ÷ ${m.b} = `, h('mark', null, String(m.q)), ' … ', h('mark', null, String(m.r)))]; },
    back: c => [line('cs-steps', step(n(c.wrong)), arrow(`${c.was === '+' ? '\u2212' : '+'} ${c.by}`), h('span.cs-step.main', null, h('small', null, t('castleFirstNumber')), n(C.first(c)))), ...DRAW.rest({ ...c, kind: 'back' })],
    full: c => { const m = C.math(c); return [slices(m, '', true), line('cs-keys', key('one', t('castleFullBoxes'), `${m.b} × ${m.q} = ${n(m.b * m.q)}`, n(m.q)), key('rest', t('castleNotFull'), '', n(m.r)))]; },
    bus: c => { const m = C.math(c); return [slices(m, '', true), line('cs-keys', key('one', t('castleFullBuses'), `${m.b} × ${m.q} = ${n(m.b * m.q)}`, n(m.q)), key('rest', t('castleLastBus'), `${n(m.a)} − ${n(m.b * m.q)} = ${m.r}`, '+ 1')), sum(String(m.q), '+ 1', String(m.q + 1))]; },
    most: c => [bars([{ name: String(c.b - 1), value: t('castleCan'), parts: [[c.b - 1, 'rest']], look: 'yes' }, { name: String(c.b), value: t('castleCannot'), parts: [[c.b, 'bad']], look: 'no' }], c.b * 1.1, c.b), line('cs-limit', h('u'), h('span', null, t('castleDivisor')), h('b', null, String(c.b)))],
    cannot(c, q) {
      const list = q.choices.ko.map(v => C.numbers(v)[0]).sort((a, b) => a - b), most = Math.max(...list) * 1.1;
      return [bars(list.map(v => ({ name: String(v), value: t(v < c.b ? 'castleCan' : 'castleCannot'), parts: [[v, v < c.b ? 'rest' : 'bad']], look: v < c.b ? 'yes' : 'no' })), most, c.b), line('cs-limit', h('u'), h('span', null, t('castleDivisor')), h('b', null, String(c.b)))];
    },
    number: c => back(c.b, c.q, c.r),
    check: c => { const m = C.math(c); return back(m.b, m.q, m.r); },
    guess(c) {
      const q = Math.floor(c.a / c.b), r = c.a % c.b, row = (cls, name, text) => line('cs-guess' + cls, h('small', null, name), h('span', null, text));
      return [row('.main', t('castleGuess'), `${c.a2} ÷ ${c.b2} = ${c.a2 / c.b2}`), row('', t('castleExact'), `${c.a} ÷ ${c.b} = ${q}${r ? ` … ${r}` : ''}`)];
    },
    order(c) {
      const all = c.list.map(([a, b]) => ({ a, b, q: Math.floor(a / b), r: a % b })).sort((p, q) => (c.goal === 'max' ? q.q - p.q : p.q - q.q));
      return [bars(all.map((v, i) => ({ name: `${v.a} ÷ ${v.b}`, value: `${v.q}${v.r ? ` … ${v.r}` : ''}`, parts: [[v.q, i ? 'one' : 'ten']], look: i ? '' : 'yes' })), Math.max(...all.map(v => v.q)))];
    },
    // ten equal rows: one row is a × 6, all ten are a × 60
    tens(c) {
      const d = c.b / 10, row = c.a * d;
      return [line('cs-ten', line('cs-ten-rows', Array.from({ length: 10 }, (_, i) => h('i' + (i ? '' : '.first'), { style: `--i:${i}` }))),
        line('cs-ten-text', line('cs-ten-one', h('span', null, `${c.a} × ${d} =`), h('b', null, n(row))), line('cs-ten-all', h('small', null, t('castleTen')), h('span', null, `${n(row)} × 10 =`), h('b', null, n(row * 10)))))];
    },
    ten: c => DRAW.tens(c),
    product: c => area(c.a, c.b),
    mistake(c) {
      const d = c.b / 10 | 0, wrong = c.a * d;
      return [bars([{ name: `${c.a} × ${d}`, value: n(wrong), tag: t('castleWrong'), parts: [[wrong, 'bad']], look: 'no' }, { name: `${c.a} × ${d * 10}`, value: n(wrong * 10), tag: t('castleFixed'), parts: [[wrong * 10, 'ten']], look: 'yes' }], wrong * 10), ...area(c.a, c.b)];
    },
    change(c) {
      const cost = c.a * c.b, u = unitOf(c), key = (look, name, value) => line('cs-part', h('i.' + look), h('small', null, name), h('b', null, n(value) + u));
      return [line('cs-area', line('cs-row-text', h('span', null, t('castlePaid')), h('b', null, n(c.paid) + u)), h('div.cs-track.tall', null, h('i.ten', { style: `width:${pct(cost / c.paid)}` }), h('i.one', { style: `width:${pct(1 - cost / c.paid)}` }))),
        line('cs-keys', key('ten', t('castleCost'), cost), key('one', t('castleChange'), c.paid - cost))];
    },
    bags(c) {
      const p = c.a * c.b, u = unitOf(c);
      return [line('cs-steps.boxes', line('cs-box', h('small', null, t('castleOneBox')), line('cs-bags', Array.from({ length: c.b }, () => h('i', null, String(c.a)))), h('span', null, `${c.a} × ${c.b} =`), h('b', null, n(p) + u)),
        arrow(`× ${c.c}`), line('cs-box', h('small', null, t('castleBoxes', { n: c.c })), h('span', null, `${n(p)} × ${c.c} =`), h('b', null, n(p * c.c) + u)))];
    },
    undo: c => [line('cs-steps', step(n(c.wrong)), arrow(`${c.was === '+' ? '\u2212' : '+'} ${c.by}`), h('span.cs-step.main', null, h('small', null, t('castleFirstNumber')), n(C.first(c))), arrow(`× ${c.by}`), step(n(C.answer(c)), '.end'))],
    hole: c => [line('cs-fill', `${c.a} × `, h('mark', null, String(C.answer(c))), ` = ${n(c.to)}`, RR.icon('check'))],
    digit(c) {
      const d = C.answer(c), [a, b] = c.left.split('□'), end = c.left.endsWith('□'), k = c.by % 10;
      // the box in the ones place: the last digit of the product comes from here alone
      return [line('cs-fill', a, h('mark', null, String(d)), `${b} × ${c.by} = ${n(c.to)}`, RR.icon('check')),
        end ? line('cs-fill.small', `${d} × ${k} = ${Math.floor(d * k / 10) || ''}`, h('u', null, String(d * k % 10)), h('span.cs-arrow', null, RR.icon('right')), n(c.to).slice(0, -1), h('u', null, String(c.to % 10))) : null];
    },
    fit(c) {
      const d = C.answer(c), row = (k, look, tag) => ({ name: `${c.a} × ${k * 10}`, value: n(c.a * k * 10), tag, parts: [[c.a * k * 10, look === 'yes' ? 'ten' : 'bad']], look });
      return [bars([row(d, 'yes', t('castleFits')), row(d + 1, 'no', t('castleOver'))], c.a * (d + 1) * 10, c.under), line('cs-limit', h('u'), h('b', null, n(c.under)))];
    },
    split: c => area(c.a, c.b),
    estimate: c => { const y = C.answer(c), exact = c.a * c.b, [p, r] = C.near(c); return [bars([{ name: t('castleGuess'), tag: `${p} × ${r}`, value: n(y), parts: [[y, 'ten']], look: 'yes' }, { name: t('castleExact'), tag: `${c.a} × ${c.b}`, value: n(exact), parts: [[exact, 'one']] }], Math.max(y, exact))]; },
    same(c, q) {
      const row = ([a, b]) => ({ name: `${a} × ${b}`, tag: `${C.bare(a)} × ${C.bare(b)} = ${C.bare(a) * C.bare(b)}`, value: n(a * b), parts: [[1, 'ten']], look: 'yes' });
      return [bars([row([c.a, c.b]), row(C.numbers(q.choices.ko[q.answer]))], 1)];
    },
    compare(c) {
      const all = c.list.map(([a, b]) => ({ a, b, y: a * b })).sort((p, q) => (c.goal === 'max' ? q.y - p.y : p.y - q.y));
      return [bars(all.map((v, i) => ({ name: `${v.a} × ${v.b}`, value: n(v.y), parts: [[v.y, i ? 'one' : 'ten']], look: i ? '' : 'yes' })), Math.max(...all.map(v => v.y)))];
    }
  };
  // the owner's own explanation, which stands above the picture, often has every step already
  const told = q => { const own = C.numbers(q.explanation.ko); return C.numbers(C.steps(q).ko).every(v => own.includes(v)); };
  RR.castleArt.times = times;
  RR.castleArt.after = q => {
    const { castle } = q;
    return h('figure.aa.cs-fig.' + castle.kind, null, h('div.cs-pic', { 'aria-hidden': 'true' }, DRAW[castle.kind](castle, q).flat()), told(q) ? null : h('figcaption', null, RR.inLanguages(C.steps(q), 'lines')));
  };
})(window);
