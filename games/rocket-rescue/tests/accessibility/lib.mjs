// Helpers for the accessibility checks. Serves the frozen build; changes nothing in it.
import { serve, playwright } from '../developer/lib.mjs';
export const { chromium } = playwright(); export const srv = await serve(); export const b = await chromium.launch();
let bad = 0; export const done = async () => { await b.close(); srv.close(); console.log(`\nfailed checks: ${bad}`); process.exitCode = bad ? 1 : 0; };
export const say = (id, ok, note = '') => { if (ok === false) bad++; console.log(`${ok === null ? 'INFO' : ok ? 'ok  ' : 'FAIL'} ${id} ${note}`); };
// ONLY=regex runs some checks
export async function run(id, fn) { if (process.env.ONLY && !new RegExp(process.env.ONLY).test(id)) return; try { await fn(); } catch (e) { say(id, false, 'script stopped: ' + String(e.stack || e).slice(0, 500)); } }
export async function open(o = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', ...o.ctx }); const lang = o.lang === undefined ? process.env.RRLANG || 'en' : o.lang; // null = leave the first-visit default
  if (lang) await ctx.addInitScript(l => { try { if (!localStorage.length) localStorage.setItem('rocketRescue.v1', JSON.stringify({ v: 1, settings: { lang: l } })); } catch {} }, lang);
  if (o.init) await ctx.addInitScript(o.init);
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
// contrast of every visible HTML text run against the pixels really drawn behind it
export const low = []; let n = 0; export const count = () => n; export const probe = async (p, w) => {
    const items = await p.evaluate(() => { const o = [], tw = document.createTreeWalker(document.querySelector('dialog[open]') || document.getElementById('app'), 4); while (tw.nextNode()) { const e = tw.currentNode.parentElement; if (!tw.currentNode.data.trim() || !e.offsetParent && !(e instanceof SVGElement) || e.closest('.sr,.logo,svg') || !e.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true })) continue; let cut = false; for (let a = e; a; a = a.parentElement) if (getComputedStyle(a).clipPath !== 'none' && a.offsetWidth < 9) cut = true; if (cut) continue; const r = document.createRange(); r.selectNodeContents(tw.currentNode); const q = r.getBoundingClientRect(), s = getComputedStyle(e); if (q.width < 2 || q.top < 0 || q.bottom > innerHeight) continue; let op = 1; for (let a = e; a; a = a.parentElement) op *= getComputedStyle(a).opacity; o.push({ t: tw.currentNode.data.trim().slice(0, 24), x: q.x, y: q.y, w: q.width, h: q.height, c: s.color, big: parseFloat(s.fontSize) >= 24 || parseFloat(s.fontSize) >= 18.66 && s.fontWeight >= 700, op }); } return o; });
    const tag = await p.addStyleTag({ content: '*{color:transparent!important}' }), img = (await p.screenshot()).toString('base64'); await tag.evaluate(e => e.remove());
    const res = await p.evaluate(async ([items, img]) => { const im = new Image(); im.src = 'data:image/png;base64,' + img; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const L = a => { const f = a.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }; return items.map(i => { const d = x.getImageData(i.x, i.y, Math.max(1, i.w), Math.max(1, i.h)).data, fg = L(i.c.match(/[\d.]+/g).slice(0, 3).map(Number)), cr = []; for (let k = 0; k < d.length; k += 16) { const l = L([d[k], d[k + 1], d[k + 2]]); cr.push([(Math.max(l, fg) + .05) / (Math.min(l, fg) + .05), [d[k], d[k + 1], d[k + 2]]]); } cr.sort((a, b) => a[0] - b[0]); const q = cr[Math.floor(cr.length * .1)], md = cr[cr.length >> 1]; return { ...i, r: +q[0].toFixed(2), bg: q[1] + ' median ' + md[0].toFixed(2) }; }); }, [items, img]);
    for (const r of res) { n++; if (r.r < (r.big ? 3 : 4.5)) low.push(`${w}: "${r.t}" ${r.r} (${r.c}) behind ${r.bg}`); } };
