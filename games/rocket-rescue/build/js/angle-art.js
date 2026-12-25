/* Pictures for comparing and drawing angles, drawn from numbers: the Munchers, plain angles, and what is shown after an answer.
   All are made as elements, never as text, so nothing from a lesson file can turn into markup. The rules are in angle-rules.js. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, A = RR.angles;
  const INK = '#16363A', PAPER = '#FFF9EA', CORAL = '#F08A72', SKY = '#8EDBE0', MUSTARD = '#FFC94A', GREEN = '#2B6B34', LIME = '#B9E86B';
  const SKIN = [['#8FDDBF', '#5CB598'], ['#FFD36B', '#E0A02E'], ['#FFB0BE', '#E27F95'], ['#CDBBF5', '#9C86D6']]; // body and its shade
  const rad = a => a * Math.PI / 180, n1 = v => Number(v.toFixed(2));
  const at = (a, r) => [n1(Math.cos(rad(a)) * r), n1(-Math.sin(rad(a)) * r)]; // y points down
  const s = (tag, attrs, ...kids) => {
    const e = document.createElementNS(RR.NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    kids.flat().forEach(c => { if (c != null) e.append(c); });
    return e;
  };
  const canvas = (w, ht, cls, ...kids) => s('svg', { viewBox: `0 0 ${n1(w)} ${n1(ht)}`, class: cls, 'aria-hidden': 'true', focusable: 'false' }, ...kids);
  const g0 = (x, y, ...kids) => s('g', { transform: `translate(${n1(x)} ${n1(y)})` }, ...kids);
  const line = (d, colour, width, more) => s('path', { d, fill: 'none', stroke: colour, 'stroke-width': width, 'stroke-linejoin': 'round', ...more });
  const word = (x, y, text, size, more) => s('text', { x: n1(x), y: n1(y + size * .36), 'text-anchor': 'middle', 'font-size': size, 'font-weight': 800, fill: INK, class: 'aa-word', ...more }, text);
  // a slice from direction a to b
  const slice = (a, b, r, more) => s('path', { d: `M0 0L${at(a, r).join(' ')}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${at(b, r).join(' ')}Z`, ...more });
  const arc = (a, b, r) => `M${at(a, r).join(' ')}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${at(b, r).join(' ')}`;
  const badge = (x, y, text, r, kind) => s('g', { class: 'aa-badge ' + (kind || ''), transform: `translate(${n1(x)} ${n1(y)})` },
    s('circle', { r, fill: kind === 'right' ? GREEN : PAPER, stroke: kind === 'right' ? '#fff' : INK, 'stroke-width': 2.2 }), word(0, 0, text, r * 1.25, { fill: kind === 'right' ? '#fff' : INK }));
  const tick = (x, y, r) => g0(x, y, s('circle', { r, fill: GREEN, stroke: '#fff', 'stroke-width': 2 }), line(`M${-r * .45} 0L${-r * .1} ${r * .38}L${r * .5} ${-r * .38}`, '#fff', r * .3, { 'stroke-linecap': 'round' }));
  const later = (e, k) => { e.classList.add('aa-later'); e.style.setProperty('--k', k); return e; }; // appears after the ones before it

  /* ---------- star fruit ---------- */
  const starPath = (r, inner) => {
    const p = Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r * inner : r, a = -Math.PI / 2 + i * Math.PI / 5; return `${n1(Math.cos(a) * q)} ${n1(Math.sin(a) * q)}`; });
    return `M${p.join('L')}Z`;
  };
  const fruitBody = () => [
    s('path', { d: starPath(19, .58), fill: '#F3D83A', stroke: INK, 'stroke-width': 3.4, 'stroke-linejoin': 'round' }),
    s('path', { d: starPath(11, .56), fill: '#FFF3A6', stroke: '#C98E1E', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }),
    ...[0, 1, 2, 3, 4].map(i => { const a = -90 + 36 + i * 72, x = Math.cos(rad(a)) * 3.4, y = Math.sin(rad(a)) * 3.4; return s('ellipse', { cx: n1(x), cy: n1(y), rx: 1.1, ry: 1.9, fill: '#8A5A14', transform: `rotate(${a + 90} ${n1(x)} ${n1(y)})` }); }),
    s('path', { d: 'M0 -18Q3 -26 12 -25Q10 -17 0 -18Z', fill: '#6FB84C', stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' })
  ];
  const fruit = cls => s('svg', { viewBox: '-24 -28 48 48', class: 'art aa-fruit' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true', focusable: 'false' }, fruitBody());

  /* ---------- one angle, with or without a Muncher ---------- */
  // Sides, corner arc and lengths are the same in both. x, y: where the corner stands
  function sides(item, close = 0) {
    const half = A.size(item) / 2 * close, a = item.a[0] + half, b = item.b[0] - half, end = (d, l) => at(d, l).join(' ');
    return { a, b, d: `M${end(a, item.a[1])}L0 0L${end(b, item.b[1])}` };
  }
  // The body stands behind the corner, turned with the angle, and is open exactly as wide as the angle. close: 0 as in the picture, 1 shut
  function muncher(item, i, { thin = false } = {}) {
    const { r, back } = A.BODY, size = A.size(item), middle = item.a[0] + size / 2, [skin, shade] = SKIN[i], c = A.corner(item);
    const body = s('path', { fill: skin, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }), tongue = s('path', { fill: CORAL }), ring = line('', INK, 2), jaws = line('', INK, 4.8, { class: 'aa-sides' });
    const eye = y => s('g', { class: 'aa-eye' }, s('circle', { cx: -21, cy: y, r: 8, fill: '#fff', stroke: INK, 'stroke-width': 2.2 }), s('circle', { cx: -18.4, cy: y, r: 3.9, fill: INK }), s('circle', { cx: -17.2, cy: y - 1.4, r: 1.3, fill: '#fff' }));
    const smile = y => line(`M-24 ${y - 6}Q-13 ${y} -24 ${y + 6}`, INK, 3.2, { class: 'aa-joy', 'stroke-linecap': 'round' });
    const spots = [[-42, 0, 3.2], [-38, -10, 2.2], [-38, 10, 2.2]].map(([x, y, q]) => s('circle', { cx: x, cy: y, r: q, fill: shade }));
    // three tufts at the back, inside the room that every Muncher has around it
    const tufts = s('path', { d: `M${-back - r + 3} -12L${-back - r - 5} -9L${-back - r + .5} -4L${-back - r - 7} 0L${-back - r + .5} 4L${-back - r - 5} 9L${-back - r + 3} 12Z`, fill: shade, stroke: INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' });
    const cheeks = [-1, 1].map(k => s('ellipse', { cx: -9, cy: k * 25, rx: 4.6, ry: 3.2, fill: '#FF8F7A', opacity: .75 }));
    const inside = s('g', { transform: `rotate(${n1(-middle)})` }, tufts, body, spots, cheeks, tongue, [-1, 1].map(k => eye(k * 11)), [-1, 1].map(k => smile(k * 11)));
    const extra = s('g'), whole = s('g', { class: 'aa-whole' }, inside, extra, ring, jaws);
    const place = s('g', { transform: `translate(${n1(c.x)} ${n1(c.y)})` }, whole);
    const el = canvas(...A.AREA, 'aa-muncher' + (thin ? ' thin' : ''), place);
    function pose(close) {
      const half = Math.max(.6, size / 2 * (1 - close)), reach = -back * Math.cos(rad(half)) + Math.sqrt(r * r - (back * Math.sin(rad(half))) ** 2), [x, y] = at(half, reach), v = sides(item, close);
      body.setAttribute('d', `M0 0L${x} ${y}A${r} ${r} 0 1 0 ${x} ${-y}Z`);
      tongue.setAttribute('d', `M0 0L${at(half, A.ARC).join(' ')}A${A.ARC} ${A.ARC} 0 0 1 ${at(-half, A.ARC).join(' ')}Z`);
      ring.setAttribute('d', arc(v.a, v.b, A.ARC));
      jaws.setAttribute('d', v.d);
    }
    pose(0);
    return { el, pose, whole, extra, corner: c, item, happy: on => el.classList.toggle('happy', on) };
  }
  function drawing(item) {
    const c = A.corner(item), v = sides(item), whole = s('g', { class: 'aa-whole' }, slice(v.a, v.b, A.ARC, { fill: '#CDE6E2' }), line(arc(v.a, v.b, A.ARC), '#1D5558', 2.4), line(v.d, INK, 4.8, { class: 'aa-sides' }));
    return { el: canvas(...A.AREA, 'aa-muncher', s('g', { transform: `translate(${n1(c.x)} ${n1(c.y)})` }, whole)), pose() {}, happy() {}, whole, corner: c, item };
  }
  // A square corner that turns with the first side (A11Y-D08), under the sides and over the body
  function square(item) {
    return s('g', { class: 'aa-square', transform: `rotate(${-item.a[0]})` }, s('path', { d: 'M0 0H46V-46H0Z', fill: SKY, opacity: .55 }), line('M46 0V-46H0V0', '#17474C', 2.6, { 'stroke-dasharray': '6 4' }));
  }

  /* ---------- four angles on one corner ---------- */
  // width in px. Returns the picture and its parts, so that the sides can slide into place
  function overlap(items, answer, width) {
    const k = Math.min(2.3, (width - 8) / 262), spots = A.overlap(items, k), right = spots[answer];
    const top = Math.max(...spots.map(v => -v.y)) + 16, left = Math.max(40, ...spots.map(v => -v.x + 16)), wide = Math.max(95 * k + 16, ...spots.map(v => v.x + 16));
    const w = Math.max(width, left + wide), x = (w - left - wide) / 2 + left, y = top + 4;
    const base = Math.max(...items.map(v => v.a[1])) * k;
    const parts = spots.map(v => {
      const d = `M${n1(items[v.i].a[1] * k)} 0L0 0L${n1(v.end.x)} ${n1(v.end.y)}`, good = v.i === answer;
      return s('g', { class: 'aa-part' }, good ? line(d, INK, 8.4) : null, line(d, good ? '#5FAE3A' : INK, good ? 5 : 3.4));
    });
    const ends = spots.map(v => {
      const [bx, by] = at(v.angle, v.d - 12), out = v.d - 12 > v.l + 4 ? line(`M${n1(v.end.x)} ${n1(v.end.y)}L${bx} ${by}`, INK, 1.6, { 'stroke-dasharray': '3 4' }) : null;
      return s('g', { class: 'aa-end' }, out, badge(v.x, v.y, String(v.i + 1), 12, v.i === answer ? 'right' : ''));
    });
    const glow = slice(0, right.angle, Math.min(items[answer].b[1], items[answer].a[1]) * k * .62, { fill: LIME, opacity: .45, class: 'aa-end' });
    const order = [...parts.keys()].filter(i => i !== answer).concat(answer); // the answer on top
    const el = canvas(w, y + 14, 'aa-figure', g0(x, y, glow, order.map(i => parts[i]), line(`M0 0H${n1(base)}`, INK, 3.4, { class: 'aa-base' }), s('circle', { r: 5, fill: INK }), ends));
    el.style.width = w + 'px';
    return { el, parts, ends: [...el.querySelectorAll('.aa-end, .aa-base')], k, x, y };
  }
  /* ---------- a protractor laid on one angle ---------- */
  function measure(item, width) {
    const size = A.size(item), tilt = item.a[0], R = Math.min(200, (width - 44) / 2), font = Math.max(12, R * .085), cx = Math.max(width, R * 2 + 44) / 2;
    const low = Math.sin(rad(tilt)) * R, cy = R + 24, k = R * .97 / 95, ticks = Array.from({ length: 37 }, (_, i) => `M${at(i * 5, R).join(' ')}L${at(i * 5, R - (i % 2 ? font * .5 : font * .95)).join(' ')}`).join('');
    const tool = s('g', { class: 'aa-tool' }, s('path', { d: `M${-R} 0A${R} ${R} 0 0 1 ${R} 0V${n1(font * .8)}H${-R}Z`, fill: '#17474C', stroke: '#8FB8AF', 'stroke-width': 2.6 }), slice(0, size, R - font * 2.6, { fill: LIME, opacity: .5 }), line(ticks, '#FFF4DE', 1.5),
      Array.from({ length: 19 }, (_, i) => { const [x, y] = at(i * 10, R - font * 1.75), hit = i * 10 === size; return s('g', { transform: `translate(${x} ${y}) rotate(${i % 18 ? 90 - i * 10 : 0})` }, hit ? s('circle', { r: font * .95, fill: LIME }) : null, word(0, 0, String(i * 10), font, { fill: hit ? INK : MUSTARD, ...(i > 9 ? { transform: 'scale(.76 1)' } : {}) })); }));
    const [ex, ey] = at(size, R + 13);
    const angle = s('g', {}, line(`M${at(0, item.a[1] * k).join(' ')}L0 0L${at(size, item.b[1] * k).join(' ')}`, INK, 9), line(`M${at(0, item.a[1] * k).join(' ')}L0 0L${at(size, item.b[1] * k).join(' ')}`, '#FFF4DE', 5, { 'stroke-linecap': 'round' }), s('circle', { r: 5, fill: '#FFF4DE', stroke: INK, 'stroke-width': 2 }));
    const mark = s('g', {}, line(`M${at(size, item.b[1] * k).join(' ')}L${at(size, R).join(' ')}`, LIME, 3, { 'stroke-dasharray': '4 4' }), tick(ex, ey, 10));
    const el = canvas(cx * 2, cy + low + font + 8, 'aa-figure', g0(cx, cy, s('g', { transform: `rotate(${-tilt})` }, tool, angle, mark)));
    el.style.width = cx * 2 + 'px';
    return { el, tool, parts: [], ends: [mark] };
  }

  /* ---------- the four pictures as one picture (put in order) ---------- */
  function board(items) {
    const text = A.describe(items, 'muncher'), name = [t('munchPicture'), t('clockIntro'), ...text.map(RR.pick)].join(' ');
    return h('div.aa-board', { role: 'img', 'aria-label': name }, items.map((v, i) => h('div.aa-cell', { 'aria-hidden': 'true' }, h('b.ap-n', null, A.LABELS[i]), muncher(v, i).el)));
  }

  /* ---------- after an answer in words ---------- */
  const FILLS = [SKY, MUSTARD];
  // a sum such as "45° + 30° = 75°" stays on one line, and a size with its ending
  const words = text => String(text).split(/(\d+° [+\u2212] \d+° = \d+°|\d+°[가-힣]+[.,]?)/).map((part, i) => (i % 2 ? h(/[가-힣]/.test(part) ? 'span.tie' : 'span.keep', null, part) : part));
  const figure = (cls, picture, caption) => h('figure.aa.' + cls, null, picture, h('figcaption', null, words(caption)));
  const pieces = 15; // degrees of one piece, as in the pictures of the file

  function fan(count, name) {
    const from = 90 - count * pieces / 2, r = 100, turns = Array.from({ length: count + 1 }, (_, i) => from + i * pieces);
    const wide = Math.max(60, Math.sin(rad(Math.min(90, count * pieces / 2))) * r) + 8, low = Math.max(0, -Math.sin(rad(from)) * r);
    return canvas(wide * 2, 128 + low, 'aa-fan', g0(wide, 122, turns.slice(1).map((b, i) => later(slice(turns[i], b, r, { fill: FILLS[i % 2] }), i)),
      line(turns.map(a => `M0 0L${at(a, r).join(' ')}`).join(''), INK, 2), line(`M${at(turns[0], r).join(' ')}L0 0L${at(turns[count], r).join(' ')}`, INK, 4),
      turns.slice(1).map((b, i) => { const [x, y] = at(b - pieces / 2, r * .82); return later(word(x, y, String(i + 1), 15), i); })), word(17, 17, name, 22));
  }
  const fans = ({ pieces: [a, b] }) => figure('fans', h('div.aa-pair', { 'aria-hidden': 'true' }, fan(a, t('angleA')), fan(b, t('angleB'))), t('fansCaption', { a, b }));

  function clock(hour, right) {
    const turn = 90 - hour * 30, small = A.HOUR_STEPS(hour), from = hour % 12 > 6 ? 90 : 90 - small * 30;
    return h('div.aa-clock' + (right ? '.right' : ''), null, canvas(100, 100, 'aa-face', g0(50, 50, s('circle', { r: 46, fill: PAPER, stroke: INK, 'stroke-width': 3 }), slice(from, from + small * 30, 40, { fill: right ? LIME : '#CDE6E2' }),
      Array.from({ length: 12 }, (_, i) => line(`M${at(i * 30, 44).join(' ')}L${at(i * 30, i % 3 ? 39 : 36).join(' ')}`, INK, i % 3 ? 2 : 3)), line(`M0 0L${at(90, 34).join(' ')}`, INK, 3.4, { 'stroke-linecap': 'round' }), line(`M0 0L${at(turn, 23).join(' ')}`, INK, 6, { 'stroke-linecap': 'round' }), s('circle', { r: 4, fill: INK }))),
      h('b', null, right ? RR.icon('check') : null, h('span', null, t('clockSpaces', { n: small }))));
  }
  function clocks(r, q) {
    const names = r.hours.map((hour, i) => RR.pick({ ko: q.choices.ko[i], en: q.choices.en[i] }));
    const rows = r.hours.map((hour, i) => h('li', null, clock(hour, i === q.answer), h('span.aa-hour', null, names[i])));
    return figure('clocks', h('ul', { role: 'list' }, rows), t('clocksCaption'));
  }

  function pair({ a, b }) {
    const one = 15, k = 118 / Math.max(a[0], b[0]), same = a[1] === b[1];
    const set = [[a, t('angleA'), '#C2452F', 30, 0], [b, t('angleB'), '#1D6F79', 46, 1]].map(([[cm, n], name, colour, r, turn]) => {
      const end = n * one, l = cm * k, [x, y] = at(end, l + 15 + (same && turn ? 26 : 0));
      const marks = Array.from({ length: n + 1 }, (_, i) => `M${at(i * one, r - 5).join(' ')}L${at(i * one, r + 5).join(' ')}`).join('');
      return { cm, end, el: later(s('g', {}, line(`M${n1(l)} 0L0 0L${at(end, l).join(' ')}`, colour, 5), line(arc(0, end, r), colour, 3), line(marks, colour, 2.4), badge(x, y, name, 13)), turn) };
    });
    const top = Math.max(...set.map(v => Math.sin(rad(Math.min(90, v.end))) * v.cm * k)) + 34, left = Math.max(20, ...set.map(v => -Math.cos(rad(v.end)) * v.cm * k + 32));
    return figure('pair', canvas(left + 146, top + 12, 'aa-one', g0(left, top, set.map(v => v.el), s('circle', { r: 5, fill: INK }))), t('pairCaption', { a: a[1], b: b[1] }));
  }

  function count({ small, group }) {
    const step = Math.min(27.5, 150 / small), from = 90 - small * step / 2, n = small - group + 1, r0 = 44, gap = 17, R = r0 + n * gap + 14;
    const rays = Array.from({ length: small + 1 }, (_, i) => `M0 0L${at(from + i * step, R).join(' ')}`).join('');
    const sets = Array.from({ length: n }, (_, i) => {
      const a = from + (n - 1 - i) * step, b = a + group * step, r = r0 + i * gap, [x, y] = at((a + b) / 2, r); // from the left, one after the other
      return later(s('g', {}, line(arc(a + 1.5, b - 1.5, r), i % 2 ? '#C2452F' : '#1D6F79', 5, { 'stroke-linecap': 'round' }), badge(x, y, String(i + 1), 9.5)), i);
    });
    const wide = Math.sin(rad(Math.min(90, small * step / 2))) * R + 12;
    return figure('count', canvas(wide * 2, R + 14, 'aa-one', g0(wide, R + 7, line(rays, INK, 3), sets, s('circle', { r: 4.5, fill: INK }))), t('countCaption', { k: group, n }));
  }

  function steps({ size, next }) {
    const r = 58, y = 76, x = 75;
    const tool = () => s('g', {}, s('path', { d: `M${-r} 0A${r} ${r} 0 0 1 ${r} 0Z`, fill: '#CDE6E2', stroke: '#17474C', 'stroke-width': 2 }), line(Array.from({ length: 19 }, (_, i) => `M${at(i * 10, r).join(' ')}L${at(i * 10, r - (i % 9 ? 6 : 11)).join(' ')}`).join(''), '#17474C', 1.4));
    const side = () => line('M0 0H66', INK, 4.4, { 'stroke-linecap': 'round' }), corner = () => s('circle', { r: 4.4, fill: INK });
    const [dx, dy] = at(size, r + 7), dot = () => s('circle', { cx: dx, cy: dy, r: 5.4, fill: '#C2452F', stroke: INK, 'stroke-width': 1.6 });
    const art = [[side(), corner()], [tool(), side(), corner()], [tool(), side(), corner(), dot()], [slice(0, size, 20, { fill: LIME }), side(), line(`M0 0L${dx} ${dy}`, INK, 4.4, { 'stroke-linecap': 'round' }), corner(), dot()]];
    return figure('steps', h('ol', null, art.map((kids, i) => later(h('li' + (i === next ? '.next' : ''), null, canvas(150, 90, 'aa-step', g0(x, y, kids)),
      h('span', null, h('b', null, `${i + 1}`), ' ', t('step' + (i + 1))), i === next ? h('em', null, RR.icon('check'), t('stepNext')) : null), i))), t('stepsCaption'));
  }

  // Biggest first. Each has eaten its fruit; the mouths stay open as wide as they are
  const orderText = items => A.order(items).map(i => A.LABELS[i]).join(', ');
  function lineup(items) {
    return figure('lineup', h('ol', { 'aria-hidden': 'true' }, A.order(items).map((i, k) => {
      const m = muncher(items[i], i, { thin: true });
      m.happy(true);
      return later(h('li', null, h('b', null, String(k + 1)), m.el, h('span', null, A.LABELS[i]), fruit('eaten')), k);
    })), t('lineupCaption', { order: orderText(items) }));
  }

  RR.angleArt = {
    kit: { s, at, n1, rad, canvas, g0, line, word, slice, arc, badge, tick, later, figure, INK, PAPER, SKY, MUSTARD, GREEN, LIME, CORAL }, // for angle-figures.js and the space door
    muncher, drawing, square, overlap, measure, board, fruit, orderText,
    // the picture for the report, or null
    after(q) {
      if (q.angles && q.angles.goal === 'order') return lineup(q.angles.items);
      if (q.scene && q.scene.kind !== 'corner') return RR.angleFigures.scene(q.scene);
      const make = q.reveal && { fans, clocks, pair, count, steps, ...RR.angleFigures }[q.reveal.type];
      return make ? make(q.reveal, q) : null;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
