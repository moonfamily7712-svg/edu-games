/* Moon base: grows with rescues. Nothing to buy, nothing to lose. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, AT = [1, 5, 10, 15, 20, 30, 40];
  // centre x %, ground y %, size as % of the scene's smaller guide; for wide and tall scenes
  const WIDE = [[27, 67, 1], [45, 65, 1.06], [10, 65, 1.06], [62, 62, .95], [78, 66, 1.05], [93, 62, 1], [67, 82, 1.05]];
  const TALL = [[19, 63, 1.05], [81, 62.5, 1.05], [17, 48.5, 1], [50, 47.5, .95], [50, 62, 1.05], [84, 48, 1], [50, 74.5, 1.05]];
  // tall scenes: feet of each alien. The two groups beside the fountain plot, two rows on the left, and last the places Hugsby takes when he moves in
  const CROWD = [[9, 78], [91, 78.5], [24, 79.5], [76, 79.5], [29, 88.7], [43, 87.5], [15, 87.5], [8, 96], [36, 96.3], [22, 97.3], [50, 97.3], [64, 88.5], [78, 90], [92, 88.5], [71, 98], [86, 98]];
  const spots = (tall, hugsby, captain) => { if (tall) return captain ? CROWD.slice(0, 4).concat(hugsby ? [] : CROWD.slice(11, 14)) : CROWD.slice(0, hugsby ? 11 : 14); const o = []; for (let i = 0; i < 14; i++) o.push([6 + (i % 7) * 7.8 + (i > 6 ? 4 : 0), 83 + Math.floor(i / 7) * 11 + (i % 2) * 2]); return o; };
  RR.base = {
    AT, built: n => AT.filter(x => x <= n).length,
    // crew: who stands here, [{ family, stage }], the most evolved first (evolve.js)
    scene(count, hugsby, newFrom, captain, crew) {
      const el = h('div.base-scene', { 'aria-hidden': 'true' }), built = this.built(count);
      const draw = () => {
        const W = el.clientWidth, H = el.clientHeight; if (!W) return; const tall = H > W * .95; el.replaceChildren();
        const ground = RR.art('base-ground'); ground.classList.add('ground'); ground.style.height = tall ? '97%' : '78%'; el.append(ground);
        const unit = tall ? Math.min(W * .32, H * .165) : Math.min(W * .17, H * .36), items = [];
        AT.forEach((n, i) => {
          const [x, y, k] = (tall ? TALL : WIDE)[i], w = unit * k, on = i < built;
          const d = h('div.bld' + (on ? (newFrom != null && i >= newFrom ? '.fresh' : '') : '.plot'), { style: `left:${x}%;top:${y}%;width:${w}px;margin:${-w * .93}px 0 0 ${-w / 2}px;z-index:${Math.round(y * 10)}` }, on ? RR.art('base-' + (i + 1)) : h('b', null, String(n)));
          items.push(d);
        });
        spots(tall, hugsby, captain).slice(0, crew.length).forEach(([x, y], i) => { const { family, stage } = crew[i], w = unit * 1.04 ** (stage - 1) * (tall ? .45 : .46) * (1 + (i * 7 % 5 - 2) * (tall ? .03 : .06)); items.push(h('div.res' + (i % 3 === 1 ? '.flip' : ''), { style: `left:${x}%;top:${y}%;width:${w}px;margin:${-w}px 0 0 ${-w / 2}px;z-index:${Math.round(y * 10)};--dl:${-i * .37}s` }, RR.art(RR.evolve.art(family, stage), i % 2 ? 'is-happy' : i % 3 ? '' : 'is-waving'))); });
        if (hugsby) { const w = tall ? unit * 1.26 : Math.min(unit * 1.5, H * .448), x = tall ? 78 : 86, y = 97; items.push(h('div.res', { style: `left:${x}%;top:${y}%;width:${w}px;margin:${-w * .62}px 0 0 ${-w / 2}px;z-index:${y * 10}` }, (() => { const o = RR.art('octopus', 'is-giggle'); o.querySelectorAll('.oc-hold').forEach(e => e.classList.add('free')); return o; })())); }
        if (captain) { const w = tall ? unit * 1.02 : Math.min(unit * 1.0, H * .31), x = tall ? 28 : 64, y = 97; items.push(h('div.res.skipper', { style: `left:${x}%;top:${y}%;width:${w}px;margin:${-w * .93}px 0 0 ${-w / 2}px;z-index:${y * 10}` }, RR.art('captain', 'is-broom'))); }
        el.append(...items);
      };
      const ro = new ResizeObserver(draw); ro.observe(el); return { el, destroy: () => ro.disconnect() };
    }
  };
})(window);
