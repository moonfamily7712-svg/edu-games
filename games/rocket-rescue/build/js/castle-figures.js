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
      h('div.cs-track', { style: `--i:${i}` }, r.parts.map(([size, look]) => h('i.' + (look || 'ice'), { style: `width:${pct(size / most)}` })), r.limit || limit ? h('u', { style: `left:${pct((r.limit || limit) / most)}` }) : null))));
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
  const key = (look, name, sum, value) => line('cs-part', look.split(' ').map(v => h('i.' + v)), h('small', null, name), sum ? h('span', null, sum) : null, h('b', null, value));
  // a cut into q equal slices and what is left. open: what the rest would still need to be one more
  function slices({ a, b, q, r }, u = '', open = false) {
    const most = open ? b * (q + 1) : a, ten = C.tens(q), one = C.ones(q), thin = r > 0 && r / most < .045;
    const track = h('div.cs-track.tall.cuts', null, tenSlices(q, b * 10 / most),
      Array.from({ length: one }, (_, i) => h('i.one', { style: `width:${pct(b / most)};--i:${i}` })), r ? h('i.rest', { style: `width:${pct(r / most)}` }) : null, open ? h('i.gap', { style: `width:${pct((b - r) / most)}` }) : null);
    return [line('cs-area', line('cs-row-text', h('span', null, t('castleCastle')), h('b', null, n(a) + u)), track), thin && !open ? closer(b, r) : null];
  }
  // one wide slice for each ten throws
  const tenSlices = (q, part) => Array.from({ length: C.tens(q) / 10 }, () => h('i.ten', { style: `width:${pct(part)}` }));
  const looks = q => [q > 9 && 'ten', C.ones(q) && 'one'].filter(Boolean).join(' '); // of all the slices together
  // one throw and the rest, both on their own larger scale
  function closer(b, r, hide) {
    return line('cs-closer' + (hide ? '.hid' : ''), h('small', null, t('castleCloser')), bars([{ name: t('castleEach'), value: n(b), parts: [[b, 'one']] }, { name: hide ? t('castleLeftIce') : t('castleMarkR'), value: hide ? '?' : n(r), parts: [[r, 'rest']] }], b));
  }
  RR.castleArt.closer = c => { const { b, r } = C.math(c); return closer(b, r, true); };
  // After a miss: x throws in one closed bar. Too few: the ice that is left, beside one throw. Too many: the bar sticks out past the castle
  // start: the throws of somebody else, before she has thrown; then without the hint how much one more would melt
  RR.castleArt.compare = (c, x, start) => {
    const { a, b } = C.math(c), sum = x * b, few = sum < a, most = Math.max(a, sum), side = v => `margin-left:${pct(v / most)}`;
    const label = (name, value) => line('cs-row-text', h('span', null, name), h('b', null, value));
    if (few) {
      return line('cs-compare', label(t('castleCastle'), n(a)), h('div.cs-track', null, h('i.gone', { style: `width:${pct(sum / most)}` }), h('i.ice', { style: `width:${pct((a - sum) / most)}` })),
        line('cs-under', h('span', null, `${times(x)} · `, h('b', null, n(sum))), h('span', null, t('castleLeftIce') + ' ', h('b', null, n(a - sum)))),
        start ? null : h('div.cs-track.bare', null, h('i.one', { style: `width:${pct(b / most)};${side(sum)}` })), start ? null : line('cs-under.end', h('span', null, t('castleEach') + ' ', h('b', null, n(b)))));
    }
    return line('cs-compare', label(t('castleCastle'), n(a)), h('div.cs-track.bare', null, h('i.ice', { style: `width:${pct(a / most)}` })), label(times(x), n(sum)),
      h('div.cs-track.bare', null, h('i.bad', { style: `width:100%` }), h('u', { style: `left:${pct(a / most)}` })));
  };
  const sum = (...rows) => line('cs-sum', rows.map((v, i) => h(i === rows.length - 1 ? 'b' : 'span', null, v)));
  const shared = (m, u = '') => [key('one', t('castleGone'), `${m.b} × ${m.q} =`, n(m.b * m.q) + u), m.r ? key('rest', t('castleMarkR'), `${n(m.a)} − ${n(m.b * m.q)} =`, n(m.r) + u) : null];
  /* The written division: the tens first, then the ones, each row with the look of its slices. upTo: 1 stops after the tens */
  function written({ a, b, q, r }, upTo = 2) {
    const ten = C.tens(q), one = C.ones(q), rows = [], row = (cls, left, value, look, note) => rows.push(h('span.l' + cls, null, left), h('b' + cls, null, value), h('small' + cls, null, look ? h('i.' + look) : null, note || ''));
    row('.top', '', n(q));
    row('.in', String(b), String(a));
    if (ten) { row('.take', '−', String(b * ten), 'ten', `${b} × ${ten}`); if (upTo > 1 && one) row('', '', String(a - b * ten)); }
    if (one && upTo > 1) row('.take', '−', String(b * one), 'one', `${b} × ${one}`);
    const left = upTo > 1 ? r : a - b * ten;
    row('.end', '', String(left), left ? 'rest' : '', upTo > 1 ? t('castleMarkR') : t('castleStillLeft'));
    return h('div.cs-long', null, rows);
  }
  // asked: the remainder was asked for too. If not, it is written without a mark, so that the line stays true
  const fill = (m, asked = true) => line('cs-fill', `${n(m.a)} ÷ ${m.b} = `, h('mark', null, String(m.q)), ...(m.r ? asked ? [' … ', h('mark', null, String(m.r))] : [` … ${m.r}`] : []));

  /* ---------- trees and benches ---------- */
  const PLANT = {
    tree: x => `<g transform="translate(${x} 0)"><path d="M-4 66V42H4V66Z" class="sp-wood"/><path d="M0 6C13 6 18 16 15 23C24 28 20 44 7 44H-7C-20 44 -24 28 -15 23C-18 16 -13 6 0 6Z" class="sp-leaf"/><path d="M-9 20Q-6 12 1 11" class="sp-shine"/></g>`,
    bench: x => `<g transform="translate(${x} 0)"><path d="M-14 66V50M14 66V50M-14 50V34M14 50V34" class="sp-leg"/><rect x="-19" y="46" width="38" height="7" rx="3" class="sp-wood"/><rect x="-19" y="31" width="38" height="8" rx="3" class="sp-wood"/></g>`
  };
  const word = (x, y, text, cls = '') => `<text x="${x}" y="${y}" class="${cls}">${RR.esc(text)}</text>`;
  function drawn(box, text, cls) { const e = h('div.cs-place.' + cls); e.innerHTML = `<svg viewBox="${box}" focusable="false">${text}</svg>`; return e; }
  // The first two and the last two; the middle is broken. The numbers count the trees
  function road(c, y) {
    const at = [30, 104, 216, 290], num = [1, 2, y - 1, y], gap = (from, to) => `<path d="M${from + 6} 84H${to - 6}m-6 -5l6 5l-6 5M${from + 12} 79l-6 5l6 5" class="sp-gap"/>` + word((from + to) / 2, 79, `${c.b} m`, 'sm');
    return drawn('0 0 320 136', `<path d="M8 66H138L132 98H8Z M312 66H188L182 98H312Z" class="sp-road"/>${[148, 160, 172].map(x => `<circle cx="${x}" cy="82" r="3.500" class="sp-dot"/>`).join('')}${at.map(x => PLANT[c.thing](x)).join('')}${gap(at[0], at[1])}${gap(at[2], at[3])}`
      + at.map((x, i) => word(x, 114, String(num[i]), 'num')).join('') + word(at[0], 131, t('castleStart'), 'sm') + word(at[3], 131, t('castleEnd'), 'sm'), 'road');
  }
  function lake(c, y) {
    const spot = deg => [160 + 112 * Math.cos(deg * Math.PI / 180), 112 + 52 * Math.sin(deg * Math.PI / 180)], at = [[-90, 1], [-32, 2], [-148, y], [-205, y - 1]], f = v => v.toFixed(1);
    const arc = (a, b) => { const [p, q] = [spot(a), spot(b)]; return `M${p.map(f)}A112 52 0 ${b - a > 180 ? 1 : 0} 1 ${q.map(f)}`; }, note = (deg, dy, dx = 0) => { const [x, yy] = spot(deg); return word(f(x + dx), f(yy + dy), `${c.b} m`, 'sm'); };
    return drawn('0 0 320 178', `<ellipse cx="160" cy="112" rx="112" ry="52" class="sp-shore"/><ellipse cx="160" cy="112" rx="98" ry="41" class="sp-water"/><path d="${arc(-205, 25)}" class="sp-ring"/><path d="${arc(25, 155)}" class="sp-ring dots"/>`
      + at.sort((p, q) => spot(p[0])[1] - spot(q[0])[1]).map(([deg, k]) => { const [x, yy] = spot(deg); return `<g transform="translate(${f(x)} ${f(yy + 2)}) scale(.8) translate(0 -66)">${PLANT[c.thing](0)}</g>` + word(f(x + (deg === -90 ? 0 : deg > -90 ? 34 : -34)), f(yy + (deg === -90 ? 24 : -8)), String(k), 'num'); }).join('')
      + note(-61, -12, 14) + note(-119, -12, -14) + word(160, 102, t('castleMeet'), 'sm'), 'lake');
  }
  // d × q put back, then the rest
  const back = (b, q, r) => [line('cs-area', h('div.cs-track.tall.cuts', null, tenSlices(q, b * 10 / (b * q + r)), Array.from({ length: C.ones(q) }, () => h('i.one', { style: `width:${pct(b / (b * q + r))}` })), r ? h('i.rest', { style: `width:${pct(r / (b * q + r))}` }) : null)),
    line('cs-keys', key(looks(q), `${b} × ${q}`, '', n(b * q)), key('rest', t('castleMarkR'), '', n(r))), sum(n(b * q), '+ ' + n(r), n(b * q + r))];

  const DRAW = {
    quot: c => {
      const m = C.math(c), end = c.per === 'box' ? line('cs-fill', `${c.b} × `, h('mark', null, String(m.q)), ` = ${n(c.a)}`, RR.icon('check')) : fill(m);
      return [slices(m), m.q > 9 ? written(m) : line('cs-keys', ...shared(m)), end];
    },
    only: c => { const m = C.math(c); return [slices(m)[0], written(m), fill(m, false)]; },
    two: c => { const m = C.math(c); return [line('cs-steps', step(n(c.each)), arrow(`× ${c.n}`), h('span.cs-step.main', null, h('small', null, t('castleAll')), n(m.a)), arrow(`÷ ${m.b}`), h('span.cs-step.end', null, h('small', null, t('castleOnePerson')), String(m.q))), written(m)]; },
    fix(c) {
      const m = C.math(c), row = (q, r, yes) => ({ name: `${m.b} × ${q} = ${n(m.b * q)}`, value: `${q} … ${r}`, tag: t(yes ? 'castleFixed' : 'castleWrong'), parts: [[m.b * q, yes ? 'ten' : 'ice'], [r, yes ? 'rest' : 'bad']], look: yes ? 'yes' : 'no' });
      return [bars([row(c.x, c.y), row(m.q, m.r, true)], m.a), written(m), fill(m)];
    },
    // the cards move from their row into the two numbers
    cards(c) {
      const m = C.math(c), digits = [...`${m.a}${m.b}`].map(Number), least = c.want === 'least';
      const card = (d, i) => { const from = c.cards.indexOf(d); return h('i.cs-tile', { style: `--dx:${((from - i) * 2.4 - (i > 2 ? 1.6 : 0)).toFixed(1)}em;--i:${i}` }, String(d)); };
      const group = (list, at, key) => line('cs-lay', line('cs-tiles', list.map((d, i) => card(d, i + at))), h('small', null, t(key)));
      return [line('cs-row-cards', group(digits.slice(0, 3), 0, least ? 'castleSmallest' : 'castleGreatest'), h('b', null, '÷'), group(digits.slice(3), 3, least ? 'castleGreatest' : 'castleSmallest')), written(m), line('cs-fill', `${m.a} ÷ ${m.b} = `, h('mark', null, String(m.q)), ' … ', h('mark', null, String(m.r)))];
    },
    // ten throws tried first: do they fit?
    digits(c) {
      const rows = c.list.map(([a, b]) => { const two = a >= b * 10; return { name: `${a} ÷ ${b}`, tag: `${b} × 10 = ${b * 10}`, value: t(two ? 'castleTwoDigit' : 'castleOneDigit'), parts: two ? [[b * 10, 'ten'], [a - b * 10, 'ice']].filter(v => v[0]) : [[a, 'ice']], limit: b * 10, look: two === (c.want === 2) ? 'yes' : '' }; });
      return [bars(rows, Math.max(...c.list.flatMap(([a, b]) => [a, b * 10])) * 1.02), line('cs-limit', h('u'), h('b', null, times(10)))];
    },
    step(c) { const m = { a: c.a, b: c.b, q: c.t, r: c.a - c.b * c.t }; return [line('cs-area', h('div.cs-track.tall.cuts', null, tenSlices(c.t, c.b * 10 / c.a), h('i.rest', { style: `width:${pct(m.r / c.a)}` }))), written(m, 1)]; },
    divisor: c => { const y = C.answer(c); return [line('cs-fill', `${n(c.a)} ÷ `, h('mark', null, String(y)), ` = ${c.q}`, RR.icon('check')), line('cs-fill.small', `${y} × ${c.q} = ${n(c.a)}`)]; },
    road: c => { const y = C.answer(c), g = c.a / c.b; return [road(c, y), line('cs-fill.small', `${n(c.a)} ÷ ${c.b} = ${g}`), line('cs-steps', h('span.cs-step.main', null, t('castleGaps', { n: g })), arrow('+ 1'), step(y + unitOf(c), '.end'))]; },
    lake: c => { const y = C.answer(c), g = c.a / c.b; return [lake(c, y), line('cs-fill.small', `${n(c.a)} ÷ ${c.b} = ${g}`), line('cs-steps', h('span.cs-step.main', null, t('castleGaps', { n: g })), arrow('='), step(y + unitOf(c), '.end'))]; },
    rest: c => { const m = C.math(c); return m.q > 9 ? [slices(m), written(m), fill(m)] : [slices(m), line('cs-keys', ...shared(m)), line('cs-fill', `${n(m.a)} ÷ ${m.b} = `, h('mark', null, String(m.q)), ' … ', h('mark', null, String(m.r)))]; },
    back: c => [line('cs-steps', step(n(c.wrong)), arrow(`${c.was === '+' ? '\u2212' : '+'} ${c.by}`), h('span.cs-step.main', null, h('small', null, t('castleFirstNumber')), n(C.first(c)))), ...DRAW.rest({ ...c, kind: 'back' })],
    full: c => { const m = C.math(c); return [slices(m, '', true), line('cs-keys', key(looks(m.q), t('castleFullBoxes'), `${m.b} × ${m.q} = ${n(m.b * m.q)}`, n(m.q)), key('rest', t('castleNotFull'), '', n(m.r)))]; },
    bus: c => { const m = C.math(c); return [slices(m, '', true), line('cs-keys', key(looks(m.q), t('castleFullBuses'), `${m.b} × ${m.q} = ${n(m.b * m.q)}`, n(m.q)), key('rest', t('castleLastBus'), `${n(m.a)} − ${n(m.b * m.q)} = ${m.r}`, '+ 1')), sum(String(m.q), '+ 1', String(m.q + 1))]; },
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
    const said = told(q); // without words of its own the picture is no figure for a screen reader (A11Y-B47)
    return h((said ? 'div' : 'figure') + '.aa.cs-fig.' + castle.kind, null, h('div.cs-pic', { 'aria-hidden': 'true' }, DRAW[castle.kind](castle, q).flat()), said ? null : h('figcaption', null, RR.inLanguages(C.steps(q), 'lines')));
  };
})(window);
