/* One question played at the ice castle: the number pad or the four answers, the throw, tips, and what a hit or a miss means.
   The scene is drawn by castle-art.js, the maths is in castle-rules.js. The flight around it (score, record, next question) is in lesson-flight.js.
   A question ends with the right throw or with the second miss: then the answer is shown and the ice melts all the same. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, C = RR.castle, root = document.documentElement;
  const DIGITS = String(C.MOST).length;

  /* ---------- the number: typed, or with the pad. The commas set themselves ---------- */
  function numberPad({ unit, onChange, onRefuse }) {
    let value = null, fresh = false, locked = false; // fresh: the next digit starts a new number, because this one was thrown already
    const input = h('input.cs-input', { type: 'text', inputmode: 'none', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done', id: 'cs-input', 'aria-describedby': 'levertip' });
    const box = h('label.cs-answer', { for: 'cs-input' }, h('span.sr', null, unit ? t('castleAnswerIn', { unit }) : t('castleAnswer')), h('span.cs-unit', { 'aria-hidden': 'true' }), input, h('span.cs-unit', { 'aria-hidden': 'true' }, unit || ''));
    const show = () => { input.value = value === null ? '' : C.commas(value); box.classList.toggle('set', value !== null); };
    const refuse = () => { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); onRefuse(); };
    function set(digits, quiet) {
      if (digits.length > DIGITS) { show(); return refuse(); }
      value = digits === '' ? null : Number(digits);
      fresh = false;
      show();
      onChange(value);
      if (!quiet) RR.announceQuiet(value === null ? t('padDelete') : C.commas(value));
      return undefined;
    }
    const press = d => { if (locked) return; RR.sound.play('step'); set((fresh || value === null || value === 0 ? '' : String(value)) + d); };
    const erase = () => { if (locked || value === null) return; RR.sound.play('step'); set(String(value).slice(0, -1)); };
    // typing in the box itself: whatever comes in, only its digits stay
    input.addEventListener('input', () => {
      if (locked) return show();
      const right = input.value.slice(input.selectionStart).replace(/\D/g, '').length;
      set(input.value.replace(/\D/g, '').replace(/^0+(?=\d)/, ''), true);
      let at = input.value.length;
      for (let left = right; left > 0 && at > 0; at--) if (/\d/.test(input.value[at - 1])) left--;
      input.setSelectionRange(at, at);
      return undefined;
    });
    // letters stay out, but the letter keys of the game still work; digits are counted once, here and not by the game's own keys
    input.addEventListener('beforeinput', e => { if (typeof e.data === 'string' && !/\d/.test(e.data)) e.preventDefault(); });
    input.addEventListener('keydown', e => { if (/^\d$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.stopPropagation(); if (fresh && !locked) input.select(); } });
    input.addEventListener('focus', () => { if (fresh) input.select(); });
    const key = d => h('button.cs-key', { type: 'button', on: { click: () => press(d) } }, d);
    const pad = h('div.cs-pad', { role: 'group', 'aria-label': t('padLabel') }, ['1', '2', '3', '4', '5'].map(key),
      h('button.cs-key.del', { type: 'button', 'aria-label': t('padDelete'), on: { click: erase } }, RR.icon('back')), ['6', '7', '8', '9', '0'].map(key));
    pad.addEventListener('keydown', e => { if (/^\d$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); press(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); erase(); } });
    return {
      el: h('div.cs-control.write', null, box, pad), get value() { return value; }, press, erase,
      first: () => input,
      tried(v) { value = v; fresh = true; show(); },
      set(v) { value = v; show(); },
      lock(on) { locked = on; input.readOnly = on; [...pad.children].forEach(b => (on ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'))); }
    };
  }

  /* ---------- the owner's four choices as buttons ---------- */
  function fourAnswers({ q, order, visited, onChange }) {
    let at = -1, locked = false;
    const cards = order.map((choice, i) => {
      const state = h('span.cs-state', { hidden: true }, t('pickTried'));
      const button = h('button.cs-card', { type: 'button', role: 'radio', 'aria-checked': 'false' }, h('span.cs-text', null, RR.inLanguages({ ko: q.choices.ko[choice], en: q.choices.en[choice] })), state);
      button.addEventListener('click', () => pick(i));
      return { button, state, choice, used: false };
    });
    const long = Math.max(...cards.map(c => q.choices.ko[c.choice].length)) > 14;
    const el = h('div.cs-control.cs-cards' + (long ? '.long' : ''), { role: 'radiogroup', 'aria-label': t('castleGroup') }, cards.map(c => c.button));
    const use = i => { const c = cards[i]; c.used = true; c.state.hidden = false; c.button.setAttribute('aria-disabled', 'true'); c.button.classList.add('used'); };
    function paint() {
      const first = cards.findIndex(c => !c.used);
      cards.forEach((c, i) => { c.button.setAttribute('aria-checked', String(i === at)); c.button.tabIndex = (at >= 0 ? i === at : i === first) ? 0 : -1; });
    }
    function pick(i) {
      if (locked || !cards[i] || cards[i].used) return false;
      if (i !== at) RR.sound.play('load');
      at = i;
      paint();
      onChange(i);
      return true;
    }
    el.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      let i = cards.findIndex(c => c.button === document.activeElement);
      for (let n = 0; n < 4; n++) { i = (i + step + 4) % 4; if (pick(i)) { cards[i].button.focus(); return; } }
    });
    visited.forEach(use);
    paint();
    return {
      el, get value() { return at < 0 ? null : at; }, first: () => cards.find(c => c.button.tabIndex === 0).button,
      number(n) { if (pick(n - 1)) cards[n - 1].button.focus({ preventScroll: true }); },
      tried(i) { use(i); at = -1; paint(); },
      texts: lang => cards.map((c, i) => `${i + 1}. ${q.choices[lang][c.choice]}`),
      lock(on) { locked = on; }
    };
  }

  /* ---------- the question ---------- */
  RR.castleQuestion = (host, st, flight) => {
    const game = RR.game, { q } = st, c = q.castle, { run } = flight, i = run.i, boss = i >= flight.bossFrom, write = C.typed(c), answer = C.answer(c), unit = c.unit ? RR.pick(c.unit) : '';
    const missed = () => (write ? st.misses : st.visited).length, spoken = (text, lang = RR.pageLang()) => C.speak(text, lang), tell = text => RR.announce(spoken(text));
    const written = n => C.commas(n) + (unit ? (/^[a-z]/i.test(unit) ? ' ' : '') + unit : ''), right = () => (write ? written(answer) : RR.pick({ ko: q.choices.ko[q.answer], en: q.choices.en[q.answer] }));
    const counted = C.hits(c)[0].sum !== null, sum = counted && !c.story; // sum: the question itself says a × b
    flight.keep(); // which question came up is part of what is kept
    let busy = false, readyAt = 0;
    const bar = flight.makeBar({ boss, read: readAloud, coach }), { head, h1, combo, lamps, paintCombo } = bar;

    /* question, scene, buttons */
    const looks = h('p.sr'), task = h('p.cs-task', null, t(write ? 'castleCoachN' : 'castleCoachB'));
    const question = h('div.lq', { id: 'question' }, h('div.lq-text', null, RR.inLanguages(q.question, 'lines')), task, looks);
    const report = h('div.report.lr', { id: 'report' }), stage = h('div.stage.cs-stage');
    const tip = h('p.lever-tip', { id: 'levertip', hidden: true });
    const lever = h('button.lever.cs-throw', { type: 'button', 'aria-disabled': 'true', 'aria-describedby': 'levertip' }, RR.icon('sling'), h('span', null, t('castleThrow')));
    const next = h('button.btn.next', { type: 'button', hidden: true, 'aria-describedby': 'report' }, h('span', null, t('next')), RR.icon('next'));
    const hintBtn = h('button.hint-btn', { type: 'button', 'aria-label': t('hint') }, RR.icon('hint'), h('span', null, t('hint')));
    const changed = () => { hideTip(); paintLever(); };
    const control = write ? numberPad({ unit, onChange: changed, onRefuse: () => showTip(t('castleSix')) }) : fourAnswers({ q, order: st.order, visited: st.visited, onChange: changed });
    if (write && st.misses.length && st.phase === 'pick') control.tried(st.misses[st.misses.length - 1]);
    const foot = h('div.foot', null, control.el, tip, hintBtn, lever, next);
    const grid = h('div.play-grid.t-castle' + (boss ? '.boss' : '') + (write ? '.write' : '.choose'), null, question, stage, report, foot);
    host.append(h('section.screen.play', null, head, grid));
    game.layoutMode();
    paintReport();
    fitFoot();
    const freed = run.freed - (boss && st.phase === 'done' ? 1 : 0);
    const scene = RR.castleArt.scene(stage, {
      alien: flight.alienOf(i), boss: boss ? (flight.bossName === 'captain' ? 'captain' : 'hugsby') : null, left: 3 - freed, freed, trio: flight.bossTrio(), crew: run.rescued.slice(0, i), done: st.phase === 'done',
      hits: C.hits(c), sign: sum ? ['', `${c.a} × ${c.b} = ?`] : ['', '?'],
      melted: counted ? hit => [`${t('castleMelted')} · ${t('castleThrows', { n: hit.throws })}`, C.commas(hit.sum)] : null,
      end: counted ? [`${t('castleMelted')} · ${t('castleThrows', { n: c.b })}`, C.commas(answer)] : [t('answerTag'), right()],
      onHit: () => scene.mood('hit')
    });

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
    const reason = () => (control.value === null ? t(write ? 'castleFirstN' : 'castleFirstB') : write && st.misses.includes(control.value) ? t('castleAgain') : '');
    const canThrow = () => !busy && st.phase !== 'done' && !reason();
    function paintLever() {
      const ok = canThrow();
      lever.setAttribute('aria-disabled', String(!ok));
      lever.classList.toggle('glow', ok && i === 0 && !st.tries);
      lever.classList.toggle('fired', busy);
    }

    /* ---------- report ---------- */
    function tipKey() { const given = write ? st.misses[0] : st.visited.length ? q.choices.ko[st.order[st.visited[0]]] : null; return C.tip(c, given); };
    function paintReport() {
      const parts = [], done = st.phase === 'done', twice = done && missed() > 1;
      let kind = 'idle';
      if (run.welcome) {
        parts.push(h('div.lr-resume', null, h('p', null, t('resumeNote')),
          h('button.btn.small', { type: 'button', on: { click: () => { if (!busy) run.restart(); } } }, RR.icon('restart'), h('span', null, t('startOver')))));
      }
      if (done) {
        kind = twice ? 'late' : 'hit';
        const say = st.firstTry ? h('span.combo-say', null, RR.art('star-link'), t('combo' + Math.max(1, Math.min(3, run.combo)))) : null;
        parts.push(h('div.rep-line', null, h('span.tick', null, RR.icon('check')), h('b', null, t(twice ? 'castleTwice' : missed() ? 'castleHitLate' : 'castleHit')), say),
          h('p.cs-right', null, RR.marked(t('castleRight', { answer: right() }))),
          h('div.lr-why', null, h('b.sr', null, t('whyTitle')), h('p', null, RR.inLanguages(q.explanation, 'lines'))), RR.castleArt.after(q));
        if (boss) parts.push(h('p.boss-line', null, t((flight.bossName === 'captain' ? 'captainHit' : 'bossHit') + run.freed)));
      } else if (missed() || st.hint) {
        if (missed()) { kind = 'miss'; parts.push(h('p.lr-lead', null, RR.icon('close'), t('castleMiss'))); }
        parts.push(h('div.lr-tip', null, RR.icon('hint'), h('p', null, h('b.sr', null, t('tipTitle') + ': '), t(tipKey()))));
      }
      report.className = 'report lr ' + kind;
      report.replaceChildren(...parts);
      report.hidden = !parts.length;
      grid.dataset.phase = st.phase;
      task.hidden = done;
      looks.textContent = done ? t('castleSceneOpen') : t('castleSceneShut') + (sum ? ' ' + t('castleSceneEach', { a: c.a }) : '');
    }
    function paintButtons() {
      const done = st.phase === 'done';
      control.el.hidden = lever.hidden = hintBtn.hidden = done;
      next.hidden = !done;
      paintLever();
      fitFoot();
    }
    const narrow = () => root.dataset.layout === 'narrow', toTop = top => g.scrollTo({ top: Math.max(0, top), behavior: RR.reduced() ? 'auto' : 'smooth' });
    // The throw is seen whole: on a phone the scene stands below the bar
    function seeScene() {
      const r = stage.getBoundingClientRect(), under = root.dataset.stick === 'yes' ? head.offsetHeight : 0;
      if (narrow() && (r.top < under || r.bottom > g.innerHeight)) toTop(r.top + g.scrollY - under - 6);
    }
    function showReport() {
      const r = report.getBoundingClientRect(), under = root.dataset.stick === 'yes' ? head.offsetHeight : 0, free = g.innerHeight - (getComputedStyle(foot).position === 'sticky' ? foot.offsetHeight : 0);
      if (r.bottom > free || r.top < under) toTop(Math.min(r.bottom + g.scrollY - free + 8, r.top + g.scrollY - under - 8));
    }

    /* ---------- throwing ---------- */
    // During the show any key or tap ends it and does nothing else. Tab, Shift and the keys of a screen reader are left alone (C5)
    const LEAVE = ['Tab', 'Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'Insert', 'NumLock', 'ScrollLock'];
    let quiet = 0;
    const stopKey = e => {
      if (!scene.showing || RR.paused || LEAVE.includes(e.key) || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) scene.skip();
    };
    const stopTap = e => { if (!scene.showing || RR.paused) return; e.preventDefault(); e.stopImmediatePropagation(); quiet = performance.now() + 700; scene.skip(); };
    const stopClick = e => { if (performance.now() < quiet) { e.preventDefault(); e.stopImmediatePropagation(); } quiet = 0; };
    document.addEventListener('keydown', stopKey, true);
    document.addEventListener('pointerdown', stopTap, true);
    document.addEventListener('click', stopClick, true);

    async function fire() {
      if (busy || st.phase === 'done') return;
      RR.sound.unlock();
      if (!canThrow()) {
        showTip(reason());
        if (control.value === null) control.first().focus({ preventScroll: true });
        return;
      }
      const { value } = control, hit = write ? value === answer : st.order[value] === q.answer, first = st.tries === 0;
      busy = true;
      st.tries++;
      run.welcome = false;
      RR.speech.stop();
      RR.hush();
      hideTip();
      control.lock(true);
      if (first) flight.firstLaunch(st, hit);
      if (!hit) (write ? st.misses : st.visited).push(value);
      const twice = !hit && missed() > 1;
      // the result counts from here, so a page closed in mid-air loses nothing. The second miss ends the question too: the alien is freed either way
      if (hit || twice) flight.found(st);
      flight.keep();
      paintLever();
      RR.event('launched', { puzzleId: q.id, attempt: st.tries, correct: hit, independent: hit && first && !st.hint });
      seeScene();
      if (!hit) {
        if (boss) { scene.mood('miss'); RR.sound.play(flight.bossName === 'captain' ? 'giggleCaptain' : 'giggle'); }
        await scene.bounce();
        if (!stage.isConnected) return;
        if (!twice) { miss(value); return; }
        if (write) control.set(answer);
      }
      await scene.free();
      if (stage.isConnected) finish(hit);
    }
    function finish(hit) {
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
      next.focus({ preventScroll: true }); // its description is the report
      scene.layout();
      if (!hit) tell(`${t('castleTwice')} ${t('castleRight', { answer: right() })} ${RR.pick(q.explanation)}`);
      showReport();
    }
    function miss(value) {
      control.lock(false);
      control.tried(value);
      paintReport();
      busy = false;
      paintButtons();
      if (document.activeElement === document.body) lever.focus({ preventScroll: true });
      tell(`${t('castleMiss')} ${t(tipKey())}`);
      showReport();
    }

    /* ---------- help ---------- */
    function hint() {
      if (busy || st.phase !== 'pick') return undefined;
      const seen = st.hint || missed();
      run.welcome = false;
      st.hint = seen ? 2 : 1;
      flight.keep();
      RR.event('hint_opened', { puzzleId: q.id, level: st.hint });
      if (seen) return flight.exampleDialog();
      paintReport();
      tell(t(tipKey()));
      fitFoot();
      return showReport();
    }
    function coach(asked) {
      if (busy || st.phase !== 'pick') return;
      task.classList.remove('glow');
      void task.offsetWidth;
      task.classList.add('glow');
      if (asked) RR.announce(t(write ? 'castleCoachN' : 'castleCoachB'));
    }
    function readAloud() {
      if (RR.speech.active) return RR.speech.stop();
      const lang = flight.readingLanguage(), bits = flight.wordsOf(question, lang);
      if (lang === RR.pageLang()) {
        if (!task.hidden) bits.push(task.textContent);
        bits.push(looks.textContent);
      }
      if (!write && st.phase === 'pick') bits.push(...control.texts(lang));
      if (lang === RR.pageLang()) report.querySelectorAll('.lr-lead, .lr-tip p, .rep-line > b, .cs-right, .boss-line').forEach(e => bits.push(e.textContent));
      return flight.say(bits.concat(flight.wordsOf(report, lang)).map(text => spoken(text, lang)), lang);
    }

    lever.addEventListener('click', fire);
    next.addEventListener('click', () => { if (performance.now() >= readyAt) flight.nextQuestion(); });
    hintBtn.addEventListener('click', hint);
    if (write) control.el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === control.first()) { e.preventDefault(); if (!e.repeat) fire(); } });
    paintButtons();
    const relayout = () => { game.layoutMode(); game.setBars(head, foot); fitFoot(); scene.layout(); };
    game.setPlay({
      launch: fire, askHint: hint, handle: { getSetting: () => ({ answer: control.value }), number: write ? null : n => control.number(n), digit: write ? d => control.press(d) : null },
      read: () => { if (bar.canRead()) readAloud(); }, relayout,
      get flying() { return busy; }, get done() { return st.phase === 'done' && !busy; }, get attempt() { return st.tries; },
      test: () => ({ id: q.id, type: 'castle', level: q.level, isBoss: boss, phase: st.phase, question: q, order: st.order.slice(), length: scene.length, answer: { number: write ? answer : null, card: write ? null : st.order.indexOf(q.answer) } })
    });
    game.setBars(head, foot);
    RR.event('puzzle_started', { puzzleId: q.id, goal: q.skill.en, step: q.level, isCheck: false });
    return {
      focus: h1, docTitle: bar.docTitle,
      // a language change in mid-air waits until the ice has melted
      relabel: () => {
        if (!busy) return flight.showQuestion();
        const wait = setInterval(() => { if (!busy) { clearInterval(wait); if (stage.isConnected) flight.showQuestion(); } }, 100);
        return undefined;
      },
      destroy() {
        document.removeEventListener('keydown', stopKey, true);
        document.removeEventListener('pointerdown', stopTap, true);
        document.removeEventListener('click', stopClick, true);
        scene.destroy();
        RR.speech.onchange = null;
        root.style.scrollPaddingTop = root.style.scrollPaddingBottom = '';
      }
    };
  };
})(window);
