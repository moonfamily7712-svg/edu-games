// Safety/privacy checks for merging, joined saves and Unit 2 Lessons 1 to 8. Reads the build only. node evolve.mjs > results-evolve.txt
import * as s from '../qa/angles-lib.mjs'; import { serve, context, page, KEY, toRoom } from '../qa/evolve-lib.mjs';
import { readFileSync } from 'node:fs'; import { join } from 'node:path'; import { createServer } from 'node:http'; import { pathToFileURL } from 'node:url';
const { chromium, game } = s, log = (k, v) => console.log(k + ': ' + JSON.stringify(v));
const outside = [], px = createServer((q, a) => { outside.push(q.url); a.writeHead(403); a.end(); });
px.on('connect', (q, k) => { outside.push(q.url); k.end('HTTP/1.1 403 x\r\n\r\n'); }); await new Promise(r => px.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ proxy: { server: `http://127.0.0.1:${px.address().port}`, bypass: '127.0.0.1' } }), v = await serve();
const spy = () => { window.__calls = []; for (const [o, n] of [[Navigator.prototype, 'sendBeacon'], [window, 'open'], [window, 'WebSocket'], [window, 'EventSource'], [window, 'Worker'], [window, 'RTCPeerConnection'], [XMLHttpRequest.prototype, 'open']]) { const f = o[n]; o[n] = function (...a) { window.__calls.push(n); return Reflect.construct && new.target ? Reflect.construct(f, a) : f.apply(this, a); }; } };
const raw = p => p.evaluate(k => localStorage.getItem(k), KEY);
const other = p => p.evaluate(async () => ({ calls: __calls, keys: Object.keys(localStorage), session: sessionStorage.length, cookie: document.cookie, idb: (await indexedDB.databases()).length, caches: window.caches ? (await caches.keys()).length : 0, workers: navigator.serviceWorker && location.protocol !== 'file:' ? (await navigator.serviceWorker.getRegistrations()).length : 0, inputs: document.querySelectorAll('input,textarea,form,[contenteditable],a[href]').length }));
const step = async (n, f) => { try { await f(); } catch (e) { log('ERROR ' + n, String(e.message).slice(0, 300)); } };
const text = JSON.stringify({ v: 1, settings: { lang: 'en' }, rescues: 16, built: 3 });

for (const [name, url] of [['build', v.url], ['preview', pathToFileURL(join(game, 'dist-preview/rocket-rescue.html')).href]]) await step(name, async () => {
  const c = await context(b, url, { size: [1024, 768], data: JSON.parse(text) }), all = []; c.on('request', r => { if (!/^data:/.test(r.url())) all.push(r.url()); }); await c.addInitScript(spy);
  const p = await page(c, url, 25);
  const L = [1, 2, 3, 4, 5, 6, 7, 8], did = {};
  for (const n of L) await step(name + ' L' + n, async () => { // the first, a middle and the last question of each lesson, solved
    for (const q of ['001', '050', '100']) { const z = await s.show(p, `L${n}-${q}`); try { if (await p.locator('.dp-word').count()) { const f = x => x.replace(/\s/g, ''), i = await p.locator('.dp-word').evaluateAll((e, w) => e.findIndex(x => w.some(y => x.textContent.replace(/\s/g, '').includes(y))), [f(z.choices.ko[z.answer]), f(z.choices.en[z.answer])]); await p.locator('.dp-word').nth(i).click(); } else await s.pick(p, z, 0); await p.locator('button.lever').click(); await p.waitForFunction(() => __rr.state.done, null, { timeout: 5000 }); did['L' + n] = (did['L' + n] || 0) + 1; } catch (e) { did['L' + n + '-' + q] = 'shown only'; } }
  });
  log(name + ' questions solved per lesson', did); const d = JSON.parse(await raw(p));
  log(name + ' who in saved flights', Object.fromEntries(Object.entries(d.lessons).map(([k, r]) => [k, r.now && r.now.who]))); log(name + ' top-level fields', Object.keys(d));
  await p.reload(); await p.waitForFunction(() => window.__rr && __rr.screen === 'map'); await p.evaluate(() => { __rr.speed = 25; }); await toRoom(p); await p.locator('.mr-go').first().click(); await p.waitForTimeout(600); log(name + ' after a merge', { merges: JSON.parse(await raw(p)).merges, rescues: JSON.parse(await raw(p)).rescues });
  log(name + ' requests', { count: all.length, notOwn: all.filter(u => !u.startsWith(url)) }); log(name + ' other', await other(p)); log(name + ' errors', p.errs); await c.close();
});

const two = async fn => { const c = await context(b, v.url, { size: [1024, 768], data: JSON.parse(text) }), A = await page(c, v.url, 25), B = await page(c, v.url, 25); try { await fn(A, B); } finally { await c.close(); } };
const reset = p => p.evaluate(() => RR.store.reset()), short = async p => { const d = JSON.parse(await raw(p)); return { rescues: d.rescues, merges: JSON.stringify(d.merges), lessons: d.lessons && Object.keys(d.lessons).length, resets: d.resets, save: d.settings.save, seen: d.seen, built: d.built }; };
await step('reset by the buttons', () => two(async (A, B) => {
  await toRoom(B); await B.locator('.mr-go').first().click(); await B.waitForTimeout(600); log('before reset', await short(A));
  await A.getByRole('button', { name: 'Settings' }).click(); await A.getByRole('button', { name: 'Reset progress' }).click(); await A.getByRole('button', { name: 'Yes, clear it' }).click(); await A.waitForTimeout(200); log('reset in tab A, whole save', await raw(A));
  await B.evaluate(() => RR.store.save()); log('then tab B saves', await short(B)); await B.reload(); await B.waitForTimeout(500); log('then tab B reloads', await short(B));
}));
await step('saving off', () => two(async (A, B) => {
  await A.evaluate(() => { RR.store.data.settings.save = false; RR.store.save(); }); await B.waitForTimeout(200); log('saving off in A, stored', await raw(A)); await B.evaluate(() => RR.store.save()); log('B saves, stored', await raw(B));
  await reset(A); await B.waitForTimeout(200); log('A resets while saving is off', await raw(A));
  await B.evaluate(() => { RR.store.data.settings.save = true; RR.store.save(); }); log('B turns saving on again', await short(B));
}));
await step('saving off, tab A closed after its reset', () => two(async (A, B) => {
  await A.evaluate(() => { RR.store.data.settings.save = false; RR.store.save(); }); await B.waitForTimeout(200); await reset(A); await A.close();
  await B.evaluate(() => { RR.store.data.settings.save = true; RR.store.save(); }); log('A reset and closed, B turns saving on', await short(B));
}));
await step('altered save', async () => {
  const evil = '<img src=x onerror="window.__pwned=1">', c = await context(b, v.url, { data: { v: 1, settings: { lang: 'en' }, rescues: 16, resets: evil, name: evil, merges: [[evil, 9, -1], evil], lessons: { '4-1-U2-L8': { q: {}, now: { i: 0, items: [], missed: [], plan: null, review: [], left: 2, counted: false, who: evil } } } } }), p = await page(c, v.url, 25);
  await toRoom(p); await p.waitForTimeout(300); const t = await raw(p); log('altered save', { ran: await p.evaluate(() => window.__pwned || 0), kept: /onerror/.test(t), errs: p.errs }); await c.close();
});
log('connections attempted to outside hosts', outside); await b.close(); v.close(); px.close(); process.exit();
