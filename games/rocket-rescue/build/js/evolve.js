/* Merge and evolve, the counting only: who stands at the base. No drawing here.
   The number of rescues says how many babies there are; the save adds only how often two of a family and stage were merged.
   Everything else (how many of each stage, which stages she has seen) is worked out from those two, so it can never disagree. */
(function (g) {
  'use strict';
  const RR = g.RR;
  const FAMILIES = [1, 2, 3, 4], STAGES = [1, 2, 3, 4, 5, 6], LAST = STAGES.length;
  const none = () => FAMILIES.map(() => Array(LAST - 1).fill(0));
  const inside = stage => 2 ** (stage - 1); // babies in one alien of this stage
  // The families come in turn: 1, 2, 3, 4, 1, ... The flights show them in the same order (see alienOf in lesson-flight.js).
  const familyOf = rescue => ((rescue % 4) + 4) % 4 + 1;
  const babies = (rescues, family) => Math.floor((rescues + 4 - family) / 4);

  // merges[family - 1][stage - 1]: merges that used two of that stage.
  // A value that is no count, or more than there were pairs for, is dropped: those aliens are simply not merged yet.
  const clean = (merges, rescues) => none().map((row, f) => {
    const from = Array.isArray(merges) && Array.isArray(merges[f]) ? merges[f] : [];
    let have = babies(rescues, f + 1);
    return row.map((_, s) => {
      const n = from[s], ok = Number.isInteger(n) && n > 0 && n * 2 <= have;
      have = ok ? n : 0;
      return have;
    });
  });
  // how many of a family stand at the base, by stage: [stage 1, ..., stage 6]
  const counts = (data, family) => {
    const row = clean(data.merges, data.rescues)[family - 1];
    return STAGES.map((stage, s) => (s ? row[s - 1] : babies(data.rescues, family)) - 2 * (row[s] || 0));
  };
  const reached = (data, family, stage) => (stage === 1 ? babies(data.rescues, family) : clean(data.merges, data.rescues)[family - 1][stage - 2]) > 0;

  RR.cleanMerges = clean;
  RR.evolve = {
    FAMILIES, STAGES, LAST, none, inside, familyOf, babies, counts, reached,
    canMerge: (data, family, stage) => stage < LAST && counts(data, family)[stage - 1] >= 2,
    // pairs that can be merged right now, over all families
    pairs: data => FAMILIES.reduce((sum, f) => sum + counts(data, f).slice(0, LAST - 1).reduce((n, c) => n + Math.floor(c / 2), 0), 0),
    found: data => FAMILIES.reduce((sum, f) => sum + STAGES.filter(s => reached(data, f, s)).length, 0),
    // babies of this family still to rescue before the stage can be made; 0: it can be made now
    toGo: (data, family, stage) => Math.max(0, inside(stage) - babies(data.rescues, family)),
    // Changes the data and returns what came of it, or null when there is no pair
    merge(data, family, stage) {
      if (!this.canMerge(data, family, stage)) return null;
      const first = !reached(data, family, stage + 1);
      data.merges = clean(data.merges, data.rescues);
      data.merges[family - 1][stage - 1]++;
      return { family, stage: stage + 1, first };
    },
    // everyone at the base, the most evolved first, families in turn; at most `max`
    crew(data, max) {
      const all = FAMILIES.map(f => counts(data, f)), out = [];
      for (let s = LAST; s >= 1; s--) {
        for (let k = 0, any = true; any && out.length < max; k++) {
          any = false;
          FAMILIES.forEach((f, i) => { if (all[i][s - 1] > k && out.length < max) { any = true; out.push({ family: f, stage: s }); } });
        }
      }
      return out;
    },
    art: (family, stage) => `alien-${family}${stage > 1 ? '-s' + stage : ''}`
  };
})(typeof window !== 'undefined' ? window : globalThis);
