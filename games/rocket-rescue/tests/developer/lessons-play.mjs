// node tests/developer/lessons-play.mjs
// Plays the lesson planet with real clicks, taps and keys. ONLY=regex runs some checks; PART=1/6 runs every sixth check.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { serve, playwright, root } from './lib.mjs';

const { chromium } = playwright();
const server = await serve(), browser = await chromium.launch();
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number);
const unit = JSON.parse(readFileSync(join(root, 'lessons/4-1-U1.json'), 'utf8'));
const lessonId = n => unit.lessons[n - 1].id;
let count = 0, passed = 0, ran = 0;

async function check(name, fn) {
  if ((process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) || count++ % parts !== part - 1) return;
  ran++;
  try {
    const note = await fn();
    passed++;
    console.log(`ok   ${name}${note ? ' - ' + note : ''}`);
  } catch (e) {
    console.log(`FAIL ${name}\n     ${String(e.stack || e).split('\n').slice(0, 14).join('\n     ')}`);
  }
}

async function open(o = {}) {
  const [width, height] = o.size || [390, 844];
  const context = await browser.newContext({ viewport: { width, height }, locale: o.locale || 'en-US', hasTouch: !!o.touch, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  if (o.lang) {
    await context.addInitScript(lang => {
      try { if (!localStorage.length) localStorage.setItem('rocketRescue.v1', JSON.stringify({ v: 1, settings: { lang } })); } catch (e) { /* blocked */ }
    }, o.lang);
  }
  const p = await context.newPage();
  p.errors = [];
  p.outside = [];
  p.on('pageerror', e => p.errors.push(e.message));
  p.on('request', r => { if (!r.url().startsWith(o.url || server.url) && !/^(data|blob|about):/.test(r.url())) p.outside.push(r.url()); });
  await p.goto(o.url || server.url);
  await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
  await p.evaluate(() => { __rr.speed = 25; });
  return p;
}
const state = p => p.evaluate(() => __rr.state);
const puzzle = p => p.evaluate(() => __rr.puzzle);
const press = (l, o) => (o.keys ? l.focus().then(() => l.press('Enter')) : o.touch ? l.tap() : l.click());
const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('rocketRescue.v1')));

async function openLesson(p, n, o = {}) {
  await press(p.locator('.lead button'), o);
  await p.waitForFunction(() => __rr.screen === 'unit');
  await press(p.locator('.stop').nth(n - 1), o);
  await p.waitForFunction(() => __rr.screen === 'play' && __rr.puzzle);
}
async function launchAt(p, moon, o = {}) {
  const before = (await state(p)).attempt;
  if (o.keys) {
    const start = await p.locator('.mp[tabindex="0"]').first();
    await start.focus();
    await p.keyboard.press(String(moon + 1));
  } else await press(p.locator('.mp').nth(moon), o);
  assert.equal(await p.locator('.mp').nth(moon).getAttribute('aria-checked'), 'true');
  await press(p.locator('button.lever'), o);
  await p.waitForFunction(n => __rr.state.attempt === n + 1 && !__rr.state.flying, before);
}
const wrongMoons = z => [0, 1, 2, 3].filter(i => i !== z.answer.moon);

// what is on screen must belong to the chosen language
const HANGUL = /[가-힣]/, SENTENCE = /[A-Za-z]{3,} [a-z]{2,}/;
async function checkLanguage(p, lang) {
  const text = await p.evaluate(() => document.querySelector('#app').innerText);
  if (lang === 'ko') assert.doesNotMatch(text, SENTENCE);
  if (lang === 'en') assert.doesNotMatch(text.replace(/[만억조]/g, ''), HANGUL);
  if (lang === 'both') assert.match(text, HANGUL);
}

