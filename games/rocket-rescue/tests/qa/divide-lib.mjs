// Helpers for Unit 3 Lessons 3 and 4. Expected numbers are worked out here from the numbers of the question, not by the game.
import * as k from './castle-lib.mjs'; import { mkdirSync } from 'node:fs'; export * from './castle-lib.mjs';
export const pics = '/tmp/qa/d'; mkdirSync(pics, { recursive: true });
export const all = k.src.questions.filter(z => /U3-L[34]-/.test(z.id));
export const math = c => { const a = c.kind === 'back' ? (c.was === '+' ? c.wrong - c.by : c.wrong + c.by) : c.a, b = c.b ?? c.by; return { a, b, q: Math.floor(a / b), r: a % b }; };
export const castle = p => p.evaluate(() => __rr.puzzle.question.castle);
export const type = (p, v) => p.evaluate(v => { for (const d of String(v)) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: d, bubbles: true, cancelable: true })); }, v);
// puts her number in through the dials, whatever has the focus
export async function set(p, v) { const d = p.locator('.cs-dial'); if (!await d.first().isVisible()) await k.hit(p, p.locator('.cs-type')); await d.nth(0).focus(); await p.keyboard.press(v > 9 ? String(Math.floor(v / 10)) : 'Backspace'); await d.nth(1).focus(); await p.keyboard.press(String(v % 10)); }
export async function send(p) { const n = (await k.st(p)).attempt; await k.hit(p, p.locator('button.lever')); await k.landed(p, n + 1); }
export const go = async (p, v) => { await set(p, v); await send(p); };
export const rec = async (p, L) => (await k.saved(p)).lessons['4-1-U3-' + L];
export const shot = (p, n) => p.waitForTimeout(250).then(() => p.screenshot({ path: `${pics}/${n}.png` }));
