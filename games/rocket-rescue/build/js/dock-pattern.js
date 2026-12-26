/* Star Dock, patterns (Unit 4, Lesson 5): a row of dock lights with a figure at each, the show, and what stays after it. dock-rules.js (pattern) decides what is shown.
   The move runs along the row light by light and switches the lights on, an alien hops along with it, and the aliens of this flight come out for a parade.
   For a light far along, wagons of four roll into the yard with a count, and the last lights line up under the first four. For a count, the whole row is laid out.
   Every figure stands in the middle of its tile and turns or folds there while it goes on to the next: shapes are compared, not places.
   The show is one function of time (pose), so it can be ended at any moment and always ends in the same picture. Three seconds or less. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, D = RR.dock;
  const { svg, blocks } = RR.dockArt;
  const LEG = 460, FILL = 400, SHOW = 2900, PARADE = 620, HERS = 760, SHAKE = 300; // ms: one move at most, a tile into the gap, everything, the parade, her own move, her tile shakes its head
  const f1 = n => Math.round(n * 10) / 10, f3 = n => Math.round(n * 1000) / 1000, clamp = (n, a, b) => Math.max(a, Math.min(b, n)), mix = (a, b, k) => a + (b - a) * k, part = (ms, a, b) => clamp((ms - a) / (b - a || 1), 0, 1), show = (e, on) => { e.setAttribute('visibility', on ? 'visible' : 'hidden'); };
  const FIRST = [[0, 0], [0, 1], [1, 1], [2, 1]]; // the figure of an example without a picture of its own
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3]], ID = [1, 0, 0, 1];

  // a figure around the point 0, 0 in a tile of size T
  function middle(cells, T, kind = 'ship') {
    const own = D.shape(cells), b = T / 3.6, w = Math.max(...own.map(c => c[0])) + 1, high = Math.max(...own.map(c => c[1])) + 1;
    return blocks(own, b, -w * b / 2, -high * b / 2, kind);
  }
  // one figure as a small picture, for the buttons
  function tile(cells) {
    const e = svg('dk-field dp-pic');
    e.setAttribute('viewBox', '-46 -46 92 92');
    e.innerHTML = `<rect x="-44" y="-44" width="88" height="88" rx="10" class="dp-plate"/>${middle(cells, 88)}`;
    return e;
  }
  /* One move from a tile to the next, `far` px to the right: where the middle is and how the figure is changed, for u from 0 to 1.
     Over the right side like a page; up and down it turns over where it is, then slides on */
  function stepOf(m, u, far) {
    if (m.way === 'slide') return { x: far * RR.ease.inOut(u), y: 0, m: ID };
    if (m.deg) { const k = RR.ease.inOut(u), r = (m.way === 'cw' ? 1 : -1) * m.deg * k * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return { x: far * k, y: -Math.sin(k * Math.PI) * .16, m: [c, s, -s, c] }; }
    const flat = ['left', 'right', 'h'].includes(m.way);
    if (flat) { const c = Math.cos(RR.ease.inOut(u) * Math.PI); return { x: far * (1 - c) / 2, y: 0, m: [c, 0, 0, 1] }; }
    return { x: far * RR.ease.inOut(part(u, .55, 1)), y: 0, m: [1, 0, 0, Math.cos(RR.ease.inOut(part(u, 0, .6)) * Math.PI)] };
  }

  /* o: as for RR.dockArt.scene, and huh: the alien wonders about her first miss */
  function scene(stage, o) {
    const { q } = o, c = q.dock, clock = RR.makeClock(), inPads = D.way(c) === 'D', like = c.kind === 'near' || c.kind === 'far', tally = c.kind === 'tally', says = c.kind === 'says', per = c.by ? D.period(c.by) : 1;
    const seat = inPads ? o.pads.querySelector('.dp-seat') : null, art = svg('dk-map dm-art dp-art'), cap = h('div.dm-cap', { hidden: true });
    const person = (id, more = '') => h('div.dk-alien.dp-alien' + more, null, RR.art('alien-' + id)), hero = person(o.alien), crew = o.crew.slice(-4).map(a => person(a, '.dp-crew'));
    const strip = o.boss ? RR.dockArt.bossStrip(o) : null;
    if (o.pads) stage.append(o.pads);
    stage.append(h('div.dk-world', { 'aria-hidden': 'true' }, art, cap, crew, hero, strip && strip.el));
    if (strip) strip.show(o.freed);
    const fx = RR.makeFx(stage, clock);
    let W = 0, H = 0, top = 0, G = null, flight = null, now = Infinity, stop = null, huh = !!o.huh, END = 0, landed = 0, beats = [], parts = null, said = '';

    /* ---------- the places ---------- */
    const within = e => { const r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.left - s.left - stage.clientLeft, r.top - s.top - stage.clientTop, r.width, r.height]; };
    const spots = () => (c.kind === 'gap' ? 6 : like && flight && flight.hit ? 4 : 5);
    function measure() {
      const lights = spots(), [x, y, w, ht] = inPads ? within(seat) : [8, top + 2, W - 16, H - top - 6], shown = cap.hidden;
      cap.hidden = false;
      cap.textContent = '0 ÷ 0';
      said = '';
      const capH = inPads || flight && flight.hit ? cap.offsetHeight + 6 : 4; // room for the words of the show
      cap.hidden = shown;
      const full = flight && flight.hit && like ? flight.full : 0, air = c.kind === 'made' ? 1.14 : like || tally ? .74 : .86, size = T => {
        const r = clamp(T * .19, H - top < 260 ? 8.5 : 10.5, 26), lamp = 2 * r + 6, chip = clamp(T * .44, H - top < 260 ? 19 : 24, 44), most = Math.floor(w / (chip + 3)), inLine = full ? Math.ceil(full / Math.ceil(full / most)) : most, yard = full ? Math.ceil(full / inLine) * (chip * .86 + 3) + 6 : 0;
        return { T, r, lamp, chip, inLine, yard, all: capH + T * (air + 1) + lamp + (like ? T * 1.12 + lamp + yard : tally ? T * .1 + lamp : 0) };
      };
      let s = size(Math.min(w / (lights + (lights - 1) * .07), 156));
      while (s.all > ht && s.T > 18) s = size(s.T * .98);
      const { T } = s, gap = T * .07, x0 = x + (w - lights * T - (lights - 1) * gap) / 2, y0 = y + (ht - s.all) / 2, row = y0 + capH + air * T;
      G = { ...s, x, y, w, ht, gap, row, far: T + gap, capTop: y0, air: air * T, at: i => x0 + i * (T + gap), low: row + T + s.lamp + T * .12 };
      if (tally) { // the whole row of n, in lines that hold whole groups, as big as they can be
        const room = Math.max(capH, Math.min(ht * .2, 84)) + 4, best = [4, 6, 8, 10, 12, 16].filter(k => k % per === 0).map(k => [Math.min(w / k, (ht - room) / Math.ceil(c.n / k), 140), k]).sort((a, b) => b[0] - a[0])[0], [d, k] = best, lines = Math.ceil(c.n / k), z = d * .88;
        G.yardTop = y + room + (ht - room - lines * d) / 2;
        G.crowd = room - 4;
        G.small = { T: z, at: j => [x + (w - k * d) / 2 + (j % k) * d + (d - z) / 2, G.yardTop + Math.floor(j / k) * d + (d - z) / 2] };
      }
    }

    /* ---------- drawing: everything is made once, pose only moves it and switches it on ---------- */
    const lampAt = (T, r, words, name = '') => `<g class="dp-lamp ${name}"><circle cx="${f1(T / 2)}" cy="${f1(T + r + 3)}" r="${f1(r)}"/><text x="${f1(T / 2)}" y="${f1(T + r + 3 + r * .43)}" style="font-size:${f1(r * 1.24)}px">${words}</text></g>`;
    const tileAt = (x, y, T, cells, words, kind = '') => `<g class="dp-tile ${kind}" transform="translate(${f1(x)} ${f1(y)})"><rect width="${f1(T)}" height="${f1(T)}" rx="${f1(T * .11)}" class="dp-plate"/>${cells ? `<g class="dp-fig" transform="translate(${f1(T / 2)} ${f1(T / 2)})">${middle(cells, T, kind === 'hers' ? 'goal pad' : 'ship')}</g>` : ''}${kind === 'hole' ? `<text x="${f1(T / 2)}" y="${f1(T * .68)}" class="dp-ask" style="font-size:${f1(T * .56)}px">?</text>` : ''}<rect x="-2.5" y="-2.5" width="${f1(T + 5)}" height="${f1(T + 5)}" rx="${f1(T * .11 + 2)}" class="dp-ring"/>${words === null ? '' : lampAt(T, G.r, words)}</g>`;
    const wagon = (x, y, z) => `<g class="dp-wagon" transform="translate(${f1(x)} ${f1(y)})"><rect width="${f1(z)}" height="${f1(z * .66)}" rx="4"/><circle cx="${f1(z * .25)}" cy="${f1(z * .7)}" r="${f1(z * .1)}"/><circle cx="${f1(z * .75)}" cy="${f1(z * .7)}" r="${f1(z * .1)}"/><text x="${f1(z / 2)}" y="${f1(z * .52)}" style="font-size:${f1(z * .56)}px">4</text></g>`;
    const ownRow = () => { const f = flight; if (says) { let z = FIRST; return Array.from({ length: 5 }, (_, i) => { if (!i) return z; if (!f) return null; z = D.shape(D.inField(z, D.net(f.by))); return z; }); } return f && f.more ? [...c.row, f.more] : c.row; };
    const smallAt = j => G.small.at(j), figureOf = j => c.row[j % per];
    function build() {
      const f = flight, row = ownRow(), { T, r } = G, runway = y => `<rect x="0" y="${f1(y - T * .08)}" width="${W}" height="${f1(T * 1.12 + G.lamp)}" class="dp-runway"/><path d="M0 ${f1(y - T * .08)}H${W}M0 ${f1(y + T * 1.04 + G.lamp)}H${W}" class="dp-edge"/>`;
      let back = '', tiles = '', more = '', wagons = '', small = '';
      const wide = f && f.hit && tally;
      if (!wide) back += runway(G.row);
      if (like && f && f.hit) back += runway(G.low);
      row.forEach((cells, i) => { tiles += tileAt(G.at(i), G.row, T, cells || f && f.fill, i + 1, cells ? '' : f && f.fill ? (f.hit ? 'filled' : 'hers') : says ? 'empty' : 'hole'); });
      if ((like || tally) && !(f && f.hit)) { // the row goes on, up to the light in the question
        const y = G.low, x = G.at(4), to = like ? T / 2 : r;
        more = `<path d="M${f1(G.at(0) + T * .3)} ${f1(like ? y + to : y - T * .1 + r + 3)}H${f1(x + (like ? -T * .1 : T / 2 - r - 6))}" class="dp-on"/>` + (like ? tileAt(x, y, T, null, c.n, 'hole') : `<g transform="translate(${f1(x)} ${f1(y - T * 1.1)})">${lampAt(T, r, c.n, 'goal')}</g>`);
      }
      if (like && f && f.hit) {
        for (let i = 0; i < 4; i++) more += i < f.last ? tileAt(G.at(i), G.low, T, c.row[i], f.full * 4 + i + 1, 'late') : tileAt(G.at(i), G.low, T, null, null, 'empty');
        const y = G.low + T + G.lamp + T * .1, lines = Math.ceil(f.full / G.inLine);
        for (let i = 0; i < f.full; i++) { const line = Math.floor(i / G.inLine), n = Math.min(G.inLine, f.full - line * G.inLine), d = G.chip + 3; wagons += wagon(G.x + (G.w - n * d) / 2 + (i % G.inLine) * d, y + line * (G.chip * .86 + 3) + Math.max(0, G.yard - lines * (G.chip * .86 + 3)) / 3, G.chip); }
      }
      if (wide) for (let j = 0; j < c.n; j++) { const [x, y] = smallAt(j); small += tileAt(x, y, G.small.T, figureOf(j), null, 'small') .replace(/<\/g>$/, j % per ? '</g>' : `<text x="${f1(G.small.T * .14)}" y="${f1(G.small.T * .3)}" class="dp-nth" style="font-size:${f1(Math.max(12, G.small.T * .3))}px">${j / per + 1}</text></g>`); }
      const own = f && f.own ? tileAt(G.at(1), G.row - T * 1.1, T, f.own, null, 'hers') : '';
      const run = f && f.by && !tally && !(like && f.hit) ? `<g class="dp-runner">${middle(like ? c.row[3] : row[0], T, f.hit || like ? 'ship' : 'goal pad')}</g>` : '', fly = f && f.fill ? `<g class="dp-flyer">${middle(f.fill, 100, 'goal pad')}</g>` : '';
      art.innerHTML = `<g>${back}</g><g>${wide ? '' : tiles}</g><g>${more}</g><g>${wagons}</g><g>${small}</g><g>${own}</g><g>${run}${fly}</g>`;
      const [, a, b, d, e, z, moving] = art.children;
      parts = { tiles: [...a.children], more: [...b.children], late: [...b.querySelectorAll('.late')], wagons: [...d.children], small: [...e.children], own: z.firstChild, runner: moving.querySelector('.dp-runner'), flyer: moving.querySelector('.dp-flyer') };
    }

    /* ---------- the times ---------- */
    let legs = [], drops = [];
    function schedule() {
      legs = []; drops = []; beats = []; END = landed = 0;
      const f = flight;
      if (!f) return;
      let ms = 60;
      if (f.fill) { beats.push(ms += FILL); }
      if (f.hit && (c.by || f.by) && !like && !tally) { // along the row
        const n = spots() - 1, one = Math.min(LEG, (SHOW - ms - PARADE) / n);
        for (let i = 0; i < n; i++) { legs.push([ms, ms += one]); beats.push(ms); }
      } else if (f.more) { legs.push([ms, ms += 620]); beats.push(ms); }
      else if (f.own) { legs.push([ms, ms += HERS]); }
      else if (f.hit && like) { // the wagons come in, then the last lights one by one
        const all = Math.min(1350, f.full * 240);
        for (let i = 0; i < f.full; i++) { const k = (i + 1) / f.full; drops.push(ms + all * (f.full > 6 ? Math.pow(k, .8) : k)); }
        ms += all + 120;
        for (let i = 0; i < f.last; i++) legs.push([ms, ms += 170]);
        beats = drops.filter((v, i) => i % Math.ceil(f.full / 8) === 0).concat(legs.map(v => v[1]));
      } else if (tally) {
        const n = f.hit ? c.n : 5, one = f.hit ? Math.min(150, 1750 / n) : 110;
        for (let i = 0; i < n; i++) drops.push(ms += one);
        beats = f.rings.map(i => drops[i]);
      }
      landed = ms;
      END = Math.min(3000, ms + (f.hit ? PARADE : f.fill || f.own ? SHAKE : 200));
    }

    /* ---------- one moment of the show ---------- */
    const put = (e, x, y, w) => { e.style.width = f1(w) + 'px'; e.style.transform = `translate(${f1(x)}px,${f1(y)}px)`; };
    const mark = (e, name, on) => e.classList.toggle(name, on);
    function words(ms) {
      const f = flight, end = ms >= landed;
      if (!f || !f.hit) return '';
      if (like) {
        if (end) return `${c.n} ÷ 4 = ${Math.floor(c.n / 4)}${c.n % 4 ? ' … ' + c.n % 4 : ''}`;
        const k = drops.filter(v => ms >= v).length, one = legs.filter(v => ms >= v[1]).length;
        if (k < f.full || !one) return !k ? '4' : `${k > 3 ? '4 + 4 + … + 4' : Array(k).fill('4').join(' + ')}${k > 1 ? ' = ' + k * 4 : ''}`;
        return `${f.full * 4} + ${one} = ${f.full * 4 + one}`;
      }
      if (tally) return t('dockLike', { count: f.rings.filter(i => ms >= drops[i]).length });
      return D.actWords(f.by, RR.pageLang());
    }
    function pose(ms) {
      if (!W || !G || !parts) return;
      const f = flight, done = ms === Infinity, over = f && (done || ms >= landed), { T, far } = G, hit = !!f && f.hit, joy = !hit ? 0 : done ? 1 : part(ms, landed, landed + PARADE);
      stage.dataset.end = over ? (hit ? 'hit' : 'own') : '';
      cap.hidden = !hit || !words(ms);
      if (!cap.hidden) { const text = words(ms); if (text !== said) { said = text; cap.replaceChildren(RR.marked(text)); } cap.style.top = f1(tally ? Math.max(top + 4, G.capTop < top ? top + 4 : top + 2 + (G.crowd - cap.offsetHeight) / 2) : Math.max(top + 4, Math.min(G.capTop, G.row - G.air - cap.offsetHeight - 2))) + 'px'; }
      const leg = done ? -1 : legs.findIndex(v => ms < v[1]), u = leg < 0 ? 1 : part(ms, ...legs[leg]), last = legs.length - 1, i = leg < 0 ? last : leg;
      const size = Math.min(T * (c.kind === 'made' ? .84 : .74), 118) / 1.12 * 1.08, stand = (x, y, w = size) => [x - w / 2, y - w * 1.12 + w * .06, w];
      let where = stand(G.at(0) + T / 2, G.row);
      const along = hit && !like && !tally; // the move runs along the row
      parts.tiles.forEach((e, k) => {
        const lit = along && (over || f && !f.fill && !k || legs[k ? k - 1 : 0] && ms >= legs[k ? k - 1 : 0][k ? 1 : 0]) || hit && like && over && k === f.as - 1;
        mark(e, 'lit', !!lit);
        mark(e, 'ring', !!f && over && (says || tally) && f.rings.includes(k) || hit && like && over && k === f.as - 1 || !!f && tally && !hit && f.rings.includes(k) && (done || ms >= drops[k]));
        const fig = e.querySelector('.dp-fig');
        if (fig && f && f.fill && k === f.at) { show(fig, done || ms >= 60 + FILL); const shaky = !hit && !done && ms > landed ? Math.sin((ms - landed) / 24) * 3 : 0; fig.setAttribute('transform', `translate(${f1(T / 2 + shaky)} ${f1(T / 2)})`); }
        if (fig && says && hit && k) { const on = over || ms >= legs[k - 1][1]; show(fig, on); mark(e, 'empty', !on); }
        if (f && f.more && k === 4) show(e, over);
      });
      // the picked tile drops into the gap
      if (parts.flyer) {
        const k = part(ms, 60, 60 + FILL);
        show(parts.flyer, !done && k < 1);
        if (!done && k < 1) { const [x, y, w] = within(o.pads.querySelector(`[data-ring="${f.pad}"] .dk-field`)), z = RR.ease.inOut(k), s = mix(w * 3.6 / 400, T / 100, z); parts.flyer.setAttribute('transform', `translate(${f1(mix(x + w / 2, G.at(f.at) + T / 2, z))} ${f1(mix(y + w / 2, G.row + T / 2, z) - Math.sin(z * Math.PI) * T * .3)}) scale(${f3(s)})`); }
      }
      if (parts.runner) {
        const up = f.own ? -T * 1.1 : 0, go = !done && legs.length && ms >= legs[0][0] && !(over && !f.own);
        show(parts.runner, go && !(over && f.own));
        if (go) {
          let m = ID;
          for (let k = 0; k < i; k++) m = mul(stepOf(f.by, 1, far).m, m);
          const s = stepOf(f.by, u, far);
          m = mul(s.m, m);
          parts.runner.setAttribute('transform', `matrix(${m.map(f3).join(' ')} ${f1(G.at(f.more ? 3 : i) + T / 2 + s.x)} ${f1(G.row + T / 2 + s.y * T + up * RR.ease.inOut(u))})`);
        }
      }
      if (parts.own) { show(parts.own, over); const shaky = !done && over ? Math.sin((ms - landed) / 24) * 3 : 0; parts.own.setAttribute('transform', `translate(${f1(G.at(1) + shaky)} ${f1(G.row - T * 1.1)})`); }
      if (along && legs.length) { // it hops from light to light
        const k = done ? legs.length : ms < legs[0][0] ? 0 : i + u;
        where = stand(G.at(0) + T / 2 + k * far, G.row - (done || over ? 0 : Math.sin((k % 1) * Math.PI) * T * .12));
      }
      if (like && hit) {
        parts.wagons.forEach((e, k) => {
          const v = done ? 1 : part(ms, drops[k] - 240, drops[k]), z = RR.ease.out(v), home = e.home = e.home || e.getAttribute('transform').match(/[\d.]+/g).map(Number);
          show(e, v > 0);
          e.setAttribute('transform', `translate(${f1(mix(W + 4, home[0], z))} ${home[1]})`);
        });
        parts.late.forEach((e, k) => { const v = done ? 1 : part(ms, ...legs[k]); show(e, v > 0); e.setAttribute('transform', `translate(${f1(mix(G.at(k) + T * .5, G.at(k), RR.ease.out(v)))} ${f1(G.low)})`); mark(e, 'lit', over && k === f.last - 1); mark(e, 'ring', over && k === f.last - 1); });
        const k = RR.ease.inOut(clamp(joy * 1.6, 0, 1));
        where = stand(mix(G.at(0), G.at(f.as - 1), k) + T / 2, G.row - Math.abs(Math.sin(k * Math.PI * Math.max(1, f.as - 1))) * T * .25);
      }
      if (tally && hit) {
        parts.small.forEach((e, k) => {
          const v = done ? 1 : part(ms, drops[k] - 170, drops[k]), [x, y] = smallAt(k), ring = f.rings.includes(k) && (done || ms >= drops[k]), z = G.small.T, s = .5 + .5 * v;
          show(e, v > 0);
          e.setAttribute('transform', `translate(${f1(x + z * (1 - s) / 2)} ${f1(y + z * (1 - s) / 2)}) scale(${f3(s)})`);
          mark(e, 'ring', ring);
          const nth = e.querySelector('.dp-nth');
          if (nth) show(nth, ring);
        });
        const w = G.crowd / 1.14;
        where = stand(W - 8 - w / 2, top + 2 + G.crowd, w);
      }
      // the hero, and the aliens of this flight one after another
      const face = hero.firstChild, wonder = huh && !hit;
      put(hero, where[0], where[1] - (joy && joy < 1 ? Math.abs(Math.sin(joy * Math.PI * 2)) * size * .2 : 0), where[2]);
      mark(face, 'is-happy', !!f && (!done || hit));
      mark(face, 'is-waving', !!joy);
      RR.dockArt.wondering(hero, wonder);
      crew.forEach((e, k) => {
        const n = crew.length - 1 - k, v = part(joy, n * .14, n * .14 + .45), spots = like ? [0, 1, 2, 3].filter(x => x !== f?.as - 1) : [0, 1, 2, 3, 4, 5].slice(0, legs.length).reverse();
        e.hidden = !v || (tally ? n > 2 : n >= spots.length);
        if (e.hidden) return;
        mark(e.firstChild, 'is-happy', true);
        mark(e.firstChild, 'is-waving', true);
        const [x, y, w] = tally ? stand([8 + where[2] / 2, 12 + where[2] * 1.5, W - 12 - where[2] * 1.5][n], top + 2 + G.crowd, where[2]) : stand(G.at(spots[n]) + T / 2, G.row);
        e.hidden = tally && (n ? cap.offsetLeft - cap.offsetWidth / 2 < 14 + where[2] * 2 : false);
        put(e, x, y - (1 - RR.ease.out(v)) * w * .5, w);
      });
    }

    function layout() {
      W = stage.clientWidth;
      H = stage.clientHeight;
      if (!W || !H) return;
      stage.classList.toggle('flown', !!flight);
      top = strip ? strip.el.offsetTop + strip.el.offsetHeight + 2 : 0;
      if (seat) { // the row takes what the four pads leave
        cap.hidden = false;
        cap.textContent = '0 ÷ 0';
        said = '';
        const capH = cap.offsetHeight + 6, four = o.pads.querySelector('.dk-four').offsetHeight, wide = document.documentElement.dataset.layout !== 'narrow', lights = spots(), own = Math.min((W - 16) / (lights + (lights - 1) * .07), 156), need = own * 1.86 + clamp(own * .38, 21, 52) + 6 + capH + 2, high = Math.round(wide ? clamp(H - top - four - 30, 120, need + 40) : need);
        cap.hidden = true;
        if (Math.abs(high - seat.offsetHeight) > 1) { seat.style.height = high + 'px'; H = stage.clientHeight; }
      }
      art.setAttribute('viewBox', `0 0 ${W} ${H}`);
      measure();
      build();
      schedule();
      fx.size();
      pose(now);
    }

    /* ---------- playing ---------- */
    async function play(ms1, draw) {
      let ms = 0;
      await new Promise(done => { stop = done; clock.every(dt => { if (!stop) return false; ms = clamp(ms + dt, 0, ms1); draw(ms); if (ms >= ms1) { done(); return false; } return undefined; }); });
      stop = null;
    }
    async function fly(f) {
      flight = f;
      huh = false;
      now = RR.reduced() ? Infinity : 0;
      layout();
      if (RR.reduced()) return;
      let heard = 0, bumped = false;
      RR.sound.play('flight', .7);
      await play(END, ms => {
        now = ms;
        pose(ms);
        const beat = beats.filter(v => ms >= v).length;
        if (beat > heard) { heard = beat; RR.sound.play('step'); }
        if (!bumped && ms >= landed) { bumped = true; if (f.hit) { RR.sound.play('land', 2); burst(); } else if (f.fill || f.own) RR.sound.play('miss'); }
      });
      now = Infinity;
      layout();
    }
    function burst() {
      const [x, y, w] = within(hero);
      fx.add('star', x + w / 2, y + w / 2, 12, { spread: 170, up: 50, g: 200, size: 10, life: 700 });
      fx.add('spark', x + w / 2, y + w / 2, 8, { spread: 120, size: 8, life: 600, c: '#BFE9FF' });
    }
    // a sentence that does not fit: the alien wonders, with its head on one side. It says nothing about the four sentences
    async function nope() {
      RR.sound.play('miss');
      huh = true;
      pose(now);
      await RR.dockArt.tilt(clock, hero);
    }
    const watcher = new ResizeObserver(layout);
    watcher.observe(stage);
    if (o.done) flight = D.flight(q); else if (o.miss) flight = o.miss;
    layout();
    return {
      fly, nope, layout, face: kind => { if (strip) strip.face(kind); }, locks: n => { if (strip) strip.show(n); }, mark() {},
      still(f) { flight = f; now = Infinity; layout(); },
      skip() { if (stop) stop(); }, get showing() { return !!stop; }, get length() { return END; }, get where() { return null; },
      destroy() { stop = null; watcher.disconnect(); clock.destroy(); }
    };
  }
  RR.dockRow = { scene, tile };
})(window);
