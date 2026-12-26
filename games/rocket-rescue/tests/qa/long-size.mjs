// node tests/qa/long-size.mjs [0|1] : cut words, sideways scroll, things over each other, where Throw stands; pictures in /tmp/qa/l
import * as d from './long-lib.mjs';
const s = await d.serve(), b = await d.chromium.launch();
const at = p => p.evaluate(() => { document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().iterations < 99) a.finish(); }); const W = innerWidth, H = innerHeight, o = [], R = q => { const e = document.querySelector(q); if (!e || !e.checkVisibility()) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; };
  if (document.documentElement.scrollWidth > W) o.push('SIDEWAYS ' + document.documentElement.scrollWidth);
  document.querySelectorAll('.play *').forEach(e => { if (!e.textContent.trim() || e.closest('.sr') || !e.checkVisibility()) return; const r = e.getBoundingClientRect(); if (e instanceof SVGTextElement) { const v = e.ownerSVGElement.getBoundingClientRect(); if (r.left < v.left - 1 || r.right > v.right + 1 || r.bottom > v.bottom + 1) o.push('SVG CUT ' + e.textContent); return; } if (e instanceof SVGElement) return; const c = getComputedStyle(e); if (e.clientWidth > 2 && c.display !== 'inline' && e.scrollWidth > e.clientWidth + 2 && c.overflowX !== 'visible') o.push('CUT ' + e.className + ' ' + e.textContent.slice(0, 30)); if (r.width && (r.right > W + 1 || r.left < -1)) o.push('OUT ' + e.className + ' ' + e.textContent.slice(0, 20)); });
  const T = R('button.lever'), low = T && T[1] - H; if (low > 1) o.push(`Throw ${low}px below`);
  const btn = document.querySelector('button.lever'); if (btn?.checkVisibility()) { const sp = btn.querySelector('span').getBoundingClientRect(), r = btn.getBoundingClientRect(); if (sp.right > r.right - 3 || sp.left < r.left + 3) o.push('Throw word at the edge'); }
  const pl = [...document.querySelectorAll('.cs-stage .cs-plate,.cs-stage .cs-board,.cs-tiles,.cs-compare,.cs-closer')].filter(e => e.checkVisibility()).map(e => [e.className + ':' + e.textContent.slice(0, 20), e.getBoundingClientRect(), e]); pl.forEach(([n, a, x], i) => pl.slice(i + 1).forEach(([m, c, y]) => { if (!x.contains(y) && !y.contains(x) && Math.min(a.right, c.right) - Math.max(a.left, c.left) > 2 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 2) o.push('OVER ' + n + ' / ' + m); }));
  const num = [...document.querySelectorAll('.cs-place text')].map(e => [e.textContent, e.getBoundingClientRect()]); num.forEach(([n, a], i) => num.slice(i + 1).forEach(([m, c]) => { if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 3) o.push('TEXT OVER ' + n + '/' + m); }));
  return [...new Set(o)].join('; '); });
for (const [size, lang, big, reduced] of [['320x568', 'ko'], ['360x640', 'ko'], ['390x844', 'both'], ['844x390', 'both'], ['768x1024', 'ko'], ['1280x800', 'en', 0, 1], ['320x568', 'ko', 1], ['390x844', 'both', 1]].filter((_, i) => i % 2 === +(process.argv[2] || 0))) {
  const p = await d.start(b, s.url, lang, size, { speed: 60, reduced: !!reduced }); if (big) await p.addStyleTag({ content: 'html{font-size:200%!important}' }); const tag = 'q-' + size + lang + (big ? 'big' : ''); let shots = 0;
  for (const [n, at8] of [['L5-023'], ['L5-055'], ['L5-063'], ['L5-074'], ['L5-082', 8], ['L5-088', 8], ['L5-092', 8], ['L6-020'], ['L6-037'], ['L6-047'], ['L6-062'], ['L6-073'], ['L6-096', 8], ['L6-098', 9]]) { try {
    const name = `${tag}-${n}`, z = await d.show(p, n, at8 ? { at: at8 } : {}), c = await d.castle(p), m = d.math(c), say = async w => { await p.waitForTimeout(70); const r = await at(p); if (r) console.log(name, w, r); };
    await say('ask'); await d.shot(p, name + '-0');
    if (!await p.locator('.cs-dial').count()) { await d.pick(p, z, 1); await d.send(p); await say('miss'); await d.pick(p, z); await d.send(p); await say('end'); await d.shot(p, name + '-9'); continue; }
    await d.go(p, Math.max(2, m.q - 1)); await say('few'); await d.shot(p, name + '-1'); await d.go(p, m.q);
    if (c.way === 'A4') { await say('step2'); await d.shot(p, name + '-2'); await d.go(p, m.b); await say('rest miss'); await d.go(p, m.r); } await say('end'); await d.shot(p, name + '-9');
    await p.locator('.cs-fig').screenshot({ path: `${d.pics}/${name}-fig.png` });
  } catch (e) { console.log(tag, n, 'ERROR', String(e).slice(0, 200)); } }
  console.log(tag, 'errors', p.errs); await p.context().close(); }
await b.close(); process.exit();
