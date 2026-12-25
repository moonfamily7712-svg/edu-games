// QA helpers for the merge room. Own counting: 32 babies = 1 of stage 6. Never uses the game's counts to judge the game.
import { createServer } from 'node:http'; import { readFileSync, existsSync, mkdirSync } from 'node:fs'; import { join, extname } from 'node:path'; import assert from 'node:assert/strict';
import { game, chromium, check } from './qalib.mjs'; export { game, chromium, check, assert };
export const pics = '/tmp/qa/e'; mkdirSync(pics, { recursive: true }); export const KEY = 'rocketRescue.v1';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
// one address, and the folder behind it can be changed: an update of the site
export const serve = (dir = join(game, 'build')) => new Promise(r => { const o = { dir, close: () => s.close() }, s = createServer((q, a) => { let p = q.url.split('?')[0]; if (p === '/') p = '/index.html'; const f = join(o.dir, p); if (!existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': T[extname(f)] || 'text/plain', 'cache-control': 'no-store' }); a.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => { o.url = `http://127.0.0.1:${s.address().port}/`; r(o); }); });
export const save = (o = {}) => ({ v: 1, settings: { lang: 'ko', ...(o.settings || {}) }, rescues: 16, built: 7, ...o, ...(o.settings ? { settings: { lang: 'ko', ...o.settings } } : {}) });
export async function context(b, url, { size = [390, 844], touch = false, reduced = false, data, init } = {}) { const c = await b.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: touch, isMobile: touch, locale: 'ko-KR', reducedMotion: reduced ? 'reduce' : 'no-preference' }); c.reqs = []; c.on('request', r => { if (!r.url().startsWith(url) && !/^(data|blob|about|file):/.test(r.url())) c.reqs.push(r.url()); }); if (data) await c.addInitScript(([k, d]) => { if (!localStorage.length) localStorage.setItem(k, JSON.stringify(d)); }, [KEY, data]); if (init) await c.addInitScript(init); return c; }
export async function page(c, url, speed = 1) { const p = await c.newPage(); p.setDefaultTimeout(6000); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(url); await p.waitForFunction(() => window.__rr && __rr.screen === 'map'); await p.evaluate(s => { __rr.speed = s; }, speed); return p; }
export const toRoom = async (p, tap) => { const hit = l => tap ? l.tap() : l.click(); await hit(p.locator('.topbar .pill-btn')); await hit(p.locator('.base-links .btn').first()); await p.waitForFunction(() => __rr.screen === 'merge'); };
export const raw = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
// what the cards show: { '1-2': 3 } = three of family 1, stage 2
export const shown = p => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.mr-card')].map(c => { const f = c.closest('.mr-family').className.match(/f(\d)/)[1], s = c.className.match(/\bs(\d)/)[1], n = c.querySelector('.mr-count'); return [f + '-' + s, n.hidden ? c.querySelectorAll('.mr-fig:not(.mr-gap)').length : +n.textContent.slice(1)]; })));
export const babies = s => Object.entries(s).reduce((n, [k, c]) => n + c * 2 ** (k[2] - 1), 0);
export const go = (p, f, s) => p.locator(`.f${f} .mr-card.s${s} .mr-go`);
export const quiet = p => p.waitForFunction(() => !document.querySelector('.mr-show') && !document.querySelector('dialog[open]'));
export const okBig = async p => { await p.locator('.mr-dlg.out').waitFor(); await p.locator('.mr-big .btn.next').click(); await quiet(p); };
// family of the drawings in a place, by comparing with the sprites; -1 when it is none
export const families = (p, sel) => p.evaluate(sel => { const n = h => h.replace(/\s+/g, '').length, k = [1, 2, 3, 4].map(f => n(document.getElementById('alien-' + f).innerHTML)); return [...document.querySelectorAll(sel)].map(a => k.indexOf(n(a.innerHTML)) + 1); }, sel);
