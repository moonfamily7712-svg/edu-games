// Both planets start to finish with real Tab/Enter only; every answer is worked out from exposed text, never from the game's answer hook.
import { open, run, say, st, tabTo, ax, fired, done } from './lib.mjs';
const neg = s => +s.replace('negative ', '-');
const solveText = f => {
  let m = f.match(/Moon at distance (\d+)\. Cells ([\d, ]+)\. In tank/);
  if (m) { const d = +m[1], c = m[2].split(', ').map(Number); for (let k = 1; k < 1 << c.length; k++) { const s = c.map((_, i) => i).filter(i => k >> i & 1); if (s.reduce((a, i) => a + c[i], 0) === d) return { cells: s.map(i => { const same = c.map((v, j) => j).filter(j => c[j] === c[i]); return same.length < 2 ? '' + c[i] : `${c[i]}, ${['first', 'second', 'third'][same.indexOf(i)]}`; }) }; } }
  const pts = [...f.matchAll(/point ((?:negative )?\d+), ((?:negative )?\d+)/g)].map(q => [neg(q[1]), neg(q[2])]); const [[x0, y0], [x1, y1]] = pts, g = (a, b) => b ? g(b, a % b) : Math.abs(a), k = g(y1 - y0, x1 - x0), rise = (y1 - y0) / k, run = (x1 - x0) / k; return { rise, run, b: y0 - rise * x0 / run, g3: f.startsWith('Star gate') };
};
for (const k of [1, 2]) await run('keyboard planet ' + k, async () => {
  const p = await open({ ctx: { viewport: { width: 1024, height: 768 } } }), bad = []; const log = m => { if (!bad.includes(m)) bad.push(m); };
  await p.evaluate(() => { window.__said = []; new MutationObserver(() => { const t = document.getElementById('status').textContent; if (t) __said.push(t); }).observe(document.getElementById('status'), { childList: true, subtree: true, characterData: true }); });
  await tabTo(p, 'button', k === 1 ? 'Play Planet Bobbin' : 'Play Planet Slantara'); await p.keyboard.press('Enter'); await p.waitForFunction(() => __rr.screen === 'play');
  if (k === 1) { await p.locator('dialog[open]').waitFor(); await tabTo(p, 'dialog button', 'Skip'); await p.keyboard.press('Enter'); await p.locator('dialog').waitFor({ state: 'detached' }); }
  let n = 0, missed = 0, samples = [];
  for (let i = 0; i < 14; i++) {
    let scr = await p.evaluate(() => __rr.screen); if (scr === 'moment') { if (await p.evaluate(() => document.activeElement.tagName) !== 'H1') log('moment: focus not on heading'); await tabTo(p, '.btn.next'); await p.keyboard.press('Enter'); await p.waitForTimeout(60); scr = await p.evaluate(() => __rr.screen); } if (scr === 'summary') break;
    if (await p.evaluate(() => document.activeElement.tagName) !== 'H1') log('puzzle: focus not on heading');
    if (!/Puzzle \d+ of/.test(await p.title())) log('title not updated');
    const facts = await p.locator('#facts').textContent(), a = solveText(facts), missNow = i === 0 || i === 8;
    const setv = async (key, v) => { const cls = '.s-' + key; for (let j = 0; j < 20; j++) { const cur = (await st(p)).setting[key]; if (cur === v) return; await tabTo(p, `${cls} button`); await p.keyboard.press(cur < v ? 'ArrowUp' : 'ArrowDown'); } };
    const pull = async () => { await tabTo(p, 'button.lever'); const at = (await st(p)).attempt; await p.evaluate(() => { __said.length = 0; }); await p.keyboard.press('Enter'); try { await p.waitForFunction(n => __rr.state.attempt === n + 1 && !__rr.state.flying, at, { timeout: 4000 }); } catch (e) { throw new Error('launch refused: puzzle ' + i + ' ' + facts + ' set ' + JSON.stringify((await st(p)).setting) + ' tip ' + await p.locator('.lever-tip').innerText()); } };
    if (missNow) {
      if (k === 1) { await tabTo(p, 'button.cell', a.cells[0]); await p.keyboard.press('Space'); if (!await p.evaluate(() => document.activeElement.matches('.cell[aria-pressed=true]'))) log('cell lost focus or pressed state'); } else await setv('rise', Math.abs(a.rise) === 1 ? 2 * a.rise : a.rise + (a.rise > 0 ? -1 : 1));
      await pull(); await p.waitForTimeout(250); const said = await p.evaluate(() => __said.slice()); missed++;
      if (said.length !== 1) log('miss messages: ' + JSON.stringify(said)); samples.push('miss: ' + said[0]); if (!await p.evaluate(() => document.activeElement.matches('.lever'))) log('miss: focus left lever');
      if (k === 2) { const l = await p.locator('.flight-log li').allTextContents(); if (!l.length || !/equals/.test(l[0])) log('no flight log'); }
    }
    if (k === 1) for (const c of a.cells.slice(missNow ? 1 : 0)) { await tabTo(p, 'button.cell', c); await p.keyboard.press('Space'); } else { await setv('rise', a.rise); await setv('run', a.run); if (a.g3) await setv('b', a.b); }
    await pull(); const s = await st(p); if (!s.done) { log('text answer did not solve: ' + facts); break; } n++;
    if (!await p.evaluate(() => document.activeElement.matches('.foot .next'))) log('hit: focus not on Next');
    if (i === 0) samples.push('hit: ' + JSON.stringify((await ax(p)).filter(q => q.props.focused && q.role === 'button').map(q => [q.name, q.desc])), 'live region on hit: ' + JSON.stringify(await p.evaluate(() => __said)));
    await p.waitForTimeout(370); await p.keyboard.press('Enter'); await p.waitForTimeout(40);
  }
  const end = await p.evaluate(() => __rr.screen); say(`keyboard planet ${k}`, end === 'summary' && !bad.length, `${n} solved from text, ${missed} misses, ended on ${end} ${bad.join('; ')}`); samples.forEach(s => say('  speech', null, s));
});
await run('dialogs', async () => {
  const p = await open(); await tabTo(p, 'button', 'Settings'); await p.keyboard.press('Enter'); const seen = new Set(); for (let i = 0; i < 14; i++) { seen.add(await p.evaluate(() => { const e = document.activeElement; return e.closest('dialog') ? 'in' : e === document.body ? 'browser' : 'OUT ' + e.outerHTML.slice(0, 60); })); await p.keyboard.press('Tab'); }
  await p.keyboard.press('Escape'); await p.waitForTimeout(50); say('D15 settings dialog', ![...seen].some(s => s.startsWith('OUT')) && await p.evaluate(() => document.activeElement.getAttribute('aria-label')) === 'Settings', [...seen].join());
  await p.locator('.look-1 button').click(); await p.locator('dialog[open]').waitFor(); await p.waitForTimeout(300); const foc = [];
  await p.evaluate(() => { __rr.speed = 1; }); for (let i = 0; i < 2; i++) { await p.waitForFunction(() => document.activeElement.innerText.trim() === 'Next step', null, { timeout: 6000 }); await p.keyboard.press('Enter'); await p.waitForTimeout(+(process.env.W || 80)); foc.push(await p.evaluate(() => document.activeElement.tagName + ' ' + document.activeElement.innerText.slice(0, 20).trim())); }
  say('D15 demo keeps focus on a control (less motion)', foc.every(f => f.startsWith('BUTTON')), 'after pressing Next step, focus on: ' + JSON.stringify(foc)); 
});
await done();
