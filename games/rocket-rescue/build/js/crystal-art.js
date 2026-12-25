/* Star crystals: the triangle or quadrilateral of a question, and the picture after the answer, where its corners break off as star shards
   and slide together, three to a straight line, four to a full turn. Every shard is a slice of exactly its own size.
   All parts are made as elements, never as text. The rules are in crystal-rules.js, the drawing parts in angle-art.js. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, K = RR.crystals, root = document.documentElement;
  const { s, at, n1, canvas, g0, line, word, slice, arc, later, INK, GREEN, LIME, CORAL } = RR.angleArt.kit;
  const TINTS = ['#FFD36B', '#8EDBE0', '#FFB3BF', '#CDBBF5'], ICE = '#D3ECF4', EDGE = '#7FA9B8', TEAL = '#17474C';
  const HALVES = [['#FFD36B', '#FFE7AE', '#F3BC4F'], ['#8EDBE0', '#C6F0F1', '#68C3CB']]; // the corners of two triangles
  const rad = a => a * Math.PI / 180, big = () => root.dataset.big === 'yes';
  const poly = points => `M${points.map(p => `${n1(p[0])} ${n1(p[1])}`).join('L')}Z`;
  const middle = points => [0, 1].map(k => points.reduce((a, p) => a + p[k], 0) / points.length);
  const span = points => { const xs = points.map(p => p[0]), ys = points.map(p => p[1]); return { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) }; };
  const box = (x, y, w, ht) => ({ l: x - w / 2, r: x + w / 2, t: y - ht / 2, b: y + ht / 2 });
  const joined = list => ({ l: Math.min(...list.map(b => b.l)), r: Math.max(...list.map(b => b.r)), t: Math.min(...list.map(b => b.t)), b: Math.max(...list.map(b => b.b)) });
  const meet = (a, b, gap = 2) => a.l < b.r + gap && b.l < a.r + gap && a.t < b.b + gap && b.t < a.b + gap;
  const wide = (text, px) => [...text].reduce((w, c) => w + (c === '°' ? .4 : /[㉠-㉣]/.test(c) ? 1 : .6), 0) * px;
  // how far a point lies on the inner side of a line that starts at p in direction a (the inside on its left), in px
  const inside = (p, a, q) => (q[0] - p[0]) * -Math.sin(rad(a)) - (q[1] - p[1]) * Math.cos(rad(a));
  const corners = b => [[b.l, b.t], [b.r, b.t], [b.r, b.b], [b.l, b.b]];
  // the part of a convex figure between two parallel lines: the shine on the crystal
  function band(points, a, from, to) {
    const cut = (list, keep) => list.flatMap((p, i) => { const q = list[(i + 1) % list.length], dp = keep(p), dq = keep(q), m = dp / (dp - dq); return [...(dp >= 0 ? [p] : []), ...((dp >= 0) !== (dq >= 0) ? [[p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m]] : [])]; });
    const c = middle(points), off = p => inside(c, a, p);
    return cut(cut(points, p => off(p) - from), p => to - off(p));
  }
  const spark = (x, y, r, fill = '#fff') => s('path', { d: `M${n1(x)} ${n1(y - r)}Q${n1(x)} ${n1(y)} ${n1(x + r)} ${n1(y)}Q${n1(x)} ${n1(y)} ${n1(x)} ${n1(y + r)}Q${n1(x)} ${n1(y)} ${n1(x - r)} ${n1(y)}Q${n1(x)} ${n1(y)} ${n1(x)} ${n1(y - r)}Z`, fill });
  function body(points, fill = ICE) {
    const size = Math.sqrt(Math.max(1, (span(points).r - span(points).l) * (span(points).b - span(points).t)));
    const shine = [[.1, .26], [.31, .36]].map(([a, b]) => band(points, 52, a * size, b * size)).filter(p => p.length > 2).map(p => s('path', { d: poly(p), fill: '#fff', opacity: .75 }));
    const low = band(points, 52, -size, -.24 * size);
    return [s('path', { d: poly(points), fill }), low.length > 2 ? s('path', { d: poly(low), fill: '#A9D3E2', opacity: .55 }) : null, shine];
  }
  // points scaled into w by h, with the top left corner of the figure at 0, 0
  function fit(points, w, ht) {
    const b = span(points), k = Math.min(w / (b.r - b.l), ht / (b.b - b.t));
    return { k, to: p => [(p[0] - b.l) * k, (p[1] - b.t) * k] };
  }
  const label = (x, y, text, px, more) => word(x, y, text, px, { stroke: '#fff', 'stroke-width': px * .28, 'stroke-linejoin': 'round', 'paint-order': 'stroke', ...more });

  /* ---------- the figure of the question ---------- */
  // Each size stands inside its corner where it fits between the sides, otherwise just outside it.
  // The sign of an unknown corner comes first and stays inside, a little smaller if need be: outside it would mean the angle outside
  function figure(q, { w, h: ht, px }) {
    const c = q.crystal, ends = c.out ? [c.out.slice(1)] : [], { to } = fit(c.points.concat(ends), w, ht), points = c.points.map(to), n = points.length;
    const next = i => points[(i + 1) % n], before = i => points[(i + n - 1) % n], start = points.map((p, i) => K.heading(p, next(i))), size = K.measure(points);
    const longest = K.sides(points), R = i => Math.min(px * 1.25, longest[i] * .42, longest[(i + n - 1) % n] * .42);
    const taken = [], texts = [], leads = [], clear = b => corners(b).every(p => points.every((v, i) => inside(v, start[i], p) >= 3.5));
    const free = b => !taken.some(o => meet(o, b)), sign = m => m === '㉠' || m === '㉡';
    const colour = i => (c.out && c.out[0] === i ? null : sign(c.marks[i]) ? LIME : TINTS[i]);
    const wedges = points.map((p, i) => {
      if (!colour(i)) return line(`M${at(start[i], R(i)).map((v, k) => n1(v + p[k])).join(' ')}A${R(i)} ${R(i)} 0 0 0 ${at(start[i] + size[i], R(i)).map((v, k) => n1(v + p[k])).join(' ')}`, INK, 1.8);
      const square = (c.square || []).includes(i), r = R(i) * .92, u = at(start[i], r), v = at(start[i] + 90, r);
      return g0(...p, square ? s('path', { d: `M0 0L${u.join(' ')}L${n1(u[0] + v[0])} ${n1(u[1] + v[1])}L${v.join(' ')}Z`, fill: colour(i), stroke: INK, 'stroke-width': 1.8 }) : slice(start[i], start[i] + size[i], R(i), { fill: colour(i), stroke: INK, 'stroke-width': 1.8 }));
    });
    points.forEach((p, i) => { taken.push(box(...at(start[i] + size[i] / 2, R(i) * .5).map((v, k) => v + p[k]), R(i) * .7, R(i) * .7)); });
    const put = (text, p, mid, good, from, f = sign(text) ? px * 1.35 : px) => {
      const bw = wide(text, f) + 3, bh = f * 1.02;
      for (let d = from + bh * .5; d < w; d += 1.5) {
        const [x, y] = at(mid, d).map((v, k) => v + p[k]), b = box(x, y, bw, bh);
        if (good(b) && free(b)) return { text, f, x, y, b, d };
      }
      return null;
    };
    points.map((p, i) => i).filter(i => c.marks[i]).sort((a, b) => sign(c.marks[b]) - sign(c.marks[a]) || size[b] - size[a]).forEach(i => {
      const mid = start[i] + size[i] / 2, far = Math.hypot(...middle(points).map((v, k) => v - points[i][k]));
      const near = (v, more = 1.25) => v && points.every((p, k) => k === i || Math.hypot(v.x - p[0], v.y - p[1]) > v.d * more);
      let spot = null;
      if (sign(c.marks[i])) for (const f of [1.35, 1.2, 1.05, .95]) for (const aside of [0, -4, 4, -8, 8]) {
        const v = near(spot) ? null : put(c.marks[i], points[i], mid + aside, b => corners(b).every(o => points.every((e, k) => inside(e, start[k], o) >= 2)), R(i), px * f);
        if (near(v)) spot = v;
      }
      else spot = put(c.marks[i], points[i], mid, clear, R(i));
      if (!spot || (!sign(c.marks[i]) && !near(spot, 1.3)) || (!sign(c.marks[i]) && spot.d > Math.max(far * .95, px * 3))) spot = put(c.marks[i], points[i], mid + 180, b => corners(b).concat([[(b.l + b.r) / 2, b.t], [(b.l + b.r) / 2, b.b]]).every(v => points.some((o, k) => inside(o, start[k], v) < -3)), sign(c.marks[i]) ? px * .55 : 0) || spot;
      taken.push(spot.b);
      texts.push(spot);
      if (sign(c.marks[i]) && !corners(spot.b).every(o => points.every((e, k) => inside(e, start[k], o) >= 0))) { // no room inside: a line from the sign into its corner
        const tip = at(mid, R(i) * .62).map((v, k) => v + points[i][k]), m = Math.hypot(spot.x - tip[0], spot.y - tip[1]), cut = spot.f * .56 / m;
        leads.push(line(`M${n1(tip[0])} ${n1(tip[1])}L${n1(tip[0] + (spot.x - tip[0]) * (1 - cut))} ${n1(tip[1] + (spot.y - tip[1]) * (1 - cut))}`, INK, 1.8, { 'stroke-linecap': 'round' }), s('circle', { cx: n1(tip[0]), cy: n1(tip[1]), r: 2.6, fill: INK }));
      }
    });
    let outer = null;
    if (c.out) {
      const i = c.out[0], p = points[i], end = to(c.out.slice(1)), way = K.heading(p, end), side = start[i] - way, turn = ((side % 360) + 360) % 360, r = px * 1.55; // from the long line anticlockwise to the side
      const spot = put('㉠', p, way + turn / 2, b => corners(b).every(v => inside(p, way, v) >= 4 && inside(p, way + turn, v) <= -5), r);
      texts.push(spot);
      outer = [slice(way, way + turn, r, { fill: LIME, stroke: INK, 'stroke-width': 1.8, transform: `translate(${n1(p[0])} ${n1(p[1])})` }), line(`M${p.map(n1).join(' ')}L${end.map(n1).join(' ')}`, INK, 3.4, { 'stroke-linecap': 'round' })];
      taken.push(spot.b, joined([box(...p, 4, 4), box(...end, 4, 4)]));
    }
    const all = joined([span(points), ...texts.map(v => v.b), ...(c.out ? [box(...to(c.out.slice(1)), 4, 4)] : [])]), pad = 4;
    // two small stars where nothing else is
    const stars = [[all.r - 6, all.t + 7, 6], [all.l + 6, all.t + 8, 5], [all.r - 8, all.b - 9, 5], [all.l + 7, all.b - 8, 6]].filter(([x, y, r]) => { const b = box(x, y, r * 2, r * 2); return free(b) && texts.every(v => !meet(v.b, b)) && corners(b).every(v => points.some((o, k) => inside(o, start[k], v) < -4)); }).slice(0, 2).map(v => spark(...v, '#5FB3C6'));
    const el = canvas(all.r - all.l + pad * 2, all.b - all.t + pad * 2, 'cr-figure', g0(pad - all.l, pad - all.t, body(points), wedges, outer, line(poly(points), INK, 3.4), stars, leads, texts.map(v => label(v.x, v.y, v.text, n1(v.f)))));
    el.style.width = n1(all.r - all.l + pad * 2) + 'px';
    return el;
  }
  // the room there is: beside the words on phones, below them on larger screens
  function room() {
    const narrow = root.dataset.layout === 'narrow', w = g.innerWidth;
    if (big()) return { w: Math.min(330, w - 96), h: 190, px: 24 };
    if (narrow) return w >= 600 ? { w: 270, h: 170, px: 19 } : w < 350 ? { w: 138, h: 104, px: 14.5 } : { w: 158, h: 112, px: 15.5 };
    return root.dataset.short === 'yes' ? { w: 172, h: 104, px: 15 } : { w: Math.min(330, w * .24), h: 190, px: 19 };
  }
  // The picture in the question, one image with its description. redraw: after the window changed
  function picture(q) {
    const el = h('div.cr-pic', { role: 'img', 'aria-label': RR.nameSigns(RR.pick(K.describe(q.crystal))) });
    let last = '';
    el.redraw = () => {
      const size = room(), key = JSON.stringify(size);
      if (key === last) return;
      last = key;
      el.replaceChildren(figure(q, size));
    };
    el.redraw();
    return el;
  }

  /* ---------- the shards ---------- */
  const pose = (x, y, turn, k) => `translate(${n1(x)}px,${n1(y)}px) rotate(${n1(turn)}deg) scale(${Number(k.toFixed(4))})`;
  // One shard. It is drawn once, from 0 degrees to its size, and moved. from: { x, y, at, k } in the crystal, away: which way it breaks off
  function shard({ size, R, fill, k, from, away, gather: [x, y], at: a }) {
    const last = pose(x, y, -a, 1);
    let first = last, off = last;
    if (from) {
      const turn = -a + 360 * Math.round((a - from.at) / 360); // the short way round
      first = pose(from.x, from.y, -from.at, from.k);
      off = pose(from.x + away[0], from.y + away[1], -from.at, from.k * 1.12);
      const el = make();
      el.style.setProperty('--c', pose(x, y, turn, 1));
      return el;
    }
    const [dx, dy] = at(a + size / 2, R * .34);
    first = off = pose(x + dx, y + dy, -a, 1);
    return make();
    function make() {
      const el = s('g', { class: 'cr-shard', 'data-size': size, 'data-at': a, style: `--a:${first};--b:${off};--c:${last};--k:${k}` }, slice(0, size, R, { fill, stroke: INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }));
      if (size > 16) el.append(line(arc(size * .5, size * .84, R * .9), '#fff', 3.4, { opacity: .7, 'stroke-linecap': 'round' }));
      return el;
    }
  }
  const pill = (x, y, text, px, fill = '#fff') => { const w = wide(text, px) + px * .9, ht = px * 1.42; return { el: s('g', {}, s('rect', { x: n1(x - w / 2), y: n1(y - ht / 2), width: n1(w), height: n1(ht), rx: n1(ht / 2), fill, stroke: INK, 'stroke-width': 1.8 }), word(x, y, text, px)), box: box(x, y, w + 2, ht + 2) }; };
  const late = (el, k) => { el.classList.add('cr-late'); el.style.setProperty('--k', k); return el; };

  // The size of a shard: inside it where there is room, otherwise just outside the rim
  function tag(size, a, text, px, R, asked, k, taken) {
    const mid = a + size / 2, tw = wide(text, px) + (asked ? px * .9 : 2), ht = asked ? px * 1.42 : px;
    const r = R * (size >= 170 ? .5 : .66), room2 = 2 * r * Math.sin(rad(Math.min(size, 180) / 2));
    const lies = r2 => { const [x, y] = at(mid, r2), b = box(x, y, tw, ht); return corners(b).every(p => Math.hypot(...p) < R - 3 && (size >= 180 || (inside([0, 0], a, p) >= 1.5 && inside([0, 0], a + size, p) <= -1.5))) ? [x, y] : null; };
    let p = room2 > tw * .5 ? [.66, .7, .62, .74, .58, .5].map(v => lies(R * v)).find(Boolean) : null;
    for (let d = R + 5 + ht / 2; !p; d += 2) { const [x, y] = at(mid, d), b = box(x, y, tw, ht); if (corners(b).every(v => Math.hypot(...v) > R + 4) && Math.hypot(Math.max(b.l, 0, -b.r), Math.max(b.t, 0, -b.b)) > R + 4 && !taken.some(o => meet(o, b, 1))) p = [x, y]; }
    const el = asked ? pill(...p, text, px, LIME) : { el: label(...p, text, px), box: box(...p, tw, ht) };
    taken.push(el.box);
    return { el: late(el.el, k), box: el.box };
  }
  // The end of the story: a straight line under three corners, a ring round four, and how many degrees that is. asked: that is the answer
  // low: how far below the ring the words stand, when arcs run round it
  function finish(all, R, px, k, asked, low = 0) {
    const line180 = all === 180, end = pill(0, line180 ? px * 1.05 + 4 : R + 9 + low + px * .95, `${all}°`, px * 1.12, asked ? LIME : '#fff');
    const rim = line180 ? s('g', {}, line(`M${-R - 13} 0H${R + 13}`, INK, 5.4, { 'stroke-linecap': 'round' }), line(`M${-R - 12} 0H${R + 12}`, GREEN, 2.2, { 'stroke-linecap': 'round' })) : s('g', {}, s('circle', { r: R + 5.5, fill: 'none', stroke: INK, 'stroke-width': 5 }), s('circle', { r: R + 5.5, fill: 'none', stroke: '#8FCB5B', 'stroke-width': 2.4 }));
    return { el: late(s('g', {}, rim, end.el), k), box: joined([end.box, line180 ? { l: -R - 16, r: R + 16, t: -R - 2, b: 4 } : box(0, 0, R * 2 + 17, R * 2 + 17)]) };
  }

  // One figure and its corners laid together. Returns { el, box } with the top left corner of the whole at 0, 0
  // marks: what was written at the corners that are only known together
  function gather(set, { look, out, share, marks = [], points = null, first = 0 }) {
    const n = set.angles.length, all = K.whole(n), px = big() ? 20 : 14.5, stack = big(), R = stack ? 108 : n === 3 ? 84 : 68, halves = look === 'halves';
    const W = stack ? 190 : n === 3 ? 126 : 122, H = stack ? 150 : n === 3 ? 104 : 118;
    const shape = points || K.shape(set.angles), scale = look === 'small' ? .42 : 1, { to } = fit(shape, W * scale, H * scale), pts = shape.map(to), measure = span(pts), mid = middle(pts);
    const sides = K.sides(pts), r = Math.min(34, Math.min(...sides) * .47), laid = K.lay(set), groups = K.groups(set), asked = v => groups.some(x => x.ask && x.corners.includes(v)), alone = v => groups.some(x => x.corners.length === 1 && x.corners[0] === v);
    const colour = i => (asked(i) && !out ? LIME : TINTS[i]), taken = [];

    /* the corners at their new place, around 0, 0 */
    const labels = [], extras = [];
    laid.forEach(({ corner, size, at: a }, k) => {
      const text = alone(corner) ? `${size}°` : marks[corner];
      if (text) labels.push(tag(size, a, text, text.endsWith('°') ? px : px * 1.25, R, asked(corner) && alone(corner) && !out, first + k, taken));
      if (share && k === n - 2) { // the bigger one shows how often the smaller one goes into it, or what it has more
        const small = laid[n - 1].size;
        for (let v = small; v < size - 1; v += small) extras.push(late(line(`M0 0L${at(a + v, R).join(' ')}`, INK, 1.8, { 'stroke-dasharray': '5 4' }), first + n));
      }
    });
    let end = 180;
    groups.forEach(v => { // a sum: one arc over its corners
      const a = end - v.size, b = end;
      end = a;
      if (v.corners.length < 2) return;
      const ring = n === 3 ? 8 : 15, sum = (() => { for (let d = R + ring + px; ; d += 2) { const p = pill(...at((a + b) / 2, d), `${v.size}°`, px * 1.1, v.ask ? LIME : '#fff'), c = p.box; if (Math.hypot(Math.max(c.l, 0, -c.r), Math.max(c.t, 0, -c.b)) > R + ring + 3 && !taken.some(o => meet(o, c))) return p; } })();
      taken.push(sum.box);
      extras.push(late(s('g', {}, line(arc(a + 2, b - 2, R + ring), INK, 6.4, { 'stroke-linecap': 'round' }), line(arc(a + 2, b - 2, R + ring), v.ask ? '#8FCB5B' : '#FFD36B', 3.2, { 'stroke-linecap': 'round' }), sum.el), first + n));
    });
    const done = finish(all, R, px, first + n + .6, !set.ask, groups.some(v => v.corners.length > 1) ? 12 : 0);
    for (const b of [done.box]) taken.push(b);
    const sumUnder = !done.box ? null : taken.slice(0, -1).filter(b => all === 360 && meet(b, { ...done.box, t: R + 12 }, 0)); // an outside label may stand where 360 should be
    if (sumUnder && sumUnder.length) { const down = Math.max(...sumUnder.map(b => b.b)) + 4 - (R + 9); done.el.lastChild.setAttribute('transform', `translate(0 ${n1(Math.max(0, down))})`); done.box.b += Math.max(0, down); }
    const pile = joined(taken);

    /* the crystal, left of it or above it */
    const from = pts.map((p, i) => ({ x: p[0], y: p[1], at: K.heading(p, pts[(i + 1) % n]), k: r / R }));
    const extra = [];
    let area = measure;
    if (look === 'double') { // the small one it was made from
      const { to: half } = fit(shape, W * .5, H * .5), small = shape.map(half), b = span(small), x = measure.l + 4, y = measure.b + 12;
      extra.push(g0(x, y, body(small), line(poly(small), INK, 2.4), word(b.r + 22, b.b / 2, '× 2', px)));
      area = joined([measure, { l: x, r: x + b.r + 40, t: y, b: y + b.b }]);
    }
    if (look === 'cut') { // the other piece, a little to the side
      const base = pts.reduce((p, q2) => (q2[1] > p[1] - .5 ? q2 : p)), top = pts.reduce((p, q2) => (q2[1] < p[1] ? q2 : p)), right = pts.filter(p => p !== top).reduce((p, q2) => (q2[0] > p[0] ? q2 : p), base), move = 11, other = [[right[0] + move, right[1]], [right[0] + move + 46, right[1]], [top[0] + move, top[1]]];
      extra.push(s('path', { d: poly(other), fill: '#EDE4CF', stroke: '#8A8272', 'stroke-width': 2, 'stroke-linejoin': 'round' }), line(`M${n1((right[0] + move * .5))} ${n1(right[1] + 7)}L${n1(top[0] + move * .5)} ${n1(top[1] - 7)}`, CORAL, 2.4, { 'stroke-dasharray': '6 4' }));
      area = joined([measure, span(other)]);
    }
    // what is left of the crystal when its corners are gone
    const rest = pts.map((p, i) => { const [u, v] = [from[i].at + set.angles[i], from[i].at].map(a => at(a, r).map((x, k) => n1(x + p[k])).join(' ')); return `${i ? 'L' : 'M'}${u}A${n1(r)} ${n1(r)} 0 0 1 ${v}`; }).join('') + 'Z';
    const left = [s('path', { d: poly(pts), fill: '#fff', opacity: .55 }), line(poly(pts), EDGE, 1.8, { 'stroke-dasharray': '4 4' }), s('path', { d: rest, fill: ICE, stroke: INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), spark(mid[0], mid[1], Math.min(9, r * .5))];

    const gap = stack ? 16 : 14, x0 = -area.l, wide2 = Math.max(area.r - area.l, 40), G = stack ? [Math.max(0, wide2 / 2 - (pile.r + pile.l) / 2, -pile.l), area.b - area.t + gap - pile.t] : [wide2 + gap - pile.l, 0];
    const height = stack ? 0 : Math.max(area.b - area.t, pile.b - pile.t), cy = stack ? 0 : (height - (area.b - area.t)) / 2 - area.t, cx = stack ? Math.max(0, G[0] + (pile.r + pile.l) / 2 - wide2 / 2) + x0 : x0;
    if (!stack) G[1] = (height - (pile.b - pile.t)) / 2 - pile.t;
    const shards = laid.map(({ corner, size, at: a }, k) => {
      const f = from[corner], d = Math.hypot(f.x - mid[0], f.y - mid[1]) || 1;
      return shard({ size, R, fill: colour(corner), k: first + k, from: { ...f, x: f.x + cx, y: f.y + (stack ? -area.t : cy) }, away: [(f.x - mid[0]) / d * 7, (f.y - mid[1]) / d * 7], gather: G, at: a });
    });
    const el = s('g', { class: 'cr-set', 'data-whole': all }, g0(cx, stack ? -area.t : cy, extra, left), shards, g0(...G, done.el.firstChild ? done.el : null, extras, labels.map(v => v.el)));
    return { el, box: { l: 0, t: 0, r: Math.max(G[0] + pile.r, cx + area.r), b: stack ? G[1] + pile.b : height }, G, R, px, steps: first + n + 1.4, halves };
  }

  // A quadrilateral out of two triangles: each makes a straight line, together they make the full turn
  function halves(sets) {
    const [p, q2] = sets.map(v => v.angles), px = big() ? 20 : 14.5, stack = big(), R = stack ? 108 : 72, W = stack ? 190 : 128, H = stack ? 160 : 128;
    // corners A, B, C of the first triangle and C, D, A of the second, on both sides of A to C
    const long = 1, side = (a, b, c) => long * Math.sin(rad(a)) / Math.sin(rad(c)), A = [0, 0], C = [1, 0], up = (ang, l) => [Math.cos(rad(ang)) * l, -Math.sin(rad(ang)) * l];
    const B = up(-p[0], side(p[2], p[0], p[1])), D = up(q2[2], side(q2[0], q2[2], q2[1])), tilt = 38, spin = ([x, y]) => { const c = Math.cos(rad(tilt)), d = Math.sin(rad(tilt)); return [x * c + y * d, y * c - x * d]; };
    const shape = [A, B, C, D].map(spin), { to } = fit(shape, W, H), pts = shape.map(to), area = span(pts), one = [[pts[0], pts[1], pts[2]], [pts[2], pts[3], pts[0]]], r = Math.min(27, Math.min(...one.flatMap(K.sides)) * .4);
    const taken = [], G = stack ? [R + 18, area.b + 22 + R] : [area.r + 24 + R, 0], height = stack ? area.b : Math.max(area.b, 2 * R + 14), cy = stack ? 0 : (height - area.b) / 2, cx = stack ? Math.max(0, G[0] - area.r / 2) : 0;
    if (!stack) G[1] = height / 2;
    const parts = one.flatMap((tri, j) => { let end = j ? 0 : 180; const angles = sets[j].angles, mid = middle(tri); return angles.map((size, i) => { end -= size; const f = tri[i], d = Math.hypot(f[0] - mid[0], f[1] - mid[1]), k = j * 3.6 + i, a = (end + 360) % 360;
      return { text: tag(size, a, `${size}°`, px, R, false, k, taken), el: shard({ size, R, fill: HALVES[j][i], k, from: { x: f[0] + cx, y: f[1] + cy, at: K.heading(f, tri[(i + 1) % 3]), k: r / R }, away: [(mid[0] - f[0]) / d * 5, (mid[1] - f[1]) / d * 5], gather: G, at: a }) }; }); });
    const pile = joined([...taken, box(0, 0, 2 * R + 14, 2 * R + 14)]);
    const base = g0(cx, cy, one.map((tri, j) => s('path', { d: poly(tri), fill: HALVES[j][1], stroke: INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' })), line(`M${pts[0].map(n1).join(' ')}L${pts[2].map(n1).join(' ')}`, CORAL, 3.2, { 'stroke-dasharray': '7 5' }));
    const ends = [late(line(`M${-R - 9} 0H${R + 9}`, INK, 4.6, { 'stroke-linecap': 'round' }), 3.2), late(s('g', {}, line(arc(0, 179.9, R + 6), '#C98E1E', 4.6), line(arc(180, 359.9, R + 6), '#1D6F79', 4.6)), 7)];
    return { el: s('g', { class: 'cr-set', 'data-whole': 360 }, base, parts.map(v => v.el), g0(...G, ends, parts.map(v => v.text.el))), box: { l: 0, t: Math.min(0, G[1] + pile.t), r: Math.max(cx + area.r, G[0] + pile.r), b: Math.max(height, G[1] + pile.b) } };
  }

  // The angle outside: the unknown corner and ㉠ stand side by side on the straight line of the longer side
  function outside(inner, first, tint) {
    const px = big() ? 20 : 14.5, R = big() ? 104 : 78, n = 180 - inner, taken = [], done = finish(180, R, px, first + 2.4, false);
    const parts = [[inner, 180 - inner, `${inner}°`, tint], [n, 0, `㉠ ${n}°`, LIME]].map(([size, a, text, fill], k) => ({ text: tag(size, a, text, px, R, k === 1, first + k, taken), el: shard({ size, R, fill, k: first + k, gather: [0, 0], at: a }) }));
    return { el: s('g', { class: 'cr-set', 'data-whole': 180 }, parts.map(v => v.el), done.el, parts.map(v => v.text.el)), box: joined([...taken, done.box]) };
  }

  const plus = list => list.map(v => `${v}°`).join(' + ');
  // a sum stays on one line where it can
  const words = text => String(text).split(/(\d+°(?: [+\u2212] \d+°)+ = \d+°[.,]?|\d+°[가-힣]+[.,:]?)/).map((part, i) => (i % 2 ? h(/[가-힣]/.test(part) ? 'span.tie' : 'span.keep', null, part) : part));
  const frame = (cls, picture2, lines) => h('figure.aa.' + cls, null, picture2, h('figcaption', null, lines.map(v => h('span.cr-line', null, words(v)))));

  function shards(r, q) {
    const c = q.crystal, lines = [], rows = [];
    let first = 0;
    if (r.look === 'halves') { rows.push(halves(r.sets)); lines.push(t('shardHalves'), '180° + 180° = 360°'); } else r.sets.forEach(set => {
      const row = gather(set, { look: r.look, out: r.out, share: r.share, points: c && c.points, marks: c ? c.marks : [], first }), all = K.whole(set.angles.length), groups = K.groups(set);
      rows.push(row);
      first = row.steps;
      lines.push(`${plus(set.ask ? groups.map(v => v.size) : set.angles)} = ${all}°`);
      if (r.sets.length === 1 && !r.out && !r.sets[0].wrong) lines.push(t(r.look === 'cut' ? 'shardCut' : r.look ? 'shardSize' : all === 180 ? 'shardLine' : 'shardTurn'));
    });
    if (r.out) {
      const inner = r.sets[0].angles[r.sets[0].ask[0]];
      rows.push(outside(inner, first + .4, TINTS[r.sets[0].ask[0]]));
      lines.push(t('shardOut', { a: inner, n: 180 - inner }));
    }
    if (r.sets.length === 2 && !r.look) { const [a, b] = r.sets.map(v => K.groups(v).find(x => x.ask).size); lines.push(t('shardBoth', { a, b, n: a + b })); }
    if (r.sets[0].wrong) lines.push(t('shardWrong', { a: r.sets[0].wrong, n: K.size(r) }));
    // one under the other, each in the middle
    const w = Math.max(...rows.map(v => v.box.r - v.box.l)), pad = 5;
    let y = pad;
    const placed = rows.map(v => { const e = g0(pad + (w - (v.box.r - v.box.l)) / 2 - v.box.l, y - v.box.t, v.el); y += v.box.b - v.box.t + 14; return e; });
    const el = canvas(w + pad * 2, y - 14 + pad, 'cr-gather', placed);
    el.style.maxWidth = n1((w + pad * 2) * 1.3) + 'px'; // the same scale for every figure on a large screen
    return frame('shards', el, lines);
  }

  // Four lists of angles, each laid together: the ones that do not fit leave a gap or go too far
  function fits(r, q) {
    const cards = r.sets.map((sizes, i) => {
      const { shards: list, gap } = K.pile(sizes, r.whole), R = r.whole === 180 ? 62 : 54, px = big() ? 17 : 13.5, taken = [], right = i === q.answer;
      const els = list.map(({ size, at: a, corner }) => shard({ size, R, fill: TINTS[corner], k: i * .6 + corner, gather: [0, 0], at: a }));
      const over = gap < 0 ? [180 - r.whole + gap, 180 - r.whole] : [180 - r.whole, 180 - r.whole + gap]; // where the last corner ends too late, or too early
      const mark = gap ? late(slice(over[0], over[1], R + (gap < 0 ? 5 : 0), { fill: gap < 0 ? '#E8503A' : '#fff', 'fill-opacity': gap < 0 ? .8 : 1, stroke: '#B93A26', 'stroke-width': 2.4, 'stroke-linejoin': 'round', ...(gap > 0 ? { 'stroke-dasharray': '4 3' } : {}) }), i * .6 + sizes.length) : null;
      const labels = list.map(({ size, at: a, corner }) => tag(size, a, `${size}°`, px, R, false, i * .6 + corner, taken));
      const rim = late(r.whole === 180 ? line(`M${-R - 9} 0H${R + 9}`, gap ? '#8A8272' : GREEN, 4.4, { 'stroke-linecap': 'round' }) : s('circle', { r: R + 5, fill: 'none', stroke: gap ? '#B9AF98' : GREEN, 'stroke-width': 3.4 }), i * .6 + sizes.length);
      const b = joined([...taken, { l: -R - 12, r: R + 12, t: -R - 4, b: r.whole === 180 ? 6 : R + 8 }, ...(gap < 0 && r.whole === 180 ? [span([at(over[0], R + 7)])] : [])]), half = Math.max(-b.l, b.r);
      const total = sizes.reduce((x, y) => x + y), say = gap ? t(gap > 0 ? 'fitsGap' : 'fitsOver') : t('fitsWell');
      return h('li' + (right ? '.right' : gap ? '' : '.good'), null, canvas(half * 2 + 4, b.b - b.t + 4, 'cr-mini', g0(half + 2, 2 - b.t, s('g', { class: 'cr-set', 'data-whole': r.whole, 'data-gap': gap }, r.whole === 360 ? rim : null, els, mark, r.whole === 180 ? rim : null, labels.map(v => v.el)))),
        h('span.sr', null, sizes.map(v => `${v}°`).join(', ') + ': '), h('b', null, right ? RR.icon('check') : null, `${total}°`), h('span.cr-say', null, say));
    });
    const can = K.revealAnswer(r, q) >= 0 && r.sets[q.answer].reduce((a, b) => a + b) === r.whole;
    return h('figure.aa.fits', null, h('ul', { role: 'list' }, cards), h('figcaption', null, h('span.cr-line', null, t(r.whole === 180 ? (can ? 'fitsLineOne' : 'fitsLineNot') : can ? 'fitsTurnOne' : 'fitsTurnNot'))));
  }

  RR.crystalArt = { picture };
  Object.assign(RR.angleFigures, { shards, fits });
})(window);
