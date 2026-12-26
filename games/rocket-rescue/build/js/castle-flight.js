/* One question played at the ice castle: the number pad, the four answers or the throw dials (castle-dials.js), the throw, tips, and what a hit or a miss means.
   The scene is drawn by castle-art.js, the maths is in castle-rules.js. The flight around it (score, record, next question) is in lesson-flight.js.
   A question ends with the right throw or with the second miss: then the answer is shown and the ice melts all the same.
   Dividing with something left has two steps, the throws and then what is left. Each has two tries of its own (st.misses, st.rests);
   st.rests is there from the moment the quotient is settled. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, C = RR.castle, root = document.documentElement;
  const SIX = String(C.MOST).length;

  /* ---------- the number: typed, or with the pad. The commas set themselves ---------- */
  function numberPad({ unit, onChange, onRefuse, digits: DIGITS = SIX }) { // digits: how many she can write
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
    // a comma is not a digit of hers: Backspace behind one takes the digit before it, Delete before one the digit after it
    input.addEventListener('keydown', e => {
      const at = input.selectionStart;
      if (locked || at !== input.selectionEnd) return;
      if (e.key === 'Backspace' && input.value[at - 1] === ',') input.setSelectionRange(at - 1, at - 1);
      if (e.key === 'Delete' && input.value[at] === ',') input.setSelectionRange(at + 1, at + 1);
    });
    input.addEventListener('focus', () => { if (fresh) input.select(); });
    const key = d => h('button.cs-key', { type: 'button', on: { click: () => press(d) } }, d);
    const pad = h('div.cs-pad', { role: 'group', 'aria-label': t('padLabel') }, ['1', '2', '3', '4', '5'].map(key),
      h('button.cs-key.del', { type: 'button', 'aria-label': t('padDelete'), on: { click: erase } }, RR.icon('back')), ['6', '7', '8', '9', '0'].map(key));
    pad.addEventListener('keydown', e => { if (/^\d$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); press(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); erase(); } });
    // after a click with a mouse the number box has the focus, so that Enter sends. Not after a tap, and not for a key pressed on the keyboard (QA-74)
    RR.mouseTo(pad, () => input);
    return {
      el: h('div.cs-control.write', null, box, pad), get value() { return value; }, press, erase,
      first: () => input,
      tried(v) { value = v; fresh = true; show(); },
      set(v) { value = v; show(); },
      lock(on) { locked = on; input.readOnly = on; [...pad.children].forEach(b => (on ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'))); }
    };
  }

  /* ---------- the owner's four choices as buttons ---------- */
  function fourAnswers({ q, order, visited, onChange, name = t('castleGroup') }) {
    let at = -1, locked = false;
    const cards = order.map((choice, i) => {
      const state = h('span.cs-state', { hidden: true }, t('pickTried'));
      const button = h('button.cs-card', { type: 'button', role: 'radio', 'aria-checked': 'false' }, h('span.cs-text', null, RR.inLanguages({ ko: q.choices.ko[choice], en: q.choices.en[choice] })), state);
      button.addEventListener('click', () => pick(i));
      return { button, state, choice, used: false };
    });
    const long = Math.max(...cards.map(c => q.choices.ko[c.choice].length)) > 14;
    const el = h('div.cs-control.cs-cards' + (long ? '.long' : ''), { role: 'radiogroup', 'aria-label': name }, cards.map(c => c.button));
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
      tried(i) { use(i); at = -1; paint(); }, set(i) { at = i; paint(); },
      texts: lang => cards.map((c, i) => `${i + 1}. ${q.choices[lang][c.choice]}`),
      lock(on) { locked = on; }
    };
  }

  RR.castleParts = { numberPad, fourAnswers }; // used at the dock too

  /* ---------- the question ---------- */
  RR.castleQuestion = (host, st, flight) => {
    const game = RR.game, { q } = st, c = q.castle, { run } = flight, i = run.i, boss = i >= flight.bossFrom, write = C.typed(c), dials = C.dials(c), answer = C.answer(c), unit = c.unit ? RR.pick(c.unit) : '';
    const two = c.way === 'A4', step = () => (st.rests ? 2 : 1), hidden = C.hidden(c), veiled = C.veiled(c), start = c.kind === 'fix' ? c.x : 0, m = dials ? C.math(c) : null, times = n => RR.castleArt.times(n);
    const wrong = () => (st.rests || (write || dials ? st.misses : st.visited)); // of this step
    const missed = () => wrong().length, spoken = (text, lang = RR.pageLang()) => C.speak(text, lang), tell = text => RR.announce(spoken(text));
    const written = n => C.commas(n) + (unit ? (/^[a-z]/i.test(unit) ? ' ' : '') + unit : ''), right = () => (write || c.way === 'A' || C.onlyRest(c) ? written(answer) : RR.pick({ ko: q.choices.ko[q.answer], en: q.choices.en[q.answer] }));
    const counted = C.hits(c)[0].sum !== null, sum = counted && !c.story; // sum: the question itself says a × b
    flight.keep(); // which question came up is part of what is kept
    let busy = false, readyAt = 0, touched = false, hinted = st.hint && !st.rests ? 1 : 0, padOpen = !!run.padOpen; // hinted: the step in which she asked for help
    const bar = flight.makeBar({ boss, read: readAloud, coach }), { head, h1, combo, lamps, paintCombo } = bar;

    /* question, scene, buttons */
    const looks = h('p.sr'), task = h('p.cs-task'), marks = two ? h('ol.cs-marks', { role: 'list' }) : null, does = h('div.cs-do', null, marks, task);
    // what one throw stands for in the story
    const per = c.per ? h('p.cs-per', null, t('castlePer' + c.per[0].toUpperCase() + c.per.slice(1), { b: c.b })) : null;
    const coachKey = () => (dials ? (st.rests ? 'castleHowMany' : two ? (C.onlyRest(c) ? 'castleCoachRest' : 'castleCoachA4') : 'castleCoachA') : write ? (['fit', 'digit'].includes(c.kind) ? 'castleCoachDigit' : 'castleCoachN') : 'castleCoachB');
    const question = h('div.lq', { id: 'question' }, h('div.lq-text', null, RR.inLanguages(q.question, 'lines')), per, does, looks);
    const report = h('div.report.lr', { id: 'report' }), stage = h('div.stage.cs-stage');
    const tip = h('p.lever-tip', { id: 'levertip', hidden: true });
    const leverText = h('span', null, t('castleThrow')), lever = h('button.lever.cs-throw', { type: 'button', 'aria-disabled': 'true', 'aria-describedby': 'levertip' }, RR.icon('sling'), leverText);
    const next = h('button.btn.next', { type: 'button', hidden: true, 'aria-describedby': 'report' }, h('span', null, t('next')), RR.icon('next'));
    const hintBtn = h('button.hint-btn', { type: 'button', 'aria-label': t('hint') }, RR.icon('hint'), h('span', null, t('hint')));
    const changed = () => { touched = true; hideTip(); paintLever(); if (dials && !st.rests) scene.refreeze(); };
    const makeDials = () => { const d = RR.castleDials({ step: step(), pad: padOpen, onChange: changed, onRefuse: () => showTip(t('castleTwoDigits')), onPad: on => { padOpen = run.padOpen = on; hideTip(); fitFoot(); } }); d.tries(2 - missed()); return d; };
    let control = dials ? makeDials() : write ? numberPad({ unit, onChange: changed, onRefuse: () => showTip(t('castleSix')) }) : fourAnswers({ q, order: st.order, visited: st.visited, onChange: changed });
    if ((write || dials) && missed() && st.phase === 'pick') control.tried(wrong()[missed() - 1]);
    // the throws somebody else made already: the castle opens with them, and she changes the number
    const opened = () => !!start && st.phase === 'pick' && !st.rests && !missed();
    if (opened()) control.tried(start);
    const foot = h('div.foot', null, control.el, tip, hintBtn, lever, next);
    const grid = h('div.play-grid.t-castle' + (C.divides(c) ? '.dividing' : '') + (boss ? '.boss' : '') + (dials ? '.throws' : write ? '.write' : '.choose'), null, question, stage, report, foot);
    host.append(h('section.screen.play', null, head, grid));
    game.layoutMode();
    paintReport();
    fitFoot();
    const freed = run.freed - (boss && st.phase === 'done' ? 1 : 0);
    const leftSign = () => [times(m.q), t('castleLeftIce') + ' ?'], known = !hidden || st.phase === 'done' || (!!st.rests && st.misses.length > 1);
    const plates = dials ? { castle: known ? C.commas(m.a) : '?', throw: `${t('castleEach')} ${veiled && !known ? '?' : m.b}` } : null;
    const tiles = veiled ? h('span.cs-tiles', null, c.cards.map(d => h('i', null, String(d)))) : null;
    const parts = () => { const { b, q: k, r } = m; return [`${t('castleMarkQ')} ${k}`, `${t('castleMarkR')} ${r}`, k * b]; };
    const scene = RR.castleArt.scene(stage, {
      alien: flight.alienOf(i), boss: boss ? (flight.bossName === 'captain' ? 'captain' : 'hugsby') : null, left: 3 - freed, freed, trio: flight.bossTrio(), crew: run.rescued.slice(0, i), done: st.phase === 'done',
      hits: C.hits(c), sign: veiled ? [tiles, '□□□ ÷ □□'] : dials ? [] : sum ? ['', `${c.a} × ${c.b} = ?`] : ['', '?'],
      plates, cloud: hidden && (veiled || !st.rests), veil: veiled, held: st.rests && st.phase === 'pick' ? m.q * m.b / m.a : opened() ? start * m.b / m.a : 0, heldSign: st.rests ? leftSign() : null,
      melted: dials ? hit => (hit.left ? [t('castleLeftIce'), C.commas(hit.left)] : hit.sum === null ? [t('castleDials'), times(hit.throws)] : [`${t('castleMelted')} · ${times(hit.throws)}`, C.commas(hit.sum)]) : counted ? hit => [`${t('castleMelted')} · ${t('castleThrows', { n: hit.throws })}`, C.commas(hit.sum)] : null,
      end: dials ? (two ? parts().slice(0, 2) : [t('castleMarkQ'), String(m.q)]) : counted ? [`${t('castleMelted')} · ${t('castleThrows', { n: c.b })}`, C.commas(answer)] : [t('answerTag'), write && unit ? h('span', null, C.commas(answer), h('span.cs-board-unit', null, written(answer).slice(C.commas(answer).length))) : right()],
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
    const reason = () => {
      const { value } = control;
      if (opened() && !touched) return t('castleFixSame'); // sending the same number without a look costs nothing
      if (dials) return value === null ? t(control.half ? 'castleOnesToo' : st.rests ? 'castleFirstLeft' : 'castleFirstA') : value === 0 && !st.rests ? t('castleZero') : wrong().includes(value) ? t(st.rests ? 'castleAgainLeft' : 'castleAgain') : '';
      return value === null ? t(write ? 'castleFirstN' : 'castleFirstB') : write && st.misses.includes(value) ? t('castleAgain') : '';
    };
    const canThrow = () => !busy && st.phase !== 'done' && !reason();
    function paintLever() {
      const ok = canThrow();
      lever.setAttribute('aria-disabled', String(!ok));
      lever.classList.toggle('glow', ok && i === 0 && !st.tries);
      lever.classList.toggle('fired', busy);
    }

    /* ---------- report ---------- */
    // the dials: her last number of this step
    function tipKey() { if (dials) return C.tip(c, missed() ? wrong()[missed() - 1] : null, step()); const given = write ? st.misses[0] : st.visited.length ? q.choices.ko[st.order[st.visited[0]]] : null; return C.tip(c, given); };
    function paintReport() {
      const parts = [], done = st.phase === 'done', twice = done && missed() > 1, helped = dials && !done && !st.rests && st.misses.length === 0 && flight.newToDials(q);
      let kind = 'idle';
      if (run.welcome) {
        parts.push(h('div.lr-resume', null, h('p', null, t('resumeNote')),
          h('button.btn.small', { type: 'button', on: { click: () => { if (!busy) run.restart(); } } }, RR.icon('restart'), h('span', null, t('startOver')))));
      }
      if (done) {
        kind = twice ? 'late' : 'hit';
        const say = st.firstTry ? h('span.combo-say', null, RR.art('star-link'), t('combo' + Math.max(1, Math.min(3, run.combo)))) : null;
        parts.push(h('div.rep-line', null, h('span.tick', null, RR.icon('check')), h('b', null, t(doneKey(twice))), say),
          h('p.cs-right', null, RR.marked(t('castleRight', { answer: right() }))),
          h('div.lr-why', null, h('b.sr', null, t('whyTitle')), h('p', null, RR.inLanguages(q.explanation, 'lines'))), RR.castleArt.after(q));
        if (c.kind === 'only') parts.splice(-2, 0, h('p.cs-only', null, t('castleOnlyQ', { r: m.r })));
        if (boss) parts.push(h('p.boss-line', null, t((flight.bossName === 'captain' ? 'captainHit' : 'bossHit') + run.freed)));
      } else if (dials && (missed() || st.rests || hinted === step())) {
        if (missed()) {
          kind = 'miss';
          parts.push(h('p.lr-lead', null, RR.icon('close'), missWords()));
          const bars = barWords();
          if (bars) parts.push(h('p.sr', null, bars));
        } else if (st.rests) { kind = 'half'; parts.push(h('p.lr-lead', null, st.misses.length < 2 ? RR.icon('check') : null, halfWords()), h('p.sr', null, someLeft())); }
        if (missed() || hinted === step()) parts.push(h('div.lr-tip', null, RR.icon('hint'), h('p', null, h('b.sr', null, t('tipTitle') + ': '), t(tipKey()))));
      } else if (!dials && (missed() || st.hint)) {
        if (missed()) { kind = 'miss'; parts.push(h('p.lr-lead', null, RR.icon('close'), t('castleMiss'))); }
        parts.push(h('div.lr-tip', null, RR.icon('hint'), h('p', null, h('b.sr', null, t('tipTitle') + ': '), t(tipKey()))));
      }
      if (opened()) parts.unshift(h('p.cs-intro.start', null, RR.icon('sling'), t('castleFixStart', { x: start, y: c.y })));
      if (helped && !missed()) parts.push(h('p.cs-intro', null, RR.icon('help'), t('castleIntro')));
      report.className = 'report lr ' + kind;
      report.replaceChildren(...parts);
      report.hidden = !parts.length;
      grid.dataset.phase = st.phase;
      does.hidden = done;
      if (per) per.hidden = done;
      grid.dataset.tight = done || !parts.length ? 'no' : 'yes';
      grid.dataset.step = String(step());
      task.textContent = t(coachKey());
      if (marks) {
        const at = step();
        marks.replaceChildren(...['castleMarkQ', 'castleMarkR'].map((key, i) => h('li' + (i + 1 === at ? '.now' : i + 1 < at ? '.ready' : ''), { 'aria-current': i + 1 === at ? 'step' : null },
          h('i', null, String(i + 1)), ' ' + t(key) + (i + 1 < at ? ' ' + m.q : ''), i + 1 < at ? RR.icon('check') : null)));
      }
      looks.textContent = done ? t('castleSceneOpen') : st.rests ? someLeft() : t('castleSceneShut') + (dials ? ' ' + (veiled ? t('castleSceneCards') : hidden ? t('castleSceneCloud', { b: m.b }) : t('castleSceneNumber', { a: C.commas(m.a), b: m.b })) : sum ? ' ' + t('castleSceneEach', { a: c.a }) : '');
    }

    /* ---------- the words for the dials ---------- */
    function doneKey(twice) {
      if (!dials) return twice ? 'castleTwice' : missed() ? 'castleHitLate' : 'castleHit';
      if (twice) return two ? 'castleTwiceLeft' : 'castleTwiceA';
      if (st.misses.length === 1) return 'castleHitFixed';
      return st.misses.length || missed() ? 'castleHitLate' : st.hint ? 'castleHitHint' : 'castleHit';
    }
    // the amounts stand in the picture; in a hidden castle nobody says them
    function missWords() {
      if (st.rests) return t('castleMissLeft');
      const few = wrong()[missed() - 1] < m.q;
      return [t(few ? (hidden ? 'castleFewHidden' : 'castleFew') : 'castleMany'), C.onlyRest(c) ? t('castleNotCounted') : '', t('castleTries1')].filter(Boolean).join(' ');
    }
    function barWords() {
      if (hidden || st.rests || !missed()) return '';
      const x = wrong()[missed() - 1], sum = x * m.b;
      return x < m.q ? t('castleBarsFew', { left: C.commas(m.a - sum), b: m.b }) : t('castleBarsMany', { throws: times(x), p: C.commas(sum), a: C.commas(m.a) });
    }
    function shownWords() { return (veiled ? t('castleShownCards', { a: m.a, b: m.b }) + ' ' : hidden ? t('castleShownFirst', { a: C.commas(m.a) }) + ' ' : '') + t('castleShown', { b: m.b, q: m.q, p: C.commas(m.q * m.b), throws: times(m.q) }); }
    function halfWords() { return `${st.misses.length > 1 ? shownWords() : t(st.misses.length ? 'castleQuotientFixed' : 'castleQuotientRight')} ${t('castleNowLeft')}`; }
    function someLeft() { return t(veiled ? 'castleCloudLeft' : 'castleSomeLeft', { throws: times(m.q) }); }
    // the picture beside the castle: the two bars after a miss, or the closer look at what is left
    function paintCard() {
      if (!dials || st.phase === 'done') return;
      if (st.rests) scene.card(veiled ? null : RR.castleArt.closer(c), 'look');
      else if (opened()) scene.card(RR.castleArt.compare(c, start, true));
      else scene.card(missed() && !hidden ? RR.castleArt.compare(c, wrong()[missed() - 1]) : null);
    }
    function paintButtons() {
      const done = st.phase === 'done';
      control.el.hidden = lever.hidden = hintBtn.hidden = done;
      next.hidden = !done;
      leverText.textContent = t(st.rests ? 'castleCheck' : 'castleThrow');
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
      const low = st.phase === 'done' || !narrow() || free < g.innerHeight ? 0 : lever.getBoundingClientRect().bottom + 6 - g.innerHeight; // where the buttons do not stick, the throw stays in full view (QA-45)
      if (r.bottom > free || r.top < under || low > 0) toTop(Math.min(Math.max(r.bottom + g.scrollY - free + 8, low + g.scrollY), r.top + g.scrollY - under - 8));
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
      if (dials) { await turn(control.value); return; }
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
      if (hit || twice) { st.firstTry = RR.cleanRun(st); flight.found(st); }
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
    /* One number from the dials: the throws, or what is left. What it means for the record: learning-unit3.md, section 4, and castle-rules.js, counts */
    async function turn(value) {
      const now = step(), hit = value === C.goals(c)[now - 1], list = wrong(), first = !list.length, before = C.counts(c, st.misses.length, st.rests ? st.rests.length : 0), alone = st.tries === 0;
      busy = true;
      st.tries++;
      run.welcome = false;
      RR.speech.stop();
      RR.hush();
      hideTip();
      control.lock(true);
      if (!hit) list.push(value);
      if (two && first) flight.step(st, now, hit);
      const twice = !hit && list.length > 1, settled = hit || twice, last = settled && (!two || now === 2), counts = C.counts(c, st.misses.length, st.rests ? st.rests.length : 0);
      if (counts && !before) flight.firstLaunch(st, false);
      else if (last && !counts) flight.firstLaunch(st, true, st.misses.length > 0);
      if (settled && !last) st.rests = []; // the second step begins
      if (last) { st.firstTry = RR.cleanRun(st); flight.found(st); }
      flight.keep();
      paintLever();
      RR.event('launched', { puzzleId: q.id, attempt: st.tries, correct: hit, independent: hit && alone && !st.hint });
      seeScene();
      if (!hit && boss) { scene.mood('miss'); RR.sound.play(flight.bossName === 'captain' ? 'giggleCaptain' : 'giggle'); }
      if (!hit && now === 1) {
        scene.card(null);
        if (value < m.q && !hidden) await scene.few(value * m.b / m.a); else await scene.bounce(true);
      } else if (!hit && !twice) { RR.sound.play('miss'); }
      if (!stage.isConnected) return;
      if (!settled) { miss(value); return; }
      if (now === 1) scene.card(null);
      if (!last) {
        if (hidden) scene.clear(twice ? C.commas(m.a) : '', `${t('castleEach')} ${m.b}`);
        await scene.melt();
        if (stage.isConnected) second(hit);
        return;
      }
      if (twice) control.show(C.goals(c)[now - 1]);
      if (hidden) scene.clear(C.commas(m.a), `${t('castleEach')} ${m.b}`, true);
      await scene.free();
      if (stage.isConnected) finish(hit);
    }
    // the quotient is settled: the dials start again, empty, for what is left (C5)
    function second() {
      scene.sign(leftSign());
      const old = control;
      control = makeDials();
      old.el.replaceWith(control.el);
      busy = false;
      paintReport();
      paintCard();
      paintButtons();
      scene.layout();
      control.first().focus({ preventScroll: true });
      tell(`${halfWords().replace(t('castleNowLeft'), someLeft())} ${t('castleNowLeft')}`);
      showReport();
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
      if (!hit) tell(`${t(doneKey(true))} ${t('castleRight', { answer: right() })} ${RR.pick(q.explanation)}`);
      showReport();
    }
    function miss(value) {
      control.lock(false);
      control.tried(value);
      if (dials) control.tries(2 - missed());
      paintReport();
      paintCard();
      busy = false;
      paintButtons();
      if (document.activeElement === document.body) lever.focus({ preventScroll: true });
      tell(dials ? [missWords(), barWords(), t(tipKey())].filter(Boolean).join(' ') : `${t('castleMiss')} ${t(tipKey())}`);
      showReport();
    }

    /* ---------- help ---------- */
    function hint() {
      if (busy || st.phase !== 'pick') return undefined;
      const seen = dials ? hinted === step() || missed() : st.hint || missed();
      run.welcome = false;
      st.hint = seen ? 2 : Math.max(1, st.hint);
      hinted = step();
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
      if (asked) RR.announce(spoken(t(coachKey()) + (dials ? ' ' + t('castleIntro') : '')));
      if (asked && dials && !report.querySelector('.cs-intro')) { report.append(h('p.cs-intro', null, RR.icon('help'), t('castleIntro'))); report.hidden = false; fitFoot(); }
    }
    function readAloud() {
      if (RR.speech.active) return RR.speech.stop();
      const lang = flight.readingLanguage(), bits = flight.wordsOf(question, lang);
      if (lang === RR.pageLang()) {
        if (per && !per.hidden) bits.push(per.textContent);
        if (!does.hidden) bits.push(task.textContent);
        bits.push(looks.textContent);
      }
      if (C.picked(c) && st.phase === 'pick') bits.push(...control.texts(lang));
      if (lang === RR.pageLang()) report.querySelectorAll('.lr-lead, .lr-lead + .sr, .lr-tip p, .cs-intro, .rep-line > b, .cs-right, .cs-only, .boss-line').forEach(e => bits.push(e.textContent));
      return flight.say(bits.concat(flight.wordsOf(report, lang)).map(text => spoken(text, lang)), lang);
    }

    lever.addEventListener('click', fire);
    next.addEventListener('click', () => { if (performance.now() >= readyAt) flight.nextQuestion(); });
    // a held key must not skip the explanation
    next.addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); });
    hintBtn.addEventListener('click', hint);
    if (dials) foot.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.cs-dial')) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) fire(); } });
    if (write) control.el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === control.first()) { e.preventDefault(); if (!e.repeat) fire(); } });
    paintButtons();
    paintCard();
    const relayout = () => { game.layoutMode(); game.setBars(head, foot); fitFoot(); scene.layout(); };
    game.setPlay({
      launch: fire, askHint: hint, handle: { getSetting: () => ({ answer: control.value }), number: write || dials ? null : n => control.number(n), digit: write || dials ? d => control.press(d) : null, erase: write || dials ? () => control.erase() : null, enter: true },
      read: () => { if (bar.canRead()) readAloud(); }, relayout,
      get flying() { return busy; }, get done() { return st.phase === 'done' && !busy; }, get attempt() { return st.tries; },
      test: () => ({ id: q.id, type: 'castle', level: q.level, isBoss: boss, phase: st.phase, question: q, order: st.order.slice(), length: scene.length, step: step(), answer: { number: write ? answer : null, goals: dials ? C.goals(c) : null, card: write || dials ? null : st.order.indexOf(q.answer) } })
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
