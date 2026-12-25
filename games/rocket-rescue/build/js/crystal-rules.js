/* Star crystals (Unit 2, Lessons 7 and 8): triangles and quadrilaterals whose corners are laid together. Pure rules: no drawing, no storage.
   q.crystal = the figure of the question: {
     points: the corners as [x, y], y downwards, the inside on the left of the way round,
     marks: what is written at each corner: a size such as "55°", ㉠, ㉡, or null,
     square: corners with the sign of a right angle, out: [corner, x, y] when the side that ends in this corner goes on to x, y, with ㉠ outside }
   q.reveal of type shards = the corners laid together after the answer: {
     sets: one figure or two, each { angles: whole degrees in the order of the corners,
       ask: the corners that are asked for (more than one: only their sum is), join: corners of which only the sum is known, wrong: a size that was measured wrongly },
     look: small, big or double (size makes no difference), cut (a triangle cut out of another), halves (a quadrilateral out of two triangles: then sets are those two),
     out: the question asks for the angle outside, beside the corner in ask, share: one of the two unknown corners is a multiple of the other, or so much bigger }
   q.reveal of type fits = four lists of angles to choose from: { whole: 180 or 360, sets: in the order of the choices } */
(function (g) {
  'use strict';
  const RR = g.RR = g.RR || {};
  const rad = a => a * Math.PI / 180, whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), sum = list => list.reduce((a, b) => a + b, 0);
  const LOOKS = ['small', 'big', 'double', 'cut', 'halves'], SIGNS = ['㉠', '㉡'];
  const turn = v => (v % 360 + 360) % 360;
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  const K = RR.crystals = {
    whole: corners => (corners - 2) * 180,
    heading: (a, b) => turn(Math.atan2(a[1] - b[1], b[0] - a[0]) * 180 / Math.PI), // anticlockwise from the right
    // the angle at each corner: from the side to the next corner, anticlockwise to the side to the one before
    measure: points => points.map((p, i) => turn(K.heading(p, points[(i + points.length - 1) % points.length]) - K.heading(p, points[(i + 1) % points.length]))),
    sides: points => points.map((p, i) => far(p, points[(i + 1) % points.length])),

    // A figure with exactly these angles, lying on its longest side. The longest side is 1. One triangle has them; of the quadrilaterals the most even one is taken
    shape(angles) {
      let points = null;
      const on = (p, a, r) => [p[0] + Math.cos(rad(a)) * r, p[1] - Math.sin(rad(a)) * r];
      if (angles.length === 3) points = [[0, 0], [1, 0], on([0, 0], angles[0], Math.sin(rad(angles[1])) / Math.sin(rad(angles[2])))];
      else {
        const [a, b, , d] = angles;
        let best = 0;
        for (let t = .15; t < 4; t += .01) {
          const p3 = on([0, 0], a, t), w = a + 180 + d, ux = Math.cos(rad(180 - b)), uy = -Math.sin(rad(180 - b)), vx = Math.cos(rad(w)), vy = -Math.sin(rad(w));
          const det = ux * -vy + vx * uy; // where the third and the fourth side meet
          if (Math.abs(det) < 1e-9) continue;
          const dx = p3[0] - 1, dy = p3[1], u = (dx * -vy + vx * dy) / det, v = (ux * dy - uy * dx) / det;
          if (!(u > 0 && v > 0)) continue;
          const found = [[0, 0], [1, 0], [1 + ux * u, uy * u], p3], s = K.sides(found), even = Math.min(...s) / Math.max(...s);
          if (even > best) { best = even; points = found; }
        }
      }
      const s = K.sides(points), long = s.indexOf(Math.max(...s)), tilt = K.heading(points[long], points[(long + 1) % points.length]), k = 1 / s[long];
      return points.map(([x, y]) => { const r = Math.hypot(x, y) * k, a = K.heading([0, 0], [x, y]) - tilt; return [Math.cos(rad(a)) * r, -Math.sin(rad(a)) * r]; });
    },

    // The order in which the corners are laid down: the known ones, those known together, the ones asked for
    // Returns groups { corners, size, ask }. A group of more than one corner is only known as a sum
    groups(set) {
      const ask = set.ask || [], join = set.join || [], one = i => ({ corners: [i], size: set.angles[i], ask: false });
      const together = (list, asked) => (list.length ? [{ corners: list, size: sum(list.map(i => set.angles[i])), ask: asked }] : []);
      return set.angles.map((v, i) => i).filter(i => !ask.includes(i) && !join.includes(i)).map(one).concat(together(join, false), together(ask, true));
    },
    // Where each corner goes, clockwise from the left: { corner, size, at: direction of its first side }
    lay(set) {
      let end = 180;
      return K.groups(set).flatMap(v => v.corners).map(corner => { const size = set.angles[corner]; end -= size; return { corner, size, at: end }; });
    },
    // the same for any list of sizes; gap: degrees left over (or, below 0, too many)
    pile(sizes, all) {
      let end = 180;
      return { shards: sizes.map((size, corner) => { end -= size; return { corner, size, at: end }; }), gap: all - sum(sizes) };
    },

    // null when the figure is sound and its angles are the ones of the reveal
    problem(q) {
      const c = q.crystal, r = q.reveal, n = c && Array.isArray(c.points) ? c.points.length : 0;
      if (!plain(c) || ![3, 4].includes(n) || !plain(r) || r.type !== 'shards' || !c.points.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && p.every(v => Math.abs(v) < 2000))) return 'shape';
      if (!Array.isArray(c.marks) || c.marks.length !== n || !c.marks.every(m => m === null || SIGNS.includes(m) || (typeof m === 'string' && /^\d{1,3}°$/.test(m)))) return 'shape';
      if (c.square !== undefined && (!Array.isArray(c.square) || !c.square.every(i => whole(i, 0, n - 1)))) return 'shape';
      if (c.out !== undefined && (!Array.isArray(c.out) || c.out.length !== 3 || !whole(c.out[0], 0, n - 1) || !c.out.every(Number.isFinite))) return 'shape';
      if ((c.out !== undefined) !== (r.out === true)) return 'shape';
      const angles = r.sets[0].angles, seen = K.measure(c.points);
      if (r.sets.length !== 1 || angles.length !== n || !seen.every((v, i) => Math.abs(v - angles[i]) < .15)) return 'answer';
      if (!c.marks.every((m, i) => m === null || SIGNS.includes(m) || parseInt(m, 10) === angles[i])) return 'answer';
      if ((c.square || []).some(i => angles[i] !== 90)) return 'answer';
      const signs = c.marks.map((m, i) => (SIGNS.includes(m) ? i : -1)).filter(i => i >= 0), ask = r.sets[0].ask || [];
      if (c.out ? signs.length || String(ask) !== String([c.out[0]]) : String(signs) !== String(ask)) return 'answer';
      // every corner that is not asked for can be read
      return angles.every((v, i) => ask.includes(i) || c.marks[i] || (c.square || []).includes(i)) ? null : 'answer';
    },
    // The figure in words: what is written at its corners, never more
    describe(c) {
      const sizes = c.marks.map((m, i) => ((c.square || []).includes(i) ? { ko: '직각', en: 'a right angle' } : m && { ko: m, en: m })).filter(Boolean);
      const v = lang => ({ list: sizes.map(m => m[lang]).join(', ') }), bits = [RR.sayPair(c.points.length === 3 ? 'crystalTriangle' : 'crystalQuad', { ko: v('ko'), en: v('en') })].concat(c.out ? RR.sayPair('crystalOut', { ko: {}, en: {} }) : []);
      return { ko: bits.map(b => b.ko).join(' '), en: bits.map(b => b.en).join(' ') };
    },

    REVEALS: {
      shards(r) {
        const flag = v => v === undefined || v === true;
        if (!Array.isArray(r.sets) || ![1, 2].includes(r.sets.length) || !flag(r.out) || !flag(r.share) || (r.look !== undefined && !LOOKS.includes(r.look)) || (r.look === 'halves') !== (r.sets.length === 2 && r.sets.every(s => plain(s) && s.ask === undefined))) return false;
        return r.sets.every(set => {
          if (!plain(set) || !Array.isArray(set.angles) || ![3, 4].includes(set.angles.length) || !set.angles.every(v => whole(v, 5, 175)) || sum(set.angles) !== K.whole(set.angles.length)) return false;
          const lists = [set.ask, set.join].filter(v => v !== undefined), all = lists.flat();
          if (!lists.every(v => Array.isArray(v) && v.length) || !all.every(i => whole(i, 0, set.angles.length - 1)) || new Set(all).size !== all.length) return false;
          return set.wrong === undefined || whole(set.wrong, 1, 179);
        }) && (!r.out || (r.sets.length === 1 && Array.isArray(r.sets[0].ask) && r.sets[0].ask.length === 1));
      },
      fits: r => [180, 360].includes(r.whole) && Array.isArray(r.sets) && r.sets.length === 4 && r.sets.every(v => Array.isArray(v) && v.length === r.whole / 180 + 2 && v.every(x => whole(x, 5, 175)))
    },
    // the size that the drawing leads to
    size(r) {
      const asked = r.sets.map(set => K.groups(set).filter(v => v.ask).map(v => v.size)[0]);
      if (r.look === 'halves') return 360;
      if (asked.every(v => v === undefined)) return r.sets.length === 1 ? K.whole(r.sets[0].angles.length) : -1;
      return r.out ? 180 - asked[0] : sum(asked);
    },
    revealAnswer(r, q) {
      const only = good => { const all = q.choices.ko.map((c, i) => (good(c, i) ? i : -1)).filter(i => i >= 0); return all.length === 1 ? all[0] : -1; };
      if (r.type === 'shards') return only(c => c === `${K.size(r)}°`);
      const can = !/될 수 없는/.test(q.question.ko);
      if (!r.sets.every((v, i) => q.choices.ko[i] === v.map(x => `${x}°`).join(', '))) return -1;
      return only((c, i) => (sum(r.sets[i]) === r.whole) === can);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
