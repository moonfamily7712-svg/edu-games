/* One question played at the Star Dock: the marker, the move panel, the number pad, the four pads or the four sentences, the flight, tips, and what a hit or a miss means.
   What is flown and said is decided in dock-rules.js, drawn in dock-art.js, for flips and turns in dock-moves.js and for patterns in dock-pattern.js; the entry is in dock-panel.js. The flight of ten around it is in lesson-flight.js.
   A question ends with the right answer or with the second miss. After the first miss only her own answer is shown and spoken of, never the right one. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, D = RR.dock, root = document.documentElement;
  const COACH = { P: 'dockCoachP', M: 'dockCoachM', N: 'dockCoachN', D: 'dockCoachD', B: 'dockCoachB', E: 'dockCoachE' };

  /* ---------- the owner's four figures as pads. The whole pad is the button; they stand in the scene, all at one scale ---------- */
  function padsOf({ q, order, visited, onChange }) {
    const c = q.dock, BLOCK = 24, lang = RR.pageLang();
    let at = -1, locked = false;
    const digits = c.kind === 'digits', turned = D.moves(c), pattern = D.row(c), before = D.before(c), homeName = t(before ? 'dockNow' : 'dockHome');
    const said = p => l => (digits ? `${l === 'ko' ? '숫자' : 'Digit'} ${c.list[p.ring]}. ${p.rows[l]}.` : `${p.ring + 1}. ${p.rows[l]}`);
    const cards = order.map(choice => {
      // the place of the pad: the owner's number, or for a digit its place in his choices
      const ring = digits ? choice : D.RINGS.indexOf(q.choices.ko[choice].trim()), state = h('span.cs-state', { hidden: true }, t('pickTried')), rows = digits ? D.strokes(c.list[choice]) : D.rows(c.pads[ring]);
      const button = h('button.dk-pad' + (digits ? '.digit' : ''), { type: 'button', role: 'radio', 'aria-checked': 'false', 'data-ring': String(ring) }, digits ? null : h('b', { 'aria-hidden': 'true' }, String(ring + 1)), digits ? RR.dockMoves.digitField(c.list[choice]) : RR.dockArt.field(c.pads[ring], BLOCK, before ? 'ship' : 'goal pad'), h('span.sr', null, said({ ring, rows })(lang)), state);
      const card = { button, state, choice, ring, rows, used: false };
      button.addEventListener('click', () => pick(cards.indexOf(card))); // its place after the sorting below
      return card;
    });
    if (!digits) cards.sort((a, b) => a.ring - b.ring);
    // beside the start figure there is a place for the alien, when it is not in its ship
    const home = pattern ? h('div.dk-home.dp-seat') : digits ? h('div.dk-home.only', null, h('i.dm-seat')) : h('div.dk-home', { role: 'img', 'aria-label': `${homeName}: ${D.rows(c.a)[lang]}` }, h('b', { 'aria-hidden': 'true' }, homeName), RR.dockArt.field(before ? c.a : [], BLOCK, before ? 'goal' : 'home'), turned ? h('i.dm-seat') : null);
    const el = h('div.dk-pads' + (turned ? '.turned' : '') + (pattern ? '.patterned' : ''), null, home, h('div.dk-four', { role: 'radiogroup', 'aria-label': t(digits ? 'dockDigits' : pattern ? 'dockShapes' : 'dockPads') }, cards.map(p => p.button)));
    const place = choice => cards.findIndex(p => p.choice === choice), use = i => { const p = cards[i]; p.used = true; p.state.hidden = false; p.button.setAttribute('aria-disabled', 'true'); p.button.classList.add('used'); };
    function paint() {
      const first = cards.findIndex(p => !p.used);
      cards.forEach((p, i) => { p.button.setAttribute('aria-checked', String(i === at)); p.button.tabIndex = (at >= 0 ? i === at : i === first) ? 0 : -1; });
    }
    function pick(i) {
      if (locked || !cards[i] || cards[i].used) return false;
      if (i !== at) RR.sound.play('load');
      at = i;
      paint();
      onChange();
      return true;
    }
    el.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      let i = cards.findIndex(p => p.button === document.activeElement);
      for (let n = 0; n < 4; n++) { i = (i + step + 4) % 4; if (pick(i)) { cards[i].button.focus(); return; } }
    });
    visited.forEach(v => use(place(order[v])));
    paint();
    return {
      el, get value() { return at < 0 ? null : order.indexOf(cards[at].choice); }, first: () => cards.find(p => p.button.tabIndex === 0).button, missing: () => (at < 0 ? t(digits ? 'dockNeedPick' : pattern ? 'dockNeedGap' : 'dockNeedD') : ''), press() {}, erase() {}, set(v) { at = place(order[v]); paint(); }, tries() {},
      number(n) { if (pick(n - 1)) cards[n - 1].button.focus({ preventScroll: true }); },
      tried(v) { use(place(order[v])); at = -1; paint(); },
      right() { cards.find(p => p.choice === q.answer).button.classList.add('right'); },
      lock(on) { locked = on; el.classList.toggle('locked', on); }
    };
  }

  /* ---------- the question ---------- */
  RR.dockQuestion = (host, st, flight) => {
    const game = RR.game, { q } = st, c = q.dock, { run } = flight, i = run.i, boss = i >= flight.bossFrom, way = D.way(c), picks = D.picked(c), answer = D.answer(c);
    const list = () => (picks ? st.visited : st.misses), missed = () => list().length;
    // what she sent, as dock-rules.js wants it: for D and B the place of the choice in the owner's file
    const sent = n => (picks ? st.order[n] : D.unpack(c, n)), lastMiss = () => (missed() ? sent(list()[missed() - 1]) : null), firstMiss = () => (missed() ? sent(list()[0]) : null);
    const spoken = (text, lang = RR.pageLang()) => D.speak(text, lang), tell = text => RR.announce(spoken(text));
    const choiceText = n => RR.pick({ ko: q.choices.ko[n], en: q.choices.en[n] }), right = () => choiceText(q.answer);
    flight.keep(); // which question came up is part of what is kept
    let busy = false, readyAt = 0, open = !!run.wordsOpen;
    const bar = flight.makeBar({ boss, read: readAloud, coach }), { head, h1, combo, lamps, paintCombo } = bar;

    const turned = D.moves(c), pattern = D.row(c), like = c.kind === 'near' || c.kind === 'far', docks = !pattern && (!turned || !!c.pads || way === 'E'); // a clock, a card, an arrow or a pattern does not dock: the lights go on
    const doneKey = twice => (docks ? (twice ? 'dockTwice' : missed() ? 'dockHitLate' : st.hint ? 'dockHitHint' : 'dockHit') : twice ? 'dockDoneTwice' : missed() ? 'dockDoneLate' : st.hint ? 'dockDoneHint' : 'dockDone');
    const coachKey = pattern && way === 'D' ? 'dockCoachGap' : like ? 'dockCoachPick' : !turned || way === 'E' ? COACH[way] : D.before(c) ? 'dockCoachBack' : c.kind === 'digits' ? 'dockCoachDigit' : c.at ? 'dockCoachArrow' : way === 'B' ? 'dockCoachPick' : COACH[way];
    const tipText = () => t(D.tip(q, firstMiss())); // the hint button gives this tip too, once she has missed
    const missWords = () => [t('dockMiss')].concat(D.told(q, lastMiss(), RR.pageLang()).map(([key, vals]) => t(key, vals))).join(' ');

    /* question, scene, buttons */
    const looks = h('p.sr'), task = h('p.cs-task'), words = !!D.words(c), asText = words ? h('p.dk-words', { id: 'dk-words', hidden: !open }) : null;
    const wordsBtn = words ? h('button.dk-words-btn', { type: 'button', 'aria-expanded': String(open), 'aria-controls': 'dk-words', on: { click: () => { open = run.wordsOpen = !open; asText.hidden = !open; wordsBtn.setAttribute('aria-expanded', String(open)); scene.layout(); } } }, RR.icon('read'), h('span', null, t('dockWordsOpen'))) : null;
    const question = h('div.lq', { id: 'question' }, h('div.lq-text', null, RR.inLanguages(q.question, 'lines')), h('div.cs-do', null, task, wordsBtn), asText, looks);
    const report = h('div.report.lr', { id: 'report' }), stage = h('div.stage.cs-stage.dk-stage.way-' + way.toLowerCase() + (D.grid(c) || way === 'D' || pattern ? '' : '.dk-open') + (turned ? '.dm-stage' : pattern ? '.dp-stage' : ''));
    const tip = h('p.lever-tip', { id: 'levertip', hidden: true });
    const leverText = h('span', null, t(way === 'N' || way === 'B' ? 'dockCheck' : 'dockGo')), lever = h('button.lever.cs-throw.dk-go', { type: 'button', 'aria-disabled': 'true', 'aria-describedby': 'levertip' }, RR.icon(way === 'N' || way === 'B' ? 'check' : 'launch'), leverText);
    const next = h('button.btn.next', { type: 'button', hidden: true, 'aria-describedby': 'report' }, h('span', null, t('next')), RR.icon('next'));
    const hintBtn = h('button.hint-btn', { type: 'button', 'aria-label': t('hint') }, RR.icon('hint'), h('span', null, t('hint')));
    const changed = () => { st.draft = control.draft === undefined ? control.value : control.draft; hideTip(); paintLever(); }; // draft: her unsent entry, kept in memory when the page is built again in another language (QA-63)
    let scene = null;
    const control = way === 'P' ? RR.dockMarker({ c, onChange: changed, onMove: p => scene && scene.mark(p), onSend: () => fire() })
      : way === 'M' ? RR.dockPanel({ c, onChange: changed, onRefuse: () => showTip(t('dockTwoDigits')) })
        : way === 'N' ? wrap(RR.castleParts.numberPad({ unit: c.unit === 'cm' ? 'cm' : '', digits: D.digits(c), onChange: changed, onRefuse: () => showTip(turned || pattern ? t('dockManyDigits', { count: D.digits(c) }) : t('dockThreeDigits')) }), 'dockNeedN')
          : way === 'D' ? padsOf({ q, order: st.order, visited: st.visited, onChange: changed })
            : wrap(RR.castleParts.fourAnswers({ q, order: st.order, visited: st.visited, onChange: changed, name: t(way === 'E' ? 'dockEngines' : turned || like ? 'dockAnswers' : 'dockSentences') }), way === 'E' ? 'dockNeedE' : turned || like ? 'dockNeedPick' : 'dockNeedB');
    // moves and directions as small pictures beside the words
    if (way === 'E' || c.kind === 'match' || c.at || like) st.order.forEach((n, k) => { const b = control.el.children[k]; b.classList.add('signed'); b.prepend(like ? RR.dockRow.tile(c.row[c.list[n] - 1]) : c.at ? RR.dockMoves.arrowSign(c.list[n]) : RR.dockMoves.sign(c.list[n])); });
    // the number pad and the four sentences of the ice castle, with what the dock asks of a control
    function wrap(part, need) { return Object.assign(Object.create(null, Object.getOwnPropertyDescriptors(part)), { missing() { return this.value === null || (way === 'N' && this.value === 0) ? t(need) : c.kind === 'clock' && !D.fits(c, this.value) ? t('dockNeedClock') : ''; }, tries() {} }); }
    const inScene = way === 'D';
    if (!picks && missed() && st.phase === 'pick') control.tried(lastMiss());
    if (st.draft !== undefined && st.draft !== null && st.phase === 'pick') control.set(st.draft);
    control.tries(2 - missed());
    const foot = h('div.foot', null, inScene ? null : control.el, tip, hintBtn, lever, next);
    const grid = h('div.play-grid.t-castle.t-dock.' + { P: 'marks', M: 'moves', N: 'write', D: 'pads', B: 'choose', E: 'choose' }[way] + (way === 'B' && !like && !c.at && c.kind !== 'match' ? '.long' : '') + (turned || pattern ? (turned ? '.turns' : '.pattern') + '.k-' + c.kind + (way === 'E' ? '.engines' : '') : '') + (way === 'M' && D.lines(c).length > 1 ? '.two' : '') + (D.grid(c) ? '.grid' : '') + (boss ? '.boss' : ''), null, question, stage, report, foot);
    host.append(h('section.screen.play', null, head, grid));
    game.layoutMode();
    paintReport();
    fitFoot();
    const own = st.phase === 'pick' && missed() ? D.flight(q, lastMiss()) : null;
    scene = (pattern ? RR.dockRow : turned ? RR.dockMoves : RR.dockArt).scene(stage, {
      q, alien: flight.alienOf(i), boss: boss ? (flight.bossName === 'captain' ? 'captain' : 'hugsby') : null, freed: run.freed, trio: flight.bossTrio(), crew: run.rescued.slice(0, i),
      done: st.phase === 'done', miss: own, huh: st.phase === 'pick' && !!missed() && !own, mark: way === 'P' ? (st.phase === 'done' ? answer : control.at) : null, pads: inScene ? control.el : null,
      onPoint: way === 'P' ? p => { if (!busy && st.phase === 'pick') control.put(p); } : null
    });
    if (st.phase === 'done' && inScene) control.right();

    function fitFoot() {
      const now = foot.offsetHeight + 'px';
      if (grid.style.getPropertyValue('--foot') !== now) grid.style.setProperty('--foot', now);
    }
    function showTip(text) {
      tip.textContent = text;
      tip.hidden = false;
      fitFoot();
      tell(text);
    }
    function hideTip() { if (!tip.hidden) { tip.hidden = true; tip.textContent = ''; fitFoot(); } }
    const reason = () => {
      const need = control.missing();
      return need || (!picks && st.misses.includes(D.pack(c, control.value)) ? t('dockAgain') : '');
    };
    const canSend = () => !busy && st.phase !== 'done' && !reason();
    function paintLever() {
      const ok = canSend();
      lever.setAttribute('aria-disabled', String(!ok));
      lever.classList.toggle('glow', ok && i === 0 && !st.tries);
      lever.classList.toggle('fired', busy);
    }

    /* ---------- report ---------- */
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
        const order = way === 'P' || way === 'D' ? null : st.order;
        parts.push(h('div.rep-line', null, h('span.tick', null, RR.icon('check')), h('b', null, t(doneKey(twice))), say),
          h('p.cs-right', null, way === 'B' || way === 'E' ? t('dockRightIs', { answer: right() }) : RR.marked(t('castleRight', { answer: right() }))),
          h('div.lr-why', null, h('b.sr', null, t('whyTitle')), h('p', null, RR.inLanguages(q.explanation, 'lines'))));
        if (turned) parts.push(...afterTurns());
        // her own way of answering hides the owner's four choices, so they come with the explanation
        if (order) {
          parts.push(h('div.dk-choices', null, h('b', null, t('dockChoices')), h('ul', { role: 'list' }, order.map(n => h('li' + (n === q.answer ? '.right' : ''), null,
            n === q.answer ? RR.icon('check') : h('i', { 'aria-hidden': 'true' }), h('span', null, RR.inLanguages({ ko: q.choices.ko[n], en: q.choices.en[n] })), n === q.answer ? h('span.sr', null, ` (${t('dockRightOne')})`) : null)))));
        }
        if (boss) parts.push(h('p.boss-line', null, t((flight.bossName === 'captain' ? 'dockGateHit' : 'bossHit') + run.freed)));
      } else if (missed() || st.hint) {
        if (missed()) { kind = 'miss'; parts.push(h('p.lr-lead', null, RR.icon('close'), h('span', null, missWords()))); if (way === 'E' && RR.reduced()) parts.push(RR.dockMoves.strip(q, lastMiss())); }
        parts.push(h('div.lr-tip', null, RR.icon('hint'), h('p', null, h('b.sr', null, t('tipTitle') + ': '), tipText())));
      }
      report.className = 'report lr ' + kind;
      report.replaceChildren(...parts.filter(Boolean));
      report.hidden = !parts.length;
      grid.dataset.phase = st.phase;
      grid.dataset.tight = done || !parts.length ? 'no' : 'yes';
      task.hidden = done;
      task.textContent = t(coachKey) + (way === 'M' && D.lines(c).length > 1 ? ' ' + t('dockCoachRest') : '');
      if (asText) asText.textContent = inWords();
      looks.textContent = t(done ? (docks ? 'dockSceneDone' : 'dockSceneLit') : pattern ? 'dockSceneRow' : 'dockSceneShut');
    }
    // the picture in words, with what her miss has put into it
    function inWords(lang = RR.pageLang()) {
      const f = pattern && st.phase !== 'done' && missed() ? D.flight(q, lastMiss()) : null;
      return D.words(c, st.phase === 'done', f ? f.pad ?? lastMiss() : null)[lang];
    }
    // after a flip or a turn: how the groups go, what is left of them, and the steps as still pictures
    function afterTurns() {
      const by = D.flight(q).list[0].by, lang = RR.pageLang(), figures = c.pads || way === 'E', sum = D.groups(by, lang), says = [];
      if (figures && sum) says.push(t('dockGroups', { sum }));
      if (figures && by.k > 1 && D.net(by) === 'same') says.push(t('dockLikeStart'));
      if (c.kind === 'turned') says.push(t('dockOtherWay', { a: D.actWords(by, lang), b: D.actWords({ way: by.way === 'cw' ? 'ccw' : 'cw', deg: 360 - by.deg, k: 1 }, lang) }));
      if (c.pads) says.push(t('dockLook'));
      return [RR.dockMoves.strip(q), says.length ? h('div.dm-note', null, says.map(text => h('p', null, text))) : null];
    }
    function paintButtons() {
      const done = st.phase === 'done';
      if (!inScene) control.el.hidden = done;
      lever.hidden = hintBtn.hidden = done;
      next.hidden = !done;
      paintLever();
      fitFoot();
    }
    const narrow = () => root.dataset.layout === 'narrow', toTop = top => g.scrollTo({ top: Math.max(0, top), behavior: RR.reduced() ? 'auto' : 'smooth' });
    // the flight is seen whole: on a phone the scene stands below the bar
    function seeScene() {
      const r = stage.getBoundingClientRect(), under = root.dataset.stick === 'yes' ? head.offsetHeight : 0;
      if (narrow() && (r.top < under || r.bottom > g.innerHeight - (getComputedStyle(foot).position === 'sticky' ? foot.offsetHeight : 0))) toTop(r.top + g.scrollY - under - 6);
    }
    function showReport() {
      const r = report.getBoundingClientRect(), under = root.dataset.stick === 'yes' ? head.offsetHeight : 0, free = g.innerHeight - (getComputedStyle(foot).position === 'sticky' ? foot.offsetHeight : 0);
      // after a miss on a phone the picture of her flight belongs to the words above it
      const scenery = narrow() && st.phase === 'pick' && missed() ? stage.getBoundingClientRect() : null, last = scenery ? Math.max(r.bottom, scenery.bottom) : r.bottom;
      // too much for a low phone: her flight is seen whole, with as much of the words above it as there is room for (QA-64)
      if (scenery && last - r.top > free - under - 16 && D.flight(q, lastMiss())) { toTop(Math.min(last + g.scrollY - free + 8, scenery.top + g.scrollY - under - 6)); return; }
      if (last > free || r.top < under) toTop(Math.min(last + g.scrollY - free + 8, r.top + g.scrollY - under - 8));
    }

    /* ---------- flying ---------- */
    // During the show any key or tap ends it and does nothing else. Tab, Shift and the keys of a screen reader are left alone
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
      if (!canSend()) {
        showTip(reason());
        if (control.missing()) control.first().focus({ preventScroll: true });
        return;
      }
      const { value } = control, given = picks ? st.order[value] : value, hit = D.right(q, given), first = st.tries === 0;
      busy = true;
      st.draft = null;
      st.tries++;
      run.welcome = false;
      RR.speech.stop();
      RR.hush();
      hideTip();
      control.lock(true);
      if (first) flight.firstLaunch(st, hit);
      if (!hit) list().push(picks ? value : D.pack(c, value));
      const twice = !hit && missed() > 1;
      // the result counts from here, so a page closed in mid-air loses nothing. The second miss ends the question too
      if (hit || twice) { st.firstTry = RR.cleanRun(st); flight.found(st); }
      flight.keep();
      paintLever();
      RR.event('launched', { puzzleId: q.id, attempt: st.tries, correct: hit, independent: hit && first && !st.hint, way, tip: hit ? null : D.tip(q, given) });
      seeScene();
      if (!hit) {
        scene.face('miss');
        if (boss) RR.sound.play(flight.bossName === 'captain' ? 'giggleCaptain' : 'giggle');
        if (!twice) {
          const own = D.flight(q, given);
          if (own) await scene.fly(own); else await scene.nope();
          if (stage.isConnected) miss(value, given);
          return;
        }
        if (way === 'P') scene.mark(answer);
      }
      await scene.fly(D.flight(q));
      if (stage.isConnected) finish(hit);
    }
    function finish(hit) {
      if (boss) {
        lamps.replaceChildren(RR.boss.lamps(run.freed));
        scene.locks(run.freed);
        scene.face('hit');
        RR.sound.play('pop');
      }
      if (inScene) control.right();
      paintCombo();
      if (st.firstTry) combo.classList.add('bump');
      paintReport();
      busy = false;
      paintButtons();
      readyAt = performance.now() + 350;
      next.focus({ preventScroll: true }); // its description is the report
      scene.layout();
      if (!hit) tell(`${t(doneKey(true))} ${t(way === 'B' || way === 'E' ? 'dockRightIs' : 'castleRight', { answer: right() })} ${RR.pick(q.explanation)}`);
      showReport();
    }
    function miss(value, given) {
      scene.face();
      control.lock(false);
      control.tried(picks ? value : given);
      control.tries(1);
      paintReport();
      busy = false;
      paintButtons();
      if (document.activeElement === document.body) lever.focus({ preventScroll: true });
      tell(`${missWords()} ${tipText()}`);
      showReport();
    }

    /* ---------- help ---------- */
    // the owner's worked example of Lesson 3 is one of his questions too: there the tip comes once more, not the answer
    const sameAsExample = ['ko', 'en'].some(lang => flight.lesson.example.problem[lang].trim() === q.question[lang].trim());
    function hint() {
      if (busy || st.phase !== 'pick') return undefined;
      const seen = st.hint || missed();
      run.welcome = false;
      st.hint = seen ? 2 : 1;
      flight.keep();
      RR.event('hint_opened', { puzzleId: q.id, level: st.hint });
      if (seen && !sameAsExample) return flight.exampleDialog();
      paintReport();
      tell(tipText());
      fitFoot();
      return showReport();
    }
    function coach(asked) {
      if (busy || st.phase !== 'pick') return;
      task.classList.remove('glow');
      void task.offsetWidth;
      task.classList.add('glow');
      if (asked) tell(task.textContent);
    }
    function readAloud() {
      if (RR.speech.active) return RR.speech.stop();
      const lang = flight.readingLanguage(), bits = flight.wordsOf(question.querySelector('.lq-text'), lang), page = lang === RR.pageLang();
      if (page && !task.hidden) bits.push(task.textContent);
      if (words) bits.push(inWords(lang));
      if ((way === 'B' || way === 'E') && st.phase === 'pick') bits.push(...control.texts(lang));
      if (page) {
        if (st.phase === 'pick' && control.text) bits.push(control.text());
        report.querySelectorAll('.lr-lead, .lr-tip p, .rep-line > b, .cs-right, .boss-line').forEach(e => bits.push(e.textContent));
      }
      return flight.say(bits.concat(flight.wordsOf(report, lang)).map(text => spoken(text, lang)), lang);
    }

    lever.addEventListener('click', fire);
    next.addEventListener('click', () => { if (performance.now() >= readyAt) flight.nextQuestion(); });
    // a held key must not skip the explanation
    next.addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); });
    hintBtn.addEventListener('click', hint);
    foot.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); if (!e.repeat) fire(); } });
    paintButtons();
    const relayout = () => { game.layoutMode(); game.setBars(head, foot); fitFoot(); scene.layout(); };
    game.setPlay({
      launch: fire, askHint: hint, handle: { getSetting: () => ({ answer: control.value }), number: picks ? n => control.number(n) : null, digit: picks || way === 'P' ? null : d => { control.press(d); if (control.toNumber) control.toNumber(); }, erase: picks || way === 'P' ? null : () => control.erase(), enter: true },
      read: () => { if (bar.canRead()) readAloud(); }, relayout,
      get flying() { return busy; }, get done() { return st.phase === 'done' && !busy; }, get attempt() { return st.tries; },
      test: () => ({ id: q.id, type: 'dock', way, level: q.level, isBoss: boss, phase: st.phase, question: q, order: st.order.slice(), length: scene.length, showing: scene.showing, answer: picks ? st.order.indexOf(q.answer) : answer, points: way === 'P' ? scene.where : null })
    });
    game.setBars(head, foot);
    RR.event('puzzle_started', { puzzleId: q.id, goal: q.skill.en, step: q.level, isCheck: false });
    return {
      focus: h1, docTitle: bar.docTitle,
      // a language change in mid-air waits until the ship has landed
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
