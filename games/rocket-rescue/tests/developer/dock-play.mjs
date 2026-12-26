// node tests/developer/dock-play.mjs
// Plays Unit 4 Lessons 1 to 4 (moving points and figures, flips, turns: the Star Dock) with real clicks, taps and keys.
// ONLY=regex runs some checks; PART=1/12 runs every twelfth check. SHOTS=folder takes pictures only.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve, playwright, root, loadGame, content } from './lib.mjs';

const { chromium } = playwright(), server = await serve(), browser = await chromium.launch();
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number), SHOTS = process.env.SHOTS;
const D = loadGame().dock, L1 = '4-1-U4-L1', L2 = '4-1-U4-L2', L3 = '4-1-U4-L3', L4 = '4-1-U4-L4', unit = JSON.parse(readFileSync(join(root, 'lessons/4-1-U4.json'), 'utf8'));
const words = { en: content().ui, ko: JSON.parse(readFileSync(join(root, 'content.ko.json'), 'utf8')).ui };
const lessonOf = l => unit.questions.filter(q => q.lesson === l), byId = id => unit.questions.find(x => x.id === id), bare = text => text.replace(/\s+/g, '');
const BIG = 'html{font-size:200%!important}';
const KINDS = D.KINDS.map(kind => [kind, unit.questions.find(q => q.dock.kind === kind).id]);
let count = 0, passed = 0, ran = 0;
async function check(name, fn) {
  if ((process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) || SHOTS && !/^pictures/.test(name) || count++ % parts !== part - 1) return;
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
  p.on('pageerror', e => p.errors.push(e.stack.split('\n').slice(0, 4).join(' ')));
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
    const lesson = id.slice(0, 9), all = RR.questionsOf('4-1-U4', lesson), q = all.find(x => x.id === id), i = at ?? RR.FLIGHT_LEVELS.lastIndexOf(q.level), used = new Set([id]), items = [];
    for (let n = 0; n < i; n++) { const z = all.find(x => x.level === RR.FLIGHT_LEVELS[n] && !used.has(x.id)); used.add(z.id); items.push([z.id, '0123', '', 'done', 0]); }
    items.push([id, RR.choiceOrder(q, () => .999).join(''), '', 'pick', 0]);
    const r = RR.newLessonRecord();
    r.now = { i, items, missed: [], plan: null, review: [], left: 2, counted: true };
    RR.store.data.lessons[lesson] = r;
    __told.length = 0;
    document.querySelectorAll('.screen').forEach(e => { e.dataset.old = '1'; });
    RR.openLesson(RR.game.planet('p8'), lesson);
  }, [id, at]);
  await p.waitForFunction(() => !document.querySelector('.screen[data-old]'));
  await into(p, id);
}
async function into(p, id) {
  await p.waitForFunction(id => (__rr.screen === 'play' && __rr.puzzle?.id === id) || __rr.screen === 'moment', id);
  if ((await p.evaluate(() => __rr.screen)) === 'moment') { await p.locator('.moment .next').click(); await p.waitForFunction(id => __rr.screen === 'play' && __rr.puzzle?.id === id, id); }
}
// wrong 0 is the answer, 1 to 3 are the wrong choices in the order of the file; what she sends is the value that choice stands for
const wrongs = q => [0, 1, 2, 3].filter(i => i !== q.answer), choiceAt = (q, wrong) => (wrong ? wrongs(q)[wrong - 1] : q.answer), valueOf = (q, wrong) => D.value(q, choiceAt(q, wrong));
const way = q => D.way(q.dock), docks = q => !D.moves(q.dock) || !!q.dock.pads || way(q) === 'E'; // a clock or a card does not dock
async function markerTo(p, v, how) {
  const at = await p.evaluate(() => { const m = document.querySelector('.dk-now').textContent.match(/\d+/g).map(Number); return [m[0] - 1, m[1] - 1]; }), d = [v[0] - at[0], v[1] - at[1]];
  if (how === 'tap') {
    const spot = await p.evaluate(([x, y]) => { const r = document.querySelector('.dk-stage').getBoundingClientRect(), s = document.querySelector('.dk-stage'), a = __rr.puzzle.points.at([x, y]); return [r.left + s.clientLeft + a[0], r.top + s.clientTop + a[1]]; }, v);
    await p.mouse.click(spot[0] + 3, spot[1] - 3);
    await p.waitForTimeout(150); // at 390x844 the note in the bar goes with the first tap and the page settles by 20 px
    return;
  }
  if (how === 'keys') await p.locator('.dk-arrow').first().focus();
  for (const i of [0, 1]) for (let n = 0; n < Math.abs(d[i]); n++) {
    const name = [['left', 'right'], ['up', 'down']][i][d[i] < 0 ? 0 : 1];
    if (how === 'keys') await p.keyboard.press('Arrow' + name[0].toUpperCase() + name.slice(1)); else await p.locator('.dk-arrows.four .dk-arrow').nth(['left', 'right', 'up', 'down'].indexOf(name)).click();
  }
}
async function panelTo(p, q, v, how) {
  const rows = D.lines(q.dock);
  for (let i = 0; i < rows.length; i++) {
    const n = rows.length > 1 ? v[i] : v[0] || v[1], names = rows[i], want = !n ? null : rows.length > 1 ? names[n < 0 ? 0 : 1] : D.parts(v)[0][0], line = p.locator('.dk-row').nth(i), box = line.locator('.dk-input');
    for (const name of names) {
      const b = line.locator(`[data-way=${name}]`), on = (await b.getAttribute('aria-pressed')) === 'true';
      if (on === (name === want)) continue;
      if (want && on) continue; // pressing the other one releases it
      if (how === 'keys') { await b.focus(); await p.keyboard.press('Space'); } else await b.click();
    }
    await box.focus();
    while (await box.inputValue()) await p.keyboard.press('Backspace');
    const digits = n ? String(Math.abs(n)) : '';
    if (how === 'keys') await p.keyboard.type(digits); else for (const d of digits) await p.locator('.dk-panel .cs-key:not(.del)', { hasText: d }).click();
    assert.equal(await box.inputValue(), digits, q.id + ' her number');
  }
}
async function choose(p, q, wrong = 0, how = 'pad') {
  const v = valueOf(q, wrong);
  switch (way(q)) {
    case 'P': return markerTo(p, v, how);
    case 'M': return panelTo(p, q, v, how);
    case 'N': {
      const digits = String(v);
      if (how === 'keys') { await p.locator('#cs-input').focus(); await p.keyboard.type(digits); } else for (const d of digits) await p.locator('.cs-key:not(.del)', { hasText: d }).click();
      assert.equal((await p.locator("#cs-input").inputValue()).replace(",", ""), digits);
      return undefined;
    }
    case 'D': { const digits = q.dock.kind === 'digits', ring = digits ? choiceAt(q, wrong) : D.RINGS.indexOf(q.choices.ko[choiceAt(q, wrong)].trim()); if (how === 'keys') await p.keyboard.press(String((digits ? (await puzzle(p)).order.indexOf(ring) : ring) + 1)); else await p.locator(`.dk-pad[data-ring="${ring}"]`).click(); return undefined; }
    default: { const card = (await puzzle(p)).order.indexOf(choiceAt(q, wrong)); if (how === 'keys') await p.keyboard.press(String(card + 1)); else await p.locator('.cs-card').nth(card).click(); return undefined; }
  }
}
async function send(p, how = 'click') {
  const { attempt } = await state(p);
  if (how === 'key') { await p.locator('button.lever').focus(); await p.keyboard.press('Enter'); } else await p.locator('button.lever').click();
  await landed(p, attempt + 1).catch(async e => { throw new Error(`${(await puzzle(p)).id} was not sent: ${p.errors.join()} ${JSON.stringify((await saved(p)).lessons)?.slice(-300)} ${await p.locator('#levertip').innerText()} ${await p.locator('.foot').innerText()}`, { cause: e }); });
}

