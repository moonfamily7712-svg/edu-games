/* Puzzle type fuel-sum: choose cells that add up to the moon's distance. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h;
  const total = (params, set) => set.reduce((s, i) => s + params.cells[i], 0);
  const groups = params => { // every group of cells (as index lists) that makes the distance
    const n = params.cells.length, out = [];
    for (let m = 1; m < 1 << n; m++) { const a = []; for (let i = 0; i < n; i++) if (m >> i & 1) a.push(i); if (total(params, a) === params.distance) out.push(a); }
    return out.sort((a, b) => a.length - b.length);
  };
  const sumText = (params, set) => set.map(i => params.cells[i]).join(' + ');

  function validate(params, r, ctx) {
    const id = ctx && ctx.id, out = [], add = (field, key, v) => out.push({ field, message: RR.t(key, Object.assign({ id }, v)) });
    const d = params.distance, cells = params.cells, range = RR.rangeCheck(add);
    if (!Array.isArray(cells)) { add('cells', 'errNeed', { key: `${id}: cells`, want: RR.t('errWantList'), value: RR.show(cells) }); return out; }
    let ok = range('distance', d, r.distance);
    ok = range('cellCount', cells.length, r.cellCount) && ok;
    const tens = cells.filter(c => c === 10).length;
    if (r.tenCells && tens !== r.tenCells) { add('cells', 'errTens', {}); ok = false; }
    cells.forEach(c => { if (!(r.tenCells && c === 10)) ok = range('cells', c, r.cellValue) && ok; });
    if (cells.some(c => cells.filter(q => q === c).length > 3)) add('cells', 'errAlike', {});
    if (!ok) return out;
    const all = cells.reduce((a, b) => a + b, 0), gs = groups(params);
    if (all <= d) add('cells', 'errNoSpare', { distance: d });
    if (all > r.trackMax) add('cells', 'errTrack', { total: all, trackMax: r.trackMax });
    if (!r.singleCellAllowed && cells.includes(d)) add('cells', 'errSingle', { distance: d });
    if (!gs.length) add('cells', 'errNoGroup', { distance: d });
    else {
      // two groups using different buttons but the same numbers are one way, not two
      const ways = new Set(gs.map(a => a.map(i => cells[i]).sort().join())).size;
      if (ways < r.minCorrectGroups) add('cells', 'errGroups', { need: r.minCorrectGroups, distance: d, found: ways });
      const s = gs[0].length; if (s < r.smallestGroup[0] || s > r.smallestGroup[1]) add('cells', 'errGroupSize', { distance: d, found: s, min: r.smallestGroup[0], max: r.smallestGroup[1] });
    }
    return out;
  }

  function validateRules(r, at, C) {
    C.pair(r.distance, at + '.distance', 1, 40); C.pair(r.cellCount, at + '.cellCount', 2, 5); C.pair(r.cellValue, at + '.cellValue', 1, 10); C.pair(r.smallestGroup, at + '.smallestGroup', 1, 5);
    C.whole(r.trackMax, at + '.trackMax', 5, 40); C.whole(r.tenCells, at + '.tenCells', 0, 1); C.whole(r.minCorrectGroups, at + '.minCorrectGroups', 1, 30); C.yesNo(r.singleCellAllowed, at + '.singleCellAllowed');
  }
  // The worked example draws two ten-frames, so it needs exactly two cells of 1 to 10.
  function validateExample(params, rules, ctx) {
    const c = params.cells, d = params.distance, out = [], range = RR.rangeCheck((field, key, v) => out.push({ field, message: RR.t(key, Object.assign({ id: ctx.id }, v)) }));
    if (!Array.isArray(c)) return [{ field: 'cells', message: RR.t('errNeed', { key: `${ctx.id}: cells`, want: RR.t('errWantList'), value: RR.show(c, true) }) }];
    c.forEach(v => range('cells', v, [1, 10])); if (out.length) return out; const total = c.reduce((a, b) => a + b, 0);
    if (c.length !== 2 || d !== total) out.push({ field: 'example', message: RR.t('errExample', { id: ctx.id, total, distance: RR.show(d) }) });
    return out;
  }

  function evaluate(params, setting) {
    const set = setting.cells, sum = total(params, set), gap = sum - params.distance, tags = [];
    if (set.length === 1 && gap < 0 && params.cells[set[0]] === Math.max(...params.cells)) tags.push('biggest_only');
    if (set.length === params.cells.length && gap > 0) tags.push('all_cells');
    if (Math.abs(gap) === 1) tags.push('off_by_one');
    const direction = gap < 0 ? 'short' : gap > 0 ? 'over' : 'on', value = Math.abs(gap);
    return {
      correct: gap === 0, total: sum, tag: gap === 0 ? null : tags.length === 1 ? tags[0] : 'other',
      gaps: [{ target: 'moon', value, direction, label: gap ? RR.t(gap < 0 ? 'gapShort' : 'gapOver', { gap: value }) : '' }],
      equation: set.length > 1 ? `${sumText(params, set)} = ${sum}` : String(sum)
    };
  }

  const cellName = (cells, i) => { // equal values get "first", "second" so each button has its own name
    const v = cells[i], same = cells.map((c, k) => k).filter(k => cells[k] === v); if (same.length < 2) return String(v);
    return RR.t(['cellFirst', 'cellSecond', 'cellThird'][Math.min(2, same.indexOf(i))], { value: v });
  };

  function describe(params, setting, result) {
    if (result) return RR.t('describeFuelResult', { total: result.total, distance: params.distance, label: result.gaps[0].label ? result.gaps[0].label + '.' : '' }).trim();
    return RR.t('describeFuel', { distance: params.distance, cells: params.cells.join(', '), tank: setting.cells.map(i => params.cells[i]).join(', ') || RR.t('tankEmpty') });
  }

  /* ---------- drawing ---------- */
  function cellArt(value, dots) {
    const s = RR.art('fuel-cell');
    if (dots) {
      const plate = [...s.querySelectorAll('rect')].find(r => r.getAttribute('width') === '36'); if (plate) { plate.setAttribute('y', 18); plate.setAttribute('height', 45); plate.setAttribute('x', 8); plate.setAttribute('width', 40); }
      const gEl = document.createElementNS(RR.NS, 'g'); gEl.setAttribute('class', 'cell-dots');
      let o = ''; for (let i = 0; i < 10; i++) { const cx = 13.6 + (i % 5) * 7.2, cy = 48.6 + (i > 4 ? 7.6 : 0); if (i < value) o += `<circle cx="${cx}" cy="${cy}" r="2.9" fill="#16363A"/>`; else if (value > 5 || i < 5) o += `<circle cx="${cx}" cy="${cy}" r="2.3" fill="none" stroke="#5E7F7B" stroke-width=".8"/>`; }
      gEl.innerHTML = o; s.append(gEl);
    }
    return s;
  }

  function render(host, params, opts) {
    const clock = RR.makeClock(), cells = params.cells, D = params.distance, max = opts.trackMax || 20;
    const stage = host.querySelector('[data-slot=stage]'), ctl = host.querySelector('[data-slot=controls]');
    let tank = [], locked = false, dots = opts.support.includes('dots') || opts.support.includes('tenFrame'), ticks = opts.support.includes('track');
    let gap = null, arcs = [], restAt = 0, pos = 0, geo = {}, squash = 1, tilt = 0, lift = 0, shake = 0, ghostAt = null, flying = false;

    stage.classList.add('fuel-stage');
    const track = document.createElementNS(RR.NS, 'svg'); track.setAttribute('class', 'track');
    const nums = document.createElementNS(RR.NS, 'svg'); nums.setAttribute('class', 'track nums'); // hop numbers, above the moon and rocket
    const moon = h('div.moon-wrap', null, RR.art('moon'), h('b.moon-num', null, String(D)));
    const alien = opts.alien ? h('div.alien-wrap', null, RR.art('alien-' + opts.alien, 'is-waving')) : null;
    const rocketArt = RR.art('rocket'), rocket = h('div.rocket', null, rocketArt), ghost = h('div.rocket.ghost', { hidden: true }, RR.art('rocket-ghost'));
    const pop = h('div.hop-pop', { hidden: true });
    stage.append(track, moon, ghost, rocket, nums); if (alien) stage.append(alien);
    const fx = RR.makeFx(stage, clock); stage.append(pop);

    const X = v => geo.pad + v * geo.u;
    const place = () => {
      const y = geo.rail - lift, sx = 1 + (1 - squash) * .7;
      rocket.style.transform = `translate(${X(pos) - geo.rw / 2 + shake}px,${y - geo.rb}px) rotate(${tilt}deg) scale(${sx},${squash})`;
    };
    const arcPath = (a, b) => { const H = Math.min(geo.rail * .42, 16 + (b - a) * geo.u * .55); return { d: `M${X(a)} ${geo.rail - 4}Q${(X(a) + X(b)) / 2} ${geo.rail - 4 - H * 2} ${X(b)} ${geo.rail - 4}`, H }; };
    // a hop's number sits at the top of its arc, or slides along it to keep clear of the moon, the landed rocket and other numbers
    function numberSpot(a, put) {
      const H = arcPath(a.from, a.to).H, mx = X(D), my = geo.mt + geo.ms / 2, rx = X(restAt), rtop = geo.rail - geo.rb; let best = null, least = 1e9;
      for (const t of [.5, .42, .58, .34, .66, .26, .74, .18, .82]) {
        const x = X(a.from) + (X(a.to) - X(a.from)) * t, y = geo.rail - 4 - 4 * H * t * (1 - t);
        const cost = Math.max(0, geo.ms * .46 + 12 - Math.hypot(x - mx, y - my)) + (y > rtop - 8 ? Math.max(0, geo.rw * .27 + 12 - Math.abs(x - rx)) : 0) + put.reduce((s, q) => s + Math.max(0, 25 - Math.hypot(x - q[0], y - q[1])), 0) + Math.abs(t - .5);
        if (cost < least) { least = cost; best = [x, y]; }
      }
      return best;
    }
    function draw() {
      const { W, H, rail, u } = geo, big = u >= 14, fs = big ? 15 : 13; let s = '';
      s += `<rect x="0" y="${rail - 6}" width="${W}" height="${H - rail + 6}" fill="#0F3236"/>`;
      const mx = X(D), mb = geo.mt + geo.ms * .92;
      s += `<path d="M${mx} ${mb}V${rail}" stroke="#FFF4DE" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>`;
      arcs.forEach(a => { const p = arcPath(a.from, a.to), c = `${p.d}`; s += `<path d="${c}" fill="none" stroke="#0F3236" stroke-width="7"/><path d="${c}" fill="none" stroke="#FFC94A" stroke-width="3.5" stroke-linecap="round"/>`; });
      s += `<path d="M${X(0)} ${rail}H${X(max)}" stroke="#BFD9CF" stroke-width="5" stroke-linecap="round"/><circle cx="${mx}" cy="${rail}" r="7" fill="#FFF9EA" stroke="#16363A" stroke-width="2.5"/>`;
      if (ticks) {
        const every = u >= 20 ? 1 : u >= 12 ? 2 : 5;
        for (let i = 0; i <= max; i++) s += `<path d="M${X(i)} ${rail + 3}v${i % 5 ? 6 : 10}" stroke="#BFD9CF" stroke-width="${i % 5 ? 1.5 : 2.5}"/>`;
        for (let i = 0; i <= max; i += every) if (i === D || Math.abs(X(i) - mx) > fs * 1.75) s += `<text x="${X(i)}" y="${geo.numY}" font-size="${fs}" fill="#BFD9CF">${i}</text>`;
        s += `<text x="${mx}" y="${geo.numY}" font-size="${fs + 2}" fill="#FFF4DE" font-weight="800">${RR.esc(D)}</text>`;
      }
      if (gap) {
        const lo = Math.min(gap.at, D), n = Math.abs(D - gap.at), q = Math.min(u, 20), y = geo.sqY, over = gap.at > D;
        for (let i = 0; i < n; i++) s += `<rect x="${X(lo + i) + (u - q) / 2 + 1.5}" y="${y}" width="${q - 3}" height="${q - 3}" rx="2.5" ${over ? 'fill="#FF9A82"' : `fill="none" stroke="#FF9A82" stroke-width="${u < 12 ? 2 : 3}"`}/>`;
      }
      let n = ''; const put = [];
      arcs.forEach(a => { const [cx, cy] = numberSpot(a, put); put.push([cx, cy]); n += `<circle cx="${cx}" cy="${cy}" r="12" fill="#FFF9EA" stroke="#16363A" stroke-width="2.5"/><text x="${cx}" y="${cy + 5}" font-size="15" fill="#16363A" font-weight="800">${RR.esc(a.v)}</text>`; });
      [track, nums].forEach(e => e.setAttribute('viewBox', `0 0 ${W} ${H}`)); track.innerHTML = s; nums.innerHTML = n;
      ghost.hidden = ghostAt == null;
      if (ghostAt != null) ghost.style.transform = `translate(${X(ghostAt) - geo.rw / 2}px,${rail - geo.rb}px)`;
    }
    function layout() {
      const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return;
      const board = H < 230 ? 46 : H < 420 ? 54 : 70, rail = H - board;
      const rw = Math.max(40, Math.min(118, H * .19, W * .15)), top = alien ? Math.min(90, rail * .2) : 6;
      const ms = Math.max(72, Math.min(200, (rail - top - rw * 1.32) * .98, W * .3)), pad = rw / 2 + 6;
      const rb = rw / 200 * 258; // height from nose to nozzle
      geo = { W, H, rail, rw, rb, ms, mt: Math.max(top, (rail - rb - ms - top) * .55 + top), pad, u: (W - 2 * pad) / max, numY: H - 8, sqY: rail + (H < 420 ? 10 : 14) };
      if (ticks && gap && H < 420) geo.sqY = rail + 9;
      rocket.style.width = ghost.style.width = rw + 'px'; rocket.style.transformOrigin = ghost.style.transformOrigin = `50% ${rb}px`;
      moon.style.width = moon.style.height = ms + 'px'; moon.style.transform = `translate(${X(D) - ms / 2}px,${geo.mt}px)`; moon.style.fontSize = Math.max(20, ms * .24) + 'px';
      if (alien) { const aw = Math.max(46, ms * .5); alien.style.width = aw + 'px'; geo.ax = X(D) - aw * .72; geo.ay = geo.mt + ms * .16 - aw * 1.06; if (!alien.dataset.gone) alien.style.transform = `translate(${geo.ax}px,${geo.ay}px)`; }
      fx.size(); draw(); place();
    }

    /* controls: one real button per cell, moved between two labelled groups */
    const slots = cells.map(() => h('span.slot', null, RR.icon('plus')));
    const tankEl = h('div.tank', { role: 'group', 'aria-label': RR.t('tankLabel') }, h('span.cap', { 'aria-hidden': 'true' }, RR.icon('launch')), h('div.slots', null, slots), h('span.cap.r', { 'aria-hidden': 'true' }));
    const homes = cells.map(() => h('span.home'));
    const bin = h('div.bin', { role: 'group', 'aria-label': RR.t('binLabel') }, homes);
    ctl.style.setProperty('--n', cells.length); ctl.classList.add('fuel-controls'); ctl.append(tankEl, bin);
    const btns = cells.map((v, i) => {
      const b = h('button.cell', { type: 'button', 'aria-pressed': 'false', 'aria-label': cellName(cells, i) }, cellArt(v, dots), h('b.cell-num', null, String(v)));
      homes[i].append(b); b.classList.toggle('dotty', dots); drag(b, i); return b;
    });
    function arrange(moved) {
      const from = new Map(btns.map(b => [b, b.getBoundingClientRect()])), had = document.activeElement;
      btns.forEach((b, i) => {
        const k = tank.indexOf(i), to = k < 0 ? homes[i] : slots[k]; if (b.parentNode !== to) to.append(b);
        b.setAttribute('aria-pressed', String(k >= 0)); b.querySelector('svg').classList.toggle('is-loaded', k >= 0);
      });
      if (had && btns.includes(had)) had.focus({ preventScroll: true });
      if (!RR.reduced()) btns.forEach((b, i) => {
        const a = from.get(b), z = b.getBoundingClientRect(); b.style.translate = b.style.rotate = ''; if (Math.abs(a.left - z.left) + Math.abs(a.top - z.top) < 2 || !b.animate) return;
        const arc = i === moved ? -26 : 0, dx = a.left - z.left, dy = a.top - z.top, k = a.width / z.width;
        b.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k})`, zIndex: 5 }, { transform: `translate(${dx * .4}px,${dy * .4 + arc}px) scale(${(k + 1) / 2 * 1.1})`, zIndex: 5, offset: .55 }, { transform: 'translate(0,3px) scale(1.1,.88)', offset: .82 }, { transform: 'none' }], { duration: i === moved ? 300 : 200, easing: 'ease-out' });
      });
      rocketArt.querySelectorAll('.rk-slot').forEach((s, i) => s.classList.toggle('on', i < tank.length));
    }
    function toggle(i, want) {
      if (locked) return; const k = tank.indexOf(i), load = want == null ? k < 0 : want; if (load === (k >= 0)) return arrange();
      if (load) tank.push(i); else tank.splice(k, 1);
      if (ghostAt == null && pos > 0) { ghostAt = pos; arcs = []; const p0 = pos; rocketArt.classList.remove('is-sputter'); tilt = 0; if (RR.reduced()) { pos = 0; draw(); place(); } else { draw(); clock.tween(260, t => { pos = p0 * (1 - t); lift = Math.sin(t * Math.PI) * 14; place(); }, RR.ease.inOut); } }
      arrange(i); RR.sound.play(load ? 'load' : 'remove');
      if (!opts.quiet) RR.announceQuiet(RR.t(load ? 'cellIn' : 'cellOut', { cell: cellName(cells, i) }));
      opts.onChange && opts.onChange();
    }
    function drag(b, i) { // optional extra: a tap does everything a drag does (A11Y-D12)
      let s = null, skip = 0;
      b.addEventListener('click', e => { if (skip && e.timeStamp - skip < 400) { skip = 0; return; } skip = 0; toggle(i); });
      b.addEventListener('pointerdown', e => { skip = 0; if (locked || e.button || !e.isPrimary) return; s = { x: e.clientX, y: e.clientY, on: false, id: e.pointerId }; });
      b.addEventListener('pointermove', e => {
        if (!s || e.pointerId !== s.id) return; const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (!s.on && Math.hypot(dx, dy) > 8) { s.on = true; try { b.setPointerCapture(s.id); } catch (x) { /* pointer already up */ } b.classList.add('dragging'); }
        if (s.on) { b.style.translate = `${dx}px ${dy}px`; b.style.rotate = Math.max(-12, Math.min(12, dx / 8)) + 'deg'; }
      });
      const drop = (e, ok) => {
        if (!s) return; const on = s.on; s = null; if (!on) return; skip = e.timeStamp; b.classList.remove('dragging');
        const hit = el => { const r = el.getBoundingClientRect(); return e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12; };
        const inTank = tank.includes(i), overTank = hit(tankEl), overBin = hit(bin), own = hit(inTank ? slots[tank.indexOf(i)] : homes[i]); // let go over its own cell: a tap that slipped
        if (ok && !locked && own) toggle(i);
        else if (ok && !locked && (overTank || overBin)) { if (overTank !== inTank || overBin === inTank) toggle(i); else arrange(); } else arrange();
        b.style.translate = b.style.rotate = '';
      };
      b.addEventListener('pointerup', e => drop(e, true)); b.addEventListener('pointercancel', e => drop(e, false));
    }

    async function fly(result) {
      flying = true; ghostAt = null; gap = null; arcs = []; restAt = result.total; pos = 0; lift = tilt = 0; ticks = true; draw(); place();
      const combo = opts.combo || 0, set = tank.slice();
      if (RR.reduced()) {
        let p = 0; set.forEach(i => { arcs.push({ from: p, to: p + cells[i], v: cells[i] }); p += cells[i]; });
        rocket.classList.add('fade'); await clock.wait(200); pos = p; draw(); place(); rocket.classList.remove('fade'); await clock.wait(200);
      } else {
        rocketArt.classList.add('is-flying');
        await clock.tween(300, t => { shake = (Math.random() - .5) * 4; squash = 1 - .2 * t; if (Math.random() < .6) fx.add('puff', X(0), geo.rail - 4, 2, { spread: 90, size: geo.rw * .14, life: 700, up: 10 }); place(); }); shake = 0;
        RR.sound.play('flight', Math.min(2.2, set.length * .62));
        const each = Math.min(640, 2150 / set.length); let p = 0;
        for (const i of set) {
          const v = cells[i], a = p, b = p + v, H = arcPath(a, b).H; RR.sound.play('hop');
          pop.hidden = false; pop.textContent = '+' + v; pop.classList.remove('zip'); void pop.offsetWidth; pop.classList.add('zip');
          await clock.tween(each, t => {
            pos = a + (b - a) * t; lift = 4 * H * t * (1 - t); tilt = 34 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - t * .5);
            squash = t < .25 ? .8 + .4 * t / .25 : t > .85 ? 1.2 - .45 * (t - .85) / .15 : 1.2;
            pop.style.transform = `translate(${X(pos)}px,${geo.rail - lift - geo.rb - 34}px)`;
            fx.trail(X(pos) - Math.sin(tilt / 57) * 6, geo.rail - lift, combo, Math.PI * .62); place();
          });
          p = b; pos = b; lift = 0; tilt = 0; arcs.push({ from: a, to: b, v }); draw();
          fx.add('puff', X(b), geo.rail, 7, { spread: 110, size: geo.rw * .13, life: 420 });
        }
        pop.hidden = true; await clock.tween(170, t => { squash = .75 + .25 * RR.ease.back(t); place(); }); squash = 1; place(); rocketArt.classList.remove('is-flying');
      }
      if (!result.correct) {
        gap = { at: result.total }; draw(); const short = result.gaps[0].direction === 'short';
        if (short) rocketArt.classList.add('is-sputter'); RR.sound.play(short ? 'short' : 'over');
        if (!RR.reduced()) await clock.tween(420, t => { tilt = Math.sin(t * 16) * 7 * (1 - t); place(); }); tilt = 0; place();
      } else await board(combo);
      flying = false;
    }
    async function board(combo) {
      const land = Math.min(3, combo + (opts.firstTry ? 1 : 0)); RR.sound.play('land', land); fx.add('star', X(D), geo.rail - geo.rb * .6, 10 + 6 * land, { spread: 210, up: 60, g: 260, size: 13, life: 1000 });
      const who = opts.alien || opts.bossAlien; if (!who) return;
      let a = alien;
      if (!a) { a = h('div.alien-wrap', null, RR.art('alien-' + who)); a.style.width = Math.max(46, geo.ms * .5) + 'px'; stage.append(a); geo.ax = X(D) - geo.ms * .25; geo.ay = -70; }
      a.dataset.gone = 1; a.firstChild.classList.add('is-happy');
      const tx = X(D) + geo.rw * .1, ty = geo.rail - geo.rb * .95;
      if (!RR.reduced()) await clock.tween(560, t => { a.style.transform = `translate(${geo.ax + (tx - geo.ax) * t}px,${geo.ay + (ty - geo.ay) * t - Math.sin(t * Math.PI) * 44}px) rotate(${t * 360}deg) scale(${1 - .35 * t})`; });
      a.remove(); RR.artInto(rocketArt, '.rk-passenger', 'alien-' + who, 'is-happy');
      if (!RR.reduced()) { fx.add('spark', X(D), geo.rail - geo.rb, 14, { spread: 170, size: 12, life: 700 }); clock.tween(1500, t => { const k = (t * 3) % 1; lift = Math.sin(k * Math.PI) * geo.rw * .3 * (1 - t * .5); squash = k < .12 || k > .9 ? .88 : 1.06; tilt = Math.sin(t * 9.4) * 9; if (t === 1) { lift = tilt = 0; squash = 1; } place(); }); }
    }

    const squares = result => {
      const n = result.gaps[0].value, over = result.gaps[0].direction === 'over';
      return h('ol.squares' + (over ? '.solid' : '.hollow'), { 'aria-hidden': 'true' }, Array.from({ length: n }, (_, i) => h('li', null, String(i + 1))));
    };
    function report(result, feedback, tag) {
      const over = result.gaps[0].direction === 'over', set = tank;
      if (result.correct) return [h('div.rep-line.hit', null, h('span.tick', null, RR.icon('check')), RR.p('b.big-sum', result.equation))];
      const out = [h('div.rep-line', null, RR.p('b.big-sum.sum-line', result.equation), h('span.gap-chip', null, over ? RR.icon('left') : null, h('span', null, result.gaps[0].label), over ? null : RR.icon('right')))];
      if (tag === 'off_by_one') {
        const first = cells[set[0]], end = result.total, chips = []; for (let v = first; v <= Math.max(end, D); v++) chips.push(h('li' + (v === first ? '.first' : '') + (v === D ? '.goal' : '') + (v > end ? '.missing' : v > D ? '.extra' : ''), { style: `--d:${(v - first) * 160}ms` }, String(v)));
        out.push(h('ol.count-on', { 'aria-hidden': 'true' }, chips), h('p.fb', null, feedback + ' ' + RR.t('countOn', { first })));
      } else { out.push(squares(result)); if (feedback) out.push(h('p.fb', null, feedback)); }
      return out;
    }

    layout(); const ro = new ResizeObserver(() => layout()); ro.observe(stage);
    return {
      getSetting: () => ({ cells: tank.slice() }), ready: () => tank.length > 0,
      key: () => tank.slice().sort().join(),
      setLocked(v) { locked = v; btns.forEach(b => v ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled')); },
      fly, report, toggle, buttons: btns, fx, clock,
      prompt: () => h('div.pic-prompt', null, h('span.pp', { 'aria-hidden': 'true' }, RR.art('rocket'), RR.icon('right'), h('span.pp-moon', null, RR.art('moon'), h('b', null, String(D)))), RR.p('p', RR.t('promptFuel', { distance: D }))),
      showHint(hint) { if (hint.level === 1) { dots = ticks = true; btns.forEach((b, i) => { b.classList.add('dotty'); b.querySelector('svg').replaceWith(cellArt(cells[i], true)); if (tank.includes(i)) b.querySelector('svg').classList.add('is-loaded'); }); draw(); } },
      number(n) { if (btns[n - 1]) { btns[n - 1].focus({ preventScroll: true }); toggle(n - 1); } },
      glow(part) { bin.classList.toggle('glow', part === 'set'); },
      destroy() { ro.disconnect(); clock.destroy(); }
    };
  }

  /* ---------- picture demo (no reading needed) ---------- */
  function demo(host, opts) {
    host.append(h('div.stage', { 'data-slot': 'stage', 'aria-hidden': 'true' }), h('div', { 'data-slot': 'controls', inert: true, 'aria-hidden': 'true' }));
    const params = { distance: 3, cells: [1, 2, 4] }, hd = render(host, params, { support: ['dots', 'track'], trackMax: 5, alien: 2, quiet: true });
    const lever = h('span.demo-lever', { 'aria-hidden': 'true' }, RR.art('lever')), hand = h('div.hand', { 'aria-hidden': 'true' }, RR.art('ghost-hand')); host.append(lever, hand);
    const at = async el => {
      const a = host.getBoundingClientRect(), r = el.getBoundingClientRect(), x = r.left - a.left + r.width / 2 - 16, y = r.top - a.top + r.height * .55; hand.style.opacity = 1;
      if (RR.reduced()) { hand.style.transform = `translate(${x}px,${y}px)`; return; }
      const p = hand._p || { x: a.width - 40, y: a.height - 20 }; await hd.clock.tween(650, t => { hand.style.transform = `translate(${p.x + (x - p.x) * t}px,${p.y + (y - p.y) * t}px)`; }, RR.ease.inOut); hand._p = { x, y };
      await hd.clock.tween(240, t => { hand.style.scale = 1 - .18 * Math.sin(t * Math.PI); });
    };
    return {
      steps: [
        { text: RR.t('demoFuel1'), run: async () => { await hd.clock.wait(500); await at(hd.buttons[1]); hd.toggle(1); await hd.clock.wait(600); await at(hd.buttons[0]); hd.toggle(0); await hd.clock.wait(700); } },
        { text: RR.t('demoFuel2'), run: async () => { await at(lever); lever.firstChild.classList.add('is-pulled'); RR.sound.play('lever'); await hd.clock.wait(300); hand.style.opacity = 0; } },
        { text: RR.t('demoFuel3'), run: async () => { await hd.fly(evaluate(params, hd.getSetting())); await hd.clock.wait(900); } }
      ], destroy: hd.destroy
    };
  }

  /* ---------- worked example: make a ten, in pictures ---------- */
  function example(host, ex, step) {
    const [a, b] = ex.params.cells, need = 10 - a, tenWay = ex.params.cells.length === 2 && a < 10 && b > need, S = 22; let s = '';
    const dot = (x, y, c) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}" stroke="#16363A" stroke-width="2"/>`;
    const frame = (x, y) => { let o = ''; for (let i = 0; i < 10; i++) o += `<rect x="${x + (i % 5) * S}" y="${y + (i > 4 ? S : 0)}" width="${S}" height="${S}" fill="#0F3236" stroke="#BFD9CF" stroke-width="1.5"/>`; return o; };
    const at = (x, y, i) => [x + (i % 5) * S + S / 2, y + (i > 4 ? S : 0) + S / 2], num = (x, v, c) => `<text x="${x}" y="24" font-size="24" font-weight="800" fill="${c || '#FFF4DE'}">${RR.esc(v)}</text>`;
    s += frame(14, 38) + frame(176, 38);
    for (let i = 0; i < a; i++) s += dot(...at(14, 38, i), '#8CCB3F');
    const moved = tenWay && step >= 2;
    for (let i = 0; i < b; i++) {
      if (tenWay && i < need) { const p = moved ? at(14, 38, a + i) : at(176, 38, i); s += dot(...p, step >= 1 ? '#FFC94A' : '#FF9A82'); }
      else { const p = at(176, 38, i); s += dot(...p, '#FF9A82'); }
    }
    if (!tenWay || step === 0) s += num(69, a) + num(150, '+') + num(231, b);
    else if (step === 1) s += num(69, a) + num(198, need, '#FFC94A') + num(231, '+', '#BFD9CF') + num(264, b - need, '#FF9A82') + `<path d="M${176 + need * S} 32v56" stroke="#FFF4DE" stroke-width="3" stroke-dasharray="4 4"/>`;
    else if (step === 2) s += num(69, 10, '#FFC94A') + num(231, b - need, '#FF9A82') + `<path d="M170 60h-32m10-8l-10 8 10 8" fill="none" stroke="#FFC94A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    else s += num(69, 10, '#FFC94A') + num(150, '+') + num(231, b - need, '#FF9A82') + `<rect x="98" y="92" width="104" height="36" rx="18" fill="#FFF9EA"/><text x="150" y="118" font-size="24" font-weight="800" fill="#16363A">= ${RR.esc(a + b)}</text>`;
    host.innerHTML = `<svg viewBox="0 0 300 134" class="ex-art" aria-hidden="true">${s}</svg>`;
  }

  RR.registerPuzzleType({
    type: 'fuel-sum', tags: ['biggest_only', 'all_cells', 'off_by_one'], support: ['dots', 'track', 'tenFrame'], needsTicksAfterLaunch: true, pictureDemo: true,
    validate, validateRules, validateExample, evaluate, describe, render, demo, example, groups,
    getAnswer: params => ({ cells: (groups(params)[0] || []).slice() }),
    hint: (goal, level) => level === 1 ? { level, text: goal.hint1, visual: 'dots' } : { level, text: goal.example.lines.join(' '), visual: 'example', steps: goal.example.lines },
    feedback: (planet, tag) => planet.feedback[tag] || '',
    missText: (params, r) => describe(params, null, r),
    hitText: (params, r) => RR.t('hitFuel', { sum: r.equation.split(' = ')[0], distance: params.distance }),
    explain: () => ''
  });
})(typeof window !== 'undefined' ? window : globalThis);
