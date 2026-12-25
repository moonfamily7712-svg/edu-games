/* Hugsby the octopus: strip during puzzles, intro and finale. Never covers the maths. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, TRIO = [1, 2, 3];
  const fillSlots = (svg, freed) => TRIO.forEach(i => { if (i > freed) RR.artInto(svg, '.oc-slot-' + i, 'alien-' + i); else svg.querySelector('.oc-hold-' + i).classList.add('free'); });
  const face = (svg, cls) => { svg.classList.remove('is-giggle', 'is-tickled', 'is-dizzy'); void svg.getBoundingClientRect(); if (cls) svg.classList.add(cls); };
  RR.boss = {
    lamps(count) {
      return h('div.lamps', { role: 'img', 'aria-label': RR.t('bossLamps', { count }) }, TRIO.map(i => RR.art('chain-lamp', i <= count ? 'is-lit' : '')));
    },
    strip(freed) {
      const small = RR.art('octopus-strip'), big = RR.art('octopus'); fillSlots(small, freed); fillSlots(big, freed);
      const el = h('div.boss-strip', { 'aria-hidden': 'true' }, h('div.bs-small', null, small), h('div.bs-big', null, big));
      return {
        el,
        react(kind, n) {
          [small, big].forEach(s => {
            if (kind === 'miss') return face(s, 'is-giggle');
            s.querySelector('.oc-slot-' + n).replaceChildren(); s.querySelector('.oc-hold-' + n).classList.add('free'); face(s, n === 3 ? 'is-dizzy' : 'is-tickled');
          });
          if (!RR.reduced()) { el.classList.remove('jolt'); void el.offsetWidth; el.classList.add('jolt'); }
        }
      };
    },
    // full-screen moment before the first boss puzzle and after the last
    moment(host, kind, done) {
      const clock = RR.makeClock(), fin = kind === 'finale', o = RR.art('octopus', fin ? 'is-tickled' : ''); fillSlots(o, fin ? 3 : 0);
      const btn = h('button.btn.next', { type: 'button', on: { click: done } }, h('span', null, RR.t(fin ? 'next' : 'bossGo')), RR.icon(fin ? 'next' : 'launch'));
      const stage = h('div.moment-stage', { 'aria-hidden': 'true' }, h('div.octo', null, o)), title = h('h1.moment-title', { tabindex: '-1' }, RR.t(fin ? 'bossHit3' : 'bossIntro'));
      const crew = h('div.moment-crew', { 'aria-hidden': 'true' }, TRIO.map(i => RR.art('alien-' + i, fin ? 'is-happy' : '')));
      host.append(h('section.screen.moment.' + kind, null, stage, fin ? crew : null, h('div.moment-card', null, title, h('p', null, RR.t(fin ? 'bossInvite' : 'bossName')), btn)));
      const fx = RR.makeFx(stage.parentNode, clock);
      if (fin) (async () => {
        const free = () => face(o, 'is-dizzy');
        if (RR.reduced()) { free(); stage.append(RR.art('confetti', 'still-conf')); return; }
        await clock.wait(350); RR.sound.play('boss'); fx.confetti(40); const w = stage.querySelector('.octo'); let popped = false;
        await clock.tween(1500, t => { if (t > .35 && !popped) { popped = true; free(); } w.style.transform = `rotate(${360 * t}deg) scale(${1 - .18 * Math.sin(t * Math.PI)})`; }, RR.ease.inOut); w.style.transform = '';
      })();
      else if (!RR.reduced()) { const w = stage.querySelector('.octo'); clock.tween(700, t => { w.style.transform = `translateY(${(1 - RR.ease.back(t)) * 70}%)`; }); clock.wait(250).then(() => { face(o, 'is-giggle'); RR.sound.play('giggle'); }); }
      return { title, destroy: () => clock.destroy() };
    }
  };
})(window);
