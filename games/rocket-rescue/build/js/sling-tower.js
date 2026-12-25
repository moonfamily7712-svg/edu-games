/* The pirates' tower: building it from blocks, and knocking it down.
   Everything is measured in block units (20 to a grid step), y upwards, x from the middle of the foot. place() scales the whole
   group, so a new screen size never disturbs a tower that is falling. Only transforms and opacity change while things move. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h;
  const { STOREY, PIRATE, CAPTAIN } = RR.sling.UNITS;
  const FLOOR = 50, EDGE = 92, STEP = 1 / 90; // top of the rock, half its width, one step of the physics in seconds
  const GRAVITY = 420, DRIFT = 34;            // near the rock things fall slowly; beyond its edge they float away
  const rnd = (a, b) => a + Math.random() * (b - a);

  // The two sides of a storey, from the bottom up: [block, material, height]. Every column is 120 high
  const COLUMNS = [
    [['cube', 'tin', 40], ['post', 'biscuit', 80]],
    [['post', 'tin', 80], ['cube', 'biscuit', 40]],
    [['cube', 'biscuit', 40], ['cube', 'tin', 40], ['cube', 'biscuit', 40]],
    [['cube', 'biscuit', 40], ['post', 'tin', 80]]
  ];
  const WIDTH = { cube: 40, post: 20, plank: 160 };

  // options: clock, fx (or null), onTop: 'pirate-1' or 'captain', aliens: one name for each cage from the bottom, look: a number
  RR.makeTower = (layer, { clock, onTop, aliens, look = 0, onSound = () => {}, onPuff = () => {} }) => {
    const captain = onTop === 'captain';
    const root = h('div.tw', { 'aria-hidden': 'true' }), body = h('div.tw-body');
    let pieces = [], fallen = false, floating = null, running = null;

    function piece(art, x, y, w, ht, extra = {}) {
      const el = h('div.tw-piece', { style: `width:${w}px;height:${ht}px;margin:${-ht / 2}px 0 0 ${-w / 2}px` }, art);
      const p = { el, x, y, w, h: ht, a: 0, vx: 0, vy: 0, va: 0, sx: 1, sy: 1, alpha: 1, free: false, off: false, age: 0, ...extra };
      show(p);
      return p;
    }
    function show(p) {
      const size = p.sx !== 1 || p.sy !== 1 ? ` scale(${p.sx},${p.sy})` : '';
      p.el.style.transform = `translate3d(${p.x}px,${-p.y}px,0) rotate(${p.a}deg)${size}`;
      if (p.alpha !== p.shown) p.el.style.opacity = p.shown = p.alpha;
    }
    const block = (kind, material, x, y, ht, storey) => piece(RR.art(`block-${kind}-${material}`), x, y, WIDTH[kind], ht, { block: true, storey });

    /* ---------- building ---------- */
    root.append(h('div.tw-rock', null, RR.art('tower-rock')), body);
    layer.append(root);
    pieces.push(block('plank', 'tin', 0, 60, 20, -1));
    aliens.forEach((alien, k) => {
      const base = 70 + STOREY * k, art = RR.art('cage'), columns = COLUMNS[(look + k) % COLUMNS.length];
      RR.artInto(art, '.cg-slot', alien);
      pieces.push(piece(art, 0, base + 60, 120, 120, { cage: true, storey: k }));
      [-1, 1].forEach(side => {
        let y = base;
        columns.forEach(([kind, material, ht]) => { pieces.push(block(kind, material, side * 70, y + ht / 2, ht, k)); y += ht; });
      });
      pieces.push(block('plank', 'biscuit', 0, base + 130, 20, k));
    });
    const headY = 64 + STOREY * aliens.length;
    const boss = captain ? piece(RR.art('captain'), 0, headY + CAPTAIN * .43, CAPTAIN, CAPTAIN * 300 / 320, { boss: true })
      : piece(RR.art(onTop), 0, headY + PIRATE * 1.125 / 2, PIRATE, PIRATE * 1.125, { boss: true });
    if (!captain && look % 2) pieces.push(piece(RR.art('tower-flag'), look % 4 === 1 ? 66 : -58, headY + 34, 50, 60, { block: true, storey: 0, light: true }));
    pieces.push(boss);
    body.append(...pieces.map(p => p.el));

    /* ---------- faces ---------- */
    const bossArt = boss.el.firstChild;
    function face(state, on = bossArt) {
      on.classList.remove('is-giggle', 'is-surprised', 'is-floating', 'is-pout', 'is-broom');
      if (state) { void on.getBoundingClientRect(); on.classList.add(state); }
    }

    /* ---------- small moves of the whole tower ---------- */
    const lean = a => { body.style.transform = a ? `translate3d(0,0,0) rotate(${a}deg)` : ''; };
    // It gets out of the way of a shot that flies past, then rocks until it is still. how: 'left', 'right', 'hop' or 'duck'
    async function dodge(how) {
      if (RR.reduced()) return;
      const pose = {
        left: k => `rotate(${-9 * k}deg)`, right: k => `rotate(${9 * k}deg)`,
        hop: k => `translate3d(0,${-64 * k}px,0) rotate(${3 * k}deg)`, duck: k => `scale(${1 + .16 * k},${1 - .46 * k})`
      }[how];
      await clock.tween(150, k => { body.style.transform = pose(RR.ease.out(k)); });
      await clock.tween(120, () => {});
      await clock.tween(900, k => { body.style.transform = how === 'hop' ? pose(Math.abs(Math.cos(k * 7.85)) * (1 - k) ** 1.6) : pose(Math.cos(k * 14) * (1 - k) ** 2); });
      body.style.transform = '';
    }

    /* ---------- falling ---------- */
    // Half the height of a turned block: how far its middle stays above the floor
    const depth = p => { const r = p.a * Math.PI / 180; return Math.abs(Math.sin(r)) * p.w / 2 + Math.abs(Math.cos(r)) * p.h / 2; };
    function step(p, dt) {
      p.age += dt;
      p.vy -= (p.off ? DRIFT : p.g || GRAVITY) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.va * dt;
      if (!p.off && Math.abs(p.x) > EDGE + 14) { // over the edge: space takes it
        p.off = true;
        p.vy *= .45;
        p.vx = p.vx * .7 + Math.sign(p.x) * 24;
        p.va *= .55;
      }
      if (p.off) {
        p.alpha = Math.max(0, p.alpha - dt * .62);
        return;
      }
      const under = FLOOR + depth(p) - p.y;
      if (under <= 0) return;
      p.y += under;
      const hard = -p.vy;
      if (hard > 90) { if (!p.knocks) onPuff(p.x, FLOOR, 2); p.knocks = (p.knocks || 0) + 1; }
      p.vy = hard > 46 ? hard * (p.bounce || .42) : 0;
      p.vx *= .72;
      // it tips over onto its nearest flat side
      const flat = Math.round(p.a / 90) * 90, turn = flat - p.a;
      p.va = p.vy ? p.va * -.35 + turn * 3.2 : turn * 9;
      if (!p.vy && Math.abs(turn) < 2 && Math.abs(p.vx) < 14) { p.a = flat; p.y = FLOOR + depth(p); p.vx = p.va = 0; p.free = false; p.rest = true; }
    }
    // One task moves every loose piece, in small equal steps, so the result does not depend on the frame rate
    function run() {
      if (running) return;
      let left = 0;
      running = clock.every(dt => {
        left = Math.min(left + dt / 1000, 1.2);
        while (left >= STEP) { left -= STEP; pieces.forEach(p => { if (p.free) step(p, STEP); }); }
        let any = false;
        pieces.forEach(p => { if (p.free) { show(p); any = true; if (p.off && !p.alpha) { p.free = false; p.el.hidden = true; } } });
        if (floating) any = float(dt / 1000) || any;
        if (!any) { running = null; return false; }
        return undefined;
      });
    }
    const kick = (p, vx, vy, va) => { Object.assign(p, { vx, vy, va, free: true, rest: false }); run(); };

    // In his bubble the pirate sails up and away, waving
    function float(dt) {
      const f = floating;
      f.t += dt;
      f.vy += (Math.min(120, 26 + f.t * 34) - f.vy) * Math.min(1, dt * 2.4);
      f.vx += (Math.sin(f.t * 1.7) * 16 + f.side * 13 - f.vx) * Math.min(1, dt * 2);
      boss.x += f.vx * dt;
      boss.y += f.vy * dt;
      boss.a += (Math.sin(f.t * 1.9) * 7 - boss.a) * Math.min(1, dt * 3);
      boss.sx = boss.sy = 1.12 * (f.t < .42 ? RR.ease.back(Math.min(1, f.t / .3)) * .35 + .65 : 1);
      if (f.t > 2.4) boss.alpha = Math.max(0, boss.alpha - dt * .5);
      show(boss);
      if (boss.alpha) return true;
      floating = null;
      boss.el.hidden = true;
      return false;
    }

    const later = (ms, fn) => clock.wait(ms).then(fn);
    const loose = p => p.block && !p.free && !p.rest && !p.off;

    // A pirate's tower: everything goes. way: 1 when the shot pushes to the right, -1 to the left
    async function topple(way) {
      fallen = true;
      face('is-surprised');
      const blocks = pieces.filter(p => p.block), cage = pieces.find(p => p.cage), plank = blocks.filter(p => p.w > 100);
      const near = blocks.filter(p => p.x * way < -20).sort((a, b) => a.y - b.y), far = blocks.filter(p => p.x * way > 20).sort((a, b) => b.y - a.y);
      // the whole thing tips first, faster and faster, while blocks are knocked out of it one by one
      let tilt = 0;
      clock.tween(300, k => {
        const now = way * 13 * k * k, turn = (now - tilt) * Math.PI / 180;
        tilt = now;
        pieces.forEach(p => {
          if (p.free || p.cage) return;
          const dx = p.x, dy = p.y - FLOOR;
          p.x += dy * turn;
          p.y -= dx * turn;
          p.a += turn * 57.3;
          show(p);
        });
      });
      near.forEach((p, i) => later(i * 55, () => kick(p, way * rnd(-70, 10) - way * i * 14, rnd(130, 240) + i * 25, -way * rnd(160, 420))));
      later(110, () => {
        onSound('topple');
        plank.filter(p => p.y > 100).forEach(p => kick(p, way * rnd(60, 110), rnd(210, 260), way * rnd(150, 230)));
        kick(boss, way * rnd(20, 40), 330, way * 120);
        boss.g = 330;
      });
      far.forEach((p, i) => later(210 + i * 80, () => { if (loose(p)) kick(p, way * rnd(90, 190), rnd(120, 230), way * rnd(140, 380)); }));
      later(330, () => {
        plank.filter(p => p.y <= 100).forEach(p => { if (loose(p)) kick(p, way * rnd(80, 130), rnd(110, 150), way * rnd(40, 90)); });
        cage.a = 0;
        cage.bounce = .3;
        kick(cage, 0, 60, 0);
      });
      await clock.wait(620);
      boss.free = false;
      onSound('bubble');
      face('is-floating');
      floating = { t: 0, vx: boss.vx * .5, vy: Math.max(20, boss.vy * .4), side: way };
      run();
      await clock.wait(430);
      cage.free = false;
      Object.assign(cage, { x: 0, y: FLOOR + 60, a: 0 });
      await release(cage);
    }

    // The cage springs open and the alien hops onto its roof, dancing
    async function release(cage) {
      open(cage);
      onSound('open');
      onPuff(cage.x, cage.y, 6, 'star');
      const alien = freeAlien(cage);
      const from = cage.y, to = cage.y + 60 + alien.h * .44;
      clock.tween(260, k => { cage.sy = 1 - .16 * Math.sin(k * Math.PI); cage.sx = 1 + .1 * Math.sin(k * Math.PI); show(cage); });
      await clock.tween(520, k => {
        alien.y = from + (to - from) * k + Math.sin(k * Math.PI) * 74;
        alien.x = Math.sin(k * Math.PI) * 30;
        alien.a = 360 * RR.ease.inOut(k);
        alien.sx = alien.sy = .62 + .38 * k;
        show(alien);
      });
      alien.a = 0;
      onSound('land');
      dance(alien, to);
    }
    function dance(alien, floor) {
      clock.tween(1500, k => {
        const hop = Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k * .6), press = hop < .16 ? 1 - hop / .16 : 0;
        alien.y = floor + hop * 34;
        alien.sx = 1 + press * .1 * (1 - k);
        alien.sy = 1 - press * .13 * (1 - k);
        alien.a = Math.sin(k * Math.PI * 6) * 7 * (1 - k);
        show(alien);
      });
    }
    function open(cage) {
      const art = cage.el.firstChild;
      art.classList.add('is-open');
      art.querySelector('.cg-slot').replaceChildren();
    }
    function freeAlien(cage) {
      const size = 108, alien = piece(RR.art(aliens[cage.storey], 'is-happy'), cage.x, cage.y, size, size, { alien: true });
      pieces.push(alien);
      body.append(alien.el);
      return alien;
    }

    // The captain's fort, one floor: its blocks fly, the cage opens, and everything above drops down one floor
    async function dropStorey(way) {
      face('is-surprised');
      const low = pieces.filter(p => (p.storey === 0 && !(p.block && p.w > 100)) || p.storey === -1), cage = low.find(p => p.cage), high = pieces.filter(p => !low.includes(p));
      const gone = low.filter(p => p.block).sort((a, b) => a.x * way - b.x * way || a.y - b.y);
      gone.forEach((p, i) => later(i * 48, () => kick(p, way * rnd(150, 290), rnd(60, 210), way * rnd(160, 420))));
      open(cage);
      onSound('topple');
      const alien = freeAlien(cage);
      kick(cage, way * 215, 130, way * 150);
      const x0 = alien.x, y0 = alien.y;
      clock.tween(900, k => { // up and out of sight; he turns up beside the sling
        alien.x = x0 - way * 170 * RR.ease.out(k);
        alien.y = y0 + 620 * k - 170 * k * k;
        alien.a = -way * 420 * k;
        alien.alpha = k > .8 ? (1 - k) / .2 : 1;
        show(alien);
      }).then(() => { alien.el.hidden = true; });
      await clock.wait(120);
      const from = high.map(p => p.y), shift = high.map((p, i) => ({ p, y: from[i], lag: (p.y - 200) * .0001 }));
      await clock.tween(330, k => shift.forEach(({ p, y, lag }) => { p.y = y - STOREY * Math.max(0, Math.min(1, (k - lag) / (1 - lag))) ** 2; show(p); }));
      onSound('thud');
      onPuff(-70, FLOOR, 5);
      onPuff(70, FLOOR, 5);
      await clock.tween(520, k => {
        shift.forEach(({ p, y }) => {
          p.y = y - STOREY + Math.abs(Math.sin(k * Math.PI * 2)) * (p.boss ? 40 : 12) * (1 - k) ** 1.5;
          show(p);
        });
        lean(Math.sin(k * 14) * 2.6 * (1 - k));
      });
      lean(0);
      shift.forEach(({ p, y }) => { p.y = y - STOREY; show(p); });
      face('is-pout');
    }
    /* ---------- after the fall of a pirate's tower, without watching it ---------- */
    function settle() {
      fallen = true;
      const cage = pieces.find(p => p.cage);
      pieces.filter(p => p.block).forEach(p => { p.el.hidden = true; });
      const rubble = piece(RR.art('rubble'), 0, FLOOR + 30, 160, 70);
      body.prepend(rubble.el);
      Object.assign(cage, { x: 0, y: FLOOR + 60, a: 0 });
      show(cage);
      open(cage);
      const alien = freeAlien(cage);
      alien.y = cage.y + 60 + alien.h * .44;
      show(alien);
      Object.assign(boss, { x: 96, y: FLOOR + 262, a: 0 });
      face('is-floating');
      show(boss);
    }
    return {
      el: root, face, dodge, topple, dropStorey, settle,
      get fallen() { return fallen; },
      place(t) { root.style.transform = `translate3d(${t.x}px,${t.y}px,0) scale(${t.s})`; },
      visible(on, quick) { root.classList.toggle('away', !on); root.classList.toggle('quick', !!quick); },
      // from a point in block units to the scene
      toScene: (t, x, y) => ({ x: t.x + x * t.s, y: t.y - y * t.s }),
      get headY() { return boss.y + boss.h * .5; }
    };
  };
})(window);