async function flight(p, o = {}) {
  const missOnce = o.missOnce || [], missTwice = o.missTwice || [], skills = [];
  for (let i = 0; i < 10; i++) {
    if (i === 7) {
      await p.waitForFunction(() => __rr.screen === 'moment');
      if (o.lang) await checkLanguage(p, o.lang);
      await press(p.locator('.moment .next'), o);
    }
    await p.waitForFunction(n => __rr.screen === 'play' && __rr.state.index === n && __rr.puzzle && __rr.puzzle.phase === 'pick', i);
    const z = await puzzle(p), wrong = wrongMoons(z);
    skills.push([z.level, z.question.skill.en]);
    assert.equal(z.isBoss, i >= 7);
    if (o.lang) await checkLanguage(p, o.lang);
    if (missOnce.includes(i) || missTwice.includes(i)) {
      await launchAt(p, wrong[0], o);
      const moon = p.locator('.mp').nth(wrong[0]);
      assert.equal(await moon.getAttribute('aria-disabled'), 'true');
      assert.match(await moon.innerText() + await moon.textContent(), /아무도 없어요|Nobody here/, 'a visited moon says so in words');
      assert.equal(await p.locator('.ring').count(), 0, 'the first miss does not point at the answer');
      assert.equal(await p.locator('.mp.right').count(), 0);
      if (o.lang) await checkLanguage(p, o.lang);
    }
    if (missTwice.includes(i)) {
      await launchAt(p, wrong[1], o);
      assert.equal((await puzzle(p)).phase, 'collect');
      const n = (await state(p)).attempt;
      await press(p.locator('button.lever'), o);
      await p.waitForFunction(k => __rr.state.attempt === k + 1 && !__rr.state.flying, n);
    } else await launchAt(p, z.answer.moon, o);
    const s = await state(p);
    assert.equal(s.done, true, z.id);
    if (z.isBoss) assert.equal(s.freed, i - 6);
    assert.equal(await p.evaluate(() => document.activeElement.classList.contains('next')), true, 'focus moves to Next');
    if (o.lang) await checkLanguage(p, o.lang);
    await p.waitForTimeout(370);
    await press(p.locator('.foot .next'), o);
  }
  await p.waitForFunction(() => __rr.screen === 'moment');
  await press(p.locator('.moment .next'), o);
  await p.waitForFunction(() => __rr.screen === 'summary');
  assert.equal(await p.locator('.party .art').count(), 10);
  if (o.lang) await checkLanguage(p, o.lang);
  assert.deepEqual(p.errors, []);
  assert.deepEqual(p.outside, []);
  return skills;
}

for (const [lang, size, extra] of [['ko', [390, 844], { touch: true }], ['en', [1280, 800], {}], ['both', [768, 1024], { touch: true }]]) {
  await check(`Lesson 7 start to finish, ${lang}, with misses`, async () => {
    const p = await open({ lang, size, ...extra });
    await openLesson(p, 7, extra);
    const missOnce = [1, 8], missTwice = [4], skills = await flight(p, { lang, missOnce, missTwice, ...extra });
    assert.deepEqual(skills.map(s => s[0]), [1, 1, 1, 1, 2, 2, 2, 2, 3, 3]);
    assert.equal(skills[2][1], skills[1][1], 'a missed skill comes next');
    assert.equal(skills[5][1], skills[4][1]);
    const record = (await saved(p)).lessons[lessonId(7)];
    assert.equal(record.best, 7);
    assert.equal(Object.keys(record.q).length, 10);
    assert.equal(Object.values(record.q).filter(v => v[1] === 1).length, 7, 'only first launches count');
    const practise = await p.locator('.practise li').allInnerTexts();
    assert.equal(practise.length, new Set([1, 4, 8].map(i => skills[i][1])).size);
    await p.locator('.adult summary').click();
    assert.match(await p.locator('.adult').innerText(), lang === 'en' ? /\d of \d/ : /\d번 중 \d번/);
    // more like this: the same line-up of skills with new questions
    await p.locator('.btn-row .btn').nth(1).click();
    await p.waitForFunction(() => __rr.screen === 'play' && __rr.puzzle);
    assert.ok(!((await puzzle(p)).id in record.q));
    return `7 stars, practise next: ${practise.join(', ')}`;
  });
}

for (const [n, o] of [[1, { lang: 'both', touch: true, size: [360, 640] }], [2, { lang: 'en', keys: true, size: [390, 844], reduced: true }], [3, { lang: 'ko', size: [1024, 768] }], [4, { lang: 'both', size: [740, 360] }], [5, { lang: 'both', size: [390, 844] }], [6, { lang: 'ko', keys: true, size: [768, 1024] }]]) {
  await check(`Lesson ${n}, one flight, ${o.lang}${o.keys ? ', keyboard only' : ''}${o.reduced ? ', less motion' : ''}, ${o.size.join('x')}`, async () => {
    const p = await open(o);
    await openLesson(p, n, o);
    await flight(p, { ...o, missOnce: [2], missTwice: [6] });
    assert.equal((await saved(p)).lessons[lessonId(n)].best, 8);
  });
}

