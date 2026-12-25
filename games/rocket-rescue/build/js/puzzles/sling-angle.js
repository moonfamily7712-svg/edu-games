/* Puzzle type sling-angle: a sling in the middle of a big protractor and a pirate tower on one side of the angle.
   This file draws the scene and plays the shot. Rules, scores, the number control and texts are in sling-flight.js.
   In "where does the dot go" four dots stand on the rim and there is no tower until one is hit.
   Until she lets go, the arm stays on the first side of the angle and nothing in the scene depends on her number except the number itself. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, S = RR.sling;
  const C = { deep: '#0F3236', cream: '#FFF4DE', outer: '#8EDBE0', inner: '#FFC94A', mine: '#FF9A82', red: '#FF8274', right: '#B9E86B' };
  const PULL = 118, UNITS = 240; // how far the pouch goes back, and the size of the sling drawing
  const rad = a => a * Math.PI / 180;
  const svg = cls => {
    const e = document.createElementNS(RR.NS, 'svg');
    e.setAttribute('class', cls);
    e.setAttribute('aria-hidden', 'true');
    return e;
  };

  // opts: alien, shot (1-3), pirate (1-3), look, captives (boss: the aliens still in the fort), crew, combo, misses, done, tries, onRelease
  function render(stage, q, opts) {
    const scene = q.scene, clock = RR.makeClock(), boss = !!opts.captives;
    let L = null, busy = false, dead = false, shotValue = null;
    let live = null;      // her shot in the air: { value, reach, alpha }
    let ghosts = [];      // shots that missed: { value, reach, rock, tag }
    let won = null;       // the right angle, once it may be shown: { reach, tag }
    const dots = scene.kind === 'dot', more = scene.kind === 'more', off = scene.kind === 'off', wider = S.wider(scene); // wider: an angle is drawn already, and the arm starts from it
    const guess = scene.kind === 'guess';
    const corner = scene.kind === 'corner', beside = corner ? S.beside(scene) : []; // the angles that end up beside hers
    const fill = scene.kind === 'fill', bare = () => (guess || scene.bare) && !won; // the numbers are away until the angle is known
    const gaps = fill ? scene.rays.slice(1).map((b, i) => [scene.rays[i], b]).filter(([a]) => a !== scene.from) : []; // the known angles
    let landed = opts.done; // the right dot is hit: now the tower may be seen
    let joined = 1;         // how far the two angles of "side by side" and "inside" have moved to their places
    let cover = scene.hidden ? 'full' : 'none'; // away: there is no tower yet, full: the tower is in the clouds until the hit or the second miss, none: clear

    /* ---------- parts, from back to front ---------- */
    const world = h('div.sa-world'), skyFar = h('div.sa-layer.sa-back'), clouds = h('div.sa-layer.sa-clouds'), rocks = h('div.sa-layer');
    const face = svg('sa-face'), mine = h('canvas.sa-mine'), numbers = svg('sa-numbers'), tags = h('div.sa-layer.sa-tags'), rim = h('div.sa-layer.sa-dots');
    const sand = h('div.sa-sand'), crew = h('div.sa-crew'), legend = h('div.sa-legend', null, h('span.out', null, t('rowOuter')), h('span.in', null, t('rowInner')));
    const slingArt = RR.art('sling'), plate = h('b.sa-plate'), grab = h('div.sa-grab'), sling = h('div.sa-sling', null, slingArt, plate);
    const shot = h('div.sa-shot', { hidden: true }, RR.art('shot-' + opts.shot)), star = h('div.sa-star', { hidden: true }, RR.art('impact-star')), laugh = h('div.sa-laugh', { hidden: true });
    world.append(skyFar, clouds, face, mine, numbers, rocks, sand, crew, legend, rim, tags, sling, shot, star, laugh);
    stage.append(world, grab);
    stage.setAttribute('aria-hidden', 'true');
    const fx = RR.makeFx(world, clock), pen = mine.getContext('2d');
    const lines = [...slingArt.querySelectorAll('.sl-rest line')], pouch = slingArt.querySelector('.sl-rest .sl-pouch');
    RR.artInto(slingArt, '.sl-shot', 'shot-' + opts.shot);
    RR.artInto(slingArt, '.sl-shot-pulled', 'shot-' + opts.shot);
    const loaded = slingArt.querySelectorAll('.sl-shot, .sl-shot-pulled');
    const reload = on => loaded.forEach(e => { e.style.display = on ? '' : 'none'; });

    let tower = null;
    function buildTower(aliens) {
      if (tower) tower.el.remove();
      tower = RR.makeTower(skyFar, {
        clock, aliens, look: opts.look, onTop: boss ? 'captain' : 'pirate-' + opts.pirate,
        onSound: name => RR.sound.play({ topple: 'topple', bubble: 'bubble', open: 'pop', land: 'land', thud: 'thud' }[name], name === 'land' ? opts.combo() : undefined),
        onPuff(x, y, n, kind) {
          const p = tower.toScene(L.tower, x, y);
          if (kind === 'star') fx.add('star', p.x, p.y, n * 2, { spread: 150, up: 60, g: 200, size: 11, life: 900 });
          else fx.add('puff', p.x, p.y, n, { spread: 55, size: Math.max(5, 26 * L.tower.s), life: 520, up: 12 });
        }
      });
      if (L) tower.place(L.tower);
      tower.visible(cover === 'none', true);
    }
    buildTower(boss ? opts.captives.slice(opts.done ? 1 : 0) : ['alien-' + opts.alien]);

    /* ---------- the protractor ---------- */
    const n1 = v => Number(v.toFixed(1)), at = (a, r) => { const p = S.point(L, a, r); return `${n1(p.x)} ${n1(p.y)}`; };
    // the far side ends where the tower begins
    function towards(angle) {
      const b = L.tower.box;
      for (let r = L.R; r < L.tower.reach; r += 2) {
        const p = S.point(L, angle, r);
        if (p.x > b.l && p.x < b.r && p.y > b.t && p.y < b.b) return r;
      }
      return L.tower.reach - 20 * L.tower.s;
    }
    function drawFace() {
      const { cx, cy, R, font, W, H } = L, wide = R > 220;
      const first = guess ? scene.from : 0; // the numbers come back counted from the first side
      legend.hidden = guess || bare();
      const ticks = bare() ? '' : Array.from({ length: (180 - first) / 5 + 1 }, (_, i) => i + first / 5).map(i => `M${at(i * 5, R)}L${at(i * 5, R - ((i - first / 5) % 2 ? font * .5 : font * .95))}`).join('');
      const square = guess || scene.kind === 'pick' && won ? `<path d="M${at(first + 90, L.sw * .3)}L${at(first + 90, R)}" stroke="${C.cream}" stroke-width="${wide ? 3 : 2.4}" stroke-dasharray="${wide ? '10 8' : '7 6'}"/>` : '';
      const second = off ? `<path d="M${cx} ${cy}L${at(scene.to, R)}" stroke="${C.cream}" stroke-width="${wide ? 3.4 : 2.6}" stroke-dasharray="9 7"/>` : '';
      const ink = scene.kind === 'three' || dots ? C.red : C.cream; // these questions speak of red lines
      const sides = scene.rays.map(a => `M${cx} ${cy}L${at(a, a === scene.to && !scene.hidden ? towards(a) : R)}`).join('');
      face.setAttribute('viewBox', `0 0 ${W} ${H}`);
      face.innerHTML = `<path d="M${at(180, R)}A${R} ${R} 0 0 1 ${at(0, R)}V${n1(cy + font * .8)}H${n1(cx - R)}Z" fill="#17474C" stroke="#8FB8AF" stroke-width="3" stroke-linejoin="round"/>`
        + `<path d="${ticks}" stroke="${C.cream}" stroke-width="${wide ? 2 : 1.6}"/>`
        + square + second + `<path d="${sides}" fill="none" stroke="${ink}" stroke-width="${wide ? 5 : 3.5}" stroke-linecap="round"/>`;
      let text = '';
      for (let v = 0; guess && !bare() && first + v <= 180; v += 10) {
        const a = first + v, p = S.point(L, a, L.outer), turn = a % 180 ? 90 - a : 0;
        text += `<g class="sa-n inner" data-at="${a}" transform="translate(${n1(p.x)} ${n1(p.y)}) rotate(${turn}) scale(${v > 99 ? L.narrow : 1} 1)"><text y="${n1(font * .36)}" text-anchor="middle" fill="${C.inner}" font-size="${n1(font * 1.12)}" stroke-width="${n1(font * .42)}">${v}</text></g>`;
      }
      for (let a = 0; a <= 180 && !guess && !bare(); a += 10) {
        [['outer', 180 - a, C.outer], ['inner', a, C.inner]].forEach(([row, value, colour]) => {
          const p = S.point(L, a, L[row]), turn = a % 180 ? 90 - a : 0;
          // no line between the two numbers at each 0, where it would read as a minus sign
          const gap = a % 180 || row === 'inner' ? '' : `<path d="M0 0H${a ? font * 1.9 : -font * 1.6}" stroke="#17474C" stroke-width="9"/>`;
          text += `<g class="sa-n ${row}" data-at="${a}" transform="translate(${n1(p.x)} ${n1(p.y)}) rotate(${turn}) scale(${value > 99 ? L.narrow : L.tight || 1} 1)">${gap}<text y="${n1(font * .36)}" text-anchor="middle" fill="${colour}" font-size="${n1(font)}" stroke-width="${n1(font * .42)}">${value}</text></g>`;
        });
      }
      numbers.setAttribute('viewBox', `0 0 ${W} ${H}`);
      numbers.innerHTML = text;
      paintNumbers();
    }
    // After the answer the right row stands out
    function paintNumbers() {
      const row = S.row(scene), marks = [scene.from, scene.to];
      numbers.classList.toggle('answered', !!won);
      numbers.querySelectorAll('.sa-n').forEach(e => {
        const a = Number(e.dataset.at);
        e.classList.toggle('row', !!won && e.classList.contains(row));
        e.classList.toggle('mark', !!won && e.classList.contains(row) && marks.includes(a));
      });
    }

    /* ---------- lines of the shots, under the numbers ---------- */
    function paint() {
      if (!L) return;
      const { cx, cy, W, H } = L, wide = L.R > 220, line = wide ? 5 : 3.5;
      pen.clearRect(0, 0, W, H);
      // out: how far the wedge stands away from the corner, in px
      const slice = (a, b, colour, alpha, out = 0) => {
        const p = out ? S.point(L, (a + b) / 2, out) : { x: cx, y: cy };
        pen.beginPath();
        pen.moveTo(p.x, p.y);
        pen.arc(p.x, p.y, L.wedge, -rad(a), -rad(b), b > a);
        pen.closePath();
        pen.globalAlpha = Math.min(1, .5 * alpha);
        pen.fillStyle = colour;
        pen.fill();
        pen.globalAlpha = Math.min(1, alpha);
        pen.lineWidth = 2;
        pen.strokeStyle = colour;
        pen.stroke();
      };
      // the part of the protractor where the acute, or the obtuse, angles end: under the numbers
      const band = (a, b, colour) => {
        pen.beginPath();
        pen.arc(cx, cy, L.R - 2, -rad(a), -rad(b), true);
        pen.arc(cx, cy, L.wedge, -rad(b), -rad(a), false);
        pen.closePath();
        pen.globalAlpha = .34;
        pen.fillStyle = colour;
        pen.fill();
        pen.globalAlpha = 1;
      };
      const wedge = (value, colour, alpha) => slice(scene.from, S.angle(scene, value), colour, alpha);
      const ray = (value, reach, colour, dash, width) => rayAt(S.angle(scene, value), reach, colour, dash, width);
      const rayAt = (angle, reach, colour, dash, width = line) => {
        const p = S.point(L, angle, reach);
        pen.beginPath();
        pen.moveTo(cx, cy);
        pen.lineTo(p.x, p.y);
        pen.setLineDash([]);
        pen.lineCap = 'butt';
        pen.strokeStyle = C.deep;
        pen.lineWidth = width + 3;
        pen.stroke();
        pen.setLineDash(dash || []);
        pen.strokeStyle = colour;
        pen.lineWidth = width;
        pen.stroke();
        pen.setLineDash([]);
      };
      // a dashed line to the rim that stops below the numbers and goes on above them (QA-38)
      const between = (angle, colour, width) => {
        rayAt(angle, L.wedge, colour, [8, 6], width);
        const a = S.point(L, angle, L.R - L.font * .95), b = S.point(L, angle, L.R);
        pen.beginPath();
        pen.moveTo(a.x, a.y);
        pen.lineTo(b.x, b.y);
        pen.stroke();
      };
      if (won && scene.kind === 'pick') { band(0, 90, C.inner); band(90, 180, C.outer); }
      if (wider) slice(0, scene.from, C.cream, .55); // the angle that is drawn already
      if (fill) scene.parts.forEach((v, i) => slice(...gaps[i], [C.inner, C.outer][i], 1.5));
      const last = ghosts[ghosts.length - 1];
      if (last && !won && !live) wedge(last.value, C.mine, 1);
      ghosts.forEach(v => ray(v.value, v.reach, C.mine, [11, 7]));
      if (won) {
        if (scene.kind === 'join') {
          slice(0, scene.parts[0], C.inner, .9);
          slice(scene.parts[0], scene.to, C.outer, .9, (1 - joined) * 34);
        } else if (corner) lay(slice);
        else if (scene.kind === 'build') build(slice);
        else if (scene.kind === 'back') {
          slice(0, both[0], C.cream, .5 * joined);
          slice(both[0], both[1], C.inner, .95 * joined);
          slice(both[1], scene.to, C.outer, .95 * joined);
          both.forEach(a => between(a, C.cream, 2.4));
        } else wedge(S.answer(scene), C.right, .9);
        if (scene.kind === 'inside') { // the inner angle is lifted out, hers stays
          slice(scene.to, scene.parts[0], C.inner, 1 - joined * .25, joined * 20);
          between(scene.parts[0], C.inner);
        }
        ray(S.answer(scene), won.reach, C.right, null, Math.max(5, line));
      }
      if (live) {
        wedge(live.value, C.mine, live.alpha);
        pen.globalAlpha = live.alpha;
        if (live.reach > 0) ray(live.value, live.reach, C.mine, [2, 9]);
      }
      pen.globalAlpha = 1;
      if (won && corner) besideSizes();
      if (fill) sizes(); // over every line, so that they can always be read
    }

    function write(text, angle, reach, size) {
      const p = S.point(L, angle, reach);
      pen.font = `800 ${size}px ${getComputedStyle(stage).fontFamily}`;
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      pen.lineWidth = 4;
      pen.lineJoin = 'round';
      pen.strokeStyle = '#17474C';
      pen.strokeText(text, p.x, p.y);
      pen.fillStyle = '#fff';
      pen.fillText(text, p.x, p.y);
    }
    // The numbers of the known angles, and the sign of the one to find until it is found
    function sizes() {
      const size = Math.max(document.documentElement.dataset.big === 'yes' ? 20 : 15, Math.min(24, L.R * .1)), reach = ([a, b]) => L.wedge * (b - a < 40 ? .87 : .78);
      gaps.forEach(v => write(`${v[1] - v[0]}°`, (v[0] + v[1]) / 2, reach(v), size));
      if (!won) write('㉠', (scene.from + scene.to) / 2, reach([scene.from, scene.to]), size * 1.5);
    }
    // An unknown corner is found: the other corners slide in beside it and fill the straight line. For two figures her angle is made of their two corners
    const TINTS = [C.inner, C.outer, '#FFB3BF'], both2 = corner && scene.way === 'both', starts = beside.map((v, i) => (both2 ? 0 : scene.to) + beside.slice(0, i).reduce((a, b) => a + b, 0));
    function lay(slice) {
      if (!both2) slice(0, scene.to, C.right, 1.7);
      beside.forEach((v, i) => slice(starts[i], starts[i] + v, TINTS[i], 1.7 * (.25 + joined * .75), (1 - joined) * (26 + i * 14)));
    }
    function besideSizes() {
      const size = Math.max(document.documentElement.dataset.big === 'yes' ? 20 : 14, Math.min(22, L.R * .09));
      pen.globalAlpha = Math.max(0, joined * 2 - 1);
      beside.forEach((v, i) => write(`${v}°`, starts[i] + v / 2, L.wedge * (v < 40 ? .87 : .72), size));
      pen.globalAlpha = 1;
    }
    // The equal angles of the set square fill in one after the other; then the last bit is added, or taken off
    function build(slice) {
      const [one, times, extra] = scene.parts, all = times + 1, whole = one * times;
      const seen = i => Math.max(0, Math.min(1, joined * all - i)), size = Math.max(11, Math.min(16, L.R * .08));
      for (let i = 0; i < times; i++) if (seen(i)) {
        const k = seen(i), a = i * one, b = a + one;
        slice(a, b, i % 2 ? C.outer : C.inner, .95 * k, (1 - k) * 26);
        pen.globalAlpha = k;
        write(`${one}°`, Math.min(a + one / 2, 176), L.wedge * .8, size);
      }
      if (seen(times)) slice(Math.min(whole, scene.to), Math.max(whole, scene.to), extra > 0 ? C.right : C.mine, seen(times), extra > 0 ? (1 - seen(times)) * 26 : 0);
    }

    /* ---------- small labels outside the rim ---------- */
    function tag(text, kind, angle, icon) {
      const el = h('span.sa-tag.' + kind, null, icon ? RR.icon(icon) : null, h('span', null, text));
      const below = angle < 0 || angle > 180;
      el.classList.toggle('low', below);
      tags.append(el);
      const avoid = [...tags.querySelectorAll('.sa-tag')].filter(e => e !== el && e.box).map(e => e.box);
      if (cover !== 'full') avoid.push(L.tower.box);
      if (!landed) rim.childNodes.forEach(e => avoid.push(e.lastChild.box));
      rocks.childNodes.forEach(e => { if (e.box) avoid.push(e.box); });
      if (below) { // the names of the two rows and the sling stand down there
        const half = L.sw * .35; // half of the foot of the sling (QA-41)
        avoid.push({ l: L.cx - half, r: L.cx + half, t: L.cy, b: L.H });
        legend.childNodes.forEach(e => { const l = legend.offsetLeft + e.offsetLeft, at = legend.offsetTop + e.offsetTop; avoid.push({ l, r: l + e.offsetWidth, t: at, b: at + e.offsetHeight }); });
      }
      const place = more => (below ? S.sandSpot : S.tagSpot)(L, angle, el.offsetWidth, el.offsetHeight, avoid.concat(more));
      let spot = place(NAMING.has(scene.kind) && document.documentElement.dataset.layout === 'narrow' ? [{ l: -99, r: L.W + 99, t: -99, b: 42 }] : []); // on a phone the top of the sky fades out
      if (spot.cost > 990) { spot = place([]); }
      if (spot.box.t < 46) stage.classList.add('sa-high'); // no fading over a label
      el.box = spot.box;
      el.style.transform = `translate(${n1(spot.x - el.offsetWidth / 2)}px,${n1(spot.y - el.offsetHeight / 2)}px)`;
      return el;
    }
    const circled = value => '①②③④'[(opts.dots.find(d => d.value === value) || { n: 1 }).n - 1];
    const both = scene.parts || [], NAMING = new Set(['pick', 'guess', 'off', 'back', 'build']);
    function drawTags() {
      tags.replaceChildren();
      stage.classList.remove('sa-high');
      paintDots();
      if (dots) { // which dot makes which angle is said only when the right one is known
        if (!won) return;
        tag(`${circled(S.answer(scene))} ${S.answer(scene)}°`, 'right', scene.to, 'check');
        if (!landed) ghosts.forEach(v => tag(`${circled(v.value)} ${v.value}°`, 'mine', S.angle(scene, v.value)));
        return;
      }
      if (more) {
        tag(`${scene.from}°`, 'side.edge', scene.from);
        if (won) { tag(`+${S.answer(scene)}°`, 'right', scene.to, 'check'); tag(`${scene.to}°`, 'side.edge', scene.to); }
        ghosts.forEach(v => tag(`+${v.value}°`, 'mine', S.angle(scene, v.value)));
        return;
      }
      if (off) { // both angles are known: only the difference is asked
        [scene.from, scene.to].forEach(a => tag(t(a === scene.est ? 'tagEstimate' : 'tagMeasured', { n: a }), a === scene.est ? 'side.a' : 'side', a));
        if (won) tag(`${S.answer(scene)}°`, 'right', (scene.from + scene.to) / 2, 'check');
        ghosts.forEach(v => tag(`${v.value}°`, 'mine', S.angle(scene, v.value)));
        return;
      }
      if (guess) tag(t('rightAngle'), 'side', scene.from + 90);
      if (scene.kind === 'gap') tag(`${t('angleA')} ${scene.from}°`, 'side', scene.from);
      if (won) tag(`${fill ? '㉠ ' : ''}${S.answer(scene)}°`, 'right', fill ? (scene.from + scene.to) / 2 : scene.to, 'check');
      if (won && scene.kind === 'gap') tag(`${t('angleB')} ${scene.to}°`, 'side', scene.to); // where the row reads B; the difference is not read there
      if (won && scene.kind === 'join') { tag(`${both[0]}°`, 'side a', both[0] / 2); tag(`${both[1]}°`, 'side b', both[0] + both[1] / 2); }
      if (won && scene.kind === 'back') { tag(t('tagEstimate', { n: both[0] }), 'side.a', both[0]); tag(t('tagMeasured', { n: both[1] }), 'side', both[1]); }
      if (won && scene.kind === 'build') tag(`${both[2] > 0 ? '+' : '\u2212'}${Math.abs(both[2])}°`, both[2] > 0 ? 'side' : 'mine', scene.to - both[2] / 2);
      if (won && scene.kind === 'pick') {
        tag(t('rightAngle'), 'side', 90);
        [['acuteAngle', 'side.a', 40, 1], ['obtuseAngle', 'side.b', 140, -1]].forEach(([key, look, angle, side]) => { // on its own side of 90 degrees, or not at all
          const el = tag(t(key), look, angle);
          if ((side > 0 ? el.box.l - L.cx : L.cx - el.box.r) < 0) el.remove();
        });
      }
      if (won && scene.kind === 'inside') tag(`${both[1]}°`, 'side a', scene.to + both[1] / 2);
      ghosts.forEach(v => tag(`${v.value}°`, 'mine', S.angle(scene, v.value)));
    }

    /* ---------- four dots on the rim ---------- */
    // A tap on a dot presses its button below the picture. The dots themselves are out of the way of the keyboard and of screen readers
    function drawDots() {
      rim.replaceChildren();
      if (!dots) return;
      const size = L.badge || 24, away = size > 24 ? 17 : 14;
      opts.dots.forEach(d => {
        const p = S.point(L, d.at, L.R), q2 = S.point(L, d.at, L.R + away), mark = h('div.sa-rim', { style: `left:${n1(p.x)}px;top:${n1(p.y)}px` }, h('i'));
        mark.dataset.value = d.value;
        const number = h('b', { style: `width:${size}px;height:${size}px;left:${n1(q2.x - p.x)}px;top:${n1(q2.y - p.y)}px;font-size:${size * .62}px` }, String(d.n));
        number.box = { l: q2.x - size / 2, r: q2.x + size / 2, t: q2.y - size / 2, b: q2.y + size / 2 };
        mark.append(number);
        mark.addEventListener('click', () => { if (!busy && !landed && !opts.locked()) opts.onDot(d.value); });
        rim.append(mark);
      });
      paintDots();
    }
    function paintDots() {
      rim.childNodes.forEach(e => {
        const value = Number(e.dataset.value), right = !!won && value === S.answer(scene);
        e.classList.toggle('chosen', value === shotValue && !landed);
        e.classList.toggle('mine', ghosts.some(v => v.value === value));
        e.classList.toggle('right', right);
        e.classList.toggle('small', landed);
      });
    }

    /* ---------- clouds ---------- */
    const BANK = [12, 51, 90, 129, 168];
    function drawClouds() {
      clouds.replaceChildren();
      if (cover === 'none' || cover === 'away') return;
      const put = (x, y, w, cls) => {
        const e = h('div.sa-cloud', { style: `left:${n1(x - w / 2)}px;top:${n1(y - w * .46)}px;width:${n1(w)}px` }, RR.art('cloud', cls));
        clouds.append(e);
        return e;
      };
      const w = Math.min(L.R * .66, 170);
      BANK.forEach((a, i) => {
        const p = S.point(L, a, L.R + w * .43);
        put(p.x, Math.max(w * .4, p.y), w, '').style.setProperty('--i', i);
      });
    }
    // The clouds roll away
    async function clear() {
      const quick = RR.reduced(), old = [...clouds.children];
      cover = 'none';
      tower.visible(true, quick);
      if (!quick) await clock.tween(260, k => old.forEach(e => { e.style.transform = `scale(${1 + k * .35})`; e.style.opacity = 1 - k; }));
      drawClouds();
      paintNumbers();
    }

    /* ---------- the sling ---------- */
    const turnArm = a => slingArt.style.setProperty('--sl-angle', String(Math.round(a * 10) / 10));
    function pull(d) {
      const x = String(175 - d);
      lines.forEach(l => l.setAttribute('x2', x));
      pouch.setAttribute('transform', `translate(${-d} 0)`);
    }
    const shotAt = d => (197.6 - d - 120) / UNITS * L.sw; // from the middle of the protractor
    const setPlate = text => { plate.textContent = text; };
    const plateText = value => (dots && !landed ? circled(value) : `${more ? '+' : ''}${value}°`);
    const showNumber = () => setPlate(shotValue === null ? '?' : plateText(shotValue));

    /* ---------- laying out ---------- */
    function layout() {
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H || dead) return;
      if (busy) { fitWorld(W, H); return; }
      world.style.cssText = `width:${W}px;height:${H}px`;
      world.classList.remove('turned');
      L = S.layout({ W, H, scene, storeys: boss ? opts.captives.length : 1, captain: boss, dots: dots && !landed, badge: document.documentElement.dataset.big === 'yes' ? 28 : W >= 560 ? 34 : 24 });
      const dpr = Math.min(2, g.devicePixelRatio || 1);
      mine.width = W * dpr;
      mine.height = H * dpr;
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFace();
      sling.style.cssText = `width:${n1(L.sw)}px;height:${n1(L.sw)}px;left:${n1(L.cx - L.sw / 2)}px;top:${n1(L.cy - L.sw * 110 / UNITS)}px`;
      plate.style.fontSize = n1(L.sw * .125) + 'px';
      const reach = L.sw * .62;
      grab.style.cssText = `left:${n1(L.cx - reach)}px;top:${n1(L.cy - L.sw * .3)}px;width:${n1(reach * 2)}px;height:${n1(H - L.cy + L.sw * .3)}px`;
      const shore = L.cy + L.sw * .33;
      sand.style.top = n1(shore) + 'px';
      const room = L.cx - L.sw * .36, deep = H - shore;
      legend.style.cssText = `top:${n1(L.cy + L.font * 1.35)}px;left:${n1(L.cx - L.R)}px;width:${n1(L.R * 2)}px`;
      crew.replaceChildren();
      if (W >= 620 && opts.crew) { // friends freed so far, looking on
        const size = Math.min(84, L.R * .27);
        opts.crew.slice(-6).forEach((alien, i) => {
          const left = i % 2 === 0, k = Math.floor(i / 2);
          crew.append(h('span', { style: `width:${n1(size)}px;left:${n1((left ? L.cx - L.sw * .62 - size - k * size * .95 : L.cx + L.sw * .62 + k * size * .95))}px;top:${n1(shore + Math.min(deep * .5, size * .3) - size * .62 + (k % 2) * 8)}px;--dl:${-i * .4}s` }, RR.art('alien-' + alien, i % 3 ? 'is-happy' : 'is-waving')));
        });
      }
      stage.classList.toggle('roomy', room > 210);
      tower.place(L.tower);
      drawClouds();
      shot.style.width = shot.style.height = n1(Math.max(20, L.sw * .2)) + 'px';
      const size = Math.max(70, 190 * L.tower.s);
      star.style.width = star.style.height = n1(size) + 'px';
      rocks.replaceChildren();
      ghosts.forEach(v => { const goal = target(v.value); v.reach = goal.reach; if (goal.rock) addRock(goal); });
      if (won) won.reach = cover === 'none' ? towards(scene.to) : L.R;
      drawDots();
      drawTags();
      if (!laugh.hidden) placeLaugh(); // the labels have moved
      turnArm(scene.from);
      showNumber();
      paint();
      fx.size();
    }

    // The phone is turned in the middle of a shot: the whole scene is shown smaller or larger, in one piece, until the shot has landed
    function fitWorld(W, H) {
      if (!L) return;
      pendingLayout = true;
      const k = Math.min(W / L.W, H / L.H);
      world.classList.toggle('turned', W !== L.W || H !== L.H);
      world.style.scale = String(k);
      world.style.translate = `${n1((W - L.W * k) / 2)}px ${n1(H - L.H * k)}px`;
    }

    /* ---------- where a wrong shot ends ---------- */
    // On a floating rock when there is room for one beside the tower; otherwise it sails off, or lands in the sand
    function target(value) {
      if (dots) return { angle: S.angle(scene, value), reach: L.R, end: 'dot' };
      const angle = S.angle(scene, value), size = Math.max(40, L.R * .27), below = angle < 0 || angle > 180;
      if (below) {
        const down = Math.abs(Math.sin(rad(angle))) * 1, ground = down > .02 ? L.sw * .36 / down : 9999;
        return { angle, reach: Math.min(ground, S.edge(L, angle, 6)), end: 'sand' };
      }
      const far = Math.min(S.edge(L, angle, size * .42), L.R + size * 1.15), p = S.point(L, angle, far);
      const box = { l: p.x - size / 2, r: p.x + size / 2, t: p.y - size / 2, b: p.y + size / 2 }, b = L.tower.box;
      const clearOfTower = box.l > b.r + 2 || box.r < b.l - 2 || box.t > b.b + 2 || box.b < b.t - 2;
      if (far > L.R + size * .5 && clearOfTower) return { angle, reach: far - size * .4, end: 'rock', rock: { ...p, size, box } };
      return { angle, reach: S.edge(L, angle, -30), end: 'space' };
    }
    function addRock(goal, fresh) {
      const { x, y, size, box } = goal.rock, art = RR.art('rock', fresh ? '' : 'is-hit');
      const el = h('div.sa-rock' + (fresh ? '.fresh' : ''), { style: `width:${n1(size)}px;left:${n1(x - size / 2)}px;top:${n1(y - size * .46)}px` }, art);
      el.box = box;
      rocks.append(el);
      return el;
    }

    /* ---------- the shot ---------- */
    const seconds = value => 480 + value * 4.2; // longer for a wider angle, never rushed
    function jolt(size, ms) {
      if (RR.reduced()) return;
      clock.tween(ms, k => { world.style.transform = k < 1 ? `translate3d(${(Math.sin(k * 41) * size * (1 - k)).toFixed(1)}px,${(Math.cos(k * 33) * size * (1 - k)).toFixed(1)}px,0)` : ''; });
    }
    async function swing(value) {
      const ms = seconds(value);
      RR.sound.play('swing', ms / 1000);
      sling.classList.add('armed');
      live = { value: 0, reach: 0, alpha: 1 };
      await clock.tween(ms, k => {
        const now = value * RR.ease.inOut(k);
        live.value = now;
        turnArm(S.angle(scene, now));
        if (!dots) setPlate(plateText(Math.round(now)));
        pull(PULL + Math.sin(k * 60) * 1.6); // the band hums
        paint();
      });
      sling.classList.remove('armed');
    }
    // the band snaps forward, past its place, and trembles to rest
    function twang() {
      RR.sound.play('twang');
      clock.tween(620, k => pull(k < .1 ? PULL * (1 - k / .1) : -26 * Math.cos((k - .1) * 34) * (1 - k) ** 3));
      pull(PULL * .6);
    }
    function placeShot(angle, reach, stretch) {
      const p = S.point(L, angle, reach), w = shot.offsetWidth || Math.max(20, L.sw * .2);
      shot.style.transform = `translate3d(${(p.x - w / 2).toFixed(1)}px,${(p.y - w / 2).toFixed(1)}px,0) rotate(${-angle}deg) scale(${1 + stretch},${1 - stretch * .55}) rotate(${angle}deg)`;
      return p;
    }
    // straight on, at an even speed: nothing pulls it down out here
    async function flyFrom(angle, from, to, speed, onStep) {
      const back = Math.PI - rad(angle);
      await clock.tween(Math.abs(to - from) / speed * 1000, k => {
        const r = from + (to - from) * k, p = placeShot(angle, r, .3 * Math.min(1, k * 6));
        live.reach = r;
        fx.trail(p.x, p.y, opts.combo(), back);
        if (Math.random() < .5) fx.add('spark', p.x, p.y, 1, { spread: 30, size: 7, life: 420, c: C.cream });
        if (onStep) onStep(r);
        paint();
      });
    }

    async function fly(value, right, pulled) {
      if (busy) return;
      busy = true;
      grab.classList.add('off');
      hand(false);
      shotValue = value;
      const goal = right ? { angle: scene.to, reach: towards(scene.to), end: 'tower' } : target(value);
      if (RR.reduced()) await still(value, right, goal);
      else {
        if (!pulled) {
          RR.sound.play('stretch');
          await clock.tween(300, k => pull(PULL * RR.ease.out(k)));
        }
        await swing(value);
        await clock.wait(90);
        const angle = goal.angle, speed = Math.max(330, (L.R + 60) / .5);
        let start = shotAt(PULL * .6);
        reload(false);
        shot.hidden = false;
        placeShot(angle, start, 0);
        twang();
        const rock = goal.rock ? addRock(goal, true) : null;
        if (right && cover === 'full') { // into the clouds: they burst open just in time
          await flyFrom(angle, start, L.R * .9, speed);
          start = L.R * .9;
          clear();
          RR.sound.play('bubble');
          await flyFrom(angle, start, goal.reach + 10 * L.tower.s, speed * .42);
        } else {
          let ducked = right || cover === 'full' || cover === 'away';
          const cloudAt = cover === 'full' && !right ? L.R + 10 : Infinity;
          let burst = false;
          await flyFrom(angle, start, right && !dots ? goal.reach + 26 * L.tower.s : goal.reach, speed, r => {
            const gap = value - S.answer(scene);
            if (!ducked && r > L.R * .82 && Math.abs(gap) <= 22) { // close! the whole tower sways out of the way
              ducked = true;
              const over = gap * scene.dir > 0, low = Math.sin(rad(scene.to)) < .55, right = Math.cos(rad(scene.to)) > 0;
              tower.dodge(low ? (over === right ? 'duck' : 'hop') : over ? 'right' : 'left');
              tower.face('is-surprised');
            }
            if (!burst && r > cloudAt) {
              burst = true;
              const p = S.point(L, angle, r);
              fx.add('puff', p.x, p.y, 14, { spread: 150, size: 16, life: 700, c: '#F6ECD6' });
            }
          });
        }
        shot.hidden = true;
        if (right && dots) goal.reach = await unveil(goal.angle);
        if (right) await crash(goal);
        else await bonk(value, goal, rock);
      }
      busy = false;
      grab.classList.toggle('off', right);
      if (pendingLayout) { pendingLayout = false; layout(); }
    }

    // The right dot is hit: the second side is drawn, and the picture makes room for the tower that was behind it
    async function unveil(angle) {
      const p = S.point(L, angle, L.R);
      fx.add('star', p.x, p.y, 14, { spread: 170, g: 160, size: 11, life: 700 });
      RR.sound.play('gate');
      live = null;
      won = { reach: L.R };
      drawTags();
      paintNumbers();
      paint();
      await clock.wait(420);
      await clock.tween(160, k => { world.style.opacity = 1 - k * .85; });
      show();
      await clock.tween(180, k => { world.style.opacity = .15 + k * .85; });
      world.style.opacity = '';
      return won.reach;
    }
    function show() {
      landed = true;
      cover = 'none';
      won = { reach: 0 };
      tower.visible(true, true);
      busy = false;
      layout();
      busy = true;
    }
    async function join() {
      if (guess || scene.bare || scene.kind === 'pick') drawFace(); // the numbers are back
      if (!scene.parts || RR.reduced()) { joined = 1; return; }
      joined = 0;
      await clock.wait(260);
      await clock.tween(scene.kind === 'build' ? 500 * (both[1] + 1) : 800, k => { joined = scene.kind === 'build' ? k : RR.ease.inOut(k); paint(); });
    }

    async function crash(goal) {
      const p = S.point(L, goal.angle, goal.reach), way = Math.abs(Math.cos(rad(goal.angle))) < .12 ? (Math.random() < .5 ? 1 : -1) : Math.sign(Math.cos(rad(goal.angle)));
      RR.sound.play('hit');
      live = null;
      won = { reach: goal.reach };
      join();
      paint();
      star.hidden = false;
      const w = star.offsetWidth;
      clock.tween(420, k => {
        const s = k < .3 ? .35 + RR.ease.out(k / .3) * .9 : 1.25 + (k - .3) * .2;
        star.style.transform = `translate3d(${p.x - w / 2}px,${p.y - w / 2}px,0) rotate(${k * 35}deg) scale(${s})`;
        star.style.opacity = k < .45 ? 1 : 1 - (k - .45) / .55;
        if (k >= 1) star.hidden = true;
      });
      fx.add('star', p.x, p.y, 16, { spread: 260, g: 160, size: 13, life: 900 });
      fx.add('puff', p.x, p.y, 10, { spread: 150, size: 13, life: 600 });
      await clock.wait(80); // a tiny stop, so the hit is felt
      jolt(6, 340);
      if (boss) await tower.dropStorey(way);
      else await tower.topple(way);
      reload(true);
      drawTags();
      paintNumbers();
      armHome();
      if (opts.combo() >= 3) fx.confetti(18);
    }
    async function bonk(value, goal, rock) {
      const p = S.point(L, goal.angle, Math.min(goal.reach, S.edge(L, goal.angle, 10)));
      RR.sound.play('miss');
      if (rock) {
        const art = rock.firstChild, ux = Math.cos(rad(goal.angle)), uy = -Math.sin(rad(goal.angle));
        art.classList.add('is-hit');
        fx.add('puff', p.x, p.y, 12, { spread: 120, size: 11, life: 650 });
        clock.tween(700, k => { const d = Math.sin(k * 9) * 9 * (1 - k); rock.style.transform = `translate3d(${ux * d}px,${uy * d}px,0) rotate(${Math.sin(k * 14) * 10 * (1 - k)}deg)`; });
      } else if (goal.end === 'dot') fx.add('puff', p.x, p.y, 10, { spread: 90, size: 9, life: 600 });
      else if (goal.end === 'sand') fx.add('puff', p.x, p.y, 14, { spread: 90, up: 50, size: 12, life: 700, c: '#F2D3A2' });
      else fx.add('spark', p.x, p.y, 10, { spread: 90, size: 9, life: 600 });
      ghosts.push({ value, reach: goal.reach });
      live = null;
      drawTags();
      paint();
      await clock.wait(180);
      tower.face('is-giggle');
      RR.sound.play(boss ? 'giggleCaptain' : 'gigglePirate');
      if (cover === 'none') laughs();
      reload(true);
      await Promise.all([armHome(), clock.wait(620)]);
    }
    function laughs() {
      laugh.textContent = t(boss ? 'captainLaugh' : 'pirateLaugh');
      placeLaugh();
      clock.wait(1500).then(() => { laugh.hidden = true; tower.face(''); });
    }
    function placeLaugh() {
      const T = L.tower, top = tower.toScene(T, 0, tower.headY), size = (boss ? S.UNITS.CAPTAIN : S.UNITS.PIRATE) * T.s;
      laugh.hidden = false;
      // beside the head, clear of every number and label; not on the face either
      const taken = [...tags.children, ...rocks.children].filter(e => e.box).map(e => e.box), w = laugh.offsetWidth, tall = laugh.offsetHeight;
      const head = { l: top.x - size * .44, r: top.x + size * .44, t: top.y, b: top.y + size };
      const spot = S.speechSpot(L, top.x, top.y + size * .4, w, tall, taken.concat(head));
      if (spot) {
        laugh.classList.toggle('from-right', spot.x < top.x);
        laugh.style.left = n1(spot.x - w / 2) + 'px';
        laugh.style.top = n1(spot.y - tall / 2) + 'px';
      } else laugh.hidden = true; // no room: the giggle can still be seen and heard
    }
    function armHome() {
      const from = Number(slingArt.style.getPropertyValue('--sl-angle')) || 0;
      if (RR.reduced()) { turnArm(scene.from); return Promise.resolve(); }
      return clock.tween(460, k => turnArm(from + (scene.from - from) * RR.ease.inOut(k)));
    }

    // Less motion: the arm stands at her angle, the line fades in, and the result is simply there
    async function still(value, right, goal) {
      RR.sound.play('twang');
      turnArm(goal.angle);
      setPlate(plateText(value));
      live = { value, reach: goal.reach, alpha: 0 };
      await clock.tween(220, k => { live.alpha = k; paint(); });
      await clock.wait(320);
      live = null;
      if (right) {
        if (dots) show();
        cover = 'none';
        joined = 1;
        won = { reach: towards(scene.to) };
        if (guess || scene.bare || scene.kind === 'pick') drawFace();
        RR.sound.play('hit');
        skyFar.classList.add('fade');
        await clock.wait(220);
        finished();
        skyFar.classList.remove('fade');
        RR.sound.play('land', opts.combo());
        await clock.wait(220);
      } else {
        RR.sound.play('miss');
        if (goal.rock) addRock(goal);
        ghosts.push({ value, reach: goal.reach });
        tower.face('is-giggle');
        turnArm(scene.from);
        await clock.wait(200);
      }
      drawClouds();
      drawTags();
      paintNumbers();
      paint();
    }
    // the picture after a hit, without the show
    function finished() {
      if (boss) { buildTower(opts.captives.slice(1)); tower.face('is-pout'); }
      else tower.settle();
      tower.visible(true, true);
    }

    /* ---------- pulling the pouch with a finger or the mouse ---------- */
    // Only for the feel of it: how far and which way she pulls changes nothing about the shot
    let drag = null;
    grab.addEventListener('pointerdown', e => {
      if (busy || drag || e.button > 0 || opts.locked()) return;
      e.preventDefault();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0, most: 0 };
      try { grab.setPointerCapture(e.pointerId); } catch (err) { /* a pointer that is already gone */ }
      RR.sound.unlock();
      hand(false);
      sling.classList.add('held');
    });
    grab.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const far = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) / L.sw * UNITS, was = drag.d;
      drag.d = PULL * (1 - Math.exp(-far / 95)); // it gets harder to stretch
      drag.most = Math.max(drag.most, drag.d);
      if (was < 10 && drag.d >= 10) RR.sound.play('stretch');
      if (RR.reduced()) slingArt.classList.toggle('is-pulled', drag.d > 34);
      else if (!drag.waiting) { drag.waiting = true; requestAnimationFrame(() => { if (drag) { drag.waiting = false; pull(drag.d); } }); }
    });
    const letGo = async e => {
      if (!drag || e.pointerId !== drag.id) return;
      const { d, most } = drag, full = e.type === 'pointerup' && d > 34;
      drag = null;
      sling.classList.remove('held');
      slingArt.classList.remove('is-pulled');
      if (full && opts.canFire()) {
        if (!RR.reduced()) await clock.tween(70, k => pull(d + (PULL - d) * k));
        return opts.onRelease(true);
      }
      if (RR.reduced()) pull(0);
      else clock.tween(420, k => { if (!drag && !busy) pull(d * Math.cos(k * 16) * (1 - k) ** 2); });
      if (full || (e.type === 'pointerup' && most < 6)) opts.onRelease(false);
      return undefined;
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => grab.addEventListener(name, letGo));

    // a hand that shows the pull, for the first question ever
    let helper = null;
    function hand(on) {
      if (helper) { helper.remove(); helper = null; }
      if (!on || busy || !L) return;
      helper = h('div.sa-hand', { style: `left:${n1(L.cx)}px;top:${n1(L.cy)}px;--pull:${n1(-L.sw * .42 * scene.dir)}px;--x:${n1(shotAt(0) * scene.dir)}px` }, RR.art('ghost-hand'));
      world.append(helper);
    }

    /* ---------- start, or take up a question again ---------- */
    let pendingLayout = false;
    ghosts = opts.misses.map(value => ({ value, reach: 0 }));
    if (scene.hidden) cover = opts.done || ghosts.length > 1 ? 'none' : 'full';
    if (dots && !opts.done) cover = 'away';
    if (opts.done || ghosts.length > 1) won = { reach: 0 };
    if (ghosts.length) shotValue = ghosts[ghosts.length - 1].value;
    if (opts.done) { shotValue = S.answer(scene); if (boss) tower.face('is-pout'); else tower.settle(); }
    tower.visible(cover !== 'full' && cover !== 'away', true);
    layout();
    const watcher = new ResizeObserver(layout);
    watcher.observe(stage);

    return {
      fly, layout, hand,
      get busy() { return busy; },
      get layoutNow() { return L; },
      // the number she has chosen, on the plate of the sling. Nothing else changes
      setNumber(value) { shotValue = value; if (!busy) { showNumber(); paintDots(); } },
      // after a second miss: the green line, the right row, and no more clouds
      async showRight() {
        busy = true;
        laugh.hidden = true;
        if (cover !== 'none' && !dots) await clear();
        won = { reach: cover === 'none' ? towards(scene.to) : L.R };
        join();
        drawTags();
        paintNumbers();
        paint();
        busy = false;
        if (pendingLayout) { pendingLayout = false; layout(); }
      },
      getSetting: () => ({ angle: shotValue }),
      destroy() { dead = true; watcher.disconnect(); clock.destroy(); }
    };
  }

  RR.registerPuzzleType({ type: 'sling-angle', render });
})(window);
