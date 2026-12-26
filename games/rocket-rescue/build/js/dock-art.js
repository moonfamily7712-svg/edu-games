/* Star Dock, the scene: the grid, the little block ship, its flight, and what stays on screen after it. All drawn from numbers; dock-rules.js decides what is flown.
   The show is one function of time (pose), so it can be ended at any moment and always ends in the same picture. Three seconds or less. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, D = RR.dock, root = document.documentElement;
  const FLY = [500, 1500], STEP = 300, NET = 560, DOCK = 640, HOME = 340, START = 180; // ms: all counted steps together, one step at most, the one move that does the same, docking, back to the start, getting to the start line
  const f1 = n => Math.round(n * 10) / 10, mix = (a, b, k) => a + (b - a) * k, between = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)], clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const svg = cls => { const e = document.createElementNS(RR.NS, 'svg'); e.setAttribute('class', cls); e.setAttribute('focusable', 'false'); e.setAttribute('aria-hidden', 'true'); return e; };
  const line = (a, b, cls) => `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" class="${cls}"/>`;
  const text = (x, y, words, cls = '') => `<text x="${f1(x)}" y="${f1(y)}" class="${cls}">${words}</text>`;
  function head(a, b, cls, size = 9) {
    const far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / far, uy = (b[1] - a[1]) / far, w = Math.min(size, far * .8), x = b[0] - ux * w, y = b[1] - uy * w;
    return `<path d="M${f1(x - uy * w * .7)} ${f1(y + ux * w * .7)}L${f1(b[0])} ${f1(b[1])}L${f1(x + uy * w * .7)} ${f1(y - ux * w * .7)}" class="${cls} head"/>`;
  }

  /* ---------- a figure: blocks of one size. The rivet in the middle of each block has no direction ---------- */
  // cells in blocks from its own corner; the outline is drawn over the inner lines
  function blocks(cells, s, x = 0, y = 0, kind = 'ship') {
    const has = (u, v) => cells.some(c => c[0] === u && c[1] === v), box = ([u, v]) => [x + u * s, y + v * s];
    const fill = cells.map(c => { const [px, py] = box(c); return `<rect x="${f1(px)}" y="${f1(py)}" width="${f1(s)}" height="${f1(s)}" class="dk-block"/>${kind === 'goal' ? '' : `<circle cx="${f1(px + s / 2)}" cy="${f1(py + s / 2)}" r="${f1(s * .13)}" class="dk-rivet"/>`}`; }).join('');
    const edge = cells.map(([u, v]) => { const [px, py] = box([u, v]); return [[0, -1, `M${f1(px)} ${f1(py)}h${f1(s)}`], [0, 1, `M${f1(px)} ${f1(py + s)}h${f1(s)}`], [-1, 0, `M${f1(px)} ${f1(py)}v${f1(s)}`], [1, 0, `M${f1(px + s)} ${f1(py)}v${f1(s)}`]].map(([a, b, d]) => (has(u + a, v + b) ? '' : d)).join(''); }).join('');
    return `<g class="dk-figure ${kind}">${fill}<path d="${edge}" class="dk-edge"/></g>`;
  }
  // the block with the window: the one nearest to the middle of the ship
  const windowOf = cells => { const n = cells.length, m = [0, 1].map(i => cells.reduce((sum, c) => sum + c[i], 0) / n); return cells.slice().sort((p, q) => Math.hypot(p[0] - m[0], p[1] - m[1]) - Math.hypot(q[0] - m[0], q[1] - m[1]))[0]; };
  // a field of 4 by 4 for a pad or the start figure
  function field(cells, s, kind) {
    const w = D.FIELD * s, out = svg('dk-field'), lines = Array.from({ length: D.FIELD + 1 }, (_, i) => `M${f1(i * s)} 0V${w}M0 ${f1(i * s)}H${w}`).join('');
    out.setAttribute('viewBox', `-2 -2 ${w + 4} ${w + 4}`);
    out.innerHTML = `<rect x="0" y="0" width="${w}" height="${w}" class="dk-paper"/><path d="${lines}" class="dk-lines"/>${blocks(cells, s, 0, 0, kind)}`;
    return out;
  }

  /* The boss with three cages above the picture: { el, show(n): n of them are open, face('miss', 'hit' or nothing) }. o: see the scene below */
  function bossStrip(o) {
    const locks = [1, 2, 3].map(i => { const cage = RR.art('cage'); RR.artInto(cage, '.cg-slot', 'alien-' + o.trio[i - 1]); return h('span.dk-lock', null, cage); }), who = h('span.dk-who', null, RR.art(o.boss === 'captain' ? 'captain' : 'octopus'));
    if (o.boss === 'hugsby') who.querySelectorAll('.oc-hold').forEach(e => e.classList.add('free'));
    return {
      el: h('div.dk-boss', null, who, locks),
      show(n) { locks.forEach((e, i) => { if (i < n && !e.classList.contains('open')) { e.classList.add('open'); e.replaceChildren(RR.art('alien-' + o.trio[i], 'is-happy'), h('i', null, RR.icon('check'))); } }); },
      face(kind) {
        const e = who.firstChild;
        e.classList.remove('is-giggle', 'is-surprised', 'is-tickled', 'is-dizzy');
        void e.getBoundingClientRect();
        if (kind) e.classList.add(kind === 'miss' ? 'is-giggle' : o.boss === 'captain' ? 'is-surprised' : 'is-tickled');
      }
    };
  }

  /* An alien that wonders after a miss without a picture of its own: a question mark beside its head, and it tilts its head a few times.
     The same for every wrong answer, so that it says nothing about the right one */
  function wondering(e, on) { const sign = e.querySelector('.dk-huh'); if (on && !sign) e.append(h('b.dk-huh', null, '?')); else if (!on && sign) sign.remove(); }
  async function tilt(clock, e) {
    if (RR.reduced()) return;
    await clock.tween(900, k => { e.style.rotate = f1(Math.sin(k * Math.PI * 4) * 13 * (1 - k * .6)) + 'deg'; });
    e.style.rotate = '';
  }
  RR.dockArt = { field, blocks, windowOf, svg, bossStrip, wondering, tilt };
  /* o: { q, alien, boss: null, 'captain' or 'hugsby', freed, trio, crew, done, miss: her flight that missed (a page opened again), mark: a place for the marker (way P), pads: the element with the start figure and the pads (way D), onPoint: a tap on the grid } */
  RR.dockArt.scene = (stage, o) => {
    const { q } = o, c = q.dock, clock = RR.makeClock(), figure = D.figure(c), onGrid = D.grid(c), way = D.way(c), backwards = c.kind === 'start';
    const map = svg('dk-map'), trail = svg('dk-map dk-trail' + (c.size ? ' over' : '')), hull = svg('dk-hull'), rider = h('div.dk-rider', null, RR.art('alien-' + o.alien));
    const ship = h('div.dk-ship' + (onGrid && !c.size || !figure ? '.pod' : ''), null, hull, rider), glow = h('div.dk-glow'), out = h('div.dk-alien', { hidden: true }, RR.art('alien-' + o.alien, 'is-happy is-waving')), count = h('b.dk-count', { hidden: true }), target = way === 'P' ? h('div.dk-target') : null;
    const deck = h('div.dk-deck'), crew = h('div.cs-crew', null, o.crew.slice(-4).map(a => h('span', null, RR.art('alien-' + a, 'is-happy'))));
    const strip = o.boss ? bossStrip(o) : null, boss = strip && strip.el;
    const world = h('div.dk-world', { 'aria-hidden': 'true' }, onGrid || way === 'D' ? null : deck, onGrid || way === 'D' ? null : crew, map, trail, glow, target, ship, count, out, boss);
    if (o.pads) stage.append(o.pads);
    stage.append(world);
    const fx = RR.makeFx(stage, clock);
    let W = 0, H = 0, top = 0, plan = null, flight = null, now = Infinity, mark = o.mark || c.a, stop = null, drawn = '', END = 0, huh = !!o.huh;
    const showLocks = n => { if (strip) strip.show(n); }, face = kind => { if (strip) strip.face(kind); }; // kind: 'miss' or 'hit'; nothing: the boss keeps still again
    showLocks(o.freed);

    /* ---------- where everything is, in px of the stage ---------- */
    const unitWords = n => (c.unit === 'cm' ? `${n} cm` : String(n));
    const pod = s => ({ s, w: s, box: [-s / 2, -s / 2, s, s], svg: `<circle cx="${f1(s / 2)}" cy="${f1(s / 2)}" r="${f1(s / 2 - 1.5)}" class="dk-glass"/><circle cx="${f1(s / 2)}" cy="${f1(s / 2)}" r="${f1(s / 2 - 1.5)}" class="dk-ring"/>`, seat: [0, 0, s * .8], over: `<path d="M${f1(s * .22)} ${f1(s * .4)}Q${f1(s * .26)} ${f1(s * .2)} ${f1(s * .44)} ${f1(s * .16)}" class="dk-shine"/>` });
    // a ship of blocks; its place is the left upper corner of its own box
    function hullOf(cells, s) {
      const wide = Math.max(...cells.map(p => p[0])) + 1, high = Math.max(...cells.map(p => p[1])) + 1, [u, v] = windowOf(cells), x = (u + .5) * s, y = (v + .5) * s;
      return { s, w: wide * s, h: high * s, box: [0, 0, wide * s, high * s], svg: blocks(cells, s) + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * .43)}" class="dk-glass"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * .43)}" class="dk-ring"/>`, seat: [x, y, s * .72], over: '' };
    }
    // the rectangle of "How far a corner moves": before the answer always of the same shape and without numbers
    function barge(w, high) {
      const seat = Math.min(high * .4, w * .44);
      return { s: seat, w, h: high, box: [0, 0, w, high], svg: `<rect x="1" y="1" width="${f1(w - 2)}" height="${f1(high - 2)}" rx="3" class="dk-barge"/><circle cx="${f1(w / 2)}" cy="${f1(high / 2)}" r="${f1(seat)}" class="dk-glass"/><circle cx="${f1(w / 2)}" cy="${f1(high / 2)}" r="${f1(seat)}" class="dk-ring"/>`, seat: [w / 2, high / 2, seat * 1.7], over: '', offset: [0, 0] };
    }
    const SHIP = [[0, 0], [0, 1], [1, 1], [2, 1]]; // the ship of a question without a picture

    function chart(f) { // the owner's grid
      const cellsWide = !!c.size, from = f ? f.from : [0, 0], last = f ? f.last : cellsWide ? D.sub(c.size, [1, 1]) : D.GRID, n = [0, 1].map(i => last[i] - from[i] + (cellsWide ? 1 : 0)), rim = cellsWide ? .35 : .72;
      const s = Math.min((W - 12) / (n[0] + rim * 2), (H - top - 12) / (n[1] + rim * 2), 84), x0 = (W - n[0] * s) / 2 - from[0] * s, y0 = top + (H - top - n[1] * s) / 2 - from[1] * s, at = p => [x0 + p[0] * s, y0 + p[1] * s];
      const [px, py] = at(from), box = [px, py, n[0] * s, n[1] * s];
      let still = `<rect x="${f1(px - rim * s)}" y="${f1(py - rim * s)}" width="${f1(box[2] + 2 * rim * s)}" height="${f1(box[3] + 2 * rim * s)}" rx="14" class="dk-paper"/><path d="${Array.from({ length: n[0] + 1 }, (_, i) => `M${f1(px + i * s)} ${f1(py)}v${f1(box[3])}`).join('')}${Array.from({ length: n[1] + 1 }, (_, i) => `M${f1(px)} ${f1(py + i * s)}h${f1(box[2])}`).join('')}" class="dk-lines"/>`;
      const size = clamp(s * .62, 17, 34), tag = (p, words, side) => { const [x, y] = at(p); return text(x + side * s * .62, y + (side < 0 ? -s * .42 : s * .5 + size * .55), words, 'dk-tag" style="font-size:' + f1(size) + 'px'); };
      let over = '', view, taken = [];
      if (cellsWide) {
        const shape = D.shape(c.a), [ax, ay] = at(D.corner(c.a)), [bx, by] = at(D.corner(c.b)), name = (x, y, words, kind) => `<g class="dk-name ${kind}"><rect x="${f1(x - 13)}" y="${f1(y - 13)}" width="26" height="26" rx="13"/>${text(x, y + 6, words)}</g>`;
        // the name stands in a block of its own figure, never between the two
        const spot = cells => { const w = windowOf(cells); return cells.find(p => p !== w); }, pa = spot(shape);
        still += blocks(shape, s, ax, ay, 'home') + blocks(D.shape(c.b), s, bx, by, 'goal');
        over = name(ax + (pa[0] + .5) * s, ay + (pa[1] + .5) * s, RR.pageLang() === 'ko' ? '가' : 'A', 'a') + (f && f.hit ? '' : name(bx + (pa[0] + .5) * s, by + (pa[1] + .5) * s, RR.pageLang() === 'ko' ? '나' : 'B', 'b'));
        view = hullOf(shape, s);
        view.over = name((pa[0] + .5) * s, (pa[1] + .5) * s, RR.pageLang() === 'ko' ? '가' : 'A', 'a'); // the ship carries its name
        view.offset = [shape[0][0] * s, shape[0][1] * s]; // the corner that leaves the line
      } else {
        const dot = (p, cls) => { const [x, y] = at(p); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(clamp(s * .2, 5, 10))}" class="dk-dot ${cls}"/>`; };
        still += (c.b ? dot(c.b, 'b') + tag(c.b, '㉡', 1) : '') + dot(c.a, 'a') + tag(c.a, '㉠', -1);
        const word = (p, side) => { const [x, y] = at(p), m = x + side * s * .62, low = y + (side < 0 ? -s * .42 : s * .5 + size * .55); return [m - size * .5, low - size * .9, m + size * .5, low + size * .15]; };
        taken = [word(c.a, -1)].concat(c.b ? [word(c.b, 1)] : []);
        view = pod(clamp(s * 1.14, 26, 72));
        view.offset = [0, 0];
      }
      return { s, at, still, over, view, taken, idle: at(cellsWide ? D.corner(c.a) : backwards ? mark : c.a), box };
    }
    // open space: no grid, a start mark in the middle and nothing that tells a direction
    function space() {
      const low = H - deck.offsetHeight, s = clamp(Math.min((low - top) * .2, W * .1), 16, 58), view = c.kind === 'corner' ? barge(s * 3.6, s * 2) : figure ? hullOf(SHIP, s) : pod(clamp(Math.min((low - top) * .42, W * .22), 40, 120));
      view.offset = [0, 0];
      const mid = [W / 2, top + (low - top) * .5], idle = view.h ? [mid[0] - view.w / 2, mid[1] - view.h / 2] : mid;
      return { s, view, idle, low, still: `<ellipse cx="${f1(mid[0])}" cy="${f1(mid[1] + (view.h || view.w) * .5 + 12)}" rx="${f1(view.w * .62)}" ry="7" class="dk-start"/>`, over: '' };
    }
    /* A flight as pieces: { a, b: px, n: steps, words, kind: 'glide' | 'before' | 'go' | 'net', cls }. The ship's place is a point; view.offset moves the line onto one corner of a figure */
    function route(f) {
      if (f.view === 'grid') return onChart(f);
      if (f.view === 'pads') return onPads(f);
      const base = space(), room = [14, top + 12, W - 28, base.low - top - 22];
      return f.view === 'lanes' ? onLanes(f, base, room) : f.view === 'plane' ? onPlane(f, base, room) : f.view === 'corner' ? onCorner(f, base, room) : onSample(f, base, room);
    }
    function legsOf(at, start, legs, kind) { let p = start; return legs.map(v => { const a = at(p), b = at(p = D.add(p, v)); return { a, b, n: D.far(v), words: unitWords(D.far(v)), kind }; }); }
    function onChart(f) {
      const base = chart(f), before = f.before ? legsOf(base.at, f.before.at, f.before.legs, 'before') : [], pieces = before.concat(legsOf(base.at, f.start, f.legs, 'go'));
      return { ...base, pieces, start: before.length ? before[0].a : base.at(f.start), end: base.at(f.to), keep: points(base, f) };
    }
    // the owner's four points: only at the very end
    function points(base, f) {
      if (!f.hit || !c.pts) return '';
      const r = clamp(base.s * .4, 11, 20);
      return c.pts.map((p, i) => { const [x, y] = base.at(p); return `<g class="dk-pt${D.same(p, D.answer(c)) ? ' right' : ''}"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"/>${text(x, y + r * .42, String(i + 1), '" style="font-size:' + f1(r * 1.25) + 'px')}</g>`; }).join('');
    }
    function onLanes(f, base, [x, y, w, ht]) {
      if (!f.way) { y += 12; ht -= c.kind === 'round' ? 28 : 12; } // room for the word at the start line, and for the count of the rounds
      f = { ...f, lanes: f.lanes.map(l => ({ ...l, v: l.v / l.hops })) }; // one hop each
      const side = f.way, long = side ? ht : w, short = side ? w : ht, ends = f.lanes.flatMap(l => [l.from, l.from + l.v * l.hops, 0]), low = Math.min(...ends), high = Math.max(...ends), rows = f.lanes.length;
      const view = figure ? hullOf(SHIP, clamp(Math.min(short / rows * .3, long * .07), 9, 34)) : pod(clamp(Math.min(short / rows * .62, long * .2), 26, 64)), half = Math.max(view.w, view.h || view.w) / 2;
      const k = (long - half * 2 - 16) / (high - low), row = short / rows, at = (u, n) => { const p = (side ? y : x) + half + 8 + (u - low) * k, across = (side ? x : y) + row * (n + .7); return side ? [across, p] : [p, across]; };
      view.offset = [0, 0];
      const pieces = [], mid = figure ? p => [p[0] - view.w / 2, p[1] - view.h / 2] : p => p;
      f.lanes.forEach((l, n) => {
        const moving = l.kind === 'fly' || l.kind === 'own';
        for (let i = 0; i < l.hops; i++) pieces.push({ a: at(l.from + l.v * i, n), b: at(l.from + l.v * (i + 1), n), n: moving ? Math.abs(l.v) : 1, words: unitWords(Math.abs(l.v)), hop: l.hops > 1 ? i + 1 : 0, kind: moving ? 'go' : l.kind === 'net' ? 'net' : 'still', cls: l.kind });
      });
      if (f.lanes.some(l => l.kind === 'net' && l.hops > 1)) pieces.filter(p => p.kind === 'net').forEach(p => { p.words = ''; });
      const zero = [at(0, -.62), at(0, rows - .72)], net = f.lanes[rows - 1], sum = net.hops > 1 ? at(net.from + net.v * net.hops / 2, rows - 1) : null, tag = side ? [zero[0][0] + 6, zero[0][1] - 8] : zero[0];
      const sumWide = Math.min(43, 32 + W * .01) * 2.9, tagAt = [clamp(tag[0], 34, W - 34), Math.max(top + 14, tag[1])], first = pieces.find(p => p.kind === 'go'), endAt = pieces[pieces.length - 1].b;
      return { ...base, view, mid, pieces, start: first.a, end: endAt, still: line(zero[0], zero[1], 'dk-zero') + text(tagAt[0], tagAt[1], t('dockMark'), 'dk-small'), keep: sum ? text(sum[0] - (side ? 14 : 0), sum[1] - (side ? -8 : 14), unitWords(Math.abs(net.v * net.hops)), 'dk-sum' + (side ? ' left' : '')) : '', side, taken: [[tagAt[0] - 24, tagAt[1] - 18, tagAt[0] + 24, tagAt[1] + 4]].concat(sum ? [side ? [sum[0] - 14 - sumWide, sum[1] - 26, sum[0] - 14, sum[1] + 10] : [sum[0] - sumWide / 2, sum[1] - 44, sum[0] + sumWide / 2, sum[1] - 8]] : []) };
    }
    function onPlane(f, base, [x, y, w, ht]) {
      const list = f.net ? [f.net] : [], stops = [[0, 0]];
      f.legs.forEach(v => stops.push(D.add(stops[stops.length - 1], v)));
      const lo = [0, 1].map(i => Math.min(...stops.map(p => p[i]), ...list.map(p => p[i]))), hi = [0, 1].map(i => Math.max(...stops.map(p => p[i]), ...list.map(p => p[i]))), signs = f.asked ? 34 : 0;
      const view = figure ? hullOf(SHIP, 14) : pod(clamp(Math.min(ht, w) * .17, 28, 56)), rim = view.w / 2 + 16, k = Math.min((w - rim * 2) / (hi[0] - lo[0] || 1), (ht - signs - rim * 2) / (hi[1] - lo[1] || 1), 52), ox = x + (w - (hi[0] - lo[0]) * k) / 2 - lo[0] * k, oy = y + signs + (ht - signs - (hi[1] - lo[1]) * k) / 2 - lo[1] * k, at = p => [ox + p[0] * k, oy + p[1] * k];
      view.offset = [0, 0];
      // a leg that runs back over an earlier one is drawn beside it
      const pieces = f.legs.map((v, i) => { const flat = v[0] ? 0 : 1, twin = f.legs.slice(0, i).filter((u, n) => !!u[flat] === true && Math.abs(stops[n][1 - flat] - stops[i][1 - flat]) * k < 12 && Math.max(Math.min(stops[n][flat], stops[n + 1][flat]), Math.min(stops[i][flat], stops[i + 1][flat])) < Math.min(Math.max(stops[n][flat], stops[n + 1][flat]), Math.max(stops[i][flat], stops[i + 1][flat]))).length * 18, off = flat ? [twin, 0] : [0, twin]; return { a: D.add(at(stops[i]), off), b: D.add(at(stops[i + 1]), off), n: D.far(v), words: f.k > 1 && i > 1 ? '' : unitWords(D.far(v)), kind: 'go', under: twin > 0, cls: f.own ? 'own' : 'fly' }; });
      if (f.net) {
        const parts = [[f.net[0], 0], [0, f.net[1]]].filter(p => p[0] || p[1]);
        if (parts.length > 1 && f.legs[0][0]) parts.reverse(); // the other way round the corner than the flight, so that both are seen
        const shift = parts.length > 1 ? [0, 0] : parts[0][0] ? [0, -20] : [-20, 0];
        let p = [0, 0];
        parts.forEach(v => { const a = at(p), b = at(p = D.add(p, v)); pieces.push({ a: D.add(a, shift), b: D.add(b, shift), n: 1, words: unitWords(D.far(v)), kind: 'net', cls: 'net', under: !!v[0] && f.net[1] > 0 }); });
      }
      const arrows = f.asked ? f.asked.map((v, i) => { const at0 = x + w / 2 + (i - (f.asked.length - 1) / 2) * 62; const [name, n] = D.parts(v)[0]; return `<g class="dk-sign"><rect x="${f1(at0 - 28)}" y="${f1(y - 2)}" width="56" height="28" rx="14"/>${text(at0, y + 18, `${n} ${{ left: '←', right: '→', up: '↑', down: '↓' }[name]}`)}</g>`; }).join('') + (c.k ? text(x + w / 2 + (f.asked.length / 2) * 62 + 14, y + 18, '×' + c.k, 'dk-small') : '') : '';
      const s = at([0, 0]);
      return { ...base, view, mid: figure ? p => [p[0] - view.w / 2, p[1] - view.h / 2] : p => p, pieces, start: pieces[0].a, end: at(stops[stops.length - 1]), still: `<circle cx="${f1(s[0])}" cy="${f1(s[1])}" r="9" class="dk-origin"/>` + arrows, keep: '' };
    }
    function onCorner(f, base, [x, y, w, ht]) {
      const n = f.w * 2 + f.gap, k = Math.min((w - 16) / n, 46), hi = clamp(ht - 104, 26, 96), px = x + (w - n * k) / 2, right = f.by[0] > 0, old = px + (right ? 0 : (f.w + f.gap) * k), fresh = px + (right ? (f.w + f.gap) * k : 0), py = y + 22 + Math.max(0, ht - 100 - hi) / 2;
      const view = barge(f.w * k, hi);
      const rect = (at0, name) => `<rect x="${f1(at0)}" y="${f1(py)}" width="${f1(f.w * k)}" height="${f1(hi)}" rx="3" class="dk-ghost"/>${line([at0, py], [at0, py + hi], 'dk-thick')}${text(at0 + f.w * k / 2, py - 10, name, 'dk-small')}`;
      const low = py + hi + 14, span = (a, b, n0) => line([a, low], [b, low], 'dk-span') + line([a, low - 5], [a, low + 5], 'dk-span') + line([b, low - 5], [b, low + 5], 'dk-span') + text((a + b) / 2, low + 20, `${n0} cm`, 'dk-small');
      const g0 = Math.min(old, fresh) + f.w * k, still = rect(old, t('dockOld')) + rect(fresh, t('dockNew')) + span(old, old + f.w * k, f.w) + span(g0, g0 + f.gap * k, f.gap);
      const pieces = f.hit ? [{ a: [old, py], b: [fresh, py], n: f.w + f.gap, words: '', kind: 'go', cls: 'none' }] : [], arc = low + 32;
      const keep = f.hit ? line([old, py + hi], [old, arc], 'dk-drop') + line([fresh, py + hi], [fresh, arc], 'dk-drop') + line([old, arc], [fresh, arc], 'dk-line net') + head([old, arc], [fresh, arc], 'dk-line net') + text((old + fresh) / 2, arc + (W > 520 ? 34 : 26), `${f.n} cm`, 'dk-sum') : '';
      return { ...base, view, pieces, start: [old, py], end: f.hit ? [fresh, py] : [old, py], still, keep, noHome: true, busy: f.hit ? [[(old + fresh) / 2, arc + 12], [(old + fresh) / 2, arc], [g0 + f.gap * k / 2, low + 14], [old + f.w * k / 2, py - 14], [fresh + f.w * k / 2, py - 14]] : [] };
    }
    function onSample(f, base, [x, y, w, ht]) {
      const n = D.far(f.legs[0]), view = hullOf(SHIP, clamp(Math.min(ht * .2, w / (n + 5)), 14, 44)), s = view.s, px = x + (w - (n + 3) * s) / 2, py = y + (ht - view.h) / 2 + 10;
      view.offset = [0, 0];
      const pieces = legsOf(p => [px + p[0] * s, py + p[1] * s], [0, 0], f.legs, 'go').map((p, i) => ({ ...p, cls: 'none', lift: i }));
      const from = [px, py - 16], to = [px + n * s, py - 16];
      return { ...base, view, pieces, start: pieces[0].a, end: pieces[pieces.length - 1].b, still: `<g transform="translate(${f1(px)} ${f1(py)})">${blocks(SHIP, s, 0, 0, 'home')}</g>${text(px + view.w / 2, py + view.h + 22, t('dockOld'), 'dk-small')}`, keep: f.legs.length > 1 ? line(from, to, 'dk-line fly') + head(from, to, 'dk-line fly') + head(to, from, 'dk-line fly') : line(from, to, 'dk-line fly') + head(from, to, 'dk-line fly') + text(px + n * s + view.w / 2, py + view.h + 22, t('dockNew'), 'dk-small') };
    }
    const fieldBox = e => { const r = e.querySelector('.dk-field').getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.left - s.left - stage.clientLeft, r.top - s.top - stage.clientTop, r.width / (D.FIELD + 4 / 24)]; }; // 24: the size of a block in the drawing, with 2 around the field
    function onPads(f) {
      const base = padBase(), [x, y, s] = fieldBox(o.pads.querySelector(`[data-ring="${f.to}"]`)), goal = c.pads[f.to], at = D.corner(goal), n = D.far(f.by), step = Math.min(s * .55, 13), dir = [Math.sign(f.by[0]), Math.sign(f.by[1])], far = [base.idle[0] + dir[0] * step * n, base.idle[1] + dir[1] * step * n], rim = s * 2 / 24, end = [x + rim + at[0] * s, y + rim + at[1] * s];
      return { ...base, pieces: [{ a: base.idle, b: far, n, words: '', kind: 'go', cls: 'none' }, { a: far, b: end, n: 0, words: '', kind: 'glide', cls: 'none' }], start: base.idle, end, keep: '' };
    }
    function padBase() {
      const [x, y, s] = fieldBox(o.pads.querySelector('.dk-home')), at = D.corner(c.a), rim = s * 2 / 24, view = hullOf(D.shape(c.a), s);
      view.offset = [0, 0];
      return { s, view, idle: [x + rim + at[0] * s, y + rim + at[1] * s], still: blocks(D.shape(c.a), s, x + rim + at[0] * s, y + rim + at[1] * s, 'home'), over: '' };
    }

    /* ---------- drawing ---------- */
    let times = [];
    function schedule() { // when each piece begins and ends
      let ms = 0;
      times = [];
      if (!flight) { END = 0; return; }
      const go = plan.pieces.filter(p => p.kind === 'go'), steps = go.reduce((n, p) => n + p.n, 0), net = plan.pieces.filter(p => p.kind === 'net').length, all = clamp(steps * STEP, ...FLY);
      if (D.far(D.sub(centre(plan.start), stood || base0)) > 2) ms = START;
      plan.pieces.forEach(p => { const len = { go: steps ? all * p.n / steps : 0, before: 260, glide: 420, net: NET / net, still: 0 }[p.kind]; times.push([ms, ms + len]); ms += len; });
      plan.flown = ms;
      END = ms + (flight.hit ? DOCK : plan.noHome ? 160 : 260 + HOME);
    }
    let base0 = null, stood = null; // where the ship stands when nothing is flown; where it stood last
    const centre = p => (plan.mid ? plan.mid(p) : p);
    function layout() {
      W = stage.clientWidth;
      H = stage.clientHeight;
      if (!W || !H) return;
      stage.classList.toggle('flown', !!flight);
      top = boss ? boss.offsetTop + boss.offsetHeight + 2 : 0;
      [map, trail].forEach(e => e.setAttribute('viewBox', `0 0 ${W} ${H}`));
      const rest = onGrid ? chart(flight) : way === 'D' ? padBase() : space();
      base0 = rest.idle;
      plan = flight ? route(flight) : { ...rest, pieces: [], start: rest.idle, end: rest.idle, keep: '' };
      // in open space the ship waits at the start line of its last flight, so that it hides nothing
      if (flight && !flight.hit && !onGrid) base0 = centre(plan.start);
      schedule();
      map.innerHTML = plan.still + '<g class="dk-stop"></g>';
      const { view } = plan;
      hull.setAttribute('viewBox', `0 0 ${f1(view.w)} ${f1(view.h || view.w)}`);
      hull.innerHTML = view.svg + view.over;
      ship.style.width = f1(view.w) + 'px';
      ship.style.height = f1(view.h || view.w) + 'px';
      const [sx, sy, sw] = view.seat, half = view.box[0] < 0 ? view.w / 2 : 0;
      rider.style.cssText = `width:${f1(sw * .86)}px;left:${f1(sx + half - sw * .43)}px;top:${f1(sy + half - sw * .5)}px`;
      fx.size();
      drawn = '';
      pose(now);
    }
    const put = (e, x, y, more = '') => { e.style.transform = `translate(${f1(x)}px,${f1(y)}px)${more}`; };
    // beside the ship, where it hides the fewest points
    function spotFor(size) {
      const { view, end } = plan, p = centre(end), [bx, by, bw, bh] = view.box, ht = size * 1.12, mid = [p[0] + bx + bw / 2, p[1] + by + bh / 2], busy = [...(plan.busy || []), ...plan.pieces.flatMap(z => [z.a, z.b, ...[[0, 0], [-16, 0], [16, 0], [0, -16]].map(v => D.add(between(z.a, z.b, .5), v))])];
      if (plan.at) { if (c.pts) busy.push(...c.pts.map(plan.at)); [c.a, c.b].forEach(z => z && (Array.isArray(z[0]) ? z : [z]).forEach(v => busy.push(plan.at(v)))); }
      const from = [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]].map(([u, v], i) => { const x = mid[0] + u * (bw / 2 + size * .48) - size / 2, y = mid[1] + v * (bh / 2 + ht * .47) - ht / 2, off = Math.max(0, 2 - x) + Math.max(0, top - y) + Math.max(0, x + size + 2 - W) + Math.max(0, y + ht + 2 - H), hid = busy.filter(b => b[0] > x - 4 && b[0] < x + size + 4 && b[1] > y - 4 && b[1] < y + ht + 4).length; return { x: clamp(x, 2, W - size - 2), y: clamp(y, top, H - ht - 2), cost: off * .2 + hid * 3 + i * .1 }; });
      return from.sort((a, b) => a.cost - b.cost)[0];
    }
    // the alien's size and place outside; the same for the whole show
    const outSpot = () => { const size = way === 'D' ? plan.view.s * 2.6 : clamp(Math.min(W * .24, (H - top) * .3), 48, onGrid ? Math.max(64, plan.view.s * 1.9) : 150); return plan.spot || (plan.spot = { ...spotFor(size), size }); };
    /* The numbers beside the lines: each at the first of its places that is free and inside the scene.
       taken: boxes [left, top, right, bottom] of the words that are there already */
    function numbered(list, taken) {
      const big = Math.min(root.dataset.layout !== 'narrow' && root.dataset.short === 'no' ? 34 : 24, parseFloat(getComputedStyle(root).fontSize) * (root.dataset.layout !== 'narrow' && root.dataset.short === 'no' ? 1.6 : 1.15));
      return list.map(p => {
        const size = big * (p.cls === 'net' && !onGrid ? 1.26 : 1), wide = size * .3 + [...p.words].reduce((n, ch) => n + (ch === ' ' ? .28 : ch === 'm' ? .95 : .66), 0) * size, across = Math.abs(p.b[0] - p.a[0]) > Math.abs(p.b[1] - p.a[1]), places = [];
        for (const more of [0, size * .8, size * 1.6]) for (const q of [.5, .3, .7, .1, .9]) { const m = between(p.a, p.b, q), first = p.under ? 1 : -1; places.push(...[first, -first].map(d => (across ? [m[0] - wide / 2, d < 0 ? m[1] - 8 - size - more : m[1] + 8 + more] : [d < 0 ? m[0] + 9 + more : m[0] - 9 - wide - more, m[1] - size / 2]))); }
        // the last places: past the ends of a short line
        if (across) places.push([Math.max(p.a[0], p.b[0]) + 14, p.a[1] - size / 2], [Math.min(p.a[0], p.b[0]) - 14 - wide, p.a[1] - size / 2]);
        else places.push([p.a[0] - wide / 2, Math.max(p.a[1], p.b[1]) + 14], [p.a[0] - wide / 2, Math.min(p.a[1], p.b[1]) - 14 - size]);
        const cost = ([x, y]) => (x < 3 || x + wide > W - 3 || y < top + 1 || y + size > H - 2 ? 50 : 0) + taken.filter(z => x + 3 < z[2] && z[0] + 3 < x + wide && y + 2 < z[3] && z[1] + 2 < y + size).length * 10, best = places.map((v, i) => [cost(v) + i * .1, v]).sort((a, b) => a[0] - b[0])[0][1];
        taken.push([best[0], best[1], best[0] + wide, best[1] + size]);
        return `<text x="${f1(best[0] + wide / 2)}" y="${f1(best[1] + size * .84)}" class="dk-num ${p.cls}">${p.words}</text>`;
      }).join('');
    }
    /* One moment of the show: ms since it began */
    function pose(ms) {
      if (!plan) return;
      const { pieces, view } = plan, done = ms === Infinity, flown = flight ? plan.flown : 0;
      let at = flight ? plan.start : plan.idle, part = -1, k = 1, n = 0;
      if (flight && !done && times.length && ms < times[0][0]) { const from = stood || base0, to = centre(plan.start); at = null; put(ship, ...D.add(between(from, to, RR.ease.inOut(ms / times[0][0])), view.box)); }
      const look = pieces.map((p, i) => {
        const [a, b] = times[i], q0 = done || p.kind === 'still' ? 1 : b > a ? clamp((ms - a) / (b - a), 0, 1) : ms >= a ? 1 : 0;
        if (q0 > 0 && p.kind !== 'still' && at) { part = i; k = q0; }
        return q0;
      });
      const steps = pieces.map((p, i) => { // each step with a little halt, so that it can be counted
        if (p.kind !== 'go' || !p.n || look[i] >= 1) return look[i];
        const z = look[i] * p.n, whole = Math.floor(z), rest = z - whole;
        return (whole + (p.n > 14 ? rest : RR.ease.inOut(rest))) / p.n;
      });
      // no number where the ship and its alien are at the end of the show, and none on another line
      const covered = pieces.filter(p => p.kind !== 'glide' && p.cls !== 'none').map(p => [p.a, p.b].map(z => D.add(z, view.offset))).map(([a, b]) => [Math.min(a[0], b[0]) - 4, Math.min(a[1], b[1]) - 4, Math.max(a[0], b[0]) + 4, Math.max(a[1], b[1]) + 4]);
      if (flight && (flight.hit || plan.noHome)) { const p = centre(plan.end), x = p[0] + view.box[0], y = p[1] + view.box[1]; covered.push([x, y, x + view.box[2], y + view.box[3]]); }
      if (flight && flight.hit) { const o = outSpot(); covered.push([o.x, o.y, o.x + o.size, o.y + o.size * 1.12]); }
      if (at && part >= 0) { const p = pieces[part]; at = p.kind === 'net' && !p.hop ? plan.end : between(p.a, p.b, p.kind === 'glide' ? RR.ease.inOut(k) : steps[part]); if (p.kind === 'go') n = Math.floor(look[part] * p.n + .001); }
      if (flight && (done || ms >= flown)) at = plan.end;
      // after a miss the ship goes back to its start; the line of its flight stays
      const back = !flight || flight.hit || plan.noHome ? 0 : done ? 1 : clamp((ms - (END - HOME)) / HOME, 0, 1);
      const docked = !flight || !flight.hit ? 0 : done ? 1 : clamp((ms - flown) / DOCK, 0, 1), shaky = flight && !flight.hit && !done && ms > flown && !back ? Math.sin((ms - flown) / 26) * 3 : 0;
      if (at) {
        const p = centre(at), q = back ? between(p, base0, RR.ease.inOut(back)) : p, hop = part >= 0 && !done && ms < flown && pieces[part].kind === 'go' && pieces[part].n <= 14 ? Math.abs(Math.sin((look[part] * pieces[part].n % 1) * Math.PI)) * Math.min(6, view.s * .14) : 0;
        put(ship, q[0] + view.box[0] + shaky, q[1] + view.box[1] - hop, docked && !done ? ` scale(${f1((1 + Math.sin(docked * Math.PI) * .1) * 100) / 100})` : '');
        count.hidden = !(n > 0 && ms < flown && !done);
        if (!count.hidden) { count.textContent = n; const above = q[1] + view.box[1] - 32; put(count, clamp(q[0] + view.box[0] + view.box[2] / 2 - 18, 2, W - 38), above < top ? q[1] + view.box[1] + view.box[3] + 4 : above); }
        const mid = [q[0] + view.box[0] + view.box[2] / 2, q[1] + view.box[1] + view.box[3] / 2], r = Math.max(view.box[2], view.box[3]) * (.6 + docked * 1.1);
        glow.hidden = !docked || done;
        if (!glow.hidden) { glow.style.width = glow.style.height = f1(r * 2) + 'px'; glow.style.opacity = f1((1 - docked) * 90) / 100; put(glow, mid[0] - r, mid[1] - r); }
        // the alien hops out, grows and waves
        const wonder = huh && !flight;
        out.hidden = !docked && !wonder;
        rider.hidden = !!docked || wonder;
        out.firstChild.classList.toggle('is-happy', !wonder);
        out.firstChild.classList.toggle('is-waving', !wonder);
        wondering(out, wonder);
        if (wonder) { const p = outSpot(); out.style.width = f1(p.size) + 'px'; put(out, p.x, p.y); }
        if (docked) {
          const { size: big, ...goal } = outSpot(), e = RR.ease.out(Math.min(1, docked * 1.3)), w = mix(big * .4, big, e), x = mix(mid[0] - w / 2, goal.x, e), y = mix(mid[1] - w / 2, goal.y, e) - Math.sin(Math.min(1, docked * 1.3) * Math.PI) * big * .35;
          out.style.width = f1(w) + 'px';
          put(out, x, y);
        }
      }
      if (target) {
        target.hidden = done && !!flight && flight.hit;
        const p = plan.at(mark), w = Math.max(30, plan.s * 1.25);
        target.style.width = target.style.height = f1(w) + 'px';
        put(target, p[0] - w / 2, p[1] - w / 2);
        target.classList.toggle('set', !D.same(mark, c.a));
      }
      const showEnd = flight && (done || ms >= flown), id = [steps.map(z => Math.round(z * 400)), showEnd].join();
      if (id === drawn) return;
      drawn = id;
      const [dx, dy] = view.offset, off = p => [p[0] + dx, p[1] + dy];
      let marks = '', hops = '';
      const nums = [];
      pieces.forEach((p, i) => {
        const z = steps[i], cls = `dk-line ${p.cls || (p.kind === 'before' ? 'before' : flight.hit ? 'fly' : 'own')}`;
        if (!z || p.kind === 'glide' || p.cls === 'none') return;
        const a = off(p.a), b = off(between(p.a, p.b, z)), whole = Math.min(p.n, Math.floor(z * p.n + .001)), px = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]) / (p.n || 1);
        marks += (onGrid ? line(a, b, 'dk-case') : '') + line(a, b, cls);
        if (p.kind === 'go' && px >= 9) for (let j = 1; j < (z >= 1 ? p.n : whole + 1); j++) { const d = off(between(p.a, p.b, j / p.n)); marks += `<circle cx="${f1(d[0])}" cy="${f1(d[1])}" r="${px > 18 ? 4 : 2.8}" class="dk-step ${flight.hit ? 'fly' : 'own'}"/>`; }
        if (z >= 1) { marks += head(a, b, cls, 11); if (p.words) nums.push({ ...p, a, b, cls: p.cls || (p.kind === 'before' ? 'before' : flight.hit ? 'fly' : 'own') }); if (p.hop) { // in the middle of its hop; that of the last one makes room for the ship (QA-70)
            const far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = between(a, b, i === pieces.length - 1 ? clamp(1 - (Math.max(view.w, view.h || view.w) / 2 + 9) / far, .12, .5) : .5);
            hops += text(m[0] + (plan.side ? 14 : 0), m[1] + (plan.side ? 5 : 20), String(p.hop), 'dk-hop');
          } }
      });
      if (showEnd && c.size && flight) { const z = off(plan.end), a = off(plan.start); marks += `<circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="5.5" class="dk-corner"/><circle cx="${f1(z[0])}" cy="${f1(z[1])}" r="5.5" class="dk-corner"/>`; }
      // where her ship stopped
      let ghost = '';
      if (showEnd && !flight.hit && pieces.length && !plan.noHome) { const p = centre(plan.end); ghost = c.size ? blocks(D.shape(c.a), plan.s, p[0], p[1], 'ghost') : `<circle cx="${f1(plan.end[0])}" cy="${f1(plan.end[1])}" r="${f1((view.h || view.w) / 2)}" class="dk-ghost"/>`; }
      map.lastChild.innerHTML = ghost;
      trail.innerHTML = marks + plan.over + hops + numbered(nums, (plan.taken || []).concat(covered)) + (showEnd ? plan.keep : '');
      stage.dataset.end = showEnd ? (flight.hit ? 'hit' : 'own') : '';
      ship.classList.toggle('landed', !!showEnd && flight.hit && (!!c.pts));
    }

    /* ---------- flying ---------- */
    async function fly(f) {
      flight = f;
      huh = false;
      if (plan) plan.spot = null;
      now = 0;
      if (RR.reduced()) { rest(true); return; }
      layout();
      let ms = 0, heard = -1, bumped = false;
      RR.sound.play('flight', .7);
      await new Promise(done => {
        stop = done;
        clock.every(dt => {
          if (!stop) return false;
          ms = clamp(ms + dt, 0, END); // the first step of the clock can be a little below nothing
          now = ms;
          pose(ms);
          const beat = times.reduce((n, [a, b], i) => n + (plan.pieces[i].kind === 'go' ? Math.floor(clamp((ms - a) / (b - a || 1), 0, 1) * plan.pieces[i].n + .001) : 0), 0);
          if (beat > heard && beat > 0) { heard = beat; RR.sound.play('step'); }
          if (!bumped && ms >= plan.flown) { bumped = true; if (f.hit) { RR.sound.play('land', 2); burst(); } else RR.sound.play('miss'); }
          if (ms >= END) { done(); return false; }
          return undefined;
        });
      });
      rest();
    }
    function burst() { const p = centre(plan.end), [x, y, w, ht] = plan.view.box; fx.add('star', p[0] + x + w / 2, p[1] + y + ht / 2, 12, { spread: 170, up: 50, g: 200, size: 10, life: 700 }); fx.add('spark', p[0] + x + w / 2, p[1] + y + ht / 2, 8, { spread: 120, size: 8, life: 600, c: '#BFE9FF' }); }
    function rest(fresh) { stop = null; now = Infinity; if (fresh) layout(); else pose(Infinity); stood = base0; }
    // nothing of hers to fly: the alien gets out and wonders
    async function nope() {
      RR.sound.play('miss');
      huh = !flight;
      pose(now);
      if (huh) await tilt(clock, out);
    }
    if (o.onPoint) stage.addEventListener('click', e => {
      if (!plan || !plan.at || stop) return;
      const r = stage.getBoundingClientRect(), [x0, y0] = plan.at([0, 0]);
      o.onPoint([Math.round((e.clientX - r.left - stage.clientLeft - x0) / plan.s), Math.round((e.clientY - r.top - stage.clientTop - y0) / plan.s)]);
    });
    const watcher = new ResizeObserver(layout);
    watcher.observe(stage);
    if (o.done) flight = D.flight(q); else if (o.miss) flight = o.miss;
    layout();
    return {
      fly, nope, layout, face, locks: showLocks,
      still(f) { flight = f; now = Infinity; layout(); },
      mark(p) { mark = p; if (backwards) layout(); else pose(now); },
      skip() { if (stop) stop(); }, get showing() { return !!stop; }, get length() { return END; }, get where() { return plan && plan.at ? { s: plan.s, at: plan.at } : null; },
      destroy() { stop = null; watcher.disconnect(); clock.destroy(); }
    };
  };
})(window);
