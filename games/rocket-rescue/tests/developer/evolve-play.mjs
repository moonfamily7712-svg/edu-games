// node tests/developer/evolve-play.mjs
// Merge room, alien album and the ways into them, with real clicks, drags and keys. ONLY=regex runs some checks; SHOTS=folder takes pictures.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { serve, playwright } from './lib.mjs';

const { chromium } = playwright(), SHOTS = process.env.SHOTS;
const server = await serve(), browser = await chromium.launch();
let passed = 0, ran = 0;
async function check(name, fn) {
  if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) return;
  ran++;
  try { const note = await fn(); passed++; console.log(`ok   ${name}${note ? ' - ' + note : ''}`); }
  catch (e) { console.log(`FAIL ${name}\n     ${String(e.stack || e).split('\n').slice(0, 14).join('\n     ')}`); }
}
const NONE = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
const SOME = [[6, 2, 1, 0, 0], [5, 2, 0, 0, 0], [2, 1, 0, 0, 0], [0, 0, 0, 0, 0]];
async function open(o = {}) {
  const [width, height] = o.size || [390, 844];
  const context = await browser.newContext({ viewport: { width, height }, locale: 'ko-KR', hasTouch: !!o.touch, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  await context.addInitScript(d => { if (!localStorage.length) localStorage.setItem('rocketRescue.v1', JSON.stringify(d)); }, { v: 1, settings: { lang: o.lang || 'en' }, rescues: 128, built: 7, ...o.data });
  const p = await context.newPage();
  p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  p.on('request', r => { if (!r.url().startsWith(server.url) && !/^(data|blob|about):/.test(r.url())) p.errors.push('outside: ' + r.url()); });
  await p.goto(server.url);
  await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
  await p.evaluate(s => { __rr.speed = s; }, o.speed || 20);
  if (o.big) { await p.addStyleTag({ content: 'html{font-size:200%}' }); await p.waitForTimeout(120); }
  return p;
}
const done = async p => { assert.deepEqual(p.errors, []); await p.context().close(); };
const counts = (p, f) => p.evaluate(f => [...RR.evolve.counts(RR.store.data, f)], f);
const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('rocketRescue.v1')));
const settled = p => p.waitForFunction(() => !document.querySelector('.mr-show') && !document.querySelector('dialog[open]'));
const merge = p => p.evaluate(() => RR.goMerge());
const card = (p, f, s) => p.locator(`.mr-family.f${f} .mr-card.s${s}`), go = (p, f, s) => card(p, f, s).locator('.mr-go');
// closes the big "new alien" window once it says so
async function meet(p, name, keys) {
  await p.locator('.mr-dlg.out').waitFor();
  assert.ok((await p.locator('.mr-big-name').innerText()).includes(name), name);
  if (keys) { assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Great!'); await p.keyboard.press('Enter'); } else await p.locator('.mr-big .btn.next').click();
  await settled(p);
}
async function allStages(p, f, act, keys) {
  const names = await p.evaluate(f => Object.values(RR.game.content.aliens[f]).map(n => n.en), f);
  let merges = 0;
  for (let s = 1; s < 6; s++) {
    for (let n = 32 / 2 ** s, first = true; n > 0; n--, first = false) {
      await act(s);
      merges++;
      if (first) await meet(p, names[s], keys); else await settled(p);
      if (n > 1 && keys) assert.ok(await p.evaluate(s => document.activeElement.matches(`.s${s} .mr-go`), s), `focus stays, stage ${s}, ${n - 1} left`);
    }
  }
  assert.equal(merges, 31);
  assert.deepEqual(await counts(p, f), [0, 0, 0, 0, 0, 1]);
  assert.match(await card(p, f, 6).innerText(), /All grown up/);
  assert.equal(await go(p, f, 6).count(), 0);
}

await check('button: from the base through all six stages; saved, album in colour, rescues unchanged', async () => {
  const p = await open();
  await p.locator('.topbar .pill-btn').click();
  await p.locator('.base-links .btn').first().click();
  await allStages(p, 1, s => go(p, 1, s).click());
  const now = await saved(p);
  assert.deepEqual(now.merges, [[16, 8, 4, 2, 1], ...NONE.slice(1)]);
  assert.equal(now.rescues, 128);
  await p.locator('.mr-top .btn').click();
  assert.equal(await p.locator('.al-family.f1 .got').count(), 6);
  assert.equal(await p.locator('.album .got').count(), 9);
  assert.match(await p.locator('.mr-info').innerText(), /9 of 24/);
  assert.match(await p.locator('.al-family.f1 .got').last().innerText(), /Skyglow/);
  await p.reload(); await p.waitForFunction(() => __rr.screen === 'map'); await merge(p);
  assert.deepEqual(await counts(p, 1), [0, 0, 0, 0, 0, 1]);
  await done(p);
});
await check('keyboard: tab to the button, Enter only, through all stages; focus never gets lost', async () => {
  const p = await open();
  await merge(p);
  for (let i = 0; i < 40 && !(await p.evaluate(() => document.activeElement.matches('.f2 .mr-go'))); i++) await p.keyboard.press('Tab');
  await allStages(p, 2, async s => {
    assert.ok(await p.evaluate(s => document.activeElement.matches(`.f2 .s${s} .mr-go`), s), 'focus on stage ' + s);
    await p.keyboard.press('Enter');
  }, true);
  assert.ok(await p.evaluate(() => document.activeElement.matches('.f2 .mr-card.s6')));
  await done(p);
});
async function drag(p, f, s, { short, look } = {}) {
  const figs = card(p, f, s).locator('.mr-fig');
  await figs.first().scrollIntoViewIfNeeded();
  const a = await figs.nth(0).boundingBox(), b = await figs.nth(1).boundingBox(), x = a.x + a.width / 2, y = a.y + a.height / 2, to = short ? 14 : b.x - a.x;
  await p.mouse.move(x, y);
  await p.mouse.down();
  for (let k = 1; k <= 5; k++) await p.mouse.move(x + to * k / 5, y + 2);
  if (look) await look();
  await p.mouse.up();
}
await check('drag: one onto its twin, through all stages; let go too early and nothing happens', async () => {
  const p = await open({ size: [1280, 800] });
  await merge(p);
  await drag(p, 3, 1, { short: true });
  assert.deepEqual(await counts(p, 3), [32, 0, 0, 0, 0, 0]);
  await allStages(p, 3, s => drag(p, 3, s, { look: async () => assert.equal(await p.locator('.mr-fig.near').count(), 1) }));
  await done(p);
});
await check('touch: a finger drag merges; a swipe up and down still scrolls the page', async () => {
  const p = await open({ touch: true, data: { rescues: 58, merges: SOME } }), cdp = await p.context().newCDPSession(p);
  await merge(p);
  const swipe = async (x, y, dx, dy) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let k = 1; k <= 8; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * k / 8, y: y + dy * k / 8 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const figs = card(p, 1, 1).locator('.mr-fig'), a = await figs.nth(0).boundingBox(), b = await figs.nth(1).boundingBox(), x = a.x + a.width / 2, y = a.y + a.height / 2;
  await swipe(x, y, b.x - a.x, 0);
  await settled(p);
  assert.deepEqual(await counts(p, 1), [1, 3, 0, 1, 0, 0]);
  await swipe(x, y, 0, -150);
  await p.waitForFunction(() => scrollY > 60);
  assert.deepEqual(await counts(p, 1), [1, 3, 0, 1, 0, 0]);
  await done(p);
});
await check('many babies: with 400 rescues, presses in a row work at once and end the show before', async () => {
  const p = await open({ speed: 1, data: { rescues: 400, merges: [[1, 0, 0, 0, 0], ...NONE.slice(1)] } });
  await merge(p);
  await go(p, 1, 1).focus();
  const took = await p.evaluate(() => { const t0 = performance.now(); for (let i = 0; i < 20; i++) document.activeElement.click(); return performance.now() - t0; });
  assert.deepEqual(await counts(p, 1), [58, 21, 0, 0, 0, 0]);
  assert.ok(await p.evaluate(() => document.activeElement.matches('.f1 .s1 .mr-go')));
  assert.ok(took < 1000, took + ' ms');
  for (let i = 0; i < 5; i++) await p.keyboard.press('Enter');
  assert.deepEqual(await counts(p, 1), [48, 26, 0, 0, 0, 0]);
  await p.keyboard.down('Enter'); await p.keyboard.down('Enter'); await p.keyboard.down('Enter'); await p.keyboard.up('Enter');
  assert.deepEqual(await counts(p, 1), [46, 27, 0, 0, 0, 0], 'a held key merges once');
  await done(p);
  return `20 merges in ${Math.round(took)} ms`;
});
await check('last pair: a double tap merges once, ends the show, and focus goes to the new one', async () => {
  const p = await open({ speed: 1, data: { rescues: 13, merges: [[1, 0, 0, 0, 0], ...NONE.slice(1)] } });
  await merge(p);
  await go(p, 1, 1).dblclick();
  await settled(p);
  assert.deepEqual(await counts(p, 1), [0, 2, 0, 0, 0, 0]);
  assert.ok(await p.evaluate(() => document.activeElement.matches('.f1 .s2 .mr-go')));
  await done(p);
});
await check('new stage: a double tap does not skip it, a later tap does, Escape closes; result is announced', async () => {
  const p = await open({ speed: 1, data: { rescues: 16 } });
  await merge(p);
  await go(p, 1, 1).dblclick();
  assert.equal(await p.locator('.mr-dlg.out').count(), 0);
  assert.equal(await p.locator('.mr-dlg h2').innerText(), 'Someone new is coming!');
  await p.waitForTimeout(450);
  await p.locator('.mr-big-stage').click();
  await p.locator('.mr-dlg.out').waitFor({ timeout: 300 });
  await p.waitForFunction(() => /New alien: Pufftail! Stage 2/.test(document.querySelector('.mr-dlg [role=status]').textContent));
  await p.keyboard.press('Escape');
  await settled(p);
  assert.deepEqual(await counts(p, 1), [2, 1, 0, 0, 0, 0]);
  await p.evaluate(() => { __rr.speed = 20; });
  await go(p, 1, 1).click();
  await p.waitForFunction(() => /Two of Mongi became Pufftail, stage 2\. You have 2\./.test(document.getElementById('status').textContent));
  await p.evaluate(() => { __rr.speed = 1; });
  await go(p, 1, 2).click(); // Escape in the middle of a show
  await p.waitForTimeout(100); await p.keyboard.press('Escape');
  await settled(p);
  assert.deepEqual(await counts(p, 1), [0, 0, 1, 0, 0, 0]);
  await done(p);
});
await check('less motion: no moving parts and no particles, a short fade, same result', async () => {
  const p = await open({ speed: 1, reduced: true, data: { rescues: 24, merges: [[1, 0, 0, 0, 0], ...NONE.slice(1)] } });
  await merge(p);
  await go(p, 1, 1).click();
  const a = await p.evaluate(() => ({ still: !!document.querySelector('.mr-show.still'), first: document.querySelector('.mr-new').style.transform }));
  assert.ok(a.still);
  await p.waitForTimeout(150);
  assert.equal(await p.evaluate(() => document.querySelector('.mr-new').style.transform), a.first);
  await settled(p);
  assert.deepEqual(await counts(p, 1), [2, 2, 0, 0, 0, 0]);
  await done(p);
});
await check('nothing to merge: says so and leads to the stars; silhouettes only for stages never reached', async () => {
  const p = await open({ data: { rescues: 4 } });
  await merge(p);
  assert.equal(await p.locator('.mr-go').count(), 0);
  assert.ok(await p.locator('.mr-none').isVisible());
  await p.evaluate(() => RR.goAlbum('base'));
  assert.equal(await p.locator('.album .is-shape').count(), 20);
  assert.match(await p.locator('.f1 .next-up').innerText(), /1 more to go/);
  await p.locator('.album .bar .icon-btn').first().click();
  assert.equal(await p.evaluate(() => __rr.screen), 'base');
  await done(p);
  const q = await open({ data: { rescues: 0 } });
  await q.locator('.topbar .pill-btn').click();
  assert.equal(await q.locator('.base-links').count(), 0);
  await done(q);
});
await check('base: the most evolved stand first; the count of rescues stays', async () => {
  const p = await open({ data: { rescues: 58, merges: SOME } });
  await p.locator('.topbar .pill-btn').click();
  await p.locator('.res').first().waitFor();
  assert.match(await p.locator('.base-info').innerText(), /Living here: 58/);
  const shown = await p.evaluate(() => RR.evolve.crew(RR.store.data, 14).slice(0, 4).map(c => c.family + '-' + c.stage));
  assert.deepEqual(shown, ['1-4', '2-3', '3-3', '2-3']);
  assert.equal(await p.locator('.res').count(), 14);
  await done(p);
});
// Plays a flight, notes which alien each question brings, and compares with what stands at the base
for (const [planet, rescues] of [['.lead button', 6], ['.second button', 3]]) await check(`flight (${planet}): the aliens she sees are the ones at the base, and the summary leads to the merge room`, async () => {
  const p = await open({ data: { rescues } });
  const before = await p.evaluate(() => RR.evolve.FAMILIES.map(f => RR.evolve.babies(RR.store.data.rescues, f)));
  await p.locator(planet).click();
  await p.locator('.stop').nth(1).click();
  await p.waitForFunction(() => __rr.screen === 'play');
  for (let i = 0; i < 60 && (await p.evaluate(() => __rr.screen)) !== 'summary'; i++) {
    const screen = await p.evaluate(() => __rr.screen);
    if (screen === 'moment') { await p.locator('.moment .next').click(); await p.waitForTimeout(30); continue; }
    if (await p.evaluate(() => __rr.state.done)) { await p.waitForTimeout(380); await p.locator('.play .next:visible').click(); continue; }
    await p.evaluate(() => { // the right answer, through the game's own controls
      const z = __rr.puzzle, a = z.answer;
      if (a && a.moon != null) (document.querySelectorAll('.mp, .ap-card')[a.moon].closest('button') || document.querySelectorAll('.mp, .ap-card')[a.moon].querySelector('button') || document.querySelectorAll('.mp, .ap-card')[a.moon]).click();
    });
    const sling = await p.evaluate(() => (__rr.puzzle.type === 'sling-angle' ? { q: __rr.puzzle.question, order: __rr.puzzle.order, a: __rr.puzzle.answer } : null));
    if (sling) {
      if (sling.q.scene.readings) await p.locator('.sa-card').nth(sling.order.indexOf(sling.q.answer)).click();
      else { await p.locator('.sa-spin').focus(); for (const d of String(typeof sling.a === 'object' ? sling.a.angle ?? sling.a.value ?? sling.q.scene.target : sling.a)) await p.keyboard.press(d); }
    }
    await p.keyboard.press('l');
    await p.waitForFunction(() => !__rr.state.flying && __rr.state.attempt > 0, null, { timeout: 8000 });
  }
  assert.equal(await p.evaluate(() => __rr.screen), 'summary');
  const after = await p.evaluate(() => RR.evolve.FAMILIES.map(f => RR.evolve.babies(RR.store.data.rescues, f)));
  const party = await p.evaluate(() => { // which family each alien of the summary is, by its picture
    const inner = f => document.getElementById('alien-' + f).querySelectorAll('*').length + '|' + document.getElementById('alien-' + f).innerHTML.length;
    const kinds = [1, 2, 3, 4].map(inner);
    return [...document.querySelectorAll('.party .art')].map(a => kinds.indexOf(a.querySelectorAll('*').length + '|' + a.innerHTML.length) + 1);
  });
  assert.equal(party.length, 10);
  assert.deepEqual([1, 2, 3, 4].map(f => party.filter(x => x === f).length), after.map((n, i) => n - before[i]), 'seen: ' + party);
  if (SHOTS) await p.screenshot({ path: join(SHOTS, `summary-${planet.slice(1, 5)}.png`), fullPage: true });
  await p.locator('.merge-offer .btn').click();
  assert.equal(await p.evaluate(() => __rr.screen), 'merge');
  await done(p);
  return 'families ' + party.join(' ');
});
await check('unfinished flight: after a reload the same family comes next', async () => {
  const p = await open({ data: { rescues: 9 } });
  await p.locator('.lead button').click();
  await p.locator('.stop').first().click();
  await p.waitForFunction(() => __rr.screen === 'play');
  for (let k = 0; k < 2; k++) {
    await p.evaluate(() => { const a = __rr.puzzle.answer.moon, m = document.querySelectorAll('.mp')[a]; (m.closest('button') || m.querySelector('button') || m).click(); });
    await p.keyboard.press('l');
    await p.waitForFunction(() => __rr.state.done);
    await p.waitForTimeout(380);
    if (k === 0) await p.locator('.play .next:visible').click();
  }
  assert.equal((await saved(p)).rescues, 11);
  const kinds = () => p.evaluate(() => [RR.store.data.rescues, RR.evolve.familyOf(RR.store.data.rescues)]);
  const was = await kinds();
  await p.reload(); await p.waitForFunction(() => __rr.screen === 'map');
  assert.deepEqual(await kinds(), was);
  await p.locator('.lead button').click(); await p.locator('.stop').first().click();
  await p.waitForFunction(() => __rr.screen === 'play');
  assert.equal(await p.evaluate(() => __rr.state.index), 1);
  await done(p);
});
await check('layouts: 4 sizes and 200% text at 3, 3 languages: nothing cut off, buttons 44 px, names for screen readers', async () => {
  let n = 0;
  const wrong = [];
  for (const lang of ['ko', 'en', 'both']) for (const [size, big] of [[[320, 568]], [[360, 640]], [[844, 390]], [[1280, 800]], [[640, 800], 1], [[320, 568], 1], [[844, 390], 1]]) {
    const p = await open({ size, lang, big, data: { rescues: 230, hugsby: 33, merges: [[24, 11, 4, 1, 0], [26, 12, 5, 2, 1], [6, 2, 0, 0, 0], [0, 0, 0, 0, 0]] } });
    const name = `${size.join('x')}-${lang}${big ? '-200' : ''}`;
    const look = async what => {
      const bad = await p.evaluate(() => {
        const out = [], top = document.querySelector('dialog[open]') || document.querySelector('.screen'), W = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > W + 1) out.push('page wider than the screen: ' + document.documentElement.scrollWidth);
        top.querySelectorAll('button').forEach(b => {
          const r = b.getBoundingClientRect(), label = (b.getAttribute('aria-label') || b.textContent).trim();
          if (!r.width) return;
          if (r.width < 43.9 || r.height < 43.9) out.push(`small: ${label} ${r.width}x${r.height}`);
          if (!label) out.push('no name');
          if (b.scrollWidth > b.clientWidth + 1) out.push(`cut off: ${label} ${b.scrollWidth}/${b.clientWidth}`);
          if (r.left < -1 || r.right > W + 1) out.push('outside: ' + label);
        });
        top.querySelectorAll('p, h1, h2').forEach(e => {
          if (e.closest('.sr') || !e.getClientRects().length) return;
          const range = document.createRange(); range.selectNodeContents(e);
          const inner = range.getBoundingClientRect(), box = (e.closest('.mr-card, .al-family li, dialog, .base-info') || top).getBoundingClientRect();
          if (inner.width && !e.querySelector('.sr') && (inner.right > box.right + 1 || inner.left < box.left - 1)) out.push(`text outside: ${e.textContent}`);
        });
        return out;
      });
      wrong.push(...bad.map(b => `${name} ${what}: ${b}`));
      if (SHOTS) await p.screenshot({ path: join(SHOTS, `${what}-${name}.png`), fullPage: what !== 'new' });
      n++;
    };
    await p.evaluate(() => RR.game.goBase()); await p.waitForTimeout(60); await look('base');
    await p.locator('.base-links .btn').first().click(); await look('room');
    assert.equal(await p.locator('.mr-go').evaluateAll(l => l.every(b => /Merge!.*stage \d, make .*stage \d|합체! \d단계 .+ 둘을 합쳐서 \d단계 .+ 만들기/.test(b.getAttribute('aria-label')))), true);
    await go(p, 4, 1).click(); await p.locator('.mr-dlg.out').waitFor(); await p.waitForTimeout(550); await look('new'); // once the window has popped in
    if (!big) { const ok = await p.locator('.mr-big .btn.next').boundingBox(); assert.ok(ok.y + ok.height <= size[1], `${name}: "Great!" is in view`); }
    await p.locator('.mr-big .btn').nth(1).click();
    assert.equal(await p.evaluate(() => __rr.screen), 'album'); await look('album');
    await done(p);
  }
  assert.deepEqual(wrong, []);
  return n + ' screens';
});

await browser.close();
server.close();
console.log(`${passed}/${ran}`);
process.exitCode = passed === ran ? 0 : 1;