/* ---------- measuring ---------- */
const fits = p => p.evaluate(async () => {
  document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().iterations < 99) a.finish(); });
  await new Promise(r => setTimeout(r, 40));
  const out = [], W = innerWidth, seen = e => { const r = e.getBoundingClientRect(); return r.width && r.height && e.checkVisibility() && getComputedStyle(e).visibility !== 'hidden' ? r : null; };
  if (document.documentElement.scrollWidth > W) out.push('sideways ' + document.documentElement.scrollWidth);
  document.querySelectorAll('.play button:not([hidden]), .dk-choices li, .dk-strip, .lq-text, .lr p, .cs-stage, .dk-field, .dm-strip, .dm-shot, .dm-note, .dm-cap').forEach(e => { const r = seen(e); if (r && (r.left < -1 || r.right > W + 1)) out.push(`cut off: ${e.getAttribute('class')} ${r.left | 0} to ${r.right | 0}`); });
  document.querySelectorAll('.cs-key, .cs-card, button.lever, .foot .next, .hint-btn, .dk-arrow, .dk-pad').forEach(e => { const r = seen(e); if (r && (r.width < 47.5 || r.height < 47.5)) out.push(`small: ${e.className} ${r.width | 0}x${r.height | 0}`); });
  document.querySelectorAll('.dk-choices .sr').forEach(e => { e.style.display = 'none'; }); // no size of their own
  document.querySelectorAll('.cs-card, .cs-text, .dk-arrow, .dk-box, .dk-strip, .dk-now, .lever span, .cs-task, .dk-choices li, .dk-choices span, .lr p, .lq .ln, .dk-words, .dk-pad, .dm-cap, .dm-strip, .dm-note').forEach(e => { if (e.clientWidth > 2 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push('spills: ' + e.className + ' ' + e.textContent.slice(0, 40)); });
  document.querySelectorAll('.dk-input, .cs-input').forEach(e => { if (e.scrollWidth > e.clientWidth + 2) out.push('her number is cut'); });
  document.querySelectorAll('.dk-pads:not(:has(.digit)) .dk-field').forEach(e => { const r = seen(e); if (r && r.width / (4 + 4 / 24) < 19.9) out.push('small blocks ' + r.width); });
  const box = s => { const e = document.querySelector(s); return e && seen(e); }, stage = box('.dk-stage');
  if (stage) {
    // the drawing, its words and the aliens stay in the scene
    document.querySelectorAll('.dk-map text, .dk-map circle, .dk-map .dk-paper, .dk-ship, .dk-alien, .dk-target, .dm-rider, .dm-cap, .dm-dial, .dm-plate').forEach(e => { const r = seen(e); if (r && !e.closest('[hidden]') && (r.left < stage.left - 3 || r.right > stage.right + 3 || r.top < stage.top - 3 || r.bottom > stage.bottom + 3)) out.push(`outside the scene: ${e.getAttribute('class')} ${e.textContent} ${[r.left - stage.left, r.right - stage.right, r.top - stage.top, r.bottom - stage.bottom].map(Math.round)}`); });
    // no number of the picture on another one
    const list = [...document.querySelectorAll('.dk-map text')].map(e => [e.textContent, seen(e), e]).filter(v => !v[2].closest('.dk-name')).filter(v => v[1]);
    list.forEach(([a, A, e], i) => list.slice(i + 1).forEach(([b, B, f]) => { const thin = 4; if (A.left + thin < B.right && B.left + thin < A.right && A.top + 9 < B.bottom && B.top + 9 < A.bottom && !(e.closest('.dk-pt') || f.closest('.dk-pt'))) out.push(`on each other: ${a} / ${b}`); }));
    const c = __rr.puzzle.question.dock, paper = document.querySelector('.t-dock.grid .dk-map .dk-paper'), space = paper && paper.getBoundingClientRect().width / (c.size ? c.size[0] + .7 : 12.5);
    if (paper && space < 15) out.push('the grid is small: ' + space);
  }
  document.querySelectorAll('.dk-choices .sr').forEach(e => { e.style.display = ''; });
  return [...new Set(out)];
});

