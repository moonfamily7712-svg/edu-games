// Simulated players only, not child evidence. First shots in Unit 2 Lesson 2. node tests/learning/sling.mjs [runs]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadGame, root } from '../developer/lib.mjs';
const RR = loadGame(), S = RR.sling, RUNS = Number(process.argv[2] || 3000);
const Q = JSON.parse(readFileSync(join(root, 'build/lessons/4-1-U2.json'), 'utf8')).questions.filter(q => q.lesson === '4-1-U2-L2');
const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)], near = v => Math.max(5, Math.min(175, Math.round(v / 5) * 5));
const normal = sd => sd * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const nearest = (list, v) => [...list].sort((a, b) => Math.abs(a - v) - Math.abs(b - v))[0];
const moons = () => rnd() < .25;
const any = q => (q.scene.kind === 'who' ? pick(q.scene.readings) : 5 * (1 + Math.floor(rnd() * 35)));
// looks at the opening only, never at a number. Hidden towers give nothing to look at
const eye = sd => q => { const { scene } = q; if (scene.hidden) return any(q); const v = S.answer(scene) + normal(sd); return scene.kind === 'who' ? nearest(scene.readings, v) : near(v); };
const onRow = (q, row) => { const { scene } = q; if (scene.hidden) return scene.kind === 'fix' ? 180 - S.answer(scene) : scene.to; const v = S.reads(scene.to)[row]; return scene.kind === 'who' ? nearest(scene.readings, v) : v; };
const agents = {
  'random number': any,
  'eye, sd 15': eye(15), 'eye, sd 10': eye(10), 'eye, sd 5': eye(5),
  'always inner row at the tower': q => onRow(q, 'inner'),
  'either row at the tower': q => onRow(q, pick(['inner', 'outer'])),
  'right row, one side only': q => onRow(q, S.row(q.scene)),
};
const by = fn => { const out = {}; Q.forEach(q => { let k = 0; for (let n = 0; n < 400; n++) k += q.scene ? S.evaluate(q.scene, fn(q)).right : moons(); (out[q.skill.en] ||= []).push(k / 400); }); return Object.entries(out).map(([s, a]) => `${s} ${(100 * a.reduce((x, y) => x + y) / a.length).toFixed(0)}%`).join(' | '); };
const first = {}, second = {}, eights = {};
for (const [name, fn] of Object.entries(agents)) {
  let sum = 0, high = 0;
  for (let r = 0; r < RUNS; r++) {
    const rec = RR.newLessonRecord(), fl = RR.newFlight(rec); let s = 0;
    RR.FLIGHT_LEVELS.forEach((l, i) => { const { q } = RR.nextQuestion(Q, l, rec, fl), ok = q.scene ? S.evaluate(q.scene, fn(q)).right : moons(); s += ok; RR.recordFirstLaunch(rec, fl, q, ok); if (name === 'random number' && i < 3) { const t = [first, second, eights][i]; t[q.skill.en] = (t[q.skill.en] || 0) + 1; } });
    sum += s; high += s >= 8;
  }
  console.log(`${name}: stars ${(sum / RUNS).toFixed(1)}, 8+ in ${(100 * high / RUNS).toFixed(1)}%\n   ${by(fn)}`);
}
const share = o => Object.entries(o).map(([k, n]) => `${k} ${(100 * n / RUNS).toFixed(0)}%`).join(', ');
console.log('question 1:', share(first), '\nquestion 2:', share(second), '\nquestion 3:', share(eights));
// which tip do likely mistakes get?
const tips = {};
Q.filter(q => q.scene && !q.scene.hidden).forEach(q => { const { scene } = q, a = S.reads(scene.from), b = S.reads(scene.to), ans = S.answer(scene);
  const slips = scene.kind === 'between' || scene.kind === 'three' ? { 'tower mark only, inner': b.inner, 'tower mark only, outer': b.outer, 'rows crossed': Math.abs(a.inner - b.outer), 'ten off': ans + 10 } : { 'wrong row': 180 - ans, 'ten off': ans + 10, 'five off': ans + 5 };
  Object.entries(slips).forEach(([k, v]) => { if (v === ans) k += ' = RIGHT ANSWER'; else if (v > 180) return; const key = `${scene.kind}: ${k} -> ${v === ans ? '' : S.tip(q, v)}`; tips[key] = (tips[key] || 0) + 1; }); });
console.log(tips);
// second shot, no numbers read except her own missed one: she sees how far her labelled line is from the tower
for (const [a, b] of [[10, 5], [5, 3]]) { let tried = 0, hit = 0; Q.filter(q => q.scene && !q.scene.hidden && q.scene.kind !== 'who').forEach(q => { for (let n = 0; n < 400; n++) { const v = eye(a)(q), ans = S.answer(q.scene); if (v === ans) continue; tried++; hit += near(ans + normal(b)) === ans; } }); console.log(`eye sd ${a}, correcting with sd ${b}: second shot right ${(100 * hit / tried).toFixed(0)}% (never a star)`); }
