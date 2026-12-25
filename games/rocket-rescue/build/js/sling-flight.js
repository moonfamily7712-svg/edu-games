/* One question played with the sling: the number control, the pad, the four children's shots, tips, and what a hit or a miss means.
   The scene is drawn by puzzles/sling-angle.js. The flight around it (score, record, next question) is in lesson-flight.js. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, S = RR.sling, root = document.documentElement;

  /* ---------- the number: minus, plus, arrow keys, typing, or the pad ---------- */
  // Works like a spin button. It starts empty: the first press goes from a right angle.
  // typing: the pad is open from the start, because single degrees take too many presses
  function numberControl({ step, label, typing, onChange, onRefuse }) {
    let value = null, typed = '', locked = false, open = false;
    const number = h('span.sa-value', { 'aria-hidden': 'true' }, '?');
    const spin = h('div.sa-spin', { role: 'spinbutton', tabindex: '0', 'aria-label': t(label), 'aria-valuemin': 0, 'aria-valuemax': S.MAX, 'aria-valuetext': t('angleUnset') }, number);
    const type = h('button.sa-type', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'sa-pad' }, t('padOpen'));
    const arrow = (way, key, icon) => {
      const b = h('button.sa-step', { type: 'button', 'aria-label': t(key, { step }) }, RR.icon(icon));
      let timer = 0, held = false;
      const stop = () => { clearTimeout(timer); timer = 0; };
      b.addEventListener('pointerdown', e => {
        if (e.button > 0 || locked) return;
        held = true;
        nudge(way);
        let wait = 420;
        const again = () => { if (locked || RR.paused || !b.isConnected) return stop(); nudge(way); wait = Math.max(70, wait * .55); timer = setTimeout(again, wait); return undefined; };
        stop();
        timer = setTimeout(again, wait);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(name => b.addEventListener(name, stop));
      // the press is already counted when it began; a click without one comes from the keyboard or a screen reader
      b.addEventListener('keydown', () => { held = false; }); // her finger slid off the last time, so no click followed
      b.addEventListener('click', () => { if (held) held = false; else nudge(way); });
      return b;
    };
    const minus = arrow(-1, 'angleDown', 'minus'), plus = arrow(1, 'angleUp', 'plus');
    const row = h('div.sa-number', { role: 'group', 'aria-label': t(label) }, minus, h('div.sa-dial', null, spin, type), plus);

    function set(next, quiet) {
      value = next;
      number.textContent = value === null ? '?' : `${value}°`;
      if (value === null) spin.removeAttribute('aria-valuenow'); else spin.setAttribute('aria-valuenow', value);
      spin.setAttribute('aria-valuetext', value === null ? t('angleUnset') : t('angleValue', { value }));
      spin.classList.toggle('set', value !== null);
      if (!quiet) onChange(value);
    }
    function nudge(way) {
      if (locked) return;
      typed = '';
      const from = value === null ? S.START : value, to = way > 0 ? Math.floor(from / step + 1) * step : Math.ceil(from / step - 1) * step;
      if (to < 0 || to > S.MAX) return refuse();
      RR.sound.play('step');
      set(to);
      if (document.activeElement !== spin) RR.announceQuiet(t('angleValue', { value: to }));
    }
    function refuse() {
      row.classList.remove('shake');
      void row.offsetWidth;
      row.classList.add('shake');
      onRefuse();
    }
    function digit(d) {
      if (locked) return;
      // a number that would pass 180 starts afresh with this digit
      const all = Number(typed + d), over = all > S.MAX, next = typed.length >= 3 || over ? d : typed + d;
      typed = next.replace(/^0+(?=\d)/, '');
      RR.sound.play('step');
      set(Number(typed));
      if (over && all < 200) return refuse(); // 181 to 199 may well be meant
      if (document.activeElement !== spin) RR.announceQuiet(t('angleValue', { value }));
      return undefined;
    }
    function erase() {
      if (locked) return;
      typed = (typed || (value === null ? '' : String(value))).slice(0, -1);
      set(typed ? Number(typed) : null);
    }
    spin.addEventListener('blur', () => { if (!open) typed = ''; });
    spin.addEventListener('keydown', e => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const act = {
        ArrowUp: () => nudge(1), ArrowRight: () => nudge(1), ArrowDown: () => nudge(-1), ArrowLeft: () => nudge(-1), '+': () => nudge(1), '-': () => nudge(-1),
        PageUp: () => !locked && set(Math.min(S.MAX, (value === null ? S.START : value) + 10)), PageDown: () => !locked && set(Math.max(0, (value === null ? S.START : value) - 10)),
        Enter: () => !locked && !e.repeat && show(!open), ' ': () => !locked && !e.repeat && show(!open),
        Home: () => !locked && set(0), End: () => !locked && set(S.MAX), Backspace: erase, Delete: erase
      }[e.key] || (/^\d$/.test(e.key) ? () => digit(e.key) : null);
      if (!act) return;
      e.preventDefault();
      act();
    });

    /* The pad opens in place of the other buttons, so the protractor stays in view */
    const key = d => h('button.sa-key', { type: 'button', on: { click: () => digit(d) } }, d);
    const done = h('button.sa-key.ok', { type: 'button', 'aria-label': t('padDone'), on: { click: () => show(false) } }, RR.icon('check'));
    const pad = h('div.sa-pad', { id: 'sa-pad', role: 'group', 'aria-label': t('padLabel'), hidden: true }, ['1', '2', '3', '4', '5'].map(key),
      h('button.sa-key.del', { type: 'button', 'aria-label': t('padDelete'), on: { click: erase } }, RR.icon('back')), ['6', '7', '8', '9', '0'].map(key), done);
    pad.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); show(false); }
      else if (/^\d$/.test(e.key)) { e.preventDefault(); digit(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); erase(); }
    });
    const el = h('div.sa-control', null, row, pad);
    function show(on, quiet) {
      if (on === open || (on && locked)) return;
      open = on;
      typed = '';
      pad.hidden = !on;
      minus.hidden = plus.hidden = on;
      el.classList.toggle('typing', on);
      type.setAttribute('aria-expanded', String(on));
      if (onPad) onPad(on);
      if (quiet) return;
      if (on) pad.firstChild.focus({ preventScroll: true }); else spin.focus({ preventScroll: true });
    }
    let onPad = null;
    el.classList.toggle('type-first', !!typing);
    [spin, type].forEach(b => b.addEventListener('click', () => { if (!locked) show(!open); }));
    return {
      el, digit, spin,
      set, show, get value() { return value; }, get open() { return open; },
      lock(on) {
        locked = on;
        typed = '';
        if (on && open) {
          if (pad.contains(document.activeElement)) spin.focus({ preventScroll: true }); // before its key disappears
          open = false;
          pad.hidden = true;
          minus.hidden = plus.hidden = false;
          el.classList.remove('typing');
          type.setAttribute('aria-expanded', 'false');
        }
        el.classList.toggle('locked', on);
        [minus, spin, type, plus].forEach(b => (on ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled')));
      },
      set onPad(fn) { onPad = fn; }
    };
  }

  /* ---------- four children, or four dots on the rim: four shots ---------- */
  function shotControl({ q, order, misses, onChange }) {
    const { readings, kind } = q.scene, dot = kind === 'dot', plain = kind === 'pick' || kind === 'guess'; // plain: the choices are the angles themselves
    let at = -1, locked = false;
    const cards = order.map((choice, i) => {
      const name = { ko: q.choices.ko[choice], en: q.choices.en[choice] }, used = misses.includes(readings[choice]);
      const button = dot ? h('button.sa-card.dot', { type: 'button', role: 'radio', 'aria-checked': 'false', 'aria-label': t('dotName', { n: i + 1 }), tabindex: i ? '-1' : '0' }, h('b', null, name.ko), h('span.sa-used', { hidden: true }, t('pickTried'))) : h('button.sa-card', { type: 'button', role: 'radio', 'aria-checked': 'false', tabindex: i ? '-1' : '0' }, h('span.sa-ball', { 'aria-hidden': 'true' }, RR.art('shot-' + (i % 3 + 1))),
        plain ? null : h('span.sa-who', null, RR.inLanguages(name)), h('b', null, `${readings[choice]}°`), h('span.sa-used', { hidden: true }, t('shotUsed')));
      button.addEventListener('click', () => pick(i));
      const card = { button, i, value: readings[choice], used: false };
      if (used) use(card);
      return card;
    });
    const el = h('div.sa-cards' + (dot ? '.sa-four' : plain ? '.sa-plain' : ''), { role: 'radiogroup', 'aria-label': t(dot ? 'dotGroup' : kind === 'pick' ? 'pickGroup' : kind === 'guess' ? 'guessGroup' : 'shotsLabel') }, cards.map(c => c.button));
    function use(card) {
      card.used = true;
      card.button.setAttribute('aria-disabled', 'true');
      card.button.classList.add('used');
      card.button.lastChild.hidden = false;
      if (dot) card.button.setAttribute('aria-label', `${t('dotName', { n: card.i + 1 })}, ${t('pickTried')}`);
    }
    function paint() {
      const first = cards.findIndex(c => !c.used);
      cards.forEach((c, i) => {
        c.button.setAttribute('aria-checked', String(i === at));
        c.button.tabIndex = (at >= 0 ? i === at : i === first) ? 0 : -1;
      });
    }
    function pick(i, quiet) {
      if (locked || !cards[i] || cards[i].used) return false;
      if (i !== at && !quiet) RR.sound.play('load');
      at = i;
      paint();
      onChange(cards[i].value);
      return true;
    }
    el.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      let i = cards.findIndex(c => c.button === document.activeElement);
      for (let n = 0; n < 4; n++) { i = (i + step + 4) % 4; if (pick(i)) return cards[i].button.focus({ preventScroll: true }); }
      return undefined;
    });
    paint();
    return {
      el, get value() { return at < 0 ? null : cards[at].value; },
      value_(value) { pick(cards.findIndex(c => c.value === value)); }, // a tap on a dot in the picture
      number(n) { if (pick(n - 1)) cards[n - 1].button.focus({ preventScroll: true }); },
      miss(value) { const c = cards.find(k => k.value === value); if (c) use(c); at = -1; paint(); },
      only(value) { cards.forEach(c => { if (c.value !== value) c.button.setAttribute('aria-disabled', 'true'); }); cards.forEach(c => { if (c.value !== value) c.used = true; }); pick(cards.findIndex(c => c.value === value), true); },
      lock(on) { locked = on; }
    };
  }

  /* ---------- the question ---------- */
  RR.slingQuestion = (host, st, flight) => {
    const game = RR.game, { q } = st, { scene } = q, { run } = flight, i = run.i, boss = i >= flight.bossFrom, who = S.cards(scene), dot = scene.kind === 'dot', more = scene.kind === 'more', guess = scene.kind === 'guess', plain = guess || scene.kind === 'pick', twice = { guess: 'guessTwice', pick: 'pickTwice', off: 'pickTwice', back: 'pickTwice', build: 'pickTwice' }[scene.kind] || (scene.bare ? 'pickTwice' : 'slingMissTwice'), answer = S.answer(scene);
    const coachKey = { pick: 'slingCoachPick', guess: 'slingCoachGuess', off: 'slingCoachOff', fill: 'slingCoachFill', corner: 'slingCoachCorner' }[scene.kind] || (dot ? 'slingCoachDot' : more ? 'slingCoachMore' : who ? 'slingCoachWho' : scene.kind === 'gap' ? 'slingCoachGap' : scene.bare && scene.step === 1 ? 'slingCoachSum' : scene.hidden ? 'slingCoachCloud' : 'slingCoach');
    const spots = dot ? S.dots(scene, q.choices.ko) : [], dotOf = value => (spots.find(d => d.value === value) || { n: '' }).n;
    // in words what the scene shows of a miss. While the tower is in the clouds that is nothing
    const passed = value => (dot ? t('dotWent', { n: dotOf(value) }) : S.secret(scene) && st.phase === 'pick' ? '' : t(S.passed(scene, value), { value }));
    flight.keep(); // which question came up is part of what is kept
    let busy = false, readyAt = 0, shown = st.phase, lastShot = st.misses.length ? st.misses[st.misses.length - 1] : null;
    const bar = flight.makeBar({ boss, read: readAloud, coach }), { head, h1, combo, lamps, paintCombo } = bar;

    /* question, scene, buttons */
    const looks = h('p.sr'), question = h('div.lq', { id: 'question' }, h('div.lq-text', null, RR.inLanguages(q.question, 'lines')), looks), crystal = q.crystal ? RR.crystalArt.picture(q) : null;
    if (crystal) { question.classList.add('with-crystal'); question.append(crystal); }
    const report = h('div.report.lr', { id: 'report' }), stage = h('div.stage.sa-stage');
    const tip = h('p.lever-tip', { id: 'levertip', hidden: true }), fireText = h('span', null, t('launch'));
    const lever = h('button.lever.sa-fire', { type: 'button', 'aria-disabled': 'true', 'aria-describedby': 'levertip' }, RR.icon('sling'), fireText);
    const next = h('button.btn.next', { type: 'button', hidden: true, 'aria-describedby': 'report' }, h('span', null, t('next')), RR.icon('next'));
    const hintBtn = h('button.hint-btn', { type: 'button', 'aria-label': t('hint') }, RR.icon('hint'), h('span', null, t('hint')));
    const changed = value => { field.setNumber(value); hideTip(); paintFire(); };
    const control = who ? shotControl({ q, order: st.order, misses: st.misses, onChange: changed })
      : numberControl({ step: scene.step, typing: scene.step === 1, label: more ? 'moreLabel' : scene.kind === 'off' ? 'offLabel' : 'angleLabel', onChange: changed, onRefuse: () => showTip(t('slingRange')) });
    const foot = h('div.foot', null, control.el, tip, hintBtn, lever, next);
    const grid = h('div.play-grid.t-sling' + (boss ? '.boss' : '') + (scene.kind === 'who' ? '.who' : ''), null, question, report, stage, foot);
    host.append(h('section.screen.play', null, head, grid));
    game.layoutMode();
    if (crystal) crystal.redraw();
    paintReport();
    fitFoot();

    const captives = boss ? Array.from({ length: 10 - i }, (_, k) => 'alien-' + flight.alienOf(i + k)) : null;
    const field = RR.types['sling-angle'].render(stage, q, {
      alien: flight.alienOf(i), shot: i % 3 + 1, pirate: (i + Number(q.id.slice(-2))) % 3 + 1, look: Number(q.id.slice(-2)), captives,
      dots: spots, onDot: value => { control.value_(value); },
      crew: st.phase === 'done' ? run.rescued.slice(0, -1) : run.rescued.slice(), combo: () => run.combo, misses: st.misses, done: st.phase === 'done',
      locked: () => busy || st.phase === 'done' || !!document.querySelector('dialog[open]'),
      canFire: () => canFire(), onRelease: full => (full ? fire(true) : fire(false, true))
    });

    // Single degrees take too many presses, so the number pad is open from the start, wherever the screen has room for it
    function offerPad() {
      if (who || scene.step !== 1 || st.phase === 'done') return;
      control.show(true, true);
      const narrow = root.dataset.layout === 'narrow';
      if (root.dataset.big === 'yes' || (narrow ? root.scrollHeight > g.innerHeight + 2 : report.getBoundingClientRect().bottom > foot.getBoundingClientRect().top)) control.show(false, true);
      field.layout();
    }
    function fitFoot() {
      const now = foot.offsetHeight + 'px';
      if (grid.style.getPropertyValue('--foot') !== now) grid.style.setProperty('--foot', now);
    }
    function showTip(text) {
      tip.textContent = text;
      tip.hidden = false;
      fitFoot();
      RR.announce(text);
    }
    function hideTip() { if (!tip.hidden) { tip.hidden = true; tip.textContent = ''; fitFoot(); } }
    // Ready when there is a new number. After two misses only the right one, so that nobody is left behind
    const reason = () => {
      const { value } = control;
      if (value === null) return t(dot ? 'slingFirstDot' : plain ? 'slingFirstPick' : who ? 'slingFirstWho' : 'slingFirst');
      if (st.phase === 'collect' && value !== answer) return t('slingMatch', { answer });
      return st.misses.includes(value) ? t(dot ? 'slingSameDot' : 'slingSame') : '';
    };
    const canFire = () => !busy && st.phase !== 'done' && !reason();
    function paintFire() {
      const ok = canFire();
      lever.setAttribute('aria-disabled', String(!ok));
      lever.classList.toggle('glow', ok && (shown === 'collect' || (i === 0 && !st.tries)));
      lever.classList.toggle('fired', busy);
      fireText.textContent = t(shown === 'collect' ? 'goGet' : 'launch');
      if (ok && st.showHand) field.hand(true);
    }

    /* ---------- report ---------- */
    function paintReport() {
      const parts = [];
      let kind = 'idle';
      if (run.welcome) {
        parts.push(h('div.lr-resume', null, h('p', null, t('resumeNote')),
          h('button.btn.small', { type: 'button', on: { click: () => { if (!busy) run.restart(); } } }, RR.icon('restart'), h('span', null, t('startOver')))));
      }
      // on a phone the line with the tick must be seen until she fires at it, so there the drawing comes at the end
      const why = () => [h('div.lr-why', null, h('b.sr', null, t('whyTitle')), h('p', null, RR.inLanguages(q.explanation, 'lines'))), st.phase === 'done' || root.dataset.layout !== 'narrow' ? RR.angleArt.after(q) : null];
      if (st.phase === 'done') {
        kind = 'hit';
        const say = st.firstTry ? h('span.combo-say', null, RR.art('star-link'), t('combo' + Math.max(1, Math.min(3, run.combo)))) : null;
        const words = boss ? 'captainHit' + run.freed : st.tries > 2 ? 'slingHitLate' : guess ? 'guessHit' : 'slingHit';
        parts.push(h('div.rep-line', null, h('span.tick', null, RR.icon('check')), h('b', null, t(words)), say), ...why());
      } else if (st.phase === 'collect') {
        kind = 'late';
        const { gap } = S.evaluate(scene, lastShot);
        parts.push(h('p.lr-lead', null, t(twice)), scene.kind === 'pick' ? null : h('p.lr-gap', null, dot ? t('dotNamed', { n: dotOf(lastShot), value: lastShot, right: dotOf(answer), answer }) : t(gap > 0 ? 'slingOver' : 'slingUnder', { gap: Math.abs(gap) })), ...why());
      } else if (st.misses.length || st.hint) {
        const missed = st.misses.length > 0;
        kind = missed ? 'miss' : 'idle';
        if (missed) parts.push(h('p.lr-lead', null, RR.icon('close'), dot ? passed(lastShot) : t(guess ? 'guessMiss' : 'slingMiss')));
        parts.push(h('div.lr-tip', null, RR.icon('hint'), h('p', null, h('b.sr', null, t('tipTitle') + ': '), RR.signTied(t(S.tip(q, missed ? st.misses[0] : null))))));
      } else if (!run.welcome || st.coach) {
        parts.push(h('p.lr-coach', null, t(coachKey)));
      }
      report.className = 'report lr ' + kind;
      report.replaceChildren(...parts.filter(Boolean));
      grid.dataset.phase = st.phase;
      looks.textContent = RR.nameSigns([RR.pick(S.describe(scene, st.phase !== 'pick', q.choices.ko)), ...st.misses.map(passed).filter(Boolean)].join(' '));
    }
    function paintButtons() {
      shown = st.phase;
      const done = shown === 'done';
      control.el.hidden = lever.hidden = done;
      next.hidden = !done;
      hintBtn.hidden = shown !== 'pick';
      paintFire();
      fitFoot();
    }
    // How far to scroll on a phone so that the whole protractor stands above the buttons, with the words about the last shot still in view
    function sceneTop() {
      if (shown !== 'collect') return 0;
      const bar = root.dataset.stick === 'yes' ? head.offsetHeight : 0;
      return Math.max(0, Math.min(root.scrollHeight - g.innerHeight, report.getBoundingClientRect().top + g.scrollY - bar - 6));
    }
    // On a phone the page is a little longer than the screen after an answer: keep the explanation in view
    function showResult() {
      const top = root.dataset.layout === 'narrow' ? sceneTop() : Math.max(0, report.getBoundingClientRect().bottom + g.scrollY - (g.innerHeight - foot.offsetHeight) + 8);
      g.scrollTo({ top, behavior: RR.reduced() ? 'auto' : 'smooth' });
    }

    /* ---------- firing ---------- */
    async function fire(pulled, quiet) {
      if (busy || st.phase === 'done') return;
      RR.sound.unlock();
      if (!canFire()) {
        showTip(reason());
        if (!quiet && control.value === null) (who ? control.el.querySelector('[tabindex="0"]') : control.spin).focus({ preventScroll: true });
        return;
      }
      const { value } = control, right = value === answer, first = st.tries === 0;
      busy = true;
      st.tries++;
      st.showHand = false;
      run.welcome = false;
      lastShot = value;
      RR.speech.stop();
      RR.hush();
      hideTip();
      const hadFocus = control.el.contains(document.activeElement) || document.activeElement === lever;
      control.lock(true);
      if (first) flight.firstLaunch(st, right);
      // the result counts from here, so a page closed in mid-air loses nothing. The screen follows after the shot
      if (right) flight.found(st);
      else {
        st.misses.push(value);
        if (st.misses.length > 1) st.phase = 'collect';
      }
      flight.keep();
      paintFire();
      fitFoot();
      if (g.scrollY && root.dataset.layout === 'narrow') g.scrollTo({ top: sceneTop(), behavior: RR.reduced() ? 'auto' : 'smooth' }); // see the whole shot
      RR.event('launched', { puzzleId: q.id, attempt: st.tries, correct: right, independent: right && first && !st.hint });
      await field.fly(value, right, pulled);
      if (!stage.isConnected) return;
      if (right) hit(); else await miss(value, hadFocus);
    }
    function hit() {
      if (boss) {
        lamps.replaceChildren(RR.boss.lamps(run.freed));
        RR.sound.play('pop');
      }
      paintCombo();
      if (st.firstTry) combo.classList.add('bump');
      paintReport();
      busy = false;
      paintButtons();
      readyAt = performance.now() + 350;
      next.focus({ preventScroll: true });
      showResult();
    }
    async function miss(value, hadFocus) {
      if (st.phase === 'collect') await field.showRight();
      if (!stage.isConnected) return;
      control.lock(false);
      if (who) {
        control.miss(value);
        if (st.phase === 'collect') control.only(answer);
      }
      paintReport();
      busy = false;
      paintButtons();
      offerPad();
      if (hadFocus && (document.activeElement === document.body || who)) (who ? (control.el.querySelector('[tabindex="0"]') || lever) : control.spin).focus({ preventScroll: true });
      const lines = st.phase === 'collect' ? [t(twice), (report.querySelector('.lr-gap') || {}).textContent, RR.pick(q.explanation)].filter(Boolean) : [dot ? '' : t(guess ? 'guessMiss' : 'slingMiss'), passed(value), t(S.tip(q, value))].filter(Boolean);
      RR.announce(lines.join(' '));
      showResult();
    }

    /* ---------- help ---------- */
    function hint() {
      if (busy || st.phase !== 'pick') return undefined;
      const tipSeen = st.hint || st.misses.length;
      run.welcome = false;
      st.hint = tipSeen ? 2 : 1;
      flight.keep();
      RR.event('hint_opened', { puzzleId: q.id, level: st.hint });
      if (tipSeen) return flight.exampleDialog();
      paintReport();
      RR.announce(t(S.tip(q, null)));
      return showResult();
    }
    function coach(asked) {
      if (busy || st.phase !== 'pick') return;
      st.coach = st.showHand = true;
      if (!st.misses.length && !st.hint) paintReport();
      if (asked) RR.announce(t(coachKey));
      paintFire();
    }
    function readAloud() {
      if (RR.speech.active) return RR.speech.stop();
      const lang = flight.readingLanguage(), bits = flight.wordsOf(question, lang);
      if (lang === RR.pageLang()) {
        if (crystal) bits.push(crystal.getAttribute('aria-label'));
        if (scene.kind !== 'who' || st.phase !== 'pick') bits.push(looks.textContent);
        else bits.push(...st.misses.map(passed));
        report.querySelectorAll('.lr-lead, .lr-gap, .lr-coach, .lr-tip p, .rep-line > b').forEach(e => bits.push(e.textContent));
      }
      return flight.say(bits.concat(flight.wordsOf(report, lang)), lang);
    }

    lever.addEventListener('click', () => fire(false));
    next.addEventListener('click', () => { if (performance.now() >= readyAt) flight.nextQuestion(); });
    hintBtn.addEventListener('click', hint);
    if (!who) control.onPad = () => { fitFoot(); if (root.dataset.layout === 'narrow') field.layout(); };
    if (!RR.store.data.seen.sling && st.phase === 'pick') {
      RR.store.data.seen.sling = 1;
      RR.store.save();
      st.showHand = true;
    }
    if (who && st.phase === 'collect') control.only(answer);
    paintButtons();
    offerPad();
    const relayout = () => { game.layoutMode(); if (crystal) crystal.redraw(); game.setBars(head, foot); fitFoot(); field.layout(); };
    game.setPlay({
      launch: () => fire(false), askHint: hint, handle: { getSetting: () => ({ angle: control.value }), number: who ? n => control.number(n) : null, digit: who ? null : d => { control.spin.focus({ preventScroll: true }); control.digit(d); } },
      read: () => { if (bar.canRead()) readAloud(); }, relayout,
      get flying() { return busy; }, get done() { return st.phase === 'done' && !busy; }, get attempt() { return st.tries; },
      test: () => ({ id: q.id, type: 'sling-angle', level: q.level, isBoss: boss, phase: st.phase, question: q, order: st.order.slice(), layout: field.layoutNow, answer: { angle: answer, card: who ? st.order.indexOf(q.answer) : null } })
    });
    game.setBars(head, foot);
    RR.event('puzzle_started', { puzzleId: q.id, goal: q.skill.en, step: q.level, isCheck: false });
    return {
      focus: h1, docTitle: bar.docTitle,
      // a question taken up again after two misses opens where the miss left it, with the protractor above the buttons (QA-25)
      shown() { if (st.phase === 'collect' && root.dataset.layout === 'narrow') g.scrollTo(0, sceneTop()); },
      // a language change in mid-air waits until the shot has landed
      relabel: () => {
        if (!busy) return flight.showQuestion();
        const wait = setInterval(() => { if (!busy) { clearInterval(wait); if (stage.isConnected) flight.showQuestion(); } }, 100);
        return undefined;
      },
      destroy() { field.destroy(); RR.speech.onchange = null; root.style.scrollPaddingTop = root.style.scrollPaddingBottom = ''; }
    };
  };
})(window);
