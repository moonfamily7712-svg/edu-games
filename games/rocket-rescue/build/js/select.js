/* Which question comes next, and what is remembered about each lesson. Pure rules: no drawing, no storage.
   A lesson record is { q: { questionId: [seen, right] }, review: { skill: streak }, flights, best }. */
(function (g) {
  'use strict';
  const RR = g.RR = g.RR || {};
  const skillOf = q => q.skill.en;

  RR.newLessonRecord = () => ({ q: {}, review: {}, flights: 0, best: -1 });
  const seenCount = (record, q) => (record.q[q.id] || [0, 0])[0];

  const shuffled = (list, random) => {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const k = Math.floor(random() * (i + 1));
      [out[i], out[k]] = [out[k], out[i]];
    }
    return out;
  };

  // options.plan: skills to ask for, in order, used by "More like this"
  RR.newFlight = (record, options = {}) => ({
    used: [], missed: [], plan: options.plan || null,
    review: Object.keys(record.review), reviewLeft: 2
  });

  /* The next question of a level. Rules, strongest first:
     1. a question she has seen less often always comes before one she has seen more often, so all 100 come up before any repeats
     2. a skill missed in this flight, then up to two skills from the review list, then the plan
     3. no skill twice until every skill at that level has appeared */
  RR.nextQuestion = (questions, level, record, flight, random = Math.random) => {
    const usedIds = new Set(flight.used.map(q => q.id));
    const open = questions.filter(q => q.level === level && !usedIds.has(q.id));
    const least = Math.min(...open.map(q => seenCount(record, q)));
    const fresh = open.filter(q => seenCount(record, q) === least);
    const freshIn = skill => fresh.filter(q => skillOf(q) === skill);
    const take = (skill, why) => {
      const q = shuffled(freshIn(skill), random)[0];
      flight.used.push(q);
      return { q, why };
    };

    const missed = flight.missed.find(m => m.level === level && freshIn(m.skill).length);
    if (missed) {
      flight.missed.splice(flight.missed.indexOf(missed), 1);
      return take(missed.skill, 'missed');
    }
    const usedHere = flight.used.filter(q => q.level === level).map(skillOf);
    if (flight.reviewLeft > 0) {
      const again = flight.review.find(skill => freshIn(skill).length && !usedHere.includes(skill));
      if (again) {
        flight.reviewLeft--;
        flight.review.splice(flight.review.indexOf(again), 1);
        return take(again, 'review');
      }
    }
    if (flight.plan) {
      const k = flight.plan.findIndex(p => p.level === level && freshIn(p.skill).length);
      if (k >= 0) return take(flight.plan.splice(k, 1)[0].skill, 'plan');
    }
    const times = skill => usedHere.filter(s => s === skill).length;
    const skills = shuffled([...new Set(fresh.map(skillOf))], random);
    // fewest turns in this flight first; then the skill with the most new questions left, so none is stranded at the end
    skills.sort((a, b) => times(a) - times(b) || freshIn(b).length - freshIn(a).length);
    return take(skills[0], 'spread');
  };

  // Called once for each question, at its first launch
  RR.recordFirstLaunch = (record, flight, q, right) => {
    const skill = skillOf(q), [seen, good] = record.q[q.id] || [0, 0];
    record.q[q.id] = [seen + 1, good + (right ? 1 : 0)];
    if (!right) {
      record.review[skill] = 0;
      flight.missed.push({ skill, level: q.level });
    } else if (skill in record.review) {
      record.review[skill]++;
      if (record.review[skill] >= 2) delete record.review[skill];
    }
  };

  // Shuffled positions of the four choices. ①②③④ are labels in a picture, so they always stand in counting order.
  RR.choiceOrder = (q, random = Math.random) => {
    const order = [0, 1, 2, 3], label = i => '①②③④'.indexOf(q.choices.ko[i].trim()[0]);
    return order.every(i => label(i) >= 0) ? order.sort((a, b) => label(a) - label(b)) : shuffled(order, random);
  };

  RR.skillTable = (questions, record) => {
    const rows = new Map();
    questions.forEach(q => {
      const row = rows.get(skillOf(q)) || { skill: q.skill, seen: 0, right: 0 };
      const [seen, right] = record.q[q.id] || [0, 0];
      row.seen += seen;
      row.right += right;
      rows.set(skillOf(q), row);
    });
    return [...rows.values()];
  };

  // Saved data may have been altered: keep only values of the right kind
  RR.cleanLessons = saved => {
    const group = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    const count = v => (Number.isInteger(v) && v >= 0 ? Math.min(v, 9999) : 0);
    const out = {};
    Object.entries(group(saved)).slice(0, 60).forEach(([id, r]) => {
      if (!/^[\w-]{1,40}$/.test(id) || id === '__proto__') return;
      const record = RR.newLessonRecord(), from = group(r);
      Object.entries(group(from.q)).forEach(([qid, v]) => {
        if (qid !== '__proto__' && Array.isArray(v) && count(v[0]) > 0) record.q[qid] = [count(v[0]), Math.min(count(v[1]), count(v[0]))];
      });
      Object.entries(group(from.review)).forEach(([skill, v]) => { if (skill !== '__proto__' && (v === 0 || v === 1)) record.review[skill] = v; });
      record.flights = count(from.flights);
      record.best = Number.isInteger(from.best) ? Math.max(-1, Math.min(10, from.best)) : -1;
      out[id] = record;
    });
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
