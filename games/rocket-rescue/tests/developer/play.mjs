// node tests/developer/play.mjs [url-or-"preview"]
// Plays both planets from the star map to the moon base through the boss, with real clicks or keys, plus behaviour checks.
import assert from 'node:assert/strict'; import { join } from 'node:path'; import { readFileSync } from 'node:fs';
import { serve, playwright, root, content } from './lib.mjs';
const { chromium } = playwright(), srv = await serve(), b = await chromium.launch(), out = []; let bad = 0;
const check = async (name, fn) => { try { const r = await fn(); out.push(`ok   ${name}${r ? ' - ' + r : ''}`); } catch (e) { bad++; out.push(`FAIL ${name}\n     ${String(e.stack || e).split('\n').slice(0, 40).join('\n     ')}`); } console.log(out.at(-1)); };
async function open(o = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: !!o.touch, reducedMotion: o.reduced ? 'reduce' : 'no-preference', ...(o.size ? { viewport: { width: o.size[0], height: o.size[1] } } : {}) });
  if (o.init) await ctx.addInitScript(o.init); const p = await ctx.newPage(), errors = [], hosts = new Set();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('request', r => { if (!/^(data|blob|about):/.test(r.url())) hosts.add(new URL(r.url()).origin + (r.url().startsWith('file') ? 'file' : '')); });
  await p.goto(o.url || srv.url); await p.waitForFunction(() => window.__rr && __rr.screen === 'map'); await p.evaluate(s => { __rr.speed = s; }, o.speed || 12); p.errors = errors; p.hosts = hosts; return p;
}
const S = p => p.evaluate(() => __rr.state), Z = p => p.evaluate(() => __rr.puzzle), ANS = p => p.evaluate(() => __rr.getAnswer());
const press = (p, l, o) => o.keys ? l.focus().then(() => p.keyboard.press(o.keys)) : o.touch ? l.tap() : l.click();
async function begin(p, k, o = {}) {
  await press(p, p.locator(`.look-${k} button`), o); await p.waitForFunction(() => __rr.screen === 'play');
  if (k === 1) { await p.locator('dialog[open]').waitFor(); await p.keyboard.press('Escape'); await p.locator('dialog').waitFor({ state: 'detached' }); } else await p.locator('.coach').waitFor();
}
async function set(p, a, o = {}) {
  if (a.cells) {
    const now = (await S(p)).setting.cells, vals = (await Z(p)).params.cells, all = p.locator('button.cell'), n = await all.count(), names = [];
    for (let i = 0; i < vals.length; i++) { const same = vals.map((v, k) => k).filter(k => vals[k] === vals[i]); names.push(same.length < 2 ? String(vals[i]) : `${vals[i]}, ${['first', 'second', 'third'][same.indexOf(i)]}`); }
    assert.equal(n, vals.length); for (let i = 0; i < vals.length; i++) if (now.includes(i) !== a.cells.includes(i)) await press(p, p.getByRole('button', { name: names[i], exact: true }), o);
  } else for (const k of ['rise', 'run', 'b']) { const g = p.locator(`.s-${k} button`); if (!await g.count()) continue; for (let i = 0; i < 20; i++) { const s = (await S(p)).setting; if (s[k] === a[k]) break; await press(p, g.nth(s[k] < a[k] ? 1 : 0), o); } }
}
async function fire(p, o = {}) { const n = (await S(p)).attempt; await press(p, p.locator('button.lever'), o); await p.waitForFunction(k => __rr.state.attempt === k + 1 && !__rr.state.flying, n); }
const next = async (p, o = {}) => { await p.waitForTimeout(360); await press(p, p.locator('.foot .next'), o); };
const wrong = (z, a) => a.cells ? { cells: a.cells.length > 1 ? a.cells.slice(0, 1) : [a.cells[0], (a.cells[0] + 1) % z.params.cells.length] } : { ...a, rise: a.rise > 0 ? -a.rise : -a.rise };
async function planet(p, k, o = {}) {
  await begin(p, k, o); let seen = 0, misses = 0; const boss = [];
  for (let i = 0; i < 14; i++) {
    if (await p.evaluate(() => __rr.screen) === 'moment') { await press(p, p.locator('.moment .next'), o); await p.waitForTimeout(80); if (await p.evaluate(() => __rr.screen) === 'summary') break; }
    const z = await Z(p), a = await ANS(p);
    if ((o.missOn || []).includes(i)) { await set(p, wrong(z, a), o); const before = await S(p); await fire(p, o); const s = await S(p); misses++; assert.equal(s.done, false); assert.equal(s.combo, before.combo, 'a miss removes nothing'); assert.equal(s.freed, before.freed, 'the boss chain stays'); assert.ok(await p.locator('.report.miss').isVisible()); assert.equal(await p.evaluate(() => document.activeElement.className.includes('lever')), true, 'focus stays on the lever'); }
    await set(p, a, o); await fire(p, o); const s = await S(p); assert.equal(s.done, true, z.id); if (z.isBoss) boss.push(s.freed); seen++;
    assert.equal(await p.evaluate(() => document.activeElement === document.querySelector('.foot .next')), true, 'focus moves to Next'); await next(p, o);
  }
  assert.equal(await p.evaluate(() => __rr.screen), 'summary'); assert.deepEqual(boss, [1, 2, 3]);
  const fin = (await S(p)).events.filter(e => e.event === 'planet_finished').at(-1); return { seen, misses, fin, text: await p.locator('.summary').innerText() };
}

