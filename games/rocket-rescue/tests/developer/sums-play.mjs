// node tests/developer/sums-play.mjs
// Plays Unit 2 Lesson 6 (sums and differences of angles) with real clicks and keys, and QA-33 in Lessons 2, 3 and 5.
// ONLY=regex runs some checks; PART=1/8 runs every eighth check. SHOTS=folder takes pictures.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve, playwright, root } from './lib.mjs';

const { chromium } = playwright(), server = await serve(), browser = await chromium.launch();
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number), SHOTS = process.env.SHOTS;
const L6 = '4-1-U2-L6', unit = JSON.parse(readFileSync(join(root, 'lessons/4-1-U2.json'), 'utf8'));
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
const KINDS = [['join', '001'], ['inside', '016'], ['line', '029'], ['line-wide', '038'], ['square', '041'], ['three', '051'], ['ends-sum', '063'], ['ends-difference', '061'], ...['book', 'lid', 'scissors', 'ladder'].map(t => [t, null, t]), ['make', '081'], ['opened', '075'], ['cannot', '082'], ['overlap', '091']]
  .map(([name, n, thing]) => [name, thing ? lessonOf(L6).find(q => q.scene?.thing === thing).id : `${L6}-${n}`]);
const byId = id => unit.questions.find(x => x.id === id), bare = text => text.replace(/\s+/g, '');
const fits = p => p.evaluate(async () => {
  await Promise.race([Promise.allSettled(document.getAnimations().filter(a => a.effect.getComputedTiming().iterations < 99).map(a => a.finished)), new Promise(r => setTimeout(r, 3500))]);
  const out = [], W = innerWidth, seen = e => { const r = e.getBoundingClientRect(); return r.width && r.height ? r : null; };
  if (document.documentElement.scrollWidth > W) out.push('sideways ' + document.documentElement.scrollWidth);
  document.querySelectorAll('.play button:not([hidden]), .ap-figure, .aa svg, .lq img, .aa-board, .ap-caption, .lr figcaption, .dp-scene, .dp-caption, .dp-state, .lq-clock, .sa-tag, .sa-wn, .sa-mark, .sa-card b').forEach(e => { const r = seen(e); if (r && (r.left < -1 || r.right > W + 1)) out.push(`cut off: ${e.getAttribute('class')} ${r.left | 0} to ${r.right | 0}`); });
  document.querySelectorAll('.play button').forEach(e => { const r = seen(e); if (r && (r.width < 43.5 || r.height < 43.5)) out.push(`small: ${e.className} ${r.width | 0}x${r.height | 0}`); });
  const line = document.querySelector('.rep-line > b');
  if (line && line.getBoundingClientRect().width < 100) out.push('squeezed: ' + line.textContent);
  document.querySelectorAll('.lr, .lr p, .lever span, .ap-state, .ap-caption, .dp-name, .dp-caption, .af-head, .af-who, .sa-card b, .lq .ln').forEach(e => { if (e.clientWidth > 2 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push('spills: ' + e.className + ' ' + e.textContent.slice(0, 30)); });
  return out;
});

// In the pictures and the field: no text on another text, none outside its picture
const labels = p => p.evaluate(() => {
  const out = [], box = e => e.getBoundingClientRect(), seen = e => { const b = box(e), c = getComputedStyle(e); return b.width && c.visibility !== 'hidden' && e.checkVisibility({ opacityProperty: true }); };
  document.querySelectorAll('.aa svg, svg.aa').forEach(svg => {
    const all = [...svg.querySelectorAll('text')].filter(seen), s = box(svg);
    all.forEach((a, i) => { const A = box(a); if (A.left < s.left - 1 || A.right > s.right + 1 || A.top < s.top - 1 || A.bottom > s.bottom + 1) out.push('outside the picture: ' + a.textContent); all.slice(i + 1).forEach(b => { const B = box(b); if (A.left + 2 < B.right && B.left + 2 < A.right && A.top + 4 < B.bottom && B.top + 4 < A.bottom) out.push(`on each other: ${a.textContent} / ${b.textContent}`); }); });
  });
  return out;
});

/* ---------- all 100 questions ---------- */
for (const [size, lang] of [[[360, 640], 'ko'], [[1280, 800], 'en'], [[360, 640], 'en'], [[1280, 800], 'ko']])
  for (let block = 0; block < 5; block++) await check(`all 100 at ${size.join('x')} ${lang}, questions ${block * 20 + 1} to ${block * 20 + 20}`, async () => {
    const p = await open({ size, lang, reduced: block % 2 === 1 }), types = {};
    for (const q of lessonOf(L6).slice(block * 20, block * 20 + 20)) {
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
      assert.deepEqual([...await fits(p), ...await labels(p)], [], q.id);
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
  const { hidden, kind, parts } = q.scene, n = parseInt(q.choices.ko[q.answer], 10);
  if (q.scene.bare) assert.equal(await p.locator('.sa-n:visible').count(), 0, 'no numbers on the rim');
  if (hidden) assert.deepEqual(await p.evaluate(() => { const c = getComputedStyle(document.querySelector('.tw')); return [c.visibility, c.opacity]; }), ['hidden', '0'], q.id + ' no tower to see');
  if (kind === 'fill') assert.deepEqual((await p.evaluate(() => [...__wrote])).sort(), [...parts.map(v => v + '°'), '㉠'].sort(), 'only the known sizes are written');
  const own = await p.evaluate(() => (__rr.state.tried || []).join()), said = await p.locator('.report').innerText() + ' ' + await p.locator('#question > .sr').innerText();
  if (q.scene.bare && !parts.includes(n)) assert.doesNotMatch(said, new RegExp(`(^|\\D)${n}°`), `${q.id}: ${said} ${own}`);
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
        assert.deepEqual([...await fits(p), ...await labels(p)], [], `miss ${n}`);
        if (n === 1) await quiet(p, q, lang);
        else if (q.scene) { assert.equal(await p.locator('.sa-tag.right').count(), 1); assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.tw')).opacity), '1', 'the clouds open'); }
      }
      if (misses === 1 || q.scene) await choose(p, await puzzle(p));
      await send(p);
      assert.equal((await puzzle(p)).phase, 'done');
      assert.deepEqual([...await fits(p), ...await labels(p)], [], 'done');
      assert.equal(await p.locator('.aa').count(), await p.evaluate(() => (RR.angleArt.after(__rr.puzzle.question) ? 1 : 0)), 'the picture after the answer');
      if (/ends|book|lid|opened|scissors|ladder|make|cannot|overlap/.test(name)) assert.equal(await p.locator('.aa').count(), 1);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

/* ---------- small screens, large text, less motion, keyboard, coming back ---------- */
for (const [size, css, lang] of [[[320, 568], '', 'ko'], [[320, 568], '', 'en'], [[320, 568], '', 'both'], [[844, 390], '', 'ko'], [[844, 390], '', 'en'], [[844, 390], '', 'both'], [[360, 640], '', 'both'], [[768, 1024], '', 'both'], [[320, 568], BIG, 'ko'], [[390, 844], BIG, 'ko'], [[390, 844], BIG, 'en'], [[390, 844], BIG, 'both'], [[1280, 800], BIG, 'both']])
  for (const half of [0, 1]) await check(`layout ${size.join('x')} ${css ? '200% text ' : ''}${lang}, part ${half + 1}`, async () => {
    const p = await open({ size, css, lang }), look = async what => assert.deepEqual([...await fits(p), ...await labels(p)], [], what);
    for (const [name, id] of KINDS.filter((k, i) => i % 2 === half)) {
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

await check('QA-33 the clouds stay shut after one miss and open after the second, in Lessons 2, 3, 5 and 6', async () => {
  const hidden = unit.questions.filter(q => q.scene?.hidden && q.scene.kind !== 'dot'), some = ['L2', 'L3', 'L5', 'L6'].flatMap(l => { const all = hidden.filter(q => q.lesson.endsWith(l)); return all.filter((q, i) => i % Math.ceil(all.length / 8) === 0); });
  const p = await open({ reduced: true }), look = () => p.evaluate(() => { const c = getComputedStyle(document.querySelector('.tw')); return c.visibility + c.opacity; }), by = {};
  for (const q of some) {
    await show(p, q.id);
    assert.equal(await look(), 'hidden0', q.id);
    await choose(p, await puzzle(p), 1);
    await send(p);
    assert.equal(await look(), 'hidden0', q.id + ' after one miss');
    await choose(p, await puzzle(p), 2);
    await send(p);
    assert.equal(await look(), 'visible1', q.id + ' after two');
    by[q.lesson.slice(-2)] = (by[q.lesson.slice(-2)] || 0) + 1;
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
  return JSON.stringify(by);
});

await check('before the lever the picture of the scene is the same, dot for dot, for four different answers', async () => {
  const p = await open({ reduced: true }), looks = [];
  for (const n of ['001', '014', '016', '027']) { await show(p, `${L6}-${n}`); await p.waitForTimeout(250); looks.push((await p.locator('.sa-world').screenshot()).toString('base64')); }
  assert.equal(new Set(looks).size, 1);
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
    for (const id of [`${L6}-001`, `${L6}-062`]) {
      await show(p, id);
      await p.waitForTimeout(300);
      const v = await p.evaluate(() => { const pad = document.querySelector('.sa-pad'), box = e => e.getBoundingClientRect(), open = !!pad && pad.offsetParent !== null; return { open, pad: open && box(pad).bottom, lever: box(document.querySelector('button.lever')).top, field: box(document.querySelector('.sa-world')).height, page: document.documentElement.scrollHeight - innerHeight }; });
      if (id.endsWith('062')) assert.ok(!v.open, 'steps of 5 keep the buttons first');
      if (v.open) { assert.ok(v.pad <= v.lever + 1, JSON.stringify(v)); assert.ok(v.field > 200); }
      if (id.endsWith('001')) out.push(`${size.join('x')}${css ? ' big' : ''} ${v.open ? 'open' : 'shut'}`);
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
    const hear = async () => { await p.evaluate(() => { __spoke.length = 0; }); await p.locator('.read-btn').click(); const said = await p.evaluate(() => __spoke.join(' ')); assert.ok(said.length > 8); assert.doesNotMatch(said, /[①-④㉠-㉭{}<>=+\u2212]|undefined|null/, said); return said; };
    for (const [name, id] of KINDS) {
      const q = byId(id), z = async () => puzzle(p), n = parseInt(q.choices.ko[q.answer], 10), answer = new RegExp(`(^|\\D)${n}(°|\\D|$)`);
      await show(p, id);
      const before = await hear();
      if (q.scene) assert.doesNotMatch(before, answer, `${name}: ${before}`);
      await choose(p, await z(), 1);
      await send(p);
      const miss = await hear();
      if (q.scene) assert.doesNotMatch(miss, answer, `${name}: ${miss}`);
      await choose(p, await z());
      await send(p);
      assert.match(await hear(), answer, name);
    }
    await context.close();
  }
});

await check('coming back: a reload keeps the open question and what was tried', async () => {
  for (const id of ['001', '029', '051', '071', '082', '091'].map(n => `${L6}-${n}`)) for (const misses of [1, 2]) {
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
    assert.deepEqual([...await fits(p), ...await labels(p)], [], id);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

for (const [size, lang] of [[[360, 640], 'ko'], [[1280, 800], 'en']]) await check(`a whole flight from the map to the end ${size.join('x')} ${lang}`, async () => {
  const p = await open({ size, lang });
  await p.locator('.second button').click();
  await p.waitForFunction(() => __rr.screen === 'unit');
  assert.equal(await p.locator('.stop').count(), 8);
  await p.locator('.stop').nth(5).click();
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
    assert.equal(z.question.lesson, L6);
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
  assert.equal((await saved(p)).lessons[L6].flights, 1);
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

console.log(`\n${passed}/${ran} passed`);
await browser.close();
server.close();
process.exitCode = passed === ran ? 0 : 1;
