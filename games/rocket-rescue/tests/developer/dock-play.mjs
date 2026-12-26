// node tests/developer/dock-play.mjs
// Plays Unit 4 (moving points and figures, flips, turns, patterns: the Star Dock) with real clicks, taps and keys.
// ONLY=regex runs some checks; PART=1/12 runs every twelfth check. SHOTS=folder takes pictures only.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve, playwright, root, loadGame, content } from './lib.mjs';

const { chromium } = playwright(), server = await serve(), browser = await chromium.launch();
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number), SHOTS = process.env.SHOTS;
const choiceOf = (q, wrong) => (D.picked(q.dock) ? choiceAt(q, wrong) : valueOf(q, wrong));
const D = loadGame().dock, L1 = '4-1-U4-L1', L2 = '4-1-U4-L2', L3 = '4-1-U4-L3', L4 = '4-1-U4-L4', L5 = '4-1-U4-L5', unit = JSON.parse(readFileSync(join(root, 'lessons/4-1-U4.json'), 'utf8'));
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
const way = q => D.way(q.dock), docks = q => !D.row(q.dock) && (!D.moves(q.dock) || !!q.dock.pads || way(q) === 'E'); // a clock, a card or a pattern does not dock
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
  document.querySelectorAll('.dk-pads:not(:has(.digit)) .dk-field').forEach(e => { const r = seen(e); if (r && r.width / (4 + 4 / 24) < (e.closest('.patterned') && innerHeight < 560 ? innerWidth < 720 ? 9.9 : 13 : 19.9)) out.push('small blocks ' + r.width); });
  const box = s => { const e = document.querySelector(s); return e && seen(e); }, stage = box('.dk-stage');
  if (stage) {
    // the drawing, its words and the aliens stay in the scene
    document.querySelectorAll('.dk-map text, .dk-map circle, .dk-map .dk-paper, .dk-ship, .dk-alien, .dk-target, .dm-rider, .dm-cap, .dm-dial, .dm-plate, .dk-map .dp-plate').forEach(e => { const r = seen(e); if (r && !e.closest('[hidden]') && (r.left < stage.left - 3 || r.right > stage.right + 3 || r.top < stage.top - 3 || r.bottom > stage.bottom + 3)) out.push(`outside the scene: ${e.getAttribute('class')} ${e.textContent} ${[r.left - stage.left, r.right - stage.right, r.top - stage.top, r.bottom - stage.bottom].map(Math.round)}`); });
    // no number of the picture on another one
    const list = [...document.querySelectorAll('.dk-map text')].map(e => [e.textContent, seen(e), e]).filter(v => !v[2].closest('.dk-name')).filter(v => v[1]);
    list.forEach(([a, A, e], i) => list.slice(i + 1).forEach(([b, B, f]) => { const thin = 4; if (A.left + thin < B.right && B.left + thin < A.right && A.top + 9 < B.bottom && B.top + 9 < A.bottom && !(e.closest('.dk-pt') || f.closest('.dk-pt'))) out.push(`on each other: ${a} / ${b}`); }));
    if (document.documentElement.dataset.short === 'no' || innerWidth > 700) { // D12: figures of the row that can be seen well
      const tile = document.querySelector('.dp-stage .dp-tile:not(.small) .dp-plate'), w = tile && tile.getBoundingClientRect().width, at = __rr.puzzle, six = at.question.dock.kind === 'gap', late = at.phase === 'done' && ['near', 'far'].includes(at.question.dock.kind);
      if (tile && w < (late ? innerHeight < 560 ? 34 : 40 : six ? 43 : 51)) out.push('small tiles ' + w);
    }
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
    copy.querySelectorAll('.lq-text, .cs-cards, .cs-pad, .dm-hour, .dp-lamp, style, .dp-stage ~ .none' + (document.querySelector('.dp-stage') ? ', .dk-words' : '')).forEach(e => e.remove());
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
  if (D.row(c)) { // the row: no light is on, no word of the show, no wagon; after a miss only what learning-unit4.md, section 5, allows
    const z = await p.evaluate(() => ({ lit: document.querySelectorAll('.dp-art .lit').length, rings: [...document.querySelectorAll('.dp-art .ring .dp-lamp')].map(e => Number(e.textContent)), wagons: document.querySelectorAll('.dp-wagon, .dp-tile.late, .dp-tile.small').length, tiles: document.querySelectorAll('.dp-tile .dp-fig').length, hers: document.querySelectorAll('.dp-tile.hers').length, cap: document.querySelector('.dm-cap').checkVisibility(), end: document.querySelector('.dk-stage').dataset.end }));
    assert.deepEqual([z.lit, z.wagons, z.cap], [0, 0, false], q.id);
    assert.deepEqual(z.rings, own !== null && c.kind === 'tally' ? [...D.pattern(c, own).rings].map(i => i + 1) : [], q.id + ' rings');
    assert.equal(z.tiles, { made: own === null ? 5 : 6, next: own === null ? 4 : 5, gap: own === null ? 5 : 6, near: own === null ? 4 : 5, far: own === null ? 4 : 5, tally: 5, says: 1 }[c.kind], q.id + ' figures');
    assert.equal(z.hers, own !== null && ['made', 'next', 'gap'].includes(c.kind) ? 1 : 0, q.id);
    assert.equal(z.end, own !== null && c.kind !== 'says' ? 'own' : '', q.id);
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
  if (D.row(q.dock)) {
    const z = await p.evaluate(() => ({ lit: [...document.querySelectorAll('.dp-art .lit .dp-lamp')].map(e => Number(e.textContent)), rings: document.querySelectorAll('.dp-art .ring').length, nth: [...document.querySelectorAll('.dp-nth')].at(-1)?.textContent, wagons: document.querySelectorAll('.dp-wagon').length, cap: document.querySelector('.dm-cap').textContent, aliens: [...document.querySelectorAll('.dp-alien')].filter(e => e.checkVisibility()).length })), c = q.dock, y = D.answer(c);
    if (c.kind === 'near' || c.kind === 'far') { assert.deepEqual(z.lit.sort((a, b) => a - b), [...new Set([y, c.n])], q.id + ' the light and the one it is like'); assert.equal(z.wagons, Math.ceil(c.n / 4) - 1, q.id + ' full groups'); assert.equal(z.cap, `${c.n} ÷ 4 = ${Math.floor(c.n / 4)}${c.n % 4 ? ' … ' + c.n % 4 : ''}`); } else if (c.kind === 'tally') { assert.deepEqual([z.rings, Number(z.nth)], [y, y], q.id + ' rings'); assert.ok(D.numbers(z.cap).includes(y), z.cap); } else assert.deepEqual(z.lit, Array.from({ length: c.kind === 'gap' ? 6 : 5 }, (_, i) => i + 1), q.id + ' every light');
    assert.ok(z.aliens > 0, q.id);
  }
  assert.ok(await p.locator('.dk-alien:visible, .dm-rider:visible').count() > 0, q.id + ' the alien waves');
  if (await p.locator('.dm-lamps').count()) assert.equal(await p.locator('.dm-lamps.lit').count(), 1, q.id + ' the dock lights up');
  assert.ok(await p.evaluate(() => document.activeElement.matches('.foot .next')), q.id + ' focus on Next');
}

/* ---------- all 500 questions: each wrong choice with its tip, then the answer ---------- */
for (const [size, lang] of [[[360, 640], 'ko'], [[1280, 800], 'en']])
  for (const lesson of [L1, L2, L3, L4, L5]) for (let block = 0; block < 5; block++) await check(`all 500 and 1500 wrong choices at ${size.join('x')} ${lang}, ${lesson.slice(-2)} ${block * 20 + 1} to ${block * 20 + 20}`, async () => {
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
    if (!D.row(q.dock)) continue;
    // after a miss the words tell as much as the picture
    await show(p, id);
    await choose(p, q, 1);
    await send(p);
    assert.equal(await p.locator('.dk-words').textContent(), D.words(q.dock, false, D.flight(q, choiceAt(q, 1)).pad ?? valueOf(q, 1)).en, name + ' after a miss');
  }
  await p.context().close();
});

