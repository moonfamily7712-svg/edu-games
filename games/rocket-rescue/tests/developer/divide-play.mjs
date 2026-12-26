// node tests/developer/divide-play.mjs
// Plays Unit 3 Lessons 3 and 4 (dividing, the ice castle with the throw dials) with real clicks and keys.
// long-play.mjs runs the same checks, and some more, on Lessons 5 and 6 (LESSONS=5,6).
// ONLY=regex runs some checks; PART=1/12 runs every twelfth check. SHOTS=folder takes pictures.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve, playwright, root, loadGame, content } from './lib.mjs';

const { chromium } = playwright(), server = await serve(), browser = await chromium.launch();
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number), SHOTS = process.env.SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const C = loadGame().castle, LONG = process.env.LESSONS === '5,6', LS = LONG ? ['4-1-U3-L5', '4-1-U3-L6'] : ['4-1-U3-L3', '4-1-U3-L4'], unit = JSON.parse(readFileSync(join(root, 'lessons/4-1-U3.json'), 'utf8'));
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
// Opens one question at the last place of its level in a flight. known: another dial question was played before, so no introduction
async function show(p, id, known = true) {
  await p.evaluate(([id, known]) => {
    const lesson = id.slice(0, 9), all = RR.questionsOf('4-1-U3', lesson), q = all.find(x => x.id === id), i = RR.FLIGHT_LEVELS[known ? 'lastIndexOf' : 'indexOf'](q.level), used = new Set([id]), items = [];
    const more = c => (c.way === 'B' ? [] : c.way === 'A4' ? [[], []] : [[]]);
    for (let n = 0; n < i; n++) { const z = all.find(x => x.level === RR.FLIGHT_LEVELS[n] && !used.has(x.id) && (known || !RR.castle.dials(x.castle))); used.add(z.id); items.push([z.id, '0123', '', 'done', 0, ...more(z.castle)]); }
    items.push([id, RR.choiceOrder(q, () => .999).join(''), '', 'pick', 0]);
    const r = RR.newLessonRecord();
    const before = known && all.find(x => RR.castle.dials(x.castle) && x.id !== id);
    if (before) r.q[before.id] = [1, 1, 0];
    r.now = { i, items, missed: [], plan: null, review: [], left: 2, counted: true };
    RR.store.data.lessons[lesson] = r;
    __told.length = 0;
    RR.openLesson(RR.game.planet('p7'), lesson);
  }, [id, known]);
  await into(p, id);
}
async function into(p, id) {
  await p.waitForFunction(id => (__rr.screen === 'play' && __rr.puzzle?.id === id) || __rr.screen === 'moment', id);
  if ((await p.evaluate(() => __rr.screen)) === 'moment') { await p.locator('.moment .next').click(); await p.waitForFunction(id => __rr.screen === 'play' && __rr.puzzle?.id === id, id); }
}
async function reload(p, id) {
  await p.reload();
  await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
  await p.evaluate(lesson => { __rr.speed = 40; window.__told = []; RR.openLesson(RR.game.planet('p7'), lesson); }, id.slice(0, 9));
  await into(p, id);
}
const wrongs = q => [0, 1, 2, 3].filter(i => i !== q.answer), nums = (q, i) => C.numbers(q.choices.ko[i]);
/* What each wrong choice of the owner means here: [step, value]. A pair can be wrong in the throws, in what is left, or in both */
function mistakes(q) {
  const c = q.castle, goals = C.goals(c);
  return wrongs(q).map(i => { const v = nums(q, i); return C.onlyRest(c) ? [[2, v[0]]] : v.map((x, s) => [s + 1, x]).filter(([s, x]) => x !== goals[s - 1]); });
}
const total = p => p.evaluate(() => document.querySelector('.cs-total').textContent);
// Sets a number: with the + and - buttons, with the arrow and digit keys on the dials, or on the pad
async function set(p, v, how = 'dials') {
  if (how !== 'pad' && C.numbers(await total(p))[0] === v) { // it stands there already: touch it and put it back
    if (await p.locator('#cs-dial-pad').isVisible()) await p.locator('.cs-type').click();
    if (how !== 'keys') { const up = v % 10 < 9; await p.locator('.cs-turn').nth(up ? 2 : 3).click(); await p.locator('.cs-turn').nth(up ? 3 : 2).click(); return; }
  }
  const digits = String(v), T = Math.floor(v / 10), one = v % 10, spins = p.locator('.cs-dial');
  if (how !== 'pad' && await p.locator('#cs-dial-pad').isVisible()) await p.locator('.cs-type').click();
  if (how === 'pad') {
    if (!await p.locator('#cs-dial-pad').isVisible()) await p.locator('.cs-type').click();
    for (const d of digits) await p.locator('.cs-key:not(.del)', { hasText: d }).click();
  } else if (how === 'keys') {
    await spins.nth(0).focus();
    await p.keyboard.press(T ? String(T) : 'Backspace');
    await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
    while (!await spins.nth(1).evaluate(e => e === document.activeElement)) await p.keyboard.press('Tab');
    await p.keyboard.press(String(one));
  } else {
    for (const [i, want] of [[0, T], [1, one]]) {
      const now = await spins.nth(i).getAttribute('aria-valuenow');
      if (i === 0 && !want && now === null) continue; // the tens may stay empty
      let at = now === null ? (want ? 0 : null) : Number(now);
      if (at === null) { await p.locator('.cs-turn').nth(i * 2 + 1).click(); at = 0; }
      while (at !== want) { await p.locator('.cs-turn').nth(i * 2 + (want > at ? 0 : 1)).click(); at += want > at ? 1 : -1; }
    }
  }
  assert.equal(C.numbers(await total(p))[0], v, 'her number');
}
async function send(p, how = 'click') {
  const { attempt } = await state(p);
  if (how === 'key') await p.keyboard.press('Enter'); else await p.locator('button.lever').click();
  await landed(p, attempt + 1);
}
const goal = async p => { const z = await puzzle(p); return z.answer.goals[z.step - 1]; };
const right = async (p, how) => { await set(p, await goal(p), how === 'key' ? 'keys' : how); await send(p, how === 'key' ? 'key' : 'click'); };
// ways N and B, as in castle-play.mjs
async function answer(p, q, i) {
  if (C.typed(q.castle)) for (const d of String(nums(q, i)[0])) await p.locator('.cs-key:not(.del)', { hasText: d }).click();
  else await p.locator('.cs-card').nth((await puzzle(p)).order.indexOf(i)).click();
  await send(p);
}
const at = n => `4-1-U3-${n}`;
const DIALS = LONG ? { exact: at('L5-001'), rest: at('L6-001'), only: at('L6-021'), round: at('L5-007'), people: at('L5-043'), piece: at('L5-041'), day: at('L5-042'), box: at('L5-063'), two: at('L5-091'), 'just the quotient': at('L6-059'), bag: at('L6-042'), fix: at('L6-069'), cards: at('L6-091'), 'cards 63': at('L6-096'), 'cards zero': at('L6-098') } : { exact: at('L3-001'), rest: at('L3-014'), only: at('L3-028'), people: at('L3-059'), piece: at('L3-061'), day: at('L3-062'), bag: at('L3-070'), 'back plus': at('L3-091'), 'back minus': at('L4-100'), 'exact 4': at('L4-001'), 'rest 4': at('L4-014') };
const OTHER = LONG ? { digits2: at('L5-021'), digits1: at('L5-023'), min: at('L5-055'), max: at('L5-060'), step: at('L5-031'), divisor: at('L5-072'), road: at('L5-081'), lake: at('L5-083'), check: at('L6-031'), bus: at('L6-041'), full: at('L6-046'), least: at('L6-081'), given: at('L6-082'), greatest: at('L6-085') } : { check: at('L3-041'), most: at('L3-051'), cannot: at('L3-052'), full: at('L3-071'), bus: at('L3-075'), least: at('L3-081'), greatest: at('L3-084'), given: at('L3-085'), guess: at('L4-028'), max: at('L4-071'), min: at('L4-073') };
const thin = unit.questions.filter(q => q.castle.way === 'A4' && LS.includes(q.lesson) && C.math(q.castle).r).map(q => [C.math(q.castle), q.id]).sort((x, y) => x[0].r / x[0].a - y[0].r / y[0].a)[0][1], nine = unit.questions.filter(q => q.castle.way === 'A' && LS.includes(q.lesson) && C.math(q.castle).q % 10 === 9)[0].id;

