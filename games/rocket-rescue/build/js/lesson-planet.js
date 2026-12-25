/* The unit screen of a lesson planet: one small moon for each lesson along a flight path. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t;
  const FACES = 4;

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
        const now = lesson.number === p.currentLesson, record = records[lesson.id], best = record ? record.best : -1;
        const title = RR.pick(lesson.title);
        const result = best >= 0 ? t('lessonBest', { count: best }) : t('lessonNew');
        const name = t('lessonOpen', { number: lesson.number, title, best: result });
        const button = h('button.stop' + (now ? '.now' : '') + (best >= 0 ? '.flown' : ''), {
          type: 'button', 'aria-label': (now ? t('lessonNow') + '. ' : '') + name, on: { click: () => RR.startLesson(p, lesson.id) }
        },
          h('span.stop-moon', { 'aria-hidden': 'true' }, RR.art('lunar-' + (i % FACES + 1), best >= 0 ? 'is-found' : ''), h('b', null, String(lesson.number))),
          h('span.stop-text', null,
            now ? h('span.stop-now', null, RR.icon('play'), t('lessonNow')) : null,
            h('b', null, title),
            h('span.stop-best', null, best >= 0 ? RR.art('star-link') : null, best >= 0 ? `${best}/10` : t('lessonNew'))));
        return h('li', { style: `--i:${i}` }, button);
      });
      const list = h('ol.stops', null, stops);
      host.append(h('section.screen.unit', null,
        h('header.bar', null, RR.iconButton('back', t('map'), game.goMap), h('div.bar-mid', null, h1, h('span.unit-label', null, p.label)), game.soundBtn(), RR.iconButton('settings', t('settings'), () => game.settingsDialog(false))),
        h('div.unit-body', null, h('div.unit-head', null, h('p.unit-ask', null, t('unitChoose')), RR.languageSwitch(game.changeLanguage)), h('div.stops-wrap', null, path, list))));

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
      if (current) setTimeout(() => { if (current.isConnected) current.focus({ preventScroll: true }); current.scrollIntoView({ block: 'nearest' }); }, 80);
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
