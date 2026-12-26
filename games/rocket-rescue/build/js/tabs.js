/* The same game open in two tabs: brings two versions of the saved data together. Pure rules: no drawing, no storage.
   stored: what the other tab saved. base: what this tab last read or wrote. mine: this tab now. So mine minus base is what was done here since.
   reset: the other tab cleared the progress. Then only what was done here since is added; nothing from before comes back. */
(function (g) {
  'use strict';
  const RR = g.RR = g.RR || {};
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), keys = (...list) => [...new Set(list.flatMap(o => Object.keys(o)))];

  RR.combineSaves = (stored, base, mine, reset) => {
    // counts only grow, so apart from a reset the result is never below what either tab had
    const count = (s = 0, b = 0, m = 0) => (reset ? s : Math.max(s, b)) + Math.max(0, m - b);
    const counts = (s, b, m) => Object.fromEntries(keys(s, b, m).map(k => [k, count(s[k], b[k], m[k])]).filter(([, n]) => n));
    const lists = (s = [], b = [], m = []) => Array.from({ length: Math.max(s.length, b.length, m.length) }, (_, i) => count(s[i], b[i], m[i]));

    // both went on with the same flight: the one that got further stays
    const flight = (s, b, m) => {
      if (reset || same(m, b)) return s;
      const far = n => n.items.length + n.i, twin = s && m && s.items.length && m.items.length && s.items[0][0] === m.items[0][0];
      return twin && far(s) > far(m) ? s : m;
    };
    const lesson = (s, b, m) => {
      const out = RR.newLessonRecord(), now = flight(s.now, b.now, m.now);
      keys(s.q, b.q, m.q).forEach(id => { const n = lists(s.q[id], b.q[id], m.q[id]); if (n[0]) out.q[id] = n; });
      const steps = keys(s.steps || {}, b.steps || {}, m.steps || {}).map(id => [id, lists((s.steps || {})[id], (b.steps || {})[id], (m.steps || {})[id])]).filter(([, n]) => n[0]);
      if (steps.length) out.steps = Object.fromEntries(steps);
      keys(s.review, m.review, b.review).forEach(k => { const from = m.review[k] === b.review[k] ? s : m; if (k in from.review) out.review[k] = from.review[k]; });
      if (same(m.last, b.last)) out.last = s.last;
      else keys(m.last).forEach(k => { const n = reset ? lists([], b.last[k], m.last[k]) : m.last[k]; if (n.some(Boolean)) out.last[k] = n; });
      out.flights = count(s.flights, b.flights, m.flights);
      out.best = reset ? Math.max(s.best, m.best > b.best ? m.best : -1) : Math.max(s.best, b.best, m.best);
      if (now) out.now = now;
      return out;
    };
    const lessons = {}, none = RR.newLessonRecord();
    keys(stored.lessons, base.lessons, mine.lessons).forEach(id => {
      const [s, b, m] = [stored, base, mine].map(d => d.lessons[id]);
      if (s || !reset || !same(m, b)) lessons[id] = lesson(s || none, b || none, m || none);
    });

    const rescues = count(stored.rescues, base.rescues, mine.rescues);
    // two tabs may have merged the same pair: never more merges than there are pairs
    const merges = RR.evolve.FAMILIES.map((f, i) => {
      let have = RR.evolve.babies(rescues, f);
      return lists(stored.merges[i], base.merges[i], mine.merges[i]).map(n => (have = Math.min(n, Math.floor(have / 2))));
    });
    const isNew = (list, k) => !reset || !list.includes(k);
    let added = 0; // check results at the end of mine that base does not have (the list drops its oldest)
    while (added < mine.checks.length && !same(mine.checks.slice(0, mine.checks.length - added), base.checks.slice(base.checks.length - mine.checks.length + added))) added++;

    const out = {
      ...stored, lessons, rescues, merges,
      hugsby: stored.hugsby | (reset ? mine.hugsby & ~base.hugsby : mine.hugsby),
      setsPlayed: counts(stored.setsPlayed, base.setsPlayed, mine.setsPlayed),
      launched: [...new Set([...stored.launched, ...mine.launched.filter(id => isNew(base.launched, id))])],
      checks: [...stored.checks, ...mine.checks.slice(mine.checks.length - added)].slice(-60),
      session: Math.max(stored.session, mine.session),
      seen: { ...stored.seen, ...Object.fromEntries(Object.entries(mine.seen).filter(([k]) => isNew(Object.keys(base.seen), k))) },
      built: reset ? stored.built : Math.max(stored.built, mine.built)
    };
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
