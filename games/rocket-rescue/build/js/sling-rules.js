/* The angle slingshot: its maths and its measurements. Pure rules: no drawing, no storage.
   A question with a scene is played with the sling. scene = {
     kind: zero (one side on a 0), who (the same, with four readings), between (neither side on 0), three (three lines),
           fix (a reading from the wrong row), gap (how much bigger is one angle than another),
           dot (which of four dots on the rim finishes the angle; readings: the degrees of each from the red side),
           more (an angle is drawn already: how much more must it open), join and inside (two angles side by side, or one in the other),
           pick (which of four angles is acute, or obtuse), guess (estimate the angle drawn at the sling: the protractor has no numbers until the end),
           off (how far is the estimate from the measured angle; est: the estimate), back (from one estimate to the measured angle to another estimate),
           build (some equal angles of a set square, and a little more or less),
           fill (angles side by side on a straight line or in a right angle, one of them unknown: the arm starts at its side and must close the gap),
           overlap (two angles that partly lie on each other: how big is the shared part),
           corner (Lessons 7 and 8, an unknown corner of a triangle or a quadrilateral: whole is 180 or 360, parts are the known corners, and way says what is asked:
             left: what is left, pair: the two unknown corners together, out: the angle outside beside the unknown corner, on the straight line,
             same: two unknown corners of one size, times: one of them is `by` times the other, more: one is `by` degrees bigger; asked is the smaller one,
             both: the unknown corner of a triangle and that of a quadrilateral, whose known corners are `other`, together. said: a size that was measured wrongly),
     from, to: the side the arm starts from and the side with the tower, in degrees from the right-hand 0, anticlockwise,
     dir: 1 when the angle opens to the left, -1 to the right,
     parts: the two angles of join and inside, the first estimate and the measured angle of back, [one angle, how many, how much more or less] of build, the known angles of fill from the right, both angles and the whole of overlap, rays: every line drawn, step: degrees for one press, hidden: the tower is in the clouds, readings: one for each choice (who, dot, pick, guess),
     bare: the answer has to be worked out, so the protractor shows no numbers and marks until the hit or the second miss (Lessons 6 to 8),
     thing: what is opened and closed in join and inside (book, lid, scissors, ladder), list: four angles, of which join and inside use the biggest and the smallest }
   On the protractor a line at d degrees shows d on the inner row and 180 - d on the outer row. */
