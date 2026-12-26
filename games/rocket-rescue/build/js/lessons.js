/* Lesson files made by tools/import-lessons.mjs: checking them, and looking things up in them. No drawing here. */
(function (g) {
  'use strict';
  const RR = g.RR = g.RR || {};
  const LEVELS = { 1: 4, 2: 4, 3: 2 }; // questions of each level in one flight
  const DIGITS = /^\d{1,20}$/;
  const isGroup = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const hasText = v => typeof v === 'string' && !!v.trim();
  const isPair = v => isGroup(v) && hasText(v.ko) && hasText(v.en);
  const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

  // Pictures are only ever shown through <img>, which runs nothing. Before that, only the drawing parts that the lesson
  // pictures really use are let in: everything not on this list is refused.
  const PAINT = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'];
  const WORDS = ['font-family', 'font-size', 'font-weight', 'text-anchor'];
  const DRAWING = {
    svg: ['xmlns', 'viewBox', 'width', 'height', ...WORDS, ...PAINT], rect: ['x', 'y', 'width', 'height', 'rx', ...PAINT], path: ['d', ...PAINT],
    circle: ['cx', 'cy', 'r', ...PAINT], polygon: ['points', ...PAINT], polyline: ['points', ...PAINT], text: ['x', 'y', 'paint-order', ...WORDS, ...PAINT]
  };
  const PLAIN_VALUE = /^[\w\s.,#%()'\-]*$/;
  RR.safeSvg = s => {
    if (typeof s !== 'string' || !/^<svg[\s>]/.test(s) || !/<\/svg>\s*$/.test(s)) return false;
    let fine = true;
    const rest = s.replace(/<(\/?)([\w:-]+)((?:\s+[\w:-]+="[^"<>]*")*)\s*(\/?)>/g, (tag, closing, name, attributes) => {
      const allowed = Object.prototype.hasOwnProperty.call(DRAWING, name) ? DRAWING[name] : null;
      if (!allowed || (closing && attributes)) fine = false;
      else for (const [, key, value] of attributes.matchAll(/([\w:-]+)="([^"]*)"/g)) {
        const plain = key === 'xmlns' ? value === 'http://www.w3.org/2000/svg' : PLAIN_VALUE.test(value) && !/url\s*\(/i.test(value);
        if (!allowed.includes(key) || !plain) fine = false;
      }
      return '';
    });
    return fine && !/[<>&]/.test(rest); // only words are left
  };

  const REVEALS = {
    altitude(r) {
      const chosen = Array.isArray(r.rows) ? r.rows.map(row => row && row.c) : [];
      if (chosen.length !== 4 || new Set(chosen).size !== 4 || !chosen.every(c => whole(c, 0, 3))) return false;
      if (!r.rows.every(row => DIGITS.test(row.v))) return false;
      if (!r.rows.every((row, i) => !i || BigInt(row.v) < BigInt(r.rows[i - 1].v))) return false;
      if (!['max', 'min', 'between'].includes(r.goal)) return false;
      return r.rails === undefined || (Array.isArray(r.rails) && r.rails.length === 2 && r.rails.every(v => DIGITS.test(v)));
    },
    chart(r) {
      return Array.isArray(r.rows) && r.rows.length >= 1 && r.rows.length <= 4 && r.rows.every(v => DIGITS.test(v))
        && (r.ring === undefined || (Array.isArray(r.ring) && r.ring.every(p => whole(p, 0, 19))))
        && (r.sign === undefined || r.sign === '<' || r.sign === '>');
    },
    digits(r) {
      return Array.isArray(r.fits) && r.fits.every(d => whole(d, 0, 9)) && isPair(r.line);
    },
    jumps(r) {
      return Array.isArray(r.points) && r.points.length >= 2 && r.points.every(isPair) && isPair(r.step)
        && ['+', '-', '×'].includes(r.op) && whole(r.hole, -1, r.points.length - 1);
    }
  };
  Object.assign(REVEALS, RR.angles.REVEALS, RR.crystals.REVEALS);
  // The right answer according to the picture of the maths, or null when the reveal does not name one
  RR.revealAnswer = (r, q) => {
    if (r.type in RR.crystals.REVEALS) return RR.crystals.revealAnswer(r, q);
    if (r.type in RR.angles.REVEALS) return RR.angles.revealAnswer(r, q);
    if (r.type !== 'altitude') return null;
    const inside = row => !row.bad && (!r.rails || (BigInt(row.v) > BigInt(r.rails[0]) && BigInt(row.v) < BigInt(r.rails[1])));
    const rows = r.rows.filter(inside);
    if (!rows.length) return -1;
    return r.goal === 'min' ? rows[rows.length - 1].c : rows[0].c;
  };

  /* Why the answer to a greatest or smallest question is the answer: it is compared with its nearest rival.
     { answer, rival, place, x, y, sign }: x and y are the digits at the first different place,
     or the two numbers of digits when those differ (then lengths is true). null when there is nothing to compare. */
  RR.decision = r => {
    if (!r || r.type !== 'altitude' || !['max', 'min'].includes(r.goal)) return null;
    const inside = row => !row.bad && (!r.rails || (BigInt(row.v) > BigInt(r.rails[0]) && BigInt(row.v) < BigInt(r.rails[1])));
    const rows = r.rows.filter(inside); // greatest first
    if (rows.length < 2) return null;
    if (r.goal === 'min') rows.reverse();
    const [answer, rival] = rows.map(row => row.v), sign = r.goal === 'max' ? '>' : '<';
    if (answer.length !== rival.length) return { answer, rival, sign, lengths: true, place: Math.max(answer.length, rival.length) - 1, x: answer.length, y: rival.length };
    const at = [...answer].findIndex((d, i) => d !== rival[i]);
    return { answer, rival, sign, lengths: false, place: answer.length - 1 - at, x: Number(answer[at]), y: Number(rival[at]) };
  };

  // The question asks her to turn the numbers into digits herself, so digits are not shown with the first tip
  RR.needsConverting = q => !!q.reveal && q.reveal.type === 'altitude' && !!q.reveal.show && q.reveal.rows.some(row => !q.question.ko.includes(row.v));

  RR.validateLessons = file => {
    const out = [], say = (key, values) => { out.push(RR.t(key, values)); };
    if (!isGroup(file) || file.format !== 'rocket-rescue-lessons' || file.formatVersion !== 1) return [RR.t('errLessonFormat')];
    if (!isGroup(file.unit) || !hasText(file.unit.id) || !isPair(file.unit.name)) say('errLessonPart', { key: 'unit' });
    if (!Array.isArray(file.lessons) || !file.lessons.length) say('errLessonPart', { key: 'lessons' });
    if (!Array.isArray(file.questions) || !file.questions.length) say('errLessonPart', { key: 'questions' });
    if (!isGroup(file.images)) say('errLessonPart', { key: 'images' });
    if (out.length) return out;

    Object.keys(file.images).forEach(name => { if (!RR.safeSvg(file.images[name])) say('errLessonSvg', { name }); });
    const lessonIds = new Set();
    file.lessons.forEach((l, i) => {
      const fine = isGroup(l) && hasText(l.id) && whole(l.number, 1, 99) && isPair(l.title) && isPair(l.goal)
        && isGroup(l.example) && isPair(l.example.problem) && isPair(l.example.solution) && (l.ask === undefined || isPair(l.ask))
        && (l.paper === undefined || isPair(l.paper)) && (l.opening === undefined || hasText(l.opening)) && (l.gate === undefined || hasText(l.gate))
        && (l.after === undefined || isGroup(l.after) && Object.values(l.after).every(hasText))
        && (l.boss === undefined || l.boss === 'hungry' || l.boss === 'hugsby') // hungry: Hugsby, who wants to be fed
        && (l.coming === undefined || l.coming === true); // coming: listed, but its questions are not in the game yet
      if (!fine) return say('errLessonPart', { key: `lessons[${i}]` });
      if (lessonIds.has(l.id)) say('errDuplicate', { id: l.id });
      lessonIds.add(l.id);
    });

    const seen = new Set();
    file.questions.forEach((q, i) => {
      if (!isGroup(q) || !hasText(q.id)) return say('errLessonPart', { key: `questions[${i}]` });
      const id = q.id;
      if (seen.has(id)) say('errDuplicate', { id });
      seen.add(id);
      if (!lessonIds.has(q.lesson) || !LEVELS[q.level]) say('errLessonPart', { key: `${id}: lesson, level` });
      ['skill', 'question', 'explanation'].forEach(key => { if (!isPair(q[key])) say('errLessonPart', { key: `${id}: ${key}` }); });
      ['ko', 'en'].forEach(lang => {
        const list = isGroup(q.choices) ? q.choices[lang] : null;
        const fine = Array.isArray(list) && list.length === 4 && list.every(hasText) && new Set(list.map(c => c.trim())).size === 4;
        if (!fine) say('errLessonChoices', { id, lang });
      });
      if (!whole(q.answer, 0, 3)) say('errLessonAnswer', { id });
      if (q.image !== null) {
        const known = isPair(q.image) && [q.image.ko, q.image.en].every(name => Object.prototype.hasOwnProperty.call(file.images, name));
        if (!known) say('errLessonPicture', { id });
        if (!isPair(q.alt)) say('errLessonPart', { key: `${id}: alt` });
      }
      if (q.scene !== undefined && out.length === 0 && RR.sling.problem(q)) say('errLessonScene', { id });
      if (q.angles !== undefined && out.length === 0 && (q.scene !== undefined || q.image !== null || RR.angles.problem(q))) say('errLessonAngles', { id });
      if (q.door !== undefined && out.length === 0 && (q.scene !== undefined || q.angles !== undefined || (q.door && (q.door.kind === 'clock') !== (q.image !== null)) || RR.angles.doorProblem(q))) say('errLessonDoor', { id });
      if (q.castle !== undefined && out.length === 0 && (q.image !== null || ['scene', 'angles', 'door', 'crystal', 'reveal'].some(key => q[key] !== undefined) || RR.castle.problem(q))) say('errLessonCastle', { id });
      if (q.dock !== undefined && out.length === 0 && (q.image !== null || ['scene', 'angles', 'door', 'crystal', 'reveal', 'castle'].some(key => q[key] !== undefined) || RR.dock.problem(q))) say('errLessonDock', { id });
      if (!hasText(q.nudge)) say('errLessonPart', { key: `${id}: nudge` });
      if (q.reveal !== undefined) {
        const check = isGroup(q.reveal) && Object.prototype.hasOwnProperty.call(REVEALS, q.reveal.type) ? REVEALS[q.reveal.type] : null;
        let fine = false;
        try {
          fine = !!check && check(q.reveal) && [null, q.answer].includes(RR.revealAnswer(q.reveal, q));
        } catch (e) { /* not the right shape */ }
        if (!fine) say('errLessonReveal', { id });
      }
      if (q.crystal !== undefined && out.length === 0 && (q.image !== null || RR.crystals.problem(q))) say('errLessonAngles', { id });
    });
    if (out.length) return out;
    if (file.lessons.every(l => l.coming)) say('errLessonPart', { key: 'lessons' });
    file.lessons.filter(l => !l.coming).forEach(l => Object.keys(LEVELS).forEach(level => {
      const found = file.questions.filter(q => q.lesson === l.id && q.level === Number(level)).length;
      if (found < LEVELS[level]) say('errLessonCount', { id: l.id, level, found, need: LEVELS[level] });
    }));
    return out;
  };

  /* ---------- lookups ---------- */
  RR.units = {}; // unit id: { file, problems }
  RR.FLIGHT_LEVELS = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3];
  RR.addUnit = (id, text) => {
    const check = () => {
      try {
        const file = JSON.parse(text), problems = RR.validateLessons(file);
        if (!problems.length && file.unit.id !== id) problems.push(RR.t('errLessonPart', { key: 'unit.id' }));
        return { file, problems };
      } catch (e) {
        return { file: null, problems: [RR.t('errLessonFormat')] };
      }
    };
    const { file, problems } = check();
    // checked again when shown, so the messages are in the language on screen
    RR.units[id] = problems.length ? { file: null, get problems() { return check().problems; } } : { file, problems: [] };
  };
  RR.lessonOf = (unitId, lessonId) => RR.units[unitId].file.lessons.find(l => l.id === lessonId);
  RR.questionsOf = (unitId, lessonId) => RR.units[unitId].file.questions.filter(q => q.lesson === lessonId);
  // view: shows only this part of the drawing, as "x y width height"
  RR.pictureURI = (unitId, name, view) => {
    let svg = RR.units[unitId].file.images[name];
    if (view) { const [, , w, h] = view.split(' '); svg = svg.replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `viewBox="${view}" width="${w}" height="${h}"`); }
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };
})(typeof window !== 'undefined' ? window : globalThis);
