// Merge room, album, evolve show: tree, keys, focus, announcements, contrast, reflow, forced colours. PICS=folder ONLY=keys|big|look|forced
import { open, active, ax, tabTo, run, say, done, probe, low, count } from './angles-lib.mjs';
import { spy } from './lesson-lib.mjs';
const P = process.env.PICS, KEY = 'rocketRescue.v1';
const start = async (lang, o = {}) => { const d = { v: 1, settings: { lang, ...(o.settings || {}) }, rescues: o.rescues ?? 26, built: 7, merges: o.merges || [[2, 0, 0, 0, 0], [3, 1, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]] };
  const p = await open({ lang: null, speed: o.speed || 1, css: o.css, ctx: { reducedMotion: 'no-preference', ...(o.ctx || {}) }, init: `(${spy})(); if (!localStorage.length) localStorage.setItem('${KEY}', ${JSON.stringify(JSON.stringify(d))});` }); return p; };
const room = async p => { await p.evaluate(() => RR.goMerge()); await p.waitForFunction(() => __rr.screen === 'merge'); await p.waitForTimeout(250); };
const tree = async p => (await ax(p)).filter(n => /^(heading|button|list|listitem|region|status|dialog|image)$|StaticText/.test(n.role)).map(n => (n.role === 'StaticText' ? '' : n.role + ': ') + n.name + (n.props.disabled ? ' off' : '')).filter(Boolean).join(' | ');
const live = p => p.evaluate(() => __live.splice(0));
const ring = p => p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e), r = e.getBoundingClientRect(); return `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor} y ${Math.round(r.top)}-${Math.round(r.bottom)} of ${innerHeight}`; });
for (const lang of ['en', 'ko']) await run('keys ' + lang, async () => {
  const p = await start(lang); await room(p); console.log('  room: ' + (await tree(p)).slice(0, 2600)); console.log('  focus ' + await active(p));
  const seen = []; for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); seen.push(await active(p) + ' [' + await ring(p) + ']'); } console.log('  tab order:\n    ' + seen.join('\n    '));
  await p.evaluate(() => document.querySelector('h1').focus()); await live(p); // small merge: a stage she knows
  await tabTo(p, '.f1 .s1 .mr-go'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); console.log('  small, during: ' + await active(p) + ' ' + JSON.stringify(await live(p))); await p.waitForTimeout(2600); console.log('  small, after: ' + await active(p) + ' ' + JSON.stringify(await live(p)));
  await tabTo(p, '.f3 .s1 .mr-go'); await p.keyboard.press('Enter'); await p.waitForTimeout(400); console.log('  big, during: ' + await active(p) + ' ' + JSON.stringify(await live(p)) + ' ' + (await tree(p)).slice(0, 400)); if (P) await p.screenshot({ path: `${P}/m-big1-${lang}.png` });
  await p.waitForTimeout(3300); console.log('  big, after: ' + await active(p) + ' ' + JSON.stringify(await live(p)) + ' ' + (await tree(p)).slice(0, 500)); if (P) await p.screenshot({ path: `${P}/m-big2-${lang}.png` });
  await p.keyboard.press('Enter'); await p.waitForTimeout(400); console.log('  closed: ' + await active(p) + ' ' + await ring(p) + ' ' + JSON.stringify(await live(p)));
  await tabTo(p, '.f4 .s1 .mr-go'); await p.keyboard.press('Enter'); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.waitForTimeout(500); console.log('  Escape in mid-show: ' + await active(p) + ' ' + JSON.stringify(await live(p)) + ' dialog ' + await p.locator('dialog[open]').count());
  await tabTo(p, '.f2 .s1 .mr-go').catch(() => 0);
  await p.evaluate(() => RR.goAlbum('merge')); await p.waitForTimeout(300); console.log('  album: ' + await active(p) + ' ' + (await tree(p)).slice(0, 2400)); if (P) await p.screenshot({ path: `${P}/album-${lang}.png`, fullPage: true });
  say('keys ' + lang, null, 'read it'); await p.context().close();
});
for (const [n, w, h, css, lang] of [['320', 320, 568, '', 'en'], ['320big', 320, 568, 'html{font-size:200%!important}', 'en'], ['320space', 320, 568, '*{letter-spacing:.12em!important;word-spacing:.16em!important;line-height:1.5!important}', 'en'], ['1280', 1280, 800, '', 'ko'], ['320bigko', 320, 568, 'html{font-size:200%!important}', 'both']]) await run('look ' + n, async () => {
  const p = await start(lang, { css, ctx: { viewport: { width: w, height: h }, reducedMotion: 'reduce' } });
  for (const s of ['merge', 'album', 'base']) { await p.evaluate(s => ({ merge: () => RR.goMerge(), album: () => RR.goAlbum('base'), base: () => RR.game.goBase() })[s](), s); await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({ side: document.documentElement.scrollWidth - innerWidth, cut: [...document.querySelectorAll('#app p,#app span,#app h1,#app h2,#app b,#app button')].filter(e => !e.closest('.sr,.art,svg') && e.offsetWidth > 2 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX !== 'visible' && getComputedStyle(e).display !== 'inline').map(e => e.className + ':' + e.textContent.slice(0, 20)), small: [...document.querySelectorAll('#app button')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.width < 44 || b.height < 44); }).map(e => e.className + Math.round(e.getBoundingClientRect().height)) }));
    say(`look ${n} ${s}`, r.side <= 0 && !r.cut.length && !r.small.length, JSON.stringify(r)); low.length = 0;
    const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < Math.min(H, 4500); y += h * .8) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(40); await probe(p, s); } say(`contrast ${n} ${s}`, !low.length, [...new Set(low)].slice(0, 8).join(' ; ')); if (P) await p.screenshot({ path: `${P}/look-${n}-${s}.png`, fullPage: true }); }
  await p.context().close();
});
await run('forced', async () => { const p = await start('en', { ctx: { forcedColors: 'active', reducedMotion: 'reduce', viewport: { width: 800, height: 700 } } }); await room(p); await tabTo(p, '.mr-go'); await p.screenshot({ path: `${P || '/tmp'}/forced-room.png` }); await p.evaluate(() => RR.goAlbum('base')); await p.waitForTimeout(300); await p.screenshot({ path: `${P || '/tmp'}/forced-album.png` }); await p.evaluate(() => RR.game.goBase()); await p.waitForTimeout(300); await p.screenshot({ path: `${P || '/tmp'}/forced-base.png` }); await p.context().close(); });
await done();