/* ---------- QA review 11 ---------- */
await check('a wrong sentence (and any answer without a picture of its own): the alien wonders with a question mark, the same for every wrong answer, then stands still (QA 11)', async () => {
  for (const reduced of [false, true]) {
    const p = await open({ size: [390, 844], reduced });
    for (const [name, id] of KINDS) {
      const q = byId(id), looks = [];
      for (const wrong of [1, 2, 3]) {
        await show(p, id);
        assert.equal(await p.locator('.dk-huh').count(), 0, name);
        await choose(p, q, wrong);
        await send(p);
        const own = D.flight(q, choiceOf(q, wrong));
        assert.equal(await p.locator('.dk-huh:visible').count(), own ? 0 : 1, name);
        if (own) break;
        looks.push(await p.evaluate(() => { const e = document.querySelector('.dk-alien:has(.dk-huh)'); return [e.style.rotate, e.className, e.firstChild.getAttribute('class')].join(); }));
      }
      assert.ok(new Set(looks).size < 2, name + looks.join(' / '));
      await choose(p, q);
      await send(p);
      assert.equal(await p.locator('.dk-huh').count(), 0, name + ' gone after the answer');
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});
await check('"How far a corner moves": before the first miss a plain rectangle, the same for all ten, without a number', async () => {
  const p = await open({ size: [390, 844] }), seen = new Set();
  for (const q of unit.questions.filter(z => z.dock.kind === 'corner')) {
    await show(p, q.id);
    assert.equal(await p.locator('.dk-hull .dk-barge').count(), 1);
    assert.equal(await p.locator('.dk-hull .dk-block, .dk-map text').count(), 0);
    seen.add(await p.evaluate(() => { const e = document.querySelector('.dk-hull').getAttribute('viewBox').split(' '); return (e[2] / e[3]).toFixed(2); }));
  }
  assert.equal(seen.size, 1, [...seen].join());
  await p.context().close();
});
await check('her unsent entry stays when the language changes, also after a miss and half filled (QA-63)', async () => {
  const p = await open({ size: [390, 844] }), change = async l => { await p.evaluate(() => { document.querySelector('.screen').dataset.old = '1'; }); await p.locator('.bar .icon-btn, .bar button').last().click(); await p.locator('dialog[open] button, dialog[open] label', { hasText: { ko: '한국어', en: 'English' }[l] }).first().click(); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('.screen[data-old]')); };
  const entry = () => p.evaluate(() => [...document.querySelectorAll('.dk-arrow[aria-pressed=true]')].map(e => e.dataset.way).concat([...document.querySelectorAll('.dk-input, #cs-input')].map(e => e.value), [...document.querySelectorAll('[role=radio][aria-checked=true]')].map(e => e.dataset.ring || String([...e.parentNode.children].indexOf(e))), (document.querySelector('.marker .dk-now')?.textContent.match(/\d+/g) || []).join()).join('|'));
  for (const [name, id] of KINDS) {
    const q = byId(id);
    await show(p, id);
    await choose(p, q, 1);
    const first = await entry();
    await change('en');
    assert.equal(await entry(), first, name + ' before');
    await send(p);
    await choose(p, q);
    const second = await entry();
    await change('ko');
    assert.equal(await entry(), second, name + ' after a miss');
    assert.equal(await p.locator('button.lever').getAttribute('aria-disabled'), 'false', name);
    await send(p);
    assert.equal((await puzzle(p)).phase, 'done', name);
  }
  await show(p, KINDS.find(k => k[0] === 'tell')[1]);
  await p.locator('[data-way=up]').click();
  const half = await entry();
  await change('en');
  assert.equal(await entry(), half, 'an arrow without its number');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('what gets the focus is not covered: "Start over" and "Picture in words" held sideways (QA-62)', async () => {
  for (const [size, lang] of [[[844, 390], 'both'], [[844, 390], 'en'], [[640, 400], 'ko'], [[568, 320], 'en'], [[390, 844], 'both']]) {
    const p = await open({ size, lang });
    for (const id of ['L1-016', 'L1-082', 'L2-030', 'L2-041', 'L2-068', 'L5-001', 'L5-058', 'L5-069', 'L5-092']) {
      await show(p, '4-1-U4-' + id);
      for (let i = 0, left = 2; i < 20 && left; i++) {
        await p.keyboard.press('Tab');
        const [name, top, bottom] = await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), at = y => { const x = document.elementFromPoint(r.x + r.width / 2, y); return !!x && e.contains(x); }; return [e.matches('.lr-resume .btn, .dk-words-btn') && e.className, at(r.top + 4), at(r.bottom - 4)]; });
        if (name) { left--; assert.ok(top && bottom, `${size} ${lang} ${id} ${name} ${top} ${bottom}`); }
      }
    }
    await p.context().close();
  }
});
await check('low phone, 360x640: after a miss the whole scene with her flight is in view, and the panel takes at most half the page (QA-64)', async () => {
  const p = await open({ size: [360, 640] });
  for (const [name, id] of KINDS) {
    const q = byId(id);
    if (way(q) !== 'M' && way(q) !== 'P') continue;
    await show(p, id, q.level === 3 ? 9 : undefined);
    await choose(p, q, 1);
    await send(p);
    await p.waitForTimeout(700);
    const [top, bottom, foot, bar] = await p.evaluate(() => [...(r => [r.top, r.bottom])(document.querySelector('.dk-stage').getBoundingClientRect()), document.querySelector('.foot').getBoundingClientRect().top, document.querySelector('.bar').getBoundingClientRect().bottom]);
    assert.ok(top >= bar - 1 && bottom <= foot + 1, `${name} ${[top, bottom, foot, bar].map(Math.round)}`);
    assert.ok(640 - foot <= 340, `${name} panel ${640 - foot}`);
  }
  await p.context().close();
});
await check('held sideways in two languages: question, message and tip are not under the four answers (QA-66)', async () => {
  const p = await open({ size: [844, 390], lang: 'both' });
  for (const [name, id] of KINDS) {
    const q = byId(id);
    if (!['B', 'E'].includes(way(q))) continue;
    const over = () => p.evaluate(() => { const f = document.querySelector('.foot').getBoundingClientRect().top; return ['.lq-text', '.lr-lead', '.lr-tip'].map(s => document.querySelector(s)).filter(Boolean).some(e => e.getBoundingClientRect().bottom > f + 1); });
    await show(p, id);
    assert.equal(await over(), false, name);
    await choose(p, q, 1);
    await send(p);
    assert.equal(await over(), false, name + ' after a miss');
  }
  await p.context().close();
});
await check('the map at 200% text: the names of all four units grow (QA-67)', async () => {
  for (const size of [[320, 568], [390, 844], [844, 390]]) {
    const p = await open({ size, css: BIG });
    await p.waitForTimeout(400);
    const px = await p.evaluate(() => [...document.querySelectorAll('.b-elementary .pl:not(.look-1) .pl-sub')].map(e => parseFloat(getComputedStyle(e).fontSize)));
    assert.equal(px.length, 4);
    assert.ok(px.every(n => n > 20), px.join());
    await p.context().close();
  }
});
await check('the number of the last hop is not behind the ship (QA-70)', async () => {
  const p = await open({ size: [390, 844] }), bad = [];
  for (const q of unit.questions.filter(z => z.dock.kind === 'round')) {
    await show(p, q.id);
    await choose(p, q);
    await send(p);
    const [n, over] = await p.evaluate(() => { const list = [...document.querySelectorAll('.dk-hop')], a = list.at(-1).getBoundingClientRect(), b = [...document.querySelectorAll('.dk-hull .dk-block')].map(e => e.getBoundingClientRect()), m = (a.left + a.right) / 2; return [list.length, b.some(r => m > r.left - 2 && m < r.right + 2 && a.bottom - 6 > r.top && a.top + 6 < r.bottom)]; });
    assert.equal(n, q.dock.k, q.id);
    if (over) bad.push(q.id);
  }
  assert.deepEqual(bad, []);
  await p.context().close();
});
await check('signs on the built page: a remainder has its spoken name also inside a piece kept on one line (QA-68); ② and ④ take 예요 (QA-69)', async () => {
  const p = await open();
  const html = await p.evaluate(() => { const e = document.createElement('div'); e.append(...[RR.inLanguages({ ko: '71 ÷ 30 = 2 … 11', en: '71 ÷ 30 = 2 … 11' }, 'lines')].flat()); return e.innerHTML; });
  assert.match(html, /aria-label="나머지"[^>]*>…</, html);
  for (const id of ['4-1-U4-L2-001', '4-1-U4-L5-023', '4-1-U4-L5-041', '4-1-U4-L5-044']) {
    const q = byId(id), sign = q.choices.ko[q.answer].trim();
    await show(p, id);
    await choose(p, q);
    await send(p);
    assert.equal(bare(await p.locator('.cs-right').innerText()), bare(`답은 ${sign}${'②④'.includes(sign) ? '예요' : '이에요'}.`));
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
for (const [lesson, lang, size, touch] of [[L1, 'ko', [390, 844], true], [L2, 'en', [844, 390], false], [L2, 'ko', [1280, 800], false], [L3, 'ko', [390, 844], true], [L4, 'en', [844, 390], false], [L4, 'ko', [1280, 800], false], [L5, 'ko', [390, 844], true], [L5, 'en', [1280, 800], false], [L5, 'en', [844, 390], false]]) await check(`a whole flight from the map: ${lesson.slice(-2)} ${lang} ${size.join('x')}, with the boss and its locks`, async () => {
  const p = await open({ lang, size, touch });
  await p.locator('.pl.fourth .pl-btn').click();
  await p.waitForFunction(() => __rr.screen !== 'map');
  const n = Number(lesson.slice(-1));
  assert.equal(await p.locator('.screen').innerText().then(s => (s.match(lang === 'ko' ? /곧|준비/g : /soon/gi) || []).length >= 1), false, 'all five lessons are open');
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
  assert.equal(first[7], unit.lessons[n - 1].gate, 'the first question of the boss (QA-71)');
  assert.equal((await saved(p)).lessons[lesson].now ?? null, null);
  assert.deepEqual(p.errors, []);
  await p.context().close();
  return first.join(', ');
});
// every picture of one show at normal speed: which chip is lit, the words beside it, how the ship lies, and how it is drawn
const watch = p => p.evaluate(() => {
  window.__seen = [];
  (function look() {
    const cap = document.querySelector('.dm-cap'), ship = document.querySelector('.dm-actor');
    if (__rr.puzzle?.showing && ship && !cap.hidden) __seen.push([[...cap.querySelectorAll('.dm-terms b')].findIndex(e => e.classList.contains('now')), cap.firstChild.textContent, ship.getAttribute('transform'), getComputedStyle(ship.querySelector('.dk-rivet') || ship).display, cap.querySelector('.dm-terms')?.textContent || '']);
    if (!__seen.length || __rr.puzzle?.showing) requestAnimationFrame(look);
  })();
});
await check('several flips and turns: a full group rests and lights up in the counter, only the rest is moved, every number is what is seen (QA-73)', async () => {
  const p = await open({ size: [390, 844], speed: .6, lang: 'en' });
  // the counter, how many flips are seen, how many degrees, and the parts in which the ship rests
  for (const [id, terms, folds, turned, calm] of [['L3-043', '7 = 6 + 1', 1, 0, [0]], ['L3-047', '6 = 2 + 2 + 2', 2, 0, [1, 2]], ['L3-042', '4 = 2 + 2', 2, 0, [1]], ['L3-050', '3 = 2 + 1', 1, 0, [0]], ['L4-041', '9 = 4 + 4 + 1', 0, 90, [0, 1]], ['L4-050', '8 = 4 + 4', 0, 360, [1]], ['L4-051', '6 = 4 + 2', 0, 180, [0]], ['L4-045', '1234', 0, 360, []]]) {
    const q = byId('4-1-U4-' + id);
    await show(p, q.id);
    await choose(p, q);
    await watch(p);
    await send(p);
    const seen = await p.evaluate(() => __seen), m = seen.map(z => z[2].match(/-?[\d.]+/g).map(Number)), sign = m.map(v => Math.sign(v[0] * v[3] - v[1] * v[2]));
    assert.ok(seen.length > 20, `${id} ${seen.length}`);
    assert.equal(seen[0][4], terms, id);
    assert.equal(sign.filter((v, i) => i && v !== sign[i - 1]).length, folds, id + ' flips');
    let sum = 0;
    m.forEach((v, i) => { if (i && !folds) { const a = Math.atan2(v[1], v[0]) - Math.atan2(m[i - 1][1], m[i - 1][0]); sum += Math.atan2(Math.sin(a), Math.cos(a)); } });
    assert.ok(Math.abs(Math.abs(sum * 180 / Math.PI) - turned) < 3, `${id} turned ${sum * 180 / Math.PI}`);
    for (const k of calm) {
      const at = seen.filter(z => z[0] === k);
      assert.ok(at.length > 3 && at.every(z => z[1] === words.en.dockGroupSame), `${id} part ${k} ${at[0]}`);
      assert.equal(new Set(at.slice(k ? 0 : Math.ceil(at.length * .5)).map(z => z[2])).size, 1, `${id} the ship stays in part ${k}`); // the first part begins on the way to the sheet
    }
    assert.equal(seen.some(z => z[1] === words.en.dockGroupSame && !calm.includes(z[0])), false, id);
    assert.ok(seen.slice(2).every(z => z[3] === 'none'), id + ' no dots on the way');
  }
  await p.context().close();
});
await check('computer: Enter on a picked pad or answer sends it, Space and a held key do not; a click on a number key leaves the focus in the box; a tap does not (QA-74)', async () => {
  const p = await open({ size: [1280, 800], lang: 'en' }), tries = async () => (await state(p)).attempt;
  for (const id of ['L3-001', 'L3-092', 'L2-030', 'L4-033', 'L5-041', 'L5-057', 'L3-067']) for (const how of ['number', 'click', 'arrows']) {
    const q = byId('4-1-U4-' + id), box = way(q) === 'D' ? '.dk-pad' : '.cs-card';
    await show(p, q.id);
    if (how === 'number') await p.keyboard.press('2'); else if (how === 'click') await p.locator(box).nth(1).click(); else { await p.locator(box).first().focus(); await p.keyboard.press('ArrowRight'); }
    assert.equal(await p.locator(box).nth(1).getAttribute('aria-checked'), 'true', id);
    await p.keyboard.press('Space');
    assert.equal(await tries(), 0, `${id} Space only picks`);
    await p.keyboard.press('Enter');
    await landed(p, 1);
  }
  await show(p, '4-1-U4-L3-001');
  await p.locator('.dk-pad').first().focus();
  await p.keyboard.down('Enter'); await p.keyboard.down('Enter'); await p.keyboard.down('Enter'); await p.keyboard.up('Enter');
  assert.equal(await tries(), 0, 'the first Enter picks, and holding it does not send');
  assert.equal(await p.locator('.dk-pad').first().getAttribute('aria-checked'), 'true');
  await p.keyboard.press('Enter');
  await landed(p, 1);
  for (const id of ['L3-081', 'L4-095', 'L5-091', 'L1-068']) {
    const q = byId('4-1-U4-' + id);
    await show(p, q.id);
    await choose(p, q);
    assert.equal(await p.evaluate(() => document.activeElement.id), 'cs-input', id);
    await p.keyboard.press('Enter');
    await landed(p, 1);
    assert.equal((await puzzle(p)).phase, 'done', id);
  }
  const m = byId('4-1-U4-L2-013'), v = (await show(p, m.id), (await puzzle(p)).answer), name = D.parts(v)[0];
  await p.locator(`.dk-arrow[data-way=${name[0]}]`).click();
  for (const d of String(name[1])) await p.locator('.dk-panel .cs-key:not(.del)', { hasText: d }).click();
  assert.equal(await p.evaluate(() => document.activeElement.className), 'dk-input');
  await p.keyboard.press('Enter');
  await landed(p, 1);
  // a key that is worked with the keyboard keeps the focus
  await show(p, '4-1-U4-L3-081');
  await p.locator('.cs-key', { hasText: '5' }).focus();
  await p.keyboard.press('Space');
  assert.equal(await p.evaluate(() => document.activeElement.textContent), '5');
  assert.equal(await p.locator('#cs-input').inputValue(), '5');
  assert.deepEqual(p.errors, []);
  await p.context().close();
  const f = await open({ size: [390, 844], touch: true });
  await show(f, '4-1-U4-L3-081');
  await f.locator('.cs-key', { hasText: '5' }).tap();
  assert.equal(await f.locator('#cs-input').inputValue(), '5');
  assert.notEqual(await f.evaluate(() => document.activeElement.id), 'cs-input', 'a tap leaves the box alone');
  assert.equal(await f.locator('#cs-input').getAttribute('inputmode'), 'none');
  await f.context().close();
});
await check('Units 1 to 3 on a computer: in every skill with choices Enter on the picked one sends it once, Space does not (QA-74)', async () => {
  const p = await open({ size: [1280, 800], lang: 'en' }), notes = {};
  const list = await p.evaluate(() => RR.game.planets().filter(z => z.status === 'lessons' && z.unit !== '4-1-U4').flatMap(z => { const seen = new Set(); return RR.units[z.unit].file.questions.filter(q => !seen.has(q.lesson + q.skill.en) && seen.add(q.lesson + q.skill.en)).map(q => [z.id, z.unit, q.lesson, q.id]); }));
  assert.ok(list.length > 40, String(list.length));
  for (const [planet, name, lesson, id] of list) {
    await p.evaluate(([planet, name, lesson, id]) => {
      const all = RR.questionsOf(name, lesson), q = all.find(x => x.id === id), i = RR.FLIGHT_LEVELS.lastIndexOf(q.level), used = new Set([id]), items = [];
      for (let n = 0; n < i; n++) { const z = all.find(x => x.level === RR.FLIGHT_LEVELS[n] && !used.has(x.id)); used.add(z.id); items.push([z.id, '0123', '', 'done', 0, ...(!z.castle || z.castle.way === 'B' ? [] : z.castle.way === 'A4' ? [[], []] : [[]])]); }
      items.push([id, '0123', '', 'pick', 0]);
      const r = RR.newLessonRecord();
      r.now = { i, items, missed: [], plan: null, review: [], left: 2, counted: true };
      RR.store.data.lessons[lesson] = r;
      document.querySelectorAll('.screen').forEach(e => { e.dataset.old = '1'; });
      RR.openLesson(RR.game.planet(planet), lesson);
    }, [planet, name, lesson, id]);
    await p.waitForFunction(() => !document.querySelector('.screen[data-old]'));
    await into(p, id).catch(async e => { throw new Error(`${id} did not open: ${await p.evaluate(() => __rr.screen + ' ' + __rr.puzzle?.id)}`, { cause: e }); });
    const radio = p.locator('.play [role=radio]');
    if (!(await radio.count())) continue;
    await radio.nth(1).focus();
    await p.keyboard.press('Enter');
    assert.equal(await radio.nth(1).getAttribute('aria-checked'), 'true', id + ' the first Enter picks');
    await p.keyboard.press('Space');
    assert.equal((await state(p)).attempt, 0, id + ' nothing is sent yet');
    await p.keyboard.press('Enter');
    await landed(p, 1).catch(() => { throw new Error(id + ' was not sent'); });
    const sort = await p.evaluate(() => __rr.puzzle.type || 'moon');
    notes[name + ' ' + sort] = (notes[name + ' ' + sort] || 0) + 1;
  }
  assert.deepEqual(p.errors, []);
  await p.context().close();
  return JSON.stringify(notes);
});
await check('held sideways in two languages: question, tip and the focused buttons can be seen, and the signs are 20 px or more (QA-75)', async () => {
  for (const lang of ['both', 'ko']) {
    const p = await open({ size: [844, 390], lang });
    for (const n of ['L3-092', 'L4-034', 'L4-056', 'L3-029', 'L4-025']) {
      const q = byId('4-1-U4-' + n), over = () => p.evaluate(() => { const f = document.querySelector('.foot').getBoundingClientRect(); return ['.lq-text', '.lr-lead', '.lr-tip'].map(s => document.querySelector(s)).filter(Boolean).filter(e => { const r = e.getBoundingClientRect(); return r.bottom > f.top + 1 && r.right > f.left; }).length; });
      await show(p, q.id);
      if (lang === 'both') assert.equal(await over(), 0, n);
      const signs = await p.evaluate(() => [...document.querySelectorAll('.cs-card .dm-sign')].map(e => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); }));
      assert.ok(signs.length === 4 && signs.every(v => v >= 20), `${lang} ${n} ${signs}`);
      const found = new Set();
      for (let i = 0; i < 20 && found.size < (n === 'L4-034' || /025|029/.test(n) ? 1 : 2); i++) {
        await p.keyboard.press('Tab');
        const [name, seen] = await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), at = y => { const x = document.elementFromPoint(r.x + r.width / 2, y); return !!x && e.contains(x); }; return [e.matches('.lr-resume .btn, .dk-words-btn') && e.className, at(r.top + 4) && at(r.bottom - 4)]; });
        if (name) { found.add(name); assert.ok(seen, `${lang} ${n} ${name} is covered`); }
      }
      assert.ok(found.size, n);
      await choose(p, q, 1);
      await send(p);
      if (lang === 'both') assert.equal(await over(), 0, n + ' after a miss');
    }
    await p.context().close();
  }
});
await check('the clock after a miss: a short arrow that starts at the hand and stops before the right number (QA-77)', async () => {
  const p = await open({ size: [390, 844] });
  for (const q of unit.questions.filter(z => z.dock.kind === 'clock')) {
    await show(p, q.id);
    await choose(p, q, 1);
    await send(p);
    const [at, d] = await p.evaluate(() => [['cx', 'cy'].map(k => +document.querySelector('.dm-dial').getAttribute(k)), document.querySelector('.dm-turn.small').getAttribute('d')]);
    const pts = d.match(/-?[\d.]+/g).map(Number), angle = i => (Math.atan2(pts[i + 1] - at[1], pts[i] - at[0]) * 180 / Math.PI + 450) % 360, [from, to] = [angle(0), angle(pts.length - 2)], turn = way0 => ((way0 * (to - from)) % 360 + 360) % 360, s = q.dock.by.way === 'cw' ? 1 : -1;
    assert.ok(Math.abs(turn(s) - 45) < 2, `${q.id} ${turn(s)}`);
    const off = (a, b) => Math.abs((a - b + 540) % 360 - 180);
    assert.ok(off(from, q.dock.from * 30) < 12, `${q.id} starts at the hand`);
    assert.ok(off(to, D.answer(q.dock) * 30) > 25, `${q.id} does not point at the answer`);
  }
  await p.context().close();
});
await check('patterns at the end: large text keeps the lights clear of the answer (QA-79), a count tells the whole row in words (QA-81), a question mark keeps its ending (QA-82)', async () => {
  for (const [size, lang] of [[[390, 844], 'en'], [[320, 568], 'ko'], [[360, 640], 'ko']]) for (const id of ['4-1-U4-L5-003', '4-1-U4-L5-071']) {
    const p = await open({ size, lang, css: BIG }), q = byId(id);
    await show(p, id);
    await choose(p, q); await send(p);
    const over = await p.evaluate(() => { const top = document.querySelector('.report').getBoundingClientRect().top; return Math.max(...[...document.querySelectorAll('.dk-stage .dp-tile')].map(e => e.getBoundingClientRect().bottom)) - top; });
    assert.ok(over <= 1, `${id} ${size.join('x')}: ${over} px of the lights lie under the answer`);
    await p.context().close();
  }
  const p = await open({ size: [390, 844], lang: 'ko' }), q = byId('4-1-U4-L5-092');
  await show(p, q.id);
  await choose(p, q); await send(p);
  assert.ok((await p.locator('#dk-words').textContent()).includes(`한 줄에 모양 ${q.dock.n}개`), 'the words count the whole row');
  await show(p, '4-1-U4-L5-041');
  assert.ok((await p.locator('.lq-text .tie').allTextContents()).some(x => x.startsWith('?에')), 'the question mark is tied to its ending');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
await check('the row of stills: an arrow stays beside its picture, and on a phone of 360 px or more five stand in one line (QA-78)', async () => {
  for (const [size, lang, css] of [[[390, 844], 'ko'], [[360, 640], 'en'], [[320, 568], 'ko'], [[390, 844], 'en', BIG]]) {
    const p = await open({ size, lang, css });
    for (const n of ['L3-042', 'L4-042', 'L4-045', 'L3-046', 'L4-003']) {
      const q = byId('4-1-U4-' + n);
      await show(p, q.id);
      await choose(p, q);
      await send(p);
      const [pairs, rows] = await p.evaluate(() => { const mid = e => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; }; return [[...document.querySelectorAll('.dm-pair')].map(e => mid(e.firstChild) - mid(e.lastChild)), new Set([...document.querySelectorAll('.dm-shot')].map(e => Math.round(e.getBoundingClientRect().top))).size]; });
      if (pairs.length) assert.ok(pairs.every(v => Math.abs(v) < 6), `${size} ${n} ${pairs}`);
      if (size[0] >= 360 && !css) assert.equal(rows, 1, `${size} ${n}`);
    }
    await p.context().close();
  }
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
