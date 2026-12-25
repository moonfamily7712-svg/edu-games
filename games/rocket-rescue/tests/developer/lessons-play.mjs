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
    assert.match(await p.locator('.adult').innerText(), lang === 'en' ? /Latest flight: \d right alone, \d right with a hint, \d missed/ : /최근 비행: 혼자 맞힘 \d번, 힌트 보고 맞힘 \d번, 틀림 \d번/);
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
  assert.match(await p.evaluate(() => document.activeElement.textContent), /^Now learning\. Lesson 7/);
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
  assert.deepEqual((await saved(p)).lessons[lessonId(7)].q[z.id], [1, 0, 1], 'right with a hint is counted apart');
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
  assert.equal((await puzzle(p)).id, z.id, 'the interrupted flight goes on');
  await p.locator('.lr-resume button').click();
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
          // the lowest wrong moon: its tag comes closest to the text above it
          if (moment === 'miss') await launchAt(p, wrongMoons(z).at(-1));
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

/* ---------- review round 2 ---------- */
const ONE = (p, id) => p.evaluate(id => {
  RR.store.data.seen['lesson-planet'] = 1;
  const q = RR.units['4-1-U1'].file.questions.find(x => x.id.endsWith(id));
  RR.nextQuestion = () => ({ q });
  RR.startLesson(RR.game.planet('p3'), q.lesson);
}, id);
const comeBack = async p => {
  await p.reload();
  await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
  await p.evaluate(() => { __rr.speed = 25; });
};
const seenIn = (p, selector) => p.locator(selector).evaluate(e => { const r = e.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.height > 40; });

await check('QA-13 a reload at any point of a flight goes on at the same question with everything kept', async () => {
  const p = await open({ lang: 'both', touch: true }), o = { touch: true };
  await openLesson(p, 7, o);
  const expect = async (z, n, phase, combo) => {
    await openLesson(p, 7, o);
    const s = await state(p), back = await puzzle(p);
    assert.deepEqual([back.id, back.order.join(), s.index, back.phase, s.combo], [z.id, z.order.join(), n, phase, combo]);
  };
  let z = await puzzle(p);
  await launchAt(p, z.answer.moon, o);
  await comeBack(p);
  await expect(z, 0, 'done', 1); // finished, but Next not pressed
  assert.equal((await saved(p)).rescues, 1);
  await p.waitForTimeout(370);
  await p.locator('.foot .next').tap();
  await p.waitForFunction(() => __rr.state.index === 1);
  z = await puzzle(p);
  await comeBack(p);
  await expect(z, 1, 'pick', 1);
  assert.ok(await seenIn(p, '.lr-resume button'), 'start over is in view');
  await launchAt(p, wrongMoons(z)[0], o);
  await comeBack(p);
  await expect(z, 1, 'pick', 1);
  assert.equal(await p.locator('.mp.visited').count(), 1);
  // closed while the rocket is in the air: the second miss counts once, and the alien waits
  await p.evaluate(() => { __rr.speed = .2; });
  await p.locator('.mp').nth(wrongMoons(z)[1]).tap();
  await p.locator('button.lever').tap();
  await comeBack(p);
  await expect(z, 1, 'collect', 1);
  await p.locator('button.lever').tap();
  await p.waitForFunction(() => __rr.state.done && !__rr.state.flying);
  // closed in the air on the way to the right moon
  await p.waitForTimeout(370);
  await p.locator('.foot .next').tap();
  await p.waitForFunction(() => __rr.state.index === 2);
  z = await puzzle(p);
  await p.evaluate(() => { __rr.speed = .2; });
  await p.locator('.mp').nth(z.answer.moon).tap();
  await p.locator('button.lever').tap();
  await comeBack(p);
  const d = await saved(p);
  assert.equal(d.rescues, 3);
  assert.deepEqual(Object.values(d.lessons[lessonId(7)].q).map(v => v[0]), [1, 1, 1], 'each question counted once');
  await expect(z, 2, 'done', 2);
  // play on to the end, with a reload at Hugsby's door
  for (let i = 2; i < 10; i++) {
    if (i > 2) {
      if (i === 7) {
        await p.waitForFunction(() => __rr.screen === 'moment');
        await comeBack(p);
        await p.locator('.lead button').tap();
        await p.locator('.stop').nth(6).tap();
        await p.locator('.moment .next').tap();
      }
      await p.waitForFunction(n => __rr.screen === 'play' && __rr.state.index === n && __rr.puzzle.phase === 'pick', i);
      await launchAt(p, (await puzzle(p)).answer.moon, o);
    }
    await p.waitForTimeout(370);
    await p.locator('.foot .next').tap();
  }
  await p.locator('.moment .next').tap();
  await p.waitForFunction(() => __rr.screen === 'summary');
  const end = (await saved(p)).lessons[lessonId(7)];
  assert.deepEqual([end.best, end.flights, end.now, Object.keys(end.q).length], [9, 1, undefined, 10]);
  assert.equal(await p.locator('.party .art').count(), 10);
  assert.deepEqual(p.errors, []);
});