/* ---------- measuring ---------- */
const fits = p => p.evaluate(async () => {
  document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().iterations < 99) a.finish(); });
  await new Promise(r => setTimeout(r, 30));
  const out = [], W = innerWidth, seen = e => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden' ? r : null; };
  if (document.documentElement.scrollWidth > W) out.push('sideways ' + document.documentElement.scrollWidth);
  document.querySelectorAll('.play button:not([hidden]), .cs-dials, .cs-strip, .cs-compare, .cs-closer, .cs-marks, .cs-per, .cs-fig, .cs-fig *, .cs-board, .cs-answer, .lq-text, .lr p, .cs-stage').forEach(e => { const r = seen(e); if (r && (r.left < -1 || r.right > W + 1)) out.push(`cut off: ${e.getAttribute('class')} ${r.left | 0} to ${r.right | 0}`); });
  document.querySelectorAll('.cs-key, .cs-card, .cs-turn, .cs-dial, .cs-type, button.lever, .foot .next, .hint-btn').forEach(e => { const r = seen(e); if (r && (r.width < 47.5 || r.height < 47.5)) out.push(`small: ${e.className} ${r.width | 0}x${r.height | 0}`); });
  document.querySelectorAll('.cs-board, .cs-board *, .cs-strip, .cs-strip *, .cs-marks *, .cs-per, .cs-compare *, .cs-closer *, .cs-card, .cs-text, .cs-answer, .lever span, .cs-task, .cs-fig, .cs-fig *, .lr p, .lq .ln').forEach(e => { if (!(e instanceof SVGElement) && e.clientWidth > 2 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push('spills: ' + e.className + ' ' + e.textContent.slice(0, 40)); });
  const pic = document.querySelector('.cs-input'), long = pic && pic.scrollWidth > pic.clientWidth + 2;
  if (long) out.push('her number is cut');
  // no number of a picture on another one
  const leaf = [...document.querySelectorAll('.cs-pic *, .cs-stage *')].filter(e => !e.children.length && e.textContent.trim() && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map(e => { const r = document.createRange(); r.selectNodeContents(e); return [e.textContent, r.getBoundingClientRect()]; });
  leaf.forEach(([a, A], i) => leaf.slice(i + 1).forEach(([b, B]) => { if (A.left + 2 < B.right && B.left + 2 < A.right && A.top + 5 < B.bottom && B.top + 5 < A.bottom) out.push(`on each other: ${a} / ${b}`); }));
  const slot = document.querySelector('.cs-card-slot:not([hidden])'), st = document.querySelector('.cs-stage'); if (slot && slot.getBoundingClientRect().bottom > st.getBoundingClientRect().bottom + 1) out.push('the picture is cut at the bottom by ' + (slot.getBoundingClientRect().bottom - st.getBoundingClientRect().bottom | 0));
  // the board stands free of the castle's alien and the text beside it
  return [...new Set(out)];
});


/* What she could see, hear or read in the page before it is known: what is left, the right number of throws, and the first number of a hidden castle.
   Left out are only the owner's words, numbers she set herself, the numbers of the question, and the small numbers of the buttons, marks and tries (1, 2, 3 and 10) */
