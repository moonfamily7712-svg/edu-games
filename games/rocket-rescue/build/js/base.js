/* Moon base: grows with rescues. Nothing to buy, nothing to lose. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, AT = [1, 5, 10, 15, 20, 30, 40];
  // centre x %, ground y %, size as % of the scene's smaller guide; for wide and tall scenes
  const WIDE = [[27, 67, 1], [45, 65, 1.06], [10, 65, 1.06], [62, 62, .95], [78, 66, 1.05], [93, 62, 1], [67, 82, 1.05]];
  const TALL = [[19, 67, 1.05], [81, 66, 1.05], [17, 53, 1], [51, 51, .95], [51, 65, 1.05], [85, 52.5, 1], [50, 78, 1.05]];
  const spots = tall => { const o = []; for (let i = 0; i < 14; i++) o.push(tall ? [10 + (i % 5) * 19 + (i > 4 ? 5 : 0), 84.5 + Math.floor(i / 5) * 6 + (i % 2) * 1.5] : [6 + (i % 7) * 8.2 + (i > 6 ? 4 : 0), 83 + Math.floor(i / 7) * 11 + (i % 2) * 2]); return o; };
  RR.base = {
    AT, built: n => AT.filter(x => x <= n).length,
    scene(count, hugsby, newFrom) {
      const el = h('div.base-scene', { 'aria-hidden': 'true' }), built = this.built(count);
      const draw = () => {
        const W = el.clientWidth, H = el.clientHeight; if (!W) return; const tall = H > W * .95; el.replaceChildren();
        const ground = RR.art('base-ground'); ground.classList.add('ground'); ground.style.height = tall ? '92%' : '78%'; el.append(ground);
        const unit = tall ? Math.min(W * .32, H * .165) : Math.min(W * .17, H * .36), items = [];
        AT.forEach((n, i) => {
          const [x, y, k] = (tall ? TALL : WIDE)[i], w = unit * k, on = i < built;
          const d = h('div.bld' + (on ? (newFrom != null && i >= newFrom ? '.fresh' : '') : '.plot'), { style: `left:${x}%;top:${y}%;width:${w}px;margin:${-w * .93}px 0 0 ${-w / 2}px;z-index:${Math.round(y * 10)}` }, on ? RR.art('base-' + (i + 1)) : h('b', null, String(n)));
          items.push(d);
        });
        spots(tall).slice(0, Math.min(14, count)).forEach(([x, y], i) => { const w = unit * (tall ? .5 : .46) * (1 + (i * 7 % 5 - 2) * .06); items.push(h('div.res' + (i % 3 === 1 ? '.flip' : ''), { style: `left:${x}%;top:${y}%;width:${w}px;margin:${-w}px 0 0 ${-w / 2}px;z-index:${Math.round(y * 10)};--dl:${-i * .37}s` }, RR.art('alien-' + (i % 4 + 1), i % 2 ? 'is-happy' : i % 3 ? '' : 'is-waving'))); });
        if (hugsby) { const w = unit * (tall ? 1.35 : 1.5), x = tall ? 74 : 86, y = tall ? 95 : 97; items.push(h('div.res', { style: `left:${x}%;top:${y}%;width:${w}px;margin:${-w * .62}px 0 0 ${-w / 2}px;z-index:${y * 10}` }, (() => { const o = RR.art('octopus', 'is-giggle'); o.querySelectorAll('.oc-hold').forEach(e => e.classList.add('free')); return o; })())); }
        el.append(...items);
      };
      const ro = new ResizeObserver(draw); ro.observe(el); return { el, destroy: () => ro.disconnect() };
    }
  };
})(window);
