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

  RR.validateContent = c => {
    const out = [], say = (k, v) => out.push(RR.t(k, v)), arr = v => Array.isArray(v) ? v : [];
    if (!c || typeof c !== 'object' || c.schemaVersion !== 2) { say('errSchema', { value: c && c.schemaVersion !== undefined ? c.schemaVersion : '?' }); return out; }
    const text = (v, key) => { if (typeof v !== 'string' || !v.trim()) say('errText', { key }); };
    const ui = c.ui && typeof c.ui === 'object' ? c.ui : {};
    RR.UI_KEYS.forEach(k => text(ui[k], 'ui.' + k));
    const bands = arr(c.bands).map(b => b && b.id), seen = new Set(), planets = {};
    if (!bands.length) say('errText', { key: 'bands' });
    arr(c.bands).forEach((b, i) => text(b && b.name, `bands[${i}].name`));
    const id = v => { if (seen.has(v)) say('errDuplicate', { id: v }); seen.add(v); };
    if (!arr(c.planets).some(p => p && p.status === 'playable')) say('errText', { key: 'planets' });
    arr(c.planets).forEach((p, i) => {
      if (!p || typeof p !== 'object') return say('errText', { key: `planets[${i}]` });
      id(p.id); text(p.id, `planets[${i}].id`); text(p.name, `${p.id}.name`);
      if (!bands.includes(p.band)) say('errBand', { planet: p.id, value: p.band });
      if (p.status !== 'playable') return;
      const T = RR.types[p.puzzleType]; if (!T) return say('errType', { planet: p.id, value: p.puzzleType });
      planets[p.id] = p; const goals = arr(p.goals).map(x => x && x.id);
      if (!goals.length) say('errText', { key: `${p.id}.goals` });
      arr(p.goals).forEach(q => {
        ['name', 'hint1', 'nextTip'].forEach(k => text(q[k], `${p.id}.${q.id}.${k}`));
        if (!q.example || !q.example.params || !arr(q.example.lines).length) say('errText', { key: `${p.id}.${q.id}.example` });
        else q.example.lines.forEach((l, n) => text(l, `${p.id}.${q.id}.example.lines[${n}]`));
      });
      T.tags.forEach(k => text(p.feedback && p.feedback[k], `${p.id}.feedback.${k}`));
      if (!arr(p.steps).length) say('errText', { key: `${p.id}.steps` });
      arr(p.steps).forEach(s => { if (!goals.includes(s.goal) || !s.rules || !(s.count > 0)) say('errText', { key: `${p.id}.steps[${s.step}]` }); });
    });
    const sets = {}, seenP = new Set();
    arr(c.puzzles).forEach((z, i) => {
      if (!z || typeof z !== 'object' || !z.id) return say('errText', { key: `puzzles[${i}].id` });
      if (seenP.has(z.id)) say('errDuplicate', { id: z.id }); seenP.add(z.id);
      const p = planets[z.planet], s = p && arr(p.steps).find(q => q.step === z.step);
      if (!s) return say('errPlanetStep', { id: z.id, planet: z.planet, step: z.step });
      ((sets[z.planet] = sets[z.planet] || {})[z.set] = sets[z.planet][z.set] || []).push(z);
      if (s.rules) RR.types[p.puzzleType].validate(z.params || {}, s.rules, { id: z.id }).forEach(e => out.push(e.message));
    });
    for (const pid in planets) {
      const p = planets[pid], mine = sets[pid] || {}; let full = 0;
      for (const set in mine) {
        let ok = true;
        arr(p.steps).forEach(s => {
          const zs = mine[set].filter(z => z.step === s.step);
          if (zs.length !== s.count) { ok = false; say('errSetCount', { set, planet: pid, step: s.step, found: zs.length, need: s.count }); }
          else if (RR.types[p.puzzleType].validateGroup && s.rules) RR.types[p.puzzleType].validateGroup(zs.map(z => z.params || {}), s.rules, { set, planet: pid, step: s.step }).forEach(e => out.push(e.message));
        });
        if (ok) full++;
      }
      if (full < 2) say('errSetsMin', { planet: pid });
    }
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
