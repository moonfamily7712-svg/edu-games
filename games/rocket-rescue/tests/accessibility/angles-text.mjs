// The text forms against the pictures really drawn, for every question. ONLY='text en|text ko|speech'
import { open, show, run, say, done } from './angles-lib.mjs';
import { readFileSync } from 'node:fs';
const U = JSON.parse(readFileSync(new URL('../../build/lessons/4-1-U2.json', import.meta.url)));
for (const lang of ['en', 'ko']) await run('text ' + lang, async () => {
  const p = await open({ lang }), n = { cards: 0, board: 0, dots: 0 }, bad = [];
  for (const q of U.questions.filter(q => /L[13]-/.test(q.id) && (q.angles || q.scene?.kind === 'dot'))) {
    await show(p, q.id.slice(7));
    const r = await p.evaluate(() => {
      const dirs = [...document.querySelectorAll('.aa-sides')].map(e => { const m = e.getScreenCTM(), v = e.getAttribute('d').match(/-?[\d.]+/g).map(Number), f = (x, y) => [(Math.atan2(-y, x) * 180 / Math.PI + 360) % 360, Math.hypot(x, y), m.a]; return [f(v[0], v[1]), f(v[4], v[5])]; });
      const said = [...document.querySelectorAll('[id^=ap-words]')].map(e => e.textContent), board = document.querySelector('.aa-board')?.getAttribute('aria-label');
      const c = e => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; };
      return { dirs, said, board, desc: [...document.querySelectorAll('.ap-card')].map(e => document.getElementById(e.getAttribute('aria-describedby'))?.textContent), rim: [...document.querySelectorAll('.sa-rim')].map(e => [e.textContent.trim(), ...c(e)]), zero: [...document.querySelectorAll('.sa-n,.sa-numbers text')].map(e => [e.textContent, ...c(e), e.getAttribute('class')]), looks: document.querySelector('#question > .sr')?.textContent, all: document.getElementById('app').textContent };
    });
    if (q.angles) {
      const text = r.board || r.desc.join(' '), re = lang === 'en' ? /minute (\d+) and is (short|medium long|long)/g : /변은 (\d+)분 자리를 가리키고 (짧아요|길이가 중간이에요|길어요)/g, got = [...text.matchAll(re)];
      if (got.length !== 8 || r.dirs.length !== 4) { bad.push(q.id + ' sides ' + got.length + '/' + r.dirs.length); continue; }
      r.dirs.flat().forEach(([a, len, k], i) => { const m = (75 - Math.round(Math.round(a) / 6 + 1e-9)) % 60, off = Math.abs((90 - +got[i][1] * 6 - a + 900) % 360 - 180), w = { 55: 0, 75: 1, 95: 2 }[Math.round(len)], s = ['short', 'medium long', 'long', '짧아요', '길이가 중간이에요', '길어요'].indexOf(got[i][2]) % 3; if (off > 3.01 || w !== s) bad.push(`${q.id} side ${i}: drawn ${a.toFixed(1)} ${len} said ${got[i][0]}`); });
      // solved from the words alone
      const m = got.map(g => +g[1]), sz = [0, 1, 2, 3].map(i => (m[2 * i] - m[2 * i + 1] + 60) % 60), o = [0, 1, 2, 3].sort((a, b) => sz[b] - sz[a]), g = q.angles.goal, ans = q.choices.ko[q.answer];
      const mine = g === 'order' ? o.map(i => '①②③④'[i]).join(', ') : '①②③④'[g === 'max' ? o[0] : g === 'min' ? o[3] : g === 'second' ? o[1] : g === 'over' ? o[0] : g === 'under' ? o[3] : [0, 1, 2, 3].sort((a, b) => Math.abs(sz[a] * 6 - q.angles.size) - Math.abs(sz[b] * 6 - q.angles.size))[0]];
      if (mine !== ans) bad.push(`${q.id} words lead to ${mine}, answer ${ans}`);
      if (/wide(?!\.)|narrow|°|degree|넓|좁|도예요/.test(text.replace(/15 minute marks wide/, ''))) bad.push(q.id + ' gives away: ' + text);
      n[r.board ? 'board' : 'cards']++;
    } else {
      const re = lang === 'en' ? /Dot (\d): inner (\d+), outer (\d+)/g : /점 (\d): 안쪽 (\d+), 바깥쪽 (\d+)/g, got = [...r.looks.matchAll(re)];
      const rim = r.rim.slice().sort((a, b) => a[1] - b[1]).map(x => '①②③④'.indexOf(x[0]) + 1 || +x[0]), told = got.slice().sort((a, b) => b[2] - a[2]).map(x => +x[1]);
      if (got.length !== 4 || rim.join() !== told.join()) bad.push(`${q.id} dots drawn ${rim} told ${told}`);
      if (q.scene.from === 0 !== /on the right 0|오른쪽 0/.test(r.looks)) bad.push(q.id + ' side');
      n.dots++;
    }
  }
  say('text ' + lang, !bad.length, JSON.stringify(n) + ' ' + bad.length + ' bad: ' + bad.slice(0, 6).join(' | ')); await p.context().close();
});
await run('speech', async () => {
  const p = await open({ lang: 'ko' });
  const out = await p.evaluate(() => { const o = []; for (const L of ['L1', 'L3']) for (const q of RR.questionsOf('4-1-U2', '4-1-U2-' + L)) for (const [k, t] of [['q', q.question.ko], ['e', q.explanation.ko], ...q.choices.ko.map(c => ['c', c])]) o.push([q.id.slice(7), k, t, RR.spokenKorean(t)]); return o; });
  const odd = out.filter(([, , , s]) => /[<>=→①②③④°]| - |[가-힣]\(|\d\s?cm\d/.test(s)); say('speech signs left', !odd.length, `${out.length} texts, ${odd.length}: ` + odd.slice(0, 5).map(x => x.join(' / ')).join('\n   '));
  const seen = new Set(); for (const x of out) { const k = x[0].slice(0, 2) + x[1] + x[2].replace(/\d+/g, '#').replace(/[①-④]/g, '@'); if (x[2] !== x[3] && !seen.has(k) && seen.size < 70) { seen.add(k); console.log(x[0], x[1], x[2], '=>', x[3]); } }
  await p.context().close();
});
await done();