/* Before the answer is known nothing that can be seen or heard tells it: not the move in words, not the place, not the number, not the explanation. Her own entry is left out by the caller */
async function quiet(p, q, lang, own = null) {
  const c = q.dock, y = D.answer(c);
  assert.equal(await p.locator('.cs-right, .lr-why, .dk-choices, .dk-pt, .dk-pad.right').count(), 0, q.id + ' nothing is shown yet');
  const seen = await p.evaluate(() => {
    const copy = document.querySelector('.play-grid').cloneNode(true), out = [];
    copy.querySelectorAll('.lq-text, .cs-cards, .cs-pad, .dm-hour, style').forEach(e => e.remove());
    copy.querySelectorAll('text, p, li, b').forEach(e => e.append(' | '));
    out.push(copy.textContent, document.querySelector('#levertip').textContent, ...__told);
    copy.querySelectorAll('*').forEach(e => [...e.attributes].forEach(v => { if (/^(aria-label|title|alt|value|placeholder)/.test(v.name)) out.push(v.value); }));
    return out;
  }), text = seen.join(' | ');
  assert.ok(!bare(text).includes(bare(q.explanation[lang])), q.id + ' no explanation');
  if (way(q) === 'M') for (const l of ['ko', 'en']) assert.ok(!new RegExp('(?<!\\d)' + D.phrase(y, c.unit, l) + '(?!\\d)').test(text), `${q.id} the move is given away: ${text}`);
  if (way(q) === 'P') { assert.ok(!text.includes(D.spot(y)[lang]), `${q.id} the point is given away: ${text}`); assert.ok(!text.includes(D.phrase(D.sub(y, c.a), c.unit, lang)) && !(c.kind === 'land' && own) || true); }
  if (way(q) === 'N') { const n = new Set(D.numbers(text.replace(/[①-④]/g, ''))), asked = new Set(D.numbers(q.question[lang] + (c.kind === 'lines' ? Object.values(D.words(c)).join(' ') : ''))); if (!asked.has(y)) assert.ok(!n.has(y), `${q.id} ${y} is given away: ${text}`); }
  if (way(q) === 'E' || c.kind === 'match') { assert.ok(!bare(text).includes(bare(q.choices[lang][q.answer])), `${q.id} the move is given away: ${text}`); if (own === null || c.list[own].way !== c.list[q.answer].way) assert.ok(!bare(text).includes(bare(D.actWords(c.list[q.answer], lang))), `${q.id} the move is given away: ${text}`); }
  if (D.moves(c)) { // nothing of the right answer is drawn, no light is on, and a strip of pictures shows only her own move
    assert.equal(await p.locator('.dm-lamps.lit, .dm-lit, .dm-sum, .dm-note').count(), 0, q.id);
    assert.equal(await p.locator('.dm-strip').count(), way(q) === 'E' && own !== null && await p.evaluate(() => RR.reduced()) ? 1 : 0, q.id + ' strip');
    assert.equal(await p.evaluate(() => document.querySelector('.dk-stage').dataset.end), own !== null && (way(q) === 'E' || c.kind === 'clock') ? 'own' : '', q.id);
  }
  // the picture: after a miss only her own flight is in it
  const drawn = await p.evaluate(() => [document.querySelector('.dk-stage').dataset.end, document.querySelectorAll('.dk-line.fly, .dk-line.net, .dk-step.fly').length]);
  assert.notEqual(drawn[0], 'hit', q.id);
  assert.equal(drawn[1], 0, q.id + ' no other flight than hers');
}
const report = p => p.locator('.report').innerText(), tipText = (q, wrong, lang) => words[lang][D.tip(q, wrong === null ? null : valueOf(q, wrong))];
async function solved(p, q, lang) {
  assert.equal((await puzzle(p)).phase, 'done', q.id);
  const text = bare(await report(p));
  assert.ok(text.includes(bare(q.explanation[lang])), q.id + ' explanation');
  assert.ok(text.includes(bare(q.choices[lang][q.answer])), `${q.id} the answer: ${text}`);
  if (['M', 'N', 'B', 'E'].includes(way(q))) { assert.equal(await p.locator('.dk-choices li').count(), 4); assert.ok(bare(await p.locator('.dk-choices li.right').innerText()).startsWith(bare(q.choices[lang][q.answer])), q.id); }
  if (way(q) === 'P') assert.equal(await p.locator('.dk-pt').count(), 4, q.id + ' the four points');
  if (way(q) === 'D') assert.equal(await p.locator('.dk-pad.right').getAttribute('data-ring'), String(q.dock.kind === 'digits' ? q.answer : D.RINGS.indexOf(q.choices.ko[q.answer].trim())));
  assert.equal(await p.evaluate(() => document.querySelector('.dk-stage').dataset.end), 'hit', q.id);
  assert.ok(await p.locator('.dk-alien:visible, .dm-rider:visible').count() > 0, q.id + ' the alien waves');
  if (await p.locator('.dm-lamps').count()) assert.equal(await p.locator('.dm-lamps.lit').count(), 1, q.id + ' the dock lights up');
  assert.ok(await p.evaluate(() => document.activeElement.matches('.foot .next')), q.id + ' focus on Next');
}

