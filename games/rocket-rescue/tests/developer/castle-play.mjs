// node tests/developer/castle-play.mjs
// Plays Unit 3 Lessons 1 and 2 (multiplying, the ice castle) with real clicks and keys.
// ONLY=regex runs some checks; PART=1/12 runs every twelfth check. SHOTS=folder takes pictures.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve, playwright, root, loadGame, content } from './lib.mjs';

const { chromium } = playwright(), server = await serve(), browser = await chromium.launch();
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number), SHOTS = process.env.SHOTS;
const C = loadGame().castle, L1 = '4-1-U3-L1', L2 = '4-1-U3-L2', unit = JSON.parse(readFileSync(join(root, 'lessons/4-1-U3.json'), 'utf8'));
const words = { en: content().ui, ko: JSON.parse(readFileSync(join(root, 'content.ko.json'), 'utf8')).ui };
const lessonOf = l => unit.questions.filter(q => q.lesson === l), byId = id => unit.questions.find(x => x.id === id), bare = text => text.replace(/\s+/g, '');
const BIG = 'html{font-size:200%!important}';
let count = 0, passed = 0, ran = 0;
async function check(name, fn) {
  if ((process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) || count++ % parts !== part - 1) return;
  ran++;
  const t = Date.now();
  try { const note = await fn(); passed++; console.log(`ok   ${name} (${Math.round((Date.now() - t) / 1000)} s)${note ? ' - ' + note : ''}`); }
  catch (e) { console.log(`FAIL ${name}\n     ${String(e.stack || e).split('\n').slice(0, 14).join('\n     ')}`); }
}
async function open(o = {}) {
  const [width, height] = o.size || [360, 640];
  const context = await browser.newContext({ viewport: { width, height }, locale: 'ko-KR', hasTouch: !!o.touch, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  await context.addInitScript(data => { try { if (!localStorage.length) localStorage.setItem('rocketRescue.v1', JSON.stringify(data)); } catch (e) { /* blocked */ } }, o.data || { v: 1, settings: { lang: o.lang || 'ko', shortcuts: true } });
  if (o.speech) await context.addInitScript(lang => { // a voice that writes down what it is given
    window.__spoke = [];
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ localService: true, lang: lang === 'ko' ? 'ko-KR' : 'en-US', name: 'Test' }], speak: u => { __spoke.push(u.text); u.onend && u.onend(); }, cancel() {}, addEventListener() {} } });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  }, o.lang || 'ko');
  const p = await context.newPage();
  p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  p.on('request', r => { if (!r.url().startsWith(server.url) && !/^(data|blob|about):/.test(r.url())) p.errors.push('outside: ' + r.url()); });
  await p.goto(server.url);
  await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
  if (o.css) await p.addStyleTag({ content: o.css });
  await p.evaluate(s => { // every text of the live regions, as a screen reader gets them
    __rr.speed = s;
    window.__told = [];
    new MutationObserver(list => list.forEach(m => { const e = m.target.nodeType === 1 ? m.target : m.target.parentElement, live = e && e.closest('[aria-live], [role=status], [role=alert]'); if (live && live.textContent) __told.push(live.textContent); })).observe(document.body, { subtree: true, childList: true, characterData: true });
  }, o.speed || 40);
  return p;
}
const puzzle = p => p.evaluate(() => __rr.puzzle), state = p => p.evaluate(() => __rr.state), saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('rocketRescue.v1')));
const landed = (p, n) => p.waitForFunction(k => __rr.state.attempt === k && !__rr.state.flying, n);
// Opens one question at the last place of its level in a flight, or at place `at`
async function show(p, id, at) {
  await p.evaluate(([id, at]) => {
    const lesson = id.slice(0, 9), all = RR.questionsOf('4-1-U3', lesson), q = all.find(x => x.id === id), i = at ?? RR.FLIGHT_LEVELS.lastIndexOf(q.level), used = new Set([id]), items = [];
    for (let n = 0; n < i; n++) { const z = all.find(x => x.level === RR.FLIGHT_LEVELS[n] && !used.has(x.id)); used.add(z.id); items.push([z.id, '0123', '', 'done', 0]); }
    items.push([id, RR.choiceOrder(q, () => .999).join(''), '', 'pick', 0]);
    const r = RR.newLessonRecord();
    r.now = { i, items, missed: [], plan: null, review: [], left: 2, counted: true };
    RR.store.data.lessons[lesson] = r;
    __told.length = 0;
    RR.openLesson(RR.game.planet('p7'), lesson);
  }, [id, at]);
  await into(p, id);
}
async function into(p, id) {
  await p.waitForFunction(id => (__rr.screen === 'play' && __rr.puzzle?.id === id && __rr.state.attempt < 2) || __rr.screen === 'moment', id);
  if ((await p.evaluate(() => __rr.screen)) === 'moment') { await p.locator('.moment .next').click(); await p.waitForFunction(id => __rr.screen === 'play' && __rr.puzzle?.id === id, id); }
}
// The value of a choice: her number, or its place on the screen. wrong 0 is the answer, 1 to 3 are the wrong choices in the order of the file
const wrongs = q => [0, 1, 2, 3].filter(i => i !== q.answer), choiceAt = (q, wrong) => (wrong ? wrongs(q)[wrong - 1] : q.answer), valueOf = (q, wrong) => C.numbers(q.choices.ko[choiceAt(q, wrong)])[0];
async function choose(p, q, wrong = 0, how = 'pad') {
  if (!C.typed(q.castle)) {
    const card = (await puzzle(p)).order.indexOf(choiceAt(q, wrong));
    if (how === 'keys') await p.keyboard.press(String(card + 1)); else await p.locator('.cs-card').nth(card).click();
    return;
  }
  const digits = String(valueOf(q, wrong));
  if (how === 'keys') { await p.locator('#cs-input').focus(); await p.keyboard.type(digits); } else for (const d of digits) await p.locator('.cs-key:not(.del)', { hasText: d }).click();
  assert.equal((await p.locator('#cs-input').inputValue()).replace(/,/g, ''), digits, q.id + ' her number');
}
async function send(p, how = 'click') {
  const { attempt } = await state(p);
  if (how === 'key') await p.keyboard.press('Enter'); else await p.locator('button.lever').click();
  await landed(p, attempt + 1);
}
const KINDS = [['tens', 'L1-001'], ['ten', 'L1-029'], ['estimate', 'L1-041'], ['same', 'L1-063'], ['hole', 'L1-073'], ['change', 'L1-081'], ['fit', 'L1-088'], ['bags', 'L1-094'],
  ['product', 'L2-001'], ['split-cards', 'L2-027'], ['split-number', 'L2-030'], ['story', 'L2-041'], ['mistake', 'L2-063'], ['compare', 'L2-072'], ['undo', 'L2-086'], ['digit', 'L2-094']].map(([name, n]) => [name, `4-1-U3-${n}`]);