// No page may show an object, a missing word or number, or a place that was not filled in
const whole = async (p, id) => { const bad = await p.evaluate(() => { const list = []; document.querySelectorAll('body *').forEach(e => { if (/^(SCRIPT|STYLE|symbol|defs)$/.test(e.tagName) || e.closest('symbol')) return; [...e.childNodes].forEach(n => n.nodeType === 3 && list.push(n.data)); [...e.attributes].forEach(a => { if (!/^(style|class|d|id)$/.test(a.name)) list.push(a.value); }); }); return [...list, ...__told, document.title].filter(s => /\[object|undefined|\bNaN\b|\bnull\b|\{\w+\}|\[[가-힣]+\/[가-힣]+\]/.test(s)); }); assert.deepEqual(bad, [], id); };
let looked = 0, coincided = 0;
async function quiet(p, q, own = []) {
  await whole(p, q.id);
  const c = q.castle, m = C.math(c), now = await puzzle(p), second = now.step === 2, known = new Set([...C.numbers(q.question.ko), ...own, ...own.flatMap(v => [v % 10, Math.floor(v / 10), Math.floor(v / 10) * 10]), 1, 2, 3, 10, ...(second ? [m.q] : [])]);
  if (second && own.shown) [m.a, m.b, m.q * m.b].forEach(v => known.add(v));
  assert.equal(await p.locator('.cs-fig, .cs-right, .lr-why').count(), 0, q.id + ' nothing is shown yet');
  const seen = await p.evaluate(() => {
    const copy = document.querySelector('.play-grid').cloneNode(true), out = [];
    copy.querySelectorAll('.lq-text, .cs-pad, style').forEach(e => e.remove());
    const walk = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT); // each piece of text by itself
    while (walk.nextNode()) out.push(walk.currentNode.data);
    out.push( document.querySelector('#levertip').textContent, ...__told);
    copy.querySelectorAll('*').forEach(e => [...e.attributes].forEach(v => { if (!/^aria-value(min|max)$/.test(v.name) && /^(aria-|title|alt|data-|value|placeholder)/.test(v.name)) out.push(v.value); }));
    return out;
  });
  const secret = [m.r, ...(second ? [] : [m.q]), ...(C.hidden(c) ? [m.a] : []), ...(C.veiled(c) ? [m.b] : []), m.q * m.b].filter(v => v > 0), numbers = C.numbers(seen.join(' | '));
  for (const v of secret) {
    if (known.has(v)) { coincided++; continue; }
    looked++;
    assert.ok(!numbers.includes(v), `${q.id} step ${now.step}: ${v} is given away: ${seen.join(' | ')}`);
  }
}
const report = p => p.locator('.report').innerText(), has = async (p, text, id) => assert.ok(bare(await report(p)).includes(bare(text)), `${id}: ${text} / ${await report(p)}`);
const picture = p => p.evaluate(() => { const s = document.querySelector('.cs-stage'); return [s.dataset.open || 'no', s.dataset.part]; });
async function solved(p, q, lang, focus = true) {
  assert.equal((await puzzle(p)).phase, 'done', q.id);
  await whole(p, q.id);
  const text = bare(await report(p));
  assert.ok(text.includes(bare(q.explanation[lang])), q.id + ' explanation');
  assert.ok(C.numbers(q.choices[lang][q.answer]).every(v => C.numbers(text.replace(/[^\d,]/g, ' ')).includes(v)), `${q.id} the answer: ${text}`);
  assert.deepEqual(await picture(p), ['yes', '1'], q.id + ' the ice is gone');
  if (focus) assert.ok(await p.evaluate(() => document.activeElement.matches('.foot .next')), q.id + ' focus on Next');
}
const snap = async (p, name) => { if (SHOTS) { await p.waitForTimeout(250); await p.screenshot({ path: join(SHOTS, name + '.png') }); } };

