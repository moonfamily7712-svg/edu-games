// Safety/privacy checks for the angle slingshot (Unit 2). Reads the build only; damaged files are served from memory. SHOTS=folder saves pictures.
import { chromium, serve, open, game } from '../qa/qalib.mjs';
import { readFileSync } from 'node:fs'; import { join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { createServer } from 'node:http';
const outside = [], px = createServer((q, a) => { outside.push(q.url); a.writeHead(403); a.end(); });
px.on('connect', (q, k) => { outside.push(q.url); k.end('HTTP/1.1 403 x\r\n\r\n'); }); await new Promise(r => px.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ proxy: { server: `http://127.0.0.1:${px.address().port}`, bypass: '127.0.0.1' } });
const log = (k, v) => console.log(k + ': ' + JSON.stringify(v)), text = f => readFileSync(join(game, 'build', f), 'utf8'), L = '4-1-U2-L2', KEY = 'rocketRescue.v1';
const evil = '<img src=x onerror="window.__pwned=(window.__pwned||0)+1;new Image().src=\'/leak\'"><svg onload="window.__pwned=1">';
const store = p => p.evaluate(k => localStorage.getItem(k), KEY);
async function begin(url, data) {
  const p = await open(b, 'about:blank', { wait: false, size: [1024, 768], init: `try { if (!localStorage.length) localStorage.setItem('${KEY}', ${JSON.stringify(JSON.stringify(data))}); } catch (e) {}` });
  p.reqs = []; p.context().on('request', r => { if (!/^data:/.test(r.url())) p.reqs.push(r.url().slice(0, 140)); });
  await p.context().addInitScript(() => { window.__calls = []; for (const [o, n] of [[Navigator.prototype, 'sendBeacon'], [window, 'open'], [window, 'WebSocket'], [window, 'EventSource'], [window, 'Worker'], [window, 'RTCPeerConnection'], [XMLHttpRequest.prototype, 'open']]) { const f = o[n]; o[n] = function (...a) { __calls.push(n); return new.target ? new f(...a) : f.apply(this, a); }; } });
  await p.goto(url); await p.waitForFunction(() => document.documentElement.dataset.screen, null, { timeout: 15000 }); await p.evaluate(() => { __rr.speed = 25; }); return p;
}
async function lesson(p) { await p.locator('.second button').click(); await p.waitForFunction(() => __rr.screen === 'unit'); if (!await p.locator('.stop.now').count()) return false; await p.locator('.stop.now').click(); await p.waitForFunction(() => __rr.screen === 'play' && __rr.puzzle); return true; }
let n = 0; const shot = async (p, name) => { if (process.env.SHOTS) { await p.waitForTimeout(500); await p.screenshot({ path: join(process.env.SHOTS, `${++n}-${name}.png`) }); } };
async function fire(p, z, v) {
  const t = await p.evaluate(() => __rr.state.attempt), r = z.question.scene.readings;
  if (r) await p.locator('.sa-card').nth(z.order.findIndex(k => r[k] === v)).click(); else { await p.locator('.sa-spin').blur(); await p.locator('.sa-spin').focus(); await p.keyboard.type(String(v)); }
  await p.locator('button.lever').click(); await p.waitForFunction(t => __rr.state.attempt === t + 1 && !__rr.state.flying, t);
}
// one flight: the first sling question and the first captain question are missed twice, hints once, the rest are right
async function flight(p, pics) {
  const kinds = {}; let missed = 0, bossMissed = 0, mid = '';
  for (let k = 0; k < 40; k++) {
    const s = await p.evaluate(() => __rr.screen);
    if (s === 'moment') { if (pics) await shot(p, 'moment'); await p.locator('.moment .next').click(); await p.waitForTimeout(80); continue; }
    if (s !== 'play') { if (pics) await shot(p, 'summary'); return { end: s, kinds, mid }; }
    const z = await p.evaluate(() => __rr.puzzle);
    if (z.type === 'sling-angle') {
      const c = z.question.scene, a = z.answer.angle; kinds[c.kind] = (kinds[c.kind] || 0) + 1;
      if (!missed || (z.isBoss && !bossMissed)) {
        const bad = c.readings ? c.readings.filter(v => v !== a) : [180 - a, a - 5, a + 5, a - 10, a + 10].filter(v => { const d = c.from + c.dir * v; return v !== a && v > 0 && v <= 180 && d >= 0 && d <= 180; });
        if (!missed) { await p.locator('.hint-btn').click(); await p.waitForTimeout(80); if (await p.locator('dialog[open]').count()) await p.keyboard.press('Escape'); }
        await fire(p, z, bad[0]); if (pics) await shot(p, 'miss'); await fire(p, z, bad[1]); mid = mid || await store(p); missed = 1; if (z.isBoss) bossMissed = 1;
      }
      await fire(p, z, a); if (pics && (k < 3 || z.isBoss)) await shot(p, 'hit');
    } else { const t = await p.evaluate(() => __rr.state.attempt); await p.locator('.mp').nth(z.answer.moon).click(); await p.locator('button.lever').click(); await p.waitForFunction(t => __rr.state.attempt === t + 1 && !__rr.state.flying, t); }
    await p.waitForTimeout(400); await p.locator('.foot .next').click(); await p.waitForTimeout(100);
  }
}
const EN = { v: 1, settings: { lang: 'en' } }, S = await serve();
for (const [name, url] of [['build', S.url], ['preview', pathToFileURL(join(game, 'dist-preview/rocket-rescue.html')).href]]) {
  const p = await begin(url, EN); if (name === 'build') await shot(p, 'map'); await lesson(p);
  const r = await flight(p, name === 'build'); log(name + ' flight', { end: r.end, kinds: r.kinds }); log(name + ' saved during the flight', r.mid); log(name + ' saved after', await store(p));
  log(name + ' adult panel', await p.locator('details.adult').evaluate(e => e.textContent));
  log(name + ' requests', p.reqs.map(u => u.replace(S.url, '/'))); log(name + ' other', await p.evaluate(async () => ({ calls: __calls, session: sessionStorage.length, cookie: document.cookie, idb: (await indexedDB.databases()).length, inputs: document.querySelectorAll('input,textarea,form,a[href]').length })));
  if (name === 'build') {
    await p.reload(); await p.waitForFunction(() => window.__rr && __rr.screen === 'map'); await p.evaluate(() => { __rr.speed = 25; });
    await p.getByRole('button', { name: 'Settings' }).click(); await p.getByRole('switch', { name: 'Save my progress' }).click(); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    await lesson(p); const z = await p.evaluate(() => __rr.puzzle); if (z.type === 'sling-angle') await fire(p, z, z.answer.angle); log('saving off, sling question played: storage', await store(p));
  }
  log(name + ' page errors', p.errs); await p.context().close();
}
async function hostile(name, files, data = EN) {
  const s = await serve(f => files[f] === undefined ? undefined : { body: files[f] }); let note = '', p;
  try { p = await begin(s.url, data); note = await lesson(p) ? (({ end, kinds }) => JSON.stringify({ end, kinds }))(await flight(p)) : 'planet closed: ' + (await p.locator('.screen').innerText()).slice(0, 220); } catch (e) { note = String(e).slice(0, 220); }
  await p.waitForTimeout(200); log('INJECT ' + name, { scriptRan: await p.evaluate(() => window.__pwned || 0), leaks: p.reqs.filter(r => /leak/.test(r)).length, note, errs: p.errs.filter(e => /pageerror/.test(e)) }); await p.context().close(); s.close();
}
const hurt = f => { const u = JSON.parse(text('lessons/4-1-U2.json')); f(u); return { '/lessons/4-1-U2.json': JSON.stringify(u) }; }, pair = o => { o.ko += evil; o.en += evil; };
const words = u => { pair(u.unit.name); u.lessons.forEach(x => { pair(x.title); pair(x.goal); pair(x.example.problem); pair(x.example.solution); if (x.ask) pair(x.ask); });
  u.questions.forEach(q => { pair(q.skill); pair(q.question); pair(q.explanation); q.nudge += evil; if (!q.scene || q.scene.kind === 'who') for (const k of ['ko', 'en']) q.choices[k] = q.choices[k].map(c => c + evil); if (q.alt) pair(q.alt); }); };
