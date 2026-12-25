// Safety/privacy checks for the lesson planet. Reads the build only; damaged files are served from memory.
import { chromium, serve, open, game } from '../qa/qalib.mjs';
import { readFileSync } from 'node:fs'; import { join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { createServer } from 'node:http';
const outside = [], px = createServer((q, a) => { outside.push(q.url); a.writeHead(403); a.end(); });
px.on('connect', (q, k) => { outside.push(q.url); k.end('HTTP/1.1 403 x\r\n\r\n'); }); await new Promise(r => px.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ proxy: { server: `http://127.0.0.1:${px.address().port}`, bypass: '127.0.0.1' } });
const log = (k, v) => console.log(k + ': ' + JSON.stringify(v)), text = f => readFileSync(join(game, 'build', f), 'utf8');
const unitFile = () => JSON.parse(text('lessons/4-1-U1.json')), store = p => p.evaluate(() => ({ ...localStorage }));
const lang = l => `try { if (!localStorage.length) localStorage.setItem('rocketRescue.v1', JSON.stringify({ v: 1, settings: { lang: '${l}' } })); } catch (e) {}`;
async function begin(url, l, wait = true) {
  const p = await open(b, 'about:blank', { wait: false, init: lang(l) }); p.reqs = []; p.context().on('request', r => { if (!/^data:/.test(r.url())) p.reqs.push(r.url().slice(0, 140)); });
  await p.goto(url); if (!wait) return p; await p.waitForFunction(() => document.documentElement.dataset.screen, null, { timeout: 15000 }); await p.evaluate(() => { __rr.speed = 25; }); return p;
}
async function lesson(p, n) { await p.locator('.lead button').click(); await p.waitForFunction(() => __rr.screen === 'unit'); if (!await p.locator('.stop').count()) return false; await p.locator('.stop').nth(n - 1).click(); await p.waitForFunction(() => __rr.screen === 'play' && __rr.puzzle); return true; }
async function launch(p, i) { const n = await p.evaluate(() => __rr.state.attempt); await p.locator('.mp').nth(i).click(); await p.locator('button.lever').click(); await p.waitForFunction(n => __rr.state.attempt === n + 1 && !__rr.state.flying, n); }
// one whole flight: question 1 is missed twice, question 2 uses both hints, the rest are right
async function flight(p) {
  let pictures = 0;
  for (let k = 0; k < 40; k++) {
    const s = await p.evaluate(() => __rr.screen); if (s === 'moment') { await p.locator('.moment .next').click(); await p.waitForTimeout(80); continue; } if (s !== 'play') return { end: s, pictures };
    const z = await p.evaluate(() => __rr.puzzle), i = await p.evaluate(() => __rr.state.index), right = z.answer.moon; pictures += await p.locator('.lq-pic').count();
    if (i === 0) { for (const w of [0, 1, 2, 3].filter(v => v !== right).slice(0, 2)) await launch(p, w); await p.locator('button.lever').click(); await p.waitForFunction(() => __rr.state.done && !__rr.state.flying); }
    else { if (i === 1) { await p.locator('.hint-btn').click(); await p.locator('.hint-btn').click(); await p.waitForTimeout(60); await p.keyboard.press('Escape'); await p.waitForTimeout(60); } await launch(p, right); }
    await p.waitForTimeout(400); await p.locator('.foot .next').click(); await p.waitForTimeout(80);
  }
}
const S = await serve();
for (const [name, url] of [['build', S.url], ['preview', pathToFileURL(join(game, 'dist-preview/rocket-rescue.html')).href]]) {
  const p = await begin(url, 'en'); await lesson(p, 1); log(name + ' flight', await flight(p)); log(name + ' adult note', await p.locator('details.adult').evaluate(e => e.textContent.slice(-230)));
  log(name + ' requests', p.reqs); log(name + ' storage', await store(p));
  log(name + ' other', await p.evaluate(async () => ({ session: sessionStorage.length, cookie: document.cookie, idb: (await indexedDB.databases()).length, inputs: document.querySelectorAll('input,textarea,form,a[href]').length })));
  if (name === 'build') { // opt-out with lesson progress saved, then a reload and another question
    await p.reload(); await p.waitForFunction(() => window.__rr && __rr.screen === 'map'); await p.evaluate(() => { __rr.speed = 25; });
    await p.getByRole('button', { name: 'Settings' }).click(); await p.getByRole('switch', { name: 'Save my progress' }).click(); log('opt-out storage', await store(p));
    await p.reload(); await p.waitForFunction(() => window.__rr && __rr.screen === 'map'); await p.evaluate(() => { __rr.speed = 25; }); log('opt-out, reload: storage', await store(p));
    await lesson(p, 7); await launch(p, (await p.evaluate(() => __rr.puzzle)).answer.moon); log('opt-out, lesson question played: storage', await store(p));
    await p.reload(); await p.waitForFunction(() => window.__rr && __rr.screen === 'map'); await p.locator('[aria-label="설정"], [aria-label="Settings"]').first().click();
    log('opt-out: save switch still off', await p.getByRole('switch').evaluateAll(e => e.map(x => (x.getAttribute('aria-label') || x.parentElement.textContent).slice(0, 40) + ' = ' + x.getAttribute('aria-checked'))));
  }
  log(name + ' page errors', p.errs); await p.context().close();
}
{ const p = await begin(S.url, 'en'); await lesson(p, 1); await flight(p); await p.reload(); await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
  await p.getByRole('button', { name: 'Settings' }).click(); await p.getByRole('button', { name: 'Reset progress' }).click(); await p.getByRole('button', { name: 'Yes, clear it' }).click(); log('after reset: storage', await store(p)); await p.context().close(); }
