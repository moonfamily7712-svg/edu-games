// node tests/developer/dock-flash.mjs [questions, such as L3-041,L4-046]     SIZES=390x844,1280x800
// Flicker of the shows of Unit 4, Lessons 3 to 5 (WCAG 2.3.1, QA-73): the area in a window of 341 x 256 px that turns brighter or darker more than 6 times within a second
// (a change of a tenth of full brightness or more, the darker side below .8). 21,824 px² is the limit.
// The clock of the game and the CSS animations stand still between two pictures, so that every picture of a 60 Hz screen counts, however busy the machine is.
import assert from 'node:assert/strict';
import { serve, playwright } from './lib.mjs';

const LIMIT = 21824, KEEP = 'L3-001,L3-041,L3-042,L3-043,L3-047,L3-067,L3-081,L3-091,L4-001,L4-041,L4-042,L4-045,L4-046,L4-081,L5-001,L5-041,L5-086,L5-091';
const ids = (process.argv[2] || KEEP).split(','), sizes = (process.env.SIZES || '390x844,1280x800').split(',').map(s => s.split('x').map(Number));
const server = await serve(), browser = await playwright().chromium.launch({ args: ['--disable-frame-rate-limit', '--disable-gpu-vsync'] });
let bad = 0;
for (const [W, H] of sizes) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, locale: 'ko-KR', reducedMotion: 'no-preference' });
  await context.addInitScript(() => {
    if (!localStorage.length) localStorage.setItem('rocketRescue.v1', JSON.stringify({ v: 1, settings: { lang: 'en', shortcuts: true } }));
    const raf = window.requestAnimationFrame.bind(window), cancel = window.cancelAnimationFrame.bind(window), clock = performance.now.bind(performance);
    let list = [], hold = false, at = 0, id = 1e6;
    performance.now = () => (hold ? at : clock());
    window.requestAnimationFrame = f => { if (!hold) return raf(() => f(performance.now())); list.push([++id, f]); return id; };
    window.cancelAnimationFrame = n => { list = list.filter(z => z[0] !== n); cancel(n); };
    window.__hold = () => { at = clock(); hold = true; };
    window.__step = ms => { at += ms; const now = list; list = []; now.forEach(z => z[1](at)); document.getAnimations().forEach(a => { if (getComputedStyle(a.effect.target, a.effect.pseudoElement).animationPlayState === 'paused') return; if (a.currentTime + ms >= a.effect.getComputedTiming().endTime) a.finish(); else { a.pause(); a.currentTime += ms; } }); };
    window.__free = () => { hold = false; document.getAnimations().forEach(a => a.play()); const now = list; list = []; now.forEach(z => window.requestAnimationFrame(z[1])); };
    // brightness of a picture, a cell for 4 x 4 px
    window.__frames = [];
    window.__add = async data => {
      const im = new Image();
      im.src = 'data:image/jpeg;base64,' + data;
      await im.decode();
      const c = document.createElement('canvas'), w = c.width = Math.round(innerWidth / 4), h = c.height = Math.round(innerHeight / 4), x = c.getContext('2d', { willReadFrequently: true });
      x.imageSmoothingQuality = 'high';
      x.drawImage(im, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data, out = new Float32Array(w * h), lin = v => (v / 255 <= .04045 ? v / 255 / 12.92 : ((v / 255 + .055) / 1.055) ** 2.4);
      for (let i = 0; i < out.length; i++) out[i] = .2126 * lin(d[4 * i]) + .7152 * lin(d[4 * i + 1]) + .0722 * lin(d[4 * i + 2]);
      __frames.push(out);
    };
    window.__count = () => {
      const w = Math.round(innerWidth / 4), h = Math.round(innerHeight / 4), many = new Uint8Array(w * h);
      for (let i = 0; i < many.length; i++) {
        const when = [];
        let way = 0, ref = __frames[0][i];
        __frames.forEach((f, n) => { const by = f[i] - ref; if (Math.abs(by) >= .1 && Math.min(f[i], ref) < .8 && Math.sign(by) !== way) { when.push(n); way = Math.sign(by); ref = f[i]; } else if (way && Math.sign(by) === way) ref = f[i]; });
        let most = 0;
        for (let a = 0, z = 0; z < when.length; z++) { while (when[z] - when[a] > 60) a++; most = Math.max(most, z - a + 1); }
        many[i] = most > 6 ? 1 : 0;
      }
      const ww = Math.min(w, 85), wh = Math.min(h, 64);
      let top = 0;
      for (let y = 0; y + wh <= h; y += 2) for (let x = 0; x + ww <= w; x += 2) { let n = 0; for (let j = y; j < y + wh; j++) for (let i = x; i < x + ww; i++) n += many[j * w + i]; top = Math.max(top, n); }
      __frames.length = 0;
      return top * 16;
    };
  });
  const p = await context.newPage(), cdp = await context.newCDPSession(p);
  await p.goto(server.url);
  await p.waitForFunction(() => window.__rr && __rr.screen === 'map');
  for (const short of ids) {
    const id = '4-1-U4-' + short;
    await p.evaluate(id => {
      const lesson = id.slice(0, 9), all = RR.questionsOf('4-1-U4', lesson), q = all.find(x => x.id === id), i = RR.FLIGHT_LEVELS.indexOf(q.level), used = new Set([id]), items = [];
      for (let n = 0; n < i; n++) { const z = all.find(x => x.level === RR.FLIGHT_LEVELS[n] && !used.has(x.id)); used.add(z.id); items.push([z.id, '0123', '', 'done', 0]); }
      items.push([id, '0123', '', 'pick', 0]);
      const r = RR.newLessonRecord();
      r.now = { i, items, missed: [], plan: null, review: [], left: 2, counted: true };
      RR.store.data.lessons[lesson] = r;
      document.querySelectorAll('.screen').forEach(e => { e.dataset.old = '1'; });
      RR.openLesson(RR.game.planet('p8'), lesson);
    }, id);
    await p.waitForFunction(id => !document.querySelector('.screen[data-old]') && (__rr.screen === 'moment' || __rr.screen === 'play' && __rr.puzzle?.id === id), id);
    if (await p.evaluate(() => __rr.screen) === 'moment') { await p.locator('.moment .next').click(); await p.waitForFunction(id => __rr.screen === 'play' && __rr.puzzle?.id === id, id); }
    const { way, answer, ring } = await p.evaluate(() => { const { way, answer, question: q } = __rr.puzzle; return { way, answer, ring: q.dock.kind === 'digits' ? q.answer : '①②③④'.indexOf(q.choices.ko[q.answer].trim()) }; });
    if (way === 'N') { await p.locator('#cs-input').focus(); await p.keyboard.type(String(answer)); } else if (way === 'D') await p.locator(`.dk-pad[data-ring="${ring}"]`).click(); else await p.locator('.cs-card').nth(answer).click();
    await p.waitForTimeout(500);
    await p.evaluate(() => { __hold(); document.querySelector('button.lever').click(); });
    for (let n = 0; n < 184; n++) {
      const y = await p.evaluate(() => new Promise(r => { __step(1000 / 60); setTimeout(() => r(scrollY), 0); }));
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 80, optimizeForSpeed: true, clip: { x: 0, y, width: W, height: H, scale: .5 } });
      await p.evaluate(d => __add(d), data);
    }
    const area = await p.evaluate(() => { __free(); return __count(); });
    if (area > LIMIT) bad++;
    console.log(`${area > LIMIT ? 'FAIL' : 'ok  '} ${short} ${W}x${H}: ${area} px²`);
    await p.waitForTimeout(600);
  }
  await context.close();
}
await browser.close();
server.close();
assert.equal(bad, 0, `${bad} shows above ${LIMIT} px²`);
