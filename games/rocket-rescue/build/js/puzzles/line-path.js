/* Puzzle type line-path: set rise, run and start so y = mx + b goes through the required points. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, DASH = ['10 6', '3 6', '14 5 3 5'], LIM = { rise: [-9, 9], run: [1, 9], b: [-9, 9] };
  const isG3 = p => Array.isArray(p.gate);
  // the one line each puzzle needs; m as a reduced fraction, b as a fraction
  const solve = p => {
    const [mx, my] = p.moon, [x0, y0] = isG3(p) ? p.gate : [0, p.b], m = RR.frac(my - y0, mx - x0), b = RR.frac(y0 * m.d - m.n * x0, m.d);
    return { m, b };
  };
  const getAnswer = p => { const { m, b } = solve(p); return { rise: m.n, run: m.d, b: b.n / b.d }; };

  function validate(p, r, ctx) {
    const id = ctx && ctx.id, out = [], add = (field, key, v) => out.push({ field, message: RR.t(key, Object.assign({ id }, v)) });
    const range = RR.rangeCheck(add);
    const point = (name, q) => {
      if (!Array.isArray(q) || q.length !== 2 || !q.every(Number.isInteger)) { add(name, 'errPoint', { field: name, value: RR.show(q) }); return false; }
      if (q[0] < 0 || q[0] > 10 || q[1] < -10 || q[1] > 10) { add(name, 'errGrid', { target: RR.t(name === 'gate' ? 'targetGate' : 'targetMoon'), x: q[0], y: q[1] }); return false; }
      return true;
    };
    let ok = point('moon', p.moon); const g3 = !!r.gateX;
    if (g3) ok = point('gate', p.gate) && ok; else ok = range('b', p.b, r.b) && ok;
    const extra = g3 ? 'b' : 'gate'; if (p[extra] != null) { add(extra, 'errExtra', { field: extra }); ok = false; } // a stray gate would turn a slope puzzle into a gate puzzle
    if (!ok) return out;
    if (g3) { ok = range('gate x', p.gate[0], r.gateX); if (p.moon[0] - p.gate[0] < Math.max(1, r.minGateToMoon || 1)) { add('gate', 'errGate', { need: Math.max(1, r.minGateToMoon || 1) }); return out; } }
    ok = range('moon x', p.moon[0], r.moonX) && ok; ok = range('moon y', p.moon[1], r.moonY) && ok;
    if (!g3 && p.moon[0] === 0) return out;
    const { m, b } = solve(p);
    if (r.slopes && !r.slopes.some(([n, d]) => n * m.d === m.n * d) || Math.abs(m.n) > 9 || m.d > 9) add('moon', 'errSlope', { value: RR.slopeText(m.n, m.d) });
    if (b.d !== 1 || b.n < Math.max(-9, r.b[0]) || b.n > Math.min(9, r.b[1])) add('b', 'errB', { value: RR.slopeText(b.n, b.d), min: r.b[0], max: r.b[1] });
    if (!r.bZeroAllowed && b.n === 0) add('b', 'errBZero', {});
    if (!r.mEqualsBAllowed && m.d === 1 && b.d === 1 && m.n === b.n) add('b', 'errSame', { value: RR.num(b.n) });
    return out;
  }
  function validateRules(r, at, C) {
    C.pair(r.b, at + '.b', -9, 9); C.yesNo(r.bZeroAllowed, at + '.bZeroAllowed'); C.yesNo(r.mEqualsBAllowed, at + '.mEqualsBAllowed'); C.pair(r.moonX, at + '.moonX', 1, 10); C.pair(r.moonY, at + '.moonY', -10, 10);
    if (r.gateX !== null) C.pair(r.gateX, at + '.gateX', 0, 9, 'errWantNull'); if (r.minGateToMoon !== null || r.gateX) C.whole(r.minGateToMoon, at + '.minGateToMoon', 1, 10);
    if (C.list(r.slopes, at + '.slopes')) r.slopes.forEach((q, i) => { if (!Array.isArray(q) || q.length !== 2 || !q.every(Number.isInteger) || Math.abs(q[0]) > 9 || q[1] < 1 || q[1] > 9) C.need(q, `${at}.slopes[${i}]`, RR.t('errWantSlope')); });
    if (C.group(r.slopeMix, at + '.slopeMix')) ['negative', 'fraction', 'integer'].forEach(k => C.whole(r.slopeMix[k], `${at}.slopeMix.${k}`, 0, 10));
  }
  // An example has no step rules of its own, only what the grid and steppers can show, plus a gate if its goal's steps use one.
  const validateExample = (p, rules, ctx) => validate(p, { b: [-9, 9], bZeroAllowed: true, mEqualsBAllowed: true, slopes: null, moonX: [1, 10], moonY: [-10, 10], gateX: (rules.length ? rules.some(r => r.gateX) : isG3(p)) ? [0, 9] : null, minGateToMoon: 1 }, ctx);
  function validateGroup(list, r, ctx) {
    const ms = list.filter(p => Array.isArray(p.moon) && (isG3(p) ? p.moon[0] !== p.gate[0] : p.moon[0])).map(p => solve(p).m), mix = r.slopeMix || {}, out = [];
    const need = (kind, key, f) => { if (ms.filter(f).length < (mix[kind] || 0)) out.push({ field: 'moon', message: RR.t('errMix', Object.assign({ kind: RR.t(key) }, ctx)) }); };
    need('negative', 'kindNegative', m => m.n < 0); need('fraction', 'kindFraction', m => m.d > 1); need('integer', 'kindInteger', m => m.d === 1);
    return out;
  }

  function evaluate(p, s) {
    const { rise, run, b } = s, g3 = isG3(p);
    const gapAt = (target, [x, y]) => {
      const n = rise * x + b * run - y * run, dir = n > 0 ? 'above' : n < 0 ? 'below' : 'on', size = RR.mixed(n, run); // whole-number arithmetic only
      return { target, n, value: Math.abs(n) / run, direction: dir, label: n ? RR.t(n > 0 ? 'gapAbove' : 'gapBelow', { gap: size }) : RR.t(target === 'gate' ? 'gateLit' : 'moonHit'),
        text: n ? RR.t(n > 0 ? 'gapPathAbove' : 'gapPathBelow', { gap: size, target: RR.t(target === 'gate' ? 'targetGate' : 'targetMoon') }) : RR.t(target === 'gate' ? 'gateLit' : 'moonHit') };
    };
    const gaps = g3 ? [gapAt('gate', p.gate), gapAt('moon', p.moon)] : [gapAt('moon', p.moon)], correct = gaps.every(q => q.n === 0), equation = RR.equation(rise, run, b);
    if (correct) return { correct, gaps, tag: null, equation };
    const w = solve(p), m = RR.frac(rise, run), eq = (n, d) => m.n * d === n * m.d, tags = [];
    if (w.m.n && eq(-w.m.n, w.m.d)) tags.push('sign_error');
    if (w.m.n && Math.abs(w.m.n) !== w.m.d && eq(w.m.d, w.m.n)) tags.push('rise_run_swap');
    if (!g3 && b !== 0 && eq(p.moon[1], p.moon[0])) tags.push('ignored_b');
    if (g3 && w.m.d === 1 && w.b.d === 1 && w.m.n !== w.b.n && eq(w.b.n, 1) && b === w.m.n) tags.push('m_b_swap');
    // decision 2026-12-25: one_point_only applies only when no other tag matches
    if (g3 && !tags.length && gaps.filter(q => q.n === 0).length === 1) tags.push('one_point_only');
    return { correct, gaps, tag: tags.length === 1 ? tags[0] : 'other', equation };
  }

  const N = RR.num;
  const coords = p => isG3(p) ? { gateX: N(p.gate[0]), gateY: N(p.gate[1]), moonX: N(p.moon[0]), moonY: N(p.moon[1]) } : { b: N(p.b), moonX: N(p.moon[0]), moonY: N(p.moon[1]) };
  function describe(p, s, r) {
    if (r) return RR.t('describeLineResult', { equation: r.equation, label: r.gaps.map(q => q.text.replace(/\.?$/, '.')).join(' ') });
    return RR.t(isG3(p) ? 'describeG3' : 'describeG2', Object.assign(coords(p), { rise: N(s.rise), run: s.run, b: N(s.b) }));
  }

  /* ---------- the grid, shared by play and worked examples ---------- */
  // Numerals go on whichever side is free, so moon and gate art never covers them (A11Y-D05).
  function makeGeo(u, p) {
    const art = u * 1.3, right = isG3(p) && p.gate[0] === 0 && p.moon[0] < 9, top = [p.moon, p.gate].some(q => q && q[1] <= -9) && ![p.moon, p.gate].some(q => q && q[1] >= 9);
    const tight = u <= 18, L = right ? (tight ? 14 : art + 2) : tight ? 35 : 40, Rt = right ? (tight ? 28 : 34) : tight ? 9 : p.moon[0] >= 9 ? art + 2 : 16, T = top ? 22 : [p.moon, p.gate].some(q => q && q[1] >= 9) ? art : 12, B = top ? art : 22;
    return { u, L, T, right, top, w: L + 10 * u + Rt, h: T + 20 * u + B, X: x => L + x * u, Y: y => T + (10 - y) * u };
  }
  const line = (G, m, b, x0, x1) => `M${G.X(x0)} ${G.Y(m * x0 + b)}L${G.X(x1)} ${G.Y(m * x1 + b)}`;
  const exitX = (m, b) => m > 0 ? Math.min(10, (10 - b) / m) : m < 0 ? Math.min(10, (-10 - b) / m) : 10; // where the path leaves the grid
  function gridSVG(G) {
    const { X, Y, u } = G, fs = u >= 22 ? 13 : 12; let a = '', s = `<rect x="${X(0)}" y="${Y(10)}" width="${10 * u}" height="${20 * u}" fill="#0F3236"/>`;
    for (let i = 0; i <= 10; i++) a += `M${X(i)} ${Y(10)}V${Y(-10)}`; for (let i = -10; i <= 10; i++) a += `M${X(0)} ${Y(i)}H${X(10)}`;
    s += `<path d="${a}" stroke="#527F7C" stroke-width="1"/><path d="M${X(0)} ${Y(10)}V${Y(-10)}M${X(0)} ${Y(0)}H${X(10)}" stroke="#FFF4DE" stroke-width="2.5"/>`;
    const every = u >= 22 ? 1 : 2, tx = (x, y, v, an, z) => `<text x="${x}" y="${y}" font-size="${fs}" text-anchor="${an}" fill="${z ? '#FFF4DE' : '#BFD9CF'}">${RR.num(v)}</text>`;
    for (let i = -10; i <= 10; i += every) s += tx(G.right ? X(10) + (u <= 18 ? 26 : 30) : u <= 18 ? 22 : 28, Y(i) + 4.5, i, 'end', !i);
    for (let i = 0; i <= 10; i += every) s += tx(X(i), G.top ? Y(10) - 8 : Y(-10) + 16, i, 'middle', !i);
    return s;
  }
  const artSVG = (G, p, lit, landed) => {
    const { X, Y, u } = G, k = Math.max(40, u * 2.5) / 200, gk = Math.max(42, u * 2.6) / 140; let s = '';
    s += RR.artString('moon', X(p.moon[0]) - 100 * k, Y(p.moon[1]) - 106 * k, 200 * k, 200 * k, landed ? 'is-lit' : '');
    if (p.gate) s += RR.artString('star-gate', X(p.gate[0]) - 70 * gk, Y(p.gate[1]) - 70 * gk, 140 * gk, 160 * gk, lit ? 'is-lit' : '');
    return s;
  };
  const dots = (G, p) => [p.gate, p.moon].filter(Boolean).map(q => `<circle cx="${G.X(q[0])}" cy="${G.Y(q[1])}" r="4.5" fill="#FFF4DE" stroke="#16363A" stroke-width="2.5"/>`).join('');
  // rise first (up or down), then run across
  const triangle = (G, x0, y0, rise, run, labels, id, over) => {
    const x1 = x0 + run, y1 = y0 + rise, clip = `clip-path="url(#${id})"`; let s = `<g ${clip}><path d="M${G.X(x0)} ${G.Y(y0)}V${G.Y(y1)}H${G.X(x1)}" fill="none" stroke="#0F3236" stroke-width="7"/><path d="M${G.X(x0)} ${G.Y(y0)}V${G.Y(y1)}" stroke="#FF9A82" stroke-width="4" stroke-linecap="round"/><path d="M${G.X(x0)} ${G.Y(y1)}H${G.X(x1)}" stroke="#8EDBE0" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/></g>`; if (over) s = '';
    if (labels) {
      const pill = (x, y, v, c) => `<g><rect x="${x - 13}" y="${y - 11}" width="26" height="22" rx="11" fill="#0F3236" stroke="${c}" stroke-width="2"/><text x="${x}" y="${y + 5}" font-size="14" font-weight="800" text-anchor="middle" fill="${c}">${RR.num(v)}</text></g>`;
      const my = Math.max(-10, Math.min(10, (y0 + y1) / 2)); if (rise) s += pill(G.X(x0) + 17, G.Y(my), rise, '#FF9A82');
      if (Math.abs(y1) <= 10) s += pill(G.X(Math.min(9.4, x0 + run / 2)), G.Y(y1) + (rise < 0 ? 16 : -16), run, '#8EDBE0');
    }
    return s;
  };
  const clipDef = (G, id) => `<clipPath id="${id}"><rect x="${G.X(0) - 4}" y="${G.Y(10) - 4}" width="${10 * G.u + 8}" height="${20 * G.u + 8}"/></clipPath>`;

  function render(host, p, opts) {
    const clock = RR.makeClock(), g3 = isG3(p), stage = host.querySelector('[data-slot=stage]'), ctl = host.querySelector('[data-slot=controls]');
    const set = { rise: 0, run: 1, b: g3 ? 0 : p.b }; let locked = false, G = null, ghosts = [], flown = null, hint = 0, lit = false, landed = false, busy = false, rk = null, cut = null, tail = null;
    stage.classList.add('line-stage');
    const board = h('div.board'), svg = document.createElementNS(RR.NS, 'svg'); board.append(svg); stage.append(board);
    const rocketArt = RR.art('rocket-mini'), rocket = h('div.mini', null, rocketArt); board.append(rocket); const fx = RR.makeFx(board, clock); fx.stripe = 2.4;

    /* controls */
    ctl.classList.add('line-controls');
    const eq = h('div.equation', { 'aria-hidden': 'true' }), eqSr = h('p.sr'); const steps = {}, box = h('div.steppers');
    const stepper = (k, label, icon, up, down) => {
      const val = h('b.val'), minus = h('button.step-btn', { type: 'button', 'aria-label': RR.t(down) }, RR.icon('minus')), plus = h('button.step-btn', { type: 'button', 'aria-label': RR.t(up) }, RR.icon('plus'));
      const grp = h('div.stepper.s-' + k, { role: 'group', 'aria-label': label }, h('span.s-label', { 'aria-hidden': 'true' }, RR.icon(icon), h('span', null, label)), h('div.s-row', null, minus, val, plus));
      const go = d => {
        if (locked) return; const [lo, hi] = LIM[k], v = set[k] + d;
        if (v < lo || v > hi) return RR.announce(RR.t(d > 0 ? 'stepMax' : 'stepMin', { name: label, value: RR.num(set[k]) }));
        set[k] = v; RR.sound.play('step'); if (!RR.reduced() && val.animate) val.animate([{ transform: `translateY(${d > 0 ? 9 : -9}px)`, opacity: .3 }, { transform: 'none', opacity: 1 }], 130);
        change(); RR.announceQuiet(RR.t('stepNow', { name: label, value: RR.num(v) }));
      };
      minus.addEventListener('click', () => go(-1)); plus.addEventListener('click', () => go(1));
      grp.addEventListener('keydown', e => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); go(e.key === 'ArrowUp' ? 1 : -1); } });
      steps[k] = { val, minus, plus }; return grp;
    };
    box.append(stepper('rise', RR.t('rise'), 'up', 'stepUpRise', 'stepDownRise'), stepper('run', RR.t('run'), 'right', 'stepUpRun', 'stepDownRun'));
    box.append(g3 ? stepper('b', RR.t('b'), 'play', 'stepUpB', 'stepDownB')
      : h('div.stepper.s-b.locked', null, h('span.s-label', { 'aria-hidden': 'true' }, RR.icon('play'), h('span', null, RR.t('b'))), h('div.s-row', { 'aria-hidden': 'true' }, RR.icon('lock'), h('b.val', null, RR.num(p.b)), h('span.fixed', null, RR.t('fixed'))), h('span.sr', null, RR.spoken(RR.t('startFixed', { b: RR.num(p.b) })))));
    ctl.append(box, h('div.eq-card', null, eq, eqSr));
    function values() {
      ['rise', 'run', 'b'].forEach(k => {
        const s = steps[k]; if (!s) return; RR.rich(s.val, RR.num(set[k]));
        s.minus.toggleAttribute('data-limit', set[k] <= LIM[k][0]); s.plus.toggleAttribute('data-limit', set[k] >= LIM[k][1]);
        [[s.minus, set[k] <= LIM[k][0]], [s.plus, set[k] >= LIM[k][1]]].forEach(([b, end]) => end || locked ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'));
      });
      const b = set.b; eq.innerHTML = `<i>y</i> = <span class="fr"><span class="c-rise">${RR.num(set.rise)}</span><span class="c-run">${RR.num(set.run)}</span></span><i>x</i> <span>${b < 0 ? '\u2212' : '+'}</span> <span class="c-b">${Math.abs(b)}</span>`;
      eqSr.textContent = `y equals ${RR.spoken(RR.num(set.rise))} over ${set.run}, times x, ${b < 0 ? 'minus' : 'plus'} ${Math.abs(b)}`;
    }
    function change() {
      if (flown) { ghosts.push(flown); ghosts = ghosts.slice(-3); flown = null; }
      hidePath(); lit = false; values(); draw(); opts.onChange && opts.onChange();
    }
    const hidePath = () => { cut = null; tail = null; };

    /* drawing */
    const id = 'cg' + Math.random().toString(36).slice(2, 7);
    const pathD = f => { const m = f.rise / f.run; return line(G, m, f.b, 0, exitX(m, f.b)); };
    // where the "tilt this way" arrow sits after a sign mistake
    const arrowY = f => { if (f.tag !== 'sign_error') return null; const up = solve(p).m.n > 0; return Math.max(20, Math.min(G.h - 20, G.Y(f.b) + (up ? -1 : 1) * Math.max(38, G.u * 1.9))); };
    function gapMarks(f) {
      let s = '', tags = ''; const { X, Y, u } = G, art = Math.max(21, u * 1.3), ay = arrowY(f), busyBoxes = []; // [centre x, centre y, half width, half height, how bad covering it is]
      const bars = f.gaps.filter(q => q.n).map(q => { const [x, y] = q.target === 'gate' ? p.gate : p.moon, py = f.rise * x / f.run + f.b; return { q, py, px: X(x), y0: Y(y), y1: Y(Math.max(-10, Math.min(10, py))) }; });
      [p.gate, p.moon].filter(Boolean).forEach(q => busyBoxes.push([X(q[0]), Y(q[1]), art, art, 2]));
      if (ay != null) busyBoxes.push([X(0) + 18, ay, 15, 15, 6]);
      busyBoxes.push([X(0) + 17, Y(Math.max(-10, Math.min(10, f.b + f.rise / 2))), 14, 12, 3], [X(Math.min(9.4, f.run / 2)), Y(f.b + f.rise) + (f.rise < 0 ? 16 : -16), 14, 12, 3], [X(0), Y(set.b), u, u * .6, 1]);
      bars.forEach(({ q, py, px, y0, y1 }) => {
        s += `<path d="M${px} ${y0}V${y1}" stroke="#0F3236" stroke-width="8"/><path d="M${px} ${y0}V${y1}" stroke="#FF9A82" stroke-width="4"/>`;
        s += Math.abs(py) > 10 ? `<path d="M${px - 7} ${y1 + (py > 0 ? 9 : -9)}L${px} ${y1}L${px + 7} ${y1 + (py > 0 ? 9 : -9)}" fill="none" stroke="#FF9A82" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${px - 7} ${y1}h14" stroke="#FF9A82" stroke-width="4" stroke-linecap="round"/>`;
        // the label always joins its own bar: try heights along the bar and both sides, and keep the least crowded
        const fs = Math.min(u <= 18 ? 13 : 14, (G.w - 20) / (q.label.length * .53)), w = 12 + q.label.length * fs * .52; let best = null, least = 1e9;
        for (const k of [.5, .65, .8, 1, .35, .2, 0]) for (const side of [1, -1]) for (const off of [8, 12, art + 3]) {
          const ly = Math.max(13, Math.min(G.h - 13, y0 + (y1 - y0) * k)), want = side > 0 ? px + off : px - off - w, lx = Math.max(2, Math.min(G.w - w - 2, want)), cx = lx + w / 2;
          let cost = Math.abs(lx - want) * 60 + off * 2 + Math.abs(k - .5) * 30;
          busyBoxes.concat(bars.filter(o => o.px !== px).map(o => [o.px, (o.y0 + o.y1) / 2, 4, Math.abs(o.y0 - o.y1) / 2, 4])).forEach(([x, y, hw, hh, bad]) => { cost += bad * Math.max(0, Math.min(cx + w / 2, x + hw) - Math.max(cx - w / 2, x - hw)) * Math.max(0, Math.min(ly + 13, y + hh) - Math.max(ly - 13, y - hh)); });
          if (cost < least) { least = cost; best = { lx, ly, side }; }
        }
        const { lx, ly } = best, end = lx + w / 2 > px ? lx : lx + w; busyBoxes.push([lx + w / 2, ly, w / 2 + 2, 13, 12]);
        s += `<path d="M${px} ${ly}H${end}" stroke="#0F3236" stroke-width="6"/><path d="M${px} ${ly}H${end}" stroke="#FF9A82" stroke-width="2.5"/>`;
        tags += `<g class="gap-tag"><rect x="${lx}" y="${ly - 12}" width="${w}" height="24" rx="12" fill="#0F3236" stroke="#FF9A82" stroke-width="2"/><text x="${lx + w / 2}" y="${ly + 5}" font-size="${fs}" font-weight="800" text-anchor="middle" fill="#FFF4DE">${RR.esc(q.label)}</text></g>`;
      });
      return s + tags;
    }
    function draw() {
      if (!G) return; const { X, Y } = G; let s = `<defs>${clipDef(G, id)}</defs>` + gridSVG(G) + artSVG(G, p, lit, landed);
      const tag = (f, i) => { const m = f.rise / f.run, ex = exitX(m, f.b), tx = Math.max(.6, ex * (.8 - i * .14)), x = X(tx), y = Y(m * tx + f.b); return `<circle cx="${x}" cy="${y}" r="9" fill="#0F3236" stroke="#8EDBE0" stroke-width="2"/><text x="${x}" y="${y + 4.5}" font-size="12" font-weight="800" text-anchor="middle" fill="#FFF4DE">${RR.esc(f.no)}</text>`; };
      ghosts.forEach((f, i) => { s += `<path d="${pathD(f)}" fill="none" stroke="#8EDBE0" stroke-width="2.5" stroke-dasharray="${DASH[(f.no - 1) % 3]}"/>` + tag(f, i); });
      if (opts.support.includes('preview') && !flown && !busy) { const m = set.rise / set.run; s += `<path d="${line(G, m, set.b, 0, exitX(m, set.b))}" stroke="#FFF4DE" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round" fill="none"/>`; }
      if (hint && !g3) s += `<g clip-path="url(#${id})"><path d="M${X(0)} ${Y(p.b)}V${Y(p.moon[1])}H${X(p.moon[0])}" fill="none" stroke="#FFF4DE" stroke-width="3" stroke-dasharray="7 6"/></g>`;
      if (hint && g3) s += [p.gate, p.moon].map(q => `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="${G.u * 1.55}" fill="none" stroke="#FFF4DE" stroke-width="3" stroke-dasharray="7 5"/>`).join('');
      const last = flown || ghosts[ghosts.length - 1];
      if (last && !last.correct && !busy) s += triangle(G, 0, last.b, last.rise, last.run, false, id);
      s += `<path class="flight-o" d="" fill="none" stroke="#0F3236" stroke-width="8" stroke-linecap="round"/><path class="flight" d="" fill="none" stroke="#FFC94A" stroke-width="4" stroke-linecap="round"/>` + dots(G, p);
      if (last && !last.correct && !busy) s += triangle(G, 0, last.b, last.rise, last.run, true, id, true) + gapMarks(last);
      if (last && last.tag === 'sign_error' && !busy) { const up = solve(p).m.n > 0, x = X(0) - 8, y = arrowY(last); s += `<g><circle cx="${x + 26}" cy="${y}" r="14" fill="#FFC94A" stroke="#16363A" stroke-width="2.5"/><path d="M${x + 26} ${y + (up ? 7 : -7)}v${up ? -13 : 13}m-5 ${up ? 5 : -5}l5 ${up ? -5 : 5} 5 ${up ? 5 : -5}" fill="none" stroke="#16363A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
      svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`); svg.setAttribute('width', G.w); svg.setAttribute('height', G.h); svg.innerHTML = s; stroke(); placeRocket();
    }
    function stroke() {
      const f = flown || cut; let d = ''; if (f && cut !== null) d = line(G, f.rise / f.run, f.b, 0, cut.x); else if (flown) d = pathD(flown);
      if (tail) d += `M${tail[0]} ${tail[1]}L${tail[2]} ${tail[3]}`;
      svg.querySelectorAll('.flight-o,.flight').forEach(e => e.setAttribute('d', d));
    }
    function placeRocket() { // idle rocket waits at the start point
      const at = rk || { x: 0, y: set.b, a: -Math.atan(0), s: 1 }, w = Math.max(30, G.u * 1.95);
      rocket.style.width = w + 'px'; rocket.style.transform = `translate(${G.X(at.x) - w / 2}px,${G.Y(at.y) - w * .3}px) rotate(${at.a}deg) scale(${at.s},${at.sy || at.s})`; rocket.style.opacity = at.o == null ? 1 : at.o;
    }
    function layout() {
      const cs = opts.space(), one = cs.oneCol, side = 46; let u = Math.max(16, Math.min(30, Math.floor(Math.min((cs.w - side) / 10, (cs.h - 44) / 20)))); if (u > 18 && cs.w < 10 * u + 78) u = Math.max(16, Math.min(18, Math.floor((cs.w - 46) / 10)), Math.floor((cs.w - 76) / 10));
      G = makeGeo(u, p); board.style.width = G.w + 'px'; board.style.height = G.h + 'px'; fx.size(); draw();
    }

    async function fly(r) {
      busy = true; if (flown) { ghosts.push(flown); ghosts = ghosts.slice(-3); } flown = null; tail = null;
      const f = Object.assign({ no: opts.launchNo(), correct: r.correct, gaps: r.gaps, tag: r.tag, equation: r.equation }, set), m = f.rise / f.run, ex = exitX(m, f.b), end = r.correct ? p.moon[0] : ex;
      const ang = -Math.atan(m) * 57.2958, gateHit = g3 && r.gaps[0].n === 0, combo = opts.combo || 0; cut = { ...f, x: 0 }; lit = false; draw(); const len = Math.hypot(end, m * end);
      const light = () => { lit = true; const e = svg.querySelectorAll('svg')[1]; if (e) e.classList.add('is-lit'); RR.sound.play('gate'); fx.add('star', G.X(p.gate[0]), G.Y(p.gate[1]), 9, { spread: 130, size: 9, life: 800 }); };
      if (RR.reduced()) { rocket.classList.add('fade'); await clock.wait(200); cut.x = end; rk = { x: end, y: m * end + f.b, a: ang, s: 1 }; if (gateHit) light(); stroke(); placeRocket(); rocket.classList.remove('fade'); await clock.wait(200); }
      else {
        rocketArt.classList.add('is-flying'); await clock.tween(300, t => { rk = { x: (Math.random() - .5) * .16, y: f.b + (Math.random() - .5) * .16, a: ang * RR.ease.out(t), s: 1 - .16 * t, sy: 1 + .12 * t }; if (Math.random() < .6) fx.add('puff', G.X(0) - 12, G.Y(f.b), 1, { spread: 60, size: 6, life: 600 }); placeRocket(); });
        const ms = Math.max(850, Math.min(2100, 500 + len * 95)); RR.sound.play('flight', ms / 1000); let lastX = 0; const back = Math.PI + Math.atan2(-m, 1);
        await clock.tween(ms, t => {
          const x = end * t, y = m * x + f.b; if (gateHit && !lit && x >= p.gate[0]) light();
          rk = { x, y, a: ang, s: 1.12, sy: t < .2 ? .86 : 1.08 }; cut.x = x; stroke(); placeRocket();
          if (t > .02) fx.trail(G.X(x) - Math.cos(ang / 57.3) * G.u, G.Y(y) - Math.sin(ang / 57.3) * G.u, combo, back); lastX = x;
        }, k => k < .5 ? 1.6 * k * k + .2 * k : 1 - (1 - k) * (1 + (k - .5)));
        rocketArt.classList.remove('is-flying');
      }
      if (r.correct) { landed = true; await celebrate(m, f, ex); flown = f; busy = false; rk = { x: p.moon[0], y: p.moon[1], a: ang, s: 1 }; cut = null; draw(); }
      else {
        RR.sound.play('miss');
        if (!RR.reduced()) await clock.tween(380, t => { rk = { x: end + t * 1.2 * Math.cos(ang / 57.3), y: m * end + f.b - t * 1.2 * Math.sin(ang / 57.3), a: ang, s: 1 - .4 * t, o: 1 - t }; placeRocket(); });
        flown = f; cut = null; busy = false; rk = null; draw(); if (!RR.reduced()) { await clock.tween(280, t => { rk = { x: 0, y: set.b, a: 0, s: RR.ease.back(t) }; placeRocket(); }); rk = null; placeRocket(); }
      }
    }
    async function celebrate(m, f, ex) {
      const land = Math.min(3, (opts.combo || 0) + (opts.firstTry ? 1 : 0)), mx = G.X(p.moon[0]), my = G.Y(p.moon[1]); RR.sound.play('land', land);
      fx.add('star', mx, my, 8 + 4 * land, { spread: 260, up: 40, g: 200, size: 9, life: 900 });
      const w = Math.max(48, G.u * 2.9), a = h('div.alien-wrap', { style: `width:${w}px` }, RR.art('alien-' + (opts.alien || opts.bossAlien || 1), 'is-happy')); board.append(a);
      const px = Math.max(0, Math.min(G.w - w, mx - w / 2)), py = my - w * 1.5 < 0 ? my + G.u : my - w * 1.5;
      if (RR.reduced()) { a.style.transform = `translate(${px}px,${py}px)`; return; }
      await clock.tween(480, t => { const k = RR.ease.back(t); a.style.transform = `translate(${mx - w / 2 + (px - mx + w / 2) * t}px,${my - w * .6 + (py - my + w * .6) * k}px) scale(${Math.max(.1, k)})`; cut.x = p.moon[0] + (ex - p.moon[0]) * t; stroke(); });
      fx.add('spark', px + w / 2, py + w / 2, 10, { spread: 150, size: 11, life: 700 });
    }

    function report(r, feedback, tag) {
      if (r.correct) return [h('div.rep-line.hit', null, h('span.tick', null, RR.icon('check')), RR.p('b.big-sum', r.equation)), RR.p('p.fb', explain(p))];
      let fb = feedback; if (tag === 'sign_error') fb += ' ' + RR.t(solve(p).m.n > 0 ? 'needUp' : 'needDown');
      return [h('div.rep-line', null, RR.p('b.big-sum', r.equation)), h('ul.gap-list', null, r.gaps.map(q => h('li' + (q.n ? '' : '.ok'), null, RR.icon(q.n ? (q.n > 0 ? 'up' : 'down') : 'check'), RR.p('span', q.text)))), fb ? RR.p('p.fb', fb) : null].filter(Boolean);
    }
    const log = () => [...ghosts, flown].filter(f => f && !f.correct).slice(-3).map(f => h('li', { value: f.no }, h('span.log-dash', { 'aria-hidden': 'true' }), RR.p('b', RR.t('ghost', { number: f.no, equation: f.equation })), RR.p('span', f.gaps.map(q => q.text.replace(/\.?$/, '.')).join(' ').replace(/^/, g3 && f.gaps[0].n ? RR.t('gateMissed') + '. ' : ''))));

    values(); layout();
    return {
      getSetting: () => Object.assign({}, set), ready: () => true, key: () => `${set.rise}/${set.run}/${set.b}`,
      setLocked(v) { locked = v; values(); }, fly, report, layout, log, clock, fx,
      prompt: () => RR.p('p', RR.t(g3 ? 'promptG3' : 'promptG2', coords(p))),
      showHint(q) { if (q.level === 1) { hint = 1; draw(); } },
      glow(part) { box.classList.toggle('glow', part === 'set'); stage.classList.toggle('glow', part === 'moon'); },
      destroy() { clock.destroy(); }
    };
  }

  function explain(p) {
    const { m, b } = solve(p), [mx, my] = p.moon, [x0, y0] = p.gate || [0, p.b];
    return RR.t(isG3(p) ? 'explainG3' : 'explainG2', { rise: RR.num(my - y0), run: mx - x0, m: RR.slopeText(m.n, m.d), b: RR.num(b.n) });
  }

  function example(host, ex, step) {
    const p = ex.params, G = makeGeo(16, p), w = solve(p), [x0, y0] = p.gate || [0, p.b], id = 'ce' + step; let s = `<defs>${clipDef(G, id)}</defs>` + gridSVG(G) + artSVG(G, p, step === 3);
    if (step >= 1) { const rise = p.moon[1] - y0, run = p.moon[0] - x0; s += triangle(G, x0, y0, rise, isG3(p) || step >= 2 ? run : 0.001, isG3(p) || step >= 2, id); }
    if (step === 3) { const m = w.m.n / w.m.d, b = w.b.n; s += `<path d="${line(G, m, b, 0, exitX(m, b))}" stroke="#FFC94A" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
    if (!isG3(p)) s += `<circle cx="${G.X(0)}" cy="${G.Y(p.b)}" r="6" fill="#FFC94A" stroke="#16363A" stroke-width="2.5"/>`;
    host.innerHTML = `<svg viewBox="0 0 ${G.w} ${G.h}" width="${G.w}" height="${G.h}" class="ex-art" aria-hidden="true">${s}${dots(G, p)}</svg>`;
  }

  RR.registerPuzzleType({
    type: 'line-path', tags: ['sign_error', 'rise_run_swap', 'ignored_b', 'm_b_swap', 'one_point_only'], support: ['preview'], validate, validateRules, validateExample, validateGroup, evaluate, describe, render, example, getAnswer, solve,
    hint: (goal, level) => level === 1 ? { level, text: goal.hint1, visual: 'triangle' } : { level, text: goal.example.lines.join(' '), visual: 'example', steps: goal.example.lines },
    feedback: (planet, tag, p) => RR.fill(planet.feedback[tag] || '', p.b != null ? { b: RR.num(p.b) } : {}),
    missText: (p, r) => describe(p, null, r), hitText: (p, r) => RR.t('hitLine', { equation: r.equation }), explain
  });
})(typeof window !== 'undefined' ? window : globalThis);
