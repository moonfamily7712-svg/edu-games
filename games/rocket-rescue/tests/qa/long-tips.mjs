// node tests/qa/long-tips.mjs : Lessons 5 and 6. Text against Dan's file, answers worked out again, and the tip for every number she could give: is it true, and does it fit?
import { loadGame } from '../developer/lib.mjs'; import { readFileSync } from 'node:fs';
const C = loadGame().castle, src = JSON.parse(readFileSync('/tmp/data/rocket-rescue-grade-4-1.json', 'utf8')), unit = JSON.parse(readFileSync(new URL('../../build/lessons/4-1-U3.json', import.meta.url), 'utf8'));
const by = new Map(src.questions.map(z => [z.id, z])), bad = [], n = {}; let cnt = 0;
const add = (k, id) => (n[k] ||= new Set()).add(id.slice(-6));
const borrow = (a, b) => { let up = 0, any = false; for (let i = 0; i < 4; i++) { const p = 10 ** i, d = Math.floor(a / p) % 10 - up - Math.floor(b / p) % 10; up = d < 0 ? 1 : 0; any ||= up > 0; } return any; };
const perms = (l, k) => k ? l.flatMap((d, i) => perms(l.filter((_, j) => j !== i), k - 1).map(r => d + '' + r)) : [''];
for (const q of unit.questions.filter(q => /L[56]$/.test(q.lesson))) {
  const z = by.get(q.id), c = q.castle;
  for (const k of ['ko', 'en']) for (const f of ['question', 'explanation', 'choices']) if (JSON.stringify(z[f][k]) !== JSON.stringify(q[f][k])) bad.push(q.id + ' differs ' + f);
  if (z.answer !== q.answer) bad.push(q.id + ' answer');
  const own = (z.question.ko + ' ' + z.choices.ko.join(' ') + ' 0').replace(/(\d),(?=\d{3})/g, '$1').match(/\d+/g).map(Number);
  let a = c.a, b = c.b;
  if (c.kind === 'cards') { const g = /가장 작은 세/.test(z.question.ko) ? 1 : -1, d = c.cards, p3 = perms(d, 3).map(Number).filter(v => v > 99).sort((x, y) => g * (x - y))[0], left = d.filter(v => !String(p3).includes(v)); b = perms(left, 2).map(Number).filter(v => v > 9).sort((x, y) => g * (y - x))[0]; a = p3; if (d.some(v => !own.includes(v))) bad.push(q.id + ' cards'); if (d.includes(0)) add('a card is 0', q.id); }
  else if (c.kind === 'two') a = c.n * c.each;
  else for (const v of [c.a, c.b, c.x, c.y, c.t, c.q, c.kind === 'number' && c.want === 'given' ? c.r : undefined]) if (v !== undefined && !own.includes(v)) bad.push(q.id + ' number ' + v + ' is not in the question');
  const Q = Math.floor(a / b), r = a % b;
  if (C.dials(c)) {
    const g = C.goals(c), marked = z.choices.ko[z.answer].match(/\d+/g).map(Number); if (g[0] !== Q || (g.length > 1 && g[1] !== r) || (marked.length === 2 ? marked.join() !== g.join() : marked[0] !== (c.way === 'A' ? Q : r))) bad.push(q.id + ' goals ' + g + ' marked ' + marked);
    if (Q % 10 === 0) add('0 in the ones of the quotient', q.id); if (r === 0 && g.length > 1) add('remainder 0 asked', q.id);
    for (let x = 1; x < 100; x++) if (x !== Q) { cnt++; const t = C.tip(c, x, 1), ok = { castleD1: x === 10 * Q, castleD2: 10 * x === Q, castleD3: x < Q, castleD4: x > Q, castleD35: c.kind === 'two', castleD36: c.kind === 'fix' && x === c.x, castleD38: c.kind === 'cards' }[t]; if (!ok) bad.push([q.id, 1, x, t].join()); add('1 ' + c.kind + ' ' + t, q.id); }
    if (g.length > 1) for (let x = 0; x < 100; x++) if (x !== r) { cnt++; const t = C.tip(c, x, 2), ok = { castleD5: x === Q, castleD6: x >= b, castleD7: x === b - r, castleD8: borrow(a, Q * b), castleD8b: !borrow(a, Q * b), castleD37: x === c.y }[t]; if (!ok) bad.push([q.id, 2, x, t].join()); add('2 ' + c.kind + ' ' + t, q.id); if (/D8/.test(t) && x === Q) add('D8 for x = quotient', q.id); if (/D8/.test(t) && x >= b) add('D8 for x >= divisor (' + x + ' for ' + b + ')', q.id); }
  } else if (C.typed(c)) {
    const y = { step: () => a - b * c.t, divisor: () => c.a / c.q, road: () => a / b + 1, lake: () => a / b, full: () => Q, bus: () => Q + 1, number: () => c.b * c.q + c.r }[c.kind](); if (C.answer(c) !== y) bad.push(q.id + ' answer ' + y);
    for (let x = 0; x <= 1100; x++) if (x !== y) { cnt++; const t = C.tip(c, x), ok = { castleD13: x === r, castleD14: x === Q + 1, castleD15: x === Q, castleD16: x === r, castleD21: x === c.b * c.q, castleD10: x === c.b * c.r + c.q, castleD19: x === c.b * (c.q + 1), castleD29: x === Math.floor(y / 10), castleD32: x === y - 1, castleD33: x === y + 1, castleD30: borrow(a, b * c.t), castleD30b: !borrow(a, b * c.t) }[t] ?? true; if (!ok) bad.push([q.id, x, t].join()); add(c.kind + (c.want || '') + ' ' + t, q.id); }
  } else z.choices.ko.forEach((w, i) => { if (i !== z.answer) { cnt++; const t = C.tip(c, w); add(c.kind + ' ' + t, q.id); if (process.env.PRINT) console.log(q.id.slice(-6), JSON.stringify(c.list || [c.a, c.b]), w, t); } });
}
console.log(cnt, 'numbers; bad', bad.length, bad.slice(0, 30)); for (const k of Object.keys(n).sort()) console.log(k, n[k].size, [...n[k]].slice(0, 6).join(' '));
if (process.env.TEXT) for (const q of unit.questions.filter(q => /L[56]$/.test(q.lesson) && (q.castle.per || ['bus', 'full', 'road', 'lake', 'two', 'cards', 'fix'].includes(q.castle.kind)))) console.log(q.id.slice(-6), q.castle.kind, q.castle.per || '', JSON.stringify(q.castle.unit || ''), '|', q.question.ko, '|', q.question.en, '=>', q.choices.ko[q.answer]);
