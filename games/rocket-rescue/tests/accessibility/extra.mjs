// Lever, limits, shortcuts, dialogs, boss prompt, flight log, sticky bars, pictures and contrast on the later screens.
import { mkdirSync } from 'node:fs'; import { open, run, say, st, ax, enter, tabTo, done, probe, low, count } from './lib.mjs';
const shots = process.env.SHOTS || '/tmp/rr-a11y'; mkdirSync(shots, { recursive: true });
const spy = p => p.evaluate(() => { window.__said = []; new MutationObserver(() => { const t = document.getElementById('status').textContent; if (t) __said.push(t); }).observe(document.getElementById('status'), { childList: true, subtree: true, characterData: true }); });
const said = p => p.evaluate(() => __said.splice(0)), key = (p, k) => p.keyboard.press(k);
const solve = async p => { const a = await p.evaluate(() => ({ a: __rr.getAnswer(), s: __rr.state.setting })); if (a.a.cells) for (const i of a.a.cells) await p.locator('button.cell').nth(await p.evaluate(i => { const v = __rr.puzzle.params.cells; const n = v.slice(0, i).filter(c => c === v[i]).length, name = '' + v[i]; const els = [...document.querySelectorAll('button.cell')]; return els.indexOf(els.filter(e => e.getAttribute('aria-label').split(',')[0] === name).sort((x, y) => { const o = ['first', 'second', 'third']; const f = e => o.findIndex(w => e.getAttribute('aria-label').includes(w)); return f(x) - f(y); })[n]); }, i)).click();
  else for (const k of ['rise', 'run', 'b']) for (let d = a.a[k] - a.s[k]; d; d -= Math.sign(d)) await p.locator(`.s-${k} button`).nth(d > 0 ? 1 : 0).click(); };
