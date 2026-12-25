// Shared by the slingshot checks: open Unit 2 Lesson 2 at one question, set and fire by key.
import { open as openMap, st, puzzle } from './lesson-lib.mjs'; export * from './lesson-lib.mjs';
export const L = '4-1-U2-L2';
export const open = async (o = {}) => { const p = await openMap(o); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.evaluate(() => { RR.store.data.seen.sling = 1; }); return p; };
export const show = async (p, id, misses = []) => {
  await p.evaluate(({ id, misses, L }) => {
    const all = RR.questionsOf('4-1-U2', L), q = all.find(x => x.id === `${L}-${id}`), i = Math.max(RR.FLIGHT_LEVELS.lastIndexOf(q.level), 0), used = new Set([q.id]), items = [];
    for (let n = 0; n < i; n++) { const z = all.find(x => x.level === RR.FLIGHT_LEVELS[n] && !used.has(x.id)); used.add(z.id); items.push([z.id, '0123', '', 'done', 0]); }
    items.push([q.id, '0123', misses.map(v => (q.scene?.readings ? String(q.scene.readings.indexOf(v)) : '')).join(''), misses.length > 1 ? 'collect' : 'pick', 0, misses]);
    const r = RR.newLessonRecord(); r.now = { i, items, missed: [], plan: null, review: [], left: 2, counted: true }; RR.store.data.lessons[L] = r; RR.openLesson(RR.game.planet('p6'), L);
  }, { id, misses, L });
  await p.waitForFunction(id => (__rr.screen === 'play' && __rr.puzzle?.id.endsWith('-' + id)) || __rr.screen === 'moment', id);
  if (await p.evaluate(() => __rr.screen === 'moment')) { await p.locator('.moment .next').click(); await p.waitForFunction(() => __rr.screen === 'play'); }
  await p.waitForTimeout(80); return puzzle(p);
};
export const set = async (p, z, v) => { if (z.question.scene.readings) { await p.keyboard.press(String(z.order.findIndex(k => z.question.scene.readings[k] === v) + 1)); return; } await p.locator('.sa-spin').focus(); for (let i = 0; i < 4; i++) await p.keyboard.press('Backspace'); await p.keyboard.type(String(v)); };
export const fire = async (p, viaL) => { const n = (await st(p)).attempt; if (viaL) await p.keyboard.press('l'); else { await p.locator('button.lever').focus(); await p.keyboard.press('Enter'); } await p.waitForFunction(k => __rr.state.attempt === k + 1 && !__rr.state.flying, n); await p.waitForTimeout(260); };
export const wrong = z => { const s = z.question.scene, n = z.answer.angle; if (s.readings) return z.order.map(k => s.readings[k]).filter(r => r !== n); return [180 - n, n + 15, n - 15, n + 30, n - 30].filter(v => { const a = s.from + s.dir * v; return v !== n && v > 0 && v <= 180 && a >= 0 && a <= 180; }); };
export const looks = p => p.evaluate(() => document.querySelector('#question > .sr').textContent);
// one question of each kind
export const KINDS = { right: '001', left: '016', between: '045', who: '055', fix: '071', three: '085', gap: '092' };