await check('QA-13 start over, the save switch, and data from the version before', async () => {
  const p = await open({ lang: 'en' });
  await openLesson(p, 7);
  const z = await puzzle(p);
  await launchAt(p, z.answer.moon);
  await comeBack(p);
  await p.locator('.lead button').click();
  assert.match(await p.locator('.stop.now').innerText(), /Go on from question 1/);
  await p.locator('.stop.now').click();
  await p.getByRole('button', { name: 'Start over' }).click();
  assert.equal((await state(p)).index, 0);
  assert.equal((await state(p)).combo, 0);
  assert.notEqual((await puzzle(p)).id, z.id);
  let d = await saved(p);
  assert.equal(d.lessons[lessonId(7)].now, undefined);
  assert.deepEqual(d.lessons[lessonId(7)].q[z.id], [1, 1, 0], 'the record stays');
  // saving off: nothing about the flight is written
  await p.evaluate(() => { RR.store.data.settings.save = false; RR.store.save(); });
  await launchAt(p, (await puzzle(p)).answer.moon);
  assert.deepEqual(await saved(p), { v: 1, settings: { save: false } });
  await comeBack(p);
  await openLesson(p, 7);
  assert.equal(await p.locator('.lr-resume').count(), 0);
  // exactly what the live version writes
  const old = { v: 1, settings: { sound: true, motion: null, shortcuts: true, save: true, lang: 'en' }, lessons: { [lessonId(7)]: { q: { '4-1-U1-L7-004': [2, 1], '4-1-U1-L7-030': [1, 1] }, review: { 'Finding the greatest number': 1 }, flights: 1, best: 6 } }, rescues: 10, hugsby: 4, setsPlayed: {}, launched: [], checks: [], session: 3, seen: { 'lesson-planet': 1 }, built: 2 };
  await p.evaluate(v => localStorage.setItem('rocketRescue.v1', JSON.stringify(v)), old);
  await comeBack(p);
  d = await saved(p);
  assert.deepEqual([d.rescues, d.hugsby, d.session, d.built], [10, 4, 4, 2]);
  assert.deepEqual(d.lessons[lessonId(7)], { ...old.lessons[lessonId(7)], q: { '4-1-U1-L7-004': [2, 1, 0, 1], '4-1-U1-L7-030': [1, 1, 0] }, last: {} });
  await p.locator('.lead button').click();
  assert.match(await p.locator('.stop.now').innerText(), /6\/10/);
  await p.locator('.stop.now').click();
  await launchAt(p, (await puzzle(p)).answer.moon);
  assert.deepEqual(p.errors, []);
});