const launch = async p => { const n = (await st(p)).attempt; await p.locator('button.lever').click(); await p.waitForFunction(n => __rr.state.attempt === n + 1 && !__rr.state.flying, n, { timeout: 5000 }); };
await run('lever', async () => {
  const p = await open(); await enter(p, 2); await spy(p); await tabTo(p, 'button.lever'); await key(p, 'Enter'); await p.waitForTimeout(150); const a = await said(p), v = await p.locator('.lever-tip').isVisible(); await key(p, 'Space'); await p.waitForTimeout(150); const b1 = await said(p); await key(p, 'l'); await p.waitForTimeout(150); const c = await said(p);
  const native = await p.evaluate(() => !document.querySelector('button.lever').disabled && document.activeElement.matches('.lever')); say('D07 refused lever speaks for Enter, Space, L', v && native && [a, b1, c].every(q => q[0] === 'Change something, then launch.'), JSON.stringify([a, b1, c]));
  await tabTo(p, '.s-rise button'); const y = await p.evaluate(() => scrollY); for (let i = 0; i < 11; i++) await key(p, 'ArrowUp'); await p.waitForTimeout(700); const l = await said(p); say('D09 limit announced, once settled', /9.*most/i.test(l.at(-1)) && l.length <= 2 && y === await p.evaluate(() => scrollY), JSON.stringify(l) + ' fixed b: ' + await p.locator('.s-b .sr').textContent());
  await key(p, 'ArrowDown'); await p.waitForTimeout(700); say('D10 one line per change', null, JSON.stringify(await said(p)));
});
await run('shortcuts', async () => {
  const p = await open(); await enter(p, 1); const s = async () => JSON.stringify([(await st(p)).setting, await p.evaluate(() => document.querySelectorAll('dialog[open]').length), await p.evaluate(() => JSON.parse(localStorage['rocketRescue.v1']).settings.sound), (await st(p)).attempt]);
  await key(p, 'Control+1'); await key(p, 'Alt+1'); const mod = await s(); await key(p, '1'); const on = await s(); await key(p, '1'); await key(p, 'Escape'); const esc = await p.evaluate(() => document.activeElement.innerText.trim()); await key(p, '1'); const inDlg = (await st(p)).setting.cells.length;
  await p.getByRole('switch', { name: /key|shortcut/i }).click(); await key(p, 'Escape'); await p.waitForTimeout(60); const base = await s(); for (const k of ['1', '2', 'l', 'h', 'r', 'm', 'p']) await key(p, k); const off = await s(); const hinted = await p.locator('.hint-line').count(); await key(p, 'Escape'); const still = await p.locator('dialog[open]').count();
  say('D11 shortcuts', JSON.parse(mod)[0].cells.length === 0 && JSON.parse(on)[0].cells.length === 1 && !inDlg && base === off && !hinted && still === 1 && esc === 'Resume', [mod, on, base, off, 'Esc focuses ' + esc].join(' | '));
});
await run('dialogs', async () => {
  const p = await open(); await enter(p, 1); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(50); const auto = await p.evaluate(() => document.activeElement.innerText.trim()); await p.evaluate(() => { delete document.hidden; });
  const where = () => p.evaluate(() => { const e = document.activeElement; return e.tagName + ':' + (e.getAttribute('aria-label') || e.innerText).trim().slice(0, 40); }); await p.locator('.reset button').click(); const a = await where(); await key(p, 'Tab'); await key(p, 'Enter'); await p.waitForTimeout(50); const c = await where(); await key(p, 'Escape'); await p.waitForTimeout(80); say('D15 auto-pause, reset', auto === 'Resume' && /^BUTTON/.test(a) && /^P:/.test(c) && !/^BODY/.test(await where()), [auto, a, c, await where()].join(' > '));
  await tabTo(p, 'button', 'Show me how'); await key(p, 'Enter'); await p.locator('dialog[open]').waitFor(); await key(p, 'Escape'); await p.waitForTimeout(60); say('D15 focus returns to opener', /Show me how/.test(await where()), await where());
  await tabTo(p, 'button', 'Hint'); await key(p, 'Enter'); await key(p, 'Enter'); await p.locator('dialog[open]').waitFor(); const ex = []; for (let i = 0; i < 6 && await p.locator('dialog[open]').count(); i++) { ex.push(await p.locator('dialog li').last().innerText()); await p.waitForTimeout(120); if (i < 3) await p.screenshot({ path: `${shots}/example-${i}.png` }); await key(p, 'Enter'); } await p.waitForTimeout(60); say('D14 example by Enter only', /Hint/.test(await where()), JSON.stringify(ex) + await where());
  const q = await open(); await enter(q, 1); await q.locator('button', { has: q.locator('use[href="#icon-help"]') }).click(); await q.evaluate(() => { __rr.speed = 1; }); const t = Date.now(), f = []; for (let i = 0; i < 60 && f.length < 60; i++) { const s = await q.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.innerText.trim()); if (f.at(-1)?.[0] !== s) f.push([s, Date.now() - t]); if (s === 'Next step') await key(q, 'Enter'); await q.waitForTimeout(100); } say('D15 demo focus over time', null, JSON.stringify(f));
});
await run('through', async () => {
  for (const k of [1, 2]) for (const vp of [[390, 844], [1280, 800]]) {
    const p = await open({ ctx: { viewport: { width: vp[0], height: vp[1] } } }); await enter(p, k); const nar = vp[0] < 600; let hits = 0, prompt = [], bars = 0;
    if (k === 2) await probe(p, 'coach'); 
    for (let i = 0; i < 14; i++) {
      let scr = await p.evaluate(() => __rr.screen); if (scr === 'moment') { await p.waitForTimeout(100); await probe(p, 'moment'); await p.locator('.btn.next').click(); await p.waitForTimeout(80); scr = await p.evaluate(() => __rr.screen); } if (scr === 'summary') break;
      const boss = await p.evaluate(() => __rr.puzzle.isBoss); bars = Math.max(bars, await p.evaluate(() => { let t = 0; for (const e of document.querySelectorAll('.bar,.foot')) if (getComputedStyle(e).position === 'sticky') t += e.offsetHeight; return t / innerHeight; }));
      if (k === 2 && i > 3 && (await p.evaluate(() => __rr.puzzle.isCheck) || boss)) { // three misses to fill the log
        if (!boss || hits === 7) { for (let m = 0; m < 4; m++) { await p.locator('.s-rise button').nth(1).click(); const ok = await p.evaluate(() => { const a = __rr.getAnswer(), s = __rr.state.setting; return a.rise * s.run === s.rise * a.run && a.b === s.b; }); if (!ok) await launch(p); } }
        if (boss) prompt.push(await p.evaluate(() => { const e = document.querySelector('.prompt'), c = e.innerText.replace(/\n/g, ' '); return (e.offsetHeight > 10) + c.slice(0, 90); }));
        if (boss && hits === 7) { say(`D01 log p${k} ${vp[0]}`, await p.locator('.flight-log li').count() === 3 && await p.locator('.report .gap-list').isVisible(), JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.flight-log li')].map(l => l.value + '. ' + [...l.querySelectorAll('.sr,span:not(.log-dash)')].map(x => x.textContent).join(' | '))))); await probe(p, 'boss log'); await p.screenshot({ path: `${shots}/boss-p2-${vp[0]}.png`, fullPage: true }); }
      }
      if (k === 1 && boss) prompt.push('' + await p.locator('.prompt').isVisible());
      await solve(p); await launch(p); hits++; if (hits === 1 || boss) { await p.waitForTimeout(100); await probe(p, 'hit' + (boss ? ' boss' : '')); if (hits === 1) await p.screenshot({ path: `${shots}/hit-p${k}-${vp[0]}.png` }); if (hits === 8) { const n = (await ax(p)).find(q => q.props.focused && q.role === 'button'); say('INFO boss hit speech', null, n.name + ' ~ ' + n.desc); } }
      await p.waitForTimeout(370); await p.locator('.foot .next').click(); await p.waitForTimeout(40);
    }
    say(`D04 D06 p${k} ${vp[0]}`, prompt.every(q => q.startsWith('true')) && bars <= .3, `sticky share ${(bars * 100).toFixed(0)}% ` + JSON.stringify(prompt.slice(0, 1)));
    await p.waitForTimeout(200); await probe(p, 'summary'); await p.locator('summary').click(); await p.locator('summary').scrollIntoViewIfNeeded(); await probe(p, 'summary adult'); await p.locator('.btn.next').click(); await p.waitForTimeout(100); await probe(p, 'base'); await p.context().close();
  }
  say('contrast on later screens', !low.length, count() + ' runs\n   ' + [...new Set(low)].join('\n   '));
});
await run('pictures', async () => { // Planet 1 with every word hidden, numerals kept
  const p = await open(); await enter(p, 1); await p.addStyleTag({ content: '.prompt p,.fb,.btn span,.hint-btn span,.lever span,.p-title{visibility:hidden}' }); await p.screenshot({ path: `${shots}/nowords.png` }); await p.locator('button.cell').first().click(); await launch(p); await p.screenshot({ path: `${shots}/nowords-miss.png` });
  const noIcon = await p.evaluate(() => [...document.querySelectorAll('button')].filter(e => e.offsetParent && !e.querySelector('svg')).map(e => e.outerHTML.slice(0, 80))); say('D13 every play button has a picture', !noIcon.length, noIcon.join());
});
await done();
