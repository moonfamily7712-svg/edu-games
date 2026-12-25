// node tests/developer/naming-play.mjs
// Plays Unit 2 Lessons 4 (acute, right, obtuse) and 5 (estimating) with real clicks and keys.
// ONLY=regex runs some checks; PART=1/8 runs every eighth check. SHOTS=folder takes pictures.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve, playwright, root } from './lib.mjs';

const { chromium } = playwright(), server = await serve(), browser = await chromium.launch();
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number), SHOTS = process.env.SHOTS;
const L4 = '4-1-U2-L4', L5 = '4-1-U2-L5', unit = JSON.parse(readFileSync(join(root, 'lessons/4-1-U2.json'), 'utf8'));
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
// Chooses the answer, or the n-th wrong choice, the way a child does: by its word, card, moon or number
const cardOf = q => (q.door ? '.dp-word' : q.scene?.readings ? '.sa-card' : q.angles ? '.ap-card' : '.mp');
async function choose(p, z, wrong = 0, how = 'click') {
  const q = z.question;
  if (q.scene && !q.scene.readings) {
    const n = z.answer.angle, bad = [n + 10, n - 5, n + 25, n - 10].filter(v => v > 0 && v <= 180 && v !== n), v = wrong ? bad[wrong - 1] : n;
    await p.locator('.sa-spin').blur();
    await p.locator('.sa-spin').focus();
    await p.keyboard.type(String(v));
    return v;
  }
  const good = q.scene ? z.answer.card : z.answer.moon, places = [0, 1, 2, 3].filter(i => i !== good), i = wrong ? places[wrong - 1] : good, at = p.locator(cardOf(q)).nth(i);
  if (how === 'key') await p.keyboard.press(String(i + 1)); else await at.click();
  assert.equal(await at.getAttribute('aria-checked'), 'true');
  return i;
}
async function send(p, how = 'click') {
  const { attempt } = await state(p);
  if (how === 'key') await p.keyboard.press('l'); else await p.locator('button.lever').click();
  await landed(p, attempt + 1);
}
const KINDS = [['door-acute', L4 + '-004'], ['door-right', L4 + '-001'], ['door-obtuse', L4 + '-003'], ['muncher', L4 + '-015'], ['muncher-obtuse', L4 + '-016'], ['pick-acute', L4 + '-029'], ['pick-obtuse', L4 + '-030'], ['sort', L4 + '-041'], ['clock', L4 + '-053'], ['clock-half', L4 + '-058'],
  ['proof', L4 + '-067'], ['proof-wrong', L4 + '-070'], ['lines', L4 + '-081'], ['lines-obtuse', L4 + '-083'], ['join', L4 + '-093'], ['guess', L5 + '-001'], ['guess-wide', L5 + '-002'], ['off', L5 + '-018'], ['sets', L5 + '-029'], ['beside', L5 + '-033'], ['half', L5 + '-035'], ['two-near', L5 + '-037'],
  ['closest', L5 + '-041'], ['about', L5 + '-055'], ['range', L5 + '-069'], ['back', L5 + '-081'], ['build', L5 + '-091'], ['build-less', L5 + '-092']];