await check('language: follows the device at first, is remembered, and changes mid-question without losing anything', async () => {
  for (const [locale, want] of [['ko-KR', 'ko'], ['en-US', 'both'], ['fr-FR', 'both']]) {
    const p = await open({ locale });
    assert.equal(await p.evaluate(() => RR.lang), want, locale);
    await p.context().close();
  }
  const p = await open({ locale: 'ko-KR' });
  await openLesson(p, 7);
  const z = await puzzle(p);
  await launchAt(p, wrongMoons(z)[0]);
  await p.keyboard.press('Escape');
  await p.locator('dialog .lang-switch button').nth(1).click();
  assert.equal(await p.evaluate(() => document.documentElement.lang), 'en');
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('dialog[open]') && document.querySelector('.mp'));
  const after = await puzzle(p);
  assert.equal(after.id, z.id);
  assert.deepEqual(after.order, z.order);
  assert.equal(await p.locator('.mp[aria-disabled=true]').count(), 1);
  await checkLanguage(p, 'en');
  await launchAt(p, after.answer.moon);
  assert.equal((await state(p)).combo, 0, 'the first miss still counts after the change');
  await p.reload();
  await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
  assert.equal(await p.evaluate(() => RR.lang), 'en');
  assert.deepEqual(p.errors, []);
});

await check('the unit screen shows seven open lessons with Lesson 7 first in focus, and no sample label', async () => {
  const p = await open({ lang: 'en' });
  await p.locator('.lead button').click();
  await p.waitForFunction(() => __rr.screen === 'unit');
  assert.equal(await p.locator('.stop').count(), 7);
  await p.waitForFunction(() => document.activeElement.classList.contains('now'));
  assert.match(await p.evaluate(() => document.activeElement.getAttribute('aria-label')), /^Now learning\. Lesson 7/);
  assert.doesNotMatch(await p.locator('#app').innerText(), /sample/i);
  await p.locator('.bar .icon-btn').first().click();
  assert.equal(await p.locator('.look-1 .pl-sample, .look-2 .pl-sample').count(), 2);
  assert.equal(await p.locator('.lead .pl-sample').count(), 0);
});

await check('hints: a nudge, then the worked example, and the star stays possible', async () => {
  const p = await open({ lang: 'en' });
  await openLesson(p, 7);
  const z = await puzzle(p);
  await p.locator('.hint-btn').click();
  await p.locator('.lr-tip').waitFor();
  await p.locator('.hint-btn').click();
  await p.locator('dialog[open]').waitFor();
  assert.match(await p.locator('dialog').innerText(), /728,100/);
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('dialog[open]'));
  await launchAt(p, z.answer.moon);
  assert.equal((await state(p)).combo, 1);
  assert.deepEqual((await saved(p)).lessons[lessonId(7)].q[z.id], [1, 0], 'the adult record counts only launches without a hint as right');
});

await check('a broken or missing lesson file is explained, and the other planets still work', async () => {
  const broken = JSON.parse(JSON.stringify(unit));
  broken.questions[610].answer = 9;
  for (const body of [JSON.stringify(broken), '{ "format": ', '[]']) {
    const s = await serve((path, was) => (path.startsWith('/lessons/') ? body : was)), p = await open({ url: s.url, lang: 'en' });
    await p.locator('.lead button').click();
    await p.locator('.screen.error').waitFor();
    assert.ok((await p.locator('.error li').allInnerTexts()).length >= 1);
    await p.locator('.error .btn').click();
    await p.locator('.look-1 button').click();
    await p.waitForFunction(() => __rr.screen === 'play');
    assert.deepEqual(p.errors, []);
    await p.context().close();
    s.close();
  }
});

