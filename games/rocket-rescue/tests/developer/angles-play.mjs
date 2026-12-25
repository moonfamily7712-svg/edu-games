// node tests/developer/angles-play.mjs
// Plays Unit 2 Lessons 1 (comparing angles) and 3 (drawing angles) with real clicks and keys.
// ONLY=regex runs some checks; PART=1/8 runs every eighth check. SHOTS=folder takes pictures.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve, playwright, root } from './lib.mjs';

const { chromium } = playwright(), server = await serve(), browser = await chromium.launch();
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number), SHOTS = process.env.SHOTS;
const L1 = '4-1-U2-L1', L3 = '4-1-U2-L3', unit = JSON.parse(readFileSync(join(root, 'lessons/4-1-U2.json'), 'utf8'));
const lessonOf = l => unit.questions.filter(q => q.lesson === l);
const BIG = 'html{font-size:200%!important}';
let count = 0, passed = 0, ran = 0;
async function check(name, fn) {
  if ((process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) || count++ % parts !== part - 1) return;
  ran++;
  try { const note = await fn(); passed++; console.log(`ok   ${name}${note ? ' - ' + note : ''}`); }
  catch (e) { console.log(`FAIL ${name}\n     ${String(e.stack || e).split('\n').slice(0, 12).join('\n     ')}`); }
}
async function open(o = {}) {
  const [width, height] = o.size || [360, 640];
  const context = await browser.newContext({ viewport: { width, height }, locale: 'ko-KR', hasTouch: !!o.touch, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  await context.addInitScript(data => { try { if (!localStorage.length) localStorage.setItem('rocketRescue.v1', JSON.stringify(data)); } catch (e) { /* blocked */ } }, o.data || { v: 1, settings: { lang: o.lang || 'ko' } });
  const p = await context.newPage();
  p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  p.on('request', r => { if (!r.url().startsWith(server.url) && !/^(data|blob|about):/.test(r.url())) p.errors.push('outside: ' + r.url()); });
  await p.goto(server.url);
  await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
  if (o.css) await p.addStyleTag({ content: o.css });
  await p.evaluate(s => { __rr.speed = s; }, o.speed || 30);
  return p;
}
const puzzle = p => p.evaluate(() => { const z = __rr.puzzle; return z && { ...z, layout: undefined }; }), state = p => p.evaluate(() => __rr.state);
const landed = (p, n) => p.waitForFunction(k => __rr.state.attempt === k && !__rr.state.flying, n);
const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('rocketRescue.v1')));
// Opens one question at a place in a flight where it can come up
async function show(p, id) {
  await p.evaluate(id => {
    const lesson = id.slice(0, 9), all = RR.questionsOf('4-1-U2', lesson), q = all.find(x => x.id === id), i = RR.FLIGHT_LEVELS.lastIndexOf(q.level), used = new Set([id]), items = [];
    for (let n = 0; n < i; n++) { const z = all.find(x => x.level === RR.FLIGHT_LEVELS[n] && !used.has(x.id)); used.add(z.id); items.push([z.id, '0123', '', 'done', 0]); }
    items.push([id, RR.choiceOrder(q, () => .999).join(''), '', 'pick', 0]);
    const r = RR.newLessonRecord();
    r.now = { i, items, missed: [], plan: null, review: [], left: 2, counted: true };
    RR.store.data.lessons[lesson] = r;
    RR.openLesson(RR.game.planet('p6'), lesson);
  }, id);
  await p.waitForFunction(id => (__rr.screen === 'play' && __rr.puzzle?.id === id) || __rr.screen === 'moment', id);
  if ((await p.evaluate(() => __rr.screen)) === 'moment') { await p.locator('.moment .next').click(); await p.waitForFunction(id => __rr.screen === 'play' && __rr.puzzle?.id === id, id); }
}
// Chooses the answer, or the n-th wrong choice, the way a child does: by its card, dot, moon or number
async function choose(p, z, wrong = 0, how = 'click') {
  const { scene, answer, angles } = z.question;
  if (scene && !scene.readings) {
    const n = z.answer.angle, bad = [180 - n, n + 10, n - 10, n + 25].filter(v => v > 0 && v <= 180 && v !== n), v = wrong ? bad[wrong - 1] : n;
    await p.locator('.sa-spin').blur();
    await p.locator('.sa-spin').focus();
    await p.keyboard.type(String(v));
    return v;
  }
  const good = scene ? z.answer.card : z.answer.moon, places = [0, 1, 2, 3].filter(i => i !== good), i = wrong ? places[wrong - 1] : good;
  const at = p.locator(scene ? '.sa-card' : angles && angles.goal !== 'order' ? '.ap-card' : '.mp').nth(i);
  if (how === 'key') await p.keyboard.press(String(i + 1));
  else if (how === 'dot') await p.locator('.sa-rim').nth(i).click();
  else await at.click();
  assert.equal(await at.getAttribute('aria-checked'), 'true');
  assert.ok(answer >= 0);
  return i;
}
async function send(p, how = 'click') {
  const { attempt } = await state(p);
  if (how === 'key') await p.keyboard.press('l'); else await p.locator('button.lever').click();
  await landed(p, attempt + 1);
}
const KINDS = [['muncher-big', L1 + '-001'], ['muncher-small', L1 + '-016'], ['muncher-second', L1 + '-043'], ['muncher-square', L1 + '-054'], ['fans', L1 + '-026'], ['meaning', L1 + '-034'], ['clocks', L1 + '-062'], ['sides', L1 + '-073'], ['order', L1 + '-084'], ['groups', L1 + '-092'],
  ['dot-right', L3 + '-001'], ['dot-left', L3 + '-013'], ['drawing', L3 + '-025'], ['steps', L3 + '-042'], ['other-row', L3 + '-054'], ['more', L3 + '-066'], ['join', L3 + '-081'], ['inside', L3 + '-091']];
