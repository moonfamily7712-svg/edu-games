/* Which question comes next, and what is remembered about each lesson. Pure rules: no drawing, no storage.
   A lesson record is { q: { questionId: [seen, right alone, right with a hint, unknown] }, review: { skill: streak }, flights, best,
   steps: { questionId: [begun, quotient right at once, remainder right at once] } for dividing in two steps, only when there are any,
   last: { skill: [right alone, right with a hint, missed] } of the latest flight, now: a flight that is not finished }.
   "unknown" is only for records saved before hints were counted: not right alone, but it was not written down why. */
(function (g) {
  'use strict';
  const RR = g.RR = g.RR || {};
  const skillOf = q => q.skill.en;

  RR.newLessonRecord = () => ({ q: {}, review: {}, flights: 0, best: -1, last: {} });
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
    review: Object.keys(record.review), reviewLeft: 2,
    counted: false // whether the latest flight in the record is this one
  });

  // The very first question of a lesson can be of a chosen skill (`opening` in the lesson file). null once she has launched at anything
  RR.firstPlan = (lesson, questions, record) => {
    const first = lesson.opening && !record.flights && !Object.keys(record.q).length && questions.find(q => q.level === RR.FLIGHT_LEVELS[0] && skillOf(q) === lesson.opening);
    return first ? [{ skill: lesson.opening, level: first.level }] : null;
  };

  /* The next question of a level. Rules, strongest first:
     1. a question she has seen less often always comes before one she has seen more often, so all 100 come up before any repeats
     2. a skill missed in this flight, then up to two skills from the review list, then the plan
     3. no skill twice until every skill at that level has appeared
     A lesson can add two things of its own (only Unit 4 does): `after`, a skill that never opens a flight and waits until she has met another one,
     stronger than all rules above; and `gate`, the skill of the first boss question, weaker than all of them: it only decides between skills
     that have come up equally often in this flight */
  RR.nextQuestion = (questions, level, record, flight, random = Math.random, lesson = {}) => {
    const usedIds = new Set(flight.used.map(q => q.id)), here = questions.filter(q => q.level === level && !usedIds.has(q.id));
    const early = q => { const first = lesson.after && lesson.after[skillOf(q)]; return !!first && !flight.used.some(z => skillOf(z) === first) && (!flight.used.length || !questions.some(z => skillOf(z) === first && seenCount(record, z))); };
    const ready = here.filter(q => !early(q)), open = ready.length ? ready : here, gate = flight.used.length === RR.FLIGHT_LEVELS.length - 3 ? lesson.gate : null;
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
    skills.sort((a, b) => times(a) - times(b) || (b === gate) - (a === gate) || freshIn(b).length - freshIn(a).length);
    return take(skills[0], 'spread');
  };

  // Called once for each question, at its first launch
  // right: without a hint. hinted: right, but after a hint
  // review: does the skill go on the list to practise? Every question that was not right alone does, but see castle-rules.js, counts
  RR.recordFirstLaunch = (record, flight, q, right, hinted = false, review = !right) => {
    const skill = skillOf(q), [seen, good, helped = 0, ...unknown] = record.q[q.id] || [0, 0, 0];
    record.q[q.id] = [seen + 1, good + (right ? 1 : 0), helped + (hinted ? 1 : 0), ...unknown];
    if (!flight.counted) {
      flight.counted = true;
      record.last = {};
    }
    const last = record.last[skill] = record.last[skill] || [0, 0, 0];
    last[right ? 0 : hinted ? 1 : 2]++;
    if (review) {
      record.review[skill] = 0;
      flight.missed.push({ skill, level: q.level });
    } else if (right && skill in record.review) {
      record.review[skill]++;
      if (record.review[skill] >= 2) delete record.review[skill];
    }
  };

  // Dividing with what is left: how often the question was begun, and how often the quotient and the remainder were right at the first throw without a hint
  RR.recordStep = (record, q, step, right) => {
    const all = record.steps = record.steps || {}, row = all[q.id] = all[q.id] || [0, 0, 0];
    if (step === 1) row[0]++;
    if (right) row[step]++;
  };

  // Shuffled positions of the four choices, except where they have an order of their own. ①②③④ are labels in a picture, so they always stand in counting order. The words beside a door keep the order of the file.
  RR.choiceOrder = (q, random = Math.random) => {
    if (q.door) return [0, 1, 2, 3];
    if (q.dock && ['near', 'far'].includes(q.dock.kind)) return [0, 1, 2, 3].sort((a, b) => q.dock.list[a] - q.dock.list[b]); // the first to the fourth light stand in their order
    const order = [0, 1, 2, 3], label = i => (q.choices.ko[i].trim().length === 1 ? '①②③④'.indexOf(q.choices.ko[i].trim()) : -1);
    return order.every(i => label(i) >= 0) ? order.sort((a, b) => label(a) - label(b)) : shuffled(order, random);
  };

  RR.skillTable = (questions, record) => {
    const rows = new Map();
    questions.forEach(q => {
      const row = rows.get(skillOf(q)) || { skill: q.skill, seen: 0, right: 0, hinted: 0, unknown: 0 };
      const [seen, right, hinted = 0, unknown = 0] = record.q[q.id] || [0, 0];
      row.seen += seen;
      row.right += right;
      row.hinted += hinted;
      row.unknown += unknown;
      row.missed = row.seen - row.right - row.hinted - row.unknown;
      const steps = record.steps && record.steps[q.id];
      if (steps) row.steps = (row.steps || [0, 0, 0]).map((v, i) => v + steps[i]);
      row.last = (record.last || {})[skillOf(q)] || null;
      rows.set(skillOf(q), row);
    });
    return [...rows.values()];
  };

  /* ---------- a flight that was interrupted ---------- */
  // the castle and the dock, when she makes the answer herself (at the dock a point or a move, kept as one number: dock-rules.js, pack)
  const written = q => (q.castle ? !RR.castle.picked(q.castle) : !!q.dock && !RR.dock.picked(q.dock)), two = q => !!q.castle && q.castle.way === 'A4'; // and when what is left is a second number
  // no star: a miss anywhere, and in the lessons on dividing and at the dock a hint too
  RR.cleanRun = st => !st.visited.length && !st.misses.length && !(st.rests || []).length && !(st.hint && (st.q.dock || st.q.castle && RR.castle.divides(st.q.castle)));
  RR.countsAsMiss = st => (two(st.q) ? RR.castle.counts(st.q.castle, st.misses.length, (st.rests || []).length) : st.visited.length + st.misses.length > 0);
  // items: { q, order, visited, phase, tries, hint, firstTry }, and for the sling and the number pad misses: the angles or numbers that went wrong. Everything else (stars, aliens, lamps) follows from them.
  // For throws and then what is left, `rests` holds the wrong remainders. It is there from the moment the quotient is settled, also when it is empty
  // who: the families of the aliens freed so far, as she saw them
  RR.packFlight = (index, items, flight, who = []) => ({
    i: index, items: items.map(st => [st.q.id, st.order.join(''), st.visited.join(''), st.phase, st.hint, ...(st.q.scene || written(st.q) ? [st.misses.slice()] : []), ...(st.rests ? [st.rests.slice()] : [])]),
    missed: flight.missed.map(m => [m.skill, m.level]), plan: flight.plan ? flight.plan.map(p => [p.skill, p.level]) : null,
    review: flight.review.slice(), left: flight.reviewLeft, counted: flight.counted, ...(who.length ? { who: who.join('') } : {})
  });
  // null unless the saved flight makes sense with these questions; then the lesson simply starts a new one
  RR.unpackFlight = (questions, now) => {
    if (!now) return null;
    const byId = new Map(questions.map(q => [q.id, q])), last = now.items.length - 1;
    const items = now.items.map(([id, order, visited, phase, hint, misses = [], rests]) => {
      const missed = visited.length + misses.length + (rests ? rests.length + (misses.length < 2 ? 1 : 0) : 0), st = {
        q: byId.get(id), order: [...order].map(Number), visited: [...visited].map(Number), phase, hint, misses: misses.slice(),
        tries: missed + (phase === 'done' ? 1 : 0), ...(rests ? { rests: rests.slice() } : {})
      };
      return { ...st, firstTry: phase === 'done' && !!st.q && RR.cleanRun(st) };
    });
    // with the dials the two steps have their own numbers, and what is left comes only after the quotient
    const fits = st => {
      if (st.q.dock) return !st.rests && (st.phase === 'done' || st.misses.length < 2) && st.misses.every(n => { const v = RR.dock.unpack(st.q.dock, n); return RR.dock.fits(st.q.dock, v) && !RR.dock.right(st.q, v); });
      const c = st.q.castle, goals = RR.castle.dials(c) ? RR.castle.goals(c) : [RR.castle.answer(c)];
      return !st.misses.includes(goals[0]) && (!RR.castle.dials(c) || st.misses.concat(st.rests || []).every(v => v <= 99))
        && (two(st.q) ? (st.rests ? !st.rests.includes(goals[1]) && (st.phase === 'done' || st.rests.length < 2) : st.phase === 'pick' && st.misses.length < 2) : !st.rests && (st.phase === 'done' || st.misses.length < 2));
    };
    // the sling keeps angles, the number pad numbers, the moons places: never two of them, and never the right one
    const kept = st => (st.q.scene ? !st.visited.length && !st.misses.includes(RR.sling.answer(st.q.scene)) && st.misses.every(a => a <= 180)
      : written(st.q) ? !st.visited.length && fits(st) : !st.misses.length) && !((st.q.castle || st.q.dock) && st.phase === 'collect'); // at the castle and the dock the second miss ends the question
    const fine = items.every((st, k) => st.q && kept(st) && st.q.level === RR.FLIGHT_LEVELS[k] && (st.phase === 'done' || k === last)
      && !st.visited.some(v => st.order[v] === st.q.answer)) && new Set(items.map(st => st.q.id)).size === items.length;
    const between = now.i === items.length && (last < 0 || items[last].phase === 'done'); // on the way to the next question
    if (!fine || !(now.i === last || between) || now.i >= RR.FLIGHT_LEVELS.length) return null;
    const pairs = list => list.map(([skill, level]) => ({ skill, level }));
    const done = items.filter(st => st.phase === 'done').length;
    return {
      i: now.i, items, who: now.who && now.who.length === done ? [...now.who].map(Number) : null,
      flight: { used: items.map(st => st.q), missed: pairs(now.missed), plan: now.plan && pairs(now.plan), review: now.review.slice(), reviewLeft: now.left, counted: now.counted }
    };
  };
  const cleanFlight = now => {
    const word = v => typeof v === 'string' && v.length <= 200, list = (v, test) => Array.isArray(v) && v.length <= 60 && v.every(test);
    const pair = p => Array.isArray(p) && word(p[0]) && [1, 2, 3].includes(p[1]);
    const misses = v => (v[6] ? v[6].length : v[2].length + (v[5] ? v[5].length : 0));
    const some = v => Array.isArray(v) && v.length <= 2 && new Set(v).size === v.length && v.every(a => Number.isInteger(a) && a >= 0 && a <= 999999);
    const item = v => Array.isArray(v) && typeof v[0] === 'string' && /^[\w-]{1,40}$/.test(v[0]) && typeof v[1] === 'string' && [...v[1]].sort().join('') === '0123'
      && typeof v[2] === 'string' && /^[0-3]{0,2}$/.test(v[2]) && new Set(v[2]).size === v[2].length
      && (v[5] === undefined || some(v[5])) && (v[6] === undefined || some(v[6]))
      && (v[3] === 'done' || (v[3] === 'pick' && misses(v) < 2) || (v[3] === 'collect' && misses(v) === 2)) && [0, 1, 2].includes(v[4]);
    const fine = now && typeof now === 'object' && Number.isInteger(now.i) && now.i >= 0 && list(now.items, item) && list(now.missed, pair)
      && (now.plan === null || list(now.plan, pair)) && list(now.review, word) && [0, 1, 2].includes(now.left);
    return fine ? { i: now.i, items: now.items.map(v => v.slice(0, 7)), missed: now.missed, plan: now.plan, review: now.review, left: now.left, counted: now.counted === true, ...(/^[1-4]{1,10}$/.test(typeof now.who === 'string' ? now.who : '') ? { who: now.who } : {}) } : null;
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
        if (qid === '__proto__' || !Array.isArray(v) || !count(v[0])) return;
        const seen = count(v[0]), right = Math.min(count(v[1]), seen), hinted = Math.min(count(v[2]), seen - right);
        // two numbers: saved before right-with-a-hint was counted apart
        const unknown = v.length < 3 ? seen - right : Math.min(count(v[3]), seen - right - hinted);
        record.q[qid] = unknown ? [seen, right, hinted, unknown] : [seen, right, hinted];
      });
      Object.entries(group(from.review)).forEach(([skill, v]) => { if (skill !== '__proto__' && (v === 0 || v === 1)) record.review[skill] = v; });
      Object.entries(group(from.last)).slice(0, 10).forEach(([skill, v]) => { if (skill !== '__proto__' && Array.isArray(v)) record.last[skill] = [count(v[0]), count(v[1]), count(v[2])]; });
      const steps = Object.entries(group(from.steps)).filter(([qid, v]) => /^[\w-]{1,40}$/.test(qid) && qid !== '__proto__' && Array.isArray(v) && count(v[0]));
      if (steps.length) record.steps = Object.fromEntries(steps.map(([qid, v]) => [qid, [count(v[0]), Math.min(count(v[1]), count(v[0])), Math.min(count(v[2]), count(v[0]))]]));
      const now = cleanFlight(from.now);
      if (now) record.now = now;
      record.flights = count(from.flights);
      record.best = Number.isInteger(from.best) ? Math.max(-1, Math.min(10, from.best)) : -1;
      out[id] = record;
    });
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