await check('markup in a lesson file is shown as text and never becomes an element', async () => {
  const evil = '<img src=x onerror="window.pwn=1">', f = JSON.parse(JSON.stringify(unit));
  const spoil = pair => { pair.ko += evil; pair.en += evil; };
  f.lessons.forEach(l => [l.title, l.goal, l.example.problem, l.example.solution].forEach(spoil));
  f.questions.forEach(q => {
    [q.question, q.explanation, q.skill].forEach(spoil);
    ['ko', 'en'].forEach(k => { q.choices[k] = q.choices[k].map(c => c + evil); });
  });
  const s = await serve((path, was) => (path.startsWith('/lessons/') ? JSON.stringify(f) : was)), p = await open({ url: s.url, lang: 'both' });
  await openLesson(p, 7);
  const z = await puzzle(p);
  await p.locator('.hint-btn').click();
  await p.locator('.hint-btn').click();
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('dialog[open]'));
  for (const moon of wrongMoons(z).slice(0, 2)) await launchAt(p, moon);
  assert.match(await p.locator('#app').innerText(), /<img src=x/);
  assert.equal(await p.evaluate(() => window.pwn || 'safe'), 'safe');
  assert.equal(await p.evaluate(() => document.querySelectorAll('img').length), 0);
  s.close();
});

await check('saving: review list and seen questions survive a reload; saving off and reset clear them', async () => {
  const p = await open({ lang: 'en' });
  await openLesson(p, 7);
  const z = await puzzle(p);
  await launchAt(p, wrongMoons(z)[0]);
  let d = await saved(p);
  assert.deepEqual(d.lessons[lessonId(7)].review, { [z.question.skill.en]: 0 });
  assert.doesNotMatch(JSON.stringify(d), /\d{4}-\d\d-\d\d|"name"|"date"/);
  await p.reload();
  await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
  await openLesson(p, 7);
  const again = await puzzle(p);
  assert.notEqual(again.id, z.id, 'a seen question waits');
  assert.equal(again.question.skill.en, z.question.skill.en, 'the missed skill is practised first');
  await p.keyboard.press('Escape');
  const sw = p.getByRole('switch', { name: /Save my progress/ });
  await sw.click();
  assert.deepEqual(await saved(p), { v: 1, settings: { save: false } });
  await sw.click();
  await p.getByRole('button', { name: 'Reset progress' }).click();
  await p.getByRole('button', { name: 'Yes, clear it' }).click();
  d = await saved(p);
  assert.deepEqual(d.lessons, {});
  assert.equal(d.settings.lang, 'en');
});

// Every family at the sizes that matter: nothing sideways, numbers big enough, whole, and not covered by art
const FAMILIES = ['L7-004', 'L7-018', 'L7-030', 'L7-042', 'L7-052', 'L7-062', 'L7-072', 'L7-082', 'L7-092', 'L5-001', 'L5-011', 'L1-061', 'L6-092', 'L6-001'];
for (const size of [[360, 640], [390, 844], [768, 1024], [1024, 768], [1280, 800], [740, 360]]) {
  await check(`layout ${size.join('x')}: ${FAMILIES.length} question types in Korean and Both, before and after a miss, and at the end`, async () => {
    const problems = [];
    for (const lang of ['ko', 'both']) {
      const p = await open({ lang, size });
      await p.evaluate(() => { RR.store.data.seen['lesson-planet'] = 1; });
      for (const id of FAMILIES) {
        await p.evaluate(id => {
          const q = RR.units['4-1-U1'].file.questions.find(x => x.id.endsWith(id));
          RR.nextQuestion = () => ({ q });
          RR.startLesson(RR.game.planet('p3'), q.lesson);
        }, id);
        const z = await puzzle(p);
        for (const moment of ['pick', 'miss', 'done']) {
          if (moment === 'miss') await launchAt(p, wrongMoons(z)[0]);
          if (moment === 'done') await launchAt(p, z.answer.moon);
          await p.waitForTimeout(60);
          const found = await p.evaluate(() => {
            const out = [], seen = e => e.getClientRects().length && getComputedStyle(e).clipPath === 'none' && getComputedStyle(e).visibility !== 'hidden';
            if (document.scrollingElement.scrollWidth > innerWidth) out.push('sideways scroll');
            document.querySelectorAll('.mp').forEach((b, i) => {
              if (!seen(b)) return;
              const label = b.querySelector('.mp-label').getBoundingClientRect(), moon = b.querySelector('.mp-moon').getBoundingClientRect();
              if (label.height < 24 || b.getBoundingClientRect().height < 34) out.push(`moon ${i} small target`);
              b.querySelectorAll('.mp-text, .mp-value, .pc-cell').forEach(e => {
                if (!seen(e) || !e.textContent.trim()) return;
                const range = document.createRange();
                range.selectNodeContents(e);
                const r = range.getBoundingClientRect(), what = `moon ${i} "${e.textContent.trim().slice(0, 24)}"`;
                if (r.width < 2) return;
                if (r.left < label.left - 1 || r.right > label.right + 1 || r.top < label.top - 2 || r.bottom > label.bottom + 2) out.push(what + ' leaves its label');
                if (parseFloat(getComputedStyle(e).fontSize) < 15.9 && !e.matches('.pc-cell')) out.push(what + ' under 16 px');
              });
              document.querySelectorAll('.mp-tag').forEach(tag => {
                if (tag.hidden || !seen(tag)) return;
                const t = tag.getBoundingClientRect();
                const texts = b.querySelectorAll('.tx, .pc-cell:not(.none)');
                texts.forEach(e => {
                  if (!seen(e)) return;
                  const range = document.createRange();
                  range.selectNodeContents(e);
                  const r = range.getBoundingClientRect(), w = Math.min(t.right, r.right) - Math.max(t.left, r.left), h = Math.min(t.bottom, r.bottom) - Math.max(t.top, r.top);
                  if (w > 2 && h > 5) out.push(`tag covers "${e.textContent.slice(0, 24)}" by ${Math.round(w)}x${Math.round(h)}`);
                });
              });
            });
            return out;
          });
          found.forEach(f => problems.push(`${lang} ${id} ${moment}: ${f}`));
        }
      }
      assert.deepEqual(p.errors, []);
      await p.context().close();
    }
    assert.equal(problems.join('\n'), '');
  });
}