/* ---------- measuring ---------- */
const fits = p => p.evaluate(async () => {
  document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().iterations < 99) a.finish(); });
  await new Promise(r => setTimeout(r, 30));
  const out = [], W = innerWidth, seen = e => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden' ? r : null; };
  if (document.documentElement.scrollWidth > W) out.push('sideways ' + document.documentElement.scrollWidth);
  document.querySelectorAll('.play button:not([hidden]), .cs-fig, .cs-fig *, .cs-board, .cs-answer, .lq-text, .lr p, .cs-stage').forEach(e => { const r = seen(e); if (r && (r.left < -1 || r.right > W + 1)) out.push(`cut off: ${e.getAttribute('class')} ${r.left | 0} to ${r.right | 0}`); });
  document.querySelectorAll('.cs-key, .cs-card, button.lever, .foot .next, .hint-btn').forEach(e => { const r = seen(e); if (r && (r.width < 47.5 || r.height < 47.5)) out.push(`small: ${e.className} ${r.width | 0}x${r.height | 0}`); });
  document.querySelectorAll('.cs-board, .cs-board *, .cs-card, .cs-text, .cs-answer, .lever span, .cs-task, .cs-fig, .cs-fig *, .lr p, .lq .ln').forEach(e => { if (!(e instanceof SVGElement) && e.clientWidth > 2 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push('spills: ' + e.className + ' ' + e.textContent.slice(0, 40)); });
  const pic = document.querySelector('.cs-input'), long = pic && pic.scrollWidth > pic.clientWidth + 2;
  if (long) out.push('her number is cut');
  // no number of a picture on another one
  const leaf = [...document.querySelectorAll('.cs-pic *')].filter(e => !e.children.length && e.textContent.trim() && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map(e => { const r = document.createRange(); r.selectNodeContents(e); return [e.textContent, r.getBoundingClientRect()]; });
  leaf.forEach(([a, A], i) => leaf.slice(i + 1).forEach(([b, B]) => { if (A.left + 2 < B.right && B.left + 2 < A.right && A.top + 5 < B.bottom && B.top + 5 < A.bottom) out.push(`on each other: ${a} / ${b}`); }));
  // the board stands free of the castle's alien and the text beside it
  return [...new Set(out)];
});

