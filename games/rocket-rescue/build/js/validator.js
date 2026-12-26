/* Checks a content file before the title screen. Returns plain-word messages; any message rejects the file. */
(function (g) {
  'use strict';
  const RR = g.RR = g.RR || {};
  RR.types = RR.types || {};
  RR.registerPuzzleType = def => { RR.types[def.type] = def; };

  // Find the line of the first JSON mistake without relying on one browser's error wording.
  RR.jsonErrorLine = text => {
    let i = 0; const bad = () => { throw i; };
    const ws = () => { while (/\s/.test(text[i] || '')) i++; };
    const str = () => { if (text[i] !== '"') bad(); i++; while (text[i] !== '"') { if (i >= text.length || text[i] === '\n') bad(); i += text[i] === '\\' ? 2 : 1; } i++; };
    const list = (end, item) => { i++; ws(); if (text[i] === end) { i++; return; } for (;;) { ws(); item(); ws(); if (text[i] === ',') { i++; continue; } if (text[i] === end) { i++; return; } bad(); } };
    const val = () => {
      ws(); const c = text[i];
      if (c === '{') list('}', () => { str(); ws(); if (text[i] !== ':') bad(); i++; val(); });
      else if (c === '[') list(']', val); else if (c === '"') str();
      else { const m = /^(true|false|null|-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?)(?![\w.])/.exec(text.slice(i, i + 40)); if (!m) bad(); i += m[0].length; }
    };
    try { val(); ws(); if (i < text.length) bad(); } catch (p) { if (typeof p !== 'number') throw p; return text.slice(0, p).split('\n').length; }
    return 1;
  };

  RR.parseContent = text => {
    try { return { content: JSON.parse(text), errors: [] }; } catch (e) { return { content: null, errors: [RR.t('errJson', { line: RR.jsonErrorLine(text) })] }; }
  };

  /* ---------- plain-language checks ---------- */
  const isGroup = RR.isGroup = v => !!v && typeof v === 'object' && !Array.isArray(v), isText = v => typeof v === 'string' && !!v.trim();
  // how a value from the file is named in a message: short, and never "undefined" or "[object Object]"
  RR.show = (v, quote) => {
    if (v === undefined || v === null || v === '') return RR.t('errValueMissing');
    if (typeof v === 'string') { const s = v.length > 40 ? v.slice(0, 40) + '...' : v; return quote ? `"${s}"` : s; }
    if (Array.isArray(v)) { const s = v.every(q => typeof q === 'number') ? `[${v.join(', ')}]` : ''; return s && s.length < 40 ? s : RR.t('errValueList'); }
    return typeof v === 'object' ? RR.t('errValueGroup') : String(v);
  };
  // shared by the puzzle types: a whole number between two limits
  RR.rangeCheck = add => (field, v, [min, max]) => {
    if (!Number.isInteger(v)) { add(field, 'errWhole', { field, value: RR.show(v, true) }); return false; }
    if (v < min || v > max) { add(field, 'errRange', { field, value: v, min, max }); return false; }
    return true;
  };
  function makeChecks(say) {
    const C = {
      need(v, key, want) { say('errNeed', { key, want, value: RR.show(v, true) }); return false; },
      text(v, key) { if (v === undefined || v === null || typeof v === 'string') return isText(v) || (say('errText', { key }), false); return C.need(v, key, RR.t('errWantWords')); },
      words: (v, key) => typeof v === 'string' || C.need(v, key, RR.t('errWantWords')),
      group: (v, key) => isGroup(v) || C.need(v, key, RR.t('errWantGroup')),
      list: (v, key) => Array.isArray(v) && v.length > 0 || C.need(v, key, RR.t('errWantList')),
      yesNo: (v, key) => typeof v === 'boolean' || C.need(v, key, RR.t('errWantYesNo')),
      whole: (v, key, min, max) => Number.isInteger(v) && v >= min && v <= max || C.need(v, key, RR.t('errWantWhole', { min, max })),
      pair: (v, key, min, max, want) => Array.isArray(v) && v.length === 2 && v.every(Number.isInteger) && v[0] >= min && v[1] <= max && v[0] <= v[1] || C.need(v, key, RR.t(want || 'errWantPair', { min, max })),
      oneOf: (v, key, list) => list.includes(v) || C.need(v, key, RR.t('errWantOne', { list: list.join(', ') })),
      id: (v, key) => typeof v === 'string' && /^[A-Za-z0-9][\w-]*$/.test(v) && !(v in {}) || (say('errId', { key, value: RR.show(v, true) }), false)
    };
    return C;
  }

  RR.validateContent = c => {
    const out = [], say = (k, v) => { out.push(RR.t(k, v)); }, K = makeChecks(say);
    if (!isGroup(c) || c.schemaVersion !== 2) { say('errSchema', { value: RR.show(isGroup(c) ? c.schemaVersion : undefined, true) }); return out; }
    const once = (seen, id) => { if (seen.has(id)) say('errDuplicate', { id }); seen.add(id); };
    K.text(c.contentVersion, 'contentVersion'); K.text(c.locale, 'locale'); K.yesNo(c.isSample, 'isSample'); if (c.triedWithStudents !== undefined) K.yesNo(c.triedWithStudents, 'triedWithStudents');
    if (K.group(c.ui, 'ui')) RR.UI_KEYS.forEach(k => K.text(c.ui[k], 'ui.' + k));

    const bands = new Set(), planetIds = new Set(), planets = {};
    if (K.list(c.bands, 'bands')) c.bands.forEach((b, i) => { const at = `bands[${i}]`; if (!K.group(b, at)) return; if (K.id(b.id, at + '.id')) once(bands, b.id); K.text(b.name, at + '.name'); });
    if (K.list(c.planets, 'planets')) {
      if (!c.planets.some(p => isGroup(p) && p.status === 'playable')) K.need(undefined, 'planets', RR.t('errWantPlayable'));
      c.planets.forEach((p, i) => planet(p, `planets[${i}]`));
    }
    function planet(p, at) {
      if (!K.group(p, at)) return; const named = K.id(p.id, at + '.id'); if (named) { once(planetIds, p.id); at = p.id; }
      K.text(p.name, at + '.name'); if (!bands.has(p.band)) say('errBand', { planet: at, value: RR.show(p.band) });
      if (!K.oneOf(p.status, at + '.status', ['playable', 'lessons', 'coming'])) return;
      if (p.status === 'lessons') { // the questions live in their own file, checked by lessons.js
        K.id(p.unit, at + '.unit'); K.text(p.label, at + '.label');
        if (!Number.isInteger(p.currentLesson) || p.currentLesson < 1) say('errLessonNow', { planet: at });
        if (p.art !== undefined) K.oneOf(p.art, at + '.art', ['planet-numbers', 'planet-angles', 'planet-castle', 'planet-dock']);
        if (p.boss !== undefined) K.oneOf(p.boss, at + '.boss', ['hugsby', 'captain']);
        return;
      }
      if (p.status !== 'playable') return;
      const T = Object.prototype.hasOwnProperty.call(RR.types, String(p.puzzleType)) && RR.types[p.puzzleType].validate ? RR.types[p.puzzleType] : null; if (!T) return say('errType', { planet: at, value: RR.show(p.puzzleType) });
      const goals = new Set(), steps = new Map(), examples = []; let boss = 0;
      if (K.list(p.goals, at + '.goals')) p.goals.forEach((q, n) => {
        let here = `${at}.goals[${n}]`; if (!K.group(q, here)) return; if (K.id(q.id, here + '.id')) { once(goals, q.id); here = `${at}.${q.id}`; }
        ['name', 'hint1', 'nextTip'].forEach(k => K.text(q[k], `${here}.${k}`));
        if (!K.group(q.example, here + '.example')) return;
        if (K.list(q.example.lines, here + '.example.lines')) q.example.lines.forEach((l, m) => K.text(l, `${here}.example.lines[${m}]`));
        if (K.group(q.example.params, here + '.example.params')) examples.push(q);
      });
      if (K.group(p.feedback, at + '.feedback')) { T.tags.forEach(k => K.text(p.feedback[k], `${at}.feedback.${k}`)); K.words(p.feedback.other, at + '.feedback.other'); }
      if (K.list(p.steps, at + '.steps')) p.steps.forEach((s, n) => {
        const here = `${at}.steps[${n}]`, before = out.length; if (!K.group(s, here)) return;
        const numbered = K.whole(s.step, here + '.step', 1, 99); if (numbered && steps.has(s.step)) say('errDuplicate', { id: `${at}, step ${s.step}` });
        if (!goals.has(s.goal)) K.need(s.goal, here + '.goal', RR.t('errWantOne', { list: [...goals].join(', ') || RR.t('errValueMissing') }));
        if (K.whole(s.count, here + '.count', 1, 10) && s.isBoss === true) boss += s.count;
        K.yesNo(s.isCheck, here + '.isCheck'); K.yesNo(s.isBoss, here + '.isBoss');
        if (!Array.isArray(s.support)) K.need(s.support, here + '.support', RR.t('errWantList')); else s.support.forEach((v, m) => K.oneOf(v, `${here}.support[${m}]`, T.support));
        if (K.group(s.rules, here + '.rules')) T.validateRules(s.rules, here + '.rules', K);
        if (numbered) steps.set(s.step, { s, ok: out.length === before }); // puzzles are only measured against rules that make sense
      });
      if (boss && boss !== 3) say('errBoss', { planet: at, found: boss });
      examples.forEach(q => { const rules = [...steps.values()].filter(v => v.ok && v.s.goal === q.id).map(v => v.s.rules); T.validateExample(q.example.params, rules, { id: `${at}, example for ${RR.show(q.id)}` }).forEach(e => out.push(e.message)); });
      if (named) planets[p.id] = { T, steps, sets: {} };
    }

    const seen = new Set(), bad = new Set();
    if (K.list(c.puzzles, 'puzzles')) c.puzzles.forEach((z, i) => {
      const at = `puzzles[${i}]`; if (!K.group(z, at)) return; if (!K.id(z.id, at + '.id')) return; once(seen, z.id);
      const P = typeof z.planet === 'string' && Object.prototype.hasOwnProperty.call(planets, z.planet) ? planets[z.planet] : null, step = P && P.steps.get(z.step);
      if (!step) return say('errPlanetStep', { id: z.id, planet: RR.show(z.planet), step: RR.show(z.step, true) });
      if (!K.id(z.set, z.id + '.set')) return; (P.sets[z.set] = P.sets[z.set] || []).push(z);
      if (!K.group(z.params, z.id + '.params')) return bad.add(z); if (!step.ok) return;
      const errs = P.T.validate(z.params, step.s.rules, { id: z.id }); if (errs.length) bad.add(z); errs.forEach(e => out.push(e.message));
    });
    for (const pid in planets) {
      const { T, steps, sets } = planets[pid]; let full = 0;
      for (const set in sets) {
        let ok = true;
        steps.forEach(({ s, ok: fine }, n) => {
          const zs = sets[set].filter(z => z.step === n); if (!fine) return;
          if (zs.length !== s.count) { ok = false; say('errSetCount', { set, planet: pid, step: n, found: zs.length, need: s.count }); }
          else if (T.validateGroup && !zs.some(z => bad.has(z))) T.validateGroup(zs.map(z => z.params), s.rules, { set, planet: pid, step: n }).forEach(e => out.push(e.message));
        });
        if (ok) full++;
      }
      if (full < 2) say('errSetsMin', { planet: pid });
    }
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