await check('all 700 questions fit a 360 px phone in Both: no sideways scroll, no clipped or overlapping choice', async () => {
  const p = await open({ lang: 'both', size: [360, 640] });
  const problems = await p.evaluate(async () => {
    const out = [];
    RR.store.data.seen['lesson-planet'] = 1;
    for (const q of RR.units['4-1-U1'].file.questions) {
      RR.nextQuestion = () => ({ q });
      RR.startLesson(RR.game.planet('p3'), q.lesson);
      await new Promise(done => requestAnimationFrame(done));
      if (document.scrollingElement.scrollWidth > innerWidth) out.push(q.id + ' sideways');
      const boxes = [...document.querySelectorAll('.mp')].map(m => {
        const box = m.querySelector('.mp-label').getBoundingClientRect(), range = document.createRange();
        range.selectNodeContents(m.querySelector('.mp-text'));
        const text = range.getBoundingClientRect();
        if (text.left < box.left || text.right > box.right + 1 || text.bottom > box.bottom + 2) out.push(q.id + ' clipped');
        return box;
      });
      boxes.forEach((a, i) => boxes.slice(0, i).forEach(b => {
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(q.id + ' overlap');
      }));
    }
    return out;
  });
  assert.deepEqual(problems, []);
  assert.deepEqual(p.errors, []);
});

await check('the single-file preview plays Lesson 7 in a sandboxed iframe with storage blocked and no requests', async () => {
  const html = readFileSync(join(root, 'dist-preview/rocket-rescue.html'), 'utf8');
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' }), p = await context.newPage(), errors = [], requests = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('request', r => { if (!/^(about|data|blob):/.test(r.url())) requests.push(r.url()); });
  await p.setContent('<iframe sandbox="allow-scripts" style="border:0;width:100%;height:840px"></iframe>');
  await p.evaluate(h => { document.querySelector('iframe').srcdoc = h; }, html);
  const f = await (await p.waitForSelector('iframe')).contentFrame();
  await f.waitForFunction(() => window.__rr && __rr.screen === 'map');
  await f.evaluate(() => { __rr.speed = 25; });
  for (const step of ['.lead button', '.stop.now']) await f.locator(step).click();
  for (let i = 0; i < 2; i++) {
    await f.waitForFunction(n => __rr.screen === 'play' && __rr.state.index === n && __rr.puzzle.phase === 'pick', i);
    await f.locator('.mp').nth(await f.evaluate(() => __rr.puzzle.answer.moon)).click();
    await f.locator('button.lever').click();
    await f.waitForFunction(() => __rr.state.done && !__rr.state.flying);
    await p.waitForTimeout(370);
    await f.locator('.foot .next').click();
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  return `${(html.length / 1e6).toFixed(2)} million characters`;
});

await browser.close();
server.close();
console.log(`\n${passed}/${ran} passed`);
process.exit(passed === ran ? 0 : 1);
