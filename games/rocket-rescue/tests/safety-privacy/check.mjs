// Safety/privacy checks: requests, storage, opt-out, HTML injection through content.json. Reads the build only.
import { chromium, serve, open, begin, setTo, fire, next, answer, pz, st, content, game } from '../qa/qalib.mjs';
import { pathToFileURL } from 'node:url'; import { join } from 'node:path'; import { createServer } from 'node:http';
// Every proxied connection the browser itself attempts is recorded too, so nothing depends on page-level events alone.
const outside = [], px = createServer((q, a) => { outside.push(q.url); a.writeHead(403); a.end(); }); px.on('connect', (q, k) => { outside.push(q.url); k.end('HTTP/1.1 403 x\r\n\r\n'); }); await new Promise(r => px.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ proxy: { server: `http://127.0.0.1:${px.address().port}`, bypass: '127.0.0.1' } }), log = (k, v) => console.log(k + ': ' + JSON.stringify(v));
// The interface is English here, chosen only when nothing is saved yet.
const english = () => { try { if (!localStorage.length) localStorage.setItem('rocketRescue.v1', JSON.stringify({ v: 1, settings: { lang: 'en' } })); } catch (e) { /* blocked */ } };
const spy = c => { const r = []; c.on('request', q => r.push(q.method() + ' ' + q.url().slice(0, 120))); c.on('page', p => p.on('websocket', w => r.push('WS ' + w.url()))); return r; };
async function playAll(p, k) { await begin(p, k); for (let i = 0; i < 40; i++) { const s = await p.evaluate(() => __rr.screen); if (s === 'moment') { await p.locator('.moment .next').click(); await p.waitForTimeout(60); continue; } if (s !== 'play') return s; const z = await pz(p); if (!i) { await p.locator('.hint-btn').click(); } await setTo(p, answer(z)); await fire(p); await next(p); } }
const shut = async p => { for (let i = 0; i < 3 && await p.locator('dialog[open]').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(60); } };
async function session(label, url) {
  const p = await open(b, 'about:blank', { wait: false, init: english }), c = p.context(), req = spy(c);
  await c.addInitScript(() => { window.__calls = []; for (const [o, n] of [[Navigator.prototype, 'sendBeacon'], [window, 'open'], [window, 'WebSocket'], [window, 'EventSource'], [window, 'Worker'], [window, 'RTCPeerConnection'], [XMLHttpRequest.prototype, 'open']]) { const f = o[n]; o[n] = function (...a) { __calls.push(n); return new.target ? new f(...a) : f.apply(this, a); }; } });
  await p.goto(url); await p.waitForFunction(() => window.__rr && __rr.screen === 'map'); await p.evaluate(() => { __rr.speed = 25; });
  const ends = [await playAll(p, 1)]; await p.getByRole('button', { name: 'Back to the stars' }).click(); ends.push(await playAll(p, 2));
  await p.getByRole('button', { name: 'Visit the base' }).click(); await p.waitForTimeout(200);
  log(label + ' screens after runs', ends); log(label + ' requests', req); log(label + ' API calls', await p.evaluate(() => __calls));
  log(label + ' localStorage', await p.evaluate(() => ({ ...localStorage }))); log(label + ' other', await p.evaluate(async () => ({ session: sessionStorage.length, cookie: document.cookie, idb: (await indexedDB.databases()).length, sw: navigator.serviceWorker ? await navigator.serviceWorker.getRegistrations().then(r => r.length, () => 'n/a') : 0, inputs: document.querySelectorAll('input,textarea,form,a[href]').length })));
  log(label + ' page errors', p.errs); return p;
}
const S = await serve(), p = await session('build', S.url);
// opt-out must survive a reload
const back = p.getByRole('button', { name: 'Back', exact: true }); await back.click(); await p.getByRole('button', { name: 'Settings' }).click();
await p.getByRole('switch', { name: 'Save my progress' }).click(); log('save off: storage', await p.evaluate(() => ({ ...localStorage })));
await p.reload(); await p.waitForFunction(() => window.__rr && __rr.screen === 'map'); log('save off, after reload: storage', await p.evaluate(() => ({ ...localStorage })));
await p.context().close();
await (await session('preview', pathToFileURL(join(game, 'dist-preview/rocket-rescue.html')).href)).context().close();
log('outside hosts, normal play', outside);
// hostile content.json
const evil = 'E<img src=x onerror="window.__pwned=(window.__pwned||0)+1;new Image().src=\'/leak\'">';
async function hostile(label, mutate, go) {
  const s = await serve(f => { if (f !== '/content.json') return; const c = content(); mutate(c); return { body: JSON.stringify(c) }; });
  const q = await open(b, s.url, { wait: false, init: english }), req = spy(q.context()); await q.waitForFunction(() => document.documentElement.dataset.screen, null, { timeout: 6000 }); await q.waitForTimeout(200);
  let note = ''; try { if (await q.evaluate(() => document.documentElement.dataset.screen) === 'map') { await q.evaluate(() => { __rr.speed = 25; }); await go(q); } else note = 'rejected: ' + (await q.locator('#app li').allInnerTexts()).join(' | '); } catch (e) { note = String(e).slice(0, 200); }
  await q.waitForTimeout(300); log('INJECT ' + label, { scriptRan: await q.evaluate(() => window.__pwned || 0), leakRequests: req.filter(r => /leak/.test(r)).length, note: note.slice(0, 160) }); await q.context().close(); s.close();
}
const missLine = async q => { await begin(q, 2); await setTo(q, { rise: 1, run: 1, b: (await st(q)).setting.b }); await fire(q); };
await hostile('ui.gapAbove/gapBelow, wrong line on planet 2', c => { c.ui.gapAbove = c.ui.gapBelow = '{gap} ' + evil; }, missLine);
await hostile('goal example cells, planet 1 second hint', c => { c.planets[0].goals[0].example.params.cells = [evil, 5]; }, async q => { await begin(q, 1); await q.locator('.hint-btn').click(); await q.locator('.hint-btn').click(); });
await hostile('goal example b, planet 2 second hint', c => { c.planets[1].goals[0].example.params.b = evil; }, async q => { await begin(q, 2); await q.locator('.hint-btn').click(); await q.locator('.hint-btn').click(); });
await hostile('all other text fields, both planets', c => {
  const skip = /^(id|band|planet|set|goal|status|puzzleType|contentVersion|locale|unit|art|boss)$/; const w = (o, k) => { for (const x in o) { if (typeof o[x] === 'string') { if (!skip.test(x) && !/^gap(Above|Below)$/.test(x) && k !== 'support') o[x] += ' ' + evil; } else if (o[x] && typeof o[x] === 'object') w(o[x], x); } }; w(c, '');
}, async q => { for (const k of [1, 2]) { await q.locator(`.look-${k} button`).click(); await q.waitForFunction(() => __rr.screen === 'play'); await q.waitForTimeout(250); await shut(q);
  if (k === 1) { await q.locator('button.cell').first().click(); } else await q.locator('.s-rise button').nth(1).click(); await fire(q); await q.locator('.hint-btn').click(); await q.locator('.hint-btn').click(); await q.waitForTimeout(100); await shut(q); await q.evaluate(() => document.querySelector('header .icon-btn').click()); await q.waitForFunction(() => __rr.screen === 'map'); }
  await q.evaluate(() => document.querySelector('.pill-btn').click()); await q.waitForTimeout(100); });
log('connections attempted to outside hosts', outside); await b.close(); S.close(); px.close();