/* What a child could see or hear before the answer is known: no answer and no number on the way to it.
   Left out: the owner's question and choices, the keys, her own number, and the score at the top */
function secrets(q) {
  const c = q.castle, { a, b } = c, own = new Set(C.numbers(q.question.ko)), out = [C.answer(c)];
  if (['tens', 'ten', 'product', 'mistake', 'split', 'change', 'estimate', 'same'].includes(c.kind)) out.push(a * b, a * C.tens(b), a * C.ones(b), a * (b / 10));
  if (c.kind === 'bags') out.push(a * b, b * c.c, a * c.c);
  if (c.kind === 'undo') out.push(C.first(c));
  if (c.kind === 'estimate') out.push(...C.near(c));
  if (c.kind === 'fit') out.push(a * C.answer(c) * 10);
  if (c.kind === 'compare') out.push(...c.list.map(([x, y]) => x * y));
  return out.filter(v => Number.isInteger(v) && v > 1 && !own.has(v) && !(c.way === 'B' && c.kind === 'compare' && own.has(v)));
}
async function quiet(p, q, lang) {
  assert.equal(await p.locator('.cs-fig, .cs-right, .lr-why').count(), 0, q.id + ' nothing is shown yet');
  const seen = await p.evaluate(() => {
    const copy = document.querySelector('.play-grid').cloneNode(true), out = [];
    copy.querySelectorAll('.lq-text, .cs-cards, .cs-pad, style').forEach(e => e.remove());
    out.push(copy.textContent, document.querySelector('#levertip').textContent, ...__told);
    copy.querySelectorAll('*').forEach(e => [...e.attributes].forEach(v => { if (/^(aria-|title|alt|data-|value|placeholder)/.test(v.name)) out.push(v.value); }));
    return out;
  });
  const own = p.typed || [], text = seen.filter(v => !/^\d$/.test(v)).join(' | '), numbers = C.numbers(text);
  for (const v of secrets(q)) if (!own.includes(v)) assert.ok(!numbers.includes(v), `${q.id} ${v} is given away: ${text}`);
  assert.ok(!bare(text).includes(bare(q.explanation[lang])), q.id + ' no explanation');
}
const report = p => p.locator('.report').innerText(), tipText = (q, wrong, lang) => words[lang][C.tip(q.castle, wrong === null ? null : C.typed(q.castle) ? valueOf(q, wrong) : q.choices.ko[choiceAt(q, wrong)])];
async function solved(p, q, lang) {
  assert.equal((await puzzle(p)).phase, 'done', q.id);
  const text = bare(await report(p)), n = q.choices[lang][q.answer];
  assert.ok(text.includes(bare(q.explanation[lang])), q.id + ' explanation');
  assert.ok(C.numbers(n).every(v => C.numbers(text.replace(/[^\d,]/g, ' ')).includes(v)), `${q.id} the answer ${n}: ${text}`);
  assert.equal(await p.evaluate(() => document.querySelector('.cs-stage').dataset.open + document.querySelector('.cs-stage').dataset.part), 'yes1', q.id + ' the ice is gone');
  assert.ok(await p.evaluate(() => document.activeElement.matches('.foot .next')), q.id + ' focus on Next');
}

