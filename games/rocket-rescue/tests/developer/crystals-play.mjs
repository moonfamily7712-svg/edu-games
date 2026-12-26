// node tests/developer/crystals-play.mjs
// Plays Unit 2 Lessons 7 (triangles) and 8 (quadrilaterals) with real clicks and keys. Every pile of star shards is measured on the screen.
// ONLY=regex runs some checks; PART=1/8 runs every eighth check. SHOTS=folder takes pictures.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve, playwright, root } from './lib.mjs';

const { chromium } = playwright(), server = await serve(), browser = await chromium.launch();
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number), SHOTS = process.env.SHOTS;
const L7 = '4-1-U2-L7', L8 = '4-1-U2-L8', unit = JSON.parse(readFileSync(join(root, 'lessons/4-1-U2.json'), 'utf8'));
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
  await context.addInitScript(() => { // what is written into the scene's canvas now
    const C = CanvasRenderingContext2D.prototype, { clearRect, fillText } = C;
    window.__wrote = [];
    C.clearRect = function (...a) { if (this.canvas.classList.contains('sa-mine')) __wrote.length = 0; return clearRect.apply(this, a); };
    C.fillText = function (...a) { if (this.canvas.classList.contains('sa-mine')) __wrote.push(a[0]); return fillText.apply(this, a); };
  });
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
// Chooses the answer, or a wrong one: 1 is the first number of the question, 2 is near it
async function choose(p, z, wrong = 0) {
  const q = z.question;
  if (q.scene?.readings) { await p.locator('.sa-card').nth(wrong ? [0, 1, 2, 3].filter(i => i !== z.answer.card)[wrong - 1] : z.answer.card).click(); return; }
  if (q.scene) {
    const n = z.answer.angle, bad = [...new Set([(q.scene.parts || [])[0], n + 10, n - 10, n + 25])].filter(v => v > 0 && v <= 180 && v !== n), v = wrong ? bad[wrong - 1] : n;
    await p.locator('.sa-spin').blur();
    await p.locator('.sa-spin').focus();
    await p.keyboard.type(String(v));
    return v;
  }
  await p.locator('.mp').nth(wrong ? [0, 1, 2, 3].filter(i => i !== z.answer.moon)[wrong - 1] : z.answer.moon).click();
}
async function send(p, how = 'click') {
  const { attempt } = await state(p);
  if (how === 'key') await p.keyboard.press('l'); else await p.locator('button.lever').click();
  await landed(p, attempt + 1);
}
const KINDS = [['left', 'L7-001'], ['two-known', 'L7-021'], ['line', 'L7-029'], ['small', 'L7-030'], ['double', 'L7-033'], ['rest', 'L7-034'], ['cut', 'L7-037'], ['square', 'L7-041'], ['cannot', 'L7-051'], ['can', 'L7-052'], ['mistake', 'L7-061'], ['pair', 'L7-071'], ['outside', 'L7-081'], ['times', 'L7-091'], ['same', 'L7-092'],
  ['four-left', 'L8-001'], ['three-known', 'L8-019'], ['halves', 'L8-030'], ['turn', 'L8-031'], ['four-rest', 'L8-039'], ['two-squares', 'L8-041'], ['four-cannot', 'L8-051'], ['four-can', 'L8-052'], ['four-pair', 'L8-061'], ['both', 'L8-071'], ['four-outside', 'L8-081'], ['more', 'L8-092'], ['four-times', 'L8-097']]
  .map(([name, n]) => [name, `4-1-U2-${n}`]);
