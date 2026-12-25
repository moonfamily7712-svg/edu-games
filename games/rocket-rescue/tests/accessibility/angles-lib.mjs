// Shared by the checks of Unit 2 Lessons 1 and 3: open one question, choose, send with real keys.
import { open as openMap, st, puzzle } from './lesson-lib.mjs'; export * from './lesson-lib.mjs';
export const BIG = 'html{font-size:200%!important}';
export const open = async (o = {}) => { const p = await openMap(o); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.evaluate(() => { RR.store.data.seen.sling = 1; RR.store.data.seen['lesson-planet'] = 1; }); return p; };
export const show = async (p, id) => { // id: L1-001
  await p.evaluate(id => {
    const L = '4-1-U2-' + id.slice(0, 2), all = RR.questionsOf('4-1-U2', L), q = all.find(x => x.id === '4-1-U2-' + id), i = Math.max(RR.FLIGHT_LEVELS.lastIndexOf(q.level), 0), used = new Set([q.id]), items = [];
    for (let n = 0; n < i; n++) { const z = all.find(x => x.level === RR.FLIGHT_LEVELS[n] && !used.has(x.id)); used.add(z.id); items.push([z.id, '0123', '', 'done', 0]); }
    items.push([q.id, RR.choiceOrder(q, () => .999).join(''), '', 'pick', 0]);
    const r = RR.newLessonRecord(); r.now = { i, items, missed: [], plan: null, review: [], left: 2, counted: true }; RR.store.data.lessons[L] = r; RR.openLesson(RR.game.planet('p6'), L);
  }, id);
  await p.waitForFunction(id => (__rr.screen === 'play' && __rr.puzzle?.id.endsWith(id)) || __rr.screen === 'moment', id);
  if (await p.evaluate(() => __rr.screen === 'moment')) { await p.locator('.moment .next').click(); await p.waitForFunction(id => __rr.screen === 'play' && __rr.puzzle?.id.endsWith(id), id); }
  await p.waitForTimeout(60); return puzzle(p);
};
// k = 0: the right one; 1 or 2: a wrong one
export const choose = async (p, z, k = 0) => {
  const s = z.question.scene, good = s ? z.answer.card : z.answer.moon;
  if (s && !s.readings) { const n = z.answer.angle, v = k ? [180 - n, n + 10, n - 10, n + 25].filter(v => v > 0 && v <= 180 && v !== n)[k - 1] : n; await p.locator('.sa-spin').focus(); for (let i = 0; i < 4; i++) await p.keyboard.press('Backspace'); await p.keyboard.type(String(v)); return v; }
  const i = k ? [0, 1, 2, 3].filter(i => i !== good)[k - 1] : good; await p.keyboard.press(String(i + 1)); return i;
};
export const send = async (p, lever) => { const n = (await st(p)).attempt; if (lever) { await p.locator('button.lever').focus(); await p.keyboard.press('Enter'); } else await p.keyboard.press('l'); await p.waitForFunction(k => __rr.state.attempt === k + 1 && !__rr.state.flying, n); await p.waitForTimeout(350); };
export const KINDS = { big: 'L1-001', second: 'L1-043', square: 'L1-054', fans: 'L1-026', meaning: 'L1-034', clocks: 'L1-062', sides: 'L1-073', order: 'L1-084', groups: 'L1-092', dotR: 'L3-001', dotL: 'L3-013', drawing: 'L3-025', steps: 'L3-042', row: 'L3-054', more: 'L3-066', join: 'L3-081', inside: 'L3-091' };
