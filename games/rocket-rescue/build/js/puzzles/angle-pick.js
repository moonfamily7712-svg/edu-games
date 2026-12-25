/* Puzzle type angle-pick: four angles to choose from, as hungry Munchers or as plain drawings.
   It takes the place of the four moons in a question and offers the same functions as moon-pick.js; the flight around it is lesson-flight.js.
   A tap or an arrow key only selects. Until the lever is used nothing here moves, and all four are drawn to one scale. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, A = RR.angles;

  function render(stage, q, opts) {
    const spec = q.angles, { items } = spec, munch = A.kind(spec) === 'muncher', corners = spec.goal === 'over' || spec.goal === 'under';
    const clock = RR.makeClock(), answer = A.label(q.choices.ko[q.answer]), text = A.describe(items, A.kind(spec)).map(RR.pick);
    let aimed = -1, locked = false, view = 'pick', fed = false, drawnFor = 0, figure = null;

    /* ---------- parts ---------- */
    const cards = opts.order.map((choice, i) => {
      const pic = munch ? RR.angleArt.muncher(items[i], i) : RR.angleArt.drawing(items[i]);
      const state = h('span.ap-state'), words = h('span.sr', { id: 'ap-words-' + i }, text[i]);
      const button = h('button.ap-card' + (munch ? '.munch' : ''), { type: 'button', role: 'radio', 'aria-checked': 'false', tabindex: i ? '-1' : '0', 'aria-describedby': words.id },
        h('span.ap-strip', { 'aria-hidden': 'true' }, h('b.ap-n', null, A.LABELS[i]), state), h('span.ap-pic', { 'aria-hidden': 'true' }, pic.el));
      button.addEventListener('click', () => aim(i));
      return { choice, button, pic, state, words, tried: false, said: '' };
    });
    const group = h('div.ap-grid', { role: 'radiogroup', 'aria-label': t(munch ? 'munchGroup' : 'drawGroup') }, cards.map(c => c.button));
    const board = h('div.ap-figure', { hidden: true, 'aria-hidden': 'true' }), caption = h('p.ap-caption', { hidden: true }), friend = h('div.ap-friend', { hidden: true, 'aria-hidden': 'true' }, RR.art('alien-' + opts.alien, 'is-happy'));
    const row = h('div.ap-row', null, caption, friend), pad = h('div.mp-pad', { 'aria-hidden': 'true', hidden: !opts.hugsby }, opts.hugsby || null);
    stage.classList.add('ap-stage');
    stage.append(h('div.sr', null, cards.map(c => c.words)), board, group, row, pad);
    const fx = RR.makeFx(stage, clock);
    const name = i => t(munch ? 'munchName' : 'drawName', { n: i + 1 }) + (cards[i].said ? ', ' + cards[i].said : '');
    // selected, tried and right are said in words and shown by ring, tick and word, never by colour alone (A11Y-D09)
    function paint() {
      const first = cards.findIndex(c => c.button.getAttribute('aria-disabled') !== 'true');
      cards.forEach((c, i) => {
        const on = i === aimed, right = view !== 'pick' && i === answer;
        c.said = c.tried ? t('pickTried') : right ? t('answerTag') : '';
        c.button.setAttribute('aria-checked', String(on));
        c.button.setAttribute('aria-label', name(i));
        c.button.tabIndex = (aimed >= 0 ? on : i === first) ? 0 : -1;
        c.button.classList.toggle('tried', c.tried);
        c.button.classList.toggle('right', right);
        const than = view === 'corners' ? A.size(items[i]) - 90 : null;
        const words = than === null ? (c.tried ? t('pickTried') : right ? t('answerTag') : '') : t(spec.named ? { acute: 'acuteAngle', right: 'rightAngle', obtuse: 'obtuseAngle' }[A.name(than + 90)] : than > 0 ? 'squareOver' : than < 0 ? 'squareUnder' : 'squareSame');
        c.state.replaceChildren(...[on || right ? RR.icon('check') : null, words ? h('span', null, words) : null].filter(Boolean));
      });
    }

    /* ---------- choosing ---------- */
    function aim(i, quiet) {
      const c = cards[i];
      if (locked || !c || c.button.getAttribute('aria-disabled') === 'true') return false;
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
      let i = cards.findIndex(c => c.button === document.activeElement);
      for (let n = 0; n < 4; n++) {
        i = (i + step + 4) % 4;
        if (aim(i)) return cards[i].button.focus({ preventScroll: true });
      }
      return undefined;
    });

    /* ---------- laying out: one width for all four ---------- */
    function layout() {
      const W = group.parentNode.clientWidth;
      if (!W) return;
      const css = getComputedStyle(stage), inner = W - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight), wide = document.documentElement.dataset.layout !== 'narrow', gap = wide ? 12 : 6;
      const strip = cards.reduce((most, c) => Math.max(most, c.button.firstChild.offsetHeight), 22), padHeight = opts.hugsby && !pad.hidden ? (wide ? (document.documentElement.dataset.short === 'yes' ? 0 : 110) : 56) : 0;
      stage.style.setProperty('--pad', padHeight + 'px');
      const room = opts.space() - padHeight - (parseFloat(css.paddingTop) + parseFloat(css.paddingBottom)) - gap - (view === 'corners' ? row.offsetHeight + gap : 0);
      const most = Math.min(440, (inner - gap) / 2), fits = ((room / 2) - strip - 10) * A.AREA[0] / A.AREA[1] + 6;
      const width = view === 'figure' ? Math.min(wide ? 230 : 150, most) : Math.max(Math.min(view === 'corners' && !wide ? 122 : 140, most), Math.min(most, fits));
      stage.style.setProperty('--card', Math.floor(width) + 'px');
      if (view === 'figure') drawFigure(Math.floor(Math.min(620, inner - 12)));
      fx.size();
    }
    function drawFigure(width) {
      if (drawnFor === width) return;
      drawnFor = width;
      figure = munch ? RR.angleArt.overlap(items, answer, width) : RR.angleArt.measure(items[answer], width);
      board.replaceChildren(figure.el);
    }

    /* ---------- after the lever ---------- */
    const box = el => { const a = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }; };
    // the middle of the mouth, a little way out from the corner
    function mouth(c) {
      const a = stage.getBoundingClientRect(), m = c.pic.whole.getScreenCTM(), v = c.pic.item, turn = (v.a[0] + A.size(v) / 2) * Math.PI / 180;
      return { x: m.e - a.left + Math.cos(turn) * 16 * m.a, y: m.f - a.top - Math.sin(turn) * 16 * m.a, k: m.a };
    }
    async function eat(c) {
      const to = mouth(c), size = Math.max(30, 34 * to.k), fruit = h('div.ap-fruit', { 'aria-hidden': 'true', style: `width:${size}px` }, RR.angleArt.fruit());
      stage.append(fruit);
      const from = { x: stage.clientWidth / 2, y: stage.clientHeight + size * .2 };
      await clock.tween(560, k => {
        const e = RR.ease.out(k), x = from.x + (to.x - from.x) * e, y = from.y + (to.y - from.y) * e - Math.sin(k * Math.PI) * 46;
        fruit.style.transform = `translate(${x - size / 2}px,${y - size / 2}px) rotate(${k * 300}deg) scale(${1.25 - .45 * k})`;
      });
      c.pic.happy(true);
      RR.sound.play('munch');
      await clock.tween(130, k => c.pic.pose(k));
      fruit.remove();
      fx.add('star', to.x, to.y, 12, { spread: 150, up: 40, g: 220, size: 10, life: 750 });
      await clock.tween(330, k => c.pic.pose(1 - Math.abs(Math.sin(k * Math.PI * 2)) * .28 * (1 - k))); // crunch, crunch
      await clock.tween(420, k => { c.pic.el.style.transform = `rotate(${Math.sin(k * 14) * 7 * (1 - k)}deg)`; });
      c.pic.el.style.transform = '';
    }
    async function fly(found) {
      locked = true;
      const c = cards[aimed];
      if (found) {
        fed = true;
        if (munch && RR.reduced()) {
          await clock.tween(100, k => { c.pic.el.style.opacity = 1 - k; });
          c.pic.happy(true);
          c.pic.pose(1);
          await clock.tween(200, k => { c.pic.el.style.opacity = k; });
          c.pic.el.style.opacity = '';
        } else if (munch) await eat(c);
        else {
          RR.sound.play('pop');
          const b = box(c.button);
          fx.add('star', b.x + b.w / 2, b.y + b.h / 2, 14, { spread: 190, up: 50, g: 220, size: 11, life: 800 });
          await clock.wait(RR.reduced() ? 100 : 320);
        }
        RR.sound.play('land', Math.min(3, opts.combo + (opts.firstTry() ? 1 : 0)));
      } else {
        RR.sound.play('miss');
        // a kind shake of the head; the angle ends exactly as it was
        if (!RR.reduced()) await clock.tween(400, k => { c.pic.el.style.transform = `translateX(${Math.sin(k * 15) * 7 * (1 - k)}px)`; });
        c.pic.el.style.transform = '';
        visit(aimed);
        aimed = -1;
        paint();
      }
      locked = false;
    }
    function visit(i) {
      cards[i].tried = true;
      cards[i].button.setAttribute('aria-disabled', 'true');
    }

    /* ---------- the right answer, plain to see ---------- */
    function reveal() {
      view = corners ? 'corners' : 'figure';
      stage.classList.add('open', view);
      cards.forEach((c, i) => {
        if (i !== answer) c.button.setAttribute('aria-disabled', 'true');
        if (corners) { c.pic.extra.replaceChildren(RR.angleArt.square(items[i])); if (c.pic.item && i === answer) c.pic.pose(0); }
      });
      board.hidden = corners;
      caption.hidden = false;
      caption.textContent = corners ? t('squareCaption') : munch ? t('overlapCaption', { order: RR.angleArt.orderText(items) }) : t('measureCaption', { size: spec.size });
      paint();
    }
    async function settle(animate) {
      const moving = animate && !RR.reduced(), before = cards.map(c => c.pic.whole.getScreenCTM());
      reveal();
      if (fed) thanks();
      layout();
      if (!animate) return;
      if (RR.reduced()) {
        const all = [board, group, row];
        await clock.tween(200, k => all.forEach(e => { e.style.opacity = k; }));
        all.forEach(e => { e.style.opacity = ''; });
        return;
      }
      if (moving && corners) {
        await clock.tween(460, k => cards.forEach(c => { c.pic.extra.style.opacity = k; c.pic.extra.style.transform = `translateY(${(1 - RR.ease.out(k)) * -26}px)`; }));
        cards.forEach(c => { c.pic.extra.style.cssText = ''; });
        return;
      }
      const { parts, ends, tool, k: unit } = figure;
      ends.forEach(e => { e.style.opacity = 0; });
      if (tool) await clock.tween(620, k => { tool.style.opacity = k; tool.style.transform = `translateY(${(1 - RR.ease.out(k)) * -40}px)`; });
      else {
        const m = parts[0].parentNode.getScreenCTM(), from = before.map((c, i) => ({ x: (c.e - m.e) / m.a, y: (c.f - m.f) / m.a, s: c.a / m.a / unit, r: -items[i].a[0] }));
        await clock.tween(900, k => {
          const left = 1 - RR.ease.inOut(k);
          parts.forEach((p, i) => { const f = from[i]; p.setAttribute('transform', left ? `translate(${f.x * left} ${f.y * left}) rotate(${f.r * left}) scale(${1 + (f.s - 1) * left})` : ''); });
        });
        parts.forEach(p => p.removeAttribute('transform'));
      }
      await clock.tween(220, k => ends.forEach(e => { e.style.opacity = k; }));
      ends.forEach(e => { e.style.opacity = ''; });
      if (tool) tool.style.cssText = '';
    }
    // The Muncher has eaten and brings the alien along
    function thanks() {
      const { pic, button } = cards[answer];
      stage.classList.add('fed');
      pic.happy(true);
      pic.pose(corners ? 0 : 1); // with the square corner on it the angle must be seen
      button.setAttribute('aria-disabled', 'true');
      friend.hidden = false;
      pad.hidden = true;
      if (!RR.reduced()) friend.classList.add('hop');
    }

    /* ---------- start, or take up a question again ---------- */
    opts.visited.forEach(visit);
    paint();
    layout();
    const watcher = new ResizeObserver(() => { if (!locked) layout(); });
    watcher.observe(stage);

    return {
      aim, fly, settle, layout,
      lineUp: () => Promise.resolve(),
      get aimed() { return aimed; },
      choiceAt: i => cards[i].choice,
      number(n) { if (cards[n - 1] && aim(n - 1)) cards[n - 1].button.focus({ preventScroll: true }); },
      getSetting: () => ({ picture: aimed }),
      lock(v) { locked = v; },
      land() { fed = true; thanks(); paint(); layout(); },
      aimAtRight() { cards[answer].button.removeAttribute('aria-disabled'); aim(answer, true); },
      glow() {}, // still before the answer
      texts: () => [t('clockIntro'), ...text],
      destroy() { watcher.disconnect(); clock.destroy(); }
    };
  }

  RR.registerPuzzleType({ type: 'angle-pick', render });
})(window);
