/* Pictures after an answer about acute and obtuse angles and about estimating: groups, sentences, angles between lines, set squares,
   the closest estimate and a range. Drawn from the numbers of the lesson file with the parts of angle-art.js; the rules are in angle-rules.js. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, A = RR.angles;
  const { s, at, n1, canvas, g0, line, word, slice, arc, badge, later, figure, INK, MUSTARD, SKY, LIME, GREEN } = RR.angleArt.kit;
  const NAME = { acute: 'acuteAngle', right: 'rightAngle', obtuse: 'obtuseAngle' }, PALE = '#CDE6E2', DASH = { 'stroke-dasharray': '7 5' }, TEAL = '#17474C';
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
    // the rim from 84 to 96 degrees, so large that one degree can be seen
    near({ at: v }) {
      const R = 620, p = (a, r) => at(90 + (a - 90), r), ticks = Array.from({ length: 13 }, (_, i) => 84 + i);
      const band = (a, b, fill) => s('path', { d: `M${p(a, R).join(' ')}A${R} ${R} 0 0 0 ${p(b, R).join(' ')}L${p(b, R - 74).join(' ')}A${R - 74} ${R - 74} 0 0 1 ${p(a, R - 74).join(' ')}Z`, fill });
      const [x, y] = p(v, R - 100);
      return [canvas(300, 142, 'aa-one', g0(150, R + 10, band(84, 90, '#FFE3A0'), band(90, 96, '#BDEBEE'), line(ticks.map(a => `M${p(a, R).join(' ')}L${p(a, R - (a % 5 ? 14 : 24)).join(' ')}`).join(''), INK, 2),
        line(`M${p(90, R).join(' ')}L${p(90, R - 74).join(' ')}`, INK, 4), [85, 90, 95].map(a => word(p(a, R - 37)[0] + (a === 90 ? 15 : 0), p(a, R - 37)[1], String(a), 16)),
        word(p(87.3, R - 60)[0], p(87.3, R - 60)[1], t('acuteAngle'), 15), word(p(92.7, R - 60)[0], p(92.7, R - 60)[1], t('obtuseAngle'), 15),
        line(`M${p(v, R + 4).join(' ')}L${p(v, R - 86).join(' ')}`, '#C2452F', 4, { 'stroke-linecap': 'round' }), pill(x, y, `${v}°`, 17, LIME))), t('proofNear', { n: v })];
    },
    both() {
      const zone = (a, b, fill, name) => [slice(a, b, 96, { fill, stroke: INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), word(...at((a + b) / 2, 58), t(name), 17)];
      return [canvas(236, 126, 'aa-one', g0(118, 112, zone(0, 90, '#FFE3A0', 'acuteAngle'), zone(90, 180, '#BDEBEE', 'obtuseAngle'), line('M0 0V-108', INK, 4), dot(5))), t('proofBoth')];
    },
    lengths: () => [canvas(320, 112, 'aa-one', g0(10, 100, angle(0, 35, 142, '#FFE3A0'), dot(4)), g0(262, 100, slice(0, 130, 17, { fill: '#BDEBEE' }), line(arc(0, 130, 17), INK, 2), line(ray(0, 44) + ray(130, 44), INK, 4.4, { 'stroke-linecap': 'round' }), dot(4)), word(88, 58, t('acuteAngle'), 15), word(262, 42, t('obtuseAngle'), 15)), t('proofLengths')],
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
    const biggest = Math.max(size, ...near), top = biggest >= 90 ? R + 24 : -at(biggest, R + 14)[1] + 12, left = Math.max(24, -at(biggest, R + 26)[0] + 22);
    const known = near.map(v => later(s('g', {}, line(ray(v, R - 14), TEAL, 3.2, DASH), pill(...away(v, R - 24, v > size ? 1.15 : -1.15), `${v}°`, 14)), 0));
    const el = canvas(left + R + 34, top + 14, 'aa-one', g0(left, top, half ? [slice(0, size, 52, { fill: LIME }), slice(size, near[0], 52, { fill: SKY })] : slice(0, size, 52, { fill: LIME }), line(arc(0, half ? near[0] : size, 52), INK, 2),
      line(ray(0, R), INK, 4.4, { 'stroke-linecap': 'round' }), known, later(s('g', {}, line(ray(size, R), INK, 4.8, { 'stroke-linecap': 'round' }), pill(...(half || near.length > 1 ? at(size, R + 14) : away(size, R - 4, near[0] > size ? -1.2 : 1.2)), `${size}°`, 17, LIME)), 1), dot(5)));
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

  RR.angleFigures = { sort, proof, lines, sets, beside, closest, range };
})(window);
