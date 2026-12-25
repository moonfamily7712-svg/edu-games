// Simulated players only, not child evidence. node tests/learning/simulate.mjs [runs]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadGame, root } from '../developer/lib.mjs';
const RR = loadGame(), RUNS = Number(process.argv[2] || 2000);
const unit = JSON.parse(readFileSync(join(root, 'build/lessons/4-1-U1.json'), 'utf8'));
const Q = unit.questions.filter(q => q.lesson === '4-1-U1-L7');
const LEVELS = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3];
const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
const num = s => s.replace(/\D/g, '');
const cmpLeft = (a, b) => (a < b ? -1 : a > b ? 1 : 0); // ignores the number of digits
// chance to be right, given a policy; returns true/false for the first launch
const agents = {
  guess: () => rnd() < .25,
  // the plan's first common error: compares from the left and never counts digits; guesses where that gives no answer
  firstDigit: q => {
    const r = q.reveal, s = q.skill.en;
    if (r.type === 'altitude' && (r.goal === 'max' || r.goal === 'min')) {
      const rows = [...r.rows].sort((a, b) => cmpLeft(a.v, b.v));
      return (r.goal === 'max' ? rows.at(-1) : rows[0]).c === q.answer;
    }
    if (r.type === 'altitude') {
      const ok = r.rows.filter(x => cmpLeft(x.v, r.rails[0]) > 0 && cmpLeft(x.v, r.rails[1]) < 0);
      return ok.length ? pick(ok).c === q.answer : rnd() < .25;
    }
    if (s === 'Correct comparisons') {
      const ok = [0, 1, 2, 3].filter(i => { const [a, b] = q.choices.ko[i].split(/ [<>] /); return (cmpLeft(a, b) > 0) === q.choices.ko[i].includes('>'); });
      return ok.length ? pick(ok) === q.answer : rnd() < .25;
    }
    return s === 'The place that decides' ? true : rnd() < .25;
  },
  // the plan's second common error: orders numbers well, reads the sign backwards
  signSwap: q => {
    if (q.skill.en === 'Correct comparisons') {
      const ok = [0, 1, 2, 3].filter(i => { const [a, b] = q.choices.ko[i].split(/ [<>] /).map(BigInt); return (a > b) !== q.choices.ko[i].includes('>'); });
      return pick(ok) === q.answer;
    }
    return q.skill.en.startsWith('Digits') ? rnd() < .25 : true;
  },
  // stretch shortcut: never builds a number, only picks the greatest or smallest choice
  pickExtreme: q => { const v = q.choices.ko.map(num); if (!q.skill.en.startsWith('Making')) return rnd() < .25; const g = /가장 큰/.test(q.question.ko); const s = [...v].sort(cmpLeft); return v[q.answer] === (g ? s[3] : s[0]); }
};
for (const [name, fn] of Object.entries(agents)) {
  const by = {};
  Q.forEach(q => { let k = 0; for (let n = 0; n < 400; n++) k += fn(q); (by[q.skill.en] ||= []).push(k / 400); });
  console.log(name.padEnd(12), Object.entries(by).map(([s, a]) => `${s}: ${(100 * a.reduce((x, y) => x + y) / a.length).toFixed(0)}%`).join(' | '));
  const stars = [], best5 = [];
  for (let r = 0; r < RUNS; r++) {
    const rec = RR.newLessonRecord(); let best = 0;
    for (let f = 0; f < 5; f++) {
      const fl = RR.newFlight(rec); let s = 0;
      for (const l of LEVELS) { const { q } = RR.nextQuestion(Q, l, rec, fl); const ok = !!fn(q); s += ok; RR.recordFirstLaunch(rec, fl, q, ok); }
      if (!f) stars.push(s); best = Math.max(best, s);
    }
    best5.push(best);
  }
  const m = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
  console.log(' first flight stars mean', m(stars), '| 8+ stars', (100 * stars.filter(s => s >= 8).length / RUNS).toFixed(2) + '%', '| shown best after 5 flights mean', m(best5));
}
// Learners with a skill chance that grows with each question of the skill
const START = { struggling: [.45, .30, .20], typical: [.80, .60, .40], advanced: [.97, .92, .85] };
for (const [name, base] of Object.entries(START)) {
  const F = 10, right = Array(F).fill(0), lv = [[], [], []], back = [], gapQ = []; let owed = 0, missedAll = 0, unresolved = 0, streak4 = 0;
  for (let r = 0; r < RUNS; r++) {
    const rec = RR.newLessonRecord(), gain = {}, wait = {}; let n = 0;
    for (let f = 0; f < F; f++) {
      const fl = RR.newFlight(rec); let s = 0, b = 0;
      LEVELS.forEach((l, i) => {
        const { q } = RR.nextQuestion(Q, l, rec, fl), sk = q.skill.en; n++;
        if (sk in wait) { gapQ.push(n - wait[sk][0]); back.push(f - wait[sk][1]); delete wait[sk]; }
        const ok = rnd() < Math.min(.98, base[l - 1] + .03 * (gain[sk] || 0)); gain[sk] = (gain[sk] || 0) + 1;
        s += ok; if (l === 1) b += ok; if (!f) lv[l - 1].push(ok);
        RR.recordFirstLaunch(rec, fl, q, ok);
        if (!ok) { missedAll++; wait[sk] = [n, f]; }
      });
      right[f] += s; if (!f && b <= 1) streak4++;
    }
    unresolved += Object.keys(rec.review).length; owed += Object.keys(wait).length;
  }
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length, share = k => (100 * back.filter(x => x === k).length / back.length).toFixed(0) + '%';
  console.log(`${name}: first flight by level ${lv.map(a => (100 * avg(a)).toFixed(0) + '%')}; stars by flight ${right.map(x => (x / RUNS).toFixed(1)).join(' ')}; missed skill returns same flight ${share(0)}, next ${share(1)}, later ${(100 * back.filter(x => x > 1).length / back.length).toFixed(0)}% (max ${Math.max(...back)}); 0-1 of 4 basic right in flight 1: ${(100 * streak4 / RUNS).toFixed(0)}%; skills still on review list after 10: ${(unresolved / RUNS).toFixed(1)}`);
}
