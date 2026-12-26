/* Pictures after an answer about acute and obtuse angles and about estimating: groups, sentences, angles between lines, set squares,
   the closest estimate and a range. Drawn from the numbers of the lesson file with the parts of angle-art.js; the rules are in angle-rules.js. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, A = RR.angles;
  const { s, at, n1, canvas, g0, line, word, slice, arc, badge, later, figure, INK, MUSTARD, SKY, LIME, GREEN } = RR.angleArt.kit;
  const NAME = { acute: 'acuteAngle', right: 'rightAngle', obtuse: 'obtuseAngle' }, PALE = '#CDE6E2', CORAL2 = '#F08A72', DASH = { 'stroke-dasharray': '7 5' }, TEAL = '#17474C';
  const ray = (a, r) => `M0 0L${at(a, r).join(' ')}`, dot = r => s('circle', { r, fill: INK });
  // a small word on its own plate, so that no line runs through it
  function pill(x, y, text, size = 15, fill = '#fff', ink = INK) {
    const w = text.length * size * .6 + 12, k = size * 1.4;
    return s('g', { transform: `translate(${n1(x)} ${n1(y)})` }, s('rect', { x: n1(-w / 2), y: n1(-k / 2), width: n1(w), height: n1(k), rx: n1(k / 2), fill, stroke: ink === '#fff' ? '#fff' : INK, 'stroke-width': 1.6 }), word(0, 0, text, size, { fill: ink }));
  }
  const corner = (r, colour = TEAL) => line(`M${r} 0H0V${-r}M15 0V-15H0`, colour, 3, DASH);
  // the angle itself: both sides, the opening between them and its size
  const angle = (from, size, r, fill = LIME) => [slice(from, from + size, r * .38, { fill }), line(arc(from, from + size, r * .38), INK, 2), line(ray(from, r) + ray(from + size, r), INK, 4.4, { 'stroke-linecap': 'round' })];

  /* ---------- six angles in three groups ---------- */
  function sort({ want, sizes }) {
    const mini = v => canvas(92, 50, 'af-mini', g0(46, 44, angle(0, v, 40, v === 90 ? '#fff' : v < 90 ? '#FFE3A0' : '#BDEBEE')));
    const groups = ['acute', 'right', 'obtuse'].map(name => {
      const inside = sizes.map((v, k) => [v, k]).filter(([v]) => A.name(v) === name);
      return h('li' + (name === want ? '.right' : ''), null, h('b.af-head', null, name === want ? RR.icon('check') : null, h('span', null, t(NAME[name])), h('em', null, t('sortCount', { n: inside.length }))),
        h('span.af-group', null, inside.map(([v, k]) => later(h('span.af-one', null, mini(v), `${v}°`), k))));
    });
    return figure('sort', h('ul', { role: 'list' }, groups), t('sortCaption'));
  }

  /* ---------- a sentence shown to be true or false ---------- */
  const PROOFS = {
    corner: ({ at: v }) => [canvas(264, 136, 'aa-one', g0(132, 122, angle(0, v, 104), corner(104), dot(5), pill(...at(v === 90 ? 45 : v / 2, 62), `${v}°`))), t('proofCorner', { n: v })],
    straight: ({ at: v }) => [canvas(264, v === 180 ? 76 : 100, 'aa-one', g0(132, v === 180 ? 62 : 86, line('M-112 0H112', TEAL, 3, DASH), angle(0, v, 108), dot(5), pill(...at(v / 2, 62 - (v === 180 ? 12 : 0)), `${v}°`))), v === 180 ? t('proofFlat') : t('proofStraight', { n: v })],
    // the rim from 83 to 97 degrees, so large that one degree can be seen
    near({ at: v }) {
      const R = 620, p = (a, r) => at(90 + (a - 90), r), ticks = Array.from({ length: 15 }, (_, i) => 83 + i);
      const band = (a, b, fill) => s('path', { d: `M${p(a, R).join(' ')}A${R} ${R} 0 0 0 ${p(b, R).join(' ')}L${p(b, R - 74).join(' ')}A${R - 74} ${R - 74} 0 0 1 ${p(a, R - 74).join(' ')}Z`, fill });
      const [x, y] = p(v, R - 100);
      return [canvas(300, 142, 'aa-one', g0(150, R + 10, band(83, 90, '#FFE3A0'), band(90, 97, '#BDEBEE'), line(ticks.map(a => `M${p(a, R).join(' ')}L${p(a, R - (a % 5 ? 14 : 24)).join(' ')}`).join(''), INK, 2),
        line(`M${p(90, R).join(' ')}L${p(90, R - 74).join(' ')}`, INK, 4), [85, 90, 95].map(a => word(p(a, R - 37)[0] + (a === 90 ? (v < 90 ? -15 : 15) : 0), p(a, R - 37)[1], String(a), 16)),
        word(...p(85.9, R - 60), t('acuteAngle'), 14), word(...p(94.1, R - 60), t('obtuseAngle'), 14),
        line(`M${p(v, R + 4).join(' ')}L${p(v, R - 86).join(' ')}`, '#C2452F', 4, { 'stroke-linecap': 'round' }), pill(x, y, `${v}°`, 17, LIME))), t('proofNear', { n: v })];
    },
    both() {
      const zone = (a, b, fill, name) => [slice(a, b, 96, { fill, stroke: INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), word(...at((a + b) / 2, 58), t(name), 17)];
      return [canvas(236, 126, 'aa-one', g0(118, 112, zone(0, 90, '#FFE3A0', 'acuteAngle'), zone(90, 180, '#BDEBEE', 'obtuseAngle'), line('M0 0V-108', INK, 4), dot(5))), t('proofBoth')];
    },
    lengths: () => [canvas(320, 112, 'aa-one', g0(10, 100, angle(0, 35, 142, '#FFE3A0'), dot(4)), g0(262, 100, slice(0, 130, 17, { fill: '#BDEBEE' }), line(arc(0, 130, 17), INK, 2), line(ray(0, 44) + ray(130, 44), INK, 4.4, { 'stroke-linecap': 'round' }), dot(4)), word(106, 74, t('acuteAngle'), 15), word(262, 42, t('obtuseAngle'), 15)), t('proofLengths')],
    turned: () => [canvas(318, 116, 'aa-one', [[22, 96, 0], [168, 96, 70], [296, 28, 180]].map(([x, y, a], i) => later(g0(x, y, angle(a, 40, 82, '#FFE3A0'), dot(4)), i))), t('proofTurned')]
  };
  const proof = ({ key }) => figure('proof', ...PROOFS[A.PROOFS[key].show](A.PROOFS[key]));

  /* ---------- every acute (or obtuse) angle between the lines, one by one ---------- */
  function lines({ want, parts, from }) {
    const ends = parts.reduce((out, p) => out.concat(out[out.length - 1] + p), [from]), counted = A.allAngles(parts, from).filter(v => A.name(v.size) === want);
    const fill = want === 'acute' ? MUSTARD : SKY;
    const thumbs = counted.map((v, i) => later(h('li', null, h('b', null, String(i + 1)), canvas(104, 58, 'af-lines', g0(52, 54, slice(v.from, v.from + v.size, 46, { fill }), line(ends.map(a => ray(a, 48)).join(''), '#8A8272', 1.6),
      line(ray(v.from, 50) + ray(v.from + v.size, 50), INK, 3.4, { 'stroke-linecap': 'round' }), dot(3))), h('span', null, `${v.size}°`)), i));
    return figure('lines', h('ol', { role: 'list' }, thumbs), t(want === 'acute' ? 'linesCaptionAcute' : 'linesCaptionObtuse', { n: counted.length }));
  }

  /* ---------- set squares ---------- */
  function setSquare(angles, mark) {
    const same = angles[0] === angles[1], b = same ? 92 : 126, a = same ? 92 : 126 * Math.tan(Math.PI / 6);
    const spots = [[0, 0, 0, 90, 90], [b, 0, 180 - angles[0], 180, angles[0]], [0, -a, 270, 270 + angles[1], angles[1]]]; // corner, directions of its sides, its size
    const inner = k => { const x = (b + 0) / 3, y = -a / 3; return `M${[[0, 0], [b, 0], [0, -a]].map(([p, q]) => `${n1(x + (p - x) * k)} ${n1(y + (q - y) * k)}`).join('L')}Z`; };
    return canvas(b + 42, a + 46, 'af-set', g0(22, a + 14, s('path', { d: inner(1), fill: PALE, stroke: INK, 'stroke-width': 3.4, 'stroke-linejoin': 'round' }), s('path', { d: inner(.24), fill: '#fff', stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }),
      spots.map(([x, y, p, q, size]) => {
        const hot = size === mark, r = size < 50 ? 40 : 25, [lx, ly] = y ? [27, 0] : [x ? -4 : 2, 18]; // the sizes stand outside, beside their corners
        return g0(x, y, hot ? later(slice(p, q, r, { fill: LIME, stroke: GREEN, 'stroke-width': 2 }), 0) : null, size === 90 ? line('M13 0V-13H0', INK, 2) : null,
          hot ? pill(lx, ly, `${size}°`, 14, LIME) : word(lx, ly, `${size}°`, 14));
      })));
  }
  const sets = r => figure('sets', h('div.aa-pair', { 'aria-hidden': 'true' }, r.sets.map(v => setSquare(v, r.mark))), t('setsCaption', { n: r.mark }));

  /* ---------- an angle beside the one it is compared with ---------- */
  function beside({ size, near }) {
    const half = near[0] === size * 2, R = 128, away = (a, r, side) => { const [x, y] = at(a, r), [px, py] = at(a + 90, 1); return [x + px * side * 17, y + py * side * 17]; };
    const wide = (text, px) => text.length * px * .6 + 14; // of a pill with its edge
    const names = near.map(v => ({ v, text: `${v}°`, px: 14, at: away(v, R - 24, v > size ? 1.15 : -1.15) })), own = { text: `${size}°`, px: 17, at: half || near.length > 1 ? at(size, R + 14) : away(size, R - 4, near[0] > size ? -1.2 : 1.2) };
    // the picture is as large as its lines and its labels, so that none of them leaves the card (QA-35)
    const boxes = names.concat(own).map(({ at: [x, y], text, px }) => ({ l: x - wide(text, px) / 2, r: x + wide(text, px) / 2, t: y - px * .7 - 2, b: y + px * .7 + 2 }));
    [[0, 0], ...[0, size, ...near].map(v => at(v, R))].forEach(([x, y]) => { boxes.push({ l: x - 5, r: x + 5, t: y - 5, b: y + 5 }); });
    const least = key => Math.min(...boxes.map(b => b[key])), most = key => Math.max(...boxes.map(b => b[key])), left = 4 - least('l'), top = 4 - least('t');
    const known = names.map(n => later(s('g', {}, line(ray(n.v, R - 14), TEAL, 3.2, DASH), pill(...n.at, n.text, n.px)), 0));
    const el = canvas(left + most('r') + 4, top + Math.max(10, most('b') + 4), 'aa-one', g0(left, top, half ? [slice(0, size, 52, { fill: LIME }), slice(size, near[0], 52, { fill: SKY })] : slice(0, size, 52, { fill: LIME }), line(arc(0, half ? near[0] : size, 52), INK, 2),
      line(ray(0, R), INK, 4.4, { 'stroke-linecap': 'round' }), known, later(s('g', {}, line(ray(size, R), INK, 4.8, { 'stroke-linecap': 'round' }), pill(...own.at, own.text, own.px, LIME)), 1), dot(5)));
    return figure('beside', el, half ? t('halfCaption', { n: size }) : t(near.length > 1 ? 'besideCaptionTwo' : 'besideCaption', { near: near.map(v => `${v}°`).join(', '), n: size }));
  }

  /* ---------- half a protractor ---------- */
  const half = (R, more) => [s('path', { d: `M${-R} 0A${R} ${R} 0 0 1 ${R} 0Z`, fill: PALE, stroke: TEAL, 'stroke-width': 2.4 }), more, line(Array.from({ length: 37 }, (_, i) => `M${at(i * 5, R).join(' ')}L${at(i * 5, R - (i % 2 ? 5 : 9)).join(' ')}`).join(''), TEAL, 1.5)];

  // four flags on the rim, and under it how far each one stands from the measured angle
  function closest(r, q) {
    const R = 96, off = r.said.map(v => Math.abs(v - r.size)), best = off.indexOf(Math.min(...off)), most = Math.max(...off), spots = [];
    r.said.map((v, i) => i).sort((a, b) => off[a] - off[b]).forEach(i => { // the nearest one stands lowest
      let d = R + 17, p = at(r.said[i], d);
      while (spots.some(o => Math.hypot(o.p[0] - p[0], o.p[1] - p[1]) < 23)) { d += 2; p = at(r.said[i], d); }
      spots.push({ i, p, d });
    });
    const wide = Math.max(R + 12, ...spots.map(v => Math.abs(v.p[0]) + 14)), top = Math.max(R + 12, ...spots.map(v => -v.p[1] + 14));
    const low = Math.min(...r.said, r.size), high = Math.max(...r.said, r.size);
    const flags = spots.map(({ i, p }, k) => later(s('g', {}, line(`M${at(r.said[i], R).join(' ')}L${n1(p[0])} ${n1(p[1])}`, INK, 2), s('circle', { cx: at(r.said[i], R)[0], cy: at(r.said[i], R)[1], r: 3.4, fill: INK }), badge(p[0], p[1], String(i + 1), 10.5, i === best ? 'right' : '')), k + 1));
    const el = canvas(wide * 2, top + 10, 'aa-one', g0(wide, top, half(R, slice(low, high, R - 12, { fill: '#fff', opacity: .55 })), slice(Math.min(r.size, r.said[best]), Math.max(r.size, r.said[best]), R, { fill: LIME }),
      line(ray(0, R), INK, 3.4), line(ray(r.size, R), '#C2452F', 4.6, { 'stroke-linecap': 'round' }), dot(4.6), pill(...at(r.size, R * .5), `${r.size}°`, 15)), flags.map(f => g0(wide, top, f)));
    const rows = r.said.map((v, i) => h('li' + (i === best ? '.right' : ''), null, h('b.af-no', null, i === best ? RR.icon('check') : String(i + 1)), h('span.af-who', null, `${RR.pick({ ko: q.choices.ko[i], en: q.choices.en[i] })} ${v}°`),
      h('span.af-bar', { 'aria-hidden': 'true' }, h('i', { style: `width:${Math.round(off[i] / most * 100)}%` })), h('span.af-off', null, t('closestOff', { n: off[i] }), i === best ? h('span.sr', null, ` (${t('closestBest')})`) : null)));
    return figure('closest', h('div', null, el, h('ol', { role: 'list' }, rows)), t('closestCaption', { n: r.size }));
  }
  function range({ size, ranges }, q) {
    const [a, b] = ranges[q.answer], R = 100, end = v => [line(ray(v, R + 6), TEAL, 3.2, DASH), pill(...at(v, R + 22), `${v}°`, 14)];
    return figure('range', canvas(284, 142, 'aa-one', g0(142, 126, half(R, later(slice(a, b, R, { fill: LIME, stroke: GREEN, 'stroke-width': 2 }), 0)), line(`M${-R} 0H${R}`, INK, 3.4), end(a), end(b), later(s('g', {}, line(ray(size, R - 4), '#C2452F', 4.8, { 'stroke-linecap': 'round' }), pill(...at(size, 56), `${size}°`, 16)), 1), dot(5))), t('rangeCaption', { n: size, a, b }));
  }

  /* ---------- sums and differences (Lesson 6) ---------- */
  // A picture as large as what is in it. kids stand around the corner at 0, 0. bounds: boxes { l, r, t, b }
  function around(bounds, cls, ...kids) {
    const l = Math.min(...bounds.map(b => b.l)) - 4, t0 = Math.min(...bounds.map(b => b.t)) - 4;
    return canvas(Math.max(...bounds.map(b => b.r)) + 4 - l, Math.max(...bounds.map(b => b.b)) + 4 - t0, cls, g0(-l, -t0, ...kids));
  }
  const spot = ([x, y], w, ht = w) => ({ l: x - w / 2, r: x + w / 2, t: y - ht / 2, b: y + ht / 2 });
  const label = (p, text, px = 15, fill = '#fff', size = px * (document.documentElement.dataset.big === 'yes' ? 1.35 : 1)) => ({ el: pill(...p, text, size, fill), box: spot(p, text.length * size * .6 + 14, size * 1.4 + 2) });
  const YELLOW = '#FFE3A0', BLUE = '#BDEBEE', ROSE = '#FFC2B3', STROKE = { stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' };

  // Four angles in a row; the biggest and the smallest stand out
  function ends({ list, kind, parts: [a, b], to }) {
    const row = list.map((v, i) => {
      const name = v === a ? 'biggestAngle' : v === b ? 'smallestAngle' : null;
      return h('li' + (name ? '.on' : ''), null, later(h('span.af-one', null, canvas(92, 50, 'af-mini', g0(46, 44, angle(0, v, 40, name ? (v === a ? '#FFD36B' : SKY) : '#EFE6D0'))), `${v}°`, name ? h('em', null, t(name)) : null), i));
    });
    return figure('ends', h('ul', { role: 'list' }, row), t(kind === 'join' ? 'endsSum' : 'endsDifference', { a, b, n: to }));
  }

  // Things that open. Each side is drawn along 0 degrees; the fixed one has its body below the line, the moving one above it
  const THINGS = {
    book: { rest: () => 0, fixed: () => [s('path', { d: 'M0 4H116V22H0Z', fill: '#FFF9EA', ...STROKE }), line('M6 10H112M6 16H112', '#CDBF9F', 1.8), s('path', { d: 'M-4 22H122V29H-4Z', fill: '#2F7F88', ...STROKE })],
      moving: () => [s('path', { d: 'M-2 -8H122V0H-2Z', fill: '#2F7F88', ...STROKE }), s('path', { d: 'M88 -8H100V0H88Z', fill: MUSTARD })], hub: [s('circle', { cx: 0, cy: 11, r: 11, fill: '#24646C', ...STROKE })], box: { l: -13, r: 124, t: -10, b: 31 } },
    lid: { rest: () => 0, fixed: () => [s('path', { d: 'M4 2H116V62H4Z', fill: '#E3A26B', ...STROKE }), s('path', { d: 'M4 40H116V62H4Z', fill: '#C98650' }), line('M4 2H116V62H4Z', INK, 3), s('path', { d: 'M50 22H70V36H50Z', fill: MUSTARD, ...STROKE })],
      moving: () => [s('path', { d: 'M-4 -11H122V0H-4Z', fill: '#C98650', ...STROKE }), s('path', { d: 'M54 -16H66V-11H54Z', fill: MUSTARD, ...STROKE, 'stroke-width': 2.2 })], hub: [s('circle', { r: 6, fill: '#8FB8AF', ...STROKE, 'stroke-width': 2.6 })], box: { l: -8, r: 124, t: -18, b: 64 } },
    scissors: { rest: n => -n / 2, fixed: () => blade(1), moving: () => blade(-1), hub: [s('circle', { r: 6.5, fill: MUSTARD, ...STROKE, 'stroke-width': 2.6 }), dot(2)], box: { l: -10, r: 10, t: -10, b: 10 }, behind: 64 },
    ladder: { rest: n => 270 - n / 2, fixed: () => leg(1, true), moving: () => leg(-1, false), hub: [s('path', { d: 'M-15 -10H15V3H-15Z', fill: CORAL2, ...STROKE })], box: { l: -17, r: 17, t: -12, b: 5 } }
  };
  function blade(k) { // k: which side of its line the metal is on
    return [s('path', { d: `M-34 0L-20 ${k * 9}L0 ${k * 11}L104 ${k * 7}Q118 ${k * 4} 122 0Z`, fill: '#C9DDE0', ...STROKE }), s('ellipse', { cx: -50, cy: k * 4, rx: 17, ry: 12, fill: 'none', stroke: INK, 'stroke-width': 11 }), s('ellipse', { cx: -50, cy: k * 4, rx: 17, ry: 12, fill: 'none', stroke: '#F08A72', 'stroke-width': 5.4 })];
  }
  function leg(k, steps) {
    return [...(steps ? [34, 60, 86, 112].map(x => s('path', { d: `M${x} ${k * 5}H${x + 7}V${k * 21}H${x}Z`, fill: MUSTARD, ...STROKE, 'stroke-width': 2.2 })) : []), s('path', { d: `M0 0H124V${k * 8}H0Z`, fill: '#E3A26B', ...STROKE })];
  }
  // It opens by the first angle, then closes a little or opens further, and stays there. The dashed line shows where it was in between
  function thing({ thing: name, kind, parts: [a, b], to: n }) {
    const { rest, fixed, moving, hub, box, behind } = THINGS[name], f = rest(n), more = kind === 'join', turn = v => `rotate(${n1(-v)}deg)`;
    const low = Math.min(a, n), high = Math.max(a, n), change = label(at(f + (low + high) / 2, 143), `${more ? '+' : '\u2212'}${b}°`, 15, more ? BLUE : ROSE);
    const start = low >= 40 || !more ? label(at(f + low / 2, more ? 62 : low < 40 ? 76 : 62), `${more ? a : n}°`, more ? 15 : 17, more ? YELLOW : LIME) : null;
    const arm = s('g', { class: 'af-swing', style: `--first:${turn(f + a)};--last:${turn(f + n)};--rest:${turn(f)}` }, moving());
    const reach = [f, f + n, f + a].flatMap(v => [at(v, 126), at(v + 90, 20).map((x, i) => x + at(v, 126)[i]), at(v - 90, 20).map((x, i) => x + at(v, 126)[i])]).concat(behind ? [f, f + n].map(v => at(v + 180, behind + 6)) : []);
    const bounds = [box, change.box, ...reach.map(p => spot(p, 6))].concat(behind ? [f, f + n].map(v => spot(at(v + 180, behind - 12), 48)) : []);
    const picture = around(bounds, 'aa-one', slice(f, f + low, 96, { fill: more ? YELLOW : LIME }), later(slice(f + low, f + high, 96, { fill: more ? BLUE : ROSE }), 4), line(arc(f, f + n, 96), INK, 2.4), line(`${ray(f + a, 122)}`, TEAL, 3, DASH),
      s('g', { transform: `rotate(${n1(-f)})` }, fixed()), arm, hub, start && start.el, later(change.el, 4));
    return figure('thing', picture, t(more ? 'thingOpened' : 'thingClosed', { a, b, n }));
  }

  // Two angles that share a part: each has its own arc, and the shared part is lit
  function overlap({ parts: [a, b, whole], to: n }) {
    const R = 112, first = whole - b, out = R + 21, big = 15, names = [label(at(first / 2, out), `${a}°`, big, YELLOW), label(at((a + whole) / 2, out), `${b}°`, big, BLUE), label(at((first + a) / 2, n < 25 ? out : 64), `${n}°`, 17, LIME)];
    const bounds = [spot([R, 0], 8), spot(at(whole, R), 8), spot([0, 0], 12), ...names.map(v => v.box), { l: 0, r: 0, t: whole > 90 ? -R : 0, b: 0 }];
    return figure('overlap', around(bounds, 'aa-one', slice(0, a, 100, { fill: YELLOW }), slice(first, whole, 88, { fill: BLUE }), later(slice(first, a, 100, { fill: LIME, stroke: GREEN, 'stroke-width': 3, 'stroke-linejoin': 'round' }), 0),
      line(arc(0, a, 100), '#C98E1E', 5), line(arc(first, whole, 88), '#1D6F79', 5), line([0, a].map(v => ray(v, R)).join(''), INK, 4, { 'stroke-linecap': 'round' }), line([first, whole].map(v => ray(v, R)).join(''), TEAL, 4, { 'stroke-linecap': 'round' }), dot(5), names.map((v, i) => (i === 2 ? later(v.el, 1) : v.el))),
    t('overlapCaption', { s: a + b, w: whole, n }));
  }

  // One corner of each set square, side by side or one on the other
  const sidesOf = v => ({ 30: [104, 120], 60: [60, 120], 45: [85, 120] }[v] || [92, 92]);
  function corners(v, from, fill, opacity) {
    const [p, q] = sidesOf(v);
    return s('path', { d: `M0 0L${at(from, p).join(' ')}L${at(from + v, q).join(' ')}Z`, fill, 'fill-opacity': opacity, stroke: INK, 'stroke-width': 3.2, 'stroke-linejoin': 'round' });
  }
  function combine({ parts, op }) {
    const [a, b] = parts.slice().sort((x, y) => y - x), join = op === '+', n = join ? a + b : a - b, other = join ? a : 0, R = 134;
    const total = label(at(join ? n / 2 : (a + b) / 2, R + (join ? 14 : 8)), `${n}°`, 17, LIME), names = [label(at(join ? a / 2 : a - (a - b) / 2, 52), `${a}°`, 14, YELLOW), label(at(other + b / 2, join ? 52 : 60), `${b}°`, 14, BLUE)];
    if (!join) { const [x, y] = at(a, sidesOf(a)[1] * .6), [ux, uy] = at(a + 90, 24); names[0] = label([x + ux, y + uy], `${a}°`, 14, YELLOW); } // outside, beside its own side
    const tips = [[0, a], [other, b]].flatMap(([from, v]) => [at(from, sidesOf(v)[0]), at(from + v, sidesOf(v)[1])]);
    const picture = around([...tips.map(p => spot(p, 8)), spot([0, 0], 12), total.box, ...names.map(v => v.box), ...(join && n > 60 ? [{ l: 0, r: 0, t: -126, b: 0 }] : [])], 'aa-one', corners(a, 0, YELLOW, 1), later(corners(b, other, BLUE, join ? 1 : .8), 0),
      later(s('g', {}, join ? line(arc(0, n, 124), GREEN, 5, { 'stroke-linecap': 'round' }) : slice(b, a, 116, { fill: LIME, stroke: GREEN, 'stroke-width': 3, 'stroke-linejoin': 'round' })), 1), names.map(v => v.el), later(total.el, 1), dot(5));
    return figure('combine', picture, t(join ? 'madeJoin' : 'madeLaid', { a, b, n }));
  }
  // Everything the two set squares can make; the choices of the question that can be made are ringed
  function cannot(r, q) {
    const sizes = q.choices.ko.map(c => parseInt(c, 10)), groups = [['+', 'madeListJoin'], ['-', 'madeListLaid']].map(([op, key]) => h('div', null, h('b', null, t(key)), h('ul', { role: 'list' }, A.MADE.filter(m => m.op === op).map(m => h('li' + (sizes.includes(m.size) ? '.on' : ''), null, `${m.parts[0]}${op === '+' ? ' + ' : ' \u2212 '}${m.parts[1]} = `, h('strong', null, `${m.size}°`))))));
    return figure('cannot', h('div.af-made', null, groups), t('cannotCaption', { n: sizes[q.answer] }));
  }
  // the drawing for a question played with the sling, when the protractor alone does not tell the story
  const scene = v => (v.list ? ends(v) : v.thing ? thing(v) : v.kind === 'overlap' ? overlap(v) : null);

  RR.angleFigures = { scene, combine, cannot, sort, proof, lines, sets, beside, closest, range };
})(window);
