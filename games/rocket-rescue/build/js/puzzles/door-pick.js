/* Puzzle type door-pick: an alien waits behind a shut space door with a big hinge, and the name of the angle opens it.
   It takes the place of the four moons in a question and offers the same functions as moon-pick.js; the flight around it is lesson-flight.js.
   The door turns on its hinge by exactly the angle of the question, past a dashed square corner that stands at 90 degrees.
   Before that the picture is the same for every question and nothing in it moves. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, A = RR.angles;
  const { s, at, n1, g0, line, word, slice, arc, INK, MUSTARD, SKY, GREEN, LIME, CORAL } = RR.angleArt.kit;
  const W = 360, H = 284, HX = 174, HY = 166, LONG = 134, THICK = 21; // the scene, the hinge, the door leaf
  const PORT = { x: 246, y: 215, r: 31 }, OUT = { x: 82, y: 221, size: 74 }; // the round window, and where the alien lands
  const STEEL = '#8FB8AF', STEEL_DARK = '#5C8F88', CREAM = '#FFF4DE', ORANGE = '#F3A94B';
  const svg = (cls, ...kids) => s('svg', { viewBox: `0 0 ${W} ${H}`, class: cls, 'aria-hidden': 'true', focusable: 'false' }, ...kids);
  const rect = (x, y, w, ht, rx, fill, more) => s('rect', { x, y, width: w, height: ht, rx, fill, stroke: INK, 'stroke-width': 3, ...more });
  const bolt = (x, y, r = 2.6) => s('circle', { cx: x, cy: y, r, fill: CREAM, stroke: INK, 'stroke-width': 1.6 });
  const flat = { stroke: 'none' };

  /* ---------- the picture ---------- */
  function backdrop() {
    const stars = [[24, 34, 1.6], [58, 92, 1.2], [96, 22, 1.4], [130, 66, 1.1], [222, 26, 1.3], [262, 74, 1.7], [318, 30, 1.5], [342, 92, 1.2], [30, 140, 1.2], [300, 122, 1.1], [-40, 48, 1.5], [-92, 118, 1.3], [-150, 30, 1.7], [-210, 96, 1.2], [404, 52, 1.6], [452, 130, 1.2], [506, 26, 1.4], [560, 100, 1.6]];
    const mark = s('g', { class: 'dp-corner' }, line(`M${HX} ${HY}V${HY - LONG - 8}`, CREAM, 3, { 'stroke-dasharray': '7 6' }), line(`M${HX + 20} ${HY}V${HY - 20}H${HX}`, CREAM, 2.6, { 'stroke-dasharray': '5 4' }));
    return svg('dp-back',
      stars.map(([x, y, r]) => s('circle', { cx: x, cy: y, r, fill: '#CFE7DF' })),
      s('g', {}, s('circle', { cx: 42, cy: 62, r: 17, fill: '#E58C6F', stroke: INK, 'stroke-width': 2.4 }), s('path', { d: 'M27 55Q42 63 58 56M25 65Q42 73 58 66', fill: 'none', stroke: '#C5674E', 'stroke-width': 3 }), s('ellipse', { cx: 42, cy: 63, rx: 27, ry: 6, fill: 'none', stroke: '#F6D9A8', 'stroke-width': 3.4, transform: 'rotate(-16 42 63)' })),
      // the ground
      s('path', { d: `M-900 250Q-420 236 0 247Q60 236 140 242T300 240T${W} 245Q820 238 1300 250V${H - 1}H-900Z`, fill: '#DDB586', stroke: INK, 'stroke-width': 3 }), s('path', { d: `M-900 262Q-420 268 0 262Q90 250 180 258T${W} 258Q820 268 1300 262V${H - 2.5}H-900Z`, fill: '#CFA273' }),
      [[36, 266, 13, 4], [120, 273, 9, 3], [334, 268, 12, 4], [-70, 268, 14, 4], [-170, 262, 9, 3], [430, 264, 10, 3], [520, 271, 14, 4]].map(([x, y, a, b]) => s('ellipse', { cx: x, cy: y, rx: a, ry: b, fill: '#B98A5E' })),
      line(`M${HX - LONG} ${HY}A${LONG} ${LONG} 0 0 1 ${HX + LONG} ${HY}`, '#8FB8AF', 1.6, { 'stroke-dasharray': '2 7', 'stroke-linecap': 'round', opacity: .75 }), mark,
      // the pod: feet, body, light and shade, the round window
      [190, 288].map(x => s('path', { d: `M${x} 246L${x - 6} 264H${x + 24}L${x + 18} 246Z`, fill: '#46716D', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' })),
      rect(HX, HY, 144, 86, 15, STEEL), s('path', { d: `M${HX + 1.5} ${HY + 52}V${HY + 71}A13.5 13.5 0 0 0 ${HX + 15} ${HY + 84.5}H${HX + 129}A13.5 13.5 0 0 0 ${HX + 142.5} ${HY + 71}V${HY + 52}Z`, fill: STEEL_DARK }),
      line(`M${HX + 10} ${HY + 10}H${HX + 134}`, '#C9E2DA', 4, { 'stroke-linecap': 'round' }), line(`M${HX + 1.5} ${HY + 52}H${HX + 142.5}`, INK, 2, { opacity: .45 }),
      [[16, 24], [16, 72], [128, 24], [128, 72]].map(([x, y]) => bolt(HX + x, HY + y)),
      rect(HX + 14, HY + 38, 13, 26, 5, CORAL, { 'stroke-width': 2.4 }), line(`M${HX + 17} ${HY + 46}H${HX + 24}M${HX + 17} ${HY + 52}H${HX + 24}M${HX + 17} ${HY + 58}H${HX + 24}`, INK, 1.8),
      rect(HX + 116, HY + 38, 14, 26, 5, MUSTARD, { 'stroke-width': 2.4 }), s('circle', { cx: HX + 123, cy: HY + 46, r: 3, fill: '#fff', stroke: INK, 'stroke-width': 1.4 }), s('circle', { cx: HX + 123, cy: HY + 56, r: 3, fill: '#fff', stroke: INK, 'stroke-width': 1.4 }),
      s('circle', { cx: PORT.x, cy: PORT.y, r: PORT.r + 6, fill: ORANGE, stroke: INK, 'stroke-width': 3 }), s('circle', { cx: PORT.x, cy: PORT.y, r: PORT.r, fill: '#173F45', stroke: INK, 'stroke-width': 2.6 }));
  }
  // The leaf lies along the ground line of the hinge: its lower edge is the side of the angle
  function leaf() {
    const stripes = Array.from({ length: 5 }, (_, i) => s('path', { d: `M${18 + i * 17} -3.5L${27 + i * 17} -${THICK - 3.5}H${35.5 + i * 17}L${26.5 + i * 17} -3.5Z`, fill: '#8A5A14', opacity: .55 }));
    return s('g', { class: 'dp-leaf' },
      s('path', { d: `M83 -${THICK}V-${THICK + 11}Q83 -${THICK + 17} 89 -${THICK + 17}H107Q113 -${THICK + 17} 113 -${THICK + 11}V-${THICK}`, fill: 'none', stroke: INK, 'stroke-width': 9, 'stroke-linejoin': 'round' }),
      s('path', { d: `M83 -${THICK}V-${THICK + 11}Q83 -${THICK + 17} 89 -${THICK + 17}H107Q113 -${THICK + 17} 113 -${THICK + 11}V-${THICK}`, fill: 'none', stroke: CORAL, 'stroke-width': 4.4, 'stroke-linejoin': 'round' }),
      rect(2, -THICK, LONG - 2, THICK, 6, MUSTARD), stripes, line(`M10 -${THICK - 5}H${LONG - 9}`, '#FFE9B0', 2.6, { 'stroke-linecap': 'round' }),
      rect(LONG - 22, -THICK - 4, 24, THICK + 4, 6, STEEL), s('circle', { class: 'dp-lamp', cx: LONG - 10, cy: -THICK / 2 - 2, r: 4.4, stroke: INK, 'stroke-width': 2 }),
      line(`M4 0H${LONG}`, INK, 4.4, { 'stroke-linecap': 'round' }));
  }
  function hinge() {
    const teeth = Array.from({ length: 8 }, (_, i) => { const [x, y] = at(i * 45 + 22.5, 15.5); return s('circle', { cx: x, cy: y, r: 4, fill: STEEL_DARK, stroke: INK, 'stroke-width': 2.2 }); });
    return [teeth, s('circle', { r: 15, fill: '#C9E2DA', stroke: INK, 'stroke-width': 3 }), s('circle', { r: 8, fill: ORANGE, stroke: INK, 'stroke-width': 2.4 }), s('circle', { r: 2.6, fill: INK })];
  }

  function render(stage, q, opts) {
    const { size, parts, kind } = q.door, big = document.documentElement.dataset.big === 'yes', answer = q.answer, clock = RR.makeClock();
    let aimed = -1, locked = false, open = false, out = false;

    /* ---------- parts ---------- */
    const wedges = s('g', { class: 'dp-wedge' }), labels = s('g', { class: 'dp-labels' }), door = leaf(), pivot = s('g', { class: 'dp-pivot' }, hinge()), turning = s('g', { transform: `translate(${HX} ${HY})` }, wedges, door, pivot);
    const glass = s('g', {}, s('path', { d: `M${PORT.x - 21} ${PORT.y - 8}A23 23 0 0 1 ${PORT.x - 4} ${PORT.y - 23}`, fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .8 }));
    const art = RR.art('alien-' + opts.alien), inside = h('div.dp-port', null, art), friend = h('div.dp-friend', { hidden: true }, RR.art('alien-' + opts.alien, 'is-happy'));
    const guard = h('div.dp-guard', { hidden: !opts.hugsby }, opts.hugsby || null), front = svg('dp-front', glass, turning, labels), corner = backdrop();
    const scene = h('div.dp-scene', { 'aria-hidden': 'true' }, corner, inside, front, guard, friend), seen = h('p.sr', null, t('doorScene')), caption = h('p.dp-caption', { hidden: true });
    const words = opts.order.map((choice, i) => {
      const state = h('span.dp-state'), button = h('button.dp-word', { type: 'button', role: 'radio', 'aria-checked': 'false', tabindex: i ? '-1' : '0' }, h('span.dp-name', null, RR.inLanguages({ ko: q.choices.ko[choice], en: q.choices.en[choice] })), state);
      button.addEventListener('click', () => aim(i));
      return { choice, button, state, tried: false };
    });
    const right = words.findIndex(w => w.choice === answer);
    const group = h('div.dp-words', { role: 'radiogroup', 'aria-label': t('doorGroup') }, words.map(w => w.button));
    stage.classList.add('dp-stage');
    stage.append(seen, scene, caption, group);
    const fx = RR.makeFx(stage, clock);

    // chosen, tried and right are said in words and shown by ring, tick and word, never by colour alone
    function paint() {
      const first = words.findIndex(w => w.button.getAttribute('aria-disabled') !== 'true');
      words.forEach((w, i) => {
        const on = i === aimed, good = open && i === right, said = w.tried ? t('pickTried') : good ? t('answerTag') : '';
        w.button.setAttribute('aria-checked', String(on));
        w.button.tabIndex = (aimed >= 0 ? on : i === first) ? 0 : -1;
        w.button.classList.toggle('tried', w.tried);
        w.button.classList.toggle('right', good);
        w.button.hidden = open && !good;
        w.state.replaceChildren(...[on || good ? RR.icon('check') : null, said ? h('span', null, said) : null].filter(Boolean));
      });
    }

    /* ---------- choosing ---------- */
    function aim(i, quiet) {
      const w = words[i];
      if (locked || !w || w.button.getAttribute('aria-disabled') === 'true') return false;
      if (aimed !== i && !quiet) RR.sound.play('step');
      aimed = i;
      paint();
      opts.onAim(i);
      return true;
    }
    group.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      let i = words.findIndex(w => w.button === document.activeElement);
      for (let n = 0; n < 4; n++) {
        i = (i + step + 4) % 4;
        if (aim(i)) return words[i].button.focus(); // and into view (A11Y-B28)
      }
      return undefined;
    });

    /* ---------- laying out: the scene takes what the words leave ---------- */
    function layout() {
      const css = getComputedStyle(stage), inner = stage.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
      if (!(inner > 0)) return;
      const gap = parseFloat(css.rowGap) || 0, rest = group.offsetHeight + gap + (caption.hidden ? 0 : caption.offsetHeight + gap) + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom) + 4;
      const width = Math.min(inner, 760, Math.max(Math.min(inner, 236), (opts.space() - rest) * W / H));
      stage.style.setProperty('--door', Math.floor(width) + 'px');
      fx.size();
    }

    /* ---------- the door ---------- */
    const DEGREE = v => `${n1(v)}`;
    function pose(v) {
      door.setAttribute('transform', `rotate(${DEGREE(-v)})`);
      pivot.setAttribute('transform', `rotate(${DEGREE(-v)})`);
      const cut = parts ? Math.min(v, parts[0]) : v, R = 62;
      wedges.replaceChildren(...(v < .5 ? [] : [slice(0, cut, R, { fill: parts ? MUSTARD : LIME, opacity: .92 }), parts && v > parts[0] ? slice(parts[0], v, R, { fill: SKY, opacity: .95 }) : null,
        parts && v > parts[0] ? line(`M0 0L${at(parts[0], LONG - 14).join(' ')}`, CREAM, 2.6, { 'stroke-dasharray': '6 5' }) : null, line(arc(0, v, R), INK, 2.6), line(`M0 0H${LONG}`, INK, 3.4)].filter(Boolean)));
      if (v > 90) corner.querySelector('.dp-corner').classList.add('over');
    }
    const pill = (x, y, text, size, fill) => {
      const px = size * (big ? { 13: 1.3, 17: parts ? 1.2 : 1.4 }[size] || 1 : 1); // large text: the small labels grow too (QA-39)
      const w = [...text].reduce((sum, c) => sum + (c > '\u3000' ? 1 : .6), 0) * px + 16;
      const cx = Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, x));
      return s('g', { transform: `translate(${n1(cx)} ${n1(Math.max(px * .78 + 3, y))})` }, s('rect', { x: n1(-w / 2), y: n1(-px * .78), width: n1(w), height: n1(px * 1.56), rx: n1(px * .78), fill, stroke: INK, 'stroke-width': 2.4 }), word(0, 0, text, px));
    };
    // the size of one part: inside it when it is wide enough, otherwise beyond the end of the door
    const sizeAt = (a, b, text, fill) => { const m = (a + b) / 2, [x, y] = at(m, b - a >= 34 ? 88 : LONG + 21); return pill(HX + x, HY + y, text, 17, fill); };
    const tag = name => t({ acute: 'acuteAngle', right: 'rightAngle', obtuse: 'obtuseAngle' }[name]);
    function name() {
      const what = A.name(size), [x, y] = what === 'acute' ? [92, 104] : [290, what === 'right' ? 56 : big ? 40 : 50];
      const list = parts ? [sizeAt(0, parts[0], `${parts[0]}°`, '#FFE3A0'), sizeAt(parts[0], size, `${parts[1]}°`, '#BDEBEE')] : kind === 'size' ? [sizeAt(0, size, `${size}°`, '#fff')] : [];
      labels.replaceChildren(...list, what === 'right' ? null : pill(HX, HY - LONG - 17, tag('right'), 13, CREAM), s('g', { class: 'dp-plate' }, pill(x, y, tag(what), [...tag(what)].length > 8 ? 21 : big && what === 'obtuse' && !RR.korean() ? 22 : 26, LIME)));
      [...labels.childNodes].forEach(e => { if (e.nodeType === 3) e.remove(); });
      const say = t({ acute: 'doorAcute', right: 'doorRight', obtuse: 'doorObtuse' }[what], { name: RR.pick(A.NAMES[what]) });
      caption.textContent = say;
      caption.hidden = false;
      seen.textContent = '';
    }
    // One sweep, or one for each part. It waits a moment where it passes the square corner
    async function sweep(from, to) {
      const spin = async (a, b) => clock.tween(260 + (b - a) * 9, k => pose(a + (b - a) * RR.ease.inOut(k)));
      if (from < 90 && to >= 90) {
        await spin(from, 90);
        RR.sound.play('gate');
        corner.querySelector('.dp-corner').classList.add('reached');
        await clock.wait(to === 90 ? 120 : 260);
        if (to > 90) await spin(90, to);
      } else await spin(from, to);
    }
    async function swing(animate) {
      open = true;
      scene.classList.add('open');
      const stops = parts ? [parts[0], size] : [size];
      if (!animate) { guard.hidden = true; pose(size); name(); return; }
      if (RR.reduced()) {
        await clock.tween(100, k => { front.style.opacity = 1 - k; guard.style.opacity = 1 - k; });
        guard.hidden = true;
        pose(size);
        name();
        await clock.tween(200, k => { front.style.opacity = k; });
        front.style.opacity = '';
        return;
      }
      if (!guard.hidden) { // tickled: off he goes
        await clock.wait(420);
        clock.tween(900, k => { guard.style.transform = `translate(${n1(k * 46)}%,${n1(-Math.sin(k * 2.2) * 150)}%) rotate(${n1(k * 200)}deg) scale(${n1(1 - k * .45)})`; guard.style.opacity = k > .6 ? (1 - k) / .4 : 1; }).then(() => { guard.hidden = true; });
        await clock.wait(380);
      }
      RR.sound.play('lever');
      await clock.tween(170, k => { door.setAttribute('transform', `translate(0 ${n1(Math.sin(k * Math.PI) * 2.4)})`); }); // the latch
      let from = 0;
      for (const stop of stops) {
        RR.sound.play('swing', (260 + (stop - from) * 9) / 1000);
        await sweep(from, stop);
        from = stop;
        if (stops.length > 1 && stop !== size) await clock.wait(320);
      }
      await clock.tween(260, k => pose(size + Math.sin(k * 12) * 1.6 * (1 - k))); // it settles
      pose(size);
      name();
      layout();
      RR.sound.play('thud');
      await clock.tween(240, k => { labels.style.opacity = k; });
      labels.style.opacity = '';
    }
    const px = v => v / W * scene.clientWidth;
    // The alien hops out and stands in front of the door
    async function hop() {
      out = true;
      inside.hidden = true;
      friend.hidden = false;
      const place = (x, y, k, turn) => { friend.style.transform = `translate(${n1(px(x - OUT.x))}px,${n1(px(y - OUT.y))}px) rotate(${n1(turn)}deg) scale(${n1(k)})`; };
      if (RR.reduced()) return;
      RR.sound.play('pop');
      await clock.tween(760, k => place(PORT.x + (OUT.x - PORT.x) * k, PORT.y + (OUT.y - PORT.y) * k - Math.sin(k * Math.PI) * 112, .7 + .3 * k, -360 * RR.ease.inOut(k)));
      const b = stage.getBoundingClientRect(), r = scene.getBoundingClientRect();
      fx.add('star', r.left - b.left + px(OUT.x), r.top - b.top + px(OUT.y), 14, { spread: 170, up: 60, g: 220, size: 11, life: 850 });
      await clock.tween(520, k => { friend.style.transform = `translateY(${n1(-Math.abs(Math.sin(k * Math.PI * 2)) * px(15) * (1 - k * .5))}px)`; });
      friend.style.transform = '';
    }

    async function fly(found) {
      locked = true;
      if (found) {
        if (!open) { await swing(true); paint(); }
        RR.sound.play('land', Math.min(3, opts.combo + (opts.firstTry() ? 1 : 0)));
        await hop();
      } else {
        RR.sound.play('thud');
        if (!RR.reduced()) await clock.tween(460, k => { // it rattles but stays shut
          const d = Math.sin(k * 46) * 3.2 * (1 - k);
          door.setAttribute('transform', `translate(${n1(d)} ${n1(-Math.abs(d) * .5)})`);
          guard.style.transform = `translateY(${n1(-Math.abs(d) * .8)}px)`;
        });
        door.setAttribute('transform', 'rotate(0)');
        guard.style.transform = '';
        RR.sound.play('miss');
        tried(aimed);
        aimed = -1;
        paint();
      }
      locked = false;
    }
    function tried(i) {
      words[i].tried = true;
      words[i].button.setAttribute('aria-disabled', 'true');
    }
    async function settle(animate) {
      if (!open) await swing(animate);
      words.forEach((w, i) => { if (i !== right) w.button.setAttribute('aria-disabled', 'true'); });
      paint();
      layout();
    }

    /* ---------- start, or take up a question again ---------- */
    pose(0);
    opts.visited.forEach(tried);
    paint();
    layout();
    const watcher = new ResizeObserver(() => { if (!locked) layout(); });
    watcher.observe(stage);

    return {
      aim, fly, settle, layout,
      lineUp: () => Promise.resolve(),
      get aimed() { return aimed; },
      choiceAt: i => words[i].choice,
      number(n) { if (words[n - 1] && aim(n - 1)) words[n - 1].button.focus(); },
      getSetting: () => ({ name: aimed }),
      lock(v) { locked = v; },
      land() { // she has the alien
        words[right].button.setAttribute('aria-disabled', 'true');
        if (!out) { out = true; inside.hidden = true; friend.hidden = false; }
        paint();
        layout();
      },
      aimAtRight() { words[right].button.removeAttribute('aria-disabled'); aim(right, true); },
      glow() {}, // still before the answer
      texts: () => [open ? caption.textContent : t('doorScene')],
      destroy() { watcher.disconnect(); clock.destroy(); }
    };
  }

  RR.registerPuzzleType({ type: 'door-pick', render });
})(window);
