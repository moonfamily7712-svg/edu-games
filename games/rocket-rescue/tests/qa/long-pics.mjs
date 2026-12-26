// node tests/qa/long-pics.mjs [ko|en] : all 200 of Lessons 5 and 6: nothing early (text, labels, values, live messages, inline styles of clouds), also after a miss and during the throws; then every number and bar of the picture
import * as d from './long-lib.mjs';
const lang = process.argv[2] || 'ko', s = await d.serve(), b = await d.chromium.launch(), p = await d.start(b, s.url, lang, lang === 'ko' ? '390x844' : '1280x800', { speed: 60 }), bad = []; let n = 0;
await p.evaluate(() => { window.__log = []; new MutationObserver(() => { const g = document.querySelector('.play-grid'); if (!g) return; const c = g.cloneNode(true); c.querySelectorAll('.lq-text,.cs-pad,.cs-control,style').forEach(e => e.remove()); const w = document.createTreeWalker(c, 4), t = []; while (w.nextNode()) t.push(w.currentNode.data); c.querySelectorAll('*').forEach(e => [...e.attributes].forEach(a => { if (/^(aria-(label|valuetext|valuenow)|title|alt|data-)/.test(a.name)) t.push(a.name + '=' + a.value); })); document.querySelectorAll('[aria-live]').forEach(e => t.push('LIVE ' + e.textContent)); __log.push(t.join('|')); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true }); });
const nums = t => (String(t).replace(/(\d),(?=\d{3})/g, '$1').match(/\d+/g) || []).map(Number);
const log = () => p.evaluate(() => __log.splice(0));
const hunt = (L, v) => L.find(t => nums(t).includes(v));
for (const z of d.all.filter(z => new RegExp(process.env.ONLY || '.').test(z.id))) {
  const say = m => bad.push(z.id.slice(-6) + ' ' + m);
  try {
    await d.show(p, z.id.slice(7)); await p.waitForTimeout(20); const first = await p.evaluate(() => { document.body.toggleAttribute('data-x'); return new Promise(r => setTimeout(() => r(__log.splice(0).slice(-1)), 5)); });
    const c = await d.castle(p), dial = (await p.locator('.cs-dial').count()) > 0, m = d.math(c), open = new Set([...nums(z.question.ko), ...nums(z.question.en), 0, 1, 2, 3, 4, 10]);
    const leak = (L, list, w) => list.forEach(([k, v]) => { if (!open.has(v)) { const t = hunt(L, v); if (t) say(`${w}: ${k} ${v} seen: ${t.replace(/\s+/g, ' ').match(new RegExp('.{0,60}\\b' + String(v).replace(/\B(?=(\d{3})+$)/, ',?') + '\\b.{0,30}'))?.[0]}`); } });
    const secret = ['two', 'cards'].includes(c.kind) ? [['castle', m.a], ...(c.kind === 'cards' ? [['one throw', m.b]] : [])] : c.kind === 'divisor' ? [['divisor', m.b]] : [];
    if (dial) {
      const two = c.way === 'A4'; leak(first, [...secret, ['quotient', m.q], ['rest', m.r]], 'at first');
      // a miss: one too few or many
      const x = m.q % 2 && m.q > 1 ? m.q - 1 : m.q + 1; await d.set(p, x); await d.send(p); await p.waitForTimeout(15); leak(await log(), [...secret, ['quotient', m.q], ...(x < m.q ? [] : [['rest', m.r]])], 'after a miss');
      if (c.kind === 'two' || c.kind === 'cards') { const st = await p.evaluate(() => document.querySelector('.cs-stage').outerHTML); if (nums(st.replace(/<svg.*?<\/svg>/gs, '')).includes(m.a)) say('castle number in the html'); }
      await d.set(p, m.q); await log(); await d.send(p); await p.waitForTimeout(15);
      if (two) { open.add(m.q); open.add(Math.floor(m.q / 10) * 10); for (let i = Math.floor(m.q / 10) * 10; i <= m.q; i++) open.add(i); const L = await log(); leak(L, [...secret, ['rest', m.r], ['melted', m.q * m.b]], 'step 2'); await d.set(p, m.r); await d.send(p); }
    } else { leak(first, [...secret, ['answer', c.kind === 'number' ? m.a : c.kind === 'step' ? c.a - c.b * c.t : c.kind === 'road' ? m.q + 1 : c.kind === 'bus' ? m.q + 1 : c.kind === 'lake' || c.kind === 'full' ? m.q : -1]].filter(v => v[1] > 0), 'at first'); await d.pick(p, z); await d.send(p); }
    if (await p.evaluate(() => __rr.puzzle.phase) !== 'done') { say('marked answer not taken'); continue; }
    n++;
    const f = await p.evaluate(() => { document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().iterations < 99) a.finish(); }); const e = document.querySelector('.cs-fig'), W = x => x.getBoundingClientRect().width; return { rep: document.querySelector('.report').innerText, cap: e.querySelector('figcaption')?.innerText || '', pic: e.querySelector('.cs-pic').innerText, sum: [...e.querySelectorAll('.cs-sum>*')].map(x => x.textContent), tracks: [...e.querySelectorAll('.cs-track')].map(t => ({ cuts: t.classList.contains('cuts'), w: t.clientWidth, i: [...t.querySelectorAll('i')].map(x => [x.className, W(x)]) })), long: [...e.querySelectorAll('.cs-long>*')].map(x => [x.className, x.textContent, x.getBoundingClientRect().right]), rows: [...e.querySelectorAll('.cs-row')].map(x => x.innerText.replace(/\s+/g, ' ')), stage: document.querySelector('.cs-stage').innerText }; });
    const flat = (f.rep + ' ' + f.pic).replace(/(\d),(?=\d{3})/g, '$1').replace(/−/g, '-').replace(/[^\S\n]+/g, ' ');
    if (/undefined|NaN|\{\w+\}|\[object/.test(f.rep)) say('unfilled');
    for (const e of flat.matchAll(/(\d+) ([×÷+-]) (\d+) = (\d+)(?: (?:…|remainder) (\d+))?/g)) { const [, a, o, bb, y, r] = e, A = +a, B = +bb, v = o === '×' ? A * B : o === '+' ? A + B : o === '-' ? A - B : Math.floor(A / B); if (v !== +y || (o === '÷' && r !== undefined && A % B !== +r) || (o === '÷' && r === undefined && A % B && !['digits'].includes(c.kind))) say('false or without the rest: ' + e[0]); }
    if (f.sum.length === 3) { const [a, bb, y] = f.sum.map(x => nums(x)[0]); if (a + bb !== y) say('sum ' + f.sum); }
    const near = (got, want, w, what) => { if (Math.abs(got - want * w) > 2.5) say(`${what}: ${got.toFixed(1)} px, should be ${(want * w).toFixed(1)}`); };
    const T = f.tracks.find(t => t.cuts);
    if (T) { const open = ['full', 'bus'].includes(c.kind), Q = c.kind === 'step' ? c.t : m.q, A = open ? m.b * (m.q + 1) : m.a, R = c.kind === 'step' ? c.a - c.b * c.t : m.r, g = k => T.i.filter(i => i[0].includes(k)); if (g('ten').length !== Math.floor(Q / 10) || g('one').length !== Q % 10) say(`slices ${g('ten').length}/${g('one').length} for ${Q}`); g('ten').forEach(i => near(i[1], 10 * m.b / A, T.w, 'ten')); g('one').forEach(i => near(i[1], m.b / A, T.w, 'one')); if (!!R !== !!g('rest').length) say('rest'); if (R) { near(g('rest')[0][1], R / A, T.w, 'rest ' + R); const o = g('one')[0] || g('ten')[0]; if (c.kind !== 'step' && g('rest')[0][1] >= o[1]) say('rest as wide as a slice'); } const sum = T.i.reduce((s, i) => s + i[1], 0); if (Math.abs(sum - T.w) > 6) say(`slices ${sum} in ${T.w}`); }
    else if (!['two', 'fix', 'cards', 'order', 'digits', 'divisor', 'road', 'lake'].includes(c.kind)) say('no slices');
    if (c.kind === 'order') { const q = c.list.map(([a, x]) => Math.floor(a / x)).sort((a, x) => c.goal === 'max' ? x - a : a - x); f.tracks.forEach((t, i) => near(t.i[0][1], q[i] / Math.max(...q), t.w, 'bar')); }
    if (c.kind === 'fix') f.tracks.forEach((t, i) => { near(t.i[0][1], m.b * [c.x, m.q][i] / m.a, t.w, 'fix'); near(t.i[1][1], [c.y, m.r][i] / m.a, t.w, 'fix rest'); });
    if (process.env.PRINT && !(globalThis.done ||= new Set()).has(c.kind + (c.want || ''))) { done.add(c.kind + (c.want || '')); console.log(z.id.slice(-6), c.kind, flat.replace(/\n/g, ' / '), '| STAGE', f.stage.replace(/\s+/g, ' ')); await d.shot(p, `pic-${lang}-${c.kind}${c.want || ''}`); }
  } catch (e) { say('ERROR ' + String(e).slice(0, 200)); }
}
console.log(lang, n, 'answered. Problems', bad.length); [...new Set(bad)].slice(0, 70).forEach(x => console.log(x)); console.log(p.errs); await b.close(); process.exit();
