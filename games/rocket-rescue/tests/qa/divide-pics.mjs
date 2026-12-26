// node tests/qa/divide-pics.mjs [ko|en] : all 200: nothing early at any moment (also during the throws), the answer accepted, every number and bar of the picture after the answer true
import * as d from './divide-lib.mjs';
const lang = process.argv[2] || 'ko', s = await d.serve(), b = await d.chromium.launch(), p = await d.start(b, s.url, lang, lang === 'ko' ? '390x844' : '1280x800', { speed: 60 }), bad = [], est = []; let n = 0;
await p.evaluate(() => { window.__log = []; new MutationObserver(() => { const g = document.querySelector('.play-grid'); if (!g) return; const c = g.cloneNode(true); c.querySelectorAll('.lq-text,.cs-pad,style').forEach(e => e.remove()); const w = document.createTreeWalker(c, 4), t = []; while (w.nextNode()) t.push(w.currentNode.data); c.querySelectorAll('*').forEach(e => [...e.attributes].forEach(a => { if (/^(aria-(label|valuetext|valuenow)|title|alt|data-)/.test(a.name)) t.push(a.value); })); document.querySelectorAll('[aria-live]').forEach(e => t.push(e.textContent)); __log.push(t.join('|')); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true }); });
const nums = t => (String(t).replace(/(\d),(?=\d{3})/g, '$1').match(/\d+/g) || []).map(Number);
for (const z of d.all) {
  const say = m => bad.push(z.id.slice(-6) + ' ' + m);
  try {
    await p.evaluate(() => { __log.length = 0; }); await d.show(p, z.id.slice(7)); await p.evaluate(() => { __log.length = 0; });
    const c = await d.castle(p), dial = (await p.locator('.cs-dial').count()) > 0, m = c.a || c.kind === 'back' ? d.math(c) : null;
    if (dial) {
      const seen0 = new Set(nums(z.question.ko)), two = c.way === 'A4';
      await d.type(p, m.q);
      const before = nums((await p.evaluate(() => __log.join('|')))); 
      if (two) {
        await d.send(p); await p.waitForTimeout(20);
        const L = nums(await p.evaluate(() => __log.join('|'))), own = new Set([...seen0, m.q, 1, 2, 3, 10, 0, Math.floor(m.q / 10) * 10]);
        if (!own.has(m.r) && !Array.from({ length: m.q }, (_, i) => i + 1).includes(m.r) && L.includes(m.r)) say('rest in the page before it is asked: ' + (await p.evaluate(r => __log.find(t => new RegExp('(^|\\D)' + r + '(\\D|$)').test(t)), m.r)).slice(0, 300));
        if (L.includes(m.q * m.b) && !own.has(m.q * m.b)) say('melted amount ' + m.q * m.b);
        if (c.kind === 'back' && L.includes(m.a)) say('first number shown');
        const w = await p.evaluate(() => { document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().iterations < 99) a.finish(); }); const t = document.querySelector('.cs-closer .cs-row:last-child .cs-track'), i = t?.querySelector('i'); return t && [i.getBoundingClientRect().width, t.getBoundingClientRect().width]; });
        if (w) est.push(Math.abs(w[0] / w[1] * m.b - m.r)); else say('no closer look');
        await d.type(p, m.r);
        if (await p.locator('.cs-total').innerText().then(t => nums(t)[0]) !== m.r) { await d.set(p, m.r); }
      }
      await d.send(p);
    } else { await d.pick(p, z); await d.send(p); }
    if (await p.evaluate(() => __rr.puzzle.phase) !== 'done') { say('marked answer not taken'); continue; }
    n++;
    const f = await p.evaluate(() => { document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().iterations < 99) a.finish(); }); const e = document.querySelector('.cs-fig'), W = x => x.getBoundingClientRect().width; return { cap: e.querySelector('figcaption')?.innerText || '', text: e.querySelector('.cs-pic').innerText, sum: [...e.querySelectorAll('.cs-sum>*')].map(x => x.textContent), tracks: [...e.querySelectorAll('.cs-track')].map(t => ({ w: t.clientWidth, i: [...t.querySelectorAll('i')].map(x => [x.className, W(x), x.scrollWidth]), u: [...t.querySelectorAll('u')].map(x => x.getBoundingClientRect().left - t.getBoundingClientRect().left) })), rows: [...e.querySelectorAll('.cs-row')].map(x => x.innerText.replace(/\s+/g, ' ')) }; });
    // equations written anywhere are true
    const flat = (f.text + ' ' + f.cap).replace(/(\d),(?=\d{3})/g, '$1').replace(/−/g, '-').replace(/\s+/g, ' ');
    for (const e of flat.matchAll(/(\d+) ([×÷+-]) (\d+) = (\d+)(?: … (\d+))?/g)) { const [, a, o, bb, y, r] = e, A = +a, B = +bb, v = o === '×' ? A * B : o === '+' ? A + B : o === '-' ? A - B : Math.floor(A / B); if (v !== +y || (o === '÷' && A % B !== +(r || 0))) say('false: ' + e[0]); }
    if (f.sum.length === 3) { const [a, bb, y] = f.sum.map(x => nums(x)[0]); if (a + bb !== y) say('sum ' + f.sum); }
    // bars to scale
    const near = (got, want, w, what) => { if (Math.abs(got - want * w) > 2.5) say(`${what}: ${got.toFixed(1)} px, should be ${(want * w).toFixed(1)}`); };
    const slice = f.tracks.find(t => t.i.some(i => /one|ten/.test(i[0])) && ['quot', 'rest', 'back', 'full', 'bus', 'number', 'check'].includes(c.kind));
    if (['quot', 'rest', 'back', 'full', 'bus', 'number', 'check'].includes(c.kind)) {
      const M = c.kind === 'number' ? { a: c.b * c.q + c.r, b: c.b, q: c.q, r: c.r } : m, open = ['full', 'bus'].includes(c.kind), most = open ? M.b * (M.q + 1) : M.a, ones = slice.i.filter(i => /one/.test(i[0])), rest = slice.i.filter(i => /rest/.test(i[0])), ten = slice.i.filter(i => /ten/.test(i[0]));
      if (ones.length + ten.length * 10 !== M.q) say(`${ones.length} slices for ${M.q}`);
      ones.forEach(i => near(i[1], M.b / most, slice.w, 'slice')); if (!!M.r !== !!rest.length) say('rest missing or too much'); if (rest.length) near(rest[0][1], M.r / most, slice.w, 'rest of ' + M.r);
    }
    if (c.kind === 'order') { const q = c.list.map(([a, x]) => Math.floor(a / x)).sort((a, x) => c.goal === 'max' ? x - a : a - x), top = Math.max(...q); f.tracks.forEach((t, i) => near(t.i[0][1], q[i] / top, t.w, 'bar ' + i)); }
    if (['most', 'cannot'].includes(c.kind)) f.tracks.forEach((t, i) => { const v = nums(f.rows[i])[0], ref = f.tracks[0].i[0][1] / nums(f.rows[0])[0]; near(t.i[0][1], v * ref / t.w, t.w, 'bar'); near(t.u[0], c.b * ref / t.w, t.w, 'limit'); });
    if (process.env.PRINT && !(globalThis.done ||= new Set()).has(c.kind + (c.want || ''))) { done.add(c.kind + (c.want || '')); console.log(z.id.slice(-6), c.kind, flat); await d.shot(p, `pic-${lang}-${c.kind}${c.want || ''}`); }
  } catch (e) { say('ERROR ' + String(e).slice(0, 200)); }
}
console.log(lang, n, 'answered. Problems', bad.length); [...new Set(bad)].slice(0, 60).forEach(x => console.log(x));
est.sort((a, b) => a - b); console.log('closer look measured to the pixel gives the rest within', est.at(-1)?.toFixed(2), 'median', est[est.length >> 1]?.toFixed(2)); console.log(p.errs); await b.close(); s.close?.(); process.exit();