const byId = id => unit.questions.find(x => x.id === id), bare = text => text.replace(/\s+/g, '');
const fits = p => p.evaluate(async () => {
document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().iterations < 99) a.finish(); });
  await new Promise(r => setTimeout(r, 30));
  const out = [], W = innerWidth, seen = e => { const r = e.getBoundingClientRect(); return r.width && r.height ? r : null; };
  if (document.documentElement.scrollWidth > W) out.push('sideways ' + document.documentElement.scrollWidth);
  document.querySelectorAll('.play button:not([hidden]), .ap-figure, .aa svg, .lq img, .aa-board, .ap-caption, .lr figcaption, .dp-scene, .dp-caption, .dp-state, .lq-clock, .sa-tag, .sa-wn, .sa-mark, .sa-card b, .cr-pic svg').forEach(e => { const r = seen(e); if (r && (r.left < -1 || r.right > W + 1)) out.push(`cut off: ${e.getAttribute('class')} ${r.left | 0} to ${r.right | 0}`); });
  document.querySelectorAll('.play button').forEach(e => { const r = seen(e); if (r && (r.width < 43.5 || r.height < 43.5)) out.push(`small: ${e.className} ${r.width | 0}x${r.height | 0}`); });
  const line = document.querySelector('.rep-line > b');
  if (line && line.getBoundingClientRect().width < 100) out.push('squeezed: ' + line.textContent);
  document.querySelectorAll('.lr, .lr p, .lever span, .ap-state, .ap-caption, .dp-name, .dp-caption, .af-head, .af-who, .sa-card b, .lq .ln').forEach(e => { if (e.clientWidth > 2 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push('spills: ' + e.className + ' ' + e.textContent.slice(0, 30)); });
  return out;
});

// In the pictures and the field: no text on another text, none outside its picture
const labels = p => p.evaluate(() => {
  const out = [], box = e => e.getBoundingClientRect(), seen = e => { const b = box(e), c = getComputedStyle(e); return b.width && c.visibility !== 'hidden' && e.checkVisibility({ opacityProperty: true }); };
  document.querySelectorAll('.aa svg, .cr-pic svg').forEach(svg => {
    const all = [...svg.querySelectorAll('text')].filter(seen), s = box(svg);
    all.forEach((a, i) => { const A = box(a); if (A.left < s.left - 1 || A.right > s.right + 1 || A.top < s.top - 1 || A.bottom > s.bottom + 1) out.push('outside the picture: ' + a.textContent); all.slice(i + 1).forEach(b => { const B = box(b); if (A.left + 2 < B.right && B.left + 2 < A.right && A.top + 4 < B.bottom && B.top + 4 < A.bottom) out.push(`on each other: ${a.textContent} / ${b.textContent}`); }); });
  });
  return out;
});

// The star shards as they lie on the screen: each has exactly its size, they share one point, and one ends where the next begins
const piles = p => p.evaluate(() => {
  const out = [], turn = v => ((v % 360) + 360) % 360;
  document.querySelectorAll('.cr-set').forEach(set => {
    const all = Number(set.dataset.whole), gap = Number(set.dataset.gap || 0), list = [...set.querySelectorAll('.cr-shard')].map(e => {
      const path = e.querySelector('path'), m = path.getScreenCTM(), d = path.getAttribute('d').match(/-?[\d.]+/g).map(Number), at = (x, y) => new DOMPoint(x, y).matrixTransform(m), o = at(0, 0), a = at(d[2], d[3]), b = at(d[7 + d.length - 9], d[8 + d.length - 9]), way = q => turn(Math.atan2(o.y - q.y, q.x - o.x) * 180 / Math.PI);
      return { size: Number(e.dataset.size), o, a: way(a), b: way(b), r: Math.hypot(a.x - o.x, a.y - o.y) };
    });
    const near = (x, y) => Math.min(turn(x - y), turn(y - x)) < .25;
    list.forEach((v, i) => {
      if (Math.abs(turn(v.b - v.a) - v.size) > .25) out.push(`size ${v.size} drawn ${turn(v.b - v.a)}`);
      if (Math.hypot(v.o.x - list[0].o.x, v.o.y - list[0].o.y) > .3) out.push('not on one point');
      if (Math.abs(v.r - list[0].r) > .3) out.push('not one radius');
      if (!near(v.b, i ? list[i - 1].a : 180)) out.push(`gap or overlap at ${v.size}`);
    });
    const sum = list.reduce((n, v) => n + v.size, 0);
    if (sum !== all - gap) out.push(`${sum} instead of ${all}`);
    if (!gap && !near(list[list.length - 1].a, 180 - all)) out.push('does not end on the line');
  });
  return out;
});
const looks = async p => [...await fits(p), ...await labels(p), ...await piles(p)];

