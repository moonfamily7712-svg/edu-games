// Helpers for the accessibility checks. Serves the frozen build; changes nothing in it.
import { serve, playwright } from '../developer/lib.mjs';
export const { chromium } = playwright(); export const srv = await serve(); export const b = await chromium.launch();
let bad = 0; export const done = async () => { await b.close(); srv.close(); console.log(`\nfailed checks: ${bad}`); process.exitCode = bad ? 1 : 0; };
export const say = (id, ok, note = '') => { if (ok === false) bad++; console.log(`${ok === null ? 'INFO' : ok ? 'ok  ' : 'FAIL'} ${id} ${note}`); };
export async function run(id, fn) { try { await fn(); } catch (e) { say(id, false, 'script stopped: ' + String(e.stack || e).slice(0, 500)); } }
export async function open(o = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', ...o.ctx }); if (o.init) await ctx.addInitScript(o.init);
  const p = await ctx.newPage(); await p.goto(srv.url); await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
  if (o.css) { await p.addStyleTag({ content: o.css }); await p.evaluate(() => dispatchEvent(new Event('resize'))); await p.waitForTimeout(80); }
  await p.evaluate(s => { __rr.speed = s; }, o.speed || 12); return p;
}
export const st = p => p.evaluate(() => __rr.state);
// real Tab presses until the focused element matches; proves it is reachable
export async function tabTo(p, sel, text) {
  for (let i = 0; i < 45; i++) {
    if (await p.evaluate(([s, t]) => { const e = document.activeElement; return e && e.matches(s) && (!t || (e.getAttribute('aria-label') || e.innerText).trim() === t); }, [sel, text])) return i;
    await p.keyboard.press('Tab');
  } throw new Error('Tab never reached ' + sel + ' ' + (text || ''));
}
export async function ax(p) { const c = await p.context().newCDPSession(p); const { nodes } = await c.send('Accessibility.getFullAXTree'); await c.detach(); return nodes.filter(n => !n.ignored).map(n => ({ role: n.role?.value, name: n.name?.value || '', desc: n.description?.value || '', props: Object.fromEntries((n.properties || []).map(q => [q.name, q.value.value])) })); }
export const enter = async (p, k) => { await p.locator(`.look-${k} button`).click(); await p.waitForFunction(() => __rr.screen === 'play'); if (k === 1) { await p.locator('dialog[open]').waitFor(); await p.keyboard.press('Escape'); await p.locator('dialog').waitFor({ state: 'detached' }); } else await p.locator('.coach').waitFor(); };
export const fired = (p, n) => p.waitForFunction(k => __rr.state.attempt === k + 1 && !__rr.state.flying, n);
