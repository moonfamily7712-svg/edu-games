// Shared by the lesson checks: open a lesson, pin one question, launch by key, record focus and live messages.
import { open as openMap, st } from './lib.mjs'; export * from './lib.mjs';
export const spy = () => { window.__live = []; window.__focus = []; document.addEventListener('DOMContentLoaded', () => { new MutationObserver(() => document.querySelectorAll('[role=status]').forEach(r => { const t = r.textContent; if (t && __live.at(-1) !== t) __live.push(t); })).observe(document.body, { childList: true, subtree: true, characterData: true });
  let last = null; const tick = () => { const e = document.activeElement; if (e !== last) { last = e; __focus.push(e.tagName + '.' + (e.className || '').toString().split(' ')[0] + ':' + (e.getAttribute('aria-label') || e.textContent || '').slice(0, 40)); } requestAnimationFrame(tick); }; tick(); }); };
export const open = (o = {}) => openMap({ init: spy, ...o });
export const puzzle = p => p.evaluate(() => __rr.puzzle);
export const pin = (p, id) => p.evaluate(id => { RR.store.data.seen['lesson-planet'] = 1; const q = RR.units['4-1-U1'].file.questions.find(x => x.id.endsWith(id)); if (!RR.__next) RR.__next = RR.nextQuestion; RR.nextQuestion = () => ({ q }); RR.startLesson(RR.game.planet('p3'), q.lesson); }, id);
export const keyLaunch = async (p, i, viaMoon) => { const n = (await st(p)).attempt; await p.keyboard.press(String(i + 1)); if (viaMoon) await p.keyboard.press('l'); else { await p.locator('button.lever').focus(); await p.keyboard.press('Enter'); } await p.waitForFunction(k => __rr.state.attempt === k + 1 && !__rr.state.flying, n); await p.waitForTimeout(220); };
export const wrongs = z => [0, 1, 2, 3].filter(i => i !== z.answer.moon);
export const active = p => p.evaluate(() => { const e = document.activeElement; return e.tagName + '.' + (e.className || '') + ':' + (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 60); });
