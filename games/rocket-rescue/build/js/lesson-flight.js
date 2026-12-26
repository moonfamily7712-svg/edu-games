/* One flight of a lesson: ten questions, tips, reveals, the boss at the end, and the summary.
   Questions with four moons, four Munchers, four drawings or a space door are played here; questions for the sling are played in sling-flight.js
   with the same `shared` parts. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, root = document.documentElement;
  const BOSS_FROM = RR.FLIGHT_LEVELS.length - 3;
  const saved = () => RR.store.data;
  // What is said when the four choices are not moons: see puzzles/angle-pick.js
  const MOONS = { type: 'moon-pick', coach: 'aimCoach', first: 'aimFirst', miss: 'missFirst', twice: 'missSecond', hit: 'hitFound', late: 'hitCollected', go: 'launch', goLate: 'goGet' };
  const MUNCHERS = { type: 'angle-pick', coach: 'munchCoach', first: 'munchFirst', miss: 'munchMiss', twice: 'munchTwice', hit: 'munchHit', late: 'munchHitLate', go: 'feed', goLate: 'feed' };
  const DRAWINGS = { type: 'angle-pick', coach: 'drawCoach', first: 'drawFirst', miss: 'drawMiss', twice: 'drawTwice', hit: 'drawHit', late: 'drawHitLate', go: 'check', goLate: 'check' };
  const DOORS = { type: 'door-pick', coach: 'doorCoach', first: 'doorFirst', miss: 'doorMiss', twice: 'doorTwice', hit: 'doorHit', late: 'doorHitLate', go: 'doorOpen', goLate: 'doorLate' };
  // "about how many degrees": a miss is kind, and never says that another estimate is impossible
  const ABOUT = [[MOONS, { ...MOONS, miss: 'aboutFirst', twice: 'aboutSecond' }], [DRAWINGS, { ...DRAWINGS, miss: 'aboutDraw', twice: 'aboutDrawTwice' }]];
  const gently = (q, says) => (/^약 |쯤인가요/.test(q.question.ko) ? (ABOUT.find(([plain]) => plain === says) || [0, says])[1] : says);
  const wordsFor = q => (q.door ? DOORS : gently(q, choicesOf(q)));
  const choicesOf = q => (!q.angles || q.angles.goal === 'order' ? MOONS : RR.angles.kind(q.angles) === 'muncher' ? MUNCHERS : DRAWINGS);

  // the flight she did not finish in this lesson, or null
  RR.unfinished = (unitId, lessonId) => {
    const record = saved().lessons[lessonId];
    return record && record.now ? RR.unpackFlight(RR.questionsOf(unitId, lessonId), record.now) : null;
  };
  // From the lesson screen: goes on with an unfinished flight. RR.startLesson always starts a new one.
  RR.openLesson = (planet, lessonId) => RR.startLesson(planet, lessonId, { resume: RR.unfinished(planet.unit, lessonId) });

  RR.startLesson = (planet, lessonId, { plan, resume } = {}) => {
    const game = RR.game, unitId = planet.unit;
    const lesson = RR.lessonOf(unitId, lessonId), bossName = lesson.boss || planet.boss, questions = RR.questionsOf(unitId, lessonId), atDock = questions.some(q => q.dock);
    const record = () => (saved().lessons[lessonId] = saved().lessons[lessonId] || RR.newLessonRecord());
    let flight = resume ? resume.flight : RR.newFlight(record(), { plan: plan || RR.firstPlan(lesson, questions, record()) });
    const run = {
      T: { type: 'moon-pick' }, items: [], i: 0, combo: 0, stars: 0, rescued: [], freed: 0, bossSeen: false, missed: new Map(),
      restart: () => RR.startLesson(planet, lessonId), leaveTo: () => RR.lessonPlanet.open(planet),
      forget: () => { flight = RR.newFlight(record()); run.forgotten = true; } // after "Reset progress" this flight is not kept either
    };
    if (resume) {
      const done = resume.items.filter(st => st.phase === 'done');
      run.i = resume.i;
      run.items = resume.items;
      run.rescued = resume.who || done.map((st, k) => RR.evolve.familyOf(saved().rescues - done.length + k));
      run.freed = Math.max(0, done.length - BOSS_FROM);
      run.stars = run.combo = done.filter(st => st.firstTry).length;
      run.bossSeen = run.items.length > BOSS_FROM;
      run.items.filter(st => st.tries && !st.firstTry && RR.countsAsMiss(st)).forEach(st => run.missed.set(st.q.skill.en, st.q.skill));
      run.welcome = true;
    } else if (record().now) {
      delete record().now;
      RR.store.save();
    }
    game.setRun(run);

    // Written down after every step, so that closing the page loses nothing
    function keep() {
      const first = run.items[0], begun = run.i > 0 || (first && (first.tries || first.hint));
      if (begun && !run.forgotten) record().now = RR.packFlight(run.i, run.items, flight, run.rescued);
      RR.store.save();
    }

    function item(i) {
      if (!run.items[i]) {
        const level = RR.FLIGHT_LEVELS[i], { q } = RR.nextQuestion(questions, level, record(), flight, Math.random, lesson);
        run.items[i] = { q, order: RR.choiceOrder(q), visited: [], hint: 0, phase: 'pick', tries: 0, firstTry: false, misses: [] };
      }
      return run.items[i];
    }
    function showQuestion() {
      if (run.i >= BOSS_FROM && !run.bossSeen) {
        run.bossSeen = true;
        return moment('intro', showQuestion);
      }
      const st = item(run.i), sling = !!(st.q.scene || st.q.castle || st.q.dock); // the layout goes by moon-pick or sling-angle; Munchers and drawings are laid out like moons, the ice castle and the dock like the sling
      run.T = { type: sling ? 'sling-angle' : 'moon-pick' };
      return game.show('play', host => (st.q.castle ? RR.castleQuestion(host, st, shared) : st.q.dock ? RR.dockQuestion(host, st, shared) : sling ? RR.slingQuestion(host, st, shared) : buildQuestion(host, st)));
    }
    // The family of the alien at question i. The families come in turn over all her rescues, so the base holds exactly the aliens she saw.
    function alienOf(i) { return run.rescued[i] || RR.evolve.familyOf(saved().rescues - run.rescued.length + i); }
    const bossTrio = () => [0, 1, 2].map(k => alienOf(BOSS_FROM + k));
    function moment(kind, then) {
      game.show('moment', host => {
        const m = RR.boss.moment(host, kind, then, bossName, bossTrio(), atDock ? { intro: bossName === 'captain' ? 'dockGateIntro' : 'dockSnackIntro', end: bossName === 'captain' ? 'dockGateHit3' : 'bossHit3' } : undefined);
        return { focus: m.title, destroy: m.destroy, relabel: () => moment(kind, then) };
      });
    }

    /* ---------- parts of a question that the moons and the sling share ---------- */
    // The bar at the top: which question, stars in a row, lamps of the boss, help, read-aloud, pause
    function makeBar({ boss, read, coach }) {
      const progress = t('lessonProgress', { number: run.i + 1, total: 10 });
      const lessonName = t('lessonNumber', { number: lesson.number });
      const h1 = h('h1.p-title', null, h('span.p-planet', null, `${lessonName} \u00b7 `), h('span.sr', null, progress), h('span.p-prog', { 'aria-hidden': 'true' }, `${run.i + 1}/10`));
      const combo = h('div.combo', { role: 'img' }), lamps = h('div.lamp-box');
      if (boss) lamps.append(RR.boss.lamps(run.freed));
      const dots = h('div.dots', { 'aria-hidden': 'true' }, RR.FLIGHT_LEVELS.map((_, i) => h('i' + (i < run.i ? '.done' : i === run.i ? '.now' : '') + (i >= BOSS_FROM ? '.boss' : ''))));
      const readBtn = RR.iconButton('read', t('readAloud'), read, 'read-btn');
      const head = h('header.bar', null, RR.iconButton('back', t('goUnit'), run.leaveTo), h('div.bar-mid', null, h1, boss ? lamps : dots, combo),
        RR.iconButton('help', t('showMe'), () => coach(true)), readBtn, RR.iconButton('pause', t('pause'), () => game.settingsDialog(true)));
      const paintCombo = () => {
        const n = run.combo;
        combo.setAttribute('aria-label', t('combo', { count: n }));
        combo.replaceChildren(...[1, 2, 3].map(i => RR.art(i <= n ? 'star-link' : 'star-link-empty')), n > 3 ? h('b', null, '\u00d7' + n) : '');
      };
      const paintRead = () => {
        const label = t(RR.speech.active ? 'stopReading' : 'readAloud');
        readBtn.hidden = !readingLanguage();
        readBtn.classList.toggle('on', RR.speech.active);
        readBtn.setAttribute('aria-label', label);
        readBtn.title = label;
      };
      RR.speech.onchange = paintRead;
      paintRead();
      paintCombo();
      return { head, h1, combo, lamps, paintCombo, canRead: () => !readBtn.hidden, docTitle: `${lessonName}. ${progress}` };
    }
    // The page's language. In "Both" on a device with only an English voice, the English lines are read instead.
    function readingLanguage() {
      const page = RR.pageLang();
      return RR.speech.has(page) ? page : RR.lang === 'both' && RR.speech.has('en') ? 'en' : null;
    }
    function exampleDialog() {
      const { problem, solution } = lesson.example;
      const read = readingLanguage() ? RR.iconButton('read', t('readAloud'), () => RR.speech.say(readingLanguage() === 'ko' ? `${problem.ko} ${solution.ko}` : `${problem.en} ${solution.en}`, readingLanguage())) : null;
      let d;
      const back = h('button.btn.next', { type: 'button', on: { click: () => d.close() } }, h('span', null, t('hintClose')), RR.icon('check'));
      d = game.dialog(t('hintExampleTitle'), h('div.dlg-body.lesson-example', null,
        h('p.le-problem', null, RR.inLanguages(problem, 'lines')), h('p.le-solution', null, RR.inLanguages(solution, 'lines')), h('div.btn-row', null, read, back)), null, 'ex-dlg');
      back.focus();
    }
    // The words of an element in one language, for the reading voice
    const wordsOf = (el, lang) => [...el.querySelectorAll('.tx')].filter(e => e.lang === lang || !e.parentNode.querySelector(`.tx[lang=${lang}]`)).map(e => e.innerText.replace(/\n/g, '. '));
    const say = (bits, lang) => RR.speech.say(bits.join('. ').replace(/([.!?])\. /g, '$1 '), lang);
    // Only the first launch at a question counts for the record
    // helped: got there after something that does not count as a miss (castle-rules.js, counts). No star, but nothing to practise either
    function firstLaunch(st, right, helped = false) {
      st.firstTry = right && !helped;
      if (!right) run.missed.set(st.q.skill.en, st.q.skill);
      const alone = right && !helped && !st.hint;
      // at the dock a hint alone puts nothing on the list to practise (learning-unit4.md, section 3)
      RR.recordFirstLaunch(record(), flight, st.q, alone, right && !alone, st.q.dock ? !right : !alone && !(right && helped && !st.hint));
    }
    // no question with the throw dials was counted yet in this lesson, and none before this one in the flight: then she is told what throws and ice stand for
    const newToDials = q => { const all = questions.filter(z => z.castle && RR.castle.dials(z.castle)).map(z => z.id); return !all.some(id => id !== q.id && (id in record().q || run.items.some(st => st.q.id === id))); };
    const step = (st, n, right) => RR.recordStep(record(), st.q, n, right && !st.hint);
    function found(st) {
      st.phase = 'done';
      run.rescued.push(alienOf(run.i));
      saved().rescues++;
      if (st.firstTry) {
        run.combo++;
        run.stars++;
      }
      if (run.i >= BOSS_FROM) run.freed++;
    }
    function nextQuestion() {
      run.i++;
      if (run.i >= RR.FLIGHT_LEVELS.length) return finish();
      keep();
      return showQuestion();
    }
    const shared = { run, lesson, keep, alienOf, makeBar, firstLaunch, step, newToDials, found, nextQuestion, showQuestion, exampleDialog, readingLanguage, wordsOf, say, bossFrom: BOSS_FROM, bossName, bossTrio };

    /* ---------- one question with four moons ---------- */
    function buildQuestion(host, st) {
      const { q } = st, boss = run.i >= BOSS_FROM, says = wordsFor(q), door = says === DOORS, four = says.type !== 'moon-pick', CHOICE = door ? '.dp-word' : four ? '.ap-card' : '.mp', TRIED = four ? '.tried' : '.visited';
      keep(); // which question came up is part of what is kept
      const alien = alienOf(run.i);
      let flying = false, readyAt = 0, shown = st.phase; // shown: the phase on screen. st.phase is already ahead while the rocket flies
      const bar = makeBar({ boss, read: readAloud, coach }), { head, h1, combo, lamps, paintCombo } = bar;

      /* question, moons, report, buttons */
      const question = h('div.lq', { id: 'question' }, h('div.lq-text', null, RR.inLanguages(q.question, 'lines')));
      if (q.image && q.reveal && q.reveal.type === 'fans') { // two fans: under each other where there is no room for both (A11Y-D07)
        const [a, b] = RR.pick(q.alt).match(/[^.]+\./g);
        question.append(h('div.lq-fans', null, [[a, '0 0 260 160'], [b, '260 0 260 160']].map(([alt, view]) => h('img', { src: RR.pictureURI(unitId, RR.pick(q.image), view), alt: alt.trim() }))));
      } else if (q.image) question.append(h('img.lq-pic' + (door ? '.lq-clock' : ''), { src: RR.pictureURI(unitId, RR.pick(q.image)), alt: RR.pick(q.alt) }));
      const crystal = q.crystal ? RR.crystalArt.picture(q) : null;
      if (crystal) { question.classList.add('with-crystal'); question.append(crystal); }
      if (q.angles) question.append(four ? h('p.sr', null, t('clockIntro')) : RR.angleArt.board(q.angles.items));
      const report = h('div.report.lr', { id: 'report' }), stage = h('div.stage.mp-stage');
      const tip = h('p.lever-tip', { id: 'levertip', hidden: true }), leverArt = says === MUNCHERS ? RR.angleArt.fruit() : RR.art('lever'), leverText = h('span', null, t(says.go));
      const lever = h('button.lever', { type: 'button', 'aria-disabled': 'true', 'aria-describedby': 'levertip' }, leverArt, leverText);
      const next = h('button.btn.next', { type: 'button', hidden: true, 'aria-describedby': 'report' }, h('span', null, t('next')), RR.icon('next'));
      const hintBtn = h('button.hint-btn', { type: 'button', 'aria-label': t('hint') }, RR.icon('hint'), h('span', null, t('hint')));
      const below = h('button.moons-below', { type: 'button', hidden: true, on: { click: () => showChoices() } }, h('span', null, t('moonsLabel')), RR.icon('next'));
      const foot = h('div.foot', null, below, tip, hintBtn, lever, next);
      const grid = h('div.play-grid.t-moon-pick' + (four ? '.t-angle-pick' : '') + (door ? '.t-door' : '') + (boss ? '.boss' : ''), null, question, report, stage, foot);
      host.append(h('section.screen.play', null, head, grid));
      game.layoutMode();
      if (crystal) crystal.redraw();
      const hugsby = boss ? RR.boss.strip(run.freed, bossName, bossTrio()) : null;

      const field = RR.types[says.type].render(stage, q, {
        order: st.order, visited: st.visited, alien, combo: run.combo, hugsby: hugsby && hugsby.el,
        firstTry: () => st.firstTry, space, onAim: () => { tip.hidden = true; tip.textContent = ''; fitFoot(); paintLever(); }
      });
      // height the moons may use without pushing the lever off the screen
      function space() {
        if (root.dataset.layout !== 'narrow') return Math.max(200, four ? Math.min(stage.clientHeight, g.innerHeight - 86) : stage.clientHeight); // the cards stretch the stage, so it cannot be their measure (QA-23)
        const css = getComputedStyle(grid), gaps = parseFloat(css.rowGap) * 3 + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom);
        const used = [head, question, foot].concat(report.childNodes.length ? report : []).reduce((sum, el) => sum + el.offsetHeight, gaps);
        return Math.max(250, g.innerHeight - used);
      }

      // phones: point downwards while a picture keeps all four moons out of sight (QA-24)
      function paintBelow() {
        const moons = four || flying || shown === 'done' || root.dataset.layout !== 'narrow' || getComputedStyle(foot).position !== 'sticky' ? [] : [...stage.querySelectorAll('.mp-label')];
        below.hidden = !moons.length || moons.some(m => m.getBoundingClientRect().bottom <= foot.getBoundingClientRect().top);
      }
      g.addEventListener('scroll', paintBelow, { passive: true });
      question.addEventListener('load', paintBelow, true); // a picture has no height until it is there

      // side by side, the buttons stay at the bottom of the screen: keep their height free under the report
      function fitFoot() { grid.style.setProperty('--foot', foot.offsetHeight + 'px'); }

      const canLaunch = () => !flying && st.phase !== 'done' && field.aimed >= 0;
      function paintLever() {
        const ok = canLaunch();
        lever.setAttribute('aria-disabled', String(!ok));
        lever.classList.toggle('glow', ok && (shown === 'collect' || run.i === 0 && !st.tries));
        leverArt.classList.toggle('is-pulled', flying);
        lever.classList.toggle('fired', flying);
        leverText.textContent = t(shown === 'collect' ? says.goLate : says.go);
      }
      /* ---------- report ---------- */
      const tipBox = () => h('div.lr-tip', null, RR.icon('hint'), h('p', null, h('b.sr', null, t('tipTitle') + ': '), RR.signTied(t(q.nudge))));
      const why = () => {
        const drawn = RR.reveals.after(q), decision = RR.reveals.decisionText(q.reveal);
        return [decision && h('p.lr-decide', null, RR.inLanguages(decision, 'lines')), h('div.lr-why', null, h('b.sr', null, t('whyTitle')), h('p', null, RR.inLanguages(q.explanation, 'lines'))), drawn];
      };
      // where writing the numbers in digits is the skill itself, she gets only the tip first
      const digitsAllowed = () => !RR.needsConverting(q) || st.hint > 1;
      // small screens have no room for a chart next to the moons, so there the moons themselves line up
      const chartInMoons = () => digitsAllowed() && !!q.reveal && q.reveal.type === 'altitude' && (root.dataset.layout === 'narrow' || root.dataset.short === 'yes');
      function paintReport() {
        const parts = [];
        let kind = 'idle';
        if (run.welcome) {
          parts.push(h('div.lr-resume', null, h('p', null, t('resumeNote')),
            h('button.btn.small', { type: 'button', on: { click: () => { if (!flying) run.restart(); } } }, RR.icon('restart'), h('span', null, t('startOver')))));
        }
        if (st.phase === 'done') {
          kind = 'hit';
          const say = st.firstTry ? h('span.combo-say', null, RR.art('star-link'), t('combo' + Math.max(1, Math.min(3, run.combo)))) : null;
          parts.push(h('div.rep-line', null, h('span.tick', null, RR.icon('check')), h('b', null, t(st.tries > 2 ? says.late : says.hit)), say), ...why());
          if (boss) parts.push(h('p.boss-line', null, t(({ hungry: 'hungryHit', captain: 'captainHit' }[bossName] || 'bossHit') + run.freed)));
        } else if (st.phase === 'collect') {
          kind = 'late';
          parts.push(h('p.lr-lead', null, t(says.twice)), ...why());
        } else {
          if (st.visited.length) {
            kind = 'miss';
            parts.push(h('p.lr-lead', null, RR.icon('close'), t(says.miss)));
          }
          if (st.visited.length || st.hint) parts.push(tipBox(), chartInMoons() || !digitsAllowed() ? null : RR.reveals.before(q, st.order));
          else if (st.coach) parts.push(h('p.lr-lead', null, t(says.coach)));
        }
        report.className = 'report lr ' + kind;
        report.replaceChildren(...parts.filter(Boolean));
        grid.dataset.phase = st.phase;
        grid.classList.toggle('has-order', st.phase !== 'pick' && !!q.reveal && q.reveal.type === 'altitude');
        report.hidden = !report.childNodes.length;
      }
      const scrollTo = top => g.scrollTo({ top: Math.max(0, top), behavior: RR.reduced() ? 'auto' : 'smooth' });
      // Bring the explanation above the button, but never push the moons with the answer off the top
      function showResult(el = report) {
        const y = g.scrollY, barBottom = (getComputedStyle(head).position === 'sticky' ? head.offsetHeight : 0) + 6;
        const below = getComputedStyle(foot).position === 'sticky' ? foot.offsetHeight : 0;
        const wanted = el.getBoundingClientRect().bottom + y - (g.innerHeight - below) + 6;
        scrollTo(Math.min(wanted, (root.dataset.layout === 'narrow' ? stage : report).getBoundingClientRect().top + y - barBottom));
      }
      // After a miss or a hint: the tip and every moon that is left, above the buttons. Without room for both, the moons.
      function showChoices() {
        if (root.dataset.layout !== 'narrow') return showResult(); // the moons stay in view beside it
        const left = [...stage.querySelectorAll(st.phase === 'collect' ? CHOICE + '.right' : `${CHOICE}:not(${TRIED}), .mp-limit`)], y = g.scrollY;
        const free = g.innerHeight - (getComputedStyle(foot).position === 'sticky' ? foot.offsetHeight : 0) - 8;
        const lowest = Math.max(...left.map(m => m.getBoundingClientRect().bottom)) + y;
        return scrollTo(lowest > free ? lowest - free : 0);
      }
      function paintButtons() {
        shown = st.phase;
        const done = st.phase === 'done';
        lever.hidden = done;
        next.hidden = !done;
        hintBtn.hidden = st.phase !== 'pick';
        paintLever();
        fitFoot();
        paintBelow();
      }

      /* ---------- launching ---------- */
      async function launch() {
        if (flying || st.phase === 'done') return;
        RR.sound.unlock();
        if (!canLaunch()) {
          tip.textContent = t(says.first);
          tip.hidden = false;
          fitFoot();
          RR.announce(t(says.first));
          return;
        }
        const i = field.aimed, choice = field.choiceAt(i), right = choice === q.answer, first = st.tries === 0;
        st.tries++;
        flying = true;
        run.welcome = false;
        RR.speech.stop();
        RR.hush();
        RR.sound.play('lever');
        if (stage.getBoundingClientRect().bottom > g.innerHeight - foot.offsetHeight) showResult(stage); // see the whole flight
        const collecting = st.phase === 'collect';
        if (first) firstLaunch(st, right);
        // the result counts from here, so a page closed in mid-air loses nothing. The screen follows after the flight.
        if (right) found(st);
        else {
          st.visited.push(i);
          if (st.visited.length > 1) st.phase = 'collect';
        }
        keep();
        paintLever();
        RR.event('launched', { puzzleId: q.id, attempt: st.tries, correct: right, independent: right && first && !st.hint });
        await field.fly(right);
        if (right) await hit(collecting);
        else await miss();
      }
      async function hit(collecting) {
        if (boss) {
          lamps.replaceChildren(RR.boss.lamps(run.freed));
          hugsby.react('hit', run.freed);
          RR.sound.play('pop');
        }
        paintCombo();
        if (st.firstTry) combo.classList.add('bump');
        field.lock(true);
        paintReport();
        if (collecting) { field.land(); } else await field.settle(true);
        flying = false;
        paintButtons();
        readyAt = performance.now() + 350;
        next.focus({ preventScroll: true });
        showResult();
      }
      async function miss() {
        if (boss) {
          hugsby.react('miss');
          RR.sound.play(bossName === 'captain' ? 'giggleCaptain' : 'giggle');
        }
        if (st.visited.length < 2) {
          paintReport();
          if (chartInMoons()) await field.lineUp(true);
          else field.layout();
          flying = false;
          paintButtons();
          RR.announce(`${t(says.miss)} ${t(q.nudge)}`);
          showChoices();
          return;
        }
        paintReport();
        field.lock(true);
        await field.settle(true);
        field.lock(false);
        field.aimAtRight();
        flying = false;
        paintButtons();
        if (document.activeElement === document.body) lever.focus({ preventScroll: true }); // the moon she chose from is gone
        const decision = RR.reveals.decisionText(q.reveal);
        RR.announce([t(says.twice), decision && RR.pick(decision) + '.', RR.pick(q.explanation)].filter(Boolean).join(' '));
        showChoices();
      }

      /* ---------- help ---------- */
      function hint() {
        if (flying || st.phase !== 'pick') return;
        const tipSeen = st.hint || st.visited.length, digitsSeen = digitsAllowed();
        run.welcome = false;
        st.hint = tipSeen ? 2 : 1;
        keep();
        RR.event('hint_opened', { puzzleId: q.id, level: st.hint });
        if (tipSeen && digitsSeen) return exampleDialog();
        // first the tip, then the numbers in digits when they were not there yet, then the worked example
        paintReport();
        if (chartInMoons()) field.lineUp(true).then(showChoices);
        else field.layout();
        const inDigits = () => st.order.map(c => RR.pick(RR.numberPair(q.reveal.rows.find(row => row.c === c).v))).join(', ');
        RR.announce(tipSeen ? `${t('chartTitle')}: ${inDigits()}` : t(q.nudge));
        return showChoices();
      }
      function coach(asked) {
        if (flying || st.phase !== 'pick') return;
        st.coach = true;
        paintReport();
        field.glow(true);
        field.layout();
        if (asked) RR.announce(t(says.coach));
      }
      function readAloud() {
        if (RR.speech.active) return RR.speech.stop();
        const lang = readingLanguage(), bits = wordsOf(question, lang);
        if (four && lang === RR.pageLang()) bits.push(...field.texts());
        if (four && !door) { /* the pictures are described already */ } else if (st.phase === 'pick') {
          if (q.angles && lang === RR.pageLang()) bits.push(question.querySelector('.aa-board').getAttribute('aria-label'));
          if (crystal && lang === RR.pageLang()) bits.push(crystal.getAttribute('aria-label'));
          st.order.forEach((c, i) => bits.push(`${i + 1}. ${q.choices[lang][c]}`));
        }
        if (lang === RR.pageLang()) report.querySelectorAll('.lr-lead, .lr-tip p, .rep-line > b, .boss-line').forEach(e => bits.push(e.textContent));
        return say(bits.concat(wordsOf(report, lang)), lang);
      }
      lever.addEventListener('click', launch);
      next.addEventListener('click', () => { if (performance.now() >= readyAt) nextQuestion(); });
      hintBtn.addEventListener('click', hint);
      const newHere = four ? says.go : 'lesson-planet'; // the first Munchers, the first drawings and the first moons each get a line of help
      if ((four || run.i === 0) && !saved().seen[newHere]) {
        saved().seen[newHere] = 1;
        RR.store.save();
        st.coach = true;
        field.glow(true);
      }
      paintReport();
      paintButtons();
      if (st.phase !== 'pick') field.settle(false);
      else if ((st.visited.length || st.hint) && chartInMoons()) field.lineUp(false);
      if (st.phase === 'done') field.land();
      field.layout();
      if (st.phase === 'collect') field.aimAtRight();
      game.setPlay({
        launch, askHint: hint, handle: field, read: () => { if (bar.canRead()) readAloud(); },
        relayout() { game.layoutMode(); if (crystal) crystal.redraw(); game.setBars(head, foot); fitFoot(); if (!flying) field.layout(); paintBelow(); },
        get flying() { return flying; }, get done() { return st.phase === 'done' && !flying; }, get attempt() { return st.tries; },
        test: () => ({ id: q.id, type: says.type, level: q.level, isBoss: boss, phase: st.phase, question: q, order: st.order.slice(), answer: { moon: st.order.indexOf(q.answer) } })
      });
      game.setBars(head, foot);
      RR.event('puzzle_started', { puzzleId: q.id, goal: q.skill.en, step: q.level, isCheck: false });
      return {
        focus: h1, docTitle: bar.docTitle,
        // a language change mid-flight waits until the rocket is home
        relabel: () => {
          if (!flying) return showQuestion();
          const wait = setInterval(() => { if (!flying) { clearInterval(wait); if (stage.isConnected) showQuestion(); } }, 100);
          return undefined;
        },
        shown: paintBelow,
        destroy() { g.removeEventListener('scroll', paintBelow); field.destroy(); RR.speech.onchange = null; root.style.scrollPaddingTop = root.style.scrollPaddingBottom = ''; }
      };
    }

    /* ---------- the end ---------- */
    function finish() {
      const r = record();
      r.flights++;
      delete r.now;
      r.best = Math.max(r.best, run.stars);
      // who may move into the base: the captain after a flight that ended with him, otherwise Hugsby
      const homes = RR.game.planets(), bit = bossName === planet.boss ? game.planetIndex(planet.id) : homes.findIndex(p => p.status === 'lessons' && p.boss !== 'captain');
      saved().hugsby |= 1 << Math.max(0, bit);
      RR.event('planet_finished', { planetId: planet.id, lesson: lessonId, stars: run.stars });
      RR.store.save();
      moment('finale', summary);
    }
    function summary() {
      const button = (icon, key, fn, cls = '') => h('button.btn' + cls, { type: 'button', on: { click: fn } }, RR.icon(icon), h('span', null, t(key)));
      const samePlan = () => run.items.map(st => ({ level: st.q.level, skill: st.q.skill.en }));
      game.show('summary', host => {
        const clock = RR.makeClock(), r = record(), h1 = h('h1', null, t('summaryTitle'));
        const waiting = questions.map(q => q.skill).filter(s => s.en in r.review);
        const practise = [...new Map([...run.missed, ...waiting.map(s => [s.en, s])]).values()].slice(0, 4);
        const el = h('section.screen.summary.lesson-summary', null,
          h('div.party', { 'aria-hidden': 'true' }, run.rescued.map((a, i) => h('span' + (i % 3 === 1 ? '.flip' : ''), { style: `--dl:${-i * .13}s` }, RR.art('alien-' + a, 'is-happy')))),
          h('div.sum-card', null, h1,
            h('p.sum-lesson', null, `${t('lessonNumber', { number: lesson.number })} \u00b7 `, RR.marked(RR.pick(lesson.title))),
            h('div.stars', null,
              h('div.star-row', { 'aria-hidden': 'true' }, run.items.map((_, i) => RR.art(i < run.stars ? 'star-link' : 'star-link-empty'))),
              h('p', null, `${t('summaryStars', { count: run.stars })} \u00b7 ${t('summaryRescued', { count: run.rescued.length })}`)),
            practise.length ? h('div.practise', null, h('h2', null, t('practiseNext')), h('ul', { role: 'list' }, practise.map(s => h('li', null, RR.marked(RR.pick(s)))))) : h('p.practise.none', null, t('practiseNone')),
            RR.mergeOffer(),
            h('div.btn-row', null,
              button('launch', 'newFlight', () => RR.startLesson(planet, lessonId), '.next'),
              button('restart', 'moreLike', () => RR.startLesson(planet, lessonId, { plan: samePlan() })),
              button('back', 'goUnit', run.leaveTo), button('base', 'goBase', game.goBase)),
            RR.adultPanel([{ lesson, questions, record: r }])));
        host.append(el);
        const fx = RR.makeFx(el, clock);
        fx.confetti(24);
        return { focus: h1, relabel: summary, destroy: () => clock.destroy() };
      });
    }

    showQuestion();
  };
})(window);
