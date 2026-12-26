/* Merge room and alien album, reached from the moon base and from the end of a flight. The counting is in evolve.js.
   A merge is counted and saved the moment she presses; what follows is only the show, and any press ends it early. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, E = RR.evolve;
  const saved = () => RR.store.data;
  const button = (icon, key, fn, cls = '') => h('button.btn' + cls, { type: 'button', on: { click: fn } }, RR.icon(icon), h('span', null, t(key)));

  /* ---------- names: assets/evolve-names.json, put into the content by the build ---------- */
  function namePair(family, stage) {
    const pair = ((RR.game.content.aliens || {})[family] || {})[stage];
    if (pair && typeof pair.ko === 'string' && typeof pair.en === 'string') return pair;
    return RR.sayPair('stage', { ko: { number: stage }, en: { number: stage } });
  }
  const nameOf = (family, stage) => RR.pick(namePair(family, stage));
  const nameTag = (sel, family, stage, attrs) => h(sel, attrs, RR.inLanguages(namePair(family, stage)));
  const alien = (family, stage, state) => RR.art(E.art(family, stage), state);

  /* ---------- the show: hop, spin in a ring of light, a growing silhouette, a burst, a little dance ---------- */
  const BURST = 0.8, part = (p, from, to) => Math.min(1, Math.max(0, (p - from) / (to - from)));
  function makeShow(family, stage) {
    const box = sel => h(sel), old = [0, 1].map(i => h('div.mr-old' + (i ? '.flip' : ''), null, alien(family, stage - 1, 'is-happy')));
    const disc = box('div.mr-disc'), ring = box('div.mr-ring'), flash = box('div.mr-flash');
    const shape = h('div.mr-shape', null, alien(family, stage, 'is-shape')), made = h('div.mr-new', null, alien(family, stage, 'is-happy'));
    const el = h('div.mr-show', { 'aria-hidden': 'true' }, ring, disc, ...old, shape, made, flash);
    const put = (e, opacity, x = 0, y = 0, scale = 1, turn = 0) => {
      e.style.opacity = opacity;
      e.style.transform = `translate(calc(-50% + ${x}cqmin), calc(-50% + ${y}cqmin)) rotate(${turn}deg) scale(${scale})`;
    };
    return {
      el,
      // p: 0 the two stand apart, BURST the new one pops out, 1 it stands there
      paint(p) {
        const hop = part(p, 0, .26), spin = part(p, .26, .6), grow = part(p, .54, BURST), after = part(p, BURST, 1), burst = p >= BURST;
        const angle = Math.PI * 5 * spin * spin, radius = (25 - 8 * hop) * (1 - spin) ** .7, jump = Math.abs(Math.sin(hop * Math.PI * 2)), landed = hop < 1 ? 1 - .1 * (1 - jump) * Math.min(1, hop * 6) : 1;
        old.forEach((e, i) => {
          const side = i ? 1 : -1;
          put(e, burst ? 0 : 1 - part(spin, .75, 1), side * radius * Math.cos(angle), 4 - 13 * jump * (1 - spin) + side * radius * .4 * Math.sin(angle), landed * (1 - .45 * spin), side * 14 * spin * Math.sin(angle));
        });
        put(ring, burst ? 1 - .55 * after : Math.min(1, spin * 2.5), 0, 0, burst ? 1.05 + .15 * RR.ease.out(after) : .35 + .7 * RR.ease.out(Math.max(spin, grow)), p * 120);
        put(disc, burst ? 1 - part(after, 0, .7) : Math.min(1, part(p, .42, .6)), 0, 0, burst ? 1 + .5 * after : .3 + .7 * RR.ease.out(part(p, .42, BURST)));
        put(shape, burst ? 0 : Math.min(1, grow * 4), Math.sin(p * 190) * 1.1 * grow, 0, .3 + .62 * RR.ease.out(grow), Math.sin(p * 150) * 4 * grow);
        put(made, burst ? 1 : 0, 0, -9 * Math.abs(Math.sin(part(after, .3, 1) * Math.PI * 2)) * (1 - after), .55 + .45 * RR.ease.back(part(after, 0, .4)), 9 * Math.sin(part(after, .25, 1) * Math.PI * 4) * (1 - after));
        put(flash, burst ? .95 * (1 - part(after, 0, .45)) : 0, 0, 0, .3 + 1.5 * RR.ease.out(part(after, 0, .45)));
      }
    };
  }
  // Runs a show. Returns end(): jumps to its last picture. done() is called once, at the end or when it is ended early.
  function runShow(clock, show, { ms, from = 0, stage, fx, stars, done }) {
    let over = false, burst = false;
    const finish = () => { if (over) return; over = true; clock.tasks.delete(step); show.paint(1); done(); };
    const pop = () => { burst = true; RR.sound.stopAll(); RR.sound.play('evolve', stage); stars(fx); };
    let e = from * ms;
    const step = dt => {
      if (over) return false;
      e += dt;
      const p = Math.min(1, e / ms);
      show.paint(p);
      if (!burst && p >= BURST) pop();
      if (p >= 1) { finish(); return false; }
      return undefined;
    };
    if (RR.reduced()) { // no movement: the new one fades in where the two stood (evolve.css)
      show.el.classList.add('still');
      show.paint(1);
      pop();
      clock.wait(450).then(finish);
    } else {
      show.paint(from);
      RR.sound.play('charge', ms * (BURST - from) / 1000);
      const stop = clock.every(step);
      return () => { stop(); if (!burst) pop(); finish(); };
    }
    return finish;
  }

  /* ---------- the room ---------- */
  RR.goMerge = () => RR.game.show('merge', host => {
    const clock = RR.makeClock(), cards = new Map(), lists = {};
    let end = null, big = false, drop = null; // end: ends the running show. drop: puts back the alien that is held
    const h1 = h('h1', null, t('mergeRoom')), info = h('p.mr-info'), sparks = h('div.mr-sparks', { 'aria-hidden': 'true' });
    const none = h('div.mr-none', null, h('p', null, t('mergeNone')), button('launch', 'goMap', RR.game.goMap, '.next'));
    const homes = E.FAMILIES.map(f => h('section.mr-family.f' + f, { 'aria-labelledby': 'mrf' + f },
      h('h2', { id: 'mrf' + f }, t('familyName', { name: nameOf(f, 1) })), lists[f] = h('ul.mr-cards', { role: 'list' })));
    host.append(h('section.screen.merge', null,
      h('header.bar', null, RR.iconButton('back', t('back'), RR.game.goBase), h('div.bar-mid', null, h1), RR.game.soundBtn()),
      h('div.mr-top', null, h('p.mr-intro', null, t('mergeIntro')), info, h('button.btn.small', { type: 'button', on: { click: () => RR.goAlbum('merge') } }, RR.art('star-link'), h('span', null, t('album')))),
      none, h('div.mr-families', null, homes), sparks));
    const fx = RR.makeFx(sparks, clock);

    const result = (family, stage) => (E.reached(saved(), family, stage) ? t('knownStage', { name: nameOf(family, stage), number: stage }) : t('newStage', { number: stage }));
    function makeCard(family, stage) {
      const twins = h('div.mr-twins', { 'aria-hidden': 'true' }), count = h('b.mr-count', { 'aria-hidden': 'true' }), words = h('p.sr'), foot = h('div.mr-foot');
      const el = h('li.mr-card.s' + stage, { tabindex: '-1' }, words, twins, count,
        h('div.mr-text', { 'aria-hidden': 'true' }, nameTag('p.mr-name', family, stage), h('p.mr-sub', null, h('span', null, t('stage', { number: stage })), ' ', h('span', null, t('babiesInside', { count: E.inside(stage) })))), foot);
      const go = h('button.btn.next.mr-go', { type: 'button', on: { click: () => press(card), keydown: e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); } } });
      const card = { family, stage, el, twins, count, words, foot, go, shown: -1 };
      twins.addEventListener('pointerdown', e => grab(e, card));
      el.addEventListener('pointerdown', e => { if (end && el.classList.contains('busy') && !e.target.closest('.mr-go')) end(); }); // a tap on the show ends it
      return card;
    }
    function fill(card, have) {
      const { family, stage } = card, pair = stage < E.LAST && have >= 2;
      card.words.textContent = t('alienCard', { name: nameOf(family, stage), number: stage, count: have });
      card.count.textContent = '\u00d7' + have;
      card.count.hidden = have < 2;
      const figures = Math.min(2, have);
      if (card.shown !== figures) {
        card.shown = figures;
        card.twins.replaceChildren(...Array.from({ length: figures }, (_, i) => h('div.mr-fig' + (i ? '.flip' : ''), null, alien(family, stage))), figures < 2 && stage < E.LAST ? h('div.mr-fig.mr-gap', null, alien(family, stage, 'is-shape')) : '');
        card.twins.classList.toggle('pair', pair);
      }
      if (!pair) return card.foot.replaceChildren(h('p.mr-wait', null, t(stage < E.LAST ? 'oneMore' : 'stageLast')));
      const known = E.reached(saved(), family, stage + 1);
      card.go.setAttribute('aria-label', t('mergeLabel', { name: nameOf(family, stage), from: stage, to: result(family, stage + 1) }));
      card.go.setAttribute('aria-disabled', 'false');
      card.go.replaceChildren(h('span', null, t('mergeGo')), RR.icon('next'), h('span.mr-makes' + (known ? '' : '.unknown'), { 'aria-hidden': 'true' }, alien(family, stage + 1, known ? '' : 'is-shape'), known ? null : h('b', null, String(stage + 1))));
      if (!card.go.isConnected) card.foot.replaceChildren(card.go);
      return undefined;
    }
    // brings a family's cards in line with the numbers; cards that stay are the same elements, so focus stays too
    function paint(family) {
      const have = E.counts(saved(), family);
      lists[family].parentNode.hidden = !E.babies(saved().rescues, family);
      let after = null;
      E.STAGES.forEach((stage, i) => {
        const key = family + '-' + stage;
        let card = cards.get(key);
        if (!have[i]) { if (card) { card.el.remove(); cards.delete(key); } return; }
        if (!card) {
          card = makeCard(family, stage);
          cards.set(key, card);
          if (after) after.after(card.el); else lists[family].prepend(card.el);
        }
        fill(card, have[i]);
        after = card.el;
      });
    }
    function paintInfo() {
      const pairs = E.pairs(saved());
      info.textContent = t('mergePairs', { count: pairs });
      info.hidden = !pairs;
      none.hidden = !!pairs;
    }
    // all families, because another tab may have changed any of them
    function paintAll() {
      const had = document.activeElement;
      E.FAMILIES.forEach(paint);
      paintInfo();
      if (!had.isConnected) h1.focus({ preventScroll: true });
    }

    function press(card, from = 0) {
      if (big) return;
      if (end) end();
      RR.sound.unlock();
      RR.store.sync();
      const made = E.merge(saved(), card.family, card.stage);
      if (!made) { paintAll(); return; } // merged in another tab
      RR.store.save();
      RR.event('aliens_merged', { family: made.family, stage: made.stage, first: made.first });
      const left = E.counts(saved(), card.family)[card.stage - 1];
      card.go.focus({ preventScroll: true });
      card.count.textContent = '\u00d7' + left;
      card.count.hidden = !left;
      if (left < 2) card.go.setAttribute('aria-disabled', 'true'); // stays until the show is over, so focus is not lost
      if (made.first) bigShow(card, made); else smallShow(card, made, from);
    }
    // after a show: numbers, and focus on this button again, or on what came out
    function settle(card, made, say) {
      end = null;
      paintAll();
      const target = cards.get(made.family + '-' + made.stage), mine = !card.go.isConnected || document.activeElement === document.body;
      if (target && !RR.reduced()) { target.el.classList.remove('bump'); void target.el.offsetWidth; target.el.classList.add('bump'); }
      if (mine && target) {
        const to = card.go.isConnected ? card.go : target.go.isConnected ? target.go : target.el;
        to.focus({ preventScroll: true });
        target.el.scrollIntoView({ block: 'nearest', behavior: RR.reduced() ? 'auto' : 'smooth' });
      }
      const rest = E.pairs(saved()) ? '' : ' ' + t('mergeNoneLeft');
      if (say || rest) RR.announce((say || '') + rest);
    }
    function burstAt(el, layer, where, n) {
      const a = el.getBoundingClientRect(), b = where.getBoundingClientRect(), x = a.left + a.width / 2 - b.left, y = a.top + a.height / 2 - b.top, k = Math.min(1.8, a.width / 150);
      layer.add('star', x, y, n, { spread: 330 * k, g: 260, size: 11, life: 1000, drag: 1.4 });
      layer.add('spark', x, y, n, { spread: 420 * k, size: 13, life: 750, drag: 2 });
    }
    function smallShow(card, made, from) {
      const show = makeShow(made.family, made.stage);
      card.el.classList.add('busy');
      card.el.append(show.el);
      end = runShow(clock, show, {
        ms: 1700, from, stage: made.stage, fx, stars: f => burstAt(show.el, f, sparks, 14),
        done: () => {
          show.el.remove();
          card.el.classList.remove('busy');
          settle(card, made, t('mergeDone', { name: nameOf(card.family, card.stage), to: nameOf(made.family, made.stage), number: made.stage, count: E.counts(saved(), made.family)[made.stage - 1] }));
        }
      });
    }
    // the first time a stage appears: large, with its name
    function bigShow(card, made) {
      big = true;
      const show = makeShow(made.family, made.stage), own = RR.makeClock(), born = performance.now();
      const name = nameTag('p.mr-big-name', made.family, made.stage), sub = h('p.mr-sub', null, h('span', null, t('stage', { number: made.stage })), ' ', h('span', null, t('babiesInside', { count: E.inside(made.stage) }))), note = h('p', null, t('newInAlbum'));
      const text = h('div.mr-big-text', null, name, sub, note), ok = h('button.btn.next', { type: 'button', on: { click: () => d.close() } }, h('span', null, t('skipDemo')));
      const see = h('button.btn', { type: 'button', hidden: true, on: { click: () => RR.game.leave(d, () => RR.goAlbum('merge')) } }, RR.art('star-link'), h('span', null, t('album')));
      const stage = h('div.mr-big-stage', null, show.el), body = h('div.dlg-body.mr-big', null, stage, h('div.mr-big-side', null, text, h('div.btn-row', null, ok, see)));
      let running = true;
      const d = RR.game.dialog(t('newComing'), body, () => {
        big = false;
        own.destroy();
        if (d.dataset.gone) return; // on to the album
        d.dataset.gone = 1; // focus is placed here, not by the dialog
        card.go.focus({ preventScroll: true });
        settle(card, made, running ? t('newAlien', { name: nameOf(made.family, made.stage) }) : ''); // closed early: the name is still heard
      }, 'mr-dlg');
      text.style.visibility = 'hidden'; // keeps its room, so nothing moves when the name appears
      const sky = RR.makeFx(body, own), title = d.querySelector('h2');
      const reveal = () => {
        running = false;
        d.classList.add('out');
        title.textContent = t('newAlien', { name: nameOf(made.family, made.stage) });
        text.style.visibility = '';
        ok.replaceChildren(RR.icon('check'), h('span', null, t('great')));
        see.hidden = false;
        RR.announce(`${t('newAlien', { name: nameOf(made.family, made.stage) })} ${t('stage', { number: made.stage })}. ${t('newInAlbum')}`);
      };
      const skip = runShow(own, show, { ms: 2700, stage: made.stage, fx: sky, stars: f => { burstAt(show.el, f, body, 26); f.confetti(50); }, done: reveal });
      // a tap anywhere ends the show, but not the second half of a double tap
      d.addEventListener('click', e => {
        if (!running) return;
        e.stopPropagation();
        e.preventDefault();
        if (performance.now() - born > 400) skip();
      }, true);
      d.addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); }); // the key that merged may still be down
      ok.focus({ preventScroll: true });
      stage.scrollIntoView({ block: 'nearest' });
    }

    /* ---------- dragging one onto its twin: an extra, the button does the same ---------- */
    function grab(e, card) {
      const fig = e.target.closest('.mr-fig:not(.mr-gap)');
      if (!fig || e.button || !e.isPrimary || big) return;
      if (end) end();
      if (!fig.isConnected) return;
      const twin = [...card.twins.querySelectorAll('.mr-fig')].find(f => f !== fig), pair = card.stage < E.LAST && E.canMerge(saved(), card.family, card.stage);
      const x0 = e.clientX, y0 = e.clientY, a = fig.getBoundingClientRect(), b = twin && twin.getBoundingClientRect();
      let moved = false, near = false;
      const move = v => {
        if (v.pointerId !== e.pointerId) return;
        const dx = v.clientX - x0, dy = v.clientY - y0;
        if (!moved && Math.hypot(dx, dy) < 6) return;
        if (!moved) { moved = true; card.el.classList.add('dragging'); fig.classList.add('held'); try { fig.setPointerCapture(e.pointerId); } catch (x) { /* pointer already up */ } }
        fig.style.translate = `${dx}px ${dy}px`;
        near = pair && Math.hypot(a.left + dx - b.left, a.top + dy - b.top) < Math.max(34, b.width * .55);
        twin && twin.classList.toggle('near', near);
      };
      const up = v => {
        if (v.pointerId !== e.pointerId) return;
        drop = null;
        ['pointermove', 'pointerup', 'pointercancel'].forEach(k => g.removeEventListener(k, k === 'pointermove' ? move : up));
        card.el.classList.remove('dragging');
        fig.classList.remove('held');
        if (twin) twin.classList.remove('near');
        fig.style.translate = '';
        if (v.type === 'pointerup' && near) press(card, .2);
        else if (!moved && v.type === 'pointerup' && !RR.reduced()) { fig.classList.remove('hop'); void fig.offsetWidth; fig.classList.add('hop'); RR.sound.play('hop'); }
      };
      drop = () => up({ pointerId: e.pointerId, type: 'gone' });
      g.addEventListener('pointermove', move);
      g.addEventListener('pointerup', up);
      g.addEventListener('pointercancel', up);
    }

    paintAll();
    return {
      focus: h1, relabel: RR.goMerge, refresh() { if (!end && !big) paintAll(); }, // a show paints everything when it is over
      destroy() { if (drop) drop(); clock.destroy(); }
    };
  });

  /* ---------- album: 4 families by 6 stages ---------- */
  RR.goAlbum = from => RR.game.show('album', host => {
    const h1 = h('h1', null, t('album')), data = saved(), back = from === 'merge' ? RR.goMerge : RR.game.goBase;
    const cell = (f, s) => {
      const got = E.reached(data, f, s), next = !got && (s === 1 || E.reached(data, f, s - 1)), more = E.toGo(data, f, s);
      return h('li' + (got ? '.got' : next ? '.next-up' : '.later'), null,
        h('div.al-pic', { 'aria-hidden': 'true' }, alien(f, s, got ? '' : 'is-shape')),
        h('p.al-stage', null, t('stage', { number: s })),
        got ? nameTag('p.al-name', f, s) : h('p.al-name', null, h('span', { 'aria-hidden': 'true' }, '?'), h('span.sr', null, t('albumNotYet'))),
        next ? h('p.al-more', null, more ? t('albumMore', { count: more }) : t('albumReady')) : null);
    };
    host.append(h('section.screen.album', null,
      h('header.bar', null, RR.iconButton('back', t('back'), back), h('div.bar-mid', null, h1), RR.game.soundBtn()),
      h('div.mr-top', null, h('p.mr-info', null, t('albumFound', { count: E.found(data), total: E.FAMILIES.length * E.LAST })), from === 'merge' ? null : button('launch', 'mergeRoom', RR.goMerge, '.small')),
      h('div.al-families', null, E.FAMILIES.map(f => h('section.al-family.f' + f, { 'aria-labelledby': 'alf' + f },
        h('h2', { id: 'alf' + f }, t('familyName', { name: nameOf(f, 1) })), h('ul', { role: 'list' }, E.STAGES.map(s => cell(f, s))))))));
    return { focus: h1, relabel: () => RR.goAlbum(from), destroy() {} };
  });

  /* ---------- ways in ---------- */
  RR.mergeLinks = () => {
    const pairs = E.pairs(saved());
    return h('div.base-links', null,
      h('button.btn' + (pairs ? '.next' : ''), { type: 'button', on: { click: RR.goMerge } }, h('span', null, t('mergeRoom')), pairs ? h('b.mr-badge', null, h('span.sr', null, t('mergePairs', { count: pairs })), h('span', { 'aria-hidden': 'true' }, String(pairs))) : null),
      h('button.btn', { type: 'button', on: { click: () => RR.goAlbum('base') } }, h('span', null, t('album'))));
  };
  // at the end of a flight, only when there is something to merge. It never merges by itself.
  RR.mergeOffer = () => {
    const pairs = E.pairs(saved());
    if (!pairs) return null;
    const [f, s] = E.FAMILIES.flatMap(f => E.STAGES.slice(0, -1).reverse().map(s => [f, s])).filter(([f, s]) => E.canMerge(saved(), f, s)).sort((a, b) => b[1] - a[1])[0], known = E.reached(saved(), f, s + 1);
    return h('div.merge-offer', null,
      h('div.mo-pics', { 'aria-hidden': 'true' }, alien(f, s, 'is-happy'), alien(f, s, 'is-waving'), RR.icon('next'), h('span.mr-makes' + (known ? '' : '.unknown'), null, alien(f, s + 1, known ? '' : 'is-shape'))),
      h('div.mo-text', null, h('p', null, h('b', null, t('summaryPairs')), h('span', null, t('mergePairs', { count: pairs }))), button('next', 'goMerge', RR.goMerge)));
  };
})(window);