for (const lang of ['en', 'ko', 'both']) await hostile('every text of Unit 2, ' + lang, hurt(words), { v: 1, settings: { lang } });
for (const [k, v] of [['to', evil], ['from', evil], ['rays', [0, evil]], ['kind', evil], ['step', evil], ['readings', [evil, 1, 2, 3]]]) await hostile('scene.' + k, hurt(u => u.questions.forEach(q => { if (q.scene && (k !== 'readings' || q.scene.readings)) q.scene[k] = v; })));
await hostile('extra scene fields', hurt(u => u.questions.forEach(q => { if (q.scene) { q.scene.label = evil; q.scene.art = evil; } })));
{ const all = JSON.parse(text('lessons/4-1-U2.json')).questions, id = all.find(q => q.scene).id;
  for (const [k, sixth] of [['text', [evil]], ['object', { a: evil }], ['numbers out of range', [-5, 999]]]) await hostile('saved missed angles: ' + k, {}, { ...EN, hugsby: evil, lessons: { [L]: { flights: 1, best: 5, q: { [evil]: [1, 1, 0] }, review: { [evil]: 1 }, last: { [evil]: [1, 0, 0] }, now: { i: 0, items: [[id, '0123', '1', 'pick', 0, sixth]], missed: [evil], plan: null, review: [evil], left: 2, counted: true } } } }); }
log('connections attempted to outside hosts', outside); await b.close(); S.close(); px.close();
