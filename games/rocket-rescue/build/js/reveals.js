/* Reveals: the maths of a solved question made visible. The data comes ready-made in the lesson file; this only draws it.
   Every drawing is also given as text. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t;
  const GROUPS = ['chartOnes', 'chartMan', 'chartEok', 'chartJo'];
  const inBoth = (pair, cls) => h('span' + (cls || ''), null, RR.inLanguages(pair));
  const placeName = p => t('places').split(',')[p] || '';

  /* ---------- place chart ---------- */
  // Digits stand in columns that start from the ones place, so a longer number visibly sticks out on the left.
  // spec.marks: for each row the number of the moon it belongs to, or 0 for a limit given in the question
  const heads = columns => {
    const out = [];
    for (let k = Math.floor((columns - 1) / 4); k >= 0; k--) {
      out.push(h('b.pc-group' + (k % 2 ? '.odd' : ''), { style: `grid-column:span ${Math.min(4, columns - k * 4)}` }, RR.marked(t(GROUPS[k]))));
    }
    return out;
  };
  const cells = (value, columns, ring, extra = '') => Array.from({ length: columns }, (_, i) => {
    const place = columns - 1 - i, digit = value[value.length - 1 - place];
    const kind = extra + (Math.floor(place / 4) % 2 ? '.odd' : '') + (digit && ring && ring.has(place) ? '.ring' : '') + (digit ? '' : '.none');
    return h('i.pc-cell' + kind, null, digit || '');
  });
  function chart(spec, caption) {
    const columns = Math.max(...spec.rows.map(v => v.length)), ring = new Set(spec.ring || []), marks = spec.marks;
    const mark = r => h('span.pc-mark', null, marks[r] ? RR.art('lunar-' + marks[r]) : RR.icon('minus'));
    const rows = spec.rows.flatMap((v, r) => [marks ? mark(r) : null, ...cells(v, columns, ring, marks && !marks[r] ? '.limit' : '')]);
    const text = spec.rows.map(v => RR.pick(RR.numberPair(v))).join(', ');
    return h('figure.pc', null,
      h('div.pc-grid' + (marks ? '.marked' : ''), { 'aria-hidden': 'true', style: `--cols:${columns}` }, marks ? h('span') : null, heads(columns), rows),
      h('figcaption', null, h('span.sr', null, `${t('chartTitle')}: ${text}. `), caption));
  }
  function chartCaption(spec) {
    const [a, b] = spec.rows, ring = spec.ring || [];
    if (spec.compare && a.length !== b.length) return t('chartLengths', { a: a.length, b: b.length });
    if (spec.compare) return t('chartFirstPlace', { place: placeName(ring[0]) });
    return ring.length ? t('chartRing', { places: ring.map(placeName).reverse().join(', ') }) : '';
  }

  /* ---------- digits that fit ---------- */
  function digits(spec) {
    const fits = new Set(spec.fits);
    return h('figure.dg', null,
      h('div.dg-line', null, RR.inLanguages(spec.line)),
      h('div.dg-row', { 'aria-hidden': 'true' }, Array.from({ length: 10 }, (_, d) => h('span' + (fits.has(d) ? '.yes' : '.no'), null, h('b', null, String(d)), RR.icon(fits.has(d) ? 'check' : 'close')))),
      h('figcaption', null, t('digitsYesList', { list: spec.fits.join(', ') }) + '. ' + t('digitsCount', { count: fits.size })));
  }

  /* ---------- hops ---------- */
  function jumps(spec) {
    const all = spec.points.map((point, i) => ({ point, i })), last = all.length - 1;
    const long = all.length > 6; // keep the ends and the place that matters
    const shown = long ? all.filter(({ i }) => i < 2 || i > last - 2) : all;
    const list = h('ol.jp', null, shown.map(({ point, i }, k) => {
      const gap = k < shown.length - 1 && shown[k + 1].i !== i + 1;
      const hop = k < shown.length - 1 ? h('span.jp-hop' + (gap ? '.many' : ''), { 'aria-hidden': 'true' }, gap ? '···' : `${spec.op === '-' ? '\u2212' : spec.op}${RR.pick(spec.step)}`) : null;
      return h('li' + (i === spec.hole ? '.hole' : ''), null, inBoth(point, '.jp-num'), hop, gap ? h('span.sr', null, ` (${t('jumpGap')})`) : null);
    }));
    return h('figure.jumps', null, list, h('figcaption', null, spec.op === '×' ? t('jumpTimes') : t('jumpEach', { step: RR.pick(spec.step) })));
  }

  /* ---------- order of size: the moons do the moving, this is the same thing as a list for screen readers ---------- */
  function orderText(spec, q) {
    const rows = spec.rows.map(r => {
      const words = RR.pick({ ko: q.choices.ko[r.c], en: q.choices.en[r.c] }), value = RR.pick(RR.numberPair(r.v));
      return h('li', null, RR.marked(words + (spec.show && words !== value ? `: ${value}` : '') + (r.bad ? ` (${t('breaksRule')})` : '')));
    });
    return h('div.sr', null, h('p', null, `${t('revealTop')} \u2192 ${t('revealBottom')}`), h('ol', null, rows));
  }

  /* ---------- why the answer beats its nearest rival, in one line ---------- */
  function decisionText(reveal) {
    const d = RR.decision(reveal);
    if (!d) return null;
    const place = words => (words || '').split(',')[d.place], same = { x: d.x, y: d.y, sign: d.sign };
    return RR.sayPair(d.lengths ? 'decideLength' : 'decidePlace', {
      ko: { ...same, a: d.answer, b: d.rival, place: place(RR.uiKo.places || RR.ui.places) },
      en: { ...same, a: RR.commas(d.answer), b: RR.commas(d.rival), place: place(RR.ui.places) }
    });
  }

  RR.reveals = {
    heads, cells, decisionText,
    // what the report shows after an answer
    after(q) {
      const r = q.reveal, drawn = RR.angleArt.after(q);
      if (drawn || !r) return drawn;
      if (r.type === 'altitude') return orderText(r, q);
      if (r.type === 'chart') return chart(r, chartCaption(r));
      return r.type === 'digits' ? digits(r) : jumps(r);
    },
    // With the tip: the same chart for all the choices, in the order she sees them. No ring and no order of size.
    before(q, order) {
      const r = q.reveal;
      if (!r) return null;
      if (r.type === 'altitude') {
        const values = order.map(c => r.rows.find(row => row.c === c).v);
        return chart(r.rails ? { rows: [r.rails[0], ...values, r.rails[1]], marks: [0, 1, 2, 3, 4, 0] } : { rows: values, marks: [1, 2, 3, 4] }, '');
      }
      return r.type === 'chart' && r.compare && !r.sign ? chart({ rows: r.rows }, '') : null;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