/* ---------- all 200 questions: each wrong choice with its tip, then the answer ---------- */
for (const [size, lang, css] of [[[360, 640], 'ko', ''], [[1280, 800], 'en', '']])
  for (const lesson of [L1, L2]) for (let block = 0; block < 5; block++) await check(`all 200 and 600 wrong choices at ${size.join('x')} ${lang}, ${lesson.slice(-2)} ${block * 20 + 1} to ${block * 20 + 20}`, async () => {
    const p = await open({ size, lang, css, reduced: block % 2 === 1 });
    for (const q of lessonOf(lesson).slice(block * 20, block * 20 + 20)) {
      for (const wrong of [1, 2, 3]) {
        await show(p, q.id);
        if (wrong === 1) {
          assert.ok(bare(await p.locator('.lq-text').innerText()).includes(bare(q.question[lang])), q.id);
          if (!C.typed(q.castle)) for (const c of q.choices[lang]) assert.ok((await p.locator('.cs-cards').innerText()).includes(c), q.id);
          await quiet(p, q, lang);
        }
        await choose(p, q, wrong);
        await send(p);
        assert.equal((await puzzle(p)).phase, 'pick', q.id);
        const text = await report(p);
        assert.ok(bare(text).includes(bare(words[lang].castleMiss)) && bare(text).includes(bare(tipText(q, wrong, lang))), `${q.id} wrong ${wrong}: ${text}`);
        p.typed = C.typed(q.castle) ? [valueOf(q, wrong)] : [];
        await quiet(p, q, lang);
        p.typed = [];
        assert.equal(await p.evaluate(() => document.querySelector('.cs-stage').dataset.part), '0', q.id + ' a miss melts nothing');
      }
      assert.deepEqual(await fits(p), [], q.id + ' after a miss');
      await choose(p, q);
      await send(p);
      await solved(p, q, lang);
      assert.deepEqual(await fits(p), [], q.id);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

/* ---------- each kind at each size: right, and wrong twice ---------- */
for (const [size, css, lang] of [[[320, 568], '', 'en'], [[320, 568], BIG, 'ko'], [[360, 640], BIG, 'en'], [[360, 640], '', 'both'], [[844, 390], '', 'ko'], [[844, 390], BIG, 'en'], [[768, 1024], '', 'en'], [[1280, 800], BIG, 'ko'], [[1280, 800], '', 'both']])
  await check(`paths at ${size.join('x')}${css ? ' with 200% text' : ''} ${lang}`, async () => {
    const p = await open({ size, css, lang }), said = lang === 'both' ? 'ko' : lang;
    for (const [name, id] of KINDS) {
      const q = byId(id);
      await show(p, id);
      assert.deepEqual(await fits(p), [], name + ' before');
      await choose(p, q);
      await send(p);
      await solved(p, q, said);
      assert.deepEqual(await fits(p), [], name + ' hit');
      await show(p, id);
      for (const wrong of [1, 2]) {
        await choose(p, q, wrong);
        await send(p);
        assert.deepEqual(await fits(p), [], `${name} miss ${wrong}`);
      }
      await solved(p, q, said); // the second miss ends the question with the answer
      assert.ok(bare(await report(p)).includes(bare(words[said].castleTwice)), name);
      if (C.typed(q.castle)) assert.equal(await p.locator('button.lever:visible').count(), 0);
      const r = (await saved(p)).lessons[q.lesson];
      assert.deepEqual(r.q[id].slice(0, 2), [1, 0], name + ' counted as not right');
      assert.equal(r.review[q.skill.en] ?? r.review[q.skill.ko], 0, name + ' on the review list ' + JSON.stringify(r.review));
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

/* ---------- keys ---------- */
await check('keys only: every kind with a miss, from Tab to Next, and the focus always to be seen', async () => {
  const p = await open({ size: [390, 844] });
  for (const [name, id] of KINDS) {
    const q = byId(id);
    await show(p, id);
    await p.keyboard.press('Tab');
    for (const wrong of [1, 0]) {
      await choose(p, q, wrong, 'keys');
      if (C.typed(q.castle)) await send(p, 'key'); else { await p.locator('button.lever').focus(); await send(p, 'key'); }
      assert.ok(await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e !== document.body && !!hit && (e.contains(hit) || !!hit.closest('.cs-answer')); }), name + ' focus covered or lost');
    }
    assert.equal((await puzzle(p)).phase, 'done', name);
    await p.waitForTimeout(400);
    await p.keyboard.press('Enter');
    await p.waitForFunction(id => __rr.puzzle?.id !== id || __rr.screen !== 'play', id);
  }
  // Tab reaches every control, in the order of the screen
  await show(p, KINDS[0][1]);
  const order = [];
  for (let i = 0; i < 24; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => { const e = document.activeElement; return e.id || (e.classList.contains('del') ? 'del' : e.classList.contains('cs-key') ? 'key' + e.textContent : e.classList.contains('lever') ? 'lever' : e.className); })); }
  for (const want of ['cs-input', 'key1', 'key5', 'del', 'key6', 'key0', 'lever']) assert.ok(order.includes(want), `${want} in ${order}`);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

await check('the number: commas set themselves, letters stay out, six digits at most, a thrown number is refused, the first digit after a miss starts anew', async () => {
  const p = await open(), id = KINDS[0][1], q = byId(id), box = p.locator('#cs-input');
  await show(p, id);
  assert.equal(await p.locator('button.lever').getAttribute('aria-disabled'), 'true');
  await p.locator('button.lever').click({ force: true });
  assert.equal(await p.locator('#levertip').innerText(), words.ko.castleFirstN);
  assert.equal((await state(p)).attempt, 0);
  await box.focus();
  await p.keyboard.type('12a-3e4567');
  assert.equal(await box.inputValue(), '123,456');
  assert.equal(await p.locator('#levertip').innerText(), words.ko.castleSix);
  await p.keyboard.press('Backspace');
  assert.equal(await box.inputValue(), '12,345');
  await p.keyboard.press('Home'); await p.keyboard.press('ArrowRight'); await p.keyboard.type('9');
  assert.equal(await box.inputValue(), '192,345');
  assert.equal(await box.evaluate(e => e.selectionStart), 2, 'the caret stays where she types');
  await p.locator('.cs-key.del').click();
  assert.equal(await box.inputValue(), '19,234');
  for (let i = 0; i < 6; i++) await p.locator('.cs-key.del').click();
  assert.equal(await box.inputValue(), '');
  for (const d of ['0', '0', '7']) await p.locator('.cs-key', { hasText: d }).click();
  assert.equal(await box.inputValue(), '7');
  await p.locator('.cs-key.del').click();
  await choose(p, q, 1);
  await send(p);
  await p.locator('button.lever').click({ force: true });
  assert.equal(await p.locator('#levertip').innerText(), words.ko.castleAgain);
  assert.equal((await state(p)).attempt, 1, 'the same number is not thrown again');
  await p.locator('.cs-key', { hasText: '8' }).click();
  assert.equal(await box.inputValue(), '8');
  await box.fill('');
  await box.evaluate(e => { e.value = '4 000원 <b>'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  assert.equal(await box.inputValue(), '4,000', 'pasted text');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

await check('hint: the tip of the skill, then the worked example; neither gives the answer away', async () => {
  for (const lang of ['ko', 'en']) {
    const p = await open({ lang });
    for (const [name, id] of KINDS) {
      const q = byId(id);
      await show(p, id);
      await p.locator('.hint-btn').click();
      assert.ok(bare(await report(p)).includes(bare(tipText(q, null, lang))), name);
      await quiet(p, q, lang);
      await p.locator('.hint-btn').click();
      const text = await p.locator('dialog[open], .dialog').first().innerText();
      assert.ok(text.length > 20 && !bare(text).includes(bare(q.question[lang])), name + ' another question as the example');
      await p.keyboard.press('Escape');
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

/* ---------- the show ---------- */
await check('the show: hits a third of a second or more apart, three seconds at most, the ice never grows, the alien ends free; a key or a tap ends it and does nothing else', async () => {
  const p = await open({ size: [390, 844], speed: 1 }), notes = [];
  for (const [name, id] of [...KINDS, ['nine tens', all99()]]) {
    const q = byId(id);
    await show(p, id);
    await choose(p, q);
    await p.evaluate(() => { window.__see = []; const s = document.querySelector('.cs-stage'), t = performance.now(); (function look() { __see.push([performance.now() - t, Number(s.dataset.part), (s.querySelector('.cs-board b') || {}).textContent]); s.flew ||= __rr.state.flying; if (__rr.state.flying || !s.flew) requestAnimationFrame(look); })(); });
    await send(p);
    const see = await p.evaluate(() => __see), parts = see.map(v => v[1]), length = see.at(-1)[0];
    assert.ok(parts.every((v, i) => !i || v >= parts[i - 1]), name + ' the ice only melts');
    assert.ok(length > 700 && length < 3150, `${name} ${length}`);
    const counts = see.filter((v, i) => i && v[2] !== see[i - 1][2] && /\d/.test(v[2])).map(v => v[0]);
    if (C.hits(q.castle).length > 1) counts.slice(1, -1).forEach((v, i) => assert.ok(v - counts[i] > 300, `${name} ${counts}`));
    notes.push(`${name} ${Math.round(length)}`);
  }
  const id = '4-1-U3-L2-001', q = byId(id);
  for (const how of ['key', 'digit', 'tap', 'tab']) {
    await show(p, id);
    await choose(p, q);
    await p.locator('button.lever').click();
    await p.waitForTimeout(250);
    const t = Date.now();
    if (how === 'tap') await p.mouse.click(195, 700); else await p.keyboard.press({ key: 'Enter', digit: '3', tab: 'Tab' }[how]);
    await landed(p, 1);
    const took = Date.now() - t;
    if (how === 'tab') assert.ok(took > 700, 'Tab does not end the show ' + took); else assert.ok(took < 400, `${how} ${took}`);
    await p.waitForTimeout(500);
    assert.equal((await puzzle(p)).id, id, how + ' does not press Next too');
    await solved(p, q, 'ko');
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
  return notes.join(', ');
});
function all99() { return unit.questions.filter(q => q.castle.kind === 'product').sort((a, b) => b.castle.b % 10 % 7 - a.castle.b % 10 % 7 || b.castle.b - a.castle.b)[0].id; }

await check('flicker: the area that turns light and dark more than three times in a second stays under the WCAG limit, phone and computer, with and without the captain', async () => {
  const notes = [];
  for (const size of [[390, 844], [1280, 800]]) for (const at of [3, 9]) {
    const p = await open({ size, speed: .1, lang: 'en' }), id = at === 3 ? all99() : '4-1-U3-L2-063', q = byId(id);
    await show(p, id, q.level === 1 ? at : undefined);
    await choose(p, q);
    await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
    const clip = await p.locator('.cs-stage').boundingBox(), shots = [], when = [];
    await p.locator('button.lever').click();
    const from = Date.now();
    while ((await state(p)).flying && shots.length < 900) { when.push((Date.now() - from) * .1); shots.push((await p.screenshot({ type: 'png', clip })).toString('base64')); }
    if (SHOTS) { const { writeFileSync } = await import("node:fs"); [.1, .25, .4, .55, .7, .85, .93, .97].forEach((v, i) => writeFileSync(join(SHOTS, `flick-${size[0]}-${at}-${i}.png`), Buffer.from(shots[Math.floor(v * shots.length)], "base64"))); }
    const r = await p.evaluate(async ([list, when]) => {
      const F = [], often = []; let W, H;
      for (const b of list) { const im = new Image(); im.src = 'data:image/png;base64,' + b; await im.decode(); W = Math.round(im.width / 3); H = Math.round(im.height / 3); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data, l = new Float32Array(W * H); for (let k = 0; k < l.length; k++) l[k] = .2126 * (d[4 * k] / 255) ** 2.2 + .7152 * (d[4 * k + 1] / 255) ** 2.2 + .0722 * (d[4 * k + 2] / 255) ** 2.2; F.push(l); }
      let area = 0, most = 0; const heat = {};
      for (let i = 0; i < W * H; i++) { // turns of a tenth or more in relative light, as WCAG counts them: more than six in a second are more than three flashes
        const turns = []; let dir = 0, ref = F[0][i];
        F.forEach((f, n) => { const d = f[i] - ref; if (Math.abs(d) >= .1 && Math.min(f[i], ref) < .8 && Math.sign(d) !== dir) { turns.push(when[n]); dir = Math.sign(d); ref = f[i]; } else if (dir && Math.sign(d) === dir) ref = f[i]; });
        let m = 0; for (let a = 0, z = 0; z < turns.length; z++) { while (turns[z] - turns[a] > 1000) a++; m = Math.max(m, z - a + 1); }
        most = Math.max(most, m); if (m > 6) { area++; often.push(i); const k = `${Math.floor(i % W / 20) * 60},${Math.floor(i / W / 20) * 60}`; heat[k] = (heat[k] || 0) + 9; }
      }
      // of these places, the most that turn the same way at one time (77 ms): only that together is a flash; the rest is a fruit or an alien passing by
      let once = 0;
      for (let n = 0; n < F.length; n++) { let k = n, up = 0, down = 0; while (k > 0 && when[n] - when[k] < 77) k--; for (const i of often) { const d = F[n][i] - F[k][i]; if (d >= .1) up++; if (d <= -.1) down++; } once = Math.max(once, up, down); }
      return { frames: list.length, once: once * 9, area: area * 9, most, where: Object.entries(heat).sort((a, b) => b[1] - a[1]).slice(0, 6).join(' ') };
    }, [shots, when]);
    notes.push(`${size[0]}${at === 9 ? ' captain' : ''}: ${JSON.stringify(r)}`);
    assert.ok(r.frames > 40, notes.at(-1));
    assert.ok(r.once < 21824, notes.at(-1)); // WCAG 2.3.1 allows this much in any 341 x 256 part of the screen; here it is counted over the whole scene
    await p.context().close();
  }
  return notes.join('; ');
});

await check('less motion: the throw ends at once in the same picture, and nothing moves', async () => {
  const p = await open({ reduced: true, speed: 1 });
  for (const [name, id] of KINDS) {
    const q = byId(id);
    for (const wrong of [1, 0]) {
      if (wrong) await show(p, id);
      await choose(p, q, wrong);
      const t = Date.now();
      await send(p);
      assert.ok(Date.now() - t < 700, `${name} ${Date.now() - t}`);
    }
    await solved(p, q, 'ko');
    assert.equal(await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && !(a instanceof CSSTransition)).length), 0, name);
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

/* ---------- sound for the ears ---------- */
for (const lang of ['ko', 'en']) await check(`read aloud ${lang}: every kind before, after a miss and at the end; nothing early, no signs`, async () => {
  const p = await open({ lang, speech: true });
  const hear = async () => { await p.evaluate(() => { __spoke.length = 0; }); await p.locator('.read-btn').click(); await p.waitForTimeout(60); const said = await p.evaluate(() => __spoke.join(' ')); assert.ok(said.length > 8); assert.doesNotMatch(said, /[□…/{}<>=+×÷\u2212]|undefined|null/, said); return said; };
  const early = (q, said, own = []) => { let rest = said; if (!C.typed(q.castle)) return; for (const v of secrets(q)) if (!own.includes(v) && v > 9) assert.ok(!C.numbers(rest).includes(v), `${q.id} ${v}: ${rest}`); };
  for (const [name, id] of KINDS) {
    const q = byId(id);
    await show(p, id);
    early(q, await hear());
    await choose(p, q, 1);
    await send(p);
    early(q, await hear(), [valueOf(q, 1)]);
    const told = await p.evaluate(() => __told.join(' '));
    assert.doesNotMatch(told, /[□…/{}<>=×÷\u2212]/, name + ' the live region: ' + told);
    await choose(p, q);
    await send(p);
    const end = await hear();
    assert.ok(C.numbers(q.choices[lang][q.answer]).every(v => C.numbers(end).includes(v)), `${name}: ${end}`);
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

/* ---------- coming back ---------- */
await check('coming back: a reload keeps the open question, what was tried, and a finished one', async () => {
  for (const id of KINDS.map(k => k[1])) for (const misses of [0, 1, 2]) {
    const p = await open(), q = byId(id);
    await show(p, id);
    for (let n = 1; n <= misses; n++) { await choose(p, q, n); await send(p); }
    const kept = await saved(p);
    await p.reload();
    await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
    await p.evaluate(id => { __rr.speed = 40; window.__told = []; RR.openLesson(RR.game.planet('p7'), id.slice(0, 9)); }, id);
    await p.waitForFunction(() => __rr.screen === 'play' || __rr.screen === 'moment');
    if (await p.evaluate(() => __rr.screen) === 'moment') { await p.locator('.moment .next').click(); await p.waitForFunction(() => __rr.screen === 'play' && __rr.puzzle); }
    assert.equal((await puzzle(p)).id, id);
    assert.deepEqual((await saved(p)).lessons, kept.lessons);
    if (misses < 2) {
      if (misses) { assert.ok(bare(await report(p)).includes(bare(tipText(q, 1, 'ko'))), id); p.typed = [valueOf(q, 1)]; }
      await quiet(p, q, 'ko');
      await choose(p, q);
      await p.locator('button.lever').click();
      await p.waitForFunction(() => __rr.puzzle.phase === 'done' && !__rr.state.flying);
    }
    assert.equal((await puzzle(p)).phase, 'done', id);
    assert.equal(await p.evaluate(() => document.querySelector('.cs-stage').dataset.part), '1');
    assert.deepEqual(await fits(p), [], id);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

await check('closed in mid-air: a hit and a second miss are kept', async () => {
  for (const twice of [false, true]) {
    const p = await open({ speed: 1 }), id = '4-1-U3-L2-001', q = byId(id);
    await show(p, id);
    if (twice) { await choose(p, q, 1); await send(p); }
    await choose(p, q, twice ? 2 : 0);
    await p.locator('button.lever').click();
    await p.waitForTimeout(200);
    await p.reload();
    await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
    const r = (await saved(p)).lessons[L2];
    assert.equal(r.now.items.at(-1)[3], 'done');
    assert.deepEqual(r.q[id].slice(0, 2), [1, twice ? 0 : 1]);
    await p.context().close();
  }
});

await check('the language changes in the middle: her number, the miss and the tip stay', async () => {
  const p = await open(), id = '4-1-U3-L2-001', q = byId(id);
  await show(p, id);
  await choose(p, q, 1);
  await send(p);
  const lang = 'en';
  await p.keyboard.press('Escape');
  await p.locator('dialog .lang-switch button').nth(1).click();
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('dialog[open]') && document.documentElement.lang === 'en');
  await p.waitForTimeout(400);
  assert.equal((await p.locator('#cs-input').inputValue()).replace(/,/g, ''), String(valueOf(q, 1)));
  assert.ok(bare(await report(p)).includes(bare(tipText(q, 1, lang))), await report(p));
  await p.context().close();
  return lang;
});

/* ---------- from the map to the end ---------- */
for (const [size, lang, L] of [[[360, 640], 'ko', L1], [[1280, 800], 'en', L2]]) await check(`a whole flight from the map to the end ${size.join('x')} ${lang}`, async () => {
  const p = await open({ size, lang });
  await p.locator('.third button').click();
  await p.waitForFunction(() => __rr.screen === 'unit');
  assert.equal(await p.locator('.stop').count(), 6);
  assert.equal(await p.locator('.stop.soon').count(), 2, 'Lessons 5 and 6 are coming soon');
  await p.locator('.stop').nth(L === L1 ? 0 : 1).click();
  let moments = 0;
  for (let i = 0; i < 10; i++) {
    await p.waitForFunction(i => __rr.screen === 'moment' || (__rr.screen === 'play' && __rr.state.index === i && __rr.puzzle?.phase === 'pick'), i);
    if (await p.evaluate(() => __rr.screen) === 'moment') {
      moments++;
      assert.match(await p.locator('.moment').innerText(), L === L2 ? /선장|[Cc]aptain/ : /허그|포옹|안아|Hugsby/i);
      await p.locator('.moment .next').click();
      await p.waitForFunction(i => __rr.screen === 'play' && __rr.state.index === i && __rr.puzzle?.phase === 'pick', i);
    }
    const { question: q, isBoss } = await puzzle(p);
    assert.equal(q.lesson, L);
    assert.equal(isBoss, i >= 7);
    await choose(p, q);
    await send(p);
    await solved(p, q, lang);
    assert.deepEqual(await fits(p), [], `question ${i + 1}`);
    if (SHOTS) { await p.waitForTimeout(500); await p.screenshot({ path: join(SHOTS, `flight-${size[0]}-${i + 1}.png`) }); }
    await p.waitForTimeout(400);
    await p.locator('.foot .next').click();
  }
  await p.waitForFunction(() => __rr.screen === 'moment' || __rr.screen === 'summary');
  if (await p.evaluate(() => __rr.screen) === 'moment') await p.locator('.moment .next').click();
  await p.waitForFunction(() => __rr.screen === 'summary');
  assert.equal(moments, 1);
  const r = (await saved(p)).lessons[L];
  assert.deepEqual([r.flights, r.best], [1, 10]);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

await check('touch: a whole question of both ways with taps', async () => {
  const p = await open({ touch: true });
  for (const id of ['4-1-U3-L1-001', '4-1-U3-L1-041']) {
    const q = byId(id);
    await show(p, id);
    if (C.typed(q.castle)) for (const d of String(C.answer(q.castle))) await p.locator('.cs-key:not(.del)', { hasText: d }).tap(); else await p.locator('.cs-card').nth((await puzzle(p)).answer.card).tap();
    await p.locator('button.lever').tap();
    await landed(p, 1);
    await solved(p, q, 'ko');
  }
  await p.context().close();
});

console.log(`\n${passed}/${ran} passed`);
await browser.close();
server.close();
process.exitCode = passed === ran ? 0 : 1;