await check('planet 1, mouse, three misses, desktop', async () => { const p = await open({ size: [1280, 800] }), r = await planet(p, 1, { missOn: [0, 5, 8] }); assert.deepEqual(r.fin.goals.G1, { independent: 3, checks: 5 }); assert.match(r.text, /First-launch stars: \d/); await p.locator('.summary .btn.next').click(); await p.locator('.base-scene').waitFor(); assert.equal(await p.locator('div.bld:not(.plot)').count(), r.seen >= 10 ? 3 : 2); assert.deepEqual(p.errors, []); return `${r.seen} puzzles`; });
await check('planet 2, touch, three misses, phone', async () => { const p = await open({ touch: true }), r = await planet(p, 2, { touch: true, missOn: [1, 3, 8] }); assert.deepEqual(r.fin.goals, { G2: { independent: 2, checks: 3 }, G3: { independent: 2, checks: 3 } }); assert.deepEqual(p.errors, []); return `${r.seen} puzzles`; });
await check('planet 1, keyboard only, less motion, 320 px', async () => { const p = await open({ reduced: true, size: [320, 568] }); const r = await planet(p, 1, { keys: 'Enter', missOn: [2, 7] }); assert.deepEqual(p.errors, []); return `${r.seen} puzzles`; });
await check('planet 2, keyboard only, less motion, 320 px', async () => { const p = await open({ reduced: true, size: [320, 568] }); const r = await planet(p, 2, { keys: 'Space', missOn: [0, 7] }); assert.deepEqual(p.errors, []); return `${r.seen} puzzles`; });
await check('single-file preview in a sandboxed iframe, storage blocked, no requests', async () => {
  const html = readFileSync(join(root, 'dist-preview/rocket-rescue.html'), 'utf8'), ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), errs = [], req = []; p.on('pageerror', e => errs.push(e.message)); p.on('request', r => req.push(r.url()));
  await p.setContent('<iframe sandbox="allow-scripts" style="border:0;width:100%;height:840px"></iframe>'); await p.evaluate(h => { document.querySelector('iframe').srcdoc = h; }, html); await p.waitForTimeout(700);
  const f = p.frames()[1]; assert.equal(await f.evaluate(() => { try { return !!localStorage; } catch { return 'blocked'; } }), 'blocked'); await f.evaluate(() => { __rr.speed = 12; }); await f.locator('.look-1 button').click(); await f.locator('dialog[open] .icon-btn').click();
  await f.locator('button.cell').first().click(); await f.locator('button.lever').click(); await f.waitForFunction(() => __rr.state.attempt === 1 && !__rr.state.flying); await p.keyboard.press('Escape'); await f.locator('.warn').waitFor(); assert.deepEqual(errs, []); assert.deepEqual(req.filter(u => !/^(about|data):/.test(u)), []);
  assert.match(html, /<title>Rocket Rescue<\/title>\s*<meta name="claude:search"/); assert.doesNotMatch(html, /(^|[^.\w])(alert|confirm|prompt)\(|window\.(alert|confirm|prompt)|window\.open|XMLHttpRequest|sendBeacon|WebSocket/);
});
await check('no request leaves the game server', async () => { const p = await open(); await begin(p, 2); assert.deepEqual([...p.hosts], [new URL(srv.url).origin]); });
await check('lever: idle press explains, no launch without a change, repeat presses ignored', async () => {
  const p = await open({ speed: 1 }); await begin(p, 2); const lever = p.locator('button.lever'); assert.equal(await lever.getAttribute('aria-disabled'), 'true'); assert.equal(await lever.evaluate(e => e.disabled), false); await lever.click({ force: true }); assert.equal(await p.locator('.lever-tip').innerText(), 'Change something, then launch.'); await p.waitForTimeout(200); assert.equal(await p.locator('#status').innerText(), 'Change something, then launch.'); assert.equal((await S(p)).attempt, 0);
  await p.locator('.s-rise button').nth(1).click(); assert.equal(await p.locator('.lever-tip').isVisible(), false); await lever.click(); for (let i = 0; i < 6; i++) await p.keyboard.press('l'); assert.equal((await S(p)).attempt, 1); await p.keyboard.press('p'); await p.locator('dialog[open]').waitFor(); await p.waitForTimeout(3000); assert.equal((await S(p)).flying, true, 'pause holds the flight'); await p.keyboard.press('Escape'); await p.waitForFunction(() => !__rr.state.flying); assert.equal((await S(p)).attempt, 1);
  await lever.click({ force: true }); assert.equal((await S(p)).attempt, 1, 'same setting cannot be launched again');
});
await check('cells: keys 1-5, fixed names, aria-pressed, focus kept, drag, drag cancel', async () => {
  const p = await open({ size: [1024, 768] }); await begin(p, 1); const c = p.getByRole('button', { name: '2', exact: true }); await c.focus(); await p.keyboard.press('Enter'); assert.equal(await c.getAttribute('aria-pressed'), 'true'); assert.ok(await c.evaluate(e => document.activeElement === e)); await p.waitForTimeout(700); assert.equal(await p.locator('#status').innerText(), 'Cell 2 in tank'); await p.keyboard.press('1'); assert.equal(await c.getAttribute('aria-pressed'), 'false');
  await p.waitForTimeout(300); const mid = async l => { const r = await l.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; }, drag = async to => { await p.mouse.move(...await mid(c)); await p.mouse.down(); await p.mouse.move(to[0], to[1], { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(350); };
  await drag(await mid(p.locator('div.tank'))); assert.equal(await c.getAttribute('aria-pressed'), 'true', 'drag loads'); await drag([200, 200]); assert.equal(await c.getAttribute('aria-pressed'), 'true', 'dropping elsewhere cancels'); await drag(await mid(p.locator('.bin'))); assert.equal(await c.getAttribute('aria-pressed'), 'false', 'drag removes');
});
await check('steppers: arrows, limit announced, shortcuts switch covers every letter and number', async () => {
  const p = await open(); await begin(p, 2); await p.locator('.s-rise button').nth(1).focus(); for (let i = 0; i < 12; i++) await p.keyboard.press('ArrowUp'); assert.equal((await S(p)).setting.rise, 9); await p.waitForTimeout(200); assert.equal(await p.locator('#status').innerText(), 'Rise is 9, the most');
  await p.keyboard.press('Escape'); await p.getByRole('switch', { name: 'Letter and number shortcuts' }).click(); await p.keyboard.press('Escape'); await p.locator('dialog').waitFor({ state: 'detached' }); for (const k of ['l', 'h', 'p', 'm', 'r', '1']) await p.keyboard.press(k); const s = await S(p); assert.equal(s.attempt, 0); assert.equal(await p.locator('.hint-line').count() + await p.locator('dialog').count(), 0); await p.keyboard.press('Escape'); await p.locator('dialog[open]').waitFor(); assert.equal(await p.getByRole('switch', { name: 'Sound' }).getAttribute('aria-checked'), 'true');
});
await check('hints, four misses, Try another keeps the boss chain and records the check as not independent', async () => {
  const p = await open(); await begin(p, 2); for (let i = 0; i < 7; i++) { await set(p, await ANS(p)); await fire(p); await next(p); } await p.locator('.moment .next').click(); const id = (await Z(p)).id;
  for (let i = 1; i <= 4; i++) { await set(p, { rise: i === 4 ? 9 : 0, run: 1, b: 9 - i }); await fire(p); if (i === 2) assert.ok(await p.locator('.hint-btn.offer').isVisible()); }
  assert.equal(await p.locator('.flight-log li').count(), 3); assert.equal(await p.locator('.btn.other').isVisible(), false); await p.locator('button.hint-btn').click(); assert.match(await p.locator('.hint-line').innerText(), /tilt/); await p.locator('button.hint-btn').click(); for (let i = 0; i < 4; i++) await p.locator('dialog .btn.next').click(); await p.locator('dialog').waitFor({ state: 'detached' });
  await p.locator('.btn.other').click(); const z = await Z(p); assert.notEqual(z.id, id); assert.equal(z.isBoss, true); assert.equal(z.isCheck, false); await set(p, await ANS(p)); await fire(p); assert.equal((await S(p)).freed, 1); const ev = (await S(p)).events.filter(e => e.event === 'launched' && e.puzzleId === id); assert.ok(ev.every(e => !e.independent));
});
await check('adaptive: two non-check first misses add an easier puzzle; three clean firsts skip one', async () => {
  let p = await open(); await begin(p, 1); for (let i = 0; i < 2; i++) { const z = await Z(p), a = await ANS(p); await set(p, wrong(z, a)); await fire(p); await set(p, a); await fire(p); await next(p); } assert.equal((await S(p)).total, 11); assert.equal((await Z(p)).step, 1);
  p = await open(); await begin(p, 1); for (let i = 0; i < 3; i++) { await set(p, await ANS(p)); await fire(p); await next(p); } assert.equal((await S(p)).total, 9);
});
await check('saving: next set on replay, repeats not counted, save off clears, reset', async () => {
  const p = await open(); await begin(p, 2); await set(p, await ANS(p)); await fire(p); const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('rocketRescue.v1'))); let d = await st(); assert.equal(d.rescues, 1); assert.deepEqual(d.launched, ['p2-a-01']); assert.doesNotMatch(JSON.stringify(d), /\d{4}-\d\d|name|date|time/i);
  await p.locator('.bar .icon-btn').first().click(); await p.locator('.look-2 button').click(); await p.waitForFunction(() => __rr.screen === 'play'); assert.equal((await S(p)).set, 'b'); await p.keyboard.press('Escape'); await p.getByRole('switch', { name: /Save my progress/ }).click(); assert.equal(await st(), null); await p.getByRole('switch', { name: /Save my progress/ }).click(); assert.ok(await st());
  await p.getByRole('button', { name: 'Reset progress' }).click(); await p.getByRole('button', { name: 'Yes, clear it' }).click(); assert.equal((await st()).rescues, 0); assert.ok(await p.evaluate(() => document.activeElement.textContent.includes('All clear')));
});
await check('hidden tab pauses on Resume', async () => { const p = await open(); await begin(p, 2); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); assert.equal(await p.evaluate(() => document.activeElement.innerText.trim()), 'Resume'); });
await check('a broken content file shows plain messages, then Try again', async () => {
  const c = content(); c.puzzles.find(z => z.id === 'p1-a-06').params.distance = 40; const s = await serve((path, body) => path === '/content.json' ? JSON.stringify(c) : body), p = await b.newPage(); await p.goto(s.url); await p.locator('.error').waitFor(); assert.match(await p.locator('.error').innerText(), /p1-a-06: distance is 40\. It must be from 11 to 20\./); assert.equal(await p.evaluate(() => document.activeElement.tagName), 'H1'); s.close();
  const s2 = await serve((path, body) => path === '/content.json' ? '{ "ui": {,' : body), q = await b.newPage(); await q.goto(s2.url); await q.locator('.error').waitFor(); assert.match(await q.locator('.error').innerText(), /line 1/); s2.close();
});
await check('no sideways scroll, 44 px targets, 200% text and WCAG text spacing', async () => {
  const sizes = [[320, 568], [360, 640], [390, 844], [740, 360], [768, 1024], [1024, 768], [1440, 900]]; const seen = [];
  for (const size of sizes) for (const mode of ['', 'html{font-size:200%!important}', '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}']) for (const k of [1, 2]) {
    const p = await open({ size, reduced: true }); if (mode) await p.addStyleTag({ content: mode }); await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(60);
    const test = async where => { const r = await p.evaluate(() => ({ x: document.documentElement.scrollWidth - innerWidth, off: [...document.querySelectorAll('#app button,#app h1,#app .report,#app .prompt,#app .sum-card')].filter(e => e.offsetParent && !e.closest('.sr')).map(e => [e.className || e.tagName, e.getBoundingClientRect()]).filter(([c, q]) => q.width > 1 && (q.right > innerWidth + 1 || q.left < -1)).map(q => q[0]), small: [...document.querySelectorAll('#app button')].filter(e => e.offsetParent).map(e => [e.className, e.getBoundingClientRect()]).filter(([c, q]) => q.width < 43.5 || q.height < 43.5).map(([c, q]) => `${c} ${q.width | 0}x${q.height | 0}`) })); if (r.x > 0 || r.off.length || r.small.length) seen.push(`${size} ${mode.slice(0, 22)} p${k} ${where}: ${JSON.stringify(r)}`); };
    await test('map'); await begin(p, k); await test('play'); const a = await ANS(p); await set(p, wrong(await Z(p), a)); await fire(p); await test('miss'); await p.context().close();
  }
  assert.equal(seen.join('\n'), ''); return `${sizes.length} sizes x 3 text modes x 2 planets`;
});
await b.close(); srv.close(); console.log(`\n${out.length - bad}/${out.length} passed`); process.exitCode = bad ? 1 : 0;