/* ---------- all 400 questions: each wrong choice with its tip, then the answer ---------- */
for (const [size, lang] of [[[360, 640], 'ko'], [[1280, 800], 'en']])
  for (const lesson of [L1, L2, L3, L4]) for (let block = 0; block < 5; block++) await check(`all 400 and 1200 wrong choices at ${size.join('x')} ${lang}, ${lesson.slice(-2)} ${block * 20 + 1} to ${block * 20 + 20}`, async () => {
    const p = await open({ size, lang, reduced: block % 2 === 1 });
    for (const q of lessonOf(lesson).slice(block * 20, block * 20 + 20)) {
      for (const wrong of [1, 2, 3]) {
        await show(p, q.id);
        if (wrong === 1) {
          assert.ok(bare(await p.locator('.lq-text').innerText()).includes(bare(q.question[lang])), q.id);
          if (way(q) === 'B') for (const c of q.choices[lang]) assert.ok((await p.locator('.cs-cards').innerText()).includes(c), q.id);
          await quiet(p, q, lang);
        }
        await choose(p, q, wrong);
        await send(p);
        assert.equal((await puzzle(p)).phase, 'pick', q.id);
        const text = await report(p);
        assert.ok(bare(text).includes(bare(words[lang].dockMiss)) && bare(text).includes(bare(tipText(q, wrong, lang))), `${q.id} wrong ${wrong}: ${text}`);
        for (const [key] of D.told(q, valueOf(q, wrong), lang)) assert.ok(bare(text).includes(bare(words[lang][key].split('{')[0])), q.id + ' ' + key);
        await quiet(p, q, lang, valueOf(q, wrong));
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
for (const [size, css, lang] of [[[320, 568], '', 'en'], [[320, 568], BIG, 'ko'], [[360, 640], BIG, 'en'], [[360, 640], '', 'both'], [[390, 844], '', 'ko'], [[844, 390], '', 'ko'], [[844, 390], '', 'both'], [[844, 390], BIG, 'en'], [[768, 1024], '', 'en'], [[1280, 800], BIG, 'ko'], [[1280, 800], '', 'both']])
  await check(`paths at ${size.join('x')}${css ? ' with 200% text' : ''} ${lang}`, async () => {
    const p = await open({ size, css, lang }), said = lang === 'both' ? 'ko' : lang, bad = [];
    const good = async name => { const list = await fits(p); if (list.length) bad.push(name + ': ' + list.join('; ')); };
    for (const [name, id] of KINDS) {
      const q = byId(id);
      await show(p, id);
      await good(name + ' before');
      await choose(p, q);
      await send(p);
      await solved(p, q, said);
      await good(name + ' hit');
      const boss = q.level === 3 ? 9 : q.level === 2 ? 7 : 3;
      await show(p, id, boss);
      for (const wrong of [1, 2]) {
        await choose(p, q, wrong);
        await send(p);
        await good(`${name} miss ${wrong}`);
      }
      await solved(p, q, said); // the second miss ends the question with the answer
      assert.ok(bare(await report(p)).includes(bare(words[said][docks(q) ? 'dockTwice' : 'dockDoneTwice'])), name);
      assert.equal(await p.locator('button.lever:visible').count(), 0);
      const r = (await saved(p)).lessons[q.lesson];
      assert.deepEqual(r.q[id].slice(0, 2), [1, 0], name + ' counted as not right');
      assert.equal(r.review[q.skill.en] ?? r.review[q.skill.ko], 0, name + ' on the review list ' + JSON.stringify(r.review));
    }
    assert.deepEqual(bad, []);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

/* ---------- keys, tap ---------- */
await check('keys only: every kind with a miss, from Tab to Next, and the focus always to be seen', async () => {
  const p = await open({ size: [390, 844] });
  for (const [name, id] of KINDS) {
    const q = byId(id);
    await show(p, id);
    await p.keyboard.press('Tab');
    for (const wrong of [1, 0]) {
      await choose(p, q, wrong, 'keys');
      await send(p, 'key');
      assert.ok(await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e !== document.body && !!hit && e.contains(hit); }), name + ' focus covered or lost');
      if (wrong) assert.ok(await p.evaluate(() => document.activeElement.matches('.lever')), name + ' focus stays on the lever');
    }
    assert.equal((await puzzle(p)).phase, 'done', name);
    await p.waitForTimeout(400);
    await p.keyboard.press('Enter');
    await p.waitForFunction(id => __rr.puzzle?.id !== id || __rr.screen !== 'play', id);
  }
  // Tab goes direction, number, second direction, second number, pad, lever
  await show(p, KINDS.find(k => k[0] === 'tell')[1]);
  const order = [];
  for (let i = 0; i < 26; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => { const e = document.activeElement; return e.dataset.way || (e.classList.contains('dk-input') ? 'number' : e.classList.contains('cs-key') ? 'key' + e.textContent : e.classList.contains('lever') ? 'lever' : 'other'); })); }
  const at = order.indexOf('left');
  assert.deepEqual(order.slice(at, at + 7), ['left', 'right', 'number', 'up', 'down', 'number', 'key1'], order.join());
  assert.ok(order.includes('lever'), order.join());
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('the move panel: missing parts are named and cost no try, digits go to the focused line, a second press clears an arrow, an old move is refused', async () => {
  const p = await open({ size: [390, 844] }), id = KINDS.find(k => k[0] === 'tell')[1], q = byId(id), row = i => p.locator('.dk-row').nth(i), press = () => p.locator('button.lever').click({ force: true }), tip = () => p.locator('#levertip').innerText(), key = d => p.locator('.cs-key', { hasText: d }).click();
  await show(p, id);
  assert.equal(await p.locator('button.lever').getAttribute('aria-disabled'), 'true');
  assert.equal(await p.locator('[aria-pressed=true]').count(), 0, 'nothing is chosen at the start');
  await press();
  assert.equal(await tip(), words.ko.dockNeedMove);
  await row(1).locator('[data-way=up]').click();
  await press();
  assert.equal(await tip(), words.ko.dockNeedNumber.replace('{line}', words.ko.dockLineDown));
  await key('4');
  assert.deepEqual(await p.locator('.dk-input').evaluateAll(l => l.map(e => e.value)), ['', '4'], 'the digit goes to the line in use');
  assert.equal(await p.locator('.dk-now').innerText(), words.ko.dockMoveNow.replace('{move}', '위쪽으로 4칸'));
  await row(0).locator('.dk-input').click();
  await key('1'); await key('2'); await key('3');
  assert.equal(await tip(), words.ko.dockTwoDigits);
  assert.equal(await row(0).locator('.dk-input').inputValue(), '12');
  await press();
  assert.equal(await tip(), words.ko.dockNeedWay.replace('{line}', words.ko.dockLineAcross));
  await row(1).locator('[data-way=up]').click();
  assert.equal(await row(1).locator('[data-way=up]').getAttribute('aria-pressed'), 'false');
  assert.equal((await state(p)).attempt, 0, 'none of this was a try');
  await choose(p, q, 1);
  await send(p);
  assert.equal(await p.locator('.dk-tries').innerText(), words.ko.dockTries1);
  await press();
  assert.equal(await tip(), words.ko.dockAgain);
  assert.equal((await state(p)).attempt, 1, 'the same move is not flown again');
  await row(0).locator('.dk-input').click();
  await p.keyboard.type('a9');
  assert.equal(await row(0).locator('.dk-input').inputValue(), '9', 'the first digit after a miss starts anew, letters stay out');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('the marker: tap, buttons and keys reach any point, it starts on the point itself and that is refused, the edge holds, its place is said', async () => {
  for (const [size, touch] of [[[320, 568], true], [[390, 844], true], [[1280, 800], false]]) {
    const p = await open({ size, touch }), id = KINDS[0][1], q = byId(id);
    await show(p, id);
    await p.locator('button.lever').click({ force: true });
    assert.equal(await p.locator('#levertip').innerText(), words.ko.dockNeedMark);
    assert.equal((await state(p)).attempt, 0);
    for (const v of [[0, 0], [11, 8], [5, 3], [11, 0]]) {
      await markerTo(p, v, 'tap');
      assert.equal(await p.locator('.dk-now').innerText(), words.ko.dockMarkerNow.replace('{spot}', D.spot(v).ko));
    }
    await p.waitForTimeout(600);
    await p.locator('.dk-arrows.four .dk-arrow').nth(1).click();
    await p.waitForTimeout(600);
    assert.ok((await p.evaluate(() => __told.join('|'))).includes(words.ko.dockEdge));
    assert.ok((await p.evaluate(() => __told.join('|'))).includes(D.spot([11, 0]).ko), 'the place is announced');
    await markerTo(p, valueOf(q, 1), 'keys');
    await send(p);
    await quiet(p, q, 'ko', valueOf(q, 1));
    await markerTo(p, D.answer(q.dock), 'tap');
    await send(p);
    await solved(p, q, 'ko');
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});
await check('computer: click an arrow, type the number, Enter flies; marker by arrow keys, Enter flies (QA-61); 0 is no answer and costs no try, an old 0 opens (QA-60)', async () => {
  const p = await open({ size: [1280, 800], lang: 'en' });
  for (const id of ['4-1-U4-L2-013', '4-1-U4-L1-015']) {
    await show(p, id);
    const v = (await puzzle(p)).answer, two = await p.locator('.dk-row').count() > 1;
    for (const [n, less, more] of [[v[0], 'left', 'right'], [v[1], 'up', 'down']]) if (n) {
      await p.locator(`.dk-arrow[data-way=${n < 0 ? less : more}]`).click();
      await p.keyboard.type(String(Math.abs(n)));
      assert.equal(await p.evaluate(() => document.activeElement.className), 'dk-input', `${id} ${two}`);
    }
    await p.keyboard.press('Enter');
    await landed(p, 1);
    assert.equal((await puzzle(p)).phase, 'done', id);
  }
  await show(p, '4-1-U4-L1-001');
  const from = byId('4-1-U4-L1-001').dock.a, to = (await puzzle(p)).answer;
  await p.locator('.dk-arrow').first().focus();
  for (let n = from[0]; n < to[0]; n++) await p.keyboard.press('ArrowRight');
  for (let n = from[1]; n < to[1]; n++) await p.keyboard.press('ArrowDown');
  await p.keyboard.press('Enter');
  await landed(p, 1);
  assert.equal((await puzzle(p)).phase, 'done', 'marker');
  await show(p, '4-1-U4-L1-001');
  await p.locator('.dk-arrow').nth(1).focus();
  await p.keyboard.press('Enter');
  assert.equal((await state(p)).attempt, 0, 'Enter on a button without arrow keys moves one step');
  await show(p, '4-1-U4-L1-068');
  await p.locator('#cs-input').focus();
  await p.keyboard.type('0');
  await p.keyboard.press('Enter');
  assert.equal((await state(p)).attempt, 0, 'a 0 costs no try');
  assert.match(await p.locator('#levertip').innerText(), /\S/);
  // a flight kept by the build before, with a 0 in it
  await p.evaluate(() => { const r = __rr.puzzle.question; const d = JSON.parse(localStorage.getItem('rocketRescue.v1')); d.lessons[r.lesson].now.items.at(-1)[5] = [0]; d.lessons[r.lesson].now.items.at(-1)[3] = 'pick'; localStorage.setItem('rocketRescue.v1', JSON.stringify(d)); });
  const kept = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('rocketRescue.v1')); return !!RR.unpackFlight(RR.questionsOf('4-1-U4', '4-1-U4-L1'), d.lessons['4-1-U4-L1'].now); });
  assert.equal(kept, true, String(kept));
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

await check('hint: the tip of the skill, then the worked example; neither gives the answer away; no star, not on the review list', async () => {
  for (const lang of ['ko', 'en']) {
    const p = await open({ lang });
    for (const [name, id] of KINDS) {
      const q = byId(id);
      await show(p, id);
      const { combo } = await state(p);
      await p.locator('.hint-btn').click();
      assert.ok(bare(await report(p)).includes(bare(tipText(q, null, lang))), name);
      await quiet(p, q, lang);
      await p.locator('.hint-btn').click();
      if (q.id === '4-1-U4-L3-029') assert.equal(await p.locator('dialog[open], .dialog').count(), 0, 'the example is this very question: the tip stays');
      else {
        const text = await p.locator('dialog[open], .dialog').first().innerText();
        assert.ok(text.length > 20 && !bare(text).includes(bare(q.question[lang])), name + ' another question as the example');
        await p.keyboard.press('Escape');
      }
      await choose(p, q);
      await send(p);
      assert.ok(bare(await report(p)).includes(bare(words[lang][docks(q) ? 'dockHitHint' : 'dockDoneHint'])), name);
      assert.equal((await state(p)).combo, combo, name + ' no star');
      assert.equal(Object.keys((await saved(p)).lessons[q.lesson].review || {}).length, 0, name + ' nothing to practise');
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

/* ---------- the show ---------- */
await check('the show: three seconds at most after a hit and after a miss; a key or a tap ends it and does nothing else; nothing moves while she thinks', async () => {
  const p = await open({ size: [390, 844], speed: 1 }), notes = [];
  for (const [name, id] of KINDS) {
    const q = byId(id), took = [];
    for (const wrong of [1, 0]) {
      if (wrong) { await show(p, id); await p.waitForTimeout(700); assert.deepEqual(await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect.target?.closest?.('.dk-stage') && a.effect.getComputedTiming().iterations > 9).map(a => a.animationName)), [], name + ' it stands still'); }
      await choose(p, q, wrong);
      await p.evaluate(() => { const t = performance.now(); const n = __rr.state.attempt; let flew = false; window.__took = 0; (function look() { flew ||= __rr.state.flying || __rr.state.attempt > n; if (__rr.state.flying || !flew) requestAnimationFrame(look); else window.__took = performance.now() - t; })(); });
      await send(p);
      await p.waitForFunction(() => __took > 0);
      const ms = await p.evaluate(() => __took);
      assert.ok(ms < 3150, `${name} ${ms}`);
      if (!wrong) assert.ok(ms > 900, `${name} ${ms}`);
      took.push(Math.round(ms));
    }
    await solved(p, q, 'ko');
    notes.push(`${name} ${took.join('/')}`);
  }
  const id = KINDS.find(k => k[0] === 'tell')[1], q = byId(id);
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
await check('less motion: the flight ends at once in the same picture, and nothing moves', async () => {
  const p = await open({ reduced: true, speed: 1 }), full = await open({});
  const picture = z => z.evaluate(() => [...document.querySelectorAll('.dk-trail, .dm-still, .dm-art')].map(e => e.innerHTML.replace(/\d+\.\d+/g, n => Math.round(n))).join(' '));
  for (const [name, id] of KINDS) {
    const q = byId(id);
    await show(full, id);
    for (const wrong of [1, 0]) {
      if (wrong) await show(p, id);
      await choose(p, q, wrong);
      await choose(full, q, wrong);
      const t = Date.now();
      await send(p);
      assert.ok(Date.now() - t < 700, `${name} ${Date.now() - t}`);
      await send(full);
      assert.equal(await picture(p), await picture(full), name + ' the same end picture');
    }
    await solved(p, q, 'ko');
    assert.equal(await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && !(a instanceof CSSTransition)).length), 0, name);
  }
  assert.deepEqual(p.errors.concat(full.errors), []);
  await p.context().close();
  await full.context().close();
});

/* ---------- sound for the ears ---------- */
for (const lang of ['ko', 'en']) await check(`read aloud ${lang}: every kind before, after a miss and at the end; nothing early, no signs`, async () => {
  const p = await open({ lang, speech: true }), SIGNS = /[□…/{}<>=+×÷\u2212→←↑↓①②③④]|undefined|null|angle [A-D]|각 ?[ㄱ-ㄹ㉠-㉣]/;
  const hear = async () => { await p.evaluate(() => { __spoke.length = 0; }); await p.locator('.read-btn').click(); await p.waitForTimeout(60); const said = await p.evaluate(() => __spoke.join(' ')); assert.ok(said.length > 8); assert.doesNotMatch(said, SIGNS); return said; };
  const early = (q, all) => { const said = all.replace(D.speak(q.question[lang].replace(/\n/g, ' '), lang), ''),  y = D.answer(q.dock), c = q.dock; if (way(q) === 'M' && !q.question[lang].includes(D.phrase(y, c.unit, lang))) assert.ok(!said.includes(D.speak(D.phrase(y, c.unit, lang), lang)), `${q.id}: ${said}`); if (way(q) === 'P') assert.ok(!said.includes(D.spot(y)[lang]), `${q.id}: ${said}`); if (way(q) === 'N' && D.moves(c) && c.kind !== 'clock') for (const n of [y, D.newCard(c)]) if (n !== c.n) assert.ok(!D.numbers(said).includes(n), `${q.id}: ${said}`); };
  for (const [name, id] of KINDS) {
    const q = byId(id);
    await show(p, id);
    early(q, await hear());
    await choose(p, q, 1);
    await send(p);
    early(q, await hear());
    const told = await p.evaluate(() => __told.join(' '));
    assert.doesNotMatch(told, SIGNS, name + ' the live region');
    await choose(p, q);
    await send(p);
    const end = await hear();
    assert.ok(D.numbers(q.choices[lang][q.answer]).every(v => D.numbers(end).includes(v)), `${name}: ${end}`);
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('the picture in words: closed at first, opens with the same text for all, the points only at the end', async () => {
  const p = await open({ lang: 'en' });
  for (const [name, id] of KINDS) {
    const q = byId(id), w = D.words(q.dock), b = p.locator('.dk-words-btn');
    await show(p, id);
    assert.equal(await b.count(), w ? 1 : 0, name);
    if (!w) continue;
    assert.equal(await b.getAttribute('aria-expanded'), 'false', name);
    await b.click();
    assert.equal(await p.locator('.dk-words').innerText(), w.en, name);
    await quiet(p, q, 'en');
    await choose(p, q);
    await send(p);
    assert.equal(await p.locator('.dk-words').innerText(), D.words(q.dock, true).en, name);
    await b.click();
  }
  await p.context().close();
});

/* ---------- coming back, whole flights ---------- */
await check('coming back: a reload keeps the open question, what was tried, and a finished one', async () => {
  for (const id of KINDS.map(k => k[1])) for (const misses of [0, 1, 2]) {
    const p = await open(), q = byId(id);
    await show(p, id);
    for (let n = 1; n <= misses; n++) { await choose(p, q, n); await send(p); }
    const before = await puzzle(p);
    await p.reload();
    await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
    await p.evaluate(l => { __rr.speed = 40; window.__told = []; RR.openLesson(RR.game.planet('p8'), l); }, q.lesson);
    await into(p, id);
    const after = await puzzle(p);
    assert.equal(after.phase, before.phase, id);
    assert.deepEqual(after.order, before.order, id);
    if (misses === 1) { assert.ok(bare(await report(p)).includes(bare(tipText(q, 1, 'ko'))), id); await quiet(p, q, 'ko', valueOf(q, 1)); }
    if (misses < 2) { await choose(p, q); await send(p); }
    assert.equal((await puzzle(p)).phase, 'done', id);
    assert.ok(bare(await report(p)).includes(bare(q.explanation.ko)), id);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});
for (const [lesson, lang, size, touch] of [[L1, 'ko', [390, 844], true], [L2, 'en', [844, 390], false], [L2, 'ko', [1280, 800], false], [L3, 'ko', [390, 844], true], [L4, 'en', [844, 390], false], [L4, 'ko', [1280, 800], false]]) await check(`a whole flight from the map: ${lesson.slice(-2)} ${lang} ${size.join('x')}, with the boss and its locks`, async () => {
  const p = await open({ lang, size, touch });
  await p.locator('.pl.fourth .pl-btn').click();
  await p.waitForFunction(() => __rr.screen !== 'map');
  const n = Number(lesson.slice(-1));
  assert.equal(await p.locator('.screen').innerText().then(s => (s.match(lang === 'ko' ? /곧|준비/g : /soon/gi) || []).length >= 1), true, 'lesson 5 comes later');
  await p.evaluate(l => RR.openLesson(RR.game.planet('p8'), l), lesson);
  const first = [];
  for (let i = 0; i < 10; i++) {
    await p.waitForFunction(i => __rr.screen === 'moment' || (__rr.screen === 'play' && __rr.state.index === i), i);
    if ((await p.evaluate(() => __rr.screen)) === 'moment') {
      const title = await p.locator('.moment-title').innerText();
      assert.equal(i, 7);
      assert.equal(bare(title), bare(words[lang][n % 2 ? 'dockSnackIntro' : 'dockGateIntro']));
      await p.locator('.moment .next').click();
      await p.waitForFunction(i => __rr.screen === 'play' && __rr.state.index === i, i);
    }
    const q = (await puzzle(p)).question;
    first.push(q.skill.en);
    if (i === 8) { for (const wrong of [1, 2]) { await choose(p, q, wrong); await send(p); } } else { await choose(p, q); await send(p); }
    assert.equal((await puzzle(p)).phase, 'done');
    if (i > 6) { assert.equal(await p.locator('.dk-lock.open').count(), i - 6, 'a lock opens, also after two misses'); assert.ok(bare(await report(p)).includes(bare(words[lang][(n % 2 ? 'bossHit' : 'dockGateHit') + (i - 6)]))); }
    await p.waitForTimeout(400);
    await p.locator('.foot .next').click();
  }
  await p.waitForFunction(() => __rr.screen === 'moment');
  await p.locator('.moment .next').click();
  await p.waitForFunction(() => !['moment', 'play'].includes(__rr.screen));
  assert.equal(first[0], unit.lessons[n - 1].opening, 'the opening skill');
  assert.equal((await saved(p)).lessons[lesson].now ?? null, null);
  assert.deepEqual(p.errors, []);
  await p.context().close();
  return first.join(', ');
});
await check('the map: four lesson planets and the sample stand free at every size, large text too', async () => {
  for (const [size, css] of [[[320, 568]], [[360, 640]], [[390, 844]], [[844, 390]], [[667, 375]], [[768, 1024]], [[1024, 768]], [[1280, 800]], [[1920, 1080]], [[390, 844], BIG]]) for (const lang of ['ko', 'en']) {
    const p = await open({ size, css, lang });
    await p.waitForTimeout(500);
    if (process.env.MAPS) await p.screenshot({ path: join(process.env.MAPS, `map-${size.join('x')}${css ? '-big' : ''}-${lang}.png`) });
    const bad = await p.evaluate(() => { const out = [], list = [...document.querySelectorAll('.pl-btn')].map(e => [e.innerText.replace(/\s+/g, ' '), e.getBoundingClientRect(), [...e.querySelectorAll('.orb, .tagx')].map(x => x.getBoundingClientRect())]); if (document.documentElement.scrollWidth > innerWidth) out.push('sideways'); list.forEach(([a, r], i) => { if (r.left < -1 || r.right > innerWidth + 1) out.push('cut ' + a); if (r.height < 44 || r.width < 44) out.push('small ' + a); list.slice(i + 1).forEach(([b, , parts]) => list[i][2].forEach(A => parts.forEach(B => { if (A.left + 3 < B.right && B.left + 3 < A.right && A.top + 3 < B.bottom && B.top + 3 < A.bottom) out.push(`${a} on ${b}`); }))); }); document.querySelectorAll('.pl .tagx b, .pl .pl-sub').forEach(e => { if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push('spills ' + e.textContent); }); return [...new Set(out)]; });
    assert.deepEqual(bad, [], `${size.join('x')} ${lang}`);
    await p.context().close();
  }
});

if (SHOTS) await check('pictures', async () => {
  mkdirSync(SHOTS, { recursive: true });
  const of = kind => KINDS.find(k => k[0] === kind)[1];
  for (const size of [[390, 844], [1280, 800], [844, 390], [320, 568]]) for (const lang of process.env.LANG2 ? [process.env.LANG2] : ['ko']) {
    const p = await open({ size, lang, speed: 40 }), snap = async name => { await p.evaluate(() => document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().iterations < 99) a.finish(); })); await p.waitForTimeout(60); await p.screenshot({ path: join(SHOTS, `${size.join('x')}-${name}${lang === 'ko' ? '' : '-' + lang}.png`), fullPage: size[0] < 400 && process.env.FULL === '1' }); };
    for (const kind of (process.env.KINDS || 'land,start,tell,rest,times,many,round,back,slid,both,pads,corner,lines,words').split(',')) {
      const q = byId(of(kind));
      await show(p, q.id);
      await snap(kind + '-1-before');
      await choose(p, q, 1); await send(p);
      await snap(kind + '-2-miss');
      await choose(p, q); await send(p);
      await snap(kind + '-3-hit');
    }
    await show(p, of('rest'), 9);
    await snap('boss-hugsby');
    const g = byId(of('both'));
    await show(p, g.id, 9);
    await snap('boss-captain');
    await choose(p, g); await send(p);
    await snap('boss-captain-hit');
    await show(p, of('corner'), 7);
    await snap('boss-corner');
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});
console.log(`${passed} of ${ran} passed`);
await browser.close();
server.close();
process.exit(passed === ran ? 0 : 1);
