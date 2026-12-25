// LE-02 on the sling: one right alone, one right after a hint, one missed. node tests/learning/sling-record.mjs
import { serve, playwright } from '../developer/lib.mjs';
const server = await serve(), browser = await playwright().chromium.launch(), c = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' }), p = await c.newPage();
await c.addInitScript(() => { if (!localStorage.length) localStorage.setItem('rocketRescue.v1', JSON.stringify({ v: 1, settings: { lang: 'ko' } })); });
await p.goto(server.url); await p.waitForFunction(() => window.__rr && __rr.screen === 'map'); await p.evaluate(() => { __rr.speed = 25; RR.openLesson(RR.game.planet('p6'), '4-1-U2-L2'); });
const shoot = async v => { await p.locator('.sa-spin').blur(); await p.locator('.sa-spin').focus(); await p.keyboard.type(String(v)); const n = await p.evaluate(() => __rr.state.attempt); await p.locator('button.lever').click(); await p.waitForFunction(k => __rr.state.attempt === k && !__rr.state.flying, n + 1); };
for (let i = 0; i < 3; i++) {
  await p.waitForFunction(n => __rr.state.index === n && __rr.puzzle?.phase === 'pick', i);
  const z = await p.evaluate(() => __rr.puzzle); console.log(i, z.id, z.question.skill.ko, ['alone', 'hint', 'missed'][i], '|', (await p.locator('#report').innerText()).replace(/\n+/g, ' '));
  if (i === 1) await p.locator('.hint-btn').click();
  if (i === 2) { await shoot(z.answer.angle > 90 ? z.answer.angle - 10 : z.answer.angle + 10); console.log('ten off:', (await p.locator('#report').innerText()).replace(/\n+/g, ' ')); }
  await shoot(z.answer.angle); await p.waitForTimeout(400); await p.locator('.foot .next').click();
}
await p.waitForTimeout(300); await p.evaluate(() => RR.lessonPlanet.open(RR.game.planet('p6'))); await p.locator('.adult summary').click(); console.log((await p.locator('.adult').innerText()).replace(/\n+/g, ' / '));
await browser.close(); server.close();