(function (g) {
  'use strict';
  const RR = g.RR = g.RR || {};
  const KINDS = ['zero', 'who', 'between', 'three', 'fix', 'gap', 'dot', 'more', 'join', 'inside', 'pick', 'guess', 'off', 'back', 'build', 'fill', 'overlap', 'corner'], CARDS = ['who', 'dot', 'pick', 'guess'], WIDER = ['more', 'off'];
  const BARE = ['join', 'inside', 'fill', 'overlap', 'corner'], THINGS = ['book', 'lid', 'scissors', 'ladder'], PARTS = ['join', 'inside', 'back', 'build', 'fill', 'overlap', 'corner'], WAYS = ['left', 'pair', 'out', 'same', 'times', 'more', 'both'];
  const total = list => list.reduce((x, y) => x + y, 0);
  const degree = v => Number.isInteger(v) && v >= 0 && v <= 180;
  const rad = a => a * Math.PI / 180;

  const S = RR.sling = {
    MAX: 180, START: 90, // the first press starts from a right angle: is it bigger or smaller?
    answer: scene => (scene.to - scene.from) * scene.dir,
    // four cards to pick from, instead of a number to set
    cards: scene => CARDS.includes(scene.kind),
    // her number is how much wider the arm must open, and the arm is open already
    wider: scene => WIDER.includes(scene.kind),
    // a tower in the clouds stays there until the hit or the second miss, and until then nothing is said about where a miss went (QA-33)
    secret: scene => !!scene.hidden && scene.kind !== 'dot',
    // where a shot with this number flies. An arm that is open already stops at the end of the protractor (A11Y-D06)
    angle: (scene, value) => (S.wider(scene) ? Math.min(180, scene.from + value) : scene.from + scene.dir * value),
    past: (scene, value) => S.wider(scene) && scene.from + value > 180,
    // which row to read: the one that has its 0 on the side the angle opens from
    row: scene => (scene.dir > 0 ? 'inner' : 'outer'),
    reads: d => ({ inner: d, outer: 180 - d }),
    evaluate(scene, value) {
      const answer = S.answer(scene);
      return { right: value === answer, gap: value - answer, mirror: value !== answer && value === 180 - answer, angle: S.angle(scene, value) };
    },
    // The tip after a first miss. Reading the wrong row gets its own tip where a side is on a 0. There, a number that is one mark
    // off gets one too: the row was right. Everything else gets the tip of the skill
    tip(q, value) {
      const { kind } = q.scene, r = value === null ? null : S.evaluate(q.scene, value);
      if (r && kind === 'dot') return 'dotTip';
      if (r && q.scene.bare) return S.slip(q.scene, value) || q.nudge;
      if (r && S.past(q.scene, value)) return kind === 'off' ? 'offPast' : 'morePast';
      if (!r || !['zero', 'who', 'fix'].includes(kind)) return q.nudge;
      if (r.mirror) return 'slingMirror';
      return kind !== 'fix' && Math.abs(r.gap) <= 10 ? 'slingNear' : q.nudge;
    },
    // Lessons 6 to 8, answers that are worked out: the mistake behind a number, when it can only be that one. The key of its tip, or null
    slip(scene, value) {
      const { kind, parts } = scene, [a, b] = parts;
      if (kind === 'corner') return S.cornerSlip(scene, value);
      if (kind === 'fill') {
        const known = parts.reduce((x, y) => x + y), whole = scene.rays[scene.rays.length - 1];
        if (whole === 90) return value === 180 - known ? 'tipSquare' : value === known ? 'tipKnown' : null;
        if (value === Math.abs(90 - known)) return 'tipStraight';
        if (parts.length === 1) return value === known ? 'tipKnown' : null;
        return value === known ? 'tipAddedOnly' : parts.some(p => value === whole - p) ? 'tipOneLeft' : parts.includes(value) ? 'tipKnown' : null;
      }
      if (kind === 'overlap') return [a, b].some(p => value === parts[2] - p) ? 'tipRest' : value === a + b ? 'tipTwice' : null;
      return kind === 'join' ? (value === Math.abs(a - b) ? 'tipTaken' : null) : value === a + b ? 'tipAdded' : null;
    },
    // An unknown corner: what the known ones leave, and the size that is asked for
    cornerLeft: s => s.whole - total(s.parts),
    corner(s) {
      const left = S.cornerLeft(s);
      return { left, pair: left, out: 180 - left, same: left / 2, times: left / (1 + s.by), more: (left - s.by) / 2, both: left + 360 - total(s.other || []) }[s.way];
    },
    // The angles that stand beside hers on the protractor once it is known: the rest of the straight line, or for two figures the two angles that make hers
    beside(s) {
      const left = S.cornerLeft(s), n = S.answer(s);
      if (s.way === 'both') return [left, n - left];
      if (s.way === 'out') return [left];
      return s.whole === 360 ? [] : s.way === 'left' || s.way === 'pair' ? s.parts : s.parts.concat(left - n);
    },
    cornerSlip(s, value) {
      const { parts, whole, way } = s, known = total(parts), left = whole - known, quad = whole === 360;
      if (s.said === value) return 'tipSaid';
      if (way === 'both') return value === left || value === S.answer(s) - left ? 'tipOneFigure' : value === Math.abs(S.answer(s) - 2 * left) ? 'tipTaken' : null;
      if (way === 'out' && value === left) return 'tipInside';
      if (way === 'pair') return value * 2 === left ? 'tipPairHalf' : parts.includes(value) ? 'tipKnownCorner' : null;
      if (value === left) return way === 'same' ? 'tipShareSame' : 'tipShare';
      if (way === 'times' && value === s.by * S.answer(s) || way === 'more' && value === S.answer(s) + s.by) return 'tipSmaller';
      if (way === 'times' && value * 2 === left) return 'tipNotSame';
      if (way === 'more' && value * 2 === left) return 'tipDifference';
      if (parts.length > 1 && value === known) return quad ? 'tipStopTurn' : 'tipStopLine';
      if (quad && (value === Math.abs(180 - known) || (way === 'out' && value === 180 - Math.abs(180 - known)))) return 'tipHalfTurn';
      if (parts.includes(90) && parts.some((p, i) => p === 90 && value === whole - known + 90)) return 'tipSquareToo';
      if (parts.length > 1 && parts.some(p => value === left + p)) return 'tipOneCorner'; // one corner forgotten
      return parts.includes(value) ? 'tipKnownCorner' : null;
    },
    // Which side of the tower a missed shot passed: what a sighted child sees. Never by how much
    passed: (scene, value) => (scene.kind === 'fill' ? (value > S.answer(scene) ? 'fillOver' : 'fillUnder') : scene.kind === 'guess' ? (value > S.answer(scene) ? 'guessOver' : 'guessUnder') : value > S.answer(scene) ? 'shotOver' : 'shotUnder'),

    // null when the scene is sound and leads to the marked answer, otherwise what is wrong
    problem(q) {
      const s = q.scene, plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
      if (!plain(s) || !KINDS.includes(s.kind) || !degree(s.from) || !degree(s.to) || ![1, -1].includes(s.dir)) return 'shape';
      if (![1, 5].includes(s.step) || !Array.isArray(s.rays) || !s.rays.length || !s.rays.every(degree) || !s.rays.includes(s.from)) return 'shape';
      if (s.hidden !== undefined && s.hidden !== true) return 'shape';
      if (s.hidden ? s.rays.includes(s.to) : !s.rays.includes(s.to)) return 'shape';
      const answer = S.answer(s), said = q.choices.ko.map(c => (/^(\d{1,3})°$/.test(c) ? Number(c.slice(0, -1)) : null));
      if (['pick', 'guess'].includes(s.kind) && String(s.readings) !== String(said)) return 'readings'; // the cards show the choices themselves
      if (answer <= 0 || answer % s.step) return 'answer';
      if (s.kind === 'dot' && (![0, 180].includes(s.from) || !s.hidden || !q.choices.ko.every(c => /^[①②③④]$/.test(c)))) return 'shape';
      if (s.kind === 'more' && !s.rays.includes(0)) return 'shape';
      if (['pick', 'back', 'build'].includes(s.kind) && (s.from !== 0 || s.dir !== 1 || !s.hidden)) return 'shape';
      if (s.kind === 'pick' && (!Array.isArray(s.readings) || RR.angles.name(s.to) === 'right' || s.readings.filter(v => RR.angles.name(v) === RR.angles.name(s.to)).length !== 1)) return 'answer';
      if (s.kind === 'guess' && (s.hidden || s.dir !== 1 || s.rays.length !== 2 || s.from + 90 > 180)) return 'shape';
      if (s.kind === 'off' ? s.dir !== 1 || !s.hidden || ![s.from, s.to].includes(s.est) : s.est !== undefined) return 'shape';
      if (s.kind === 'back') {
        if (!Array.isArray(s.parts) || s.parts.length !== 2 || !s.parts.every(degree) || !(s.parts[0] < s.parts[1] && s.parts[1] < s.to)) return 'shape';
      } else if (s.kind === 'build') {
        const [one, times, extra] = Array.isArray(s.parts) && s.parts.length === 3 && s.parts.every(Number.isInteger) ? s.parts : [];
        if (![30, 45, 60, 90].includes(one) || !(times > 1) || one * times > 180 || !extra || Math.abs(extra) >= one || s.to !== one * times + extra) return 'shape';
      } else if (s.kind === 'join' || s.kind === 'inside') {
        const p = s.parts;
        if (!Array.isArray(p) || p.length !== 2 || !p.every(v => degree(v) && v > 0) || s.from !== 0 || s.to !== (s.kind === 'join' ? p[0] + p[1] : p[0] - p[1])) return 'shape';
      } else if (s.kind === 'fill') {
        const at = s.rays.indexOf(s.from), gaps = s.rays.slice(1).map((v, i) => v - s.rays[i]);
        if (s.hidden || s.dir !== 1 || s.rays[0] !== 0 || ![90, 180].includes(s.rays[s.rays.length - 1]) || ![3, 4].includes(s.rays.length) || !gaps.every(v => v > 0)) return 'shape';
        if (s.rays[at + 1] !== s.to || String(s.parts) !== String(gaps.filter((v, i) => i !== at))) return 'shape';
      } else if (s.kind === 'overlap') {
        const p = s.parts;
        if (!Array.isArray(p) || p.length !== 3 || !p.every(degree) || s.from !== 0 || s.dir !== 1 || !s.hidden || p[0] >= p[2] || p[1] >= p[2] || s.to !== p[0] + p[1] - p[2]) return 'shape';
      }
      if (s.kind === 'corner') {
        const some = v => Array.isArray(v) && v.length > 0 && v.length < 4 && v.every(x => degree(x) && x > 0), n = s.whole / 180 + 2;
        if (![180, 360].includes(s.whole) || !WAYS.includes(s.way) || !some(s.parts) || s.from !== 0 || s.dir !== 1 || !s.hidden) return 'shape';
        if (s.parts.length !== (['left', 'out', 'both'].includes(s.way) ? n - 1 : n - 2)) return 'shape';
        if (['times', 'more'].includes(s.way) ? !(Number.isInteger(s.by) && s.by > 1 && s.by < 180) : s.by !== undefined) return 'shape';
        if (s.way === 'both' ? s.whole !== 180 || !some(s.other) || s.other.length !== 3 : s.other !== undefined) return 'shape';
        if (s.said !== undefined && (!degree(s.said) || s.way !== 'left')) return 'shape';
        if (S.corner(s) !== s.to || S.cornerLeft(s) <= 0) return 'answer';
      } else if (['whole', 'way', 'by', 'other', 'said'].some(k => s[k] !== undefined)) return 'shape';
      if (s.parts !== undefined && !PARTS.includes(s.kind)) return 'shape';
      if (s.bare !== undefined ? s.bare !== true || !BARE.includes(s.kind) : ['fill', 'overlap', 'corner'].includes(s.kind)) return 'shape';
      if (s.thing !== undefined && (!THINGS.includes(s.thing) || !s.bare || !['join', 'inside'].includes(s.kind))) return 'shape';
      if (s.list !== undefined && (!s.bare || !['join', 'inside'].includes(s.kind) || !Array.isArray(s.list) || s.list.length !== 4 || !s.list.every(degree) || Math.max(...s.list) !== s.parts[0] || Math.min(...s.list) !== s.parts[1])) return 'shape';
      const list = S.cards(s) ? s.readings : said;
      if (!Array.isArray(list) || list.length !== 4 || !list.every(v => (S.cards(s) ? degree(v) : Number.isInteger(v) && v < 360)) /* a wrong choice may be past 180° */ || new Set(list).size !== 4) return 'readings';
      return list[q.answer] === answer ? null : 'answer';
    },

    // What a sighted child sees, in words. It names the marks, never the answer
    describe(scene, open = false, choices) {
      if (scene.kind === 'dot') return S.describeDots(scene, choices);
      if (scene.kind === 'guess') return S.describeGuess(scene, open);
      if (scene.kind === 'off') {
        const v = { e: scene.est, m: scene.est === scene.to ? scene.from : scene.to, from: scene.from, n: S.answer(scene) };
        return RR.sayPair(open ? 'sceneOffOpen' : 'sceneOff', { ko: v, en: v });
      }
      if (scene.kind === 'fill') return S.describeFill(scene, open);
      if (scene.bare && !open) return RR.sayPair('sceneBare', { ko: {}, en: {} });
      if (scene.kind === 'more' && !open) return RR.sayPair('sceneMore', { ko: { from: scene.from }, en: { from: scene.from } });
      const other = scene.rays.filter(r => r !== scene.from), a = S.reads(scene.from), b = S.reads(open ? scene.to : other.length ? scene.to : scene.from);
      const marks = { i1: a.inner, o1: a.outer, i2: b.inner, o2: b.outer };
      const key = scene.hidden && !open ? (scene.kind === 'gap' ? 'sceneCloudGap' : 'sceneCloud')
        : scene.kind === 'three' ? 'sceneThree' : scene.from === 0 ? 'sceneRight' : scene.from === 180 ? 'sceneLeft' : 'sceneBetween';
      const words = RR.sayPair(key, { ko: marks, en: marks });
      if (!open || !(scene.parts || scene.kind === 'pick')) return words;
      if (scene.kind === 'corner') {
        const near = S.beside(scene), v = { list: near.map(a => `${a}°`).join(', '), a: near[0], b: near[1], n: scene.to }, more = RR.sayPair(scene.way === 'both' ? 'sceneJoined' : near.length ? 'sceneCornerLine' : 'sceneCornerTurn', { ko: v, en: v });
        return { ko: `${words.ko} ${more.ko}`, en: `${words.en} ${more.en}` };
      }
      const [a1, b1, x = 0] = scene.parts || [], values = { a: a1, b: b1, n: scene.to, x: Math.abs(x), w: x };
      const more = RR.sayPair({ join: 'sceneJoined', inside: 'sceneInside', pick: 'sceneZones', overlap: 'sceneOverlap', back: 'sceneBack', build: x > 0 ? 'sceneBuildMore' : 'sceneBuildLess' }[scene.kind], { ko: values, en: values });
      return { ko: `${words.ko} ${more.ko}`, en: `${words.en} ${more.en}` };
    },
    // The angles side by side, from the right, with the sign of the unknown one in its place
    describeFill(scene, open) {
      const at = scene.rays.indexOf(scene.from), list = scene.parts.map(v => `${v}°`);
      list.splice(at, 0, '㉠');
      const v = { list: list.join(', '), n: S.answer(scene) }, bits = [scene.rays[scene.rays.length - 1] === 90 ? 'sceneFillSquare' : 'sceneFillLine', open ? 'sceneFillOpen' : 'sceneFillStart'].map(key => RR.sayPair(key, { ko: v, en: v }));
      return { ko: bits.map(b => b.ko).join(' '), en: bits.map(b => b.en).join(' ') };
    },
    // The angle to estimate, as on a clock face: no degrees until the numbers are back on the protractor
    describeGuess(scene, open) {
      const v = { m1: RR.angles.mark(scene.from), m2: RR.angles.mark(scene.to), n: S.answer(scene) };
      const bits = ['clockIntro', 'sceneGuess'].concat(open ? 'sceneGuessOpen' : []).map(key => RR.sayPair(key, { ko: v, en: v }));
      return { ko: bits.map(b => b.ko).join(' '), en: bits.map(b => b.en).join(' ') };
    },
    // Dots 1 to 4 in counting order, always the inner number first, and never which row starts at 0
    describeDots(scene, choices) {
      const bits = [RR.sayPair(scene.from ? 'dotsLeft' : 'dotsRight', { ko: {}, en: {} })].concat(S.dots(scene, choices).map(d => {
        const v = { n: d.n, inner: d.at, outer: 180 - d.at };
        return RR.sayPair('dotAt', { ko: v, en: v });
      }));
      return { ko: bits.map(b => b.ko).join(' '), en: bits.map(b => b.en).join(' ') };
    },
    // { n: 1 to 4, at: degrees from the right-hand 0, value: degrees from the red side }
    dots: (scene, choices) => scene.readings.map((value, i) => ({ n: '①②③④'.indexOf(choices[i]) + 1, at: scene.from + scene.dir * value, value })).sort((p, q) => p.n - q.n)
  };

  /* ---------- where everything goes ----------
     Tower sizes are in block units (one grid step is 20). A tower stands on its foot (x, y) and is drawn s pixels to a unit. */
  const HALF = 97, CAGE = 130, STOREY = 140, PIRATE = 130, CAPTAIN = 236;
  S.UNITS = { CAGE, STOREY, PIRATE, CAPTAIN };
  S.towerHeight = (storeys, captain) => 70 + STOREY * storeys + (captain ? CAPTAIN * .93 : PIRATE * 1.1) - 6;
  const boxAt = (x, y, s, h) => ({ l: x - HALF * s, r: x + HALF * s, t: y - h * s, b: y - 6 * s });
  // from the protractor's centre to the nearest point of a box
  S.boxDistance = (box, x, y) => Math.hypot(Math.max(box.l - x, 0, x - box.r), Math.max(box.t - y, 0, y - box.b));

  // The tower as close to the rim as it can stand without touching it. The line of the angle points at its lowest cage
  function stand(cx, cy, R, to, s, h) {
    const ux = Math.cos(rad(to)), uy = Math.sin(rad(to));
    for (let reach = R + 8; reach < R + 500; reach += 2) {
      const x = cx + ux * reach, y = cy - uy * reach + CAGE * s, box = boxAt(x, y, s, h);
      if (S.boxDistance(box, cx, cy) >= R + 5) return { x, y, s, h, reach, box };
    }
    return null;
  }

  /* W, H: size of the scene in px. Returns the protractor (cx, cy, R, number size), the sling and the tower.
     The protractor is as large as the scene allows; a tower low at the side moves it a little to the other side.
     A hidden tower must not be given away by that, so then the place is the same for every answer. */
  // dots: no tower yet, only the protractor, as wide as the dots and their badges allow
  S.layout = ({ W, H, scene, storeys = 1, captain = false, dots = false, badge = 24 }) => {
    if (dots) {
      const room = badge / 2 + (badge > 24 ? 17 : 14), sizeOf = R => ({ sw: R * .835, font: Math.max(12, R * .072) });
      let R = Math.max(110, Math.min(330, W / 2 - room - 2));
      while (R > 110 && R + room + 2 + sizeOf(R).sw * .5 + 2 > H) R -= 1;
      const { sw, font } = sizeOf(R), cy = H - sw * .5 - 2;
      return { R, sw, cy, font, cx: W / 2, W, H, badge, tower: { x: W / 2, y: -900, s: .3, h: 0, reach: R, box: { l: 0, r: 0, t: -999, b: -998 } }, narrow: R < 140 ? .64 : R / font < 13 ? .75 : .84, tight: R < 140 ? .84 : 1, outer: R - font * 1.8, inner: R - font * 3.4, wedge: R - font * 4.55 };
    }
    const h = S.towerHeight(storeys, captain), { to } = scene, hidden = scene.hidden && scene.kind !== 'dot', side = hidden || to === 90 ? 0 : to < 90 ? 1 : -1;
    const spread = hidden ? [15, 90, 165] : [to];
    const top = Math.min(330, W / 2 - 9);
    const edge = scene.kind === 'dot' ? 7 : 2; // some islands are a little wider than the tower on them
    const sizes = (R, least) => { const out = [], most = Math.min(captain ? .62 : .66, R * .00195); for (let s = most; s > least; s -= .015) out.push(s); return out.length ? out : [least]; };
    const frame = R => { const sw = R * .835; return { R, sw, cy: H - sw * .5 - 2, font: Math.max(12, R * .072) }; };
    const fits = (f, cx, s, angle) => {
      const p = stand(cx, f.cy, f.R, angle, s, h);
      return p && p.box.l >= edge && p.box.r <= W - edge && p.box.t >= 3 ? p : null;
    };
    const tries = captain ? [[146, .2], [130, .15], [100, .1], [70, .08]] : [[146, .27], [130, .22], [100, .18], [70, .12]];
    if (hidden && !captain) tries.unshift([150, .18], [140, .17]);
    for (const [low, least] of tries) {
      for (let R = Math.max(top, low); R >= low; R -= 2) {
        if (R > top + .1 && R > 70) break;
        const f = frame(R), free = Math.max(0, W / 2 - R - 7);
        for (const k of side ? [0, .35, .7, 1] : [0]) {
          const cx = W / 2 - side * free * k;
          for (const s of sizes(R, captain ? least : hidden ? least : Math.max(least, R * .0016))) {
            if (!spread.every(a => fits(f, cx, s, a))) continue;
            let tower = fits(f, cx, s, to);
            for (let z = s - .01; hidden && !tower && z > .08; z -= .01) tower = fits(f, cx, z, to); // very low at the side: a smaller tower, never another place
            if (tower) return { ...f, cx, W, H, tower, narrow: R / f.font < 13 ? .75 : .84, outer: R - f.font * 1.8, inner: R - f.font * 3.4, wedge: R - f.font * 4.55 };
          }
        }
      }
    }
    // a scene too small for all of it: keep the protractor and let the tower be cut off
    const f = frame(Math.max(60, Math.min(top, H * .55)));
    return { ...f, cx: W / 2, W, H, tower: stand(W / 2, f.cy, f.R, to, .15, h), narrow: .75, outer: f.R - f.font * 1.8, inner: f.R - f.font * 3.4, wedge: f.R - f.font * 4.55 };
  };
  S.point = (L, angle, r) => ({ x: L.cx + Math.cos(rad(angle)) * r, y: L.cy - Math.sin(rad(angle)) * r });
  // how far a line can go before it leaves the scene, with a margin
  S.edge = (L, angle, margin = 0) => {
    const ux = Math.cos(rad(angle)), uy = -Math.sin(rad(angle)), far = [];
    if (ux > 1e-6) far.push((L.W - margin - L.cx) / ux);
    if (ux < -1e-6) far.push((margin - L.cx) / ux);
    if (uy < -1e-6) far.push((margin - L.cy) / uy);
    if (uy > 1e-6) far.push((L.H - margin - L.cy) / uy);
    return Math.min(...far);
  };
  const meets = (a, b, gap = 3) => a.l < b.r + gap && b.l < a.r + gap && a.t < b.b + gap && b.t < a.b + gap;
  // A place just outside the rim for a small label of w by h, clear of the boxes in `avoid`
  S.tagSpot = (L, angle, w, h, avoid) => {
    const box = (x, y) => ({ l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2 });
    let best = null;
    for (let turn = 0; turn <= 130; turn += 2) for (const sign of turn ? [1, -1] : [1]) for (let out = 4; out < 130; out += 6) {
      const p = S.point(L, angle + sign * turn, L.R + out), b = box(p.x, p.y), cost = turn * 2.2 + out * .5;
      if (best && cost >= best.cost) continue;
      if (b.l < 3 || b.r > L.W - 3 || b.t < 3 || b.b > L.cy + L.font * .7) continue;
      if (S.boxDistance(b, L.cx, L.cy) < L.R + 3 || avoid.some(o => meets(o, b))) continue;
      best = { x: p.x, y: p.y, box: b, cost };
    }
    if (best) return best;
    const p = S.point(L, angle, L.R + h), x = Math.min(L.W - w / 2 - 3, Math.max(w / 2 + 3, p.x)), y = Math.max(h / 2 + 3, Math.min(L.cy, p.y));
    return { x, y, box: box(x, y), cost: 999 };
  };
  // The same for a line that runs down into the sand: beside it, below the protractor
  S.sandSpot = (L, angle, w, h, avoid) => {
    const box = (x, y) => ({ l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2 }), low = L.cy + L.font * .8 + 3;
    let best = null;
    for (let y = low + h / 2; y <= L.H - 5 - h / 2; y += 3) for (let x = w / 2 + 3; x <= L.W - w / 2 - 3; x += 4) {
      const ux = Math.cos(rad(angle)), uy = -Math.sin(rad(angle)), dx = x - L.cx, dy = y - L.cy;
      const along = dx * ux + dy * uy, aside = Math.abs(dx * uy - dy * ux), cost = aside + Math.max(0, L.sw * .45 - along) * 3 + Math.max(0, along - L.R) * .3 + (along < 0 ? L.W : 0); // on the other side of the sling only when nothing else is free
      if ((best && cost >= best.cost) || avoid.some(o => meets(o, box(x, y)))) continue;
      best = { x, y, box: box(x, y), cost };
    }
    return best || S.tagSpot(L, angle < 0 ? 0 : 180, w, h, avoid); // no room down there: outside the rim, on that side
  };
  // A place for a word from someone at (x, y): near, but clear of the whole protractor and of the boxes in `avoid`. null when there is none
  S.speechSpot = (L, x, y, w, h, avoid) => {
    let best = null;
    for (let cy = h / 2 + 4; cy <= L.cy; cy += 4) for (let cx = w / 2 + 4; cx <= L.W - w / 2 - 4; cx += 4) {
      const cost = Math.hypot(cx - x, (cy - y) * 1.3), b = { l: cx - w / 2, r: cx + w / 2, t: cy - h / 2, b: cy + h / 2 };
      if ((best && cost >= best.cost) || S.boxDistance(b, L.cx, L.cy) < L.R + 3 || avoid.some(o => meets(o, b))) continue;
      best = { x: cx, y: cy, box: b, cost };
    }
    return best;
  };
})(typeof window !== 'undefined' ? window : globalThis);
