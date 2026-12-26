/* Castle Smash, the scene: ice castle, sling, flying star fruit, melting ice. All drawn from numbers; no maths is decided here.
   The show after a right answer is one function of time (pose), so it can be ended at any moment and always ends in the same picture. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t;
  const GAP = 350, FLY = 300, MELT = 300, SLIDE = 300; // ms: between two hits, in the air, one bit of melting, the alien's way down
  const f1 = n => Math.round(n * 10) / 10;

  /* ---------- the castle: boxes of ice, 300 wide and 240 high, standing on y = 232 ---------- */
  // Every castle looks the same whatever the question, so that nothing about the answer can be read from it
  const PLAIN = { boxes: [[70, 108, 160, 124], [112, 72, 76, 40], [14, 76, 62, 156], [224, 76, 62, 156]], top: 62, window: [150, 168], hats: [[45, 76, 80], [255, 76, 80]], seat: 62 };
  const FLOORS = [[14, 166, 272, 66], [48, 100, 204, 66], [84, 34, 132, 66]];
  // Captain Grumpy's castle: one floor less for each alien that is free
  const big = left => { const boxes = FLOORS.slice(0, left), [, y] = boxes[left - 1]; return { boxes, top: y - 10, melt: y + 66, window: [150, y + 38], windows: boxes.slice(0, -1).map(([, v]) => [150, v + 38]), hats: [], seat: y - 10 }; };

  const block = (x, y, w, ht, n) => `<rect x="${f1(x + 1)}" y="${f1(y + 1)}" width="${f1(w - 2)}" height="${f1(ht - 2)}" rx="5" class="cs-ice i${n}"/><path d="M${f1(x + 6)} ${f1(y + 5.5)}H${f1(x + Math.min(w - 8, 17))}" class="cs-shine"/>`;
  function wall([x, y, w, ht], seed) {
    const rows = Math.round(ht / 21), high = ht / rows, cols = Math.max(2, Math.round(w / 31)), wide = w / cols;
    let out = '';
    for (let k = 0; k < cols; k += 2) out += block(x + k * wide + (cols % 2 ? 0 : wide / 2), y - 10, wide, 13, 1); // battlements
    for (let r = 0; r < rows; r++) {
      const off = r % 2 ? wide / 2 : 0;
      for (let k = r % 2 ? -1 : 0; k < cols; k++) {
        const a = Math.max(x, x + off + k * wide), b = Math.min(x + w, x + off + (k + 1) * wide);
        if (b - a > 3) out += block(a, y + r * high, b - a, high, ((k + 1) * 7 + r * 5 + seed) % 3 + 1);
      }
    }
    return out;
  }
  const windowAt = ([x, y], s = 1) => `<path d="M${x - 23 * s} ${y + 26 * s}V${y - 6 * s}A${23 * s} ${23 * s} 0 0 1 ${x + 23 * s} ${y - 6 * s}V${y + 26 * s}Z" class="cs-window"/>`;
  const pane = ([x, y]) => `<path d="M${x - 23} ${y + 26}V${y - 6}A23 23 0 0 1 ${x + 23} ${y - 6}V${y + 26}Z" class="cs-pane"/><path d="M${x - 12} ${y - 10}L${x - 2} ${y - 22}M${x - 13} ${y + 4}L${x + 9} ${y - 20}" class="cs-glint"/>`;
  const hat = ([x, y, w], i) => `<g class="cs-hat" data-i="${i}"><path d="M${x} ${y - 52}V${y - 72}" class="cs-pole"/><path d="M${x} ${y - 73}L${x + 24} ${y - 65}L${x} ${y - 56}Z" class="cs-flag"/><path d="M${x + 8} ${y - 69.500}l1.600 3.100 3.500.4-2.600 2.300.7 3.400-3.200-1.700-3.100 1.700.6-3.400-2.500-2.300 3.400-.4Z" fill="#fff"/><path d="M${x - w / 2} ${y - 4}Q${x - 6} ${y - 24} ${x} ${y - 54}Q${x + 6} ${y - 24} ${x + w / 2} ${y - 4}Q${x} ${y + 6} ${x - w / 2} ${y - 4}Z" class="cs-roof"/><path d="M${x - 16} ${y - 13}Q${x - 4} ${y - 26} ${x - 3} ${y - 38}" class="cs-roof-shine"/></g>`;
  // The edge where the ice melts: a wet wave with drops, always the same
  const wave = y => { let d = `M0 ${f1(y - 6)}H300V${f1(y + 4)}`; for (let x = 300, i = 0; x > 0; x -= 20, i++) d += `q-5 ${[9, 4, 14, 6, 11][i % 5]} -10 0q-5 ${-[3, 5, 2][i % 3]} -10 0`; return d + 'Z'; };
  let made = 0;
  function castle(plan) {
    const id = 'cs-cut-' + (++made), id2 = 'cs-shape-' + made, base = plan.melt || 232;
    const el = document.createElementNS(RR.NS, 'svg');
    el.setAttribute('viewBox', '0 0 300 240');
    el.setAttribute('class', 'cs-castle');
    const last = plan.boxes.length - 1, own = plan.melt ? [plan.boxes[last]] : plan.boxes, rest = plan.melt ? plan.boxes.slice(0, last) : [];
    const shape = own.map(([x, y, w, ht]) => `<rect x="${x}" y="${y - 12}" width="${w}" height="${ht + 12}" rx="4"/>`).join('');
    el.innerHTML = `<defs><clipPath id="${id}"><rect x="-10" y="-90" width="320" height="400"/></clipPath><clipPath id="${id2}">${shape}</clipPath></defs>
      <ellipse cx="150" cy="233" rx="148" ry="9" class="cs-snow"/>${rest.map(wall).join('')}${(plan.windows || []).map(p => windowAt(p)).join('')}
      <g clip-path="url(#${id})">${own.map(wall).join('')}${windowAt(plan.window)}<g clip-path="url(#${id2})"><path class="cs-wet"/></g></g>
      <ellipse class="cs-puddle" cx="150" cy="${base}" rx="0" ry="0"/>${plan.hats.map(hat).join('')}`;
    const cutRect = el.querySelector('clipPath rect'), wet = el.querySelector('.cs-wet'), hats = [...el.querySelectorAll('.cs-hat')], puddle = el.querySelector('.cs-puddle');
    const over = document.createElementNS(RR.NS, 'svg'); // the frozen window lies over the alien
    over.setAttribute('viewBox', '0 0 300 240');
    over.setAttribute('class', 'cs-castle');
    over.innerHTML = pane(plan.window) + (plan.windows || []).map(pane).join('');
    return {
      el, over, plan, base,
      // part: how much of it has melted, to scale. least: what is left stays at least this high. Returns the height of the ice now
      cut(part, least = 0) {
        const y = Math.min(plan.top + (base - plan.top) * part, base - (part < 1 ? least : 0));
        el.classList.toggle('rest', !!least && y > base - 14);
        cutRect.setAttribute('y', f1(part ? y : -90));
        wet.setAttribute('d', part && part < 1 ? wave(y) : '');
        hats.forEach((e, i) => { const [, top] = plan.hats[i], down = Math.max(0, Math.min(base + 2, y) - top + (part ? 2 : 0)); e.setAttribute('transform', `translate(0 ${f1(down)})`); });
        const r = plan.melt ? 0 : Math.min(1, part * 1.2);
        puddle.setAttribute('rx', f1(118 * r));
        puddle.setAttribute('ry', f1(6 * r));
        over.firstChild.style.opacity = over.children[1].style.opacity = part && y > plan.window[1] - 30 ? 0 : '';
        return y;
      }
    };
  }

  const basket = (text = '10') => {
    const el = h('div.cs-basket');
    el.innerHTML = '<svg viewBox="0 0 60 56" aria-hidden="true" focusable="false"><g stroke="#8A4E1C" stroke-width="2.500" stroke-linejoin="round"><path d="M17 8l3 6 6.500.8-4.800 4.400 1.300 6.500-6-3.200-6 3.200 1.300-6.500L7.500 14.800l6.500-.8Z" fill="#FFC94A"/><path d="M42 7l3 6 6.500.8-4.800 4.400 1.300 6.500-6-3.200-6 3.200 1.300-6.500-4.800-4.400 6.500-.8Z" fill="#FFD977"/><path d="M30 3l3 6 6.500.8-4.800 4.400 1.300 6.500-6-3.200-6 3.200 1.300-6.500-4.800-4.400 6.500-.8Z" fill="#FFE98A"/><path d="M4 22H56L50 52Q30 57 10 52Z" fill="#D98A4B"/><path d="M4 22H56V28H4Z" fill="#B96A31"/></g><text x="30" y="46" text-anchor="middle">' + text + '</text></svg>';
    return el;
  };

  /* ---------- the scene ----------
     o: { alien, boss: null, 'captain' or 'hugsby', left: floors that still stand, trio, freed, sign: words on the board before the answer, hits, melted: (hit) => words on the board, end: words at the end,
          crew: aliens already free, done,
          for the throw dials: plates: { castle, throw } numbers beside the castle and the sling, cloud: the castle's number is hidden, veil: the clouds stay to the end, also over the ice that is left, held: 0 to 1 already melted, heldSign: words on the board then } */
  RR.castleArt = { basket };
  RR.castleArt.scene = (stage, o) => {
    const clock = RR.makeClock(), ice = castle(o.boss === 'captain' ? big(o.left) : PLAIN);
    let { hits } = o, show = null, held = o.held || 0; // show: what is being thrown now, { from, slide, fly, count }. held: melted and at rest
    const land = h('div.cs-land'), hold = h('div.cs-hold', null, ice.el);
    const alien = h('div.cs-alien', null, RR.art('alien-' + o.alien)), waiting = (ice.plan.windows || []).map((p, i) => h('div.cs-alien', null, RR.art('alien-' + o.trio[2 - i])));
    const sling = h('div.cs-sling', null, RR.art('sling')), loaded = h('div.cs-fruit.loaded', null, RR.angleArt.fruit()), air = h('div.cs-air');
    const board = h('div.cs-board', null), boss = o.boss ? h('div.cs-boss', null, RR.art(o.boss === 'captain' ? 'captain' : 'octopus')) : null;
    const crew = h('div.cs-crew', null, o.crew.slice(-3).map((a, i) => h('span', { style: `--dl:${-i * .5}s` }, RR.art('alien-' + a, 'is-happy'))));
    const plate = o.plates ? { castle: h('div.cs-plate.castle' + (o.cloud ? '.cloudy' : ''), null, o.plates.castle), throw: h('div.cs-plate.throw', null, o.plates.throw) } : null;
    const clouds = o.cloud && !o.done && (o.veil || !held) ? h('div.cs-clouds', null, [0, 1, 2].map(() => RR.art('cloud'))) : null, card = h('div.cs-card-slot', { hidden: true });
    const layer = h('div.cs-world', { 'aria-hidden': 'true' }, land, crew, boss, hold, ...waiting, alien, ice.over, clouds, sling, loaded, air, plate && plate.castle, plate && plate.throw, board, card);
    stage.append(layer);
    const fx = RR.makeFx(stage, clock);
    if (o.boss === 'hugsby') [1, 2, 3].forEach(i => { const svg = boss.firstChild; if (i > o.freed) RR.artInto(svg, '.oc-slot-' + i, 'alien-' + o.trio[i - 1]); else svg.querySelector('.oc-hold-' + i).classList.add('free'); });
    if (o.veil && held) alien.classList.add('front'); // it sits on the clouds, so that nobody sees how much ice is under them
    let W = 0, H = 0, box = null, look = o.done ? 1 : 0, now = o.done ? Infinity : 0;

    const say = (small, large) => { board.replaceChildren(...[small && h('small', null, small), large && h('b', null, large)].filter(Boolean)); board.hidden = !small && !large; };
    const place = (e, x, y, w, more = '') => { e.style.cssText = `width:${f1(w)}px;transform:translate(${f1(x)}px,${f1(y)}px)${more}`; };
    const at = (x, y = 0) => [box.x + x * box.k, box.y + y * box.k]; // from the castle's own measure to the stage

    function layout() {
      W = stage.clientWidth;
      H = stage.clientHeight;
      if (!W || !H) return;
      const ground = Math.max(20, H * .12), narrow = W < 520;
      const room = H - ground * .55 - 4, k = Math.min(room / (o.boss === 'captain' ? 306 : 238), W * (narrow ? .52 : .6) / 300);
      box = { k, x: W - 300 * k - W * (narrow ? .02 : .05), y: H - ground * .55 - 236 * k };
      land.style.height = ground + 'px';
      hold.style.cssText = ice.over.style.cssText = `left:${f1(box.x)}px;top:${f1(box.y)}px;width:${f1(300 * k)}px`;
      const s = Math.min(H * .42, W * .24, 210), sx = W * (narrow ? .19 : .17) - s / 2, sy = H - ground * .5 - s * .97;
      place(sling, sx, sy, s);
      box.from = [sx + s * .5, sy + s * .16];
      box.fruit = Math.max(24, s * .3);
      const c = Math.min(H * .17, W * .085, 74);
      const from = Math.max(3, sx + s * .92), fit = Math.floor((box.x + (o.boss === 'captain' ? 20 : 14) * k - from) / (c * .82));
      [...crew.children].forEach((e, i) => { e.hidden = i >= fit; });
      crew.style.cssText = `left:${f1(from)}px;bottom:${f1(ground * .35)}px;--w:${f1(c)}px`;
      if (plate) {
        plate.castle.style.cssText = `left:${f1(box.x + 4 * k)}px;bottom:${f1(ground * .18)}px`;
        plate.throw.style.cssText = `left:${f1(Math.max(3, sx - s * .04))}px;bottom:${f1(ground * .18)}px`;
      }
      if (clouds) { const cap = o.boss === 'captain', low = o.veil && held && !show, w = cap && !low ? 236 : 312; clouds.style.cssText = `left:${f1(box.x + (150 - w / 2) * k)}px;top:${f1(box.y + (low ? ice.base + 6 - w * .385 : cap ? ice.plan.top - 22 : 34) * k)}px;width:${f1(w * k)}px;height:${f1(w * .385 * k)}px`; }
      stage.classList.toggle('low', H < 190);
      fx.size();
      pose(now);
    }

    /* ---------- one moment of the show: ms since the throw began ---------- */
    let last, END;
    const landAt = i => (show ? show.fly : FLY) + i * GAP;
    const plan = list => { hits = list; last = hits.length - 1; END = landAt(last) + MELT + (show && !show.slide ? 120 : SLIDE); };
    plan(hits);
    function pose(ms) {
      if (!box) return;
      const resting = held > 0 && !show && now !== Infinity;
      if (resting) ms = 0;
      let part = show ? show.from : held, reached = -1;
      hits.forEach((hit, i) => {
        const k = (ms - landAt(i)) / (hits.length === 1 ? MELT * 1.6 : MELT);
        if (k < 0) return;
        const from = i ? hits[i - 1].part : show ? show.from : 0;
        part = from + (hit.part - from) * RR.ease.out(Math.min(1, k));
        reached = i;
      });
      if (look && now === Infinity) { part = 1; reached = last; }
      const y = ice.cut(part, o.plates && part ? 4 / box.k : 0), end = show && !show.slide ? 0 : Math.max(0, Math.min(1, (ms - (END - SLIDE)) / SLIDE)), k = box.k;
      // the alien rides down on the ice and slides off onto the snow
      const size = 58 * k, wx = ice.plan.window[0], wy = o.veil && resting ? ice.base : Math.max(ice.plan.window[1] + 27, Math.min(y + 4, ice.base)), [ax, ay] = at(wx, wy);
      const goal = [at(o.boss === 'captain' ? 64 : 112)[0], H - size * 1.75 - 2], e = RR.ease.inOut(end), grown = 1 + .75 * e;
      const jump = Math.sin(e * Math.PI) * size * .5;
      place(alien, ax - size / 2 + (goal[0] - ax + size / 2) * e, ay - size + (goal[1] - ay + size) * e - jump, size * grown, end > 0 && end < 1 ? ` rotate(${f1(Math.sin(end * Math.PI) * -16)}deg)` : '');
      const mood = part > 0 ? 'is-happy' : '';
      if (alien.dataset.mood !== mood) { alien.dataset.mood = mood; alien.firstChild.setAttribute('class', 'art ' + mood); }
      waiting.forEach((w, i) => { const [x, yy] = ice.plan.windows[i], p = at(x, yy + 27); place(w, p[0] - size / 2, p[1] - size, size); });
      if (o.boss === 'captain') { const w = 92 * k * 1.15, p = at(150, Math.min(y, ice.base) + 3); place(boss, p[0] - w / 2, p[1] - w * .93, w); }
      // Hugsby looks over the wall from behind and comes down with it
      if (o.boss === 'hugsby') { const w = 236 * k, p = at(150, Math.min(y + 92, 236)); place(boss, p[0] - w / 2, p[1] - w * .625, w); }
      loaded.hidden = ms > 0 || held > 0 && !!o.heldSign;
      const [lx, ly] = box.from;
      place(loaded, lx - box.fruit / 2, ly - box.fruit / 2, box.fruit);
      // what is in the air: tens in baskets, one basket for each ten; ones as single fruit
      const flying = ms > 0 && ms < Infinity ? hits.findIndex((hit, i) => hit.count && ms >= landAt(i) - FLY && ms < landAt(i)) : -1;
      if (flying !== air.at) {
        air.at = flying;
        const hit = hits[flying];
        air.replaceChildren(...(!hit ? [] : show && show.bundle ? [basket('')] : hit.count >= 10 ? Array.from({ length: hit.count / 10 }, () => basket()) : Array.from({ length: hit.count }, () => h('div.cs-fruit', null, RR.angleArt.fruit()))));
      }
      if (flying >= 0) {
        const q = (ms - landAt(flying) + FLY) / FLY, [tx, ty] = at(150, Math.max(y, ice.plan.top)), big = hits[flying].count >= 10 || !!(show && show.bundle), w = big ? box.fruit * 1.25 : box.fruit, n = air.children.length;
        [...air.children].forEach((e, i) => { const row = i % 5, up = Math.floor(i / 5), x = lx + (tx - lx) * q + (row - (Math.min(n, 5) - 1) / 2) * w * .72, yy = ly + (ty - ly) * q - Math.sin(q * Math.PI) * H * .2 - up * w * .7; place(e, x - w / 2, Math.max(-w * .3, yy - w / 2), w, big ? '' : ` rotate(${f1(q * 260)}deg)`); });
      }
      if (now === Infinity) say(o.end[0], o.end[1]);
      else if (show && show.bundle) say();
      else if (reached >= 0 && o.melted && show && show.count) say(...o.melted(hits[reached]));
      else if (o.heldSign && held > 0) say(...o.heldSign);
      else say(o.sign[0], o.sign[1]);
      // with the dials the exact part would tell what is left
      stage.dataset.part = o.plates && part > 0 && (part < 1 || o.veil && !look) ? 'some' : String(Math.round(part * 1000) / 1000);
    }

    /* ---------- throwing ---------- */
    // stop() ends the show at once, in its last picture
    let stop = null;
    /* Everything is thrown and the alien is free. With the dials: melt() throws the right number and leaves the rest standing, free() after it melts that rest;
       few() is one closed bundle that was not enough */
    const free = () => (held > 0 && o.heldSign ? run({ from: held, slide: true, fly: 0 }, [{ count: 0, part: 1 }]) : run({ from: 0, slide: true, fly: FLY, count: true }, o.hits));
    const melt = () => run({ from: 0, slide: false, fly: FLY, count: true }, o.hits);
    const few = part => run({ from: 0, slide: false, fly: FLY, bundle: true }, [{ count: 1, part }]);
    async function run(how, list) {
      show = how;
      held = 0;
      plan(list);
      if (RR.reduced()) return how.slide ? finish() : rest(list[list.length - 1].part);
      if (how.fly) RR.sound.play('twang');
      let ms = 0, heard = -1, landed = false;
      await new Promise(done => {
        stop = done;
        clock.every(dt => {
          if (!stop) return false;
          ms = Math.min(END, ms + dt);
          now = ms;
          pose(ms);
          const i = hits.filter((_, n) => ms >= landAt(n)).length - 1;
          if (i > heard) {
            heard = i;
            const [x, y] = at(150, ice.plan.top + (ice.base - ice.plan.top) * (i ? hits[i - 1].part : how.from));
            RR.sound.play(i % 2 ? 'bubble' : 'pop');
            fx.add('spark', x, y, hits[i].count >= 10 ? 14 : 8, { spread: 170 * box.k + 50, up: 30, g: 160, size: 8, life: 650, c: '#BFE9FF' });
            if (o.boss && o.onHit && i === last && how.slide) o.onHit();
          }
          if (!landed && how.slide && ms > END - SLIDE) { landed = true; RR.sound.play('hop'); }
          if (ms >= END) { done(); return false; }
          return undefined;
        });
      });
      return how.slide ? finish(true) : rest(list[list.length - 1].part);
    }
    // what is left stays where it is
    function rest(part) {
      stop = null;
      show = null;
      held = part;
      now = 0;
      air.replaceChildren();
      air.at = -1;
      if (o.veil) { alien.classList.add('front'); layout(); } else pose(0);
    }
    // before the next throw the castle is whole again
    async function refreeze() {
      if (!held || show || o.heldSign) return;
      const from = held;
      if (!RR.reduced()) await clock.tween(260, q => { if (!show && held) { held = Math.max(.0001, from * (1 - q)); pose(0); } });
      if (!show) { held = 0; pose(0); }
    }
    function finish(cheer) {
      stop = null;
      show = null;
      held = 0;
      plan([{ count: 0, part: 1 }]);
      now = Infinity;
      look = 1;
      air.replaceChildren();
      air.at = -1;
      pose(Infinity);
      stage.dataset.open = 'yes';
      if (clouds) clouds.remove();
      if (plate) { plate.castle.remove(); plate.throw.remove(); }
      setCard(null);
      if (cheer) { RR.sound.play('land', 2); const r = alien.getBoundingClientRect(), s = stage.getBoundingClientRect(); fx.add('star', r.left - s.left + r.width / 2, r.top - s.top + r.height / 2, 9, { spread: 130, up: 50, g: 220, size: 9, life: 700 }); }
    }
    // The fruit bounces off and lies in the snow. The castle stays exactly as it was
    async function bounce(bundle) {
      if (RR.reduced()) return RR.sound.play('miss');
      RR.sound.play('twang');
      const e = bundle ? basket('') : h('div.cs-fruit', null, RR.angleArt.fruit()), w = box.fruit * (bundle ? 1.25 : 1), [lx, ly] = box.from, [tx, ty] = at(o.boss === 'captain' ? 150 - FLOORS[o.left - 1][2] / 2 : 60, ice.plan.top + 40), floor = H - w * .95;
      loaded.hidden = true;
      layer.append(e);
      await clock.tween(320, q => place(e, lx + (tx - lx) * q - w / 2, ly + (ty - ly) * q - Math.sin(q * Math.PI) * H * .12 - w / 2, w, ` rotate(${f1(q * 200)}deg)`));
      RR.sound.play('bubble');
      const back = Math.max(w, tx - W * .2);
      await clock.tween(520, q => place(e, tx + (back - tx) * q - w / 2, ty - w / 2 + (floor - ty + w / 2) * q * q - Math.sin(q * Math.PI) * H * .16, w, ` rotate(${f1(200 - q * 330)}deg)`));
      RR.sound.play('miss');
      await clock.tween(260, q => { e.style.opacity = 1 - q; });
      e.remove();
      loaded.hidden = false;
      return undefined;
    }
    // the two bars after a miss, or the closer look at what is left
    function setCard(el, where = 'top') { card.replaceChildren(...(el ? [el] : [])); card.className = 'cs-card-slot ' + where; card.hidden = !el; stage.classList.toggle('carded', !!el && where === 'top'); }
    // the quotient is settled: the clouds go. number: the first number, once she may know it
    function clear(number, each, all) { if (clouds && (all || !o.veil)) clouds.remove(); if (number && plate) { plate.castle.textContent = number; plate.castle.classList.remove('cloudy'); plate.throw.textContent = each; } }
    const mood = kind => {
      if (!boss) return;
      const svg = boss.firstChild;
      svg.classList.remove('is-giggle', 'is-surprised', 'is-tickled', 'is-dizzy');
      void svg.getBoundingClientRect();
      if (kind === 'hit' && o.boss === 'hugsby') { const n = o.freed + 1; svg.querySelector('.oc-slot-' + n).replaceChildren(); svg.querySelector('.oc-hold-' + n).classList.add('free'); svg.classList.add(n === 3 ? 'is-dizzy' : 'is-tickled'); }
      else svg.classList.add(kind === 'miss' ? 'is-giggle' : 'is-surprised');
    };
    const watcher = new ResizeObserver(layout);
    watcher.observe(stage);
    layout();
    if (o.done) finish();
    return { free, melt, few, refreeze, bounce, mood, layout, card: setCard, clear, sign(words) { o.heldSign = words; pose(now); }, skip() { if (stop) stop(); }, get showing() { return !!stop; }, get length() { return END; }, destroy() { stop = null; watcher.disconnect(); clock.destroy(); } };
  };
})(window);