// ---- hostile lesson files, Korean interface file, saved data ----
const evil = '<img src=x onerror="window.__pwned=(window.__pwned||0)+1;new Image().src=\'/leak\'"><svg onload="window.__pwned=1">';
async function hostile(name, files, l = 'both', before) {
  const s = await serve(f => files[f] === undefined ? undefined : { body: files[f] }), p = await begin('about:blank', l, false); await p.context().addInitScript(before || ''); await p.goto(s.url);
  let note = ''; try { await p.waitForFunction(() => window.__rr && document.documentElement.dataset.screen); await p.evaluate(() => { __rr.speed = 25; });
    if (await p.evaluate(() => document.documentElement.dataset.screen) !== 'map') note = 'game refused: '; else if (await lesson(p, 1)) note = JSON.stringify(await flight(p)); else note = 'lesson planet closed: ' + (await p.locator('.screen').innerText()).slice(0, 120); } catch (e) { note = String(e).slice(0, 160); }
  await p.waitForTimeout(200); log('INJECT ' + name, { scriptRan: await p.evaluate(() => window.__pwned || 0), leaks: p.reqs.filter(r => /leak/.test(r)).length, note, errs: p.errs.filter(e => /pageerror/.test(e)) }); await p.context().close(); s.close();
}
const U = '/lessons/4-1-U1.json', hurt = f => { const u = unitFile(); f(u); return { [U]: JSON.stringify(u) }; };
const pair = o => { o.ko += evil; o.en += evil; };
for (const l of ['both', 'en', 'ko']) await hostile('every text of every question and lesson, ' + l, hurt(u => {
  u.lessons.forEach(x => { pair(x.title); pair(x.goal); pair(x.example.problem); pair(x.example.solution); });
  u.questions.forEach(q => { pair(q.skill); pair(q.question); pair(q.explanation); q.nudge += evil; for (const k of ['ko', 'en']) q.choices[k] = q.choices[k].map(c => c + evil); if (q.alt) pair(q.alt);
    if (q.reveal && q.reveal.step) pair(q.reveal.step); if (q.reveal && q.reveal.points) q.reveal.points.forEach(pair); if (q.reveal && q.reveal.line) pair(q.reveal.line); });
}), l);
await hostile('reveal rows holding HTML', hurt(u => { u.questions.forEach(q => { if (q.reveal && q.reveal.rows) q.reveal.rows = q.reveal.rows.map(r => typeof r === 'string' ? evil : { ...r, v: evil }); }); }));
const pic = svg => hurt(u => { for (const k in u.images) u.images[k] = svg(u.images[k]); });
await hostile('picture with script', pic(s => s.replace('</svg>', '<script>window.top.__pwned=1</script></svg>')));
const hidden = s => s.replace('</svg>', '<x:script xmlns:x="http://www.w3.org/2000/svg">try{window.top.__pwned=1}catch(e){};fetch("/leak")</x:script><x:image xmlns:x="http://www.w3.org/2000/svg" xmlns:y="http://www.w3.org/1999/xlink" y:hre&#102;="/leak"/></svg>');
await hostile('picture with a namespaced script (gets past the word check)', pic(hidden));
await hostile('Korean interface file, every text', { '/content.ko.json': (() => { const k = JSON.parse(text('content.ko.json')); const w = o => { for (const x in o) typeof o[x] === 'string' ? o[x] += evil : w(o[x]); }; w(k); return JSON.stringify(k); })() }, 'ko');
await hostile('altered saved data', {}, 'en', `if (location.protocol !== 'about:') localStorage.setItem('rocketRescue.v1', ${JSON.stringify(JSON.stringify({ v: 1, settings: { lang: 'en' }, lessons: { '4-1-U1-L1': { q: { [evil]: [1, 1] }, review: { [evil]: 0 }, best: 5 } }, seen: { [evil]: 1 }, launched: [evil] }))});`);
// S-04: the untested note must not depend on isSample
{ const s = await serve(f => { if (f !== '/content.json') return; const c = JSON.parse(text('content.json')); c.isSample = false; delete c.triedWithStudents; return { body: JSON.stringify(c) }; });
  const q = await import('../qa/qalib.mjs'), p = await begin(s.url, 'en'); await q.begin(p, 1);
  for (let i = 0; i < 40; i++) { const k = await p.evaluate(() => __rr.screen); if (k === 'moment') { await p.locator('.moment .next').click(); await p.waitForTimeout(60); continue; } if (k !== 'play') break; await q.setTo(p, q.answer(await p.evaluate(() => __rr.puzzle))); await q.fire(p); await q.next(p); }
  log('S-04, isSample false: adult note', await p.locator('details.adult').evaluate(e => e.textContent)); await p.context().close(); s.close(); }
log('connections attempted to outside hosts', outside); await b.close(); S.close(); px.close();
