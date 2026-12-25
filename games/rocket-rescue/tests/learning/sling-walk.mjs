// Pictures and rechecks on the real page. node tests/learning/sling-walk.mjs <folder>
import { serve, playwright } from '../developer/lib.mjs';
const out = process.argv[2] || '/tmp/la', { chromium } = playwright(), server = await serve(), browser = await chromium.launch();
async function open(size = [390, 844], lang = 'ko') {
  const c = await browser.newContext({ viewport: { width: size[0], height: size[1] }, locale: 'ko-KR' });
  await c.addInitScript(l => { if (!localStorage.length) localStorage.setItem('rocketRescue.v1', JSON.stringify({ v: 1, settings: { lang: l } })); }, lang);
  const p = await c.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await p.goto(server.url); await p.waitForFunction(() => window.__rr && __rr.screen === 'map'); await p.evaluate(() => { __rr.speed = 25; }); return p;
}
const show = (p, unit, lesson, id, at) => p.evaluate(({ unit, lesson, id, at }) => {
  const all = RR.questionsOf(unit, lesson), q = all.find(x => x.id === `${lesson}-${id}`), i = at ?? RR.FLIGHT_LEVELS.indexOf(q.level), used = new Set([q.id]), items = [];
  for (let n = 0; n < i; n++) { const z = all.find(x => x.level === RR.FLIGHT_LEVELS[n] && !used.has(x.id)); used.add(z.id); items.push([z.id, '0123', '', 'done', 0]); }
  items.push([q.id, '0123', '', 'pick', 0, ...(q.scene ? [[]] : [])]);
  const r = RR.newLessonRecord(); r.now = { i, items, missed: [], plan: null, review: [], left: 2, counted: true };
  RR.store.data.lessons[lesson] = r; RR.openLesson(RR.game.planet(unit === '4-1-U2' ? 'p6' : 'p3'), lesson);
}, { unit, lesson, id, at }).then(() => p.waitForFunction(i => __rr.puzzle && __rr.puzzle.id === i, `${lesson}-${id}`));
const land = async (p, n) => { await p.waitForFunction(k => __rr.state.attempt === k && !__rr.state.flying, n); await p.waitForTimeout(250); };
const text = async (p, tag) => console.log(tag, '|', (await p.locator('#report').innerText()).replace(/\n+/g, ' / '));
if (!process.env.ONLY7) for (const [name, id, shots, size, at] of [['right', '001', [60, 130], [390, 844]], ['left', '015', [80], [390, 844]], ['between', '041', [140, 40], [390, 844]], ['who', '055', [130], [390, 844]], ['fix', '069', [165, 25], [390, 844]], ['gap', '091', [160, 100], [390, 844]], ['gap2', '096', [130, 75], [390, 844]], ['three', '081', [115], [390, 844]], ['boss', '081', [115], [1280, 800], 8], ['tool', '029', [], [390, 844]]]) {
  const p = await open(size); await show(p, '4-1-U2', '4-1-U2-L2', id, at);
  const shot = s => p.screenshot({ path: `${out}/${name}-${s}.png` }); await p.waitForTimeout(300); await shot('0'); await text(p, name + ' idle');
  let n = 0;
  for (const v of shots) {
    if (name === 'who') await p.locator('.sa-card', { hasText: v + '°' }).click(); else { await p.locator('.sa-spin').blur(); await p.locator('.sa-spin').focus(); await p.keyboard.type(String(v)); }
    await p.locator('button.lever').click(); await land(p, ++n); await shot(String(n)); await text(p, `${name} fired ${v}`);
  }
  await p.context().close();
}
// LE-01, LE-02, LE-05, LE-06
const p = await open(), log = [];
const ids = await p.evaluate(() => RR.questionsOf('4-1-U1', '4-1-U1-L7').filter(q => RR.decision(q.reveal)).map(q => [q.id.slice(-3), q.skill.en, RR.needsConverting(q)]));
const n = {}; ids.forEach(([, s]) => { n[s] = (n[s] || 0) + 1; }); console.log('questions with a deciding line', n);
let bad = 0;
for (const [id, , conv] of ids) {
  await show(p, '4-1-U1', '4-1-U1-L7', id);
  if (conv) { await p.locator('.hint-btn').click(); if (await p.locator('#report .pc, .mp-digits').count()) { bad++; log.push(id + ' digits at first hint'); } await p.locator('.hint-btn').click(); await p.waitForTimeout(120); if (!await p.locator('#report .pc, .mp-digits').count()) { bad++; log.push(id + ' no digits at second hint'); } }
  const z = await p.evaluate(() => __rr.puzzle); await p.locator('.mp').nth(z.answer.moon).click(); await p.locator('button.lever').click(); await land(p, 1);
  const line = await p.locator('.lr-decide').innerText().catch(() => ''), rings = await p.locator('.stage .ring, .mp .ring').count();
  const d = await p.evaluate(() => RR.decision(__rr.puzzle.question.reveal)), a = BigInt(d.answer), r = BigInt(d.rival);
  const truth = d.sign === '>' ? a > r : a < r;
  if (!line || !truth || (!d.lengths && !rings)) { bad++; log.push(`${id} line "${line}" rings ${rings}`); }
  if (['013', '020'].includes(id) || conv && !log.shot) { if (conv) log.shot = 1; await p.screenshot({ path: `${out}/L7-${id}.png` }); console.log(id, line, 'rings', rings); }
}
console.log('L7 problems', bad, log.slice(0, 8));
await p.evaluate(() => RR.game.planet && RR.lessonPlanet.open(RR.game.planet('p3'))); await p.locator('.adult summary').click(); await p.waitForTimeout(200); await p.screenshot({ path: `${out}/adult-u1.png`, fullPage: true }); console.log((await p.locator('.adult').innerText()).replace(/\n+/g, ' / '));
await show(p, '4-1-U2', '4-1-U2-L2', '001'); await p.keyboard.press('1'); await p.keyboard.type('20'); await p.locator('button.lever').click(); await land(p, 1);
await p.evaluate(() => RR.lessonPlanet.open(RR.game.planet('p6'))); await p.locator('.adult summary').click(); console.log((await p.locator('.adult').innerText()).replace(/\n+/g, ' / '));
await browser.close(); server.close();