const fits = p => p.evaluate(async () => {
  await Promise.race([Promise.allSettled(document.getAnimations().filter(a => a.effect.getComputedTiming().iterations < 99).map(a => a.finished)), new Promise(r => setTimeout(r, 3500))]);
  const out = [], W = innerWidth, seen = e => { const r = e.getBoundingClientRect(); return r.width && r.height ? r : null; };
  if (document.documentElement.scrollWidth > W) out.push('sideways ' + document.documentElement.scrollWidth);
  document.querySelectorAll('.play button:not([hidden]), .ap-figure, .aa svg, .lq img, .aa-board, .ap-caption, .lr figcaption, .sa-tag, .sa-rim b').forEach(e => { const r = seen(e); if (r && (r.left < -1 || r.right > W + 1)) out.push(`cut off: ${e.getAttribute('class')} ${r.left | 0} to ${r.right | 0}`); });
  document.querySelectorAll('.play button').forEach(e => { const r = seen(e); if (r && (r.width < 43.5 || r.height < 43.5)) out.push(`small: ${e.className} ${r.width | 0}x${r.height | 0}`); });
  const line = document.querySelector('.rep-line > b');
  if (line && line.getBoundingClientRect().width < 100) out.push('squeezed: ' + line.textContent);
  document.querySelectorAll('.lr, .lr p, .lever span, .ap-state, .ap-caption, .lq .ln').forEach(e => { if (e.clientWidth > 2 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push('spills: ' + e.className + ' ' + e.textContent.slice(0, 30)); });
  return out;
});

/* ---------- all 100 questions of each lesson ---------- */
for (const [lesson, size, lang] of [[L1, [360, 640], 'ko'], [L1, [1280, 800], 'en'], [L1, [360, 640], 'en'], [L1, [1280, 800], 'ko'], [L3, [360, 640], 'ko'], [L3, [1280, 800], 'en'], [L3, [360, 640], 'en'], [L3, [1280, 800], 'ko']])
  for (let block = 0; block < 4; block++) await check(`all ${lesson} ${size.join('x')} ${lang}, questions ${block * 25 + 1} to ${block * 25 + 25}`, async () => {
    const p = await open({ size, lang, reduced: block % 2 === 1 }), types = {};
    for (const q of lessonOf(lesson).slice(block * 25, block * 25 + 25)) {
      await show(p, q.id);
      const z = await puzzle(p), kind = z.type + (q.scene ? ' ' + q.scene.kind : '');
      types[kind] = (types[kind] || 0) + 1;
      assert.equal(z.phase, 'pick', q.id);
      assert.ok((await p.locator('.lq-text').innerText()).replace(/\s+/g, '').includes(q.question[lang].replace(/\s+/g, '').slice(0, 40)), q.id);
      await choose(p, z);
      await send(p);
      assert.equal((await puzzle(p)).phase, 'done', q.id);
      assert.ok((await p.locator('.report').innerText()).replace(/\s+/g, '').includes(q.explanation[lang].replace(/\s+/g, '')), q.id + ' explanation');
      assert.deepEqual(await fits(p), [], q.id);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
    return JSON.stringify(types);
  });

/* ---------- each kind of scene: wrong then right, and wrong twice ---------- */
for (const size of [[360, 640], [1280, 800]]) for (const lang of ['ko', 'en']) for (const [name, id] of KINDS)
  await check(`paths ${name} ${size.join('x')} ${lang}`, async () => {
    const p = await open({ size, lang }), q = unit.questions.find(x => x.id === id);
    for (const misses of [1, 2]) {
      await show(p, id);
      for (let n = 1; n <= misses; n++) {
        const z = await puzzle(p);
        await choose(p, z, n, n === 2 && q.scene?.kind === 'dot' ? 'dot' : 'click');
        assert.equal((await state(p)).attempt, n - 1, 'choosing sends nothing');
        await send(p);
        assert.equal((await puzzle(p)).phase, n === 2 ? 'collect' : 'pick');
        const said = await p.locator('.report').innerText();
        assert.equal(said.replace(/\s+/g, '').includes(q.explanation[lang].replace(/\s+/g, '')), n === 2, 'the explanation comes after the second miss');
        assert.deepEqual(await fits(p), [], `miss ${n}`);
        if (n === 1) { // nothing names or shows the answer after one miss
          assert.equal(await p.locator('.sa-tag.right, .ap-card.right, .ap-figure:visible, .mp.right, .aa, .sa-rim.right').count(), 0);
          if (q.scene) assert.doesNotMatch(said + await p.locator('#question .sr').innerText(), new RegExp(`(^|\\D)${(await puzzle(p)).answer.angle}°`));
          if (['dot', 'more'].includes(q.scene?.kind)) assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.tw')).opacity), '0', 'no tower to see');
          if (q.scene?.kind === 'dot') assert.equal(await p.locator('.sa-tag').count(), 0, 'her angle is not named');
        } else if (q.scene?.kind === 'dot') assert.equal(await p.locator('.sa-tag').count(), 3, 'all three angles are named');
      }
      const z = await puzzle(p);
      if (misses === 1 || (q.scene && !q.scene.readings)) await choose(p, z);
      await send(p);
      assert.equal((await puzzle(p)).phase, 'done');
      assert.deepEqual(await fits(p), [], 'done');
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

/* ---------- small screens, large text, less motion, keyboard, coming back ---------- */
for (const [size, css, lang] of [[[320, 568], '', 'ko'], [[320, 568], '', 'both'], [[360, 640], '', 'both'], [[844, 390], '', 'ko'], [[768, 1024], '', 'both'], [[320, 568], BIG, 'ko'], [[390, 844], BIG, 'en'], [[1280, 800], BIG, 'both']])
  for (const half of [0, 1]) await check(`layout ${size.join('x')} ${css ? '200% text ' : ''}${lang}, half ${half + 1}`, async () => {
    const p = await open({ size, css, lang });
    for (const [name, id] of KINDS.filter((k, i) => i % 2 === half)) {
      const q = unit.questions.find(x => x.id === id);
      await show(p, id);
      assert.deepEqual(await fits(p), [], name + ' before');
      if (q.angles && q.angles.goal !== 'order') {
        const cards = await p.evaluate(() => [...document.querySelectorAll('.ap-card')].map(e => { const r = e.getBoundingClientRect(), sides = e.querySelector('.aa-sides'); return { w: r.width, x: r.left, y: r.top + scrollY, line: 4.8 * sides?.getScreenCTM().a }; }));
        assert.ok(cards.every(c => c.w >= 139.5 && Math.abs(c.w - cards[0].w) < .6), `${name}: cards ${cards.map(c => c.w | 0)}`);
        assert.ok(cards[0].y === cards[1].y && cards[2].y === cards[3].y && cards[2].y > cards[0].y && cards[0].x === cards[2].x, 'two columns');
      }
      if (q.scene?.kind === 'dot') {
        const look = await p.evaluate(() => ({ R: (() => { const c = [...document.querySelectorAll('.sa-rim')].map(e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); return c.length; })(), cards: [...document.querySelectorAll('.sa-card')].map(e => { const r = e.getBoundingClientRect(); return [r.width, r.height]; }), hidden: !!document.querySelector('.sa-dots').closest('[aria-hidden=true]'), tabs: document.querySelectorAll('.sa-dots [tabindex], .sa-dots button').length }));
        assert.equal(look.R, 4);
        assert.ok(look.cards.every(([w, h]) => w >= 59.5 && h >= 44), `${name}: ${look.cards}`);
        assert.ok(look.hidden && !look.tabs, 'the dots are only a shortcut for the pointer');
      }
      await choose(p, await puzzle(p), 1);
      await send(p);
      assert.deepEqual(await fits(p), [], name + ' after a miss');
      await choose(p, await puzzle(p));
      await send(p);
      assert.deepEqual(await fits(p), [], name + ' done');
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

await check('small phone: all four Munchers, dots and drawings can be seen above the lever', async () => {
  for (const lang of ['ko', 'en']) for (const id of [L1 + '-001', L3 + '-025', L3 + '-001']) {
    const p = await open({ lang });
    await show(p, id);
    await p.waitForTimeout(300);
    const [low, top] = await p.evaluate(() => [Math.max(...[...document.querySelectorAll('.ap-card, .sa-card')].map(e => e.getBoundingClientRect().bottom)), document.querySelector('button.lever').getBoundingClientRect().top]);
    assert.ok(low <= top + 1, `${id} ${lang}: ${low} > ${top}`);
    await p.context().close();
  }
});

await check('QA-24 picture above the moons: the "Four moons" button is there without scrolling, also when the picture comes late', async () => {
  for (const lang of ['ko', 'both']) for (const id of ['025', '028', '032', '081', '091', '096']) {
    const p = await open({ lang });
    await show(p, '4-1-U2-L1-' + id);
    await p.waitForFunction(() => [...document.querySelectorAll('.lq img')].every(i => i.complete && i.naturalWidth));
    await p.waitForTimeout(60);
    const v = await p.evaluate(() => { const f = document.querySelector('.foot').getBoundingClientRect().top; return { needed: [...document.querySelectorAll('.mp-label')].every(m => m.getBoundingClientRect().bottom > f), shown: !document.querySelector('.moons-below').hidden, y: scrollY }; });
    assert.equal(v.y, 0); assert.equal(v.shown, v.needed, `${lang} ${id}`);
    if (id < '033') assert.ok(v.needed, id);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});
await check('A11Y-D04, D05: before the lever nothing moves, in both motion settings; a miss leaves the angle as it was', async () => {
  for (const reduced of [false, true]) for (const id of [L1 + '-001', L1 + '-054', L3 + '-025', L3 + '-001', L3 + '-066']) {
    const p = await open({ reduced, speed: 1 });
    await show(p, id);
    await p.waitForTimeout(900);
    const look = () => p.evaluate(() => [...document.querySelectorAll('.ap-pic, .sa-face, .sa-numbers, .sa-dots, .sa-sling')].map(e => e.innerHTML + e.getAttribute('style')).join()), a = await look();
    await p.waitForTimeout(700);
    assert.equal(await look(), a, id);
    assert.equal(await p.evaluate(() => document.querySelector('.ap-stage, .sa-stage, .stage')?.getAnimations({ subtree: true }).filter(x => x.playState === 'running' && x.effect.target.closest('.ap-card, .sa-rim, .sa-sling')).length || 0), 0);
    if (id.includes('L1')) {
      await p.evaluate(() => { __rr.speed = 30; });
      await choose(p, await puzzle(p), 1);
      await send(p);
      const turns = await p.evaluate(() => [...document.querySelectorAll('.ap-pic .aa-sides')].map(e => e.getAttribute('d'))), was = a.match(/class="aa-sides"[^>]* d="[^"]*"| d="[^"]*"[^>]*class="aa-sides"/g).map(s => s.match(/ d="([^"]*)"/)[1]);
      assert.deepEqual(turns, was, 'the sides are where they were');
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

await check('A11Y-D05: less motion shows every ending without a running animation', async () => {
  const p = await open({ reduced: true, speed: 1 });
  for (const [name, id] of KINDS) {
    await show(p, id);
    await choose(p, await puzzle(p));
    const t = Date.now();
    await send(p);
    assert.ok(Date.now() - t < 2500, name);
    assert.equal(await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && !(a instanceof CSSTransition)).length), 0, name);
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

await check('A11Y-D02, D09: keys only. Arrows and numbers select, tried ones are skipped, only L or the lever sends', async () => {
  for (const [id, group] of [[L1 + '-001', '.ap-card'], [L3 + '-025', '.ap-card'], [L3 + '-001', '.sa-card']]) {
    const p = await open(), at = i => p.locator(group).nth(i), on = () => p.evaluate(g => [...document.querySelectorAll(g)].findIndex(e => e.getAttribute('aria-checked') === 'true'), group);
    await show(p, id);
    await at(0).focus();
    assert.equal(await p.locator(group + '[tabindex="0"]').count(), 1, 'one stop for Tab');
    await p.keyboard.press('ArrowRight');
    const first = await on();
    assert.ok(first >= 0);
    await p.keyboard.press('ArrowRight');
    assert.notEqual(await on(), first);
    assert.equal((await state(p)).attempt, 0, 'an arrow never sends');
    const z = await puzzle(p), bad = await choose(p, z, 1, 'key');
    await send(p, 'key');
    assert.equal(await at(bad).getAttribute('aria-disabled'), 'true');
    assert.match(await at(bad).getAttribute('aria-label'), /해 봤어요/);
    const seen = new Set();
    await p.locator(group + '[tabindex="0"]').focus();
    for (let k = 0; k < 5; k++) { await p.keyboard.press('ArrowDown'); seen.add(await on()); }
    assert.ok(!seen.has(bad) && seen.size === 3, [...seen].join());
    await choose(p, await puzzle(p), 0, 'key');
    await send(p, 'key');
    assert.equal((await puzzle(p)).phase, 'done');
    await p.context().close();
  }
});

await check('touch: a tap on a dot of the rim or on a Muncher only selects', async () => {
  const p = await open({ touch: true });
  await show(p, L3 + '-001');
  await p.locator('.sa-rim').nth(2).tap();
  assert.equal(await p.locator('.sa-card').nth(2).getAttribute('aria-checked'), 'true');
  assert.equal((await state(p)).attempt, 0);
  await show(p, L1 + '-001');
  await p.locator('.ap-card').nth(3).tap();
  await p.locator('.ap-card').nth(1).tap();
  assert.equal(await p.locator('.ap-card[aria-checked=true]').count(), 1);
  assert.equal((await state(p)).attempt, 0);
  await p.context().close();
});

await check('A11Y-D06: more than 180 in all is a normal miss with its own words, and the arm stops at 180', async () => {
  for (const lang of ['ko', 'en']) {
    const p = await open({ lang }), q = unit.questions.find(x => x.id === L3 + '-066');
    await show(p, q.id);
    assert.equal(await p.locator('.sa-spin').getAttribute('aria-label'), lang === 'ko' ? '더 벌릴 각도' : 'Degrees more');
    await p.locator('.sa-spin').focus();
    await p.keyboard.type('160');
    await send(p);
    assert.equal((await puzzle(p)).phase, 'pick');
    assert.match(await p.locator('.report').innerText(), /180°/);
    assert.deepEqual(await fits(p), []);
    await p.context().close();
  }
});

await check('coming back: a reload keeps the open question and what was tried, for a Muncher, a dot and a number', async () => {
  for (const id of [L1 + '-001', L3 + '-001', L3 + '-066', L1 + '-084']) {
    const p = await open();
    await show(p, id);
    const z = await puzzle(p);
    await choose(p, z, 1);
    await send(p);
    const kept = await saved(p);
    await p.reload();
    await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
    await p.evaluate(id => { __rr.speed = 30; RR.openLesson(RR.game.planet('p6'), id.slice(0, 9)); }, id);
    await p.waitForFunction(() => __rr.screen === 'play' || __rr.screen === 'moment');
    if (await p.evaluate(() => __rr.screen) === 'moment') { await p.locator('.moment .next').click(); await p.waitForFunction(() => __rr.screen === 'play' && __rr.puzzle); }
    assert.equal((await puzzle(p)).id, id);
    assert.deepEqual((await saved(p)).lessons, kept.lessons);
    const q = z.question;
    if (!(q.scene && !q.scene.readings)) assert.equal(await p.locator('.ap-card[aria-disabled=true], .sa-card[aria-disabled=true], .mp[aria-disabled=true]').count(), 1, id);
    await choose(p, await puzzle(p));
    await send(p);
    assert.equal((await puzzle(p)).phase, 'done', id);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

await check('old saved data opens, and its Lesson 2 results stay', async () => {
  const old = { v: 1, settings: { lang: 'ko', sound: false }, rescued: 31, hugsby: 3, lessons: { '4-1-U1-L1': { flights: 2, best: 9, q: {} }, '4-1-U2-L2': { flights: 1, best: 7, q: { '4-1-U2-L2-001': [1, 1] } } } };
  const p = await open({ data: old }), before = await saved(p);
  await show(p, L1 + '-001');
  await choose(p, await puzzle(p));
  await send(p);
  const now = await saved(p);
  assert.equal(now.hugsby, 3);
  assert.equal(now.lessons['4-1-U2-L2'].best, 7);
  assert.deepEqual(now.lessons['4-1-U2-L2'], (await p.evaluate(d => RR.cleanLessons(d), before.lessons))['4-1-U2-L2']);
  assert.ok(now.lessons[L1].now);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

for (const [lesson, size, lang] of [[L1, [360, 640], 'ko'], [L1, [1280, 800], 'en'], [L3, [360, 640], 'en'], [L3, [1280, 800], 'ko']]) await check(`a whole flight from the map to the end: ${lesson} ${size.join('x')} ${lang}`, async () => {
  const p = await open({ size, lang });
  await p.locator('.second button').click();
  await p.waitForFunction(() => __rr.screen === 'unit');
  assert.equal(await p.locator('.stop').count(), 8);
  await p.locator('.stop').nth(lesson === L1 ? 0 : 2).click();
  let moments = 0;
  for (let i = 0; i < 10; i++) {
    await p.waitForFunction(i => __rr.screen === 'moment' || (__rr.screen === 'play' && __rr.state.index === i && __rr.puzzle?.phase === 'pick'), i);
    if (await p.evaluate(() => __rr.screen) === 'moment') {
      moments++;
      if (SHOTS) { await p.waitForTimeout(700); await p.screenshot({ path: join(SHOTS, `${size[0]}-${lesson}-moment.png`) }); }
      assert.match(await p.locator('.moment').innerText(), lesson === L1 ? /허그비가 배고|Hugsby is hungry/ : /선장|Captain|captain/);
      await p.locator('.moment .next').click();
      await p.waitForFunction(i => __rr.screen === 'play' && __rr.state.index === i && __rr.puzzle?.phase === 'pick', i);
    }
    const z = await puzzle(p);
    assert.equal(z.question.lesson, lesson);
    await choose(p, z);
    await send(p);
    assert.equal((await puzzle(p)).phase, 'done');
    await p.waitForTimeout(400); // Next waits a moment, so that a quick second tap does not skip the answer
    await p.locator('.foot .next').click();
  }
  await p.waitForFunction(() => __rr.screen === 'moment' || __rr.screen === 'summary');
  if (await p.evaluate(() => __rr.screen) === 'moment') {
    if (SHOTS) { await p.waitForTimeout(900); await p.screenshot({ path: join(SHOTS, `${size[0]}-${lesson}-finale.png`) }); }
    await p.locator('.moment .next').click();
  }
  await p.waitForFunction(() => __rr.screen === 'summary');
  assert.equal(moments, 1);
  if (SHOTS) await p.screenshot({ path: join(SHOTS, `${size[0]}-${lesson}-summary.png`) });
  const kept = await saved(p);
  assert.equal(kept.lessons[lesson].flights, 1);
  assert.equal(kept.hugsby, lesson === L1 ? 4 : 32, 'Hugsby or the captain comes to the base');
  assert.deepEqual(p.errors, []);
  await p.context().close();
  return `hugsby ${kept.hugsby}`;
});

/* ---------- pictures ---------- */
if (SHOTS) for (const size of [[360, 640], [1280, 800]]) for (const [name, id] of KINDS) await check(`shots ${name} ${size.join('x')}`, async () => {
  mkdirSync(SHOTS, { recursive: true });
  const lang = KINDS.findIndex(k => k[0] === name) % 3 === 2 ? 'en' : 'ko', p = await open({ size, lang, speed: 8 }), shot = (what, whole) => p.screenshot({ path: join(SHOTS, `${size[0]}-${name}-${what}.png`), fullPage: !!whole });
  await show(p, id);
  await p.waitForTimeout(350);
  await shot('1-before');
  await choose(p, await puzzle(p), 1);
  await send(p);
  await p.waitForTimeout(500);
  await shot('2-miss');
  await choose(p, await puzzle(p), 2);
  await send(p);
  await p.waitForTimeout(500);
  await shot('3-twice', true);
  await show(p, id);
  await choose(p, await puzzle(p));
  await send(p);
  await p.waitForTimeout(4600);
  await shot('4-done', true);
  await p.context().close();
});

console.log(`\n${passed}/${ran} passed`);
await browser.close();
server.close();
process.exitCode = passed === ran ? 0 : 1;
