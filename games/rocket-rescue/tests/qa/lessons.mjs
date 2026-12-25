// node lessons.mjs play LANG WxH LESSON [shots]  : a whole flight by real clicks or taps, two misses on question 5 and one on 2 and 9
// The right moon is found from the ORIGINAL source file by the text on the moons, never from the game's own answer.
import * as q from './qalib.mjs'; import { readFileSync, mkdirSync } from 'node:fs'; import assert from 'node:assert/strict';
export const src = JSON.parse(readFileSync(process.env.LESSON_SOURCE || '/tmp/data/rocket-rescue-grade-4-1.json', 'utf8'));
export const byId = new Map(src.questions.map(z => [z.id, z])), out = '/tmp/qa/l'; mkdirSync(out, { recursive: true });
const clean = s => s.replace(/\s+/g, ' ').trim();
export const hit = (p, l) => p.touch ? l.tap() : l.click();
export async function start(b, url, lang, [w, h], o = {}) { const p = await q.open(b, url, { size: [w, h], touch: w < 1000, lang, speed: 25, ...o }); p.touch = w < 1000; return p; }
export async function toLesson(p, n) { await hit(p, p.locator('.lead button')); await p.waitForFunction(() => __rr.screen === 'unit'); if (n) { await hit(p, p.locator('.stop').nth(n - 1)); await ready(p); } }
export const ready = p => p.waitForFunction(() => (__rr.screen === 'play' && document.querySelector('.mp')) || __rr.screen === 'moment' || __rr.screen === 'summary');
// what the child sees, compared with the source
export async function look(p, lang) {
  const id = (await q.pz(p)).id, z = byId.get(id); assert.ok(z, 'id in source');
  const seen = await p.evaluate(() => { const v = e => [...e.querySelectorAll('.tx')].map(t => [t.lang, t.innerText]); return { q: v(document.querySelector('.lq-text')), m: [...document.querySelectorAll('.mp')].map(b => v(b.querySelector('.mp-text'))), pic: !!document.querySelector('.lq-pic') }; });
  const L = lang === 'both' ? ['ko', 'en'] : [lang];
  for (const l of L) { const t = seen.q.find(x => x[0] === l); if (t) assert.equal(clean(t[1]), clean(z.question[l]), id); else assert.equal(z.question.ko, z.question.en); }
  const idx = seen.m.map(m => { const c = L.map(l => { const t = m.find(x => x[0] === l) || m[0]; return z.choices[l].findIndex(x => clean(x) === clean(t[1])); }); assert.ok(c[0] >= 0 && c.every(x => x === c[0]), `${id} label ${JSON.stringify(m)}`); return c[0]; });
  assert.deepEqual([...idx].sort(), [0, 1, 2, 3], id); assert.equal(seen.pic, !!z.image, id + ' picture');
  if (/^[①②③④]/.test(z.choices.ko[0])) assert.ok(z.choices.ko[idx[0]].startsWith('①'));
  return { z, idx, right: idx.indexOf(z.answer) };
}
export async function launch(p, i) { const n = (await q.st(p)).attempt; if (i != null) await hit(p, p.locator('.mp').nth(i)); await hit(p, p.locator('button.lever')); await p.waitForFunction(n => __rr.state.attempt === n + 1 && !__rr.state.flying, n); }
export async function go(p) { await p.waitForTimeout(380); await hit(p, p.locator('.foot .next')); await ready(p); }
export async function pass(p) { while (await p.evaluate(() => __rr.screen) === 'moment') { await hit(p, p.locator('.moment .next')); await p.waitForFunction(() => __rr.screen !== 'moment'); await ready(p); } }
// clipped or overlapping things, in CSS px
export const geometry = p => p.evaluate(() => { const bad = [], W = innerWidth, r = e => e.getBoundingClientRect(), vis = e => { const b = r(e); return b.width && b.height; };
  if (document.documentElement.scrollWidth > W) bad.push('sideways scroll');
  const labels = [...document.querySelectorAll('.mp-label')].filter(vis); for (const l of labels) { const b = r(l); if (b.left < -1 || b.right > W + 1) bad.push('label off screen ' + l.innerText); if (l.scrollWidth > l.clientWidth + 1) bad.push('label text clipped ' + l.innerText); }
  labels.forEach((a, i) => labels.slice(i + 1).forEach(c => { const x = r(a), y = r(c), w = Math.min(x.right, y.right) - Math.max(x.left, y.left), h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top); if (w > 2 && h > 2) bad.push('labels overlap'); }));
  const rk = document.querySelector('.mp-rocket'); if (rk) { const k = r(rk), cx = k.left + k.width / 2; for (const l of labels) { const t = r(l.querySelector('.mp-text')), w = Math.min(k.right - k.width * .25, t.right) - Math.max(k.left + k.width * .25, t.left), h = Math.min(k.bottom, t.bottom) - Math.max(k.top, t.top); if (w > 6 && h > 6) bad.push('rocket box over label ' + Math.round(w) + 'x' + Math.round(h)); } }
  for (const s of ['button.lever', '.foot .next']) { const e = document.querySelector(s); if (e && vis(e)) { const b = r(e); if (b.bottom > innerHeight + 1 || b.top < 0) bad.push(s + ' off screen ' + Math.round(b.top) + '-' + Math.round(b.bottom)); } }
  for (const e of document.querySelectorAll('.lq .tx, .report .tx, .mp .tx')) if (vis(e) && parseFloat(getComputedStyle(e).fontSize) < 13) bad.push('small text ' + getComputedStyle(e).fontSize); return [...new Set(bad)]; });