/* ---------- all 200 questions ---------- */
for (const [size, lang] of [[[360, 640], 'ko'], [[1280, 800], 'en']])
  for (const lesson of [L7, L8]) for (let block = 0; block < 5; block++) await check(`all 200 at ${size.join('x')} ${lang}, ${lesson.slice(-2)} ${block * 20 + 1} to ${block * 20 + 20}`, async () => {
    const p = await open({ size, lang, reduced: block % 2 === 1 }), types = {};
    for (const q of lessonOf(lesson).slice(block * 20, block * 20 + 20)) {
      await show(p, q.id);
      const z = await puzzle(p), kind = q.scene ? q.scene.kind : q.reveal.type;
      types[kind] = (types[kind] || 0) + 1;
      assert.equal(z.phase, 'pick', q.id);
      assert.ok(bare(await p.locator('.lq-text').innerText()).includes(bare(q.question[lang]).slice(0, 40)), q.id);
      if (q.scene) assert.equal(`${z.answer.angle}°`, q.choices.ko[q.answer], q.id);
      await quiet(p, q, lang);
      await choose(p, z);
      await send(p);
      assert.equal((await puzzle(p)).phase, 'done', q.id);
      assert.ok(bare(await p.locator('.report').innerText()).includes(bare(q.explanation[lang])), q.id + ' explanation');
      assert.deepEqual(await looks(p), [], q.id);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
    return JSON.stringify(types);
  });

/* ---------- each kind of scene: wrong then right, and wrong twice ---------- */
// What a child could see or hear before the answer is known: no answer, no marks, no picture of the solution, no scale to read it from
async function quiet(p, q, lang) {
  assert.equal(await p.locator('.sa-tag.right, .mp.right, .aa, .ap-figure:visible').count(), 0, q.id + ' nothing is marked');
  const seen = await p.evaluate(() => [...document.querySelectorAll('.play .sr, .play [aria-label], .report, #levertip, .sa-world text, .sa-world .sa-tag')].map(e => e.textContent + ' ' + (e.getAttribute('aria-label') || '')).join(' | '));
  assert.ok(!bare(seen).includes(bare(q.explanation[lang])), 'no explanation');
  if (!q.scene) return;
  const { hidden } = q.scene, n = parseInt(q.choices.ko[q.answer], 10);
  if (q.scene.bare) assert.equal(await p.locator('.sa-n:visible').count(), 0, 'no numbers on the rim');
  if (hidden) assert.deepEqual(await p.evaluate(() => { const c = getComputedStyle(document.querySelector('.tw')); return [c.visibility, c.opacity]; }), ['hidden', '0'], q.id + ' no tower to see');
  assert.deepEqual(await p.evaluate(() => [...__wrote]), [], 'nothing is written on the protractor');
  const own = await p.evaluate(() => (__rr.state.tried || []).join()), said = await p.locator('.report').innerText() + ' ' + await p.locator('#question > .sr').innerText() + ' ' + (await p.locator('.cr-pic').count() ? await p.locator('.cr-pic').getAttribute('aria-label') : '');
  if (q.crystal) assert.deepEqual((await p.locator('.cr-pic text').allTextContents()).sort(), q.crystal.marks.filter(Boolean).concat(q.crystal.out ? '㉠' : []).sort(), 'only what is written in the original');
  if (![...q.scene.parts, ...(q.scene.other || [])].includes(n)) assert.doesNotMatch(said, new RegExp(`(^|\\D)${n}°`), `${q.id}: ${said} ${own}`);
}
for (const size of [[360, 640], [1280, 800]]) for (const lang of ['ko', 'en']) for (const [name, id] of KINDS)
  await check(`paths ${name} ${size.join('x')} ${lang}`, async () => {
    const p = await open({ size, lang }), q = byId(id);
    for (const misses of [1, 2]) {
      await show(p, id);
      await quiet(p, q, lang);
      for (let n = 1; n <= misses; n++) {
        await choose(p, await puzzle(p), n);
        assert.equal((await state(p)).attempt, n - 1, 'choosing sends nothing');
        await quiet(p, q, lang);
        await send(p);
        assert.equal((await puzzle(p)).phase, n === 2 ? 'collect' : 'pick');
        assert.equal(bare(await p.locator('.report').innerText()).includes(bare(q.explanation[lang])), n === 2, 'the explanation comes after the second miss');
        assert.deepEqual(await looks(p), [], `miss ${n}`);
        if (n === 1) await quiet(p, q, lang);
        else if (q.scene) { assert.equal(await p.locator('.sa-tag.right').count(), 1); assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.tw')).opacity), '1', 'the clouds open'); }
      }
      if (misses === 1 || q.scene) await choose(p, await puzzle(p));
      await send(p);
      assert.equal((await puzzle(p)).phase, 'done');
      assert.deepEqual(await looks(p), [], 'done');
      assert.equal(await p.locator('.aa').count(), await p.evaluate(() => (RR.angleArt.after(__rr.puzzle.question) ? 1 : 0)), 'the picture after the answer');
      assert.equal(await p.locator('.aa .cr-set').count() > 0, true);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

/* ---------- small screens, large text, less motion, keyboard, coming back ---------- */
for (const [size, css, lang] of [[[320, 568], '', 'ko'], [[320, 568], '', 'en'], [[320, 568], '', 'both'], [[844, 390], '', 'ko'], [[844, 390], '', 'en'], [[844, 390], '', 'both'], [[360, 640], '', 'both'], [[768, 1024], '', 'both'], [[320, 568], BIG, 'ko'], [[390, 844], BIG, 'ko'], [[390, 844], BIG, 'en'], [[390, 844], BIG, 'both'], [[1280, 800], BIG, 'both']])
  for (const half of [0, 1, 2, 3]) await check(`layout ${size.join('x')} ${css ? '200% text ' : ''}${lang}, part ${half + 1}`, async () => {
    const p = await open({ size, css, lang }), look = async what => assert.deepEqual(await looks(p), [], what);
    for (const [name, id] of KINDS.filter((k, i) => i % 4 === half)) {
      await show(p, id);
      await look(name + ' before');
      for (const [n, what] of [[1, 'miss'], [2, 'two misses']]) { await choose(p, await puzzle(p), n); await send(p); await look(`${name} after ${what}`); }
      const z = await puzzle(p);
      if (z.question.scene) await choose(p, z);
      await send(p);
      await look(name + ' done');
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

await check('before the lever the picture of the scene is the same, dot for dot, for five different answers', async () => {
  const p = await open({ reduced: true });
  // compared among questions whose text is equally tall: a longer text leaves the sling less room, whatever the answer
  for (const group of [['L7-015', 'L7-021', 'L7-025', 'L8-019', 'L8-024'], ['L8-091', 'L8-092', 'L8-094', 'L8-095', 'L8-097']]) {
    const looks = [], answers = group.map(n => byId(`4-1-U2-${n}`).scene.to);
    assert.ok(new Set(answers).size > 2, String(answers));
    for (const n of group) { await show(p, `4-1-U2-${n}`); await p.waitForTimeout(250); looks.push((await p.locator('.sa-world').screenshot()).toString('base64')); }
    assert.equal(new Set(looks).size, 1, group[0]);
  }
  await p.context().close();
});

await check('less motion: every ending without a running animation, and quickly; nothing moves before the lever', async () => {
  const p = await open({ reduced: true, speed: 1 });
  for (const [name, id] of KINDS) {
    await show(p, id);
    await choose(p, await puzzle(p));
    const t = Date.now();
    await send(p);
    assert.ok(Date.now() - t < 2500, `${name} ${Date.now() - t}`);
    assert.equal(await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && !(a instanceof CSSTransition)).length), 0, name);
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

await check('keys only: a whole question of each kind, with a miss', async () => {
  const p = await open({ size: [390, 844] });
  for (const [name, id] of KINDS) {
    await show(p, id);
    const z = await puzzle(p), n = z.answer.angle, enter = async v => { await p.locator('.sa-spin').focus(); await p.keyboard.type(String(v)); };
    for (const wrong of [true, false]) {
      if (z.question.scene) await enter(wrong ? n - (z.question.scene.step) : n); else await p.keyboard.press(String((wrong ? (z.answer.moon + 1) % 4 : z.answer.moon) + 1));
      await send(p, 'key');
    }
    assert.equal((await puzzle(p)).phase, 'done', name);
  }
  await p.context().close();
});

await check('the number pad: open from the start for whole numbers where there is room, never over the sling or below the lever', async () => {
  const out = [];
  for (const size of [[320, 568], [360, 640], [390, 844], [844, 390], [1280, 800]]) for (const css of ['', BIG]) {
    const p = await open({ size, css });
    for (const id of [`${L7}-015`, `${L7}-041`, `${L8}-071`]) {
      await show(p, id);
      await p.waitForTimeout(300);
      const v = await p.evaluate(() => { const pad = document.querySelector('.sa-pad'), box = e => e.getBoundingClientRect(), open = !!pad && pad.offsetParent !== null; return { open, pad: open && box(pad).bottom, lever: box(document.querySelector('button.lever')).top, field: box(document.querySelector('.sa-world')).height, page: document.documentElement.scrollHeight - innerHeight }; });
      if (id.endsWith('071')) assert.ok(!v.open, 'steps of 5 keep the buttons first');
      if (v.open) { assert.ok(v.pad <= v.lever + 1, JSON.stringify(v)); assert.ok(v.field > 200); }
      if (!id.endsWith('071')) out.push(`${id.slice(-3)} ${size.join('x')}${css ? ' big' : ''} ${v.open ? 'open' : 'shut'}`);
      await p.locator('.sa-spin').focus();
      await p.keyboard.type('100');
      assert.match(await p.locator('.sa-spin').getAttribute('aria-valuenow'), /^100$/);
    }
    await p.context().close();
  }
  return out.join(', ');
});

await check('read aloud: every kind before, after a miss and at the end, both languages; no answer early, no signs', async () => {
  for (const lang of ['ko', 'en']) {
    const context = await browser.newContext({ viewport: { width: 360, height: 640 } });
    await context.addInitScript(lang => {
      localStorage.setItem('rocketRescue.v1', JSON.stringify({ v: 1, settings: { lang } }));
      window.__spoke = [];
      Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ localService: true, lang: lang === 'ko' ? 'ko-KR' : 'en-US', name: 'Test' }], speak: u => { __spoke.push(u.text); u.onend && u.onend(); }, cancel() {}, addEventListener() {} } });
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    }, lang);
    const p = await context.newPage();
    await p.goto(server.url);
    await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
    await p.evaluate(() => { __rr.speed = 40; });
    const hear = async () => { await p.evaluate(() => { __spoke.length = 0; }); await p.locator('.read-btn').click(); const said = await p.evaluate(() => __spoke.join(' ')); assert.ok(said.length > 8); assert.doesNotMatch(said, /[①-④㉠-㉭{}<>=+×÷\u2212]|undefined|null/, said); return said; };
    for (const [name, id] of KINDS) {
      const q = byId(id), z = async () => puzzle(p), n = parseInt(q.choices.ko[q.answer], 10), answer = new RegExp(`(^|\\D)${n}(°|\\D|$)`), secret = q.scene && !answer.test(q.question.ko + (q.crystal ? q.crystal.marks.join() : '')); // a known corner may have the size of the unknown one
      await show(p, id);
      const before = await hear();
      if (secret) assert.doesNotMatch(before, answer, `${name}: ${before}`);
      await choose(p, await z(), 1);
      await send(p);
      const miss = await hear();
      if (secret) assert.doesNotMatch(miss, answer, `${name}: ${miss}`);
      await choose(p, await z());
      await send(p);
      assert.match(await hear(), answer, name);
    }
    await context.close();
  }
});

await check('coming back: a reload keeps the open question and what was tried', async () => {
  for (const id of ['L7-001', 'L7-029', 'L7-051', 'L7-081', 'L8-061', 'L8-071'].map(n => `4-1-U2-${n}`)) for (const misses of [1, 2]) {
    const p = await open(), q = byId(id);
    await show(p, id);
    for (let n = 1; n <= misses; n++) { await choose(p, await puzzle(p), n); await send(p); }
    const kept = await saved(p);
    await p.reload();
    await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
    await p.evaluate(id => { __rr.speed = 30; RR.openLesson(RR.game.planet('p6'), id.slice(0, 9)); }, id);
    await p.waitForFunction(() => __rr.screen === 'play' || __rr.screen === 'moment');
    if (await p.evaluate(() => __rr.screen) === 'moment') { await p.locator('.moment .next').click(); await p.waitForFunction(() => __rr.screen === 'play' && __rr.puzzle); }
    assert.equal((await puzzle(p)).id, id);
    assert.deepEqual((await saved(p)).lessons, kept.lessons);
    if (misses === 1) await quiet(p, q, 'ko'); else if (q.scene) assert.equal(await p.locator('.sa-tag.right').count(), 1);
    if (misses === 1 || q.scene) await choose(p, await puzzle(p));
    await send(p);
    assert.equal((await puzzle(p)).phase, 'done', id);
    assert.deepEqual(await looks(p), [], id);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

for (const [size, lang, L] of [[[360, 640], 'ko', L7], [[1280, 800], 'en', L8]]) await check(`a whole flight from the map to the end ${size.join('x')} ${lang}`, async () => {
  const p = await open({ size, lang });
  await p.locator('.second button').click();
  await p.waitForFunction(() => __rr.screen === 'unit');
  assert.equal(await p.locator('.stop').count(), 8);
  assert.equal(await p.locator('.stop.soon').count(), 0, 'the unit is complete');
  await p.locator('.stop').nth(L === L7 ? 6 : 7).click();
  let moments = 0;
  for (let i = 0; i < 10; i++) {
    await p.waitForFunction(i => __rr.screen === 'moment' || (__rr.screen === 'play' && __rr.state.index === i && __rr.puzzle?.phase === 'pick'), i);
    if (await p.evaluate(() => __rr.screen) === 'moment') {
      moments++;
      if (SHOTS) { await p.waitForTimeout(700); await p.screenshot({ path: join(SHOTS, `${size[0]}-moment.png`) }); }
      assert.match(await p.locator('.moment').innerText(), /선장|[Cc]aptain/);
      await p.locator('.moment .next').click();
      await p.waitForFunction(i => __rr.screen === 'play' && __rr.state.index === i && __rr.puzzle?.phase === 'pick', i);
    }
    const z = await puzzle(p);
    assert.equal(z.question.lesson, L);
    await choose(p, z);
    await send(p);
    assert.equal((await puzzle(p)).phase, 'done');
    await p.waitForTimeout(400); // Next waits a moment, so that a quick second tap does not skip the answer
    await p.locator('.foot .next').click();
  }
  await p.waitForFunction(() => __rr.screen === 'moment' || __rr.screen === 'summary');
  if (await p.evaluate(() => __rr.screen) === 'moment') await p.locator('.moment .next').click();
  await p.waitForFunction(() => __rr.screen === 'summary');
  assert.equal(moments, 1);
  assert.equal((await saved(p)).lessons[L].flights, 1);
  assert.deepEqual(p.errors, []);
  await p.context().close();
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

for (const size of [[320, 568], [360, 640], [390, 844], [844, 390], [1280, 800]]) await check(`QA-40 signs and sizes inside a figure stand nearest to their own corner, and a line joins a sign outside to its corner, ${size.join('x')}`, async () => {
  const p = await open({ size });
  const bad = await p.evaluate(() => ['L7', 'L8'].flatMap(l => RR.questionsOf('4-1-U2', '4-1-U2-' + l)).filter(q => q.crystal && !q.crystal.out).flatMap(q => {
    const el = RR.crystalArt.picture(q);
    document.body.append(el);
    const svg = el.querySelector('svg'), shape = [...svg.querySelectorAll('path')].find(x => /^M[-\d. ]+(L[-\d. ]+){2,3}Z$/.test(x.getAttribute('d')));
    const signs = [...svg.querySelectorAll('text')].filter(e => /[㉠㉡°]/.test(e.textContent)), points = shape.getAttribute('d').match(/-?[\d.]+ -?[\d.]+/g).map(v => v.split(' ').map(Number));
    let out = 0;
    const wrong = signs.filter(e => {
      const x = +e.getAttribute('x'), y = +e.getAttribute('y') - parseFloat(e.getAttribute('font-size')) * .36, pt = svg.createSVGPoint();
      Object.assign(pt, { x, y });
      if (!shape.isPointInFill(pt)) { if (!/°/.test(e.textContent)) out++; return false; }
      const far = points.map(([a, b]) => Math.hypot(a - x, b - y)), nearest = q.crystal.marks[far.indexOf(Math.min(...far))];
      return nearest !== e.textContent;
    }).map(e => `${q.id} ${e.textContent} is nearer to another corner`);
    if (svg.querySelectorAll('circle').length !== out) wrong.push(`${q.id}: ${out} outside, ${svg.querySelectorAll('circle').length} lines`);
    el.remove();
    return wrong;
  }));
  assert.deepEqual(bad, []);
  await p.context().close();
});

console.log(`\n${passed}/${ran} passed`);
await browser.close();
server.close();
process.exitCode = passed === ran ? 0 : 1;
