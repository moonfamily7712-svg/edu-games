/* The two bosses. Hugsby the octopus: strip during puzzles, intro and finale; 'hungry' is Hugsby who wants star fruit. Captain Grumpy: intro and finale; his fort is in sling-tower.js. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, TRIO = [1, 2, 3];
  // trio: the families of the three aliens the boss holds, in the order they get free
  const fillSlots = (svg, freed, trio) => TRIO.forEach(i => { if (i > freed) RR.artInto(svg, '.oc-slot-' + i, 'alien-' + trio[i - 1]); else svg.querySelector('.oc-hold-' + i).classList.add('free'); });
  const face = (svg, cls) => { svg.classList.remove('is-giggle', 'is-tickled', 'is-dizzy'); void svg.getBoundingClientRect(); if (cls) svg.classList.add(cls); };
  const caged = i => { const cage = RR.art('cage'); RR.artInto(cage, '.cg-slot', 'alien-' + i); return cage; };
  // Captain Grumpy: grumpy at first; at the end he pouts, asks to come along, and gets a broom
  function captain(host, kind, done, trio, says) {
    const clock = RR.makeClock(), fin = kind === 'finale', o = RR.art('captain'), look = state => { o.classList.remove('is-giggle', 'is-surprised', 'is-pout', 'is-broom'); void o.getBoundingClientRect(); o.classList.add(state); };
    const btn = h('button.btn.next', { type: 'button', on: { click: done } }, h('span', null, RR.t(fin ? 'next' : 'bossGo')), RR.icon(fin ? 'next' : says.intro ? 'launch' : 'sling'));
    const pic = h('div.octo.skipper', null, o), stage = h('div.moment-stage', { 'aria-hidden': 'true' }, pic), title = h('h1.moment-title', { tabindex: '-1' }, RR.t(fin ? says.end || 'captainHit3' : says.intro || 'captainIntro'));
    const crew = h('div.moment-crew', { 'aria-hidden': 'true' }, trio.map(i => (fin ? RR.art('alien-' + i, 'is-happy') : caged(i))));
    host.append(h('section.screen.moment.captain-moment.' + kind, null, stage, crew, h('div.moment-card', null, title, h('p', null, RR.t(fin ? 'captainInvite' : 'captainName')), btn)));
    const fx = RR.makeFx(stage.parentNode, clock);
    if (!fin) {
      if (!RR.reduced()) {
        clock.tween(620, k => { pic.style.transform = `translateY(${(1 - RR.ease.back(k)) * 60}%)`; });
        clock.wait(500).then(() => { look('is-giggle'); RR.sound.play('giggleCaptain'); return clock.wait(1700); }).then(() => o.classList.remove('is-giggle'));
      }
    } else if (RR.reduced()) {
      look('is-broom');
      stage.append(RR.art('confetti', 'still-conf'));
    } else (async () => {
      look('is-pout');
      RR.sound.play('boss');
      fx.confetti(40);
      await clock.wait(1900);
      look('is-broom');
      RR.sound.play('land', 2);
      await clock.tween(620, k => { pic.style.transform = `translateY(${-Math.abs(Math.sin(k * Math.PI * 2)) * 12 * (1 - k)}%)`; });
      await clock.tween(2600, k => { pic.style.transform = `rotate(${Math.sin(k * Math.PI * 8) * 3 * (1 - k)}deg)`; }); // sweep, sweep
      pic.style.transform = '';
    })();
    return { title, destroy: () => clock.destroy() };
  }
  RR.boss = {
    lamps(count) {
      return h('div.lamps', { role: 'img', 'aria-label': RR.t('bossLamps', { count }) }, TRIO.map(i => RR.art('chain-lamp', i <= count ? 'is-lit' : '')));
    },
    strip(freed, who, trio = TRIO) {
      if (who === 'captain') { // beside the moons he only looks on; his fort is for the sling
        const o = RR.art('captain'), look = state => { o.classList.remove('is-giggle', 'is-surprised', 'is-pout'); void o.getBoundingClientRect(); o.classList.add(state); };
        return { el: h('div.boss-strip.skipper-strip', { 'aria-hidden': 'true' }, h('div.bs-big', null, o)), react: kind => look(kind === 'miss' ? 'is-giggle' : 'is-surprised') };
      }
      const small = RR.art('octopus-strip'), big = RR.art('octopus'); fillSlots(small, freed, trio); fillSlots(big, freed, trio);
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
    moment(host, kind, done, who, trio = TRIO, says = {}) { // says: other words for the first and the last screen
      if (who === 'captain') return captain(host, kind, done, trio, says);
      const hungry = who === 'hungry', clock = RR.makeClock(), fin = kind === 'finale', o = RR.art('octopus', fin ? 'is-tickled' : ''); fillSlots(o, fin ? 3 : 0, trio);
      const btn = h('button.btn.next', { type: 'button', on: { click: done } }, h('span', null, RR.t(fin ? 'next' : 'bossGo')), RR.icon(fin ? 'next' : 'launch'));
      const stage = h('div.moment-stage', { 'aria-hidden': 'true' }, h('div.octo', null, o)), title = h('h1.moment-title', { tabindex: '-1' }, RR.t(hungry ? (fin ? 'hungryHit3' : 'hungryIntro') : fin ? says.end || 'bossHit3' : says.intro || 'bossIntro'));
      const crew = h('div.moment-crew', { 'aria-hidden': 'true' }, trio.map(i => (hungry && !fin ? RR.angleArt.fruit() : RR.art('alien-' + i, fin ? 'is-happy' : ''))));
      host.append(h('section.screen.moment.' + kind, null, stage, fin || hungry ? crew : null, h('div.moment-card', null, title, h('p', null, RR.t(fin ? 'bossInvite' : 'bossName')), btn)));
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
