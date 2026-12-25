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
  await go(p.locator('.stop.now'));
  await p.waitForFunction(() => __rr.screen === 'play' && __rr.puzzle);
}
// opens one question at a place in a flight where it can come up; misses: angles she has already tried
async function show(p, id, misses = [], phase) {
  await p.evaluate(({ id, misses, phase, LESSON }) => {
    const all = RR.questionsOf('4-1-U2', LESSON), q = all.find(x => x.id === `${LESSON}-${id}`), i = Math.max(RR.FLIGHT_LEVELS.lastIndexOf(q.level), 0), used = new Set([q.id]), items = [];
    for (let n = 0; n < i; n++) { const z = all.find(x => x.level === RR.FLIGHT_LEVELS[n] && !used.has(x.id)); used.add(z.id); items.push([z.id, '0123', '', 'done', 0]); }
    const card = v => (q.scene?.readings ? String(q.scene.readings.indexOf(v)) : '');
    items.push([q.id, '0123', misses.map(card).join(''), phase || (misses.length > 1 ? 'collect' : 'pick'), 0, misses]);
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
await check('typing: a new number after a miss starts fresh, and numbers over 180 are refused', async () => {
  const p = await open();
  await show(p, '091');
  const z = await puzzle(p);
  await set(p, z, 35, 'keys');
  await fire(p, z, 'keys');
  await set(p, z, 40, 'keys');
  await p.locator('.sa-spin').press('5');
  assert.equal(await p.locator('.sa-value').textContent(), '40°');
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
  for (const step of ['.second button', '.stop.now']) await f.locator(step).click();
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
