/* Puzzle type moon-pick: four moons, one hidden alien. Aim, launch, look.
   This file draws the moons and flies the rocket. Rules, scores and texts around it are in lesson-flight.js. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t;
  const TILE_MAX = 44, TILE_MIN = 19, CARD_MAX = 25, CARD_MIN = 17; // choice text, in px at normal text size
  const BODY = { x: 100, y: 140, nozzle: 256, width: 200 }; // in rocket sprite units

  function render(stage, q, opts) {
    const clock = RR.makeClock(), order = opts.order, reveal = q.reveal;
    let aimed = -1, locked = false, mode = 'tile', view = 'pick', docked = -1, unit = 50;
    const pos = { x: 0, y: 0, a: 0, s: 1 };

    /* ---------- parts ---------- */
    const moons = order.map((choice, i) => {
      const pair = { ko: q.choices.ko[choice], en: q.choices.en[choice] };
      const art = RR.art('lunar-' + (i + 1)), tag = h('span.mp-tag', { hidden: true });
      const label = h('span.mp-label', null, h('span.mp-text', null, RR.inLanguages(pair)));
      const row = reveal && reveal.type === 'altitude' ? reveal.rows.find(r => r.c === choice) : null;
      if (row && /^\d+$/.test(pair.ko)) label.classList.add('number');
      if (row && reveal.show && pair.ko !== row.v) label.append(h('span.mp-value.sr', { hidden: true }, RR.inLanguages(RR.numberPair(row.v))));
      const button = h('button.mp', { type: 'button', role: 'radio', 'aria-checked': 'false', tabindex: i ? '-1' : '0' }, h('span.mp-moon', { 'aria-hidden': 'true' }, art), label, tag);
      button.addEventListener('click', () => aim(i));
      return { choice, button, art, tag, label, row, moon: button.firstChild, text: label.firstChild };
    });
    const group = h('div.moons', { role: 'radiogroup', 'aria-label': t('moonsLabel') }, moons.map(m => m.button));
    const course = document.createElementNS(RR.NS, 'svg');
    course.setAttribute('class', 'mp-course');
    course.setAttribute('aria-hidden', 'true');
    const rocketArt = RR.art('rocket'), rocket = h('div.mp-rocket', { 'aria-hidden': 'true' }, rocketArt);
    const pad = h('div.mp-pad', { 'aria-hidden': 'true' }, h('span.mp-ground'), opts.hugsby || null);
    const caption = h('p.mp-caption', { hidden: true }, t('revealOrder'));
    const axis = h('div.mp-axis', { hidden: true, 'aria-hidden': 'true' }, h('b', null, t('revealTop')), h('i'), h('b', null, t('revealBottom')));
    stage.append(caption, axis, group, pad, course, rocket);
    const fx = RR.makeFx(stage, clock);

    /* ---------- measuring ---------- */
    const box = el => {
      const a = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
      return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height };
    };
    const place = () => {
      rocket.style.transform = `translate(${pos.x - unit / 2}px,${pos.y - unit * BODY.y / BODY.width}px) rotate(${pos.a}deg) scale(${pos.s})`;
    };
    const legs = s => unit * s * (BODY.nozzle - BODY.y) / BODY.width; // body centre to nozzle
    function home() {
      const p = box(pad);
      return { x: p.x + p.w / 2, y: p.y + p.h - legs(1) - 7, a: 0, s: 1 };
    }
    // Where the rocket stands on a moon. It never stands on the words: those are always drawn above it.
    function dock(i) {
      const m = box(moons[i].moon), l = box(moons[i].label);
      if (view === 'solo' && document.documentElement.dataset.layout !== 'narrow') return { x: m.x + m.w * .86, y: m.y + m.h * .8 - legs(.9), a: 0, s: .9 };
      if (mode === 'tile' && view === 'pick') {
        const s = .84;
        return { x: Math.min(stage.clientWidth - unit * .42, m.x + m.w * .86), y: l.y - legs(s) + 3, a: 0, s };
      }
      const s = Math.min(.9, m.h / (unit * 1.25));
      return { x: m.x + m.w * .56, y: m.y + m.h - legs(s) + 1, a: 0, s };
    }

    /* ---------- layout ---------- */
    // One text size for all four choices, so no moon stands out
    function largestThatFits(max, min) {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      stage.classList.remove('wraps');
      for (let size = max; size >= min; size -= 1) {
        group.style.setProperty('--fs', size / 16 + 'rem');
        const inside = m => (view !== 'pick' && m.label.classList.contains('number')) || m.text.scrollWidth <= m.text.clientWidth + 1 && m.label.scrollWidth <= m.label.clientWidth + 1
          && (view !== 'order' || m.text.getBoundingClientRect().left >= m.label.getBoundingClientRect().left + 1.95 * rem);
        if (moons.every(inside)) return true;
      }
      stage.classList.add('wraps');
      return false;
    }
    function layout() {
      if (!stage.clientWidth) return;
      stackDigits();
      const wide = document.documentElement.dataset.layout !== 'narrow', short = document.documentElement.dataset.short === 'yes';
      const room = opts.space(), root = Math.max(1, parseFloat(getComputedStyle(document.documentElement).fontSize) / 16);
      const padHeight = short ? 58 : view === 'lined' && room < 440 ? 56 : Math.max(66, Math.min(150, room * .19));
      unit = Math.round(Math.max(36, Math.min(92, padHeight * .68)));
      rocket.style.width = unit + 'px';
      stage.style.setProperty('--pad', padHeight + 'px');
      stage.classList.remove('tile', 'card');
      stage.classList.add('tile');
      if (view === 'lined') {
        mode = 'card';
        stage.classList.replace('tile', 'card');
        const rows = 4 + (reveal.rails ? 1.2 : 0) + .6;
        stage.style.setProperty('--moon', Math.max(34, Math.min(64, (room - padHeight) / rows - 7)) + 'px');
        largestThatFits(20, CARD_MIN);
      } else if (view === 'pick') {
        mode = largestThatFits(Math.min(TILE_MAX, wide && !short ? TILE_MAX : 32), TILE_MIN) ? 'tile' : 'card';
        if (mode === 'card') {
          stage.classList.replace('tile', 'card');
          largestThatFits(wide && !short ? CARD_MAX + 3 : CARD_MAX - 3, CARD_MIN);
        }
        const label = Math.max(...moons.map(m => m.label.offsetHeight)), row = (room - padHeight) / 2;
        const size = mode === 'tile' ? Math.min(row - label * .8 - 16, group.clientWidth * .36, 190) : Math.min(76, (room - padHeight) / 4 - 14);
        stage.style.setProperty('--moon', Math.max(short ? 44 : 54, size) + 'px');
      } else {
        stage.classList.replace('tile', 'card');
        const rows = view === 'order' ? 4 + (reveal.rails ? 1.1 : 0) + .5 : 1.6;
        const size = Math.max(short ? 34 : 42, Math.min(wide ? 92 : 62, (room - 40) / rows - 18));
        stage.style.setProperty('--moon', size + 'px');
        largestThatFits(view === 'order' ? (wide && !short ? 34 : 24) : 30, CARD_MIN);
      }
      fx.size();
      Object.assign(pos, docked >= 0 ? dock(docked) : home());
      place();
      drawCourse();
    }

    /* ---------- course ---------- */
    function path(from, to) {
      const bend = view !== 'pick' || mode === 'card' ? { x: from.x + (to.x - from.x) * .85, y: from.y + (to.y - from.y) * .3 } : { x: from.x + (to.x - from.x) * .62, y: from.y + (to.y - from.y) * .4 };
      const at = k => {
        const m = 1 - k;
        return {
          x: m * m * from.x + 2 * m * k * bend.x + k * k * to.x,
          y: m * m * from.y + 2 * m * k * bend.y + k * k * to.y,
          a: Math.atan2(m * (bend.x - from.x) + k * (to.x - bend.x), -(m * (bend.y - from.y) + k * (to.y - bend.y))) * 57.3
        };
      };
      return { at, d: `M${from.x} ${from.y}Q${bend.x} ${bend.y} ${to.x} ${to.y}` };
    }
    function drawCourse() {
      course.innerHTML = '';
      if (aimed < 0 || docked >= 0 || view === 'done') return;
      const { d } = path(home(), dock(aimed)), end = dock(aimed);
      course.innerHTML = `<path d="${d}" stroke="#0F3236" stroke-width="9"/><path d="${d}" stroke="#FFC94A" stroke-width="4.5" stroke-dasharray="1 11"/>`
        + `<circle cx="${end.x}" cy="${end.y}" r="13" stroke="#0F3236" stroke-width="8"/><circle cx="${end.x}" cy="${end.y}" r="13" stroke="#FFC94A" stroke-width="3.5"/>`;
    }

    /* ---------- aiming ---------- */
    let turning = null;
    function aim(i, quiet) {
      const m = moons[i];
      if (locked || !m || m.button.getAttribute('aria-disabled') === 'true') return false;
      if (aimed !== i && !quiet) RR.sound.play('step');
      aimed = i;
      moons.forEach((other, k) => {
        other.button.setAttribute('aria-checked', String(k === i));
        other.button.tabIndex = k === i ? 0 : -1;
      });
      drawCourse();
      const from = pos.a, to = path(home(), dock(i)).at(.02).a;
      if (turning) turning();
      if (RR.reduced()) {
        pos.a = to;
        place();
      } else {
        let live = true;
        turning = () => { live = false; };
        clock.tween(260, k => { if (live) { pos.a = from + (to - from) * k; place(); } }, RR.ease.back);
      }
      opts.onAim(i);
      return true;
    }
    function clearAim() {
      aimed = -1;
      moons.forEach(m => m.button.setAttribute('aria-checked', 'false'));
      const first = moons.find(m => m.button.getAttribute('aria-disabled') !== 'true');
      moons.forEach(m => { m.button.tabIndex = m === first ? 0 : -1; });
      drawCourse();
    }
    group.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      let i = moons.findIndex(m => m.button === document.activeElement);
      for (let n = 0; n < 4; n++) {
        i = (i + step + 4) % 4;
        if (aim(i)) return moons[i].button.focus({ preventScroll: true });
      }
    });

    /* ---------- flying ---------- */
    async function travel(from, to, ms, landing) {
      const { at } = path(from, to), start = pos.a;
      await clock.tween(ms, k => {
        const e = RR.ease.inOut(k), p = at(e), settle = Math.max(0, (k - .72) / .28);
        pos.x = p.x;
        pos.y = p.y - (landing ? Math.sin(settle * Math.PI) * 9 : 0);
        pos.a = k < .12 ? start + (p.a - start) * (k / .12) : p.a * (1 - settle);
        pos.s = from.s + (to.s - from.s) * e;
        const back = (pos.a + 180) / 57.3, reach = legs(pos.s);
        fx.trail(pos.x + Math.sin(back) * reach, pos.y - Math.cos(back) * reach, opts.combo, back - Math.PI / 2);
        place();
      });
      Object.assign(pos, to);
      place();
    }
    async function fade(to) {
      rocket.classList.add('fade');
      await clock.wait(200);
      Object.assign(pos, to);
      place();
      rocket.classList.remove('fade');
      await clock.wait(200);
    }
    async function rumble() {
      const x = pos.x;
      await clock.tween(280, () => {
        pos.x = x + (Math.random() - .5) * 4;
        if (Math.random() < .5) fx.add('puff', x, pos.y + legs(1), 2, { spread: 100, size: unit * .16, life: 600 });
        place();
      });
      pos.x = x;
    }

    async function fly(found) {
      locked = true;
      const i = aimed, m = moons[i];
      course.classList.add('flying');
      if (RR.reduced()) await fade(dock(i));
      else {
        await rumble();
        rocketArt.classList.add('is-flying');
        RR.sound.play('flight', 1);
        await travel({ ...pos, ...home(), a: pos.a }, dock(i), 950, true);
        rocketArt.classList.remove('is-flying');
      }
      course.classList.remove('flying');
      docked = i;
      drawCourse();
      if (found) await boardAlien(m);
      else await nobody(m);
      locked = false;
    }
    async function nobody(m) {
      const b = box(m.moon);
      RR.sound.play('miss');
      m.art.classList.add('is-empty');
      fx.add('puff', b.x + b.w * .5, b.y + b.h * .55, 16, { spread: 190, size: Math.max(12, b.w * .17), life: 850, up: 24 });
      if (!RR.reduced()) await clock.tween(420, k => { m.moon.style.transform = `rotate(${Math.sin(k * 14) * 6 * (1 - k)}deg)`; });
      visit(moons.indexOf(m));
      if (!RR.reduced()) await clock.wait(520);
      docked = -1;
      clearAim();
      if (RR.reduced()) return fade(home());
      rocketArt.classList.add('is-flying');
      const back = home(), from = { ...pos };
      await clock.tween(720, k => {
        const e = RR.ease.inOut(k);
        pos.x = from.x + (back.x - from.x) * e;
        pos.y = from.y + (back.y - from.y) * e - Math.sin(k * Math.PI) * 26;
        pos.a = Math.sin(k * Math.PI) * (back.x < from.x ? -24 : 24);
        pos.s = from.s + (back.s - from.s) * e;
        place();
      });
      rocketArt.classList.remove('is-flying');
      Object.assign(pos, back);
      place();
    }
    async function boardAlien(m) {
      const b = box(m.moon), size = Math.max(40, Math.min(110, b.w * .56));
      m.art.classList.add('is-found');
      const alien = h('div.mp-alien', { 'aria-hidden': 'true', style: `width:${size}px` }, RR.art('alien-' + opts.alien, 'is-happy'));
      stage.append(alien);
      const x0 = b.x + b.w * .18 - size / 2, y0 = b.y + b.h * .2, y1 = b.y - size * .62;
      RR.sound.play('pop');
      if (!RR.reduced()) {
        await clock.tween(420, k => { alien.style.transform = `translate(${x0}px,${y0 + (y1 - y0) * RR.ease.back(k)}px) rotate(${Math.sin(k * 9) * 8}deg)`; });
        alien.classList.add('front');
        await clock.wait(260);
        const x1 = pos.x - size / 2, y2 = pos.y - size * .75;
        await clock.tween(480, k => {
          alien.style.transform = `translate(${x0 + (x1 - x0) * k}px,${y1 + (y2 - y1) * k - Math.sin(k * Math.PI) * 34}px) rotate(${k * 360}deg) scale(${1 - .45 * k})`;
        });
      }
      alien.remove();
      aboard();
      RR.sound.play('land', Math.min(3, opts.combo + (opts.firstTry() ? 1 : 0)));
      fx.add('star', pos.x, pos.y - unit * .4, 18, { spread: 220, up: 70, g: 260, size: 13, life: 1000 });
      if (!RR.reduced()) {
        const y = pos.y;
        await clock.tween(560, k => { pos.y = y - Math.abs(Math.sin(k * Math.PI * 2)) * unit * .28; pos.a = Math.sin(k * 12) * 8 * (1 - k); place(); });
        pos.y = y;
        pos.a = 0;
        place();
      }
    }
    function aboard() {
      if (!rocketArt.querySelector('.rk-passenger').childNodes.length) RR.artInto(rocketArt, '.rk-passenger', 'alien-' + opts.alien, 'is-happy');
    }

    /* ---------- marks on moons ---------- */
    function setTag(m, icon, text) {
      m.tag.replaceChildren(RR.icon(icon), h('span', null, text));
      m.tag.hidden = false;
    }
    function visit(i) {
      const m = moons[i];
      m.art.classList.add('is-empty');
      m.button.classList.add('visited');
      m.button.setAttribute('aria-disabled', 'true');
      setTag(m, 'close', t('moonVisited'));
    }
    const right = () => moons.findIndex(m => m.choice === q.answer);
    function showRight() {
      moons.forEach((m, i) => {
        if (i === right()) {
          m.button.classList.add('right');
          setTag(m, 'check', t(view === 'order' || docked >= 0 ? 'answerTag' : 'moonRight'));
        } else m.button.setAttribute('aria-disabled', 'true');
      });
    }

    /* ---------- after the answer: the moons take their places ---------- */
    // Measure, change the page, then glide every part from where it was to where it is
    async function glide(change) {
      const parts = [...moons.flatMap(m => [m.moon, m.label]), rocket], before = parts.map(p => p.getBoundingClientRect()), was = { ...pos };
      change();
      layout();
      if (RR.reduced()) return;
      const now = { ...pos }, moves = parts.map((p, i) => {
        const a = before[i], b = p.getBoundingClientRect();
        return { p, x: a.left - b.left, y: a.top - b.top, k: b.width ? a.width / b.width : 1, moon: p.classList.contains('mp-moon') };
      });
      const start = moves.pop();
      await clock.tween(780, k => {
        const left = 1 - k;
        moves.forEach(({ p, x, y, k: size, moon }) => { p.style.transform = left ? `translate(${x * left}px,${y * left}px)` + (moon ? ` scale(${1 + (size - 1) * left})` : '') : ''; });
        pos.x = now.x + start.x * left;
        pos.y = now.y + start.y * left;
        pos.s = now.s + (was.s - now.s) * left;
        place();
      }, RR.ease.inOut);
    }
    // Large text on a phone: one row per number would leave tiny digits, so each number stands in rows of four instead
    let columnCount = 0;
    function setColumns(n) {
      columnCount = n;
      stage.style.setProperty('--cols', n);
      stage.style.setProperty('--first', 4 - (n - 1) % 4);
      stackDigits();
    }
    function stackDigits() {
      const root = document.documentElement.dataset;
      stage.classList.toggle('stacked', root.big === 'yes' && root.layout === 'narrow' && (columnCount > 7 || g.innerWidth < 360));
    }
    // After a first miss on a small screen: the four numbers stand under each other in a place chart, still to be picked from.
    // Same order as before, nothing ringed. On a big screen the chart is in the report instead.
    function lineUp(animate) {
      if (view !== 'pick' || !reveal || reveal.type !== 'altitude') return Promise.resolve();
      const change = () => {
        view = 'lined';
        stage.classList.add('lined');
        const limits = reveal.rails || [], columns = Math.max(...reveal.rows.map(r => r.v.length), ...limits.map(v => v.length));
        const cells = v => h('span.mp-digits', { 'aria-hidden': 'true' }, RR.reveals.cells(v, columns));
        setColumns(columns);
        moons.forEach(m => {
          const value = m.label.querySelector('.mp-value'); // the same number for a screen reader
          if (value) value.hidden = false;
          m.label.append(cells(m.row.v));
        });
        group.prepend(h('div.mp-heads.mp-digits', { 'aria-hidden': 'true' }, RR.reveals.heads(columns)));
        if (reveal.rails) {
          group.querySelector('.mp-heads').after(limit(limits[0], 'railLow', cells));
          group.append(limit(limits[1], 'railHigh', cells));
        }
      };
      if (animate) return glide(change);
      change();
      layout();
      return Promise.resolve();
    }
    const limit = (v, key, cells) => h('p.mp-limit', null, h('span.sr', null, t(key, { value: RR.pick(RR.numberPair(v)) })), RR.icon(key === 'railLow' ? 'up' : 'down'), cells(v));
    function takeOrder() {
      stage.classList.remove('lined');
      group.querySelectorAll('.mp-digits, .mp-limit').forEach(e => e.remove());
      // the numbers stay in columns from the ones place. Ringed: where the answer first differs from its nearest rival
      const columns = Math.max(...reveal.rows.map(r => r.v.length)), decided = RR.decision(reveal);
      const ring = row => (decided && [decided.answer, decided.rival].includes(row.v) ? new Set([decided.place]) : null);
      setColumns(columns);
      group.prepend(h('div.mp-heads.mp-digits', { 'aria-hidden': 'true' }, RR.reveals.heads(columns)));
      view = 'order';
      stage.classList.add('order');
      caption.hidden = axis.hidden = false;
      reveal.rows.forEach((row, k) => {
        const m = moons.find(v => v.choice === row.c);
        m.button.style.order = k * 2 + 2;
        const value = m.label.querySelector('.mp-value');
        if (value) value.hidden = false;
        m.label.append(h('span.mp-figures', { 'aria-hidden': 'true' }, h('span.mp-digits', null, RR.reveals.cells(row.v, columns, ring(row))),
          RR.lang === 'ko' ? null : h('span.mp-commas', { lang: 'en' }, RR.commas(row.v))));
        if (row.bad) m.label.append(h('span.mp-bad', null, t('breaksRule')));
      });
      if (reveal.rails) {
        const [low, high] = reveal.rails, above = v => reveal.rows.filter(r => BigInt(r.v) > BigInt(v)).length;
        const rail = (v, key) => h('p.mp-rail', { style: `order:${above(v) * 2 + 1}` }, h('span', null, t(key, { value: RR.pick(RR.numberPair(v)) })));
        group.append(rail(high, 'railHigh'), rail(low, 'railLow'));
      }
    }
    function settle(animate) {
      const change = () => {
        if (reveal && reveal.type === 'altitude') takeOrder();
        else {
          view = 'solo';
          stage.classList.add('solo');
        }
        if (docked >= 0) stage.classList.add('landed');
        showRight();
      };
      if (animate) return glide(change);
      change();
      layout();
      return Promise.resolve();
    }

    /* ---------- start, or pick up where a language change left off ---------- */
    opts.visited.forEach(visit);
    clearAim();
    layout();
    const watcher = new ResizeObserver(() => { if (!locked) layout(); });
    watcher.observe(stage);
    if (g.document.fonts && g.document.fonts.ready) g.document.fonts.ready.then(() => { if (!locked && stage.isConnected) layout(); });

    return {
      aim, fly, settle, layout, lineUp,
      get aimed() { return aimed; },
      choiceAt: i => moons[i].choice,
      hugsbyBox: () => pad,
      number(n) { if (moons[n - 1] && aim(n - 1)) moons[n - 1].button.focus({ preventScroll: true }); },
      getSetting: () => ({ moon: aimed }),
      lock(v) { locked = v; },
      // she has the alien: the rocket stays on the right moon
      land() { docked = right(); aboard(); moons[docked].art.classList.add('is-found'); stage.classList.add('landed'); layout(); showRight(); },
      aimAtRight() { aimed = -1; moons[right()].button.removeAttribute('aria-disabled'); aim(right(), true); },
      glow(on) { group.classList.toggle('glow', on); },
      destroy() { watcher.disconnect(); clock.destroy(); }
    };
  }

  RR.registerPuzzleType({ type: 'moon-pick', render });
})(typeof window !== 'undefined' ? window : globalThis);