await check('LE-02 LE-06 S-06 S-08 the adult panel on the lesson screen, and what reset says', async () => {
  for (const lang of ['en', 'ko']) {
    const p = await open({ lang });
    await p.locator('.lead button').click();
    await p.locator('.adult summary').click();
    assert.match(await p.locator('.adult').innerText(), lang === 'en' ? /No first launches/ : /아직 첫 발사 기록이 없어요/);
    await p.locator('.stop.now').click();
    await p.waitForFunction(() => __rr.puzzle);
    await p.locator('.hint-btn').click();
    await launchAt(p, (await puzzle(p)).answer.moon);
    await p.locator('.bar .icon-btn').first().click();
    await p.locator('.adult summary').click();
    const text = await p.locator('.adult').innerText();
    for (const want of lang === 'en'
      ? [/All flights: 0 right alone, 1 right with a hint, 0 missed/, /Latest flight: 0 right alone, 1 right/, /How do you compare when the number of digits is different/, /not been tried with students/, /counted as right alone only without a hint/]
      : [/모든 비행: 혼자 맞힘 0번, 힌트 보고 맞힘 1번, 틀림 0번/, /최근 비행:/, /자릿수가 다를 때와 같을 때 어떻게 비교해/, /아직 학생들과 함께 써 보지 않은/]) assert.match(text, want);
    assert.doesNotMatch(text, /\[object|\{\w+\}/);
    await p.locator('.bar .icon-btn').last().click();
    await p.getByRole('button', { name: lang === 'en' ? 'Reset progress' : '기록 지우기' }).click();
    assert.match(await p.locator('.reset p').innerText(), lang === 'en' ? /lesson records, practice lists/ : /차시별 기록, 연습 목록/);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

// LE-01, QA-15, A11Y-B08, B10, B14: every question whose answer is a greatest or smallest number
for (const [size, langs] of [[[360, 640], ['both']], [[360, 640], ['ko']], [[390, 844], ['both']], [[640, 360], ['both']], [[640, 360], ['en']], [[1280, 800], ['both']], [[1280, 800], ['en']], [[320, 568], ['en']]]) {
  await check(`LE-01 columns, ring and line on all questions with an order, ${size.join('x')} ${langs}`, async () => {
    for (const lang of langs) {
      const p = await open({ lang, size, reduced: true });
      const problems = await p.evaluate(async () => {
        const out = [], frame = () => new Promise(requestAnimationFrame);
        RR.store.data.seen['lesson-planet'] = 1;
        __rr.speed = 500;
        for (const q of RR.units['4-1-U1'].file.questions.filter(x => x.reveal && x.reveal.type === 'altitude')) {
          const say = text => out.push(`${q.id.slice(7)} ${text}`);
          RR.nextQuestion = () => ({ q });
          RR.startLesson(RR.game.planet('p3'), q.lesson);
          const right = __rr.puzzle.answer.moon;
          const launch = async i => { document.querySelectorAll('.mp')[i].click(); document.querySelector('button.lever').click(); while (__rr.state.flying) await frame(); await frame(); };
          await launch((right + 1) % 4);
          for (let turn = 0; turn < 2; turn++) { // after a miss, then after the answer
            const cells = [...document.querySelectorAll('.mp .pc-cell')], group = document.querySelector('.moons').getBoundingClientRect();
            const lefts = {}, columns = +getComputedStyle(document.querySelector('.stage')).getPropertyValue('--cols');
            cells.forEach((c, i) => {
              const box = c.getBoundingClientRect(), label = c.closest('.mp-label').getBoundingClientRect();
              (lefts[i % columns] ||= []).push(Math.round(box.left));
              if (box.left < label.left || box.right > label.right || box.right > group.right + 1) say('digit cut');
              if (c.textContent && parseFloat(getComputedStyle(c).fontSize) * .62 > box.width + 1) say('digits touch');
            });
            if (Object.values(lefts).some(l => Math.max(...l) - Math.min(...l) > 1)) say('columns not in line');
            document.querySelectorAll('.lined .mp, .order .mp').forEach(m => { if (m.offsetHeight < 44) say('low target'); });
            document.querySelectorAll('.lined .number wbr, .order .number .mp-text wbr').forEach(w => { if (getComputedStyle(w).display !== 'none') say('broken name'); });
            const line = document.querySelector('.lr-decide');
            if (!turn) {
              if (document.querySelector('.ring') || line) say('gives the answer after one miss');
              if (RR.needsConverting(q) && cells.length) say('digits shown with the first tip');
              if (document.scrollingElement.scrollWidth > innerWidth) say('sideways');
              await launch(right);
              continue;
            }
            const want = RR.decision(q.reveal), rung = [...document.querySelectorAll('.order .ring')];
            if (cells.length !== 4 * columns) say('no columns after the answer');
            if (!want) { if (rung.length || line) say('a line without a decision'); continue; }
            if (!line || !line.textContent.includes(RR.pick(RR.reveals.decisionText(q.reveal)))) say('no line');
            const digits = rung.map(r => r.textContent).join();
            if (want.lengths ? rung.length !== 1 : digits.split(',').sort().join() !== [want.x, want.y].sort().join()) say('ring ' + digits);
            if (RR.lang === 'both' && document.querySelector('.mp-commas') && document.querySelector('.mp-commas').previousSibling.className !== 'mp-digits') say('English first');
            if (document.scrollingElement.scrollWidth > innerWidth) say('sideways');
          }
        }
        return out;
      });
      assert.deepEqual(problems, [], lang);
      assert.deepEqual(p.errors, []);
      await p.context().close();
    }
  });
}

await check('LE-05 different forms: tip first, digits with the second hint, then the worked example', async () => {
  for (const size of [[390, 844], [1280, 800]]) {
    const p = await open({ lang: 'en', size }), chart = '.pc-cell';
    await ONE(p, 'L7-052');
    await p.locator('.hint-btn').click();
    assert.equal(await p.locator('.lr-tip').count(), 1);
    assert.equal(await p.locator(chart).count(), 0);
    await p.locator('.hint-btn').click();
    await p.waitForFunction(() => document.querySelectorAll('.pc-cell').length >= 36);
    assert.equal(await p.locator('dialog[open]').count(), 0);
    await p.locator('.hint-btn').click();
    await p.locator('dialog[open]').waitFor();
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

for (const size of [[844, 390], [640, 360], [667, 331], [568, 320], [1280, 800], [1024, 768]]) for (const lang of ['ko', 'both', 'en']) for (const third of [0, 1, 2]) {
  await check(`QA-11 lever and Next in view without scrolling, ${size.join('x')} ${lang}, Lesson 7, part ${third + 1} of 3`, async () => {
    const p = await open({ lang, size, touch: size[1] < 500, reduced: true });
    const problems = await p.evaluate(async third => {
      const out = [], frame = () => new Promise(requestAnimationFrame);
      RR.store.data.seen['lesson-planet'] = 1;
      __rr.speed = 500;
      for (const q of RR.units['4-1-U1'].file.questions.filter(x => x.lesson.endsWith('L7')).filter((x, i) => i % 3 === third)) {
        RR.nextQuestion = () => ({ q });
        RR.startLesson(RR.game.planet('p3'), q.lesson);
        const right = __rr.puzzle.answer.moon;
        const look = when => {
          const button = document.querySelector('.foot .next:not([hidden]), .foot button.lever:not([hidden])'), r = button.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          if (r.top < 0 || r.bottom > innerHeight || !button.contains(top)) out.push(`${RR.lang} ${q.id.slice(7)} ${when} ${r.top | 0}-${r.bottom | 0}`);
        };
        const launch = async i => { if (i !== null) document.querySelectorAll('.mp')[i].click(); document.querySelector('button.lever').click(); while (__rr.state.flying) await frame(); await frame(); };
        await frame();
        look('pick');
        await launch((right + 1) % 4);
        look('miss');
        await launch((right + 2) % 4);
        look('second miss');
        await launch(null);
        look('done');
        scrollTo(0, 0);
        await frame();
        look('done, at the top');
        scrollTo(0, 9999);
        await frame();
        look('done, at the bottom');
      }
      return out;
    }, third);
    assert.deepEqual(p.errors, []);
    await p.context().close();
    assert.deepEqual(problems, []);
  });
}

await check('QA-12 small phone: after a miss every moon that is left is above the lever bar, all of Lesson 7', async () => {
  const left = {};
  for (const lang of ['both', 'ko']) {
    const p = await open({ lang, size: [360, 640], reduced: true });
    left[lang] = await p.evaluate(async () => {
      const out = [], frame = () => new Promise(requestAnimationFrame);
      RR.store.data.seen['lesson-planet'] = 1;
      __rr.speed = 500;
      for (const q of RR.units['4-1-U1'].file.questions.filter(x => x.lesson.endsWith('L7'))) {
        RR.nextQuestion = () => ({ q });
        RR.startLesson(RR.game.planet('p3'), q.lesson);
        document.querySelectorAll('.mp')[(__rr.puzzle.answer.moon + 1) % 4].click();
        document.querySelector('button.lever').click();
        while (__rr.state.flying) await frame();
        await frame();
        const bar = document.querySelector('.foot').getBoundingClientRect().top, head = document.querySelector('.bar').getBoundingClientRect().bottom;
        const hidden = [...document.querySelectorAll('.mp:not(.visited)')].filter(m => { const r = m.querySelector('.mp-label').getBoundingClientRect(); return r.bottom > bar + 1 || r.top < head - 1; }).length;
        const tip = document.querySelector('.lr-tip').getBoundingClientRect();
        if (hidden) out.push(`${q.id.slice(7)} ${hidden} moons`);
        if (tip.top < head - 1) out.push(`${q.id.slice(7)} tip ${Math.round(head - tip.top)}`);
      }
      return out;
    });
    await p.context().close();
  }
  assert.deepEqual(left, { both: [], ko: [] });
});

for (const [size, lang] of [[[800, 1280], 'both'], [[360, 640], 'both'], [[844, 390], 'both'], [[390, 844], 'en']]) {
  await check(`QA-14 no line starts with a comma, all 700 questions, ${size.join('x')}`, async () => {
    const p = await open({ lang, size });
    const bad = await p.evaluate(() => {
      const out = [], range = document.createRange();
      for (const q of RR.units['4-1-U1'].file.questions) {
        RR.nextQuestion = () => ({ q });
        RR.startLesson(RR.game.planet('p3'), q.lesson);
        for (const line of document.querySelectorAll('.lq .ln')) {
          const walk = document.createTreeWalker(line, 4);
          let bottom = null;
          while (walk.nextNode()) [...walk.currentNode.data].forEach((c, i) => {
            range.setStart(walk.currentNode, i);
            range.setEnd(walk.currentNode, i + 1);
            const r = range.getBoundingClientRect();
            if (!r.width || c === ' ') return;
            if (c === ',' && bottom !== null && r.top > bottom - 4) out.push(q.id);
            bottom = r.bottom;
          });
        }
      }
      return out;
    });
    assert.deepEqual(bad, []);
    await p.context().close();
  });
}

await check('QA-16 a damaged lesson file is explained in the language chosen afterwards', async () => {
  const s = await serve((path, was) => (path.startsWith('/lessons/') ? JSON.stringify({ ...unit, questions: unit.questions.map((q, i) => (i ? q : { ...q, answer: 9 })) }) : was)), p = await open({ url: s.url, lang: 'ko' });
  await p.locator('.lang-switch [data-code=en]').click();
  await p.locator('.lead button').click();
  assert.match(await p.locator('.error li').first().innerText(), /the answer must be a position/);
  s.close();
});

await check('A11Y-B11 focus stays where it was put, and is never lost after a second miss', async () => {
  const p = await open({ lang: 'en' });
  await p.locator('.lead button').click();
  await p.waitForFunction(() => document.activeElement.classList.contains('now'));
  await p.locator('.lang-switch button').first().click();
  await p.waitForTimeout(250);
  assert.equal(await p.evaluate(() => document.activeElement.dataset.code), 'ko');
  await ONE(p, 'L6-051');
  const z = await puzzle(p);
  for (const moon of wrongMoons(z).slice(0, 2)) {
    const n = (await state(p)).attempt;
    await p.keyboard.press(String(moon + 1));
    await p.keyboard.press('l');
    await p.waitForFunction(k => __rr.state.attempt === k + 1 && !__rr.state.flying, n);
  }
  assert.equal(await p.evaluate(() => document.activeElement.className.split(' ')[0]), 'lever');
});

await check('A11Y-B12 Korean words in English text are marked as Korean', async () => {
  const p = await open({ lang: 'en' }), left = new Set();
  const scan = async where => (await p.evaluate(() => {
    const out = [], walk = document.createTreeWalker(document.body, 4);
    while (walk.nextNode()) {
      const e = walk.currentNode.parentElement;
      if (/[가-힣]/.test(walk.currentNode.data) && !e.closest('script,style,noscript') && e.closest('[lang]').lang !== 'ko') out.push(walk.currentNode.data.slice(0, 40));
    }
    return out;
  })).forEach(t => left.add(`${where}: ${t}`));
  await scan('map');
  await p.locator('.lead button').click();
  await p.waitForFunction(() => __rr.screen === 'unit');
  await scan('unit');
  for (const id of ['L7-052', 'L5-001', 'L4-051', 'L6-051', 'L5-041']) {
    await ONE(p, id);
    const z = await puzzle(p);
    await launchAt(p, wrongMoons(z)[0]);
    await scan(id);
    await launchAt(p, z.answer.moon);
    await scan(id);
  }
  assert.deepEqual([...left], []);
});

await check('A11Y-B13 200% text at 390 px: no sideways scroll on the lesson screen, hops and order', async () => {
  for (const lang of ['both', 'en']) {
    const p = await open({ lang });
    await p.addStyleTag({ content: 'html{font-size:200%!important}' });
    await p.waitForTimeout(100);
    const wide = () => p.evaluate(() => document.scrollingElement.scrollWidth);
    await p.locator('.lead button').click();
    await p.waitForFunction(() => __rr.screen === 'unit');
    assert.ok(await wide() <= 390, 'unit');
    for (const id of ['L6-051', 'L7-062', 'L7-052', 'L5-100']) {
      await ONE(p, id);
      await launchAt(p, (await puzzle(p)).answer.moon);
      assert.ok(await wide() <= 390, id);
    }
    await p.context().close();
  }
});

await check('A11Y-B13 200% text: the button bar covers nothing beside it, and long numbers keep readable digits', async () => {
  for (const size of [[1280, 800], [390, 844], [320, 568]]) for (const id of ['L7-004', 'L7-052', 'L5-100']) {
    const p = await open({ lang: 'both', size });
    await p.addStyleTag({ content: 'html{font-size:200%!important}' });
    await p.waitForTimeout(100);
    await ONE(p, id);
    const covered = await p.evaluate(() => [...document.querySelectorAll('.mp')].filter(m => {
      m.scrollIntoView({ block: 'center' });
      const r = m.querySelector('.mp-label').getBoundingClientRect();
      return !m.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    }).length);
    assert.equal(covered, 0, `${size} ${id} covered`);
    await launchAt(p, (await puzzle(p)).answer.moon);
    const [wide, small] = await p.evaluate(() => [document.scrollingElement.scrollWidth - innerWidth, Math.min(...[...document.querySelectorAll('.order .pc-cell:not(.none)')].map(e => parseFloat(getComputedStyle(e).fontSize)))]);
    if (size[0] >= 390) assert.ok(wide <= 0, `${size} ${id} sideways`);
    assert.ok(small >= 11, `${size} ${id} digits ${small}`);
    await p.context().close();
  }
});

await check('A11Y-B12 spoken messages in English mark their Korean parts', async () => {
  const p = await open({ lang: 'en' });
  await ONE(p, 'L4-051');
  await launchAt(p, wrongMoons(await puzzle(p))[0]);
  await p.waitForFunction(() => /Make groups/.test(document.getElementById('status').textContent));
  assert.deepEqual(await p.locator('#status [lang=ko]').allTextContents(), ['만', '억', '조']);
});

await check('A11Y-B15 Both with only an English voice reads the English lines', async () => {
  const p = await open({ lang: 'both' });
  await p.addInitScript(() => {
    window.__spoke = [];
    const voice = { localService: true, lang: 'en-US', name: 'e' };
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [voice], speak: u => __spoke.push([u.lang, u.text]), cancel() {}, addEventListener() {} } });
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  });
  await comeBack(p);
  await ONE(p, 'L7-041');
  await launchAt(p, (await puzzle(p)).answer.moon);
  await p.locator('.read-btn').click();
  const [[lang, text]] = await p.evaluate(() => __spoke);
  assert.equal(lang, 'en-US');
  assert.doesNotMatch(text, /[가-힣<>]/);
  assert.match(text, /is less than|is greater than/);
  await p.evaluate(() => { RR.game.changeLanguage('ko'); });
  assert.equal(await p.locator('.read-btn').isVisible(), false, 'Korean only: no English voice');
});

await check('A11Y-B16 the map rocket is clear of every planet, and left-out hops are said', async () => {
  for (const lang of ['ko', 'en', 'both']) for (const size of [[390, 844], [360, 640], [320, 568], [430, 932], [844, 390], [768, 1024], [1280, 800]]) {
    const p = await open({ lang, size });
    await p.waitForTimeout(150);
    const over = await p.evaluate(() => {
      const s = document.querySelector('.map-ship').getBoundingClientRect(), inset = s.width * .12;
      return [...document.querySelectorAll('.pl .go, .pl b')].filter(e => { const r = e.getBoundingClientRect(); return Math.min(r.right, s.right - inset) > Math.max(r.left, s.left + inset) && Math.min(r.bottom, s.bottom) > Math.max(r.top, s.top); }).map(e => e.textContent);
    });
    assert.deepEqual(over, [], `${lang} ${size}`);
    await p.context().close();
  }
  const p = await open({ lang: 'en' });
  const id = unit.questions.find(q => q.reveal && q.reveal.type === 'jumps' && q.reveal.points.length > 6).id;
  await ONE(p, id);
  await launchAt(p, (await puzzle(p)).answer.moon);
  assert.match(await p.locator('.jp').textContent(), /some hops not shown/);
});

await browser.close();
server.close();
console.log(`\n${passed}/${ran} passed`);
process.exit(passed === ran ? 0 : 1);
