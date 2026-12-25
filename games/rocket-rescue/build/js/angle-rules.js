/* Angles to compare: the four pictures ①②③④, and what the drawings after an answer show. Pure rules: no drawing, no storage.
   q.angles = { goal: max, min, second, over, under (than a right angle), order (biggest first) or size, size (only with size),
     items: four angles in the order ①②③④, each { a: [direction, length], b: [direction, length] } }
   Directions are in degrees anticlockwise from the right. b always comes after a, less than half a turn on. Lengths are those of the file. */
(function (g) {
  'use strict';
  const RR = g.RR = g.RR || {};
  const LABELS = '①②③④', GOALS = ['max', 'min', 'second', 'over', 'under', 'order', 'size'];
  const LENGTHS = { 55: 'lenShort', 75: 'lenMiddle', 95: 'lenLong' };
  const rad = a => a * Math.PI / 180;
  const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);

  const A = RR.angles = {
    LABELS, AREA: [200, 150], BODY: { r: 34, back: 15 }, ARC: 20, // sizes in the units of the file
    label: text => { const at = LABELS.indexOf(String(text).trim()); return String(text).trim().length === 1 ? at : -1; },
    size: item => (item.b[0] - item.a[0] + 360) % 360,
    order: items => [0, 1, 2, 3].sort((p, q) => A.size(items[q]) - A.size(items[p])), // biggest first
    // the places (0 to 3) that fit the question
    right({ goal, items, size }) {
      const order = A.order(items), all = [0, 1, 2, 3], of = i => A.size(items[i]);
      if (goal === 'max') return all.filter(i => of(i) === of(order[0]));
      if (goal === 'min') return all.filter(i => of(i) === of(order[3]));
      if (goal === 'second') return of(order[0]) > of(order[1]) ? all.filter(i => of(i) === of(order[1])) : [];
      if (goal === 'over') return all.filter(i => of(i) > 90);
      if (goal === 'under') return all.filter(i => of(i) < 90);
      return goal === 'size' ? all.filter(i => of(i) === size) : [];
    },
    // null when the four angles are sound and lead to the marked answer, otherwise what is wrong
    problem(q) {
      const s = q.angles;
      const side = v => Array.isArray(v) && v.length === 2 && whole(v[0], 0, 359) && whole(v[1], 40, 100);
      if (!plain(s) || !GOALS.includes(s.goal) || !Array.isArray(s.items) || s.items.length !== 4) return 'shape';
      if (!s.items.every(v => plain(v) && side(v.a) && side(v.b) && A.size(v) >= 10 && A.size(v) <= 170)) return 'shape';
      if ((s.goal === 'size') !== whole(s.size, 1, 179)) return 'shape';
      if (s.goal === 'order') {
        const order = A.order(s.items), said = order.map(i => LABELS[i]).join(', ');
        if (new Set(s.items.map(A.size)).size !== 4) return 'answer';
        return ['ko', 'en'].every(lang => q.choices[lang][q.answer] === said) ? null : 'answer';
      }
      const places = q.choices.ko.map(A.label), fits = A.right(s);
      if (places.includes(-1) || new Set(places).size !== 4) return 'shape';
      return fits.length === 1 && fits[0] === places[q.answer] ? null : 'answer';
    },

    /* ---------- in words: where each side points on a clock face, never how far they open ---------- */
    mark: direction => (15 - Math.floor(Math.round(direction) / 6 + .5) + 60) % 60,
    // one entry in both languages for each picture. kind: 'muncher' or 'drawing'
    describe(items, kind) {
      const words = lang => key => (lang === 'ko' ? RR.uiKo[key] || RR.ui[key] : RR.ui[key]);
      return items.map((v, i) => {
        const say = lang => ({ n: i + 1, m1: A.mark(v.a[0]), m2: A.mark(v.b[0]), l1: words(lang)(LENGTHS[v.a[1]] || LENGTHS[75]), l2: words(lang)(LENGTHS[v.b[1]] || LENGTHS[75]) });
        return RR.sayPair(kind === 'drawing' ? 'clockDrawing' : 'clockMuncher', { ko: say('ko'), en: say('en') });
      });
    },
    kind: spec => (spec.goal === 'size' ? 'drawing' : 'muncher'),

    /* ---------- places ---------- */
    // Where the corner stands in the drawing area so that the angle and its Muncher are in the middle. The scale is the same for all
    corner(item) {
      const size = A.size(item), back = rad(item.a[0] + size / 2 + 180), { r, back: d } = A.BODY;
      const ends = [item.a, item.b].map(([a, l]) => [Math.cos(rad(a)) * l, -Math.sin(rad(a)) * l]);
      const cx = Math.cos(back) * d, cy = -Math.sin(back) * d;
      const xs = [cx - r, cx + r, ...ends.map(e => e[0])], ys = [cy - r, cy + r, ...ends.map(e => e[1])];
      const l = Math.min(...xs), rr = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
      return { x: A.AREA[0] / 2 - (l + rr) / 2, y: A.AREA[1] / 2 - (t + b) / 2, w: rr - l, h: b - t };
    },
    // All four on one corner and one side. k: pixels for one unit. Badges stand at the end of each moving side; one that would
    // touch another moves out along its own line. Returns the corner at 0, 0, y downwards
    overlap(items, k, badge = 24) {
      const out = [];
      A.order(items).slice().reverse().map(i => ({ i, a: A.size(items[i]), l: items[i].b[1] * k })).sort((p, q) => p.l - q.l).forEach(v => {
        const at = d => ({ x: Math.cos(rad(v.a)) * d, y: -Math.sin(rad(v.a)) * d });
        let d = v.l + badge / 2 + 3, p = at(d);
        while (out.some(o => Math.hypot(o.x - p.x, o.y - p.y) < badge + 2)) { d += 2; p = at(d); }
        out.push({ i: v.i, angle: v.a, end: at(v.l), d, l: v.l, x: p.x, y: p.y });
      });
      return out.sort((p, q) => p.i - q.i);
    },

    /* ---------- drawings after an answer to a question in words ----------
       fans: pieces of the two fans; clocks: hours in the order of the choices; pair: [side in cm, pieces] of A and B;
       count: small angles joined, how many make one group; steps: the step that comes next (1 to 3, counting from 0) */
    HOUR_STEPS: hour => Math.min(hour % 12, 12 - hour % 12),
    REVEALS: {
      fans: r => Array.isArray(r.pieces) && r.pieces.length === 2 && r.pieces.every(v => whole(v, 1, 11)),
      clocks: r => Array.isArray(r.hours) && r.hours.length === 4 && r.hours.every(v => whole(v, 1, 12)) && ['max', 'min'].includes(r.goal),
      pair: r => [r.a, r.b].every(v => Array.isArray(v) && whole(v[0], 1, 30) && whole(v[1], 1, 11)),
      count: r => whole(r.small, 2, 8) && whole(r.group, 1, r.small),
      steps: r => whole(r.size, 1, 179) && whole(r.next, 1, 3)
    },
    // The place of the choice that the drawing leads to. -1: none, or more than one
    revealAnswer(r, q) {
      const ko = q.choices.ko, only = list => (list.length === 1 ? list[0] : -1), find = good => only([0, 1, 2, 3].filter(i => good(ko[i])));
      const bigger = (a, b) => (a === b ? '두 각의 크기는 같아요' : a > b ? '가' : '나');
      if (r.type === 'fans') {
        const [a, b] = r.pieces;
        return find(c => c === (a === b ? bigger(a, b) : `${bigger(a, b)}가 조각 ${Math.abs(a - b)}개만큼 더 커요`));
      }
      if (r.type === 'clocks') {
        const steps = r.hours.map(A.HOUR_STEPS), best = Math[r.goal](...steps);
        return r.hours.every((hour, i) => ko[i] === `${hour}시`) ? only([0, 1, 2, 3].filter(i => steps[i] === best)) : -1;
      }
      if (r.type === 'pair') { const [a, b] = [r.a[1], r.b[1]]; return find(c => c === (a === b ? bigger(a, b) : `${bigger(a, b)}가 더 큰 각이에요`)); }
      if (r.type === 'count') return find(c => c === `${r.small - r.group + 1}개`);
      return find(c => c === [null, '각도기의 중심과 꼭짓점, 밑금과 변을 맞추어요', `${r.size}°가 되는 눈금에 점을 찍어요`, '점과 꼭짓점을 이어요'][r.next]);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
