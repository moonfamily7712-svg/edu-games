// node tests/developer/sling-play.mjs
// Plays the angle slingshot with real drags, clicks and keys. ONLY=regex runs some checks; PART=1/8 runs every eighth check (each under a minute, four at a time).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { serve, playwright, root } from './lib.mjs';

const { chromium } = playwright();
const server = await serve(), browser = await chromium.launch();
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number);
const LESSON = '4-1-U2-L2';
let count = 0, passed = 0, ran = 0;
async function check(name, fn) {
  if ((process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) || count++ % parts !== part - 1) return;
  ran++;
  try { const note = await fn(); passed++; console.log(`ok   ${name}${note ? ' - ' + note : ''}`); }
  catch (e) { console.log(`FAIL ${name}\n     ${String(e.stack || e).split('\n').slice(0, 14).join('\n     ')}`); }
}
async function open(o = {}) {
  const [width, height] = o.size || [390, 844];
  const context = await browser.newContext({ viewport: { width, height }, locale: 'ko-KR', hasTouch: !!o.touch, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  await context.addInitScript(data => { try { if (!localStorage.length) localStorage.setItem('rocketRescue.v1', JSON.stringify(data)); } catch (e) { /* blocked */ } }, o.data || { v: 1, settings: { lang: o.lang || 'ko' } });
  const p = await context.newPage();
  p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  p.on('request', r => { if (!r.url().startsWith(server.url) && !/^(data|blob|about):/.test(r.url())) p.errors.push('outside: ' + r.url()); });
  await p.goto(server.url);
  await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
  await p.evaluate(s => { __rr.speed = s; }, o.speed || 25);
  return p;
}
const state = p => p.evaluate(() => __rr.state), puzzle = p => p.evaluate(() => __rr.puzzle);
const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('rocketRescue.v1')));
const landed = (p, tries) => p.waitForFunction(n => __rr.state.attempt === n && !__rr.state.flying, tries);
async function start(p, keys) {
  const go = async l => (keys ? l.focus().then(() => p.keyboard.press('Enter')) : l.click());
  await go(p.locator('.second button'));
  await p.waitForFunction(() => __rr.screen === 'unit');
  await go(p.locator('.stop').nth(1)); // Lesson 2
  await p.waitForFunction(() => __rr.screen === 'play' && __rr.puzzle);
}
// opens one question at a place in a flight where it can come up; misses: angles she has already tried
async function show(p, id, misses = [], phase) {
  await p.evaluate(({ id, misses, phase, LESSON }) => {
    const all = RR.questionsOf('4-1-U2', LESSON), q = all.find(x => x.id === `${LESSON}-${id}`), i = Math.max(RR.FLIGHT_LEVELS.lastIndexOf(q.level), 0), used = new Set([q.id]), items = [];
    for (let n = 0; n < i; n++) { const z = all.find(x => x.level === RR.FLIGHT_LEVELS[n] && !used.has(x.id)); used.add(z.id); items.push([z.id, '0123', '', 'done', 0]); }
    items.push([q.id, '0123', '', phase || (misses.length > 1 ? 'collect' : 'pick'), 0, misses]);
    const r = RR.newLessonRecord();
    r.now = { i, items, missed: [], plan: null, review: [], left: 2, counted: true };
    RR.store.data.lessons[LESSON] = r;
    RR.openLesson(RR.game.planet('p6'), LESSON);
  }, { id, misses, phase, LESSON });
  await p.waitForFunction(id => (__rr.screen === 'play' && __rr.puzzle?.id.endsWith('-' + id)) || __rr.screen === 'moment', id);
  if ((await p.evaluate(() => __rr.screen)) === 'moment') { await p.locator('.moment .next').click(); await p.waitForFunction(() => __rr.screen === 'play'); }
  await p.waitForTimeout(60);
}
const centre = async l => { const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
async function drag(p, dx, dy, look) {
  const [x, y] = await centre(p.locator('.sa-grab'));
  await p.mouse.move(x, y);
  await p.mouse.down();
  for (let k = 1; k <= 6; k++) await p.mouse.move(x + dx * k / 6, y + dy * k / 6);
  await p.waitForTimeout(60);
  if (look) await look();
  await p.mouse.up();
}
// how: drag, buttons, keys, pad
async function set(p, z, value, how) {
  if (z.question.scene.readings) {
    const i = z.order.findIndex(k => z.question.scene.readings[k] === value), card = p.locator('.sa-card').nth(i);
    if (how === 'keys') { await p.keyboard.press(String(i + 1)); } else await card.click();
    assert.equal(await card.getAttribute('aria-checked'), 'true');
    return;
  }
  if (how === 'pad') {
    await p.locator('.sa-spin').click();
    for (const d of String(value)) await p.locator('.sa-pad .sa-key', { hasText: d }).first().click();
    await p.locator('.sa-key.ok').click();
  } else if (how === 'keys') {
    await p.locator('.sa-spin').blur(); // coming back to it starts a new number
    await p.locator('.sa-spin').focus();
    await p.keyboard.type(String(value));
  } else {
    for (let guard = 0; guard < 60; guard++) {
      const text = await p.locator('.sa-value').textContent(), now = parseInt(text, 10);
      if (now === value) break;
      await p.locator('.sa-step').nth(value > (Number.isNaN(now) ? 90 : now) ? 1 : 0).click();
      if (Number.isNaN(now) && value === 90) await p.locator('.sa-step').first().click();
    }
  }
  assert.equal(await p.locator('.sa-value').textContent(), value + '°');
}
async function fire(p, z, how) {
  const { attempt } = await state(p);
  if (how === 'drag') await drag(p, -z.question.scene.dir * 95, 20);
  else if (how === 'keys') { await p.locator('button.lever').focus(); await p.keyboard.press('Enter'); } else await p.locator('button.lever').click();
  await landed(p, attempt + 1);
}
const wrongFor = z => {
  const s = z.question.scene, n = z.answer.angle;
  if (s.readings) return z.order.map(k => s.readings[k]).filter(r => r !== n);
  const fits = v => { const a = s.from + s.dir * v; return v !== n && v >= 0 && v <= 180 && a >= 0 && a <= 180; };
  return [180 - n, n + 5, n - 5, n + 30, n - 30].filter(fits);
};
async function next(p) {
  await p.waitForTimeout(370);
  await p.locator('.foot .next').click();
}

/* ---------- whole flights ---------- */
for (const [how, lang, size] of [['drag', 'ko', [390, 844]], ['buttons', 'both', [360, 640]], ['keys', 'ko', [1280, 800]], ['pad', 'en', [768, 1024]], ['drag', 'both', [844, 390]]]) {
  await check(`a whole flight by ${how}, ${lang}, ${size.join('x')}, with misses, the captain, the end and the base`, async () => {
    const p = await open({ lang, size, touch: how === 'pad' }), kinds = new Set();
    await start(p, how === 'keys');
    let boss = 0, words = 0;
    for (let i = 0; i < 10; i++) {
      await p.waitForFunction(n => (__rr.screen === 'moment') || (__rr.screen === 'play' && __rr.state.index === n && __rr.puzzle?.phase === 'pick'), i);
      if ((await p.evaluate(() => __rr.screen)) === 'moment') {
        assert.equal(i, 7);
        await p.locator('.captain-moment .skipper').waitFor({ timeout: 3000 });
        await p.locator('.moment .next').click();
        await p.waitForFunction(n => __rr.screen === 'play' && __rr.state.index === n, i);
      }
      const z = await puzzle(p);
      if (z.type !== 'sling-angle') { // twelve questions in words keep the moons
        words++;
        await p.locator('.mp').nth(z.answer.moon).click();
        await p.locator('button.lever').click();
        await p.waitForFunction(() => __rr.state.done && !__rr.state.flying);
        await next(p);
        continue;
      }
      kinds.add(z.question.scene.kind);
      if (z.isBoss) boss++;
      const bad = i === 1 ? wrongFor(z).slice(0, 1) : i === 4 ? wrongFor(z).slice(0, 2) : [];
      for (const [n, v] of bad.entries()) {
        await set(p, z, v, how);
        await fire(p, z, how);
        const now = await puzzle(p);
        assert.equal(now.phase, n ? 'collect' : 'pick', `after miss ${n + 1}`);
        assert.equal(await p.locator('button.lever').getAttribute('aria-disabled'), z.question.scene.readings && n ? 'false' : 'true', 'the same number cannot be fired again');
      }
      if (!(bad.length > 1 && z.question.scene.readings)) await set(p, z, z.answer.angle, how);
      await fire(p, z, how);
      assert.equal((await puzzle(p)).phase, 'done');
      await next(p);
    }
    await p.waitForFunction(() => __rr.screen === 'moment');
    await p.locator('.moment .next').click();
    await p.waitForFunction(() => __rr.screen === 'summary');
    const s = await saved(p);
    assert.equal(s.hugsby, 32);
    assert.equal(s.lessons[LESSON].now ?? null, null);
    await p.locator('.screen button').filter({ hasText: /기지로|base/i }).first().click();
    await p.waitForFunction(() => __rr.screen === 'base');
    await p.locator('.res.skipper').waitFor({ timeout: 3000 });
    assert.deepEqual(p.errors, []);
    await p.context().close();
    return `${[...kinds].join(', ')}, ${boss} castle floors, ${words} in words`;
  });
}

/* ---------- each kind of question ---------- */
for (const [kind, id] of [['right 0', '001'], ['left 0', '016'], ['between', '045'], ['who', '055'], ['wrong row', '071'], ['three lines', '085'], ['difference', '092']]) {
  await check(`${kind}: a miss with a tip, a second miss with the green line, then the hit`, async () => {
    const p = await open();
    await show(p, id);
    const z = await puzzle(p), [a, b] = wrongFor(z), n = z.answer.angle, tip = () => p.locator('.report').innerText();
    await set(p, z, a, 'keys').catch(async () => set(p, z, a, 'buttons'));
    await fire(p, z, 'buttons');
    let words = await tip();
    assert.doesNotMatch(words, new RegExp(`(^|\\D)${n}°`), 'the tip does not say the answer');
    assert.equal(await p.locator('.sa-tag.right').count(), 0);
    assert.equal(await p.locator('.sa-tag.mine').count(), 1);
    await set(p, z, b, 'keys').catch(async () => set(p, z, b, 'buttons'));
    await fire(p, z, 'buttons');
    assert.equal(await p.locator('.sa-tag.right').count(), 1);
    assert.match(await tip(), new RegExp(`(^|\\D)${n}(\\D|$)`), 'the explanation is shown now');
    const r = (await saved(p)).lessons[LESSON];
    assert.deepEqual(r.now.items.at(-1)[5], [a, b]);
    if (!z.question.scene.readings) await set(p, z, n, 'keys');
    await fire(p, z, 'buttons');
    assert.equal((await puzzle(p)).phase, 'done');
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });
}

/* ---------- nothing hints before the release ---------- */
await check('the arm, the tower and the clouds do not move while the number changes or the pouch is pulled about', async () => {
  const p = await open({ speed: 1 });
  const look = () => p.evaluate(() => {
    const box = s => [...document.querySelectorAll(s)].map(e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(v => Math.round(v)).join(' '); }).join('|');
    return JSON.stringify({ arm: getComputedStyle(document.querySelector('.sa-sling .art')).getPropertyValue('--sl-angle') || document.querySelector('.sa-sling .art').getAttribute('style'), tower: box('.tw-rock'), sling: box('.sa-sling'), tags: box('.sa-tag'), face: document.querySelector('.sa-face').innerHTML.length, numbers: document.querySelector('.sa-numbers').className.baseVal });
  });
  for (const id of ['001', '016', '045', '071', '092']) {
    await show(p, id);
    await p.waitForTimeout(400);
    const z = await puzzle(p), before = await look();
    for (const v of [z.answer.angle, 5, 90]) { await set(p, z, v, 'keys'); assert.equal(await look(), before, `${id} ${v}`); }
    for (const [dx, dy] of [[-80, 0], [0, 90], [80, -60]]) {
      const [x, y] = await centre(p.locator('.sa-grab'));
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(x + dx, y + dy, { steps: 4 });
      await p.waitForTimeout(60);
      const now = JSON.parse(await look()), then = JSON.parse(before);
      assert.equal(now.tower, then.tower);
      assert.equal(now.sling, then.sling);
      await p.mouse.move(x, y, { steps: 3 }); // she changes her mind
      await p.mouse.up();
      assert.equal((await state(p)).attempt, 0);
    }
    if (z.question.scene.hidden) assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.tw')).opacity), '0');
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('pulling without a number asks for one; a short pull does not fire; hammering the button fires once', async () => {
  const p = await open();
  await show(p, '001');
  const z = await puzzle(p);
  await drag(p, -95, 10);
  await p.waitForTimeout(200);
  assert.equal((await state(p)).attempt, 0);
  assert.ok((await p.locator('#levertip').textContent()).length > 3);
  await set(p, z, 120, 'keys');
  await drag(p, -14, 0);
  await p.waitForTimeout(150);
  assert.equal((await state(p)).attempt, 0);
  const lever = await centre(p.locator('button.lever'));
  for (let i = 0; i < 6; i++) await p.mouse.click(...lever);
  await landed(p, 1);
  assert.equal((await state(p)).attempt, 1);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('typing: a new number after a miss starts fresh, and a number that would pass 180 starts afresh (A11Y-B20)', async () => {
  const p = await open();
  await show(p, '091');
  const z = await puzzle(p);
  await set(p, z, 35, 'keys');
  await fire(p, z, 'keys');
  await set(p, z, 40, 'keys');
  await p.locator('.sa-spin').press('5');
  assert.equal(await p.locator('.sa-value').textContent(), '5°'); // not 405
  assert.equal(await p.locator('#levertip').isVisible(), false);
  for (const [keys, end, told] of [['1855', '55°', false], ['185', '5°', true], ['6075', '75°', false]]) {
    await p.locator('.sa-spin').blur();
    await p.locator('.sa-spin').focus();
    await p.keyboard.type(keys);
    assert.equal(await p.locator('.sa-value').textContent(), end, keys);
    assert.equal(await p.locator('#levertip').isVisible(), told, keys);
  }
  await set(p, z, 40, 'keys');
  await p.locator('.sa-spin').press('ArrowUp');
  assert.equal(await p.locator('.sa-value').textContent(), '45°');
  assert.equal(await p.locator('.sa-spin').getAttribute('aria-valuenow'), '45');
  await p.context().close();
});

/* ---------- taking it up again, old data, less motion, no storage ---------- */
await check('a reload keeps the question, the missed angles and the green line', async () => {
  const p = await open();
  await show(p, '001');
  const z = await puzzle(p);
  await set(p, z, 60, 'keys');
  await fire(p, z, 'buttons');
  for (const left of [1, 0]) {
    await p.reload();
    await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
    await p.evaluate(() => { __rr.speed = 25; });
    await start(p);
    assert.equal((await puzzle(p)).id, z.id);
    assert.equal(await p.locator('.sa-tag.mine').count(), left ? 1 : 2);
    assert.equal(await p.locator('.sa-tag.right').count(), left ? 0 : 1);
    if (left) { await set(p, z, 100, 'keys'); await fire(p, z, 'buttons'); }
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('data saved by the version before this one opens with everything kept', async () => {
  const unit = JSON.parse(readFileSync(join(root, 'lessons/4-1-U1.json'), 'utf8')), q = level => unit.questions.filter(x => x.lesson === '4-1-U1-L7' && x.level === level);
  const items = [[q(1)[0].id, '0123', '', 'done', 0], [q(1)[1].id, '0123', '', 'pick', 0]];
  const data = { v: 1, settings: { lang: 'ko', sound: false }, hugsby: 1, rescued: 23, lessons: { '4-1-U1-L7': { flights: 3, best: 8, q: {}, now: { i: 1, items, missed: [], plan: null, review: [], left: 2, counted: true } } } };
  const p = await open({ data }), all = await p.evaluate(() => JSON.parse(JSON.stringify(RR.store.data)));
  assert.equal(all.hugsby, 1);
  assert.equal(all.settings.sound, false);
  assert.ok(all.lessons['4-1-U1-L7'].now, 'the open flight is kept');
  await p.locator('.lead button').click();
  await p.waitForFunction(() => __rr.screen === 'unit');
  await p.locator('.stop.now').click();
  await p.waitForFunction(() => __rr.screen === 'play' && __rr.puzzle);
  assert.equal((await puzzle(p)).id, items[1][0]);
  await p.evaluate(() => __rr.goto?.('base'));
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('less motion: the same flight of events without flying pieces', async () => {
  const p = await open({ reduced: true, speed: 1 });
  for (const id of ['001', '071', '085']) {
    await show(p, id);
    const z = await puzzle(p), v = wrongFor(z)[1];
    await set(p, z, v, 'keys');
    await fire(p, z, 'buttons');
    assert.equal(await p.locator('.sa-tag.mine').count(), 1);
    await set(p, z, z.answer.angle, 'keys');
    const t = Date.now();
    await fire(p, z, 'buttons');
    assert.ok(Date.now() - t < 2500);
    assert.equal(await p.locator('.sa-tag.right').count(), 1);
    assert.equal(await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && !(a instanceof CSSTransition)).length), 0);
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('pause stops a shot in mid-air and goes on with it', async () => {
  const p = await open({ speed: .5 });
  await show(p, '001');
  const z = await puzzle(p);
  await set(p, z, 120, 'keys');
  await p.locator('button.lever').click();
  await p.waitForTimeout(500);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(150);
  const look = () => p.evaluate(() => document.querySelector('.sa-plate').textContent + document.querySelector('.sa-sling .art').getAttribute('style') + document.querySelector('.sa-shot').getAttribute('style')), a = await look();
  await p.waitForTimeout(500);
  assert.equal(await look(), a);
  await p.keyboard.press('Escape');
  await p.evaluate(() => { __rr.speed = 25; });
  await landed(p, 1);
  assert.equal((await puzzle(p)).phase, 'done');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('the single-file preview plays the sling in a sandboxed iframe with storage blocked and no requests', async () => {
  const html = readFileSync(join(root, 'dist-preview/rocket-rescue.html'), 'utf8');
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' }), p = await context.newPage(), errors = [], requests = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('request', r => { if (!/^(about|data|blob):/.test(r.url())) requests.push(r.url()); });
  await p.setContent('<iframe sandbox="allow-scripts" style="border:0;width:100%;height:840px"></iframe>');
  await p.evaluate(h => { document.querySelector('iframe').srcdoc = h; }, html);
  const f = await (await p.waitForSelector('iframe')).contentFrame();
  await f.waitForFunction(() => window.__rr && __rr.screen === 'map');
  await f.evaluate(() => { __rr.speed = 25; });
  for (const step of ['.second button', '.stop:nth-child(2), li:nth-child(2) .stop']) await f.locator(step).click();
  for (let i = 0; i < 3; i++) {
    await f.waitForFunction(n => __rr.screen === 'play' && __rr.state.index === n && __rr.puzzle.phase === 'pick', i);
    const z = await f.evaluate(() => __rr.puzzle);
    if (z.type !== 'sling-angle') await f.locator('.mp').nth(z.answer.moon).click();
    else if (z.question.scene.readings) await f.locator('.sa-card').nth(z.answer.card).click();
    else { await f.locator('.sa-spin').focus(); await p.keyboard.type(String(z.answer.angle)); }
    await f.locator('button.lever').click();
    await f.waitForFunction(() => __rr.state.done && !__rr.state.flying);
    await p.waitForTimeout(370);
    await f.locator('.foot .next').click();
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  await context.close();
  return `${(html.length / 1e6).toFixed(2)} million characters`;
});

/* ---------- findings of the first slingshot review ---------- */
const boxes = p => p.evaluate(() => {
  const own = e => { const s = document.querySelector('.sa-stage').getBoundingClientRect(), r = e.getBoundingClientRect(); return { l: r.left - s.left, r: r.right - s.left, t: r.top - s.top, b: r.bottom - s.top, k: e.className }; };
  return { tags: [...document.querySelectorAll('.sa-tag')].map(own), legend: [...document.querySelectorAll('.sa-legend span')].map(own), numbers: [...document.querySelectorAll('.sa-n:not(.misty) text')].map(e => { const b = own(e), x = (b.l + b.r) / 2, y = (b.t + b.b) / 2; return { l: x - 5, r: x + 5, t: y - 5, b: y + 5, k: e.textContent }; }), laugh: document.querySelector('.sa-laugh').hidden ? [] : [own(document.querySelector('.sa-laugh'))] };
});
const meet = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
for (const size of [[360, 640], [390, 844], [844, 390], [800, 1280]]) await check(`QA-17, QA-18 ${size.join('x')}: the laugh and the labels cover no number, label or name of a row`, async () => {
  const p = await open({ size, speed: 40 }), bad = [];
  let laughs = 0, low = 0;
  for (const id of ['001', '017', '019', '044', '049', '052', '061', '082', '084', '086', '087', '088', '089', '091']) {
    await show(p, id);
    const z = await puzzle(p), s = z.question.scene;
    // the moment the laugh appears and the moment the green label is drawn
    await p.evaluate(() => { const l = document.querySelector('.sa-laugh'); window.__seen = []; const look = () => { if (l.hidden) return; const r = l.getBoundingClientRect(); __seen.push([r, [...document.querySelectorAll('.sa-tag, .sa-n:not(.misty) text')].filter(e => { const q = e.getBoundingClientRect(), x = (q.left + q.right) / 2, y = (q.top + q.bottom) / 2; return e.matches('.sa-tag') ? r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top : x > r.left - 4 && x < r.right + 4 && y > r.top - 4 && y < r.bottom + 4; }).map(e => e.textContent)]); }; new MutationObserver(look).observe(document.querySelector('.sa-stage'), { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'style'] }); });
    for (const v of s.readings ? wrongFor(z).slice(0, 2) : [180 - z.answer.angle || 60, id === '049' || /08[24]/.test(id) ? z.answer.angle + 10 : 160].map(v => (v === z.answer.angle ? 170 : v)).filter((v, i, a) => a.indexOf(v) === i)) {
      await set(p, z, v, s.readings ? 'buttons' : 'keys');
      await fire(p, z, 'buttons');
      const seen = await p.evaluate(() => __seen.splice(0));
      laughs += seen.length ? 1 : 0;
      seen.forEach(([, over]) => over.length && bad.push(`${id} ${v} laugh over ${over}`));
      const b = await boxes(p), H = b.numbers.length;
      b.tags.forEach(t => { [...b.numbers, ...b.legend].forEach(n => { if (meet(t, n)) bad.push(`${id} ${v} label ${t.k} over ${n.k}`); }); if (/low/.test(t.k)) low++; });
      assert.ok(H);
    }
  }
  assert.deepEqual(bad, []);
  assert.ok(laughs > 10 && low > 3, `${laughs} laughs, ${low} low labels`);
  await p.context().close();
  return `${laughs} laughs, ${low} labels in the sand`;
});
await check('QA-19, A11Y-B23: number and cards stay whole on narrow and low screens, and "Type it" is a button of its own', async () => {
  for (const [size, css] of [[[568, 320]], [[640, 360]], [[667, 375]], [[740, 360]], [[844, 390]], [[320, 568]], [[320, 568], 'html{font-size:200%!important}'], [[390, 844], 'html{font-size:200%!important}'], [[1280, 800], 'html{font-size:200%!important}']]) for (const lang of ['ko', 'both', 'en']) {
    const p = await open({ size, lang, reduced: true });
    if (css) await p.addStyleTag({ content: css });
    for (const id of ['001', '055']) {
      await show(p, id);
      if (id === '001') await set(p, await puzzle(p), 130, 'keys');
      await p.waitForTimeout(120);
      const m = await p.evaluate(() => {
        const r = e => e.getBoundingClientRect(), S = r(document.querySelector('.sa-stage')), narrow = document.documentElement.dataset.layout === 'narrow', out = [];
        document.querySelectorAll('.sa-step, .sa-spin, .sa-type, .sa-card').forEach(e => { const b = r(e); if (b.left < 0 || b.right > (narrow ? innerWidth : S.left)) out.push(`${e.className} ${b.left | 0}-${b.right | 0}`); if (b.width < 43.5 || b.height < 43.5) out.push(`small ${e.className} ${b.width | 0}x${b.height | 0}`); });
        const text = (e, box) => { const q = document.createRange(); q.selectNodeContents(e); const t = q.getBoundingClientRect(), b = r(box); if (t.left < b.left - 1 || t.right > b.right + 1) out.push('spills ' + e.textContent); };
        document.querySelectorAll('.sa-value').forEach(e => text(e, e.closest('.sa-spin')));
        document.querySelectorAll('.sa-type').forEach(e => text(e, e));
        document.querySelectorAll('.sa-card .tx, .sa-card b').forEach(e => text(e, e.closest('.sa-card')));
        if (document.documentElement.scrollWidth > innerWidth) out.push('sideways');
        return out;
      });
      assert.deepEqual(m, [], `${size} ${lang} ${id} ${css || ''}`);
    }
    await p.context().close();
  }
});
await check('QA-20, A11Y-B24: names in one piece, "Missed" never over a name or reading', async () => {
  const list = JSON.parse(readFileSync(join(root, 'lessons/4-1-U2.json'), 'utf8')).questions.filter(q => q.scene?.kind === 'who');
  for (const [size, css] of [[[1024, 768]], [[800, 1280]], [[390, 844]], [[360, 640]], [[844, 390]], [[667, 375]], [[1280, 800]], [[390, 844], 'html{font-size:200%!important}']]) for (const lang of ['ko', 'both']) {
    const p = await open({ size, lang, reduced: true });
    if (css) await p.addStyleTag({ content: css });
    for (const q of css ? list.slice(0, 2) : list) {
      await show(p, q.id.slice(-3), [q.scene.readings[(q.answer + 1) % 4]]);
      const bad = await p.evaluate(() => [...document.querySelectorAll('.sa-card')].flatMap(c => {
        const R = document.createRange(), out = [], used = c.querySelector('.sa-used').getBoundingClientRect(), parts = [...c.querySelectorAll('.sa-who .tx, b')];
        parts.forEach(e => { R.selectNodeContents(e); if (new Set([...R.getClientRects()].map(r => Math.round(r.top))).size > 1) out.push('broken ' + e.textContent); const t = R.getBoundingClientRect(); if (used.height && used.top < t.bottom - 4 && used.bottom > t.top + 4 && used.left < t.right && used.right > t.left) out.push('covered ' + e.textContent); });
        return out;
      }));
      assert.deepEqual(bad, [], `${q.id} ${size} ${lang} ${css || ''}`);
    }
    await p.context().close();
  }
});
await check('QA-21: a phone turned in mid-shot shows the whole scene in one piece, also while paused', async () => {
  const p = await open({ speed: .4 });
  await show(p, '001');
  const z = await puzzle(p);
  await set(p, z, 120, 'keys');
  await p.locator('button.lever').click();
  await p.waitForTimeout(900);
  const look = () => p.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), f = r('.sa-numbers'), m = r('.sa-mine'), w = r('.sa-sling'), S = r('.sa-stage'); return { same: Math.abs(f.left - m.left) + Math.abs(f.top - m.top) + Math.abs(f.width - m.width) + Math.abs(f.height - m.height), sling: w.top >= S.top && w.bottom <= S.bottom + 6 && w.left >= S.left && w.right <= S.right, pivot: (w.left + w.width / 2 - f.left) / f.width, ratio: w.width / f.width }; });
  const before = await look();
  for (const [step, size] of [[0, [844, 390]], [1, [360, 640]], [2, [1024, 768]], [3, [844, 390]]]) {
    if (step === 1) await p.keyboard.press('Escape');
    await p.setViewportSize({ width: size[0], height: size[1] });
    await p.waitForTimeout(150);
    assert.equal((await state(p)).flying, true);
    const now = await look();
    assert.ok(now.same < 2 && now.sling, `${size} ${JSON.stringify(now)}`);
    assert.ok(Math.abs(now.pivot - before.pivot) < .01 && Math.abs(now.ratio - before.ratio) < .01, `${size} ${JSON.stringify([before, now])}`);
  }
  await p.keyboard.press('Escape');
  await p.evaluate(() => { __rr.speed = 40; });
  await landed(p, 1);
  await p.waitForTimeout(100);
  assert.equal((await puzzle(p)).phase, 'done');
  assert.equal(await p.evaluate(() => document.querySelector('.sa-world').className), 'sa-world');
  assert.ok((await look()).same < 2);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('QA-22: in Both on a small phone the whole protractor is above the buttons after the second miss', async () => {
  const p = await open({ size: [360, 640], lang: 'both', reduced: true, speed: 60 });
  let most = 0;
  for (const id of ['042', '043', '054', '069', '074', '081', '087']) {
    await show(p, id);
    await p.evaluate(() => document.querySelector('.lr-resume')?.remove());
    const z = await puzzle(p);
    for (const v of wrongFor(z).slice(-2)) { await set(p, z, v, 'keys'); await fire(p, z, 'buttons'); }
    await p.waitForTimeout(200);
    const m = await p.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(); return { base: r('.sa-stage').top + __rr.puzzle.layout.cy + 12, foot: r('.foot').top, words: r('.lr-gap').top, bar: r('.bar').bottom, y: scrollY }; });
    most = Math.max(most, m.y);
    assert.ok(m.base <= m.foot && m.words >= m.bar - 1, `${id} ${JSON.stringify(m)}`);
  }
  await p.context().close();
  return `scrolled at most ${most} px`;
});
await check('A11Y-B17: large text keeps the protractor and the names of its rows', async () => {
  for (const [size, least] of [[[1280, 800], 23], [[768, 1024], 19], [[390, 844], 12]]) {
    const p = await open({ size, lang: 'ko', reduced: true });
    await p.addStyleTag({ content: 'html{font-size:200%!important}' });
    for (const id of ['001', '055']) for (const misses of [0, 1]) {
      await show(p, id);
      await p.waitForTimeout(100);
      const z = await puzzle(p);
      if (misses) { await set(p, z, wrongFor(z)[0], z.question.scene.readings ? 'buttons' : 'keys'); await fire(p, z, 'buttons'); await p.waitForTimeout(100); }
      const font = (await puzzle(p)).layout.font;
      assert.ok(font >= least, `${size} ${id} ${misses}: ${font}`);
      for (const n of [0, 1]) assert.ok(await p.locator('.sa-legend span').nth(n).isVisible());
      if (!z.question.scene.readings) assert.ok(await p.locator('.sa-type').isVisible());
    }
    await p.context().close();
  }
});
await check('A11Y-B18, B25, LE-08: red lines in the questions about red lines; both rows readable afterwards; both sides named in a difference', async () => {
  const p = await open({ reduced: true }), ink = () => p.evaluate(() => [...document.querySelectorAll('.sa-face path')].at(-1).getAttribute('stroke'));
  for (const id of ['081', '082', '083', '084', '085', '086', '087', '088', '089', '090']) { await show(p, id); assert.equal(await ink(), '#FF8274', id); }
  for (const id of ['001', '045', '055', '071', '092']) { await show(p, id); assert.equal(await ink(), '#FFF4DE', id); }
  await show(p, '091');
  const z = await puzzle(p), tags = () => p.locator('.sa-tag').allTextContents();

  assert.deepEqual(await tags(), ['가 70°'], 'B is not shown before the answer');
  await set(p, z, 30, 'keys');
  await fire(p, z, 'buttons');
  assert.ok(!(await tags()).some(x => /나/.test(x)));
  await set(p, z, 90, 'keys');
  await fire(p, z, 'buttons');
  assert.deepEqual((await tags()).sort(), ['30°', '90°', '가 70°', '나 160°'].sort());
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.sa-n:not(.row)')).opacity > .79), true);
  await p.context().close();
  const q = await open({ reduced: true, data: { v: 1, settings: { lang: 'ko' } } });
  await show(q, '092');
  await q.evaluate(() => { document.querySelector('.lr-resume')?.remove(); });
  await q.locator('.bar button[aria-label]').nth(1).click();
  assert.match(await q.locator('.lr-coach').textContent(), /새총은 가에서 시작해요/);
  assert.deepEqual(q.errors, []);
  await q.context().close();
});
await check('A11Y-B19: after a miss the scene text and the message say which side the shot passed, never how far', async () => {
  for (const lang of ['ko', 'en']) {
    const p = await open({ lang, reduced: true });
    for (const id of ['001', '016', '045', '055', '071', '085', '092']) {
      await show(p, id);
      await p.evaluate(() => { window.__said = []; document.querySelectorAll('[aria-live], [role=status]').forEach(e => new MutationObserver(() => __said.push(e.textContent)).observe(e, { childList: true, subtree: true, characterData: true })); });
      const z = await puzzle(p), n = z.answer.angle, v = wrongFor(z)[0], looks = () => p.locator('#question > .sr').textContent(), before = await looks();
      assert.ok(!/탑을 지나쳤|passed the tower/.test(before));
      await set(p, z, v, z.question.scene.readings ? 'buttons' : 'keys');
      assert.equal(await looks(), before, 'nothing changes before release');
      await fire(p, z, 'buttons');
      await p.waitForTimeout(150);
      const after = await looks(), side = v > n ? /더 많이 벌어졌어요|too wide/ : /덜 벌어졌어요|not open wide enough/, said = (await p.evaluate(() => __said)).join(' ');
      if (z.question.scene.hidden) { assert.equal(after, before, 'QA-33: a tower in the clouds stays a secret'); assert.doesNotMatch(said, side); assert.doesNotMatch(said, new RegExp(`(^|\\D)${n}°`)); continue; }
      for (const text of [after, said]) { assert.match(text, new RegExp(`${v}°`)); assert.match(text, side, `${id} ${v}/${n}: ${text}`); }
      const gap = after.slice(before.length);
      assert.deepEqual(gap.match(/\d+/g), [String(v)], 'only her own number: ' + gap);
      assert.doesNotMatch(await p.locator('#report').innerText(), new RegExp(`(^|\\D)(${n}|${Math.abs(v - n)})°`));
    }
    await p.context().close();
  }
});
await check('A11Y-B21, B22: the number is a plain spin button; the pad has its own button; focus and key presses are not lost', async () => {
  const p = await open({ speed: 1 });
  await show(p, '001');
  const spin = p.locator('.sa-spin'), type = p.locator('.sa-type'), at = () => p.evaluate(() => document.activeElement.className);
  assert.deepEqual(await spin.evaluate(e => [e.tagName, e.getAttribute('role'), e.tabIndex, e.hasAttribute('aria-expanded')]), ['DIV', 'spinbutton', 0, false]);
  assert.deepEqual(await type.evaluate(e => [e.tagName, e.textContent, document.getElementById(e.getAttribute('aria-controls')).className]), ['BUTTON', '숫자로 쓰기', 'sa-pad']);
  for (const [l, key] of [[spin, 'Enter'], [spin, 'Space'], [type, 'Enter']]) {
    await l.focus();
    await p.keyboard.press(key);
    assert.ok(await p.locator('.sa-pad').isVisible());
    assert.equal(await type.getAttribute('aria-expanded'), 'true');
    assert.match(await at(), /sa-key/);
    assert.equal(await p.locator('.sa-value').textContent(), '?', 'the opening key writes nothing');
    await p.keyboard.press('Escape');
    assert.match(await at(), /sa-spin/);
    assert.equal(await type.getAttribute('aria-expanded'), 'false');
  }
  const plus = p.locator('.sa-step').nth(1), b = await plus.boundingBox();
  await p.mouse.move(b.x + 9, b.y + 9);
  await p.mouse.down();
  await p.mouse.move(b.x + 9, b.y - 70);
  await p.mouse.up();
  assert.equal(await p.locator('.sa-value').textContent(), '95°');
  await plus.focus();
  await p.keyboard.press('Enter');
  assert.equal(await p.locator('.sa-value').textContent(), '100°');
  await type.click();
  await p.evaluate(() => { window.__lost = 0; document.addEventListener('focusout', e => { if (!e.relatedTarget) __lost++; }); });
  await p.keyboard.press('l');
  assert.match(await at(), /sa-spin/);
  await p.evaluate(() => { __rr.speed = 30; });
  await landed(p, 1);
  assert.equal(await p.evaluate(() => __lost), 0);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('A11Y-B26: names on the star map stay apart with wide letter spacing, and grow with large text', async () => {
  for (const [width, css] of [[320, ''], [360, '*{letter-spacing:.12em!important;word-spacing:.16em!important}'], [390, '*{letter-spacing:.12em!important;word-spacing:.16em!important}'], [390, 'html{font-size:200%!important}']]) for (const lang of ['ko', 'en']) {
    const p = await open({ size: [width, 844], lang, reduced: true });
    if (css) await p.addStyleTag({ content: css });
    await p.waitForTimeout(150);
    const m = await p.evaluate(() => { const r = [...document.querySelectorAll('.b-elementary .pl-sub, .b-elementary .tagx b')].map(e => [e.closest('.pl'), e.getBoundingClientRect(), e.textContent]), out = []; r.forEach(([a, x, n], i) => r.slice(i + 1).forEach(([b, y, o]) => { if (a !== b && x.left < y.right - 2 && y.left < x.right - 2 && x.top < y.bottom - 2 && y.top < x.bottom - 2) out.push(`${n} / ${o}`); })); return { out, font: parseFloat(getComputedStyle(document.querySelector('.lead .pl-sub')).fontSize) }; });
    assert.deepEqual(m.out, [], `${width} ${lang}`);
    if (/200/.test(css)) assert.ok(m.font > 20, String(m.font));
    await p.context().close();
  }
});
await check('LE-10, LE-12, LE-14: a new player begins with the right-hand 0, and the adult panel has the new lines', async () => {
  for (let k = 0; k < 4; k++) {
    const p = await open({ reduced: true });
    await start(p);
    assert.equal((await puzzle(p)).question.skill.en, 'Reading from 0 on the right');
    if (!k) {
      await p.locator('.bar button').first().click();
      await p.locator('.adult summary').click();
      const words = await p.locator('.adult').innerText();
      assert.match(words, /재기 전에 직각보다 클지 작을지/);
      assert.match(words, /진짜 각도기/);
    }
    await p.context().close();
  }
});

/* ---------- sizes ---------- */
for (const size of [[360, 640], [390, 844], [844, 390], [768, 1024], [1280, 800]]) for (const lang of ['ko', 'both']) {
  await check(`layout ${size.join('x')} ${lang}: question, readable protractor, number and button in view, before and after a miss`, async () => {
    const p = await open({ size, lang, reduced: true });
    let scroll = 0;
    for (const id of ['001', '019', '043', '047', '055', '061', '069', '078', '081', '088', '091', '099']) for (const miss of [0, 1]) {
      await show(p, id);
      const z = await puzzle(p);
      await p.evaluate(() => document.querySelector('.lr-resume')?.remove()); // only for this way of opening a question
      if (miss) { await set(p, z, wrongFor(z).at(-1), z.question.scene.readings ? 'buttons' : 'keys'); await fire(p, z, 'buttons'); await p.evaluate(() => scrollTo(0, 0)); }
      await p.waitForTimeout(50);
      const m = await p.evaluate(() => {
        const b = s => { const e = document.querySelector(s), r = e && e.getBoundingClientRect(); return r && { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
        const L = __rr.puzzle.layout, foot = b('.foot');
        const f = Math.min(...[...document.querySelectorAll('.sa-n text')].map(e => parseFloat(e.getAttribute('font-size'))));
        const small = [...document.querySelectorAll('.t-sling button:not([hidden]), .sa-spin')].filter(e => e.getBoundingClientRect().height).filter(e => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).map(e => e.className);
        return { q: b('.lq'), lever: b('button.lever'), number: b('.sa-control, .sa-cards'), stage: b('.sa-stage'), foot, font: f, W: innerWidth, H: innerHeight, side: document.documentElement.scrollWidth - innerWidth, over: document.documentElement.scrollHeight - innerHeight, pivot: b('.sa-stage').t + L.cy, narrow: document.documentElement.dataset.layout === 'narrow', small };
      });
      const name = `${id}${miss ? ' after a miss' : ''} ${JSON.stringify(m)}`;
      assert.ok(m.side <= 0, 'sideways ' + name);
      assert.ok(m.q.t >= 0 && m.q.b <= m.H, 'question ' + name);
      for (const k of ['lever', 'number']) assert.ok(m[k].t >= 0 && m[k].b <= m.H + 1 && m[k].l >= 0 && m[k].r <= m.W, k + ' ' + name);
      assert.ok(m.font >= 12, 'numbers ' + name);
      assert.ok(m.pivot <= (m.narrow ? m.foot.t : m.H), 'the 0 line ' + name);
      assert.deepEqual(m.small, [], name);
      if (!m.narrow && !miss) assert.ok(m.q.b <= m.foot.t + 1, 'question above the buttons ' + name);
      scroll = Math.max(scroll, m.over);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
    return `most scrolling ${scroll} px`;
  });
}
await check('200% text: everything can be reached, no sideways scroll', async () => {
  const p = await open({ lang: 'both', reduced: true });
  await p.addStyleTag({ content: 'html{font-size:32px!important}' });
  for (const id of ['001', '055', '092']) {
    await show(p, id);
    await p.evaluate(() => dispatchEvent(new Event('resize')));
    await p.waitForTimeout(150);
    const z = await puzzle(p);
    await set(p, z, z.answer.angle, z.question.scene.readings ? 'buttons' : 'keys');
    await fire(p, z, 'buttons');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id);
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

console.log(`\n${passed}/${ran} passed`);
await browser.close();
server.close();
process.exitCode = passed === ran ? 0 : 1;
