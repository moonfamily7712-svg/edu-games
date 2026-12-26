// node tests/qa/divide-tips.mjs : every number she could set on the dials (all A and A4 questions), and 0 to 1100 for written ones: is the tip true and does it fit?
import { loadGame } from '../developer/lib.mjs'; import { readFileSync } from 'node:fs';
const C = loadGame().castle, src = JSON.parse(readFileSync('/tmp/data/rocket-rescue-grade-4-1.json', 'utf8')), unit = JSON.parse(readFileSync(new URL('../../build/lessons/4-1-U3.json', import.meta.url), 'utf8'));
const by = new Map(src.questions.map(z => [z.id, z])), bad = [], n = {}, noBorrow = []; let cnt = 0;
const add = (k, id) => { (n[k] ||= []).push(id); };
for (const q of unit.questions.filter(q => /L[34]$/.test(q.lesson))) {
  const z = by.get(q.id), c = q.castle;
  for (const k of ['ko', 'en']) for (const f of ['question', 'explanation', 'choices']) if (JSON.stringify(z[f][k]) !== JSON.stringify(q[f][k])) bad.push(q.id + ' differs ' + f);
  if (z.answer !== q.answer) bad.push(q.id + ' answer');
  if (C.dials(c)) {
    const nums = z.explanation.ko, first = c.kind === 'back' ? (c.was === '+' ? c.wrong - c.by : c.wrong + c.by) : c.a, b = c.b ?? c.by, Q = Math.floor(first / b), r = first % b;
    const g = C.goals(c); if (g[0] !== Q || (g.length > 1 && g[1] !== r)) bad.push(q.id + ' goals');
    for (let x = 1; x < 100; x++) if (x !== Q) { cnt++; const t = C.tip(c, x, 1); const ok = { castleD1: x === 10 * Q, castleD2: 10 * x === Q, castleD3: x < Q, castleD4: x > Q, castleD24: c.kind === 'back', castleM26: c.kind === 'back' }[t]; if (!ok) bad.push([q.id, 1, x, t].join()); add('1 ' + t, q.id); }
    if (g.length > 1) { const w = Q * b, bor = (first % 10 < w % 10) || (Math.floor(first / 10) % 10 < Math.floor(w / 10) % 10); if (!bor) noBorrow.push(q.id);
      for (let x = 0; x < 100; x++) if (x !== r) { cnt++; const t = C.tip(c, x, 2); const ok = { castleD5: x === Q, castleD6: x >= b, castleD7: x === b - r, castleD8: true }[t]; if (!ok) bad.push([q.id, 2, x, t].join()); if (t === 'castleD8' && x >= b) add('2 D8 though x>=b', q.id + ':' + x); if (t === 'castleD8' && x === b - r) add('D8 for d-r=q', q.id); add('2 ' + t, q.id); } }
  } else if (C.typed(c)) { const y = C.answer(c); for (let x = 0; x <= 1100; x++) if (x !== y) { cnt++; const t = C.tip(c, x); const m = c.a ? [Math.floor(c.a / c.b), c.a % c.b] : [];
    const ok = { castleD13: x === m[1], castleD14: x === m[0] + 1, castleD15: x === m[0], castleD16: x === m[1], castleD21: x === c.b * c.q, castleD10: x === c.b * c.r + c.q, castleD19: x === c.b * (c.q + 1), castleD1: x === 10 * y }[t] ?? true; if (!ok) bad.push([q.id, x, t].join()); add(c.kind + ' ' + t, q.id); } }
}
console.log(cnt, 'numbers; bad', bad.length, bad.slice(0, 20)); for (const k of Object.keys(n).sort()) console.log(k, n[k].length, 'in', new Set(n[k]).size, n[k].slice(0, 3).join(' '));
console.log('tip D8 talks of borrowing, nothing borrowed in', noBorrow.length, 'questions', noBorrow.slice(0, 6).join(' '));
