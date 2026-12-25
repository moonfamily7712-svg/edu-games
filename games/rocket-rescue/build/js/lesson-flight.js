/* One flight of a lesson: ten questions, tips, reveals, Hugsby at the end, and the summary. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, root = document.documentElement;
  const BOSS_FROM = RR.FLIGHT_LEVELS.length - 3;
  const saved = () => RR.store.data;

  RR.startLesson = (planet, lessonId, plan) => {
    const game = RR.game, unitId = planet.unit;
    const lesson = RR.lessonOf(unitId, lessonId), questions = RR.questionsOf(unitId, lessonId);
    const record = () => (saved().lessons[lessonId] = saved().lessons[lessonId] || RR.newLessonRecord());
    let flight = RR.newFlight(record(), { plan });
    const run = {
      T: { type: 'moon-pick' }, items: [], i: 0, combo: 0, stars: 0, rescued: [], freed: 0, bossSeen: false, missed: new Map(),
      restart: () => RR.startLesson(planet, lessonId), leaveTo: () => RR.lessonPlanet.open(planet),
      forget: () => { flight = RR.newFlight(record()); }
    };
    game.setRun(run);

    function item(i) {
      if (!run.items[i]) {
        const level = RR.FLIGHT_LEVELS[i], { q } = RR.nextQuestion(questions, level, record(), flight);
        run.items[i] = { q, order: RR.choiceOrder(q), visited: [], hint: 0, phase: 'pick', tries: 0, firstTry: false };
      }
      return run.items[i];
    }
    function showQuestion() {
      if (run.i >= BOSS_FROM && !run.bossSeen) {
        run.bossSeen = true;
        return moment('intro', showQuestion);
      }
      return game.show('play', host => buildQuestion(host, item(run.i)));
    }
    function moment(kind, then) {
      game.show('moment', host => {
        const m = RR.boss.moment(host, kind, then);
        return { focus: m.title, destroy: m.destroy, relabel: () => moment(kind, then) };
      });
    }

    /* ---------- one question ---------- */
    function buildQuestion(host, st) {
      const { q } = st, boss = run.i >= BOSS_FROM;
      if (!st.alien) st.alien = boss ? run.freed + 1 : run.rescued.length % 4 + 1;
      const alien = st.alien;
      let flying = false, readyAt = 0;
      const progress = t('lessonProgress', { number: run.i + 1, total: 10 });
      const lessonName = t('lessonNumber', { number: lesson.number });

      /* header */
      const h1 = h('h1.p-title', null, h('span.p-planet', null, `${lessonName} \u00b7 `), h('span.sr', null, progress), h('span.p-prog', { 'aria-hidden': 'true' }, `${run.i + 1}/10`));
      const combo = h('div.combo', { role: 'img' }), lamps = h('div.lamp-box');
      if (boss) lamps.append(RR.boss.lamps(run.freed));
      const dots = h('div.dots', { 'aria-hidden': 'true' }, RR.FLIGHT_LEVELS.map((_, i) => h('i' + (i < run.i ? '.done' : i === run.i ? '.now' : '') + (i >= BOSS_FROM ? '.boss' : ''))));
      const readBtn = RR.iconButton('read', t('readAloud'), readAloud, 'read-btn');
      const head = h('header.bar', null, RR.iconButton('back', t('goUnit'), run.leaveTo), h('div.bar-mid', null, h1, boss ? lamps : dots, combo),
        RR.iconButton('help', t('showMe'), () => coach(true)), readBtn, RR.iconButton('pause', t('pause'), () => game.settingsDialog(true)));

      /* question, moons, report, buttons */
      const question = h('div.lq', { id: 'question' }, h('div.lq-text', null, RR.inLanguages(q.question, 'lines')));
      if (q.image) question.append(h('img.lq-pic', { src: RR.pictureURI(unitId, RR.pick(q.image)), alt: RR.pick(q.alt) }));
      const report = h('div.report.lr', { id: 'report' }), stage = h('div.stage.mp-stage');
      const tip = h('p.lever-tip', { id: 'levertip', hidden: true }), leverArt = RR.art('lever'), leverText = h('span', null, t('launch'));
      const lever = h('button.lever', { type: 'button', 'aria-disabled': 'true', 'aria-describedby': 'levertip' }, leverArt, leverText);
      const next = h('button.btn.next', { type: 'button', hidden: true, 'aria-describedby': 'report' }, h('span', null, t('next')), RR.icon('next'));
      const hintBtn = h('button.hint-btn', { type: 'button', 'aria-label': t('hint') }, RR.icon('hint'), h('span', null, t('hint')));
      const foot = h('div.foot', null, tip, hintBtn, lever, next);
      const grid = h('div.play-grid.t-moon-pick' + (boss ? '.boss' : ''), null, question, report, stage, foot);
      host.append(h('section.screen.play', null, head, grid));
      game.layoutMode();
      const hugsby = boss ? RR.boss.strip(run.freed) : null;

      const field = RR.types['moon-pick'].render(stage, q, {
        order: st.order, visited: st.visited, alien, combo: run.combo, hugsby: hugsby && hugsby.el,
        firstTry: () => st.firstTry, space, onAim: () => { tip.hidden = true; tip.textContent = ''; paintLever(); }
      });
      // height the moons may use without pushing the lever off the screen
      function space() {
        if (root.dataset.layout !== 'narrow') return Math.max(200, stage.clientHeight);
        const css = getComputedStyle(grid), gaps = parseFloat(css.rowGap) * 3 + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom);
        const used = [head, question, foot].concat(report.childNodes.length ? report : []).reduce((sum, el) => sum + el.offsetHeight, gaps);
        return Math.max(250, g.innerHeight - used);
      }

      const canLaunch = () => !flying && st.phase !== 'done' && field.aimed >= 0;
      function paintLever() {
        const ok = canLaunch();
        lever.setAttribute('aria-disabled', String(!ok));
        lever.classList.toggle('glow', ok && (st.phase === 'collect' || run.i === 0 && !st.tries));
        leverArt.classList.toggle('is-pulled', flying);
        lever.classList.toggle('fired', flying);
        leverText.textContent = t(st.phase === 'collect' ? 'goGet' : 'launch');
      }
      function paintCombo() {
        const n = run.combo;
        combo.setAttribute('aria-label', t('combo', { count: n }));
        combo.replaceChildren(...[1, 2, 3].map(i => RR.art(i <= n ? 'star-link' : 'star-link-empty')), n > 3 ? h('b', null, '\u00d7' + n) : '');
      }

      /* ---------- report ---------- */
      const tipBox = () => h('div.lr-tip', null, RR.icon('hint'), h('p', null, h('b.sr', null, t('tipTitle') + ': '), t(q.nudge)));
      const why = () => {
        const drawn = RR.reveals.after(q);
        return [h('div.lr-why', null, h('b.sr', null, t('whyTitle')), h('p', null, RR.inLanguages(q.explanation, 'lines'))), drawn];
      };
      // small screens have no room for a chart next to the moons, so there the moons themselves line up
      const chartInMoons = () => !!q.reveal && q.reveal.type === 'altitude' && (root.dataset.layout === 'narrow' || root.dataset.short === 'yes');
      function paintReport() {
        const parts = [];
        let kind = 'idle';
        if (st.phase === 'done') {
          kind = 'hit';
          const say = st.firstTry ? h('span.combo-say', null, RR.art('star-link'), t('combo' + Math.max(1, Math.min(3, run.combo)))) : null;
          parts.push(h('div.rep-line', null, h('span.tick', null, RR.icon('check')), h('b', null, t(st.tries > 2 ? 'hitCollected' : 'hitFound')), say), ...why());
          if (boss) parts.push(h('p.boss-line', null, t('bossHit' + run.freed)));
        } else if (st.phase === 'collect') {
          kind = 'late';
          parts.push(h('p.lr-lead', null, t('missSecond')), ...why());
        } else {
          if (st.visited.length) {
            kind = 'miss';
            parts.push(h('p.lr-lead', null, RR.icon('close'), t('missFirst')));
          }
          if (st.visited.length || st.hint) parts.push(tipBox(), chartInMoons() ? null : RR.reveals.before(q, st.order));
          else if (st.coach) parts.push(h('p.lr-lead', null, t('aimCoach')));
        }
        report.className = 'report lr ' + kind;
        report.replaceChildren(...parts.filter(Boolean));
        grid.dataset.phase = st.phase;
        grid.classList.toggle('has-order', st.phase !== 'pick' && !!q.reveal && q.reveal.type === 'altitude');
        report.hidden = !report.childNodes.length;
      }
      const scrollTo = top => g.scrollTo({ top: Math.max(0, top), behavior: RR.reduced() ? 'auto' : 'smooth' });
      const showTop = () => scrollTo(0);
      // Bring the explanation above the button, but never push the moons with the answer off the top
      function showResult(el = report) {
        const y = g.scrollY, barBottom = head.offsetHeight + 6, below = root.dataset.layout === 'narrow' ? foot.offsetHeight : 0;
        const wanted = el.getBoundingClientRect().bottom + y - (g.innerHeight - below) + 6;
        scrollTo(Math.min(wanted, (root.dataset.layout === 'narrow' ? stage : report).getBoundingClientRect().top + y - barBottom));
      }
      function paintButtons() {
        const done = st.phase === 'done';
        lever.hidden = done;
        next.hidden = !done;
        hintBtn.hidden = st.phase !== 'pick';
        paintLever();
      }

      /* ---------- launching ---------- */
      async function launch() {
        if (flying || st.phase === 'done') return;
        RR.sound.unlock();
        if (!canLaunch()) {
          tip.textContent = t('aimFirst');
          tip.hidden = false;
          RR.announce(t('aimFirst'));
          return;
        }
        const i = field.aimed, choice = field.choiceAt(i), right = choice === q.answer, first = st.tries === 0;
        st.tries++;
        flying = true;
        paintLever();
        RR.speech.stop();
        RR.hush();
        RR.sound.play('lever');
        if (stage.getBoundingClientRect().bottom > g.innerHeight - foot.offsetHeight) showResult(stage); // see the whole flight
        if (first) firstLaunch(right);
        RR.event('launched', { puzzleId: q.id, attempt: st.tries, correct: right, independent: right && first && !st.hint });
        await field.fly(right);
        if (right) await hit();
        else await miss(i);
      }
      function firstLaunch(right) {
        st.firstTry = right;
        if (!right) run.missed.set(q.skill.en, q.skill);
        RR.recordFirstLaunch(record(), flight, q, right && !st.hint);
        RR.store.save();
      }
      async function hit() {
        const collecting = st.phase === 'collect';
        st.phase = 'done';
        saved().rescues++;
        run.rescued.push(alien);
        if (st.firstTry) {
          run.combo++;
          run.stars++;
        }
        if (boss) {
          run.freed++;
          lamps.replaceChildren(RR.boss.lamps(run.freed));
          hugsby.react('hit', run.freed);
          RR.sound.play('pop');
        }
        RR.store.save();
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
      async function miss(i) {
        st.visited.push(i);
        if (boss) {
          hugsby.react('miss');
          RR.sound.play('giggle');
        }
        if (st.visited.length < 2) {
          paintReport();
          if (chartInMoons()) await field.lineUp(true);
          else field.layout();
          flying = false;
          paintButtons();
          RR.announce(`${t('missFirst')} ${t(q.nudge)}`);
          showTop();
          return;
        }
        st.phase = 'collect';
        paintReport();
        field.lock(true);
        await field.settle(true);
        field.lock(false);
        field.aimAtRight();
        flying = false;
        paintButtons();
        RR.announce(`${t('missSecond')} ${RR.pick(q.explanation)}`);
        showTop();
      }

      /* ---------- help ---------- */
      function hint() {
        if (flying || st.phase !== 'pick') return;
        const seen = st.hint || st.visited.length;
        st.hint = seen ? 2 : 1;
        RR.event('hint_opened', { puzzleId: q.id, level: st.hint });
        if (!seen) {
          paintReport();
          if (chartInMoons()) field.lineUp(true);
          else field.layout();
          RR.announce(t(q.nudge));
          return showTop();
        }
        return exampleDialog();
      }
      function exampleDialog() {
        const { problem, solution } = lesson.example;
        const say = `${RR.pick(problem)} ${RR.pick(solution)}`;
        const read = RR.speech.available() ? RR.iconButton('read', t('readAloud'), () => RR.speech.say(say)) : null;
        let d;
        const back = h('button.btn.next', { type: 'button', on: { click: () => d.close() } }, h('span', null, t('hintClose')), RR.icon('check'));
        d = game.dialog(t('hintExampleTitle'), h('div.dlg-body.lesson-example', null,
          h('p.le-problem', null, RR.inLanguages(problem, 'lines')), h('p.le-solution', null, RR.inLanguages(solution, 'lines')), h('div.btn-row', null, read, back)), null, 'ex-dlg');
        back.focus();
      }
      function coach(asked) {
        if (flying || st.phase !== 'pick') return;
        st.coach = true;
        paintReport();
        field.glow(true);
        field.layout();
        if (asked) RR.announce(t('aimCoach'));
      }
      function readAloud() {
        if (RR.speech.active) return RR.speech.stop();
        const lang = RR.pageLang(), words = el => [...el.querySelectorAll('.tx')].filter(e => e.lang === lang || !e.parentNode.querySelector(`.tx[lang=${lang}]`)).map(e => e.innerText.replace(/\n/g, '. '));
        const bits = words(question);
        if (st.phase === 'pick') st.order.forEach((c, i) => bits.push(`${i + 1}. ${RR.pick({ ko: q.choices.ko[c], en: q.choices.en[c] })}`));
        report.querySelectorAll('.lr-lead, .lr-tip p, .rep-line > b, .boss-line').forEach(e => bits.push(e.textContent));
        bits.push(...words(report));
        return RR.speech.say(bits.join('. ').replace(/([.!?])\. /g, '$1 '));
      }
      const paintRead = () => {
        const label = t(RR.speech.active ? 'stopReading' : 'readAloud');
        readBtn.hidden = !RR.speech.available();
        readBtn.classList.toggle('on', RR.speech.active);
        readBtn.setAttribute('aria-label', label);
        readBtn.title = label;
      };

      /* ---------- moving on ---------- */
      function nextQuestion() {
        if (performance.now() < readyAt) return;
        run.i++;
        if (run.i < RR.FLIGHT_LEVELS.length) showQuestion();
        else finish();
      }

      lever.addEventListener('click', launch);
      next.addEventListener('click', nextQuestion);
      hintBtn.addEventListener('click', hint);
      RR.speech.onchange = paintRead;
      paintRead();
      paintCombo();
      if (run.i === 0 && !saved().seen['lesson-planet']) {
        saved().seen['lesson-planet'] = 1;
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
        launch, askHint: hint, handle: field, read: () => { if (!readBtn.hidden) readAloud(); },
        relayout() { game.layoutMode(); game.setBars(head, foot); if (!flying) field.layout(); },
        get flying() { return flying; }, get done() { return st.phase === 'done'; }, get attempt() { return st.tries; },
        test: () => ({ id: q.id, type: 'moon-pick', level: q.level, isBoss: boss, phase: st.phase, question: q, order: st.order.slice(), answer: { moon: st.order.indexOf(q.answer) } })
      });
      game.setBars(head, foot);
      RR.event('puzzle_started', { puzzleId: q.id, goal: q.skill.en, step: q.level, isCheck: false });
      return {
        focus: h1, docTitle: `${lessonName}. ${progress}`,
        // a language change mid-flight waits until the rocket is home
        relabel: () => {
          if (!flying) return showQuestion();
          const wait = setInterval(() => { if (!flying) { clearInterval(wait); if (stage.isConnected) showQuestion(); } }, 100);
          return undefined;
        },
        destroy() { field.destroy(); RR.speech.onchange = null; root.style.scrollPaddingTop = root.style.scrollPaddingBottom = ''; }
      };
    }

    /* ---------- the end ---------- */
    function finish() {
      const r = record();
      r.flights++;
      r.best = Math.max(r.best, run.stars);
      saved().hugsby |= 1 << game.planetIndex(planet.id);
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
        const rows = RR.skillTable(questions, r).filter(row => row.seen);
        const el = h('section.screen.summary.lesson-summary', null,
          h('div.party', { 'aria-hidden': 'true' }, run.rescued.map((a, i) => h('span' + (i % 3 === 1 ? '.flip' : ''), { style: `--dl:${-i * .13}s` }, RR.art('alien-' + a, 'is-happy')))),
          h('div.sum-card', null, h1,
            h('p.sum-lesson', null, `${t('lessonNumber', { number: lesson.number })} \u00b7 ${RR.pick(lesson.title)}`),
            h('div.stars', null,
              h('div.star-row', { 'aria-hidden': 'true' }, run.items.map((_, i) => RR.art(i < run.stars ? 'star-link' : 'star-link-empty'))),
              h('p', null, `${t('summaryStars', { count: run.stars })} \u00b7 ${t('summaryRescued', { count: run.rescued.length })}`)),
            practise.length ? h('div.practise', null, h('h2', null, t('practiseNext')), h('ul', { role: 'list' }, practise.map(s => h('li', null, RR.pick(s))))) : h('p.practise.none', null, t('practiseNone')),
            h('div.btn-row', null,
              button('launch', 'newFlight', () => RR.startLesson(planet, lessonId), '.next'),
              button('restart', 'moreLike', () => RR.startLesson(planet, lessonId, samePlan())),
              button('back', 'goUnit', run.leaveTo), button('base', 'goBase', game.goBase)),
            h('details.adult', null, h('summary', null, t('adultTitle')),
              h('p', null, t('adultSkillTitle')),
              h('ul.adult-skills', null, rows.map(row => h('li', null, t('adultSkill', { skill: RR.pick(row.skill), right: row.right, seen: row.seen })))),
              h('p', null, t('adultSkillNote')))));
        host.append(el);
        const fx = RR.makeFx(el, clock);
        fx.confetti(24);
        return { focus: h1, relabel: summary, destroy: () => clock.destroy() };
      });
    }

    showQuestion();
  };
})(window);