const byId = id => unit.questions.find(x => x.id === id), bare = text => text.replace(/\s+/g, '');
const fits = p => p.evaluate(async () => {
  await Promise.race([Promise.allSettled(document.getAnimations().filter(a => a.effect.getComputedTiming().iterations < 99).map(a => a.finished)), new Promise(r => setTimeout(r, 3500))]);
  const out = [], W = innerWidth, seen = e => { const r = e.getBoundingClientRect(); return r.width && r.height ? r : null; };
  if (document.documentElement.scrollWidth > W) out.push('sideways ' + document.documentElement.scrollWidth);
  document.querySelectorAll('.play button:not([hidden]), .ap-figure, .aa svg, .lq img, .aa-board, .ap-caption, .lr figcaption, .dp-scene, .dp-caption, .dp-state, .lq-clock, .sa-tag, .sa-card b').forEach(e => { const r = seen(e); if (r && (r.left < -1 || r.right > W + 1)) out.push(`cut off: ${e.getAttribute('class')} ${r.left | 0} to ${r.right | 0}`); });
  document.querySelectorAll('.play button').forEach(e => { const r = seen(e); if (r && (r.width < 43.5 || r.height < 43.5)) out.push(`small: ${e.className} ${r.width | 0}x${r.height | 0}`); });
  const line = document.querySelector('.rep-line > b');
  if (line && line.getBoundingClientRect().width < 100) out.push('squeezed: ' + line.textContent);
  document.querySelectorAll('.lr, .lr p, .lever span, .ap-state, .ap-caption, .dp-name, .dp-caption, .af-head, .af-who, .sa-card b, .lq .ln').forEach(e => { if (e.clientWidth > 2 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push('spills: ' + e.className + ' ' + e.textContent.slice(0, 30)); });
  return out;
});

/* ---------- all 100 questions of each lesson ---------- */
for (const [size, lang] of [[[360, 640], 'ko'], [[1280, 800], 'en'], [[360, 640], 'en'], [[1280, 800], 'ko']]) for (const lesson of [L4, L5])
  for (let block = 0; block < 4; block++) await check(`all ${lesson} ${size.join('x')} ${lang}, questions ${block * 25 + 1} to ${block * 25 + 25}`, async () => {
    const p = await open({ size, lang, reduced: block % 2 === 1 }), types = {};
    for (const q of lessonOf(lesson).slice(block * 25, block * 25 + 25)) {
      await show(p, q.id);
      const z = await puzzle(p), kind = z.type + (q.scene ? ' ' + q.scene.kind : '');
      types[kind] = (types[kind] || 0) + 1;
      assert.equal(z.phase, 'pick', q.id);
      assert.ok(bare(await p.locator('.lq-text').innerText()).includes(bare(q.question[lang]).slice(0, 40)), q.id);
      await choose(p, z);
      await send(p);
      assert.equal((await puzzle(p)).phase, 'done', q.id);
      assert.ok(bare(await p.locator('.report').innerText()).includes(bare(q.explanation[lang])), q.id + ' explanation');
      assert.deepEqual(await fits(p), [], q.id);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
    return JSON.stringify(types);
  });

/* ---------- each kind of scene: wrong then right, and wrong twice ---------- */
// what may not be on the page before the answer is known
const SECRETS = '.sa-tag.right, .ap-card.right, .ap-figure:visible, .mp.right, .aa, .dp-word.right, .dp-scene.open, .dp-caption:visible, .dp-plate, .dp-wedge > *';
async function quiet(p, q, lang) {
  assert.equal(await p.locator(SECRETS).count(), 0, 'nothing is marked');
  const said = await p.evaluate(() => [...document.querySelectorAll('.play .sr, .play [aria-label], .report, #levertip')].map(e => e.textContent + ' ' + (e.getAttribute('aria-label') || '')).join(' | '));
  assert.ok(!bare(said).includes(bare(q.explanation[lang])), 'no explanation');
  if (q.door) assert.equal(await p.locator('.dp-leaf').evaluate(e => e.getAttribute('transform')), 'rotate(0)', 'the door is shut');
  if (q.scene) {
    const { kind } = q.scene;
    if (kind === 'guess') { assert.equal(await p.locator('.sa-n').count(), 0, 'no numbers'); assert.ok(await p.locator('.sa-legend').isHidden()); }
    if (['pick', 'off'].includes(kind)) assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.tw')).opacity), '0', 'no tower to see');
    if (kind === 'pick') assert.equal(await p.locator('.sa-tag.side').count(), 0, 'no names on the rim');
    if (!q.scene.readings) assert.doesNotMatch(await p.locator('.report').innerText() + await p.locator('#question .sr').innerText(), new RegExp(`(^|\\D)${(await puzzle(p)).answer.angle}°`));
  }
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
        await quiet(p, q, lang).catch(e => { if (n === 1) throw e; });
        await send(p);
        assert.equal((await puzzle(p)).phase, n === 2 ? 'collect' : 'pick');
        const said = bare(await p.locator('.report').innerText());
        assert.equal(said.includes(bare(q.explanation[lang])), n === 2, 'the explanation comes after the second miss');
        assert.deepEqual(await fits(p), [], `miss ${n}`);
        if (n === 1) await quiet(p, q, lang);
        else if (q.door) { assert.match(await p.locator('.dp-leaf').evaluate(e => e.getAttribute('transform')), new RegExp(`rotate\\(-${q.door.size}\\)`), 'the door stands open at the angle'); assert.ok(await p.locator('.dp-caption').isVisible()); }
        else if (q.scene) { assert.equal(await p.locator('.sa-tag.right').count(), 1); if (q.scene.kind === 'guess') assert.ok(await p.locator('.sa-n').count() > 14, 'the numbers are back'); }
      }
      const z = await puzzle(p);
      if (misses === 1 || (q.scene && !q.scene.readings)) await choose(p, z);
      await send(p);
      assert.equal((await puzzle(p)).phase, 'done');
      assert.deepEqual(await fits(p), [], 'done');
      if (q.reveal) assert.equal(await p.locator('.aa').count(), 1, 'the picture after the answer');
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

/* ---------- small screens, large text, less motion, keyboard, coming back ---------- */
for (const [size, css, lang] of [[[320, 568], '', 'ko'], [[320, 568], '', 'en'], [[320, 568], '', 'both'], [[844, 390], '', 'ko'], [[844, 390], '', 'en'], [[844, 390], '', 'both'], [[360, 640], '', 'both'], [[768, 1024], '', 'both'], [[320, 568], BIG, 'ko'], [[390, 844], BIG, 'en'], [[390, 844], BIG, 'both'], [[1280, 800], BIG, 'both']])
  for (const third of [0, 1, 2]) await check(`layout ${size.join('x')} ${css ? '200% text ' : ''}${lang}, part ${third + 1}`, async () => {
    const p = await open({ size, css, lang });
    for (const [name, id] of KINDS.filter((k, i) => i % 3 === third)) {
      await show(p, id);
      assert.deepEqual(await fits(p), [], name + ' before');
      for (const [n, what] of [[1, 'miss'], [2, 'two misses']]) {
        await choose(p, await puzzle(p), n);
        await send(p);
        assert.deepEqual(await fits(p), [], `${name} after ${what}`);
      }
      const z = await puzzle(p);
      if (z.question.scene && !z.question.scene.readings) await choose(p, z);
      await send(p);
      assert.deepEqual(await fits(p), [], name + ' done');
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

for (const css of ['', BIG]) await check(`QA-39 the labels beside an open door never touch each other, all 36 doors, both languages${css ? ', 200% text' : ''}`, async () => {
  const bad = [];
  for (const lang of ['ko', 'en']) {
    const p = await open({ lang, css, reduced: true });
    for (const q of lessonOf(L4).filter(q => q.door)) {
      await show(p, q.id);
      await choose(p, await puzzle(p));
      await send(p);
      const hits = await p.evaluate(() => {
        const box = [...document.querySelectorAll('.dp-labels rect')].map(e => e.getBoundingClientRect()), scene = document.querySelector('.dp-scene').getBoundingClientRect(), out = box.filter(b => b.left < scene.left || b.right > scene.right || b.top < scene.top).map(() => 'outside');
        box.forEach((a, i) => box.slice(i + 1).forEach(b => { if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) out.push('touch'); }));
        return out;
      });
      if (hits.length) bad.push(`${lang} ${q.id} ${hits}`);
    }
    await p.context().close();
  }
  assert.deepEqual(bad, []);
});

await check('small phone: all four words of the door, and all four angles to fire, can be seen above the lever', async () => {
  for (const lang of ['ko', 'en']) for (const id of [L4 + '-003', L4 + '-093', L4 + '-029', L5 + '-001']) {
    const p = await open({ lang });
    await show(p, id);
    await p.evaluate(() => { const b = document.querySelector('.lr-resume'); if (b) { b.remove(); dispatchEvent(new Event('resize')); } }); // the note only stands there after coming back
    await p.waitForTimeout(300);
    const [low, top] = await p.evaluate(() => [Math.max(...[...document.querySelectorAll('.dp-word, .sa-card')].map(e => e.getBoundingClientRect().bottom)), document.querySelector('button.lever').getBoundingClientRect().top]);
    assert.ok(low <= top + 1, `${id} ${lang}: ${low} > ${top}`);
    await p.context().close();
  }
});

await check('QA-24 picture above the moons: the "Four moons" button is there without scrolling', async () => {
  for (const lang of ['ko', 'both']) for (const id of ['081', '086', '092']) {
    const p = await open({ lang });
    await show(p, L4 + '-' + id);
    await p.waitForFunction(() => [...document.querySelectorAll('.lq img')].every(i => i.complete && i.naturalWidth));
    await p.waitForTimeout(60);
    const v = await p.evaluate(() => { const f = document.querySelector('.foot').getBoundingClientRect().top; return { needed: [...document.querySelectorAll('.mp-label')].every(m => m.getBoundingClientRect().bottom > f), shown: !document.querySelector('.moons-below').hidden }; });
    assert.equal(v.shown, v.needed, `${lang} ${id}`);
    await p.context().close();
  }
});

await check('A11Y-D04, D05: before the lever nothing moves, in both motion settings, also while she chooses', async () => {
  for (const reduced of [false, true]) for (const id of [L4 + '-001', L4 + '-053', L4 + '-029', L5 + '-001', L5 + '-018', L5 + '-081']) {
    const p = await open({ reduced, speed: 1 });
    await show(p, id);
    await p.waitForTimeout(900);
    const look = () => p.evaluate(() => [...document.querySelectorAll('.dp-back, .dp-front, .dp-port, .dp-guard, .sa-face, .sa-numbers, .sa-sling')].map(e => e.innerHTML.replace(/ (id|style)="[^"]*"/g, '') + e.getAttribute('transform')).join()), a = await look();
    await p.waitForTimeout(600);
    assert.equal(await look(), a, id);
    await choose(p, await puzzle(p));
    await p.waitForTimeout(400);
    if (id.includes('L4-0') && byId(id).door) assert.equal(await look(), a, id + ' chosen');
    await quiet(p, byId(id), 'ko');
    if (byId(id).door) assert.equal(await p.evaluate(() => document.querySelector('.dp-scene').getAnimations({ subtree: true }).filter(x => x.playState === 'running').length), 0);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

for (const third of [0, 1, 2]) await check(`A11Y-D05: less motion shows every ending without a running animation, part ${third + 1}`, async () => {
  const p = await open({ reduced: true, speed: 1 });
  for (const [name, id] of KINDS.filter((k, i) => i % 3 === third)) {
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

await check('A11Y-D02, D09: keys only. Arrows and numbers select, tried ones are skipped, only L or the lever sends', async () => {
  for (const [id, group] of [[L4 + '-003', '.dp-word'], [L4 + '-029', '.sa-card'], [L5 + '-055', '.ap-card']]) {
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
    const bad = await choose(p, await puzzle(p), 1, 'key');
    await send(p, 'key');
    assert.equal(await at(bad).getAttribute('aria-disabled'), 'true');
    assert.match(await at(bad).evaluate(e => (e.getAttribute('aria-label') || '') + e.textContent), /해 봤어요|빗나갔어요/);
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

await check('A11Y-B28: on a small phone the arrow keys bring the chosen word into view, clear of the bars', async () => {
  const p = await open({ size: [320, 568], lang: 'both' });
  await show(p, L4 + '-053');
  await p.locator('.dp-word').first().focus();
  for (let k = 0; k < 4; k++) {
    await p.keyboard.press('ArrowDown');
    await p.waitForTimeout(400);
    const [t, b, top, foot] = await p.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return [r.top, r.bottom, document.querySelector('header, .head')?.getBoundingClientRect().bottom || 0, document.querySelector('.foot').getBoundingClientRect().top]; });
    assert.ok(t >= top - 1 && b <= foot + 1, `${t} to ${b}, between ${top} and ${foot}`);
  }
  await p.context().close();
});

await check('A11Y-D06: a difference that goes past 180 is a normal miss with its own words, and the arm stops at 180', async () => {
  for (const lang of ['ko', 'en']) {
    const p = await open({ lang });
    await show(p, L5 + '-018');
    assert.equal(await p.locator('.sa-spin').getAttribute('aria-label'), JSON.parse(readFileSync(join(root, lang === 'ko' ? 'content.ko.json' : 'content.json'), 'utf8')).ui.offLabel);
    await p.locator('.sa-spin').focus();
    await p.keyboard.type('160');
    await send(p);
    assert.equal((await puzzle(p)).phase, 'pick');
    assert.match(await p.locator('.report').innerText(), /180°/);
    assert.deepEqual(await fits(p), []);
    await p.context().close();
  }
});

await check('read aloud: every kind before, after a miss and at the end, both languages; nothing early, no signs', async () => {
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
    const hear = async () => { await p.evaluate(() => { __spoke.length = 0; }); await p.locator('.read-btn').click(); const said = await p.evaluate(() => __spoke.join(' ')); assert.ok(said.length > 8); assert.doesNotMatch(said, /[①-④{}<>]|undefined|null/, said); return said; };
    for (const [name, id] of KINDS) {
      const q = byId(id), why = text => bare(text).slice(0, 14), z = async () => puzzle(p);
      await show(p, id);
      const before = await hear();
      if (q.scene && !q.scene.readings) { const own = before.split(/[?.]\s/).slice(-4).join(' '); assert.ok(!own.includes(`정답`) && !own.includes('answer is'), name); }
      if (q.scene?.kind === 'guess' || q.door) assert.doesNotMatch(before.replace(q.question[lang], ''), /정답|answer is/, name);
      await choose(p, await z(), 1);
      await send(p);
      const miss = await hear();
      if (q.scene?.kind === 'guess') assert.doesNotMatch(miss, new RegExp(`(^|\\D)${(await z()).answer.angle}\\D`), `${name}: ${miss}`);
      await choose(p, await z());
      await send(p);
      const end = await hear();
      assert.ok(end.length >= why(q.explanation[lang]).length, name);
    }
    await context.close();
  }
});

await check('coming back: a reload keeps the open question and what was tried, for a door, a card and a number', async () => {
  for (const id of [L4 + '-003', L4 + '-029', L5 + '-001', L5 + '-018', L5 + '-081']) for (const misses of [1, 2]) {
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
    if (misses === 1) await quiet(p, q, 'ko');
    else if (q.door) assert.ok(await p.locator('.dp-caption').isVisible());
    else assert.equal(await p.locator('.sa-tag.right').count(), 1);
    const z = await puzzle(p);
    if (misses === 1 || (q.scene && !q.scene.readings)) await choose(p, z);
    await send(p);
    assert.equal((await puzzle(p)).phase, 'done', id);
    assert.deepEqual(await fits(p), [], id);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

await check('a pause in the middle of the door stops it, and it goes on afterwards', async () => {
  const p = await open({ speed: 1 });
  await show(p, L4 + '-003');
  await choose(p, await puzzle(p));
  await p.locator('button.lever').click();
  await p.waitForTimeout(700);
  await p.keyboard.press('Escape');
  const turn = () => p.locator('.dp-leaf').evaluate(e => e.getAttribute('transform'));
  await p.waitForTimeout(150);
  const a = await turn();
  await p.waitForTimeout(500);
  assert.equal(await turn(), a);
  await p.keyboard.press('Escape');
  await landed(p, 1);
  assert.equal((await puzzle(p)).phase, 'done');
  await p.context().close();
});

for (const [lesson, size, lang] of [[L4, [360, 640], 'ko'], [L4, [1280, 800], 'en'], [L5, [360, 640], 'en'], [L5, [1280, 800], 'ko']]) await check(`a whole flight from the map to the end: ${lesson} ${size.join('x')} ${lang}`, async () => {
  const p = await open({ size, lang });
  await p.locator('.second button').click();
  await p.waitForFunction(() => __rr.screen === 'unit');
  assert.equal(await p.locator('.stop').count(), 8);
  await p.locator('.stop').nth(lesson === L4 ? 3 : 4).click();
  let moments = 0;
  for (let i = 0; i < 10; i++) {
    await p.waitForFunction(i => __rr.screen === 'moment' || (__rr.screen === 'play' && __rr.state.index === i && __rr.puzzle?.phase === 'pick'), i);
    if (await p.evaluate(() => __rr.screen) === 'moment') {
      moments++;
      if (SHOTS) { await p.waitForTimeout(700); await p.screenshot({ path: join(SHOTS, `${size[0]}-${lesson}-moment.png`) }); }
      assert.match(await p.locator('.moment').innerText(), lesson === L4 ? /허그비|Hugsby/ : /선장|Captain|captain/);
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
  assert.equal(kept.hugsby, lesson === L4 ? 4 : 32, 'Hugsby or the captain comes to the base');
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
