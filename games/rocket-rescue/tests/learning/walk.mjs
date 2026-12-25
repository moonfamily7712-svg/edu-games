// Simulated players on the real page. node tests/learning/walk.mjs <folder for pictures>
import { serve, playwright } from '../developer/lib.mjs';
import { mkdirSync } from 'node:fs';
const out = process.argv[2] || '/tmp/rr-learning'; mkdirSync(out, { recursive: true });
const { chromium } = playwright(), server = await serve(), browser = await chromium.launch();
const profiles = { struggling: { size: [390, 844], p: [.3, .2, .1], hint: .3 }, typical: { size: [820, 1180], p: [.8, .6, .5], hint: .1 }, advanced: { size: [1280, 800], p: [1, 1, 1], hint: 0 } };
for (const [name, o] of Object.entries(profiles)) {
  const c = await browser.newContext({ viewport: { width: o.size[0], height: o.size[1] }, locale: 'ko-KR' }), p = await c.newPage(), errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(server.url); await p.waitForFunction(() => window.__rr && __rr.screen === 'map'); await p.evaluate(() => { __rr.speed = 25; });
  await p.locator('.lead button').first().click(); await p.waitForFunction(() => __rr.screen === 'unit'); await p.screenshot({ path: `${out}/${name}-unit.png` });
  const flights = 2; 
  for (let f = 0; f < flights; f++) {
    if (!f) await p.locator('.stop').nth(6).click(); else await p.locator('.btn-row .next').click();
    const log = [];
    for (let i = 0; i < 10; i++) {
      if (i === 7) { await p.waitForFunction(() => __rr.screen === 'moment'); await p.locator('.moment .next').click(); }
      await p.waitForFunction(n => __rr.screen === 'play' && __rr.state.index === n && __rr.puzzle && __rr.puzzle.phase === 'pick', i);
      const z = await p.evaluate(() => __rr.puzzle), shot = s => p.screenshot({ path: `${out}/${name}-${f}-${i}-${s}.png`, fullPage: true });
      const hint = Math.random() < o.hint; if (hint) { await p.locator('.hint-btn').click(); if (!f) await shot('hint'); }
      const launch = async m => { const n = await p.evaluate(() => __rr.state.attempt); if (m !== null) await p.locator('.mp').nth(m).click(); await p.locator('button.lever').click(); await p.waitForFunction(k => __rr.state.attempt === k + 1 && !__rr.state.flying, n); };
      const wrong = [0, 1, 2, 3].filter(k => k !== z.answer.moon).sort(() => Math.random() - .5); let t = 0;
      if (Math.random() < o.p[z.level - 1]) await launch(z.answer.moon);
      else { t = 1; await launch(wrong[0]); if (!f) await shot('miss1'); if (Math.random() < .5) await launch(z.answer.moon); else { t = 2; await launch(wrong[1]); if (!f) await shot('miss2'); await launch(null); } }
      if (!f) await shot('done');
      log.push(`${z.id.slice(-3)} ${z.question.skill.en}${hint ? ' H' : ''} m${t}`);
      await p.waitForTimeout(380); await p.locator('.foot .next').click();
    }
    await p.waitForFunction(() => __rr.screen === 'moment'); await p.locator('.moment .next').click(); await p.waitForFunction(() => __rr.screen === 'summary');
    await p.locator('.adult summary').click(); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/${name}-${f}-summary.png`, fullPage: true });
    console.log(name, f + 1, log.join('; ')); console.log('  ', (await p.locator('.sum-card').innerText()).replace(/\n+/g, ' / '));
  }
  // where can an adult find the record without finishing another flight?
  await p.locator('.btn-row button').nth(2).click(); await p.waitForFunction(() => __rr.screen === 'unit');
  console.log('   adult record on lesson screen:', await p.locator('.adult-skills').count(), 'errors', errors.length);
  await c.close();
}
await browser.close(); server.close();
