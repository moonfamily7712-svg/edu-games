/* Star Dock, flips and turns (Unit 4, Lessons 3 and 4): the picture before the answer, the show, and what stays after it. All drawn from numbers; dock-rules.js decides what is played.
   A flip is a page turned over the named side: narrower, a line, wider as the mirror picture. A turn follows a clock arrow, 90° at a time. The alien sits in a window
   that stays upright, so that it never tells which way is up. First the move, a stop, then a plain slide onto the pad: shapes are compared, not places.
   The show is one function of time (pose), so it can be ended at any moment and always ends in the same picture. Three seconds or less. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, D = RR.dock, root = document.documentElement, U = 24; // U: units of a drawing for one block
  const { svg, blocks, windowOf } = RR.dockArt;
  const MOST = 2900, ONE = 850, IN = 220, OUT = 400, DOCK = 520, STAY = 280, BACK = 260; // ms: everything, one single move at most, onto the big sheet, onto the pad, the alien hops out, her own ship stands, and is back
  const f1 = n => Math.round(n * 10) / 10, f3 = n => Math.round(n * 1000) / 1000, clamp = (n, a, b) => Math.max(a, Math.min(b, n)), mix = (a, b, k) => a + (b - a) * k, between = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  const SHIP = [[0, 0], [0, 1], [1, 1], [2, 1]], SIDE = { h: 'right', v: 'up' }, TO = { right: 0, down: 90, left: 180, up: -90 };

  /* ---------- matrices [a, b, c, d, e, f] as in SVG ---------- */
  const ID = [1, 0, 0, 1, 0, 0], mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const move = (x, y) => [1, 0, 0, 1, x, y], size = k => [k, 0, 0, k, 0, 0], on = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const spin = (deg, [x, y]) => { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]; };
  const fold = (across, at, k) => (across ? [k, 0, 0, 1, at - k * at, 0] : [1, 0, 0, k, 0, at - k * at]); // k: 1 flat, 0 a line, -1 the mirror picture
  const boxOf = (m, [x, y, u, v]) => { const p = [[x, y], [u, y], [x, v], [u, v]].map(z => on(m, z)), z = i => p.map(q => q[i]); return [Math.min(...z(0)), Math.min(...z(1)), Math.max(...z(0)), Math.max(...z(1))]; };
  const union = list => [0, 1, 2, 3].map(i => Math[i < 2 ? 'min' : 'max'](...list.map(b => b[i]))), middle = b => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];

  /* ---------- small drawings ---------- */
  const polar = ([x, y], r, deg) => [x + Math.cos(deg * Math.PI / 180) * r, y + Math.sin(deg * Math.PI / 180) * r];
  // an arc from one angle to another, with an arrow head at its end
  function arc(mid, r, from, to, cls, head = 9) {
    const n = Math.max(2, Math.ceil(Math.abs(to - from) / 6)), way = Math.sign(to - from) || 1, tip = polar(mid, r, to), short = Math.min(Math.abs(to - from), head / r * 57.3), back = to - way * short;
    const p = Array.from({ length: n + 1 }, (_, i) => polar(mid, r, mix(from, to, i / n))), [a, b] = [polar(mid, r + head * .75, back), polar(mid, r - head * .75, back)];
    return `<path d="M${p.map(q => q.map(f1).join(' ')).join('L')}" class="${cls}"/>` + (head && Math.abs(to - from) > 3 ? `<path d="M${a.map(f1).join(' ')}L${tip.map(f1).join(' ')}L${b.map(f1).join(' ')}" class="${cls} head"/>` : '');
  }
  const arrowPoints = needle => (needle ? [[0, -.3], [1.35, -.3], [1.35, -.72], [2.3, 0], [1.35, .72], [1.35, .3], [0, .3]].map(p => p.map(v => v * (needle === 'short' ? .87 : 1))) : [[-1.75, -.45], [.45, -.45], [.45, -1.05], [1.75, 0], [.45, 1.05], [.45, .45], [-1.75, .45]]);
  const angleOf = ([x, y]) => Math.atan2(y, x) * 180 / Math.PI;
  const poly = (list, k = U) => list.map(p => p.map(v => f1(v * k)).join(',')).join(' ');
  // the sign of a move: a sheet with its fold and an arrow, or a clock arrow. It says no more than the word beside it
  function sign(m) {
    const e = svg('dm-sign');
    e.setAttribute('viewBox', '0 0 32 32');
    if (m.way === 'cw' || m.way === 'ccw') e.innerHTML = m.way === 'cw' ? arc([16, 17], 10, -150, 90, 'dm-sg', 6) : arc([16, 17], 10, -30, -270, 'dm-sg', 6);
    else if (m.way === 'slide') e.innerHTML = '<path d="M4 16H28M20 8L28 16L20 24" class="dm-sg"/>';
    else {
      const across = 'left right h'.includes(m.way), both = m.way === 'h' || m.way === 'v', tips = (both ? (across ? ['left', 'right'] : ['up', 'down']) : [m.way]).map(way => `<g transform="rotate(${TO[way]} 16 16)"><path d="M${both ? 19 : 7} 16H28M22.500 10.500L28 16L22.500 21.500" class="dm-sg"/></g>`).join('');
      e.innerHTML = `<path d="${across ? 'M16 3V29' : 'M3 16H29'}" class="dm-sg fold"/>${tips}`;
    }
    return e;
  }
  function arrowSign(at) {
    const e = svg('dm-sign');
    e.setAttribute('viewBox', '-46 -46 92 92');
    e.innerHTML = `<polygon points="${poly(arrowPoints(false))}" transform="rotate(${f1(angleOf(at))})" class="dm-arrow"/>`;
    return e;
  }
  const STROKE = { A: 'M30 20H52', B: 'M26 24V46', C: 'M56 24V46', D: 'M30 50H52', E: 'M26 54V76', F: 'M56 54V76', G: 'M30 80H52' };
  const digitPath = (d, x, y) => `<path transform="translate(${x} ${y})" d="${[...D.DIGITS[d]].map(s => STROKE[s]).join('')}" class="dm-stroke"/>`;
  const PLATE = [.95, .2, 3.05, 3.8], plate = (d, kind = '') => `<rect x="${f1(PLATE[0] * U)}" y="${f1(PLATE[1] * U)}" width="${f1((PLATE[2] - PLATE[0]) * U)}" height="${f1((PLATE[3] - PLATE[1]) * U)}" rx="7" class="dm-plate ${kind}"/>${digitPath(d, 7, -2)}`;
  // one digit in the space of a field, for a pad
  function digitField(d) {
    const e = svg('dk-field dm-digit');
    e.setAttribute('viewBox', '-2 -2 100 100');
    e.innerHTML = plate(d);
    return e;
  }

  /* ---------- what moves: { svg, box: its corners in blocks, pivot: what it turns around, seat: the window [x, y, radius] or null, ghost: how it looks where it was } ---------- */
  const glass = ([x, y, r]) => `<circle cx="${f1(x * U)}" cy="${f1(y * U)}" r="${f1(r * U)}" class="dk-glass"/><circle cx="${f1(x * U)}" cy="${f1(y * U)}" r="${f1(r * U)}" class="dk-ring"/>`;
  function figure(cells) {
    const [x, y] = D.corner(cells), [u, v] = windowOf(cells), seat = [u + .5, v + .5, .42];
    return { svg: blocks(cells, U) + glass(seat), ghost: blocks(cells, U, 0, 0, 'home'), box: [x, y, Math.max(...cells.map(p => p[0])) + 1, Math.max(...cells.map(p => p[1])) + 1], pivot: [2, 2], seat };
  }
  const digit = d => ({ svg: plate(d), ghost: plate(d, 'ghost'), box: PLATE, pivot: [2, 2], seat: null });
  function card(n) {
    const body = kind => `<rect x="0" y="0" width="162" height="84" rx="8" class="dm-plate ${kind}"/>${[...String(n)].map((d, i) => digitPath(d, 46 * i - 8, -8)).join('')}`;
    return { svg: body(''), ghost: body('ghost'), box: [0, 0, 162 / U, 84 / U], pivot: [81 / U, 42 / U], seat: null };
  }
  function arrow(deg, needle, kind = '') {
    const pts = arrowPoints(needle).map(p => on(spin(deg, [0, 0]), p)), shape = cls => `<polygon points="${poly(pts)}" class="dm-arrow ${cls}"/>`, seat = [0, 0, needle ? .6 : .56], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return { svg: shape(kind) + glass(seat), ghost: shape('ghost'), box: needle ? [-2.3, -2.3, 2.3, 2.3] : [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], pivot: [0, 0], seat, needle, deg };
  }

  /* o: as for RR.dockArt.scene */
  function scene(stage, o) {
    const { q } = o, c = q.dock, way = D.way(c), clock = RR.makeClock(), two = way === 'E', inPads = way === 'D', open = !two && !inPads, before = D.before(c), needle = ['arrowturn', 'clock', 'match'].includes(c.kind), onCard = c.kind === 'cardflip' || c.kind === 'cardturn';
    const still = svg('dk-map dm-still'), room = h('div.dm-room', { hidden: true }), art = svg('dk-map dm-art'), rider = h('div.dk-rider.dm-rider', null, RR.art('alien-' + o.alien)), out = h('div.dk-alien', null, RR.art('alien-' + o.alien)), glow = h('div.dk-glow', { hidden: true }), cap = h('div.dm-cap', { hidden: true });
    const lamps = inPads ? null : h('div.dm-lamps', null, Array.from({ length: 9 }, () => h('i')));
    const strip = o.boss ? RR.dockArt.bossStrip(o) : null;
    if (o.pads) stage.append(o.pads);
    stage.append(h('div.dk-world.dm-world', { 'aria-hidden': 'true' }, lamps, still, room, art, rider, cap, glow, out, strip && strip.el));
    // figures that are left behind go no further than the edge of the sheet
    art.innerHTML = '<clipPath id="dm-sheet"><rect rx="12"></rect></clipPath><g class="dm-paper"></g><g clip-path="url(#dm-sheet)"><g class="dm-ghosts"></g></g><g class="dm-marks"></g><g class="dm-actors"></g><g class="dm-count"></g>';
    const [edge, paper, left0, marks, actors, counts] = art.children, ghosts = left0.firstChild, fx = RR.makeFx(stage, clock);
    let W = 0, H = 0, top = 0, flight = null, now = Infinity, stop = null, END = 0, plan = null, said = '', huh = !!o.huh;
    if (strip) strip.show(o.freed);

    /* ---------- the places in the stage ---------- */
    const within = e => { const r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.left - s.left - stage.clientLeft, r.top - s.top - stage.clientTop, r.width, r.height]; };
    // a place for a figure: s px for a block, and where its field begins
    const fieldOf = e => { const [x, y, w] = within(e.querySelector('.dk-field')), s = w / (D.FIELD + 4 / U); return { s, x: x + s * 2 / U, y: y + s * 2 / U }; };
    const homeField = () => fieldOf(o.pads.querySelector('.dk-home')), padField = ring => fieldOf(o.pads.querySelector(`[data-ring="${ring}"]`)), rightPad = () => (c.kind === 'digits' ? c.list.indexOf(D.answer(c)) : D.RINGS.indexOf(q.choices.ko[q.answer].trim()));
    // figure A, a free place, figure B
    function slots() {
      const s = clamp(Math.min((W - 14) / 13.6, (H - top - 44) / 6.4), 14, 60), lab = Math.min(26, s + 4), x = (W - 13.2 * s) / 2, y = top + Math.max(lab + 8, (H - top - 6.6 * s - lab) / 2 + lab), at = i => ({ s, x: x + i * 4.6 * s, y });
      return { s, lab, a: at(0), mine: at(1), b: at(2) };
    }
    // where the alien stands when it is not in the window
    function spot() {
      if (inPads) { const [x, y, w, ht] = within(o.pads.querySelector('.dm-seat')), z = Math.min(w, ht / 1.12); return { x: x + (w - z) / 2, y: y + (ht - z * 1.12) / 2, size: z }; }
      if (two) { const p = slots(), low = p.mine.y + 4 * p.s, z = clamp(Math.min(H - low - 26, 3.4 * p.s) / 1.12, 34, 170); return { x: p.mine.x + 2 * p.s - z / 2, y: Math.min(low + 8, H - 18 - z * 1.12), size: z }; }
      const z = sideSize();
      return c.kind === 'facts' ? { x: W / 2 - z / 2, y: H - 18 - z * 1.12, size: z } : { x: W - z - 8, y: H - 18 - z * 1.12, size: z };
    }
    const sideSize = () => clamp(Math.min(W * .19, (H - top) * .3), 42, 150);

    /* ---------- a flight worked out: programs of steps, the sheet they are played on, and the times ---------- */
    const actorFor = (p, i) => (c.kind === 'digits' ? digit(D.answer(c)) : onCard ? card(c.n) : c.kind === 'arrowflip' ? arrow(angleOf(c.at), false) : c.kind === 'arrowturn' ? arrow(angleOf(c.at), true) : c.kind === 'clock' ? arrow(c.from * 30 - 90, 'short') : c.kind === 'match' ? arrow(-90, true, i ? 'b' : '') : figure(p && p.cells || (c.kind === 'facts' ? SHIP : c.a)));
    function acts(list) {
      const all = [];
      list.forEach((p, i) => {
        const actor = actorFor(p, i);
        let m = ID, angle = 0;
        D.steps(p.by).forEach(n => {
          const from = m, start = angle;
          if (p.by.deg) {
            const turn = (p.by.way === 'cw' ? 90 : -90) * n;
            m = mul(spin(turn, actor.pivot), from);
            angle += turn;
            all.push({ i, n, actor, from, to: m, turn, start, weight: n > 1 ? 1.1 : 1, at: u => mul(spin(turn * u, actor.pivot), from), thin: () => [1, 1] });
            return;
          }
          // several flips that end as they began are two flips: there and over once more
          const side = SIDE[p.by.way] || p.by.way, across = side === 'left' || side === 'right', far = side === 'right' || side === 'down', folds = [];
          for (let k = 0; k < (n > 1 ? 2 : 1); k++) { const b = boxOf(m, actor.box), at = across ? b[far ? 2 : 0] : b[far ? 3 : 1]; folds.push({ m, at }); m = mul(fold(across, at, -1), m); }
          const part = u => { const k = Math.min(folds.length - 1, Math.floor(u * folds.length)); return [folds[k], u * folds.length - k]; };
          all.push({ i, n, actor, from, to: m, folds, across, weight: folds.length > 1 ? 1.25 : 1, at: u => { const [z, v] = part(u); return mul(fold(across, z.at, Math.cos(v * Math.PI)), z.m); }, thin: u => { const k = Math.abs(Math.cos(part(u)[1] * Math.PI)); return across ? [k, 1] : [1, k]; }, hinge: u => part(u)[0] });
        });
      });
      return all;
    }
    const lights = () => (lamps ? lamps.offsetHeight : 13);
    function work(f, capRoom) {
      const list = acts(f.list), first = list[0], last = list[list.length - 1], turning = !!first.turn, side = sideSize(), eq = onCard ? clamp((H - top) * .13, 22, 46) * (c.ask === 'new' ? 1 : 2) : 0;
      const big = inPads || two ? [10, top + capRoom + 6, W - 20, H - top - capRoom - 16] : c.kind === 'facts' ? [6, top + capRoom, W - 12, H - top - capRoom - side * 1.12 - 26] : [side + 10, top + capRoom, W - 2 * side - 20, H - top - capRoom - eq - lights() - 8];
      const boxes = list.flatMap(a => (a.turn ? [boxOf(a.from, a.actor.box)] : a.folds.map(z => boxOf(z.m, a.actor.box)).concat([boxOf(a.to, a.actor.box)])));
      const long = !turning && list.every(a => a.i === 0) && list.reduce((n, a) => n + a.folds.length, 0) > 2; // too many to stand side by side: the view goes along
      const R = needle ? (c.kind === 'clock' ? 3.75 : 3.1) : onCard ? Math.hypot(...first.actor.pivot) : 3.05;
      let need, view;
      if (turning) { need = [R * 2 + .3, R * 2 + .3]; view = () => first.actor.pivot; } else {
        const b = first.actor.box, w = b[2] - b[0], ht = b[3] - b[1], all = union(boxes);
        need = long ? (first.across ? [w * 2 + 1, ht + 1] : [w + 1, ht * 2 + 1]) : [all[2] - all[0] + (onCard ? .15 : .8), all[3] - all[1] + (onCard ? .15 : .8)];
        const cams = long ? list.flatMap(a => a.folds.map(z => { const m = middle(boxOf(z.m, a.actor.box)); return a.across ? [z.at, m[1]] : [m[0], z.at]; })) : null;
        let from = 0;
        const place = list.map(a => { const k = from; from += a.folds ? a.folds.length : 0; return k; });
        view = (i, u) => { // the hinge is in the middle; before each fold the view moves on to the next one
          if (!long) return middle(all);
          const a = list[i], z = u * a.folds.length, k = Math.min(a.folds.length - 1, Math.floor(z)), n = place[i] + k;
          return n ? between(cams[n - 1], cams[n], RR.ease.inOut(clamp((z - k) / .3, 0, 1))) : cams[0];
        };
      }
      const s = Math.min(big[2] / need[0], big[3] / need[1], open ? 90 : 74), mid = [big[0] + big[2] / 2, big[1] + big[3] / 2];
      const sheet = (i, u) => { const [x, y] = view(i, u); return mul(move(mid[0] - x * s, mid[1] - y * s), size(s)); };
      const inMs = open ? 160 : IN, away = open ? (c.kind === 'cardturn' ? 260 : 0) : OUT, end = f.hit ? DOCK : STAY + BACK, sum = list.reduce((n, a) => n + a.weight, 0), one = Math.min(ONE, (MOST - inMs - away - end) / sum);
      let ms = inMs;
      list.forEach(a => { a.t0 = ms; ms += a.weight * one; a.t1 = ms; });
      return { list, last, turning, R, s, mid, big, sheet, eq, inMs, moved: ms, landed: ms + away, end: ms + away + end, long };
    }
    // a pose: the matrix from blocks to px, kept as middle, size and shape, so that two of them can be mixed
    const apart = (m, actor) => { const s = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1; return { mid: on(m, middle(actor.box)), s, l: m.slice(0, 4).map(v => v / s) }; };
    const joined = ({ mid, s, l }, actor) => { const m = [...l.map(v => v * s), 0, 0], p = on(m, middle(actor.box)); return [...m.slice(0, 4), mid[0] - p[0], mid[1] - p[1]]; };
    const blend = (p, z, k, actor) => joined({ mid: between(p.mid, z.mid, k), s: mix(p.s, z.s, k), l: p.l }, actor);
    const standing = (p, actor = null) => { const m = mul(move(p.x, p.y), size(p.s)); return actor ? apart(m, actor) : m; };
    // where it waits before the answer, and again after a miss
    function idle() {
      if (inPads) return before || c.kind === 'digits' ? null : { actor: figure(c.a), m: standing(homeField()) };
      if (two) return { actor: figure(c.a), m: standing(slots().a) };
      const actor = actorFor(null, 0), z = sideSize(), low = c.kind === 'facts' ? z * 1.12 + 20 : 16, room0 = [W - (onCard || needle ? 2 * z + 20 : 24), H - top - low - 12], b = actor.box, wide = c.kind === 'clock' ? 7.8 : needle ? 6.5 : 0;
      const s = Math.min(room0[0] / (wide || b[2] - b[0] + .3), room0[1] / (wide || b[3] - b[1] + .3), onCard ? 62 : 74), m = middle(b);
      return { actor, m: mul(move(W / 2 - m[0] * s, top + (H - top - low) / 2 - m[1] * s + 2), size(s)), s };
    }
    // where the ship goes after the big sheet: onto the pad, onto figure B, or beside it
    function goal(f, a) {
      if (open) return null;
      if (c.kind === 'digits') return standing(padField(rightPad()), a.actor);
      const target = inPads ? (before ? homeField() : padField(rightPad())) : f.hit ? slots().b : slots().mine, cells = inPads ? (before ? c.a : c.pads[rightPad()]) : c.b;
      if (two && !f.hit) { const now0 = D.stills(c.a, f.list[0].by).at(-1); return standing(target, figure(now0)); }
      return standing(target, figure(cells));
    }
    const source = (f, a) => (open ? idle().m : inPads ? (c.kind === 'digits' || before ? standing(padField(rightPad())) : standing(homeField())) : standing(slots().a));

    /* ---------- drawing ---------- */
    const tf = m => `matrix(${m.map(f3).join(' ')})`, unit = m => mul(m, size(1 / U)); // drawings have 24 units for a block
    function base() { // what stands still behind everything
      let s = '';
      if (two) {
        const p = slots(), sheet = z => `<rect x="${f1(z.x)}" y="${f1(z.y)}" width="${f1(4 * z.s)}" height="${f1(4 * z.s)}" class="dk-paper"/><path d="${[0, 1, 2, 3, 4].map(i => `M${f1(z.x + i * z.s)} ${f1(z.y)}v${f1(4 * z.s)}M${f1(z.x)} ${f1(z.y + i * z.s)}h${f1(4 * z.s)}`).join('')}" class="dk-lines"/>`, name = (z, words) => `<text x="${f1(z.x + 2 * z.s)}" y="${f1(z.y - 8)}" class="dm-name" style="font-size:${f1(p.lab * .85)}px">${words}</text>`, ko = RR.pageLang() === 'ko';
        s = sheet(p.a) + sheet(p.b) + name(p.a, ko ? '가' : 'A') + name(p.b, ko ? '나' : 'B') + `<g transform="${tf(unit(standing(p.a)))}">${blocks(c.a, U, 0, 0, 'home')}</g><g transform="${tf(unit(standing(p.b)))}">${blocks(c.b, U, 0, 0, 'goal')}</g>`;
        const own = flight && !flight.hit && now === Infinity;
        if (own) s += sheet(p.mine) + name(p.mine, t('dockYours')) + `<g transform="${tf(unit(standing(p.mine)))}">${blocks(D.stills(c.a, flight.list[0].by).at(-1), U, 0, 0, 'ghost')}</g>`;
        else { const y = p.mine.y + 2 * p.s, x = p.mine.x + 2 * p.s; s += `<path d="M${f1(x - p.s)} ${f1(y)}H${f1(x + p.s)}M${f1(x + p.s * .4)} ${f1(y - p.s * .55)}L${f1(x + p.s)} ${f1(y)}L${f1(x + p.s * .4)} ${f1(y + p.s * .55)}" class="dm-to"/>`; }
      } else if (inPads && !before && c.pads) s = `<g transform="${tf(unit(standing(homeField())))}">${blocks(c.a, U, 0, 0, 'home')}</g>`;
      still.innerHTML = s;
    }
    // the plate under an arrow or a hand. The numbers only on a clock
    function dial(m, s, done) {
      const [x, y] = [m[4], m[5]], r = s * (c.kind === 'clock' ? 3.7 : 3.05), lit = done ? D.answer(c) : 0;
      if (c.kind !== 'clock') return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" class="dm-dial"/>`;
      return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" class="dm-dial"/>` + Array.from({ length: 12 }, (_, i) => { const n = i + 1, p = polar([x, y], s * 3.06, n * 30 - 90); return (n === lit ? `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(s * .56)}" class="dm-lit"/>` : '') + `<text x="${f1(p[0])}" y="${f1(p[1] + s * .27)}" class="dm-hour" style="font-size:${f1(s * .76)}px">${n}</text>`; }).join('');
    }
    function sheetPaper(m, k) { // the big sheet with its lines, which go along with the view
      const [x, y, w, ht] = plan.big, s = plan.s, ox = m[4], oy = m[5], lines = [];
      if (c.kind !== 'digits') {
        for (let u = Math.ceil((x - ox) / s); ox + u * s <= x + w; u++) lines.push(`M${f1(ox + u * s)} ${f1(y)}v${f1(ht)}`);
        for (let v = Math.ceil((y - oy) / s); oy + v * s <= y + ht; v++) lines.push(`M${f1(x)} ${f1(oy + v * s)}h${f1(w)}`);
      }
      return `<g opacity="${f1(k * 10) / 10}"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(ht)}" rx="12" class="dk-paper"/><path d="${lines.join('')}" class="dk-lines soft"/></g>`;
    }
    const hingeLine = (a, u, m) => { const z = a.hinge(u), b = boxOf(z.m, a.actor.box), p = a.across ? [[z.at, b[1] - .3], [z.at, b[3] + .3]] : [[b[0] - .3, z.at], [b[2] + .3, z.at]], [v, w] = p.map(q0 => on(m, q0)); return `<path d="M${v.map(f1).join(' ')}L${w.map(f1).join(' ')}" class="dm-hinge"/>`; };
    // the clock arrow around what turns: it grows from the top by 90° a time, with a dot at every stop
    function turnMarks(a, i, u, m) {
      const mid = on(m, a.actor.pivot), s = plan.s, group = plan.list.filter(z => z.i === a.i), from = needle ? a.actor.deg : -90, r = s * (needle ? (c.kind === 'clock' ? 2.2 : 2.72) - (a.i ? .5 : 0) : plan.R - .16), angle = a.start + a.turn * u, full = Math.abs(a.turn) === 360, shown = full ? a.turn * u : angle % 360 || (angle ? Math.sign(a.turn) * 360 : 0), head = clamp(s * .3, 7, 16);
      let out0 = needle ? '' : `<circle cx="${f1(mid[0])}" cy="${f1(mid[1])}" r="${f1(r)}" class="dm-ring"/>`;
      if (Math.abs(shown) > 1) out0 += arc(mid, r, from, from + shown, 'dm-turn' + (a.i ? ' b' : ''), head);
      if (!full) group.filter((z, k) => !(Math.abs(z.turn) === 360) && (z.t1 <= now + .5 || now === Infinity || plan.list.indexOf(z) < i)).forEach(z => { const p = polar(mid, r, from + z.start + z.turn); out0 += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(clamp(s * .13, 4, 8))}" class="dm-stop${a.i ? ' b' : ''}"/>`; });
      return out0;
    }
    function equation() {
      const y = D.newCard(c), sum = c.ask === 'new' ? null : c.ask === 'sum' ? `${c.n} + ${y} = ${D.answer(c)}` : `${Math.max(c.n, y)} − ${Math.min(c.n, y)} = ${D.answer(c)}`, lines = [`${c.n} → ${y}`, sum].filter(Boolean), step = plan.eq / lines.length, low = H - lights() - 4 - plan.eq;
      return lines.map((words, i) => `<text x="${f1(W / 2)}" y="${f1(low + step * (i + .78))}" class="dm-sum${i ? ' last' : ''}" style="font-size:${f1(Math.min(step * .86, 40, (W - 2 * sideSize() - 16) / (words.length * .68)))}px">${words}</text>`).join('');
    }
    // the words above the show: the move, and how many of them are done
    function caption(i, u) {
      if (!flight || !plan) return;
      const lang = RR.pageLang(), f = flight, done = i < 0, at0 = done ? f.list.length - 1 : plan.list[i].i, p = f.list[at0], m = p.by, name = z => (!z.deg ? D.actWords(z, lang, false) : f.list.length > 1 ? D.turnWords(z, lang) : z.k > 1 ? D.turnWords(z, lang) + (lang === 'ko' ? '씩' : '') : z.deg > 90 ? D.turnWords(z, lang, false) : D.actWords(z, lang)), key = done ? 'end' : `${i} ${u >= .97}`;
      if (key === said) return;
      said = key;
      const steps = D.steps(m), all = steps.reduce((x, y) => x + y, 0), own = done ? steps.length : plan.list.slice(0, i).filter(a => a.i === at0).length + (u >= .97 ? 1 : 0), here = done ? -1 : plan.list.slice(0, i).filter(a => a.i === at0).length, deg = m.deg && m.k === 1;
      const bits = [];
      if (all > 1 && f.list.length === 1) {
        const terms = all > 4 ? D.terms(m) : steps.map((n, k) => ({ n, steps: [k] })), word = n => (deg ? '90°' : String(n));
        if (all > 4) bits.push(`${all} = `);
        terms.forEach((z, k) => { if (k && (all > 4 || deg)) bits.push(' + '); bits.push(h('b' + (z.steps.includes(here) ? '.now' : '') + (z.steps.every(v => v < own) ? '.done' : ''), null, all > 4 || deg ? word(z.n) : String(k + 1))); });
        if (deg) bits.push(` = ${m.deg}°`);
      }
      cap.replaceChildren(h('span', null, done && f.list.length > 1 ? `${name(f.list[0].by)} = ${name(m)}` : name(m)), bits.length ? h('span.dm-terms', null, bits) : '');
    }
    function layout() {
      W = stage.clientWidth;
      H = stage.clientHeight;
      if (!W || !H) return;
      top = strip ? strip.el.offsetTop + strip.el.offsetHeight + 2 : 0;
      [still, art].forEach(e => e.setAttribute('viewBox', `0 0 ${W} ${H}`));
      plan = null;
      stage.classList.toggle('flown', !!flight);
      const playing = flight && flight.list[0].by.deg !== undefined || flight && flight.list[0].by.k !== undefined;
      if (playing) {
        cap.hidden = false;
        said = '';
        plan = { list: acts(flight.list), big: [0, 0, 0, 0] };
        cap.style.top = f1(top + 6) + 'px';
        caption(-1, 1); // the words at the end can be longer than those of the show
        const tall = cap.offsetHeight;
        caption(0, 0);
        plan = work(flight, Math.max(tall, cap.offsetHeight) + 4);
        END = plan.end;
        (open ? [0, 0, W, H] : plan.big).forEach((v, i) => edge.firstChild.setAttribute(['x', 'y', 'width', 'height'][i], f1(v)));
        said = '';
      } else { cap.hidden = true; END = 0; }
      actors.innerHTML = '';
      fx.size();
      base();
      pose(now);
    }
    // the alien in the window: upright, as wide as the window is just now
    function ride(actor, m, thin = [1, 1], happy = false) {
      rider.hidden = !actor || !actor.seat;
      if (rider.hidden) return;
      const [x, y] = on(m, actor.seat), r = actor.seat[2] * Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]) / (thin[0] * thin[1] || 1)) || 0, w = r * 1.46;
      rider.style.width = f1(w) + 'px';
      rider.style.transform = `translate(${f1(x - w / 2)}px,${f1(y - w * .58)}px) scale(${f3(thin[0])},${f3(thin[1])})`;
      rider.firstChild.classList.toggle('is-happy', happy);
    }
    const stand = (x, y, w) => { out.style.width = f1(w) + 'px'; out.style.transform = `translate(${f1(x)}px,${f1(y)}px)`; };
    function pose(ms) {
      if (!W) return;
      const done = ms === Infinity, wait = idle(), place = spot(), quiet = !plan;
      stage.dataset.end = flight && (done || plan && ms >= plan.landed) ? (flight.hit ? 'hit' : 'own') : '';
      room.hidden = true;
      paper.innerHTML = marks.innerHTML = ghosts.innerHTML = counts.innerHTML = '';
      glow.hidden = true;
      let shown = [], seat = null, docked = 0; // shown: [actor, matrix]
      if (quiet || flight && !flight.hit && done) { // nothing is played: it waits at its start
        cap.hidden = true;
        if (wait) { shown = [[wait.actor, wait.m]]; seat = [wait.actor, wait.m]; }
        if (needle) { paper.innerHTML = dial(on0(wait.m, wait.actor), wait.s); if (flight && c.kind === 'clock') marks.innerHTML = arc(on(wait.m, [0, 0]), wait.s * 1.15, -90, -90 + (flight.list[0].by.way === 'cw' ? 300 : -300), 'dm-turn small', clamp(wait.s * .4, 7, 18)); }
      } else {
        const { list, last } = plan, i = done || ms >= plan.moved ? list.length - 1 : Math.max(0, list.findIndex(a => ms < a.t1)), a = list[i], u = done ? 1 : clamp((ms - a.t0) / (a.t1 - a.t0) / .86, 0, 1), slow = a.folds && a.folds.length > 1 ? u : RR.ease.inOut(u), pan = plan.long ? .3 : 0;
        // the first part of each fold is the view going on, where it does
        const eased = !a.folds ? slow : (z => { const n = a.folds.length, k = Math.min(n - 1, Math.floor(z * n)), v = z * n - k, first = plan.long && (i || k) ? pan : 0; return (k + RR.ease.inOut(clamp((v - first) / (1 - first), 0, 1))) / n; })(n1(u)), viewU = a.folds ? n1(u) : 1;
        const sheet = plan.sheet(i, viewU), m = mul(sheet, a.at(Math.min(eased, .99999))), full = done || ms >= plan.moved ? mul(plan.sheet(list.length - 1, 1), last.to) : m, k0 = done ? 1 : clamp(ms / plan.inMs, 0, 1), left = done ? 1 : clamp((ms - plan.moved) / (plan.landed - plan.moved || 1), 0, 1);
        let thin = done || ms >= plan.moved ? [1, 1] : a.thin(Math.min(eased, .99999)), here = full;
        docked = !flight.hit ? 0 : done ? 1 : clamp((ms - plan.landed) / DOCK, 0, 1);
        caption(done || ms >= plan.moved ? -1 : i, u);
        cap.hidden = !open && (done || ms >= plan.landed);
        if (!open) { // up onto the big sheet, and down onto the pad
          const veil = done ? 0 : Math.min(k0, 1 - left);
          room.hidden = !veil;
          room.style.opacity = f1(veil * 10) / 10;
          room.style.top = top + 'px';
          if (veil) paper.innerHTML = sheetPaper(sheet, veil);
          if (k0 < 1) here = blend(apart(source(flight), a.actor), apart(m, a.actor), RR.ease.inOut(k0), a.actor);
          if (left > 0) here = blend(apart(full, last.actor), goal(flight, last), RR.ease.inOut(left), last.actor);
          if (left > 0 && left < 1) thin = [1, 1];
        } else {
          if (k0 < 1) here = blend(apart(idle().m, a.actor), apart(m, a.actor), RR.ease.inOut(k0), a.actor);
          if (needle) paper.innerHTML = dial([1, 0, 0, 1, ...on(sheet, [0, 0])], k0 < 1 ? mix(idle().s, plan.s, RR.ease.inOut(k0)) : plan.s, done || ms >= plan.landed);
          if (c.kind === 'cardturn' && left > 0) here = mul(move(0, 1.85 * plan.s * RR.ease.inOut(left)), full);
        }
        const inside = open || !done && left <= 0;
        if (inside && k0 >= 1) {
          if (a.turn) marks.innerHTML = (c.kind === 'match' && i && a.i ? turnMarks(lastOf(0), i, 1, sheet) : '') + (c.kind === 'cardturn' && left > 0 ? '' : turnMarks(a, i, done || ms >= plan.moved ? 1 : slow, sheet));
          else if (!(open && done)) marks.innerHTML = hingeLine(a, viewU, sheet);
          // where it was: the start, the place before, and the stops of an arrow
          const were = [];
          if (a.turn) { if (needle && c.kind !== 'match') list.slice(0, done || ms >= plan.moved ? list.length : i + 1).forEach((z, k) => were.push([z.from, k])); } else {
            plan.list.slice(0, i + 1).forEach((z, k) => { if (!plan.long || k >= i - 1) z.folds.forEach(v => { if (k < i || v === z.folds[0] || viewU > .5) were.push([v.m]); }); });
            if (c.ask === 'like' && a.i) were.push([lastOf(0).to]);
          }
          if (c.kind === 'cardturn' && left > 0) ghosts.innerHTML = `<g transform="${tf(unit(mul(move(0, -1.85 * plan.s), sheet)))}" opacity="${f1(left * 10) / 10}">${a.actor.ghost}</g>`;
          else ghosts.innerHTML = were.map(([w]) => `<g transform="${tf(unit(mul(sheet, w)))}">${a.actor.ghost}</g>`).join('');
          if (needle && done && list.length > 1 && c.kind === 'arrowturn') counts.innerHTML = list.map((z, k) => { const p = polar(on(sheet, [0, 0]), plan.s * 1.66, a.actor.deg + z.start + z.turn); return `<g class="dm-nth"><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(plan.s * .3)}"/><text x="${f1(p[0])}" y="${f1(p[1] + plan.s * .16)}" style="font-size:${f1(plan.s * .46)}px">${k + 1}</text></g>`; }).join(''); // the stops of the arrow, on its tips
          if (onCard && (done || ms >= plan.landed)) marks.innerHTML += equation();
        }
        if (flight.hit || done || ms < plan.landed + STAY) shown = [[a.actor, here]];
        if (c.kind === 'match' && a.i) shown.unshift([lastOf(0).actor, mul(sheet, lastOf(0).to)]);
        if (c.ask === 'like' && a.i) shown.unshift([lastOf(0).actor, mul(sheet, lastOf(0).to)]);
        seat = shown.length ? [shown[shown.length - 1][0], here, thin] : null;
        if (!flight.hit && ms >= plan.landed) { // hers does not fit: it shakes its head and goes home
          if (seat) { const dx = Math.sin((ms - plan.landed) / 24) * 3; shown[0][1] = mul(move(dx, 0), here); seat[1] = shown[0][1]; } else { shown = [[wait.actor, wait.m]]; seat = [wait.actor, wait.m]; }
        }
      }
      if (actors.childNodes.length !== shown.length || shown.some(([x], i) => actors.children[i].actor !== x.svg)) { actors.innerHTML = shown.map(([x]) => `<g class="dm-actor">${x.svg}</g>`).join(''); shown.forEach(([x], i) => { actors.children[i].actor = x.svg; }); }
      shown.forEach(([, m], i) => actors.children[i].setAttribute('transform', tf(unit(m))));
      // the alien: in the window, or beside the pad; at the end it hops out, grows and waves
      const wonder = huh && !flight, waits = wonder || !seat || !seat[0].seat, face = out.firstChild;
      ride(waits || docked ? null : seat[0], seat && seat[1], seat && seat[2], !!plan && !done);
      out.hidden = !waits && !docked;
      RR.dockArt.wondering(out, wonder);
      face.classList.toggle('is-happy', !!docked || waits && !!plan);
      face.classList.toggle('is-waving', !!docked);
      if (lamps) lamps.classList.toggle('lit', !!docked);
      if (!out.hidden) {
        if (docked && !waits) {
          const p = on(seat[1], seat[0].seat), e = RR.ease.out(Math.min(1, docked * 1.3)), w = mix(place.size * .4, place.size, e);
          stand(mix(p[0] - w / 2, place.x, e), mix(p[1] - w / 2, place.y, e) - Math.sin(Math.min(1, docked * 1.3) * Math.PI) * place.size * .3, w);
        } else if (inPads && plan && !docked && !done) { // it watches from the edge of the sheet
          const [x, y, w, ht] = plan.big, z = Math.min(place.size, w * .24), k = Math.min(1, now / plan.inMs, (plan.landed - now) / 200);
          stand(mix(place.x, x + w - z - 6, k), mix(place.y, y + ht - z * 1.12 - 6, k), z);
        } else stand(place.x, place.y - (docked ? Math.abs(Math.sin(docked * Math.PI * 2)) * place.size * .2 : 0), place.size);
      }
      if (docked && !done && seat) {
        const p = on(seat[1], middle(seat[0].box)), r = Math.sqrt(Math.abs(seat[1][0] * seat[1][3] - seat[1][1] * seat[1][2])) * (2 + docked * 2);
        glow.hidden = false;
        glow.style.width = glow.style.height = f1(r * 2) + 'px';
        glow.style.opacity = f1((1 - docked) * 80) / 100;
        glow.style.transform = `translate(${f1(p[0] - r)}px,${f1(p[1] - r)}px)`;
      }
    }
    const n1 = u => clamp(u, 0, 1), lastOf = i => plan.list.filter(a => a.i === i).at(-1), on0 = (m, actor) => [1, 0, 0, 1, ...on(m, actor.pivot)];

    /* ---------- playing ---------- */
    async function fly(f) {
      flight = f;
      huh = false;
      now = 0;
      if (RR.reduced() || !f.list[0].by.k) { rest(true); if (!f.hit) await nope(); return; }
      layout();
      let ms = 0, heard = 0, bumped = false;
      RR.sound.play('flight', .7);
      await new Promise(done => {
        stop = done;
        clock.every(dt => {
          if (!stop) return false;
          ms = clamp(ms + dt, 0, END);
          now = ms;
          pose(ms);
          const beat = plan.list.filter(a => ms >= a.t0 + (a.t1 - a.t0) * .8).length;
          if (beat > heard) { heard = beat; RR.sound.play('step'); }
          if (!bumped && ms >= plan.landed) { bumped = true; if (f.hit) { RR.sound.play('land', 2); burst(); } else RR.sound.play('miss'); }
          if (ms >= END) { done(); return false; }
          return undefined;
        });
      });
      rest(true);
    }
    function burst() { const e = actors.lastElementChild; if (!e) return; const r = within(e), x = r[0] + r[2] / 2, y = r[1] + r[3] / 2; fx.add('star', x, y, 12, { spread: 170, up: 50, g: 200, size: 10, life: 700 }); fx.add('spark', x, y, 8, { spread: 120, size: 8, life: 600, c: '#BFE9FF' }); }
    function rest() { stop = null; now = Infinity; layout(); }
    // nothing of hers to play: the alien wonders. It says nothing about the right answer
    async function nope() {
      RR.sound.play('miss');
      huh = !flight;
      pose(now);
      if (huh) await RR.dockArt.tilt(clock, out);
    }
    const watcher = new ResizeObserver(layout);
    watcher.observe(stage);
    if (o.done) flight = D.flight(q); else if (o.miss) flight = o.miss;
    layout();
    return {
      fly, nope, layout, face: kind => { if (strip) strip.face(kind); }, locks: n => { if (strip) strip.show(n); }, mark() {},
      still(f) { flight = f; now = Infinity; layout(); },
      skip() { if (stop) stop(); }, get showing() { return !!stop; }, get length() { return END; }, get where() { return null; },
      destroy() { stop = null; watcher.disconnect(); clock.destroy(); }
    };
  }

  /* The show as still pictures, numbered, with the named arrow between them: after the answer in the report, and the only pictures of it with less motion.
     null where one picture says as much */
  function strip(q, given = null) {
    const c = q.dock, f = D.flight(q, given), p = f && f.list && f.list[0];
    if (!p || !p.cells || c.kind === 'facts') return null;
    const steps = D.steps(p.by), list = D.stills(p.cells, p.by);
    if (steps.length < 2 && !RR.reduced()) return null;
    return h('div.dm-strip', { role: 'img', 'aria-label': t('dockStepsSaid', { move: D.actWords(p.by, RR.pageLang()) }) }, list.flatMap((cells, i) => [
      i ? h('span.dm-next', null, sign(p.by), h('small', null, p.by.deg ? (steps[i - 1] > 1 ? '360°' : '90°') : steps[i - 1] > 1 ? '×' + steps[i - 1] : '')) : null,
      h('span.dm-shot', null, RR.dockArt.field(cells, U, i ? 'ship' : 'home'), h('b', null, i ? String(steps.slice(0, i).reduce((a, b) => a + b, 0)) : t('dockMark')))]));
  }
  RR.dockMoves = { scene, strip, sign, arrowSign, digitField };
})(window);
