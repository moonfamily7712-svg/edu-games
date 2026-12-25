// Keyboard, names, states, focus, announcements, speech. ONLY='flight|names|focus|speech|motion'
import { open, show, choose, send, puzzle, active, ax, tabTo, run, say, done, KINDS, st } from './angles-lib.mjs';
const live = p => p.evaluate(() => __live.splice(0));
for (const [lesson, lang] of [['L1', 'ko'], ['L3', 'both']]) await run('flight ' + lesson, async () => {
  const p = await open({ lang }); await p.evaluate(l => RR.openLesson(RR.game.planet('p6'), '4-1-U2-' + l), lesson); let lost = 0, last = '';
  for (let k = 0; k < 40 && await p.evaluate(() => __rr.screen !== 'summary'); k++) {
    await p.waitForFunction(() => ['moment', 'summary'].includes(__rr.screen) || __rr.screen === 'play' && __rr.puzzle); if (await p.evaluate(() => __rr.screen === 'summary')) break;
    if (await p.evaluate(() => __rr.screen === 'play')) { const z = await puzzle(p); if (z.id === last) { await p.waitForTimeout(100); continue; } last = z.id; await choose(p, z, 1); await send(p); if (await p.evaluate(() => document.activeElement === document.body)) lost++; await choose(p, await puzzle(p)); await send(p, true); if (!await p.evaluate(() => document.activeElement.matches('.next'))) lost++; await p.waitForTimeout(400); }
    await tabTo(p, 'button.next'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  }
  say('flight ' + lesson, await p.evaluate(() => __rr.screen === 'summary') && !lost && !p.errs.length, `keys only, one miss each; focus lost ${lost}; ${p.errs}`); await p.context().close();
});
for (const lang of ['en', 'ko']) await run('names ' + lang, async () => {
  const p = await open({ lang });
  for (const k of ['big', 'order', 'dotL', 'drawing', 'more']) { await show(p, KINDS[k]); const z = await puzzle(p);
    const pr = async w => console.log(`  ${k} ${w}: ` + (await ax(p)).filter(n => /radio|spinbutton|image/i.test(n.role)).map(n => `${n.role} "${n.name.slice(0, 200)}"${n.desc ? ' <' + n.desc.slice(0, 60) + '>' : ''}${n.props.checked !== undefined ? ' ' + n.props.checked : ''}${n.props.disabled ? ' off' : ''}`).join('\n      '));
    await pr('start'); await choose(p, z, 1); await send(p); await pr('after miss'); await live(p); await choose(p, await puzzle(p), 0); await send(p); await pr('done'); console.log('  next describes: ' + await p.evaluate(() => document.querySelector('.next').getAttribute('aria-describedby') && document.getElementById('report').textContent.slice(0, 260)));
  } say('names ' + lang, null, 'read the list'); await p.context().close();
});
await run('focus', async () => {
  const p = await open({ lang: 'en' });
  for (const [k, id] of Object.entries(KINDS)) { await show(p, id); const z = await puzzle(p), f = [await active(p)]; await live(p); const said = [];
    for (const m of [1, 2]) { await choose(p, z, m); await live(p); await send(p); await p.waitForTimeout(250); said.push((await live(p)).join(' // ')); f.push(await active(p) + ' ' + await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), s = document.querySelector('.foot').getBoundingClientRect(), h = document.querySelector('.head,header')?.getBoundingClientRect(); return e === document.body ? 'BODY' : r.bottom < 1 || r.top > innerHeight ? 'OFF-SCREEN' : !r.width ? 'NOT SHOWN' : !e.closest('.foot') && r.top > s.top - 2 ? 'UNDER BAR' : e.getAttribute('aria-disabled') === 'true' ? 'off' : ''; })); }
    const s = z.question.scene; if (s && !s.readings) await choose(p, z); await send(p); f.push(await active(p));
    say('focus ' + k, !f.some(x => /BODY|OFF-SCREEN|NOT SHOWN|UNDER/.test(x)) && f[3].includes('next') && said.every(x => x && !x.includes(' // ')), '\n    ' + f.map(x => x.slice(0, 90)).join('\n    ') + '\n    says: ' + said.join('\n    says: ')); }
  say('errors', !p.errs.length, p.errs.join()); await p.context().close();
});
await run('speech', async () => {
  const init = () => { window.__live = []; window.__said = []; const v = [{ lang: 'ko-KR', name: 'k', localService: true, default: true }, { lang: 'en-US', name: 'e', localService: true }]; window.SpeechSynthesisUtterance = function (t) { this.text = t; }; Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => v, speak: u => { __said.push(u.text); setTimeout(() => u.onend && u.onend(), 5); }, cancel() {}, addEventListener() {}, resume() {}, pause() {} } }); };
  const p = await open({ lang: process.env.RRLANG || 'ko', init });
  for (const [k, id] of Object.entries(KINDS)) { await show(p, id); const go = async w => { await p.evaluate(() => { __said = []; }); await p.keyboard.press('r'); await p.waitForTimeout(350); console.log(`  ${k} ${w}: ` + (await p.evaluate(() => __said)).join(' | ')); }; await go('start'); const z = await puzzle(p); await choose(p, z, 0); await send(p); await p.waitForTimeout(200); await go('done'); }
  await p.context().close();
});
await done();
