// Helpers for Unit 3 Lessons 5 and 6. Expected numbers are worked out here, not by the game.
import * as d from './divide-lib.mjs'; import { mkdirSync } from 'node:fs'; export * from './divide-lib.mjs';
export const pics = '/tmp/qa/l'; mkdirSync(pics, { recursive: true });
export const all = d.src.questions.filter(z => /U3-L[56]-/.test(z.id));
const perms = (l, k) => k ? l.flatMap((x, i) => perms(l.filter((_, j) => j !== i), k - 1).map(r => x + '' + r)) : [''];
export const math = c => { let a = c.a, b = c.b; if (c.kind === 'two') a = c.n * c.each; if (c.kind === 'cards') { const g = c.want === 'least' ? 1 : -1; a = perms(c.cards, 3).map(Number).filter(v => v > 99).sort((x, y) => g * (x - y))[0]; b = perms(c.cards.filter(v => !String(a).includes(v)), 2).map(Number).filter(v => v > 9).sort((x, y) => g * (y - x))[0]; } if (c.kind === 'number') a = c.b * c.q + c.r; if (c.kind === 'divisor') b = a / c.q; return { a, b, q: Math.floor(a / b), r: a % b }; };
export const shot = (p, n) => p.waitForTimeout(250).then(() => p.screenshot({ path: `${pics}/${n}.png` }));
// opens question n ('L6-069') at the last place of its level, or at o.at; the questions before it count as done
export async function show(p, n, o = {}) {
  const id = '4-1-U3-' + n, L = id.slice(0, 9);
  await p.evaluate(({ id, L, at }) => { const all = RR.questionsOf('4-1-U3', L), z = all.find(x => x.id === id), lv = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3], i = at ?? lv.lastIndexOf(z.level), items = [], used = new Set([id]); for (let k = 0; k < i; k++) { const y = all.find(x => x.level === lv[k] && !used.has(x.id)), w = y.castle.way; used.add(y.id); items.push([y.id, '0123', '', 'done', 0, ...(w === 'B' ? [] : w === 'A4' ? [[], []] : [[]])]); } items.push([id, RR.choiceOrder(z, () => .999).join(''), '', 'pick', 0]); const r = RR.newLessonRecord(); r.now = { i, items, missed: [], plan: null, review: [], left: 2, counted: true }; RR.store.data.lessons[L] = r; RR.openLesson(RR.game.planet('p7'), L); }, { id, L, at: o.at });
  await d.ready(p); await d.pass(p); if ((await d.pz(p)).id !== id) throw new Error('opened ' + (await d.pz(p)).id); await p.waitForTimeout(60); return d.byId.get(id);
}