/* ---------- all 200 questions: every wrong choice with its tip, then the answer ---------- */
for (const [size, lang] of [[[360, 640], 'ko'], [[1280, 800], 'en']])
  for (const lesson of LS) for (let block = 0; block < 5; block++) await check(`all 200 and 600 wrong choices at ${size.join('x')} ${lang}, ${lesson.slice(-2)} ${block * 20 + 1} to ${block * 20 + 20}`, async () => {
    const p = await open({ size, lang, reduced: block % 2 === 1 }), before = [looked, coincided], how = ['pad', 'dials'];
    for (const q of lessonOf(lesson).slice(block * 20, block * 20 + 20)) {
      if (!C.dials(q.castle)) {
        for (const i of wrongs(q)) {
          await show(p, q.id);
          await answer(p, q, i);
          assert.equal((await puzzle(p)).phase, 'pick', q.id);
          await has(p, words[lang][C.tip(q.castle, C.typed(q.castle) ? nums(q, i)[0] : q.choices.ko[i])], q.id);
          assert.equal(await p.locator('.cs-fig, .cs-right, .lr-why').count(), 0);
          assert.ok(!C.typed(q.castle) || !C.numbers((await p.evaluate(() => document.querySelector('.cs-stage').textContent + document.querySelector('.report').textContent + __told.join(' ')))).filter(v => v > 10).includes(C.answer(q.castle)), q.id + ' the answer is not given away');
        }
        await answer(p, q, q.answer);
      } else {
        const goals = C.goals(q.castle);
        for (const all of mistakes(q)) {
          const list = all.filter(v => v[1] <= 99); // three digits cannot be set on the dials
          for (const [s, x] of all) assert.ok(words[lang][C.tip(q.castle, x, s)], q.id);
          if (!list.length) continue;
          await show(p, q.id);
          await quiet(p, q);
          assert.ok(bare(await p.locator('.lq-text').innerText()).includes(bare(q.question[lang])), q.id);
          for (let s = 1; s <= goals.length; s++) {
            const own = list.filter(v => v[0] <= s).map(v => v[1]), x = list.find(v => v[0] === s);
            if (s === 2) { assert.equal((await puzzle(p)).step, 2, q.id); await quiet(p, q, own); assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.cs-dial')].map(e => e.getAttribute('aria-valuenow'))), [null, null], q.id + ' the dials are empty again'); }
            if (x) {
              await set(p, x[1], how[s % 2]);
              await send(p);
              await has(p, words[lang][C.tip(q.castle, x[1], s)], `${q.id} step ${s} ${x[1]}`);
              const m = C.math(q.castle), c = q.castle, extra = s === 1 && !C.hidden(c) ? [x[1] * m.b, m.a - x[1] * m.b] : [];
              await quiet(p, q, own.concat(extra));
              if (s === 1 && C.hidden(c)) assert.equal(await p.locator('.cs-compare').count(), 0, q.id + ' no bars while the first number is hidden');
              if (s === 1 && !C.hidden(c)) assert.equal(await p.locator('.cs-compare').count(), 1, q.id);
              if (s === 1) assert.deepEqual(await picture(p), ['no', !C.hidden(c) && x[1] < m.q ? 'some' : '0'], q.id + ' too few: some ice is gone, else none');
            }
            await p.evaluate(() => { __told.length = 0; });
            await right(p, how[s % 2]);
            if (s === 1 && x) await p.evaluate(() => { __told.length = 0; });
          }
          await solved(p, q, lang);
          const row = (await saved(p)).lessons[lesson], miss = !!list.length && !(C.onlyRest(q.castle) && list.every(v => v[0] === 1));
          assert.deepEqual(row.q[q.id], [1, miss ? 0 : 1, 0], q.id + ' record');
        }
        await show(p, q.id);
        for (let s = 0; s < goals.length; s++) await right(p, how[s]);
        if (goals.length > 1) assert.deepEqual((await saved(p)).lessons[lesson].steps[q.id], [1, 1, 1], q.id + ' steps');
        assert.deepEqual((await saved(p)).lessons[lesson].q[q.id], [1, 1, 0], q.id + ' right at once');
      }
      await solved(p, q, lang);
      assert.deepEqual(await fits(p), [], q.id);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
    return `searched ${looked - before[0]} times for a hidden number, ${coincided - before[1]} left out because it stands in the question or was her own`;
  });

/* ---------- each kind at each size ---------- */
for (const [size, css, lang] of [[[320, 568], '', 'ko'], [[320, 568], BIG, 'en'], [[360, 640], '', 'both'], [[360, 640], BIG, 'ko'], [[390, 844], '', 'en'], [[844, 390], '', 'ko'], [[844, 390], '', 'both'], [[844, 390], BIG, 'en'], [[1280, 800], '', 'both'], [[1280, 800], BIG, 'ko']])
  await check(`paths at ${size.join('x')}${css ? ' with 200% text' : ''} ${lang}`, async () => {
    const p = await open({ size, css, lang }), said = lang === 'both' ? 'ko' : lang, name = `d-${size.join('x')}${css ? '-big' : ''}-${lang}`;
    for (const [kind, id] of [...Object.entries(DIALS), ['thin', thin]]) {
      const q = byId(id), m = C.math(q.castle), two = q.castle.way === 'A4', shot = n => snap(p, `${name}-${kind.replace(' ', '')}-${n}`);
      await show(p, id, kind !== 'exact');
      assert.deepEqual(await fits(p), [], kind + ' before'); await shot(0);
      for (const [n, x] of [m.q - 1 || m.q + 2, m.q + 1].entries()) { await set(p, x, n ? 'pad' : 'dials'); assert.deepEqual(await fits(p), [], kind + ' set'); await send(p); assert.deepEqual(await fits(p), [], `${kind} wrong throws ${n + 1}`); await shot(n + 1); }
      if (two) {
        await has(p, words[said].castleNowLeft, id);
        for (const [n, x] of [m.r < 2 ? 2 : m.r - 1, m.b].entries()) { await set(p, x, n ? 'dials' : 'pad'); await send(p); assert.deepEqual(await fits(p), [], `${kind} wrong rest ${n + 1}`); await shot(n + 3); }
      }
      await has(p, words[said][two ? 'castleTwiceLeft' : 'castleTwiceA'], id);
      await solved(p, q, said);
      const r = (await saved(p)).lessons[q.lesson];
      assert.deepEqual(r.q[id], [1, 0, 0], kind);
      assert.equal(r.review[q.skill.en] ?? r.review[q.skill.ko], 0, kind + ' on the review list');
      if (two) assert.deepEqual(r.steps[id], [1, 0, 0]);
    }
    for (const [kind, id] of Object.entries(OTHER)) {
      const q = byId(id);
      await show(p, id);
      assert.deepEqual(await fits(p), [], kind + ' before');
      for (const i of wrongs(q).slice(0, 2)) { await answer(p, q, i); assert.deepEqual(await fits(p), [], kind + ' miss'); }
      await solved(p, q, said);
      await snap(p, `${name}-${kind}-end`);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

/* ---------- the rules of learning-unit3.md, section 4 ---------- */
await check('misses, help and stars: what goes to the record, the review list and the score', async () => {
  const p = await open(), out = async id => { const r = (await saved(p)).lessons[id.slice(0, 9)], q = byId(id); return [r.q[id], (await state(p)).stars ?? null, r.review[q.skill.en] ?? r.review[q.skill.ko] ?? null, r.steps?.[id] ?? null]; };
  const run = async (id, throws, rests, hint) => {
    const { q, r } = C.math(byId(id).castle);
    await show(p, id);
    const stars = await p.evaluate(() => document.querySelector('.combo')?.textContent);
    if (hint === 1) await p.locator('.hint-btn').click();
    for (const x of throws) { await set(p, x); await send(p); }
    if (throws.length < 2) { await set(p, q); await send(p); }
    if (byId(id).castle.way === 'A4') { if (hint === 2) await p.locator('.hint-btn').click(); for (const x of rests) { await set(p, x); await send(p); } if (rests.length < 2) { await set(p, r); await send(p); } }
    assert.equal((await puzzle(p)).phase, 'done');
    const o = await out(id);
    return [o[0].join(), o[2], o[3]?.join() ?? null, await p.evaluate(() => document.querySelector('.combo')?.textContent) !== stars];
  };
  const only = DIALS.only, both = DIALS.rest; // 147 ÷ 70 = 2 … 7 and 437 ÷ 80 = 5 … 37; 936 ÷ 66 = 14 … 12 and 689 ÷ 21 = 32 … 17
  const none = null;
  for (const [id, a, b, hint, want] of [
    [both, [], [], 0, ['1,1,0', none, '1,1,1', true]], [both, [4], [], 0, ['1,0,0', 0, '1,0,1', false]], [both, [], [30], 0, ['1,0,0', 0, '1,1,0', false]], [both, [4, 6], [36, 38], 0, ['1,0,0', 0, '1,0,0', false]],
    [only, [], [], 0, ['1,1,0', none, '1,1,1', true]], [only, [1], [], 0, ['1,0,1', none, '1,0,1', false]], [only, [1, 3], [], 0, ['1,0,0', 0, '1,0,1', false]], [only, [1], [8], 0, ['1,0,0', 0, '1,0,0', false]],
    [DIALS.exact, [], [], 0, ['1,1,0', none, null, true]], [DIALS.exact, [2], [], 0, ['1,0,0', 0, null, false]], [DIALS.exact, [], [], 1, ['1,0,1', 0, null, false]], [both, [], [], 2, ['1,0,1', 0, '1,1,0', false]]
  ]) assert.deepEqual(await run(id, a, b, hint), want, `${id} ${a} / ${b} hint ${hint}`);
  await has(p, words.ko.castleHitHint, 'hint');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

/* ---------- the dials ---------- */
await check('the dials: empty at first, end stops, no carrying, the pad shares the number, zero and half numbers are refused and cost nothing', async () => {
  const p = await open(), tip = () => p.locator('#levertip').innerText(), spin = p.locator('.cs-dial'), turn = p.locator('.cs-turn'), press = () => p.locator('button.lever').click({ force: true });
  await show(p, DIALS.rest, false);
  await has(p, words.ko.castleIntro, 'introduction');
  assert.equal(await total(p), '?');
  assert.equal(await spin.nth(0).getAttribute('aria-valuetext'), words.ko.castleDialUnset);
  await press(); assert.equal(await tip(), words.ko.castleFirstA);
  await turn.nth(1).click(); assert.equal(await spin.nth(0).getAttribute('aria-valuenow'), '0');
  await turn.nth(1).click({ force: true }); assert.equal(await spin.nth(0).getAttribute('aria-valuenow'), '0', 'stops at 0');
  await turn.nth(0).click(); await press(); assert.equal(await tip(), words.ko.castleOnesToo);
  assert.ok(await spin.nth(1).evaluate(e => e === document.activeElement), 'the focus goes to the ones');
  await p.keyboard.press('End'); await p.keyboard.press('ArrowUp');
  assert.equal(await total(p), '19번', '9 does not carry over');
  assert.equal(await spin.nth(0).getAttribute('aria-valuetext'), '1, 10번');
  await p.keyboard.press('Backspace'); assert.equal(await spin.nth(1).getAttribute('aria-valuenow'), null);
  await p.keyboard.press('0'); await spin.nth(0).focus(); await p.keyboard.press('0'); await press();
  assert.equal(await tip(), words.ko.castleZero);
  assert.equal((await state(p)).attempt, 0, 'nothing was thrown');
  await p.locator('.cs-type').click();
  assert.equal(await p.locator('.cs-dials').isVisible(), false);
  for (const d of ['2', '4']) await p.locator('.cs-key', { hasText: d }).click();
  assert.equal(await total(p), '24번');
  await p.locator('.cs-key', { hasText: '7' }).click(); assert.equal(await tip(), words.ko.castleTwoDigits); assert.equal(await total(p), '24번');
  await p.locator('.cs-key.del').click(); assert.equal(await total(p), '2번');
  await p.locator('.cs-type').click();
  assert.deepEqual(await spin.evaluateAll(l => l.map(e => e.getAttribute('aria-valuenow'))), [null, '2'], 'the dials show the number of the pad');
  await p.locator('h1, .cs-task').first().click(); await p.evaluate(() => document.activeElement.blur());
  await p.keyboard.press('6'); assert.equal(await total(p), '26번', 'digits typed anywhere fill the number');
  await p.keyboard.press('Backspace'); assert.equal(await total(p), '2번');
  await set(p, 4); await send(p);
  await press(); assert.equal(await tip(), words.ko.castleAgain); assert.equal((await state(p)).attempt, 1, 'the same number is not thrown twice');
  assert.ok((await p.locator('.cs-tries').innerText()).includes(words.ko.castleTries1));
  // a held button counts on and stops at 9
  await set(p, 1); const box = await turn.nth(2).boundingBox(); await p.mouse.move(box.x + 20, box.y + 20); await p.mouse.down(); await p.waitForTimeout(2600); await p.mouse.up();
  assert.equal(await total(p), '9번');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

await check('keys only: every dial question with a miss in each step, the focus always to be seen; Tab reaches every control', async () => {
  const p = await open({ size: [390, 844] });
  for (const [kind, id] of Object.entries(DIALS)) {
    const q = byId(id), m = C.math(q.castle);
    await show(p, id);
    for (const x of q.castle.way === 'A4' ? [m.q + 1, m.q, m.r + 1, m.r] : [m.q + 1, m.q]) {
      await set(p, x, 'keys');
      await send(p, 'key');
      assert.ok(await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e !== document.body && !!hit && e.contains(hit); }), kind + ' focus covered or lost after ' + x);
    }
    assert.equal((await puzzle(p)).phase, 'done', kind);
    await p.waitForTimeout(400);
    await p.keyboard.press('Enter');
    await p.waitForFunction(id => __rr.puzzle?.id !== id || __rr.screen !== 'play', id);
  }
  await show(p, DIALS.rest);
  const order = [];
  for (let i = 0; i < 24; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => { const e = document.activeElement; return ['cs-turn', 'cs-dial', 'cs-type', 'hint-btn', 'lever'].find(k => e.classList.contains(k)) || e.className; })); }
  const text = order.join();
  assert.ok(text.includes('cs-turn,cs-dial,cs-turn,cs-turn,cs-dial,cs-turn,cs-type'), text);
  for (const want of ['hint-btn', 'lever']) assert.ok(order.includes(want), text);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

await check('QA-53 typed straight through: 5, Enter, 37, Enter is right; after a Tab a digit sets one dial only', async () => {
  const p = await open({ size: [1280, 800] });
  await show(p, '4-1-U3-L3-014');
  await p.keyboard.type('5'); await send(p, 'key');
  await p.waitForTimeout(500);
  await p.keyboard.type('37');
  assert.equal(await total(p), '37');
  await p.keyboard.press('Backspace');
  assert.equal(await total(p), '3');
  await p.keyboard.type('7'); await send(p, 'key');
  assert.equal((await puzzle(p)).phase, 'done');
  await show(p, '4-1-U3-L3-014');
  await p.locator('.cs-dial').nth(1).click();
  await p.keyboard.type('37');
  assert.equal(await total(p), '7번');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

await check('QA-59 after an empty Throw the focus is on the ones, and 1, 5 is 15', async () => {
  const p = await open({ size: [1280, 800] });
  await show(p, '4-1-U3-L5-001');
  await p.locator('button.lever').click({ force: true });
  assert.equal(await p.locator('.cs-dial').nth(1).evaluate(e => e === document.activeElement), true);
  await p.keyboard.type('15');
  assert.equal(await total(p), '15번');
  await send(p, 'key');
  assert.equal((await puzzle(p)).phase, 'done');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

await check('QA-58 every division in the picture after the answer is true, with its remainder', async () => {
  const p = await open({ size: [390, 844] });
  const texts = await p.evaluate(() => ['L3', 'L4', 'L5', 'L6'].flatMap(l => RR.questionsOf('4-1-U3', '4-1-U3-' + l)).map(q => { const e = RR.castleArt.after(q); return [q.id, [...e.querySelectorAll('.cs-fill, figcaption')].map(v => v.textContent).join(' | ')]; }));
  let seen = 0;
  for (const [id, text] of texts) for (const [, a, b, q, r] of text.replace(/(?<=\d),(?=\d)/g, '').matchAll(/(\d+) ÷ (\d+) = (\d+)(?: … (\d+))?/g)) { seen++; assert.equal(Number(b) * Number(q) + Number(r || 0), Number(a), `${id}: ${a} ÷ ${b} = ${q} … ${r}`); }
  assert.ok(seen > 200, String(seen));
  await p.context().close();
});

await check('hint: the tip of the step, then the worked example; neither gives a number away', async () => {
  for (const lang of ['ko', 'en']) {
    const p = await open({ lang });
    for (const [kind, id] of Object.entries(DIALS)) {
      const q = byId(id);
      await show(p, id);
      for (let s = 1; s <= C.goals(q.castle).length; s++) {
        await p.locator('.hint-btn').click();
        await has(p, words[lang][C.tip(q.castle, null, s)], kind);
        await quiet(p, q);
        await p.locator('.hint-btn').click();
        const text = await p.locator('dialog[open]').first().innerText();
        assert.ok(text.length > 20 && !bare(text).includes(bare(q.question[lang])), kind + ' another question as the example');
        await p.keyboard.press('Escape');
        await p.waitForFunction(() => !document.querySelector('dialog[open]'));
        await right(p);
      }
      await has(p, words[lang].castleHitHint, kind);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

/* ---------- the show ---------- */
await check('the show: hits a third of a second or more apart, three seconds at most, the ice only melts and what is left stays; a key ends it and does nothing else', async () => {
  const p = await open({ size: [390, 844], speed: 1 }), notes = [];
  for (const [kind, id] of [...Object.entries(DIALS), ['nine', nine], ['thin', thin]]) {
    const q = byId(id), m = C.math(q.castle), stop = m.q * m.b / m.a;
    await show(p, id);
    await set(p, m.q);
    await p.evaluate(() => { window.__see = []; const s = document.querySelector('.cs-stage'), t = performance.now(); (function look() { __see.push([performance.now() - t, Number(s.dataset.part), (s.querySelector('.cs-board b') || {}).textContent]); s.flew ||= __rr.state.flying; if (__rr.state.flying || !s.flew) requestAnimationFrame(look); })(); });
    await send(p);
    const see = await p.evaluate(() => __see), length = see.at(-1)[0], ice = see.map(v => v[1]).filter(v => !Number.isNaN(v));
    assert.ok(ice.every((v, i) => !i || v >= ice[i - 1]), kind + ' the ice only melts');
    if (m.r && q.castle.kind !== 'only') assert.ok(Math.max(...ice) <= stop + 1e-9 && Math.max(...ice) < 1, `${kind} some ice stays ${Math.max(...ice)}`);
    assert.ok(length > 600 && length < 3150, `${kind} ${length}`);
    const counts = see.filter((v, i) => i && v[2] !== see[i - 1][2] && /\d/.test(v[2])).map(v => v[0]);
    counts.slice(1, -1).forEach((v, i) => assert.ok(v - counts[i] > 300, `${kind} ${counts}`));
    notes.push(`${kind} ${m.q}: ${Math.round(length)}`);
  }
  // too few, too many: the castle is whole again
  for (const x of [4, 6]) { await show(p, DIALS.rest); await set(p, x); const t = Date.now(); await send(p); assert.ok(Date.now() - t < 3400, `${x} throws ${Date.now() - t}`); assert.equal((await puzzle(p)).step, 1); }
  for (const how of ['Enter', '3']) {
    await show(p, DIALS.rest); await set(p, C.math(byId(DIALS.rest).castle).q); await p.locator('button.lever').click(); await p.waitForTimeout(250);
    const t = Date.now(); await p.keyboard.press(how); await landed(p, 1); assert.ok(Date.now() - t < 400);
    await p.waitForTimeout(300);
    assert.deepEqual([(await puzzle(p)).step, (await state(p)).attempt, await total(p)], [2, 1, '?'], how + ' only ends the show');
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
  return notes.join(', ');
});

await check('flicker: what turns light and dark more than three times in a second stays under the WCAG limit', async () => {
  const notes = [];
  for (const [size, name, id, x] of [[[390, 844], 'nine', nine, 9], [[1280, 800], 'nine', nine, 9], [[390, 844], 'few', at(LONG ? 'L6-001' : 'L4-014'), 'few'], [[1280, 800], 'captain', at(LONG ? 'L6-096' : 'L4-100'), 'q'], ...(LONG ? [[[390, 844], 'baskets', at('L5-049'), 'q']] : []), [[390, 844], 'many', nine, 99]]) {
    const p = await open({ size, speed: .1, lang: 'en' }), m = C.math(byId(id).castle);
    await show(p, id);
    await set(p, x === 'few' ? Math.max(1, m.q - 1) : x === 'q' ? m.q : x, 'pad');
    await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
    const clip = await p.locator('.cs-stage').boundingBox(), shots = [], when = [];
    await p.locator('button.lever').click();
    const from = Date.now();
    while ((await state(p)).flying && shots.length < 900) { when.push((Date.now() - from) * .1); shots.push((await p.screenshot({ type: 'png', clip })).toString('base64')); }
    if (SHOTS) { const { writeFileSync } = await import("node:fs"); [.1, .25, .4, .55, .7, .85, .93, .97].forEach((v, i) => writeFileSync(join(SHOTS, `divide-flick-${size[0]}-${name}-${i}.png`), Buffer.from(shots[Math.floor(v * shots.length)], "base64"))); }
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
    notes.push(`${size[0]} ${name}: ${JSON.stringify(r)}`);
    assert.ok(r.frames > 20, notes.at(-1));
    assert.ok(r.once < 21824, notes.at(-1));
    await p.context().close();
  }
  return notes.join('; ');
});

await check('less motion: both steps end at once in the same picture, and nothing moves', async () => {
  const p = await open({ reduced: true, speed: 1 });
  for (const [kind, id] of Object.entries(DIALS)) {
    const q = byId(id), m = C.math(q.castle);
    await show(p, id);
    for (const x of [m.q + 1, ...C.goals(q.castle)]) { await set(p, x); const t = Date.now(); await send(p); assert.ok(Date.now() - t < 700, `${kind} ${Date.now() - t}`); }
    await solved(p, q, 'ko');
    assert.equal(await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && !(a instanceof CSSTransition)).length), 0, kind);
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

/* ---------- sound for the ears ---------- */
for (const lang of ['ko', 'en']) await check(`read aloud ${lang}: before, after each miss, in the second step and at the end; nothing early, no signs`, async () => {
  const p = await open({ lang, speech: true });
  const hear = async () => { await p.evaluate(() => { __spoke.length = 0; }); await p.locator('.read-btn').click(); await p.waitForTimeout(60); const said = await p.evaluate(() => __spoke.join(' ')); assert.ok(said.length > 8, 'said: ' + said + JSON.stringify(await p.evaluate(() => [RR.speech.active, __rr.puzzle.id, __rr.puzzle.step])) + p.errors); assert.doesNotMatch(said, /[□…/{}<>=+×÷\u2212?]{2}|[□…/{}<>=+×÷\u2212]|undefined|null|\d\[/, said); return said; };
  for (const [kind, id] of Object.entries(DIALS)) {
    const q = byId(id), m = C.math(q.castle), own = new Set([...C.numbers(q.question.ko), 1, 2, 3, 10]);
    const early = (said, ...more) => [m.r, m.q, ...(C.hidden(q.castle) ? [m.a] : []), ...(C.veiled(q.castle) ? [m.b] : [])].filter(v => v && !own.has(v) && !more.includes(v)).forEach(v => assert.ok(!C.numbers(said).includes(v), `${kind} ${v}: ${said}`));
    await show(p, id);
    early(await hear());
    await set(p, m.q + 1); await send(p);
    early(await hear(), m.q + 1, ...(C.hidden(q.castle) ? [] : [(m.q + 1) * m.b]));
    await right(p);
    if (q.castle.way === 'A4') {
      early(await hear(), m.q);
      const x = m.r === m.q + 1 ? m.r + 1 : m.r + 1;
      await set(p, x); await send(p);
      early(await hear(), m.q, x);
      await right(p);
    }
    const end = await hear();
    assert.ok(C.numbers(q.choices[lang][q.answer]).every(v => C.numbers(end).includes(v)), `${kind}: ${end}`);
    assert.doesNotMatch(await p.evaluate(() => __told.join(' ')), /[□…/{}<>=×÷\u2212]/, kind);
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

/* ---------- coming back ---------- */
await check('coming back: a reload keeps the step, what was tried and the tip; what is left stays secret', async () => {
  for (const id of [DIALS.rest, DIALS.only, ...(LONG ? [DIALS.fix, DIALS.cards, DIALS['cards zero'], DIALS.two] : [DIALS['back plus'], DIALS['exact 4']])]) {
    const q = byId(id), m = C.math(q.castle), two = q.castle.way === 'A4';
    for (const plan of two ? [[], [m.q + 1], [m.q], [m.q + 1, m.q], [m.q + 1, m.q + 2], [m.q, m.r + 1], [m.q + 1, m.q + 2, m.r + 1], [m.q, m.r]] : [[], [m.q + 1], [m.q]]) {
      const p = await open();
      await show(p, id);
      for (const x of plan) { await set(p, x); await send(p); }
      const kept = (await saved(p)).lessons, was = await puzzle(p);
      await reload(p, id);
      const now = await puzzle(p);
      assert.deepEqual([now.step, now.phase], [was.step, was.phase], `${id} ${plan}`);
      assert.deepEqual((await saved(p)).lessons, kept, `${id} ${plan}`);
      assert.deepEqual(await fits(p), [], id);
      if (now.phase !== 'done') {
        const own = plan.flatMap(x => [x, x * m.b, m.a - x * m.b]).filter(v => !C.hidden(q.castle) || v !== m.a);
        if (now.step === 2 && !(plan[0] === m.q || plan[1] === m.q)) own.shown = true;
        await quiet(p, q, own);
        const last = plan.at(-1), missed = now.step === 2 ? last === m.r + 1 && plan.length > 1 : plan.length;
        if (missed) { await has(p, words.ko[C.tip(q.castle, last, now.step)], `${id} ${plan}`); await p.locator('button.lever').click({ force: true }); assert.ok(await p.locator('#levertip').isVisible(), 'a number tried before stays refused'); }
        while ((await puzzle(p)).phase !== 'done') await right(p);
      }
      await solved(p, q, 'ko', now.phase !== 'done');
      const r = (await saved(p)).lessons[q.lesson];
      assert.equal(r.q[id][0], 1, 'counted once');
      if (two) assert.equal(r.steps[id][0], 1, 'the steps are counted once');
      assert.deepEqual(p.errors, []);
      await p.context().close();
    }
  }
});

await check('closed in mid-air: the quotient, the first miss and the last throw are kept', async () => {
  const { q: k, r } = C.math(byId(DIALS.rest).castle);
  for (const [plan, step, phase, row] of [[[k], 2, 'pick', undefined], [[k + 1], 1, 'pick', [1, 0, 0]], [[k, r], 2, 'done', [1, 1, 0]], [[k + 1, k + 2], 2, 'pick', [1, 0, 0]]]) {
    const p = await open({ speed: 1 });
    await show(p, DIALS.rest);
    for (const x of plan.slice(0, -1)) { await set(p, x); await send(p); }
    await set(p, plan.at(-1));
    await p.locator('button.lever').click();
    await p.waitForTimeout(150);
    await reload(p, DIALS.rest);
    const now = await puzzle(p);
    assert.deepEqual([now.step, now.phase, (await saved(p)).lessons[DIALS.rest.slice(0, 9)].q[DIALS.rest]], [step, phase, row], String(plan));
    await p.context().close();
  }
});

await check('the language changes in the second step: the step, the miss and the tip stay', async () => {
  const p = await open(), id = DIALS.rest, q = byId(id), { r } = C.math(q.castle);
  await show(p, id);
  await right(p);
  await set(p, r + 1); await send(p);
  await p.keyboard.press('Escape');
  await p.locator('dialog .lang-switch button').nth(1).click();
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('dialog[open]') && document.documentElement.lang === 'en');
  await p.waitForTimeout(400);
  assert.equal((await puzzle(p)).step, 2);
  assert.equal(await total(p), String(r + 1));
  await has(p, words.en[C.tip(q.castle, r + 1, 2)], id);
  await quiet(p, q, [r + 1]);
  await p.context().close();
});

/* ---------- from the map to the end ---------- */
for (const [size, lang, L] of [[[390, 844], 'ko', LS[0]], [[1280, 800], 'en', LS[1]], [[844, 390], 'both', LS[1]]]) await check(`a whole flight from the map to the end ${size.join('x')} ${lang}`, async () => {
  const p = await open({ size, lang });
  await p.locator('.third button').click();
  await p.waitForFunction(() => __rr.screen === 'unit');
  assert.equal(await p.locator('.stop.soon').count(), 0, 'every lesson is open');
  await p.locator('.stop').nth(Number(L.slice(-1)) - 1).click();
  let moments = 0;
  for (let i = 0; i < 10; i++) {
    await p.waitForFunction(i => __rr.screen === 'moment' || (__rr.screen === 'play' && __rr.state.index === i && __rr.puzzle?.phase === 'pick'), i);
    if (await p.evaluate(() => __rr.screen) === 'moment') {
      moments++;
      assert.match(await p.locator('.moment').innerText(), L === LS[1] ? /선장|[Cc]aptain/ : /허그|Hugsby/i);
      await snap(p, `d-flight-${size[0]}-moment`);
      await p.locator('.moment .next').click();
      await p.waitForFunction(i => __rr.screen === 'play' && __rr.state.index === i && __rr.puzzle?.phase === 'pick', i);
    }
    const { question: q, isBoss } = await puzzle(p);
    assert.equal(q.lesson, L);
    assert.equal(isBoss, i >= 7);
    if (C.dials(q.castle)) for (let s = 0; s < C.goals(q.castle).length; s++) await right(p); else await answer(p, q, q.answer);
    await solved(p, q, lang === 'both' ? 'ko' : lang);
    assert.deepEqual(await fits(p), [], `question ${i + 1}`);
    await snap(p, `d-flight-${size[0]}-${i + 1}`);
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

await check('touch: both steps with taps', async () => {
  const p = await open({ touch: true }), id = DIALS.rest, q = byId(id);
  await show(p, id);
  for (const v of C.goals(q.castle)) {
    await p.locator('.cs-type').tap();
    if (await p.locator('.cs-dials').isVisible()) await p.locator('.cs-type').tap();
    for (const d of String(v)) await p.locator('.cs-key:not(.del)', { hasText: d }).tap();
    const { attempt } = await state(p);
    await p.locator('button.lever').tap();
    await landed(p, attempt + 1);
  }
  await solved(p, q, 'ko');
  await show(p, DIALS.exact);
  const { q: times } = C.math(byId(DIALS.exact).castle);
  for (let i = 0; i < Math.floor(times / 10); i++) await p.locator('.cs-turn').nth(0).tap();
  for (let i = 0; i < times % 10; i++) await p.locator('.cs-turn').nth(2).tap();
  assert.equal(C.numbers(await total(p))[0], C.math(byId(DIALS.exact).castle).q, 'one tap, one more');
  await p.locator('button.lever').tap();
  await landed(p, 1);
  await solved(p, byId(DIALS.exact), 'ko');
  await p.context().close();
});

if (LONG) await (await import('./long-checks.mjs')).default({ check, open, show, set, send, right, puzzle, state, saved, total, byId, solved, quiet, whole, fits, report, has, snap, reload, answer, assert, words, C, unit, at, serve });

console.log(`\n${passed}/${ran} passed`);
await browser.close();
server.close();
process.exitCode = passed === ran ? 0 : 1;
