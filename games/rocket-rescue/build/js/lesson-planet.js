/* The unit screen of a lesson planet: one small moon for each lesson along a flight path. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t;
  const FACES = 4;

  /* ---------- the record, for the adult ---------- */
  // One entry for each skill she has met: in all flights, and in the latest one
  function skillList(questions, record) {
    // at the ice castle and the dock a picked answer shows less than one she makes herself, so the two are never added together
    const picked = q => (q.castle ? RR.castle.picked(q.castle) : !!q.dock && !RR.dock.proof(q.dock)), name = q => q.skill.en, mixed = s => questions.some(q => name(q) === s && picked(q)) && questions.some(q => name(q) === s && !picked(q));
    const rows = [false, true].flatMap(pick => RR.skillTable(questions.filter(q => picked(q) === pick), record).map(row => ({ ...row, pick, mixed: mixed(row.skill.en) }))).filter(row => row.seen);
    if (!rows.length) return h('p', null, t('adultNone'));
    return h('ul.adult-skills', null, rows.map(row => h('li', null,
      h('b', null, RR.marked(RR.pick(row.skill))),
      h('span', null, t('adultTotal', { alone: row.right, hinted: row.hinted, missed: row.missed })),
      row.unknown ? h('span', null, t('adultEarlier', { count: row.unknown })) : null,
      row.steps ? h('span', null, t('castleStepRecord', { q: row.steps[1], r: row.steps[2], n: row.steps[0] })) : null,
      row.pick ? h('span', null, t('castlePicked')) : row.mixed ? h('span', null, t('castleWritten')) : null,
      row.last && !row.mixed ? h('span', null, t('adultLatest', { alone: row.last[0], hinted: row.last[1], missed: row.last[2] })) : null)));
  }
  const question = lesson => (lesson.ask ? h('p.adult-ask', null, RR.marked(t('adultAsk', { question: RR.pick(lesson.ask) }))) : null);
  const onPaper = lesson => (lesson.paper ? h('p.adult-paper', null, RR.marked(RR.pick(lesson.paper))) : null);
  // lessons: [{ lesson, questions, record }]
  RR.adultPanel = lessons => h('details.adult', null, h('summary', null, t('adultTitle')),
    h('p', null, t('adultSkillTitle')),
    lessons.length ? lessons.flatMap(({ lesson, questions, record }) => [
      lessons.length > 1 ? h('h2', null, `${t('lessonNumber', { number: lesson.number })} \u00b7 `, RR.marked(RR.pick(lesson.title))) : null,
      skillList(questions, record), question(lesson), onPaper(lesson)]) : h('p', null, t('adultNone')),
    h('p', null, t('adultSkillNote')), RR.game.untested ? h('p', null, t('adultUntested')) : null);

  function open(planet) {
    const unit = RR.units[planet.unit], game = RR.game;
    game.setRun(null);
    if (!unit || !unit.file) return problem(planet, unit);
    game.show('unit', host => {
      const p = game.planet(planet.id), records = RR.store.data.lessons;
      const h1 = h('h1', null, p.name);
      const path = document.createElementNS(RR.NS, 'svg');
      path.setAttribute('class', 'unit-path');
      path.setAttribute('aria-hidden', 'true');
      const stops = unit.file.lessons.map((lesson, i) => {
        if (lesson.coming) { // listed, not playable yet
          return h('li', { style: `--i:${i}` }, h('div.stop.soon', null,
            h('span.stop-moon', { 'aria-hidden': 'true' }, RR.art('lunar-' + (i % FACES + 1), 'is-empty'), h('b', null, String(lesson.number))),
            h('span.stop-text', null, h('span.sr', null, t('lessonNumber', { number: lesson.number }) + '. '), h('b', null, RR.marked(RR.pick(lesson.title))), h('span.stop-best', null, t('comingSoon')))));
        }
        const now = lesson.number === p.currentLesson, record = records[lesson.id], best = record ? record.best : -1;
        const title = RR.pick(lesson.title);
        const flight = RR.unfinished(p.unit, lesson.id), resume = flight ? t('lessonResume', { number: flight.i + 1 }) : '';
        const result = [best >= 0 ? t('lessonBest', { count: best }) : flight ? '' : t('lessonNew'), resume].filter(Boolean).join('. ');
        const name = t('lessonOpen', { number: lesson.number, title, best: result });
        const button = h('button.stop' + (now ? '.now' : '') + (best >= 0 ? '.flown' : ''), {
          type: 'button', on: { click: () => RR.openLesson(p, lesson.id) }
        },
          h('span.sr', null, RR.marked((now ? t('lessonNow') + '. ' : '') + name)),
          h('span.stop-moon', { 'aria-hidden': 'true' }, RR.art('lunar-' + (i % FACES + 1), best >= 0 ? 'is-found' : ''), h('b', null, String(lesson.number))),
          h('span.stop-text', { 'aria-hidden': 'true' },
            now ? h('span.stop-now', null, RR.icon('play'), t('lessonNow')) : null,
            h('b', null, RR.marked(title)),
            flight && best < 0 ? null : h('span.stop-best', null, best >= 0 ? RR.art('star-link') : null, best >= 0 ? `${best}/10` : t('lessonNew')),
            flight ? h('span.stop-best', null, RR.icon('play'), resume) : null));
        return h('li', { style: `--i:${i}` }, button);
      });
      const list = h('ol.stops' + (stops.length > 7 ? '.many' : ''), { style: `--n:${stops.length}` }, stops);
      const flown = unit.file.lessons.filter(l => records[l.id] && Object.keys(records[l.id].q).length)
        .sort((a, b) => (b.number === p.currentLesson) - (a.number === p.currentLesson))
        .map(lesson => ({ lesson, record: records[lesson.id], questions: RR.questionsOf(p.unit, lesson.id) }));
      host.append(h('section.screen.unit', null,
        h('header.bar', null, RR.iconButton('back', t('map'), game.goMap), h('div.bar-mid', null, h1, h('span.unit-label', null, p.label)), game.soundBtn(), RR.iconButton('settings', t('settings'), () => game.settingsDialog(false))),
        h('div.unit-body', null, h('div.unit-head', null, h('p.unit-ask', null, t('unitChoose')), RR.languageSwitch(game.changeLanguage)), h('div.stops-wrap', null, path, list),
          h('div.unit-adult', null, RR.adultPanel(flown.length ? flown : unit.file.lessons.filter(l => l.number === p.currentLesson)
            .map(lesson => ({ lesson, record: RR.newLessonRecord(), questions: [] })))))));

      const draw = () => {
        const wrap = path.parentNode.getBoundingClientRect();
        const points = stops.map(s => s.querySelector('.stop-moon').getBoundingClientRect()).map(r => [r.left - wrap.left + r.width / 2, r.top - wrap.top + r.height / 2]);
        const d = points.map(([x, y], i) => {
          if (!i) return `M${x} ${y}`;
          const [a, b] = points[i - 1], flat = Math.abs(x - a) > Math.abs(y - b);
          return flat ? `C${(a + x) / 2} ${b} ${(a + x) / 2} ${y} ${x} ${y}` : `C${a} ${(b + y) / 2} ${x} ${(b + y) / 2} ${x} ${y}`;
        }).join('');
        path.innerHTML = `<path d="${d}"/>`;
      };
      const watcher = new ResizeObserver(draw);
      watcher.observe(list);
      const current = host.querySelector('.stop.now');
      if (current) setTimeout(() => { if (document.activeElement === h1) current.focus({ preventScroll: true }); current.scrollIntoView({ block: 'nearest' }); }, 80);
      return { focus: h1, relabel: () => open(planet), destroy: () => watcher.disconnect() };
    });
    return undefined;
  }

  function problem(planet, unit) {
    const game = RR.game, lines = unit ? unit.problems : [t('errLessonFormat')];
    game.show('unit', host => {
      const p = game.planet(planet.id), h1 = h('h1', null, p.name);
      host.append(h('section.screen.error', null, h('div.sum-card', null, h1, h('p', null, t('unitProblem')),
        h('ul', null, lines.slice(0, 10).map(l => h('li', null, l))), lines.length > 10 ? h('p', null, t('errMore', { count: lines.length - 10 })) : null,
        h('button.btn.next', { type: 'button', on: { click: game.goMap } }, RR.icon('map'), h('span', null, t('goMap'))))));
      return { focus: h1, relabel: () => open(planet) };
    });
  }

  RR.lessonPlanet = { open };
})(window);