export async function flight(p, lang, { miss1 = [1, 8], miss2 = [4], shots = '', geo = [] } = {}) {
  const ids = []; const shot = async n => { await p.waitForTimeout(200); const g = await geometry(p); if (g.length) geo.push(n + ': ' + g.join('; ')); if (shots) await p.screenshot({ path: `${out}/${shots}-${n}.png` }); };
  for (let i = 0; i < 10; i++) { if (shots && await p.evaluate(() => __rr.screen) === 'moment') { await p.waitForTimeout(250); await p.screenshot({ path: `${out}/${shots}-intro.png` }); } await pass(p); assert.equal((await q.st(p)).index, i);
    const { z, right } = await look(p, lang), wrong = [0, 1, 2, 3].filter(k => k !== right); ids.push(z.id); assert.equal(z.level, i < 4 ? 1 : i < 8 ? 2 : 3); await shot(i + '-ask');
    if (miss1.includes(i) || miss2.includes(i)) { await launch(p, wrong[0]); assert.equal(await p.locator('.mp.right').count(), 0); assert.ok(await p.locator('.lr-tip').isVisible()); const n = (await q.st(p)).attempt; await (p.touch ? p.locator('.mp').nth(wrong[0]).tap({ force: true }) : p.locator('.mp').nth(wrong[0]).click({ force: true })); await p.locator('.mp').nth(wrong[0]).getAttribute('aria-checked').then(v => assert.equal(v, 'false')); assert.equal((await q.st(p)).attempt, n); await shot(i + '-miss'); }
    if (miss2.includes(i)) { await launch(p, wrong[1]); assert.equal((await q.st(p)).done, false); assert.equal(await p.locator('.mp.right').count(), 1); const c = await p.locator('.mp.right .mp-text .tx').first().innerText(); assert.ok([z.choices.ko[z.answer], z.choices.en[z.answer]].map(clean).includes(clean(c)), 'glowing moon is the source answer'); await shot(i + '-second'); await launch(p); } else await launch(p, right);
    const s = await q.st(p); assert.equal(s.done, true, z.id); const why = clean(await p.locator('.lr-why p .tx').first().innerText()); assert.equal(why, clean(z.explanation[lang === 'en' ? 'en' : 'ko'])); await shot(i + '-done'); await go(p); }
  if (shots) { await p.waitForTimeout(250); await p.screenshot({ path: `${out}/${shots}-finale.png` }); } await pass(p); await shot('summary'); return ids; }

const [mode, lang, size, n, shots] = process.argv.slice(2);
if (mode === 'play') { const s = await q.serve(), b = await q.chromium.launch(), S = size.split('x').map(Number); await q.check(`lesson ${n} ${lang} ${size}`, async () => { const p = await start(b, s.url, lang, S), tag = `${lang}-${size}-L${n}`; if (shots) await p.screenshot({ path: `${out}/${tag}-map.png` }); await toLesson(p); if (shots) { await p.waitForTimeout(250); await p.screenshot({ path: `${out}/${tag}-unit.png` }); } await hit(p, p.locator('.stop').nth(n - 1)); await ready(p); const geo = [], ids = await flight(p, lang, { shots: shots && tag, geo }); const d = await p.evaluate(() => JSON.parse(localStorage['rocketRescue.v1'])); const rec = d.lessons['4-1-U1-L' + n]; assert.deepEqual([rec.best, rec.flights, Object.keys(rec.q).length, d.rescues], [7, 1, 10, 10]); assert.equal(await p.locator('.star-row > *').count(), 10); assert.deepEqual(p.errs, []); return ids.map(x => x.slice(-3)).join(' ') + (geo.length ? '\n     GEO ' + geo.join('\n     GEO ') : ''); }); await b.close(); s.close(); process.exit(); }
