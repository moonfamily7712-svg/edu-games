// node answers.mjs p1|p2 : plays every set of a planet in one session with real clicks; all truth is recomputed here.
import assert from 'node:assert/strict'; import * as q from './qalib.mjs';
const pid = process.argv[2] || 'p1', k = pid === 'p1' ? 1 : 2, C = q.content(), mine = C.puzzles.filter(z => z.planet === pid), nsets = new Set(mine.map(z => z.set)).size;
const s = await q.serve(), b = await q.chromium.launch(), p = await q.open(b, s.url);
await q.check(`${pid} evaluate() agrees with the independent solver on every possible setting`, async () => {
  const dump = await p.evaluate(pid => { const pl = pid === 'p1' ? 'fuel-sum' : 'line-path', T = RR.types[pl], out = {}; return fetch('content.json').then(r => r.json()).then(c => { for (const z of c.puzzles.filter(z => z.planet === pid)) { const l = []; if (pid === 'p1') for (let m = 1; m < 2 ** z.params.cells.length; m++) { const set = z.params.cells.map((_, i) => i).filter(i => m >> i & 1), r = T.evaluate(z.params, { cells: set }); l.push([set, r.correct, r.gaps[0].label, r.tag]); } else for (let rise = -9; rise <= 9; rise++) for (let run = 1; run <= 9; run++) for (let b = -9; b <= 9; b++) { if (!z.params.gate && b !== z.params.b) continue; const r = T.evaluate(z.params, { rise, run, b }); l.push([{ rise, run, b }, r.correct, r.gaps.map(g => g.label), r.tag]); } out[z.id] = l; } return out; }); }, pid);
  const mixed = (n, d) => { n = Math.abs(n); const w = Math.floor(n / d); let r = n % d, D = d; for (let i = r; i > 1; i--) if (r % i === 0 && D % i === 0) { r /= i; D /= i; } return r ? (w ? w + ' ' : '') + `${r}/${D}` : `${w}`; };
  let n = 0, oneLine = 0; for (const z of mine) { const good = pid === 'p1' ? q.fuelAnswers(z.params).map(String) : q.lineAnswers(z.params).map(a => JSON.stringify(a)); assert.ok(good.length, z.id + ' unsolvable');
    if (pid === 'p2') { assert.equal(new Set(q.lineAnswers(z.params).map(a => a.rise / a.run + '|' + a.b)).size, 1, z.id); oneLine++; }
    for (const [set, ok, label, tag] of dump[z.id]) { n++; const key = pid === 'p1' ? String(set) : JSON.stringify(set); assert.equal(ok, good.includes(key), z.id + key);
      if (pid === 'p1') { const g = set.reduce((a, i) => a + z.params.cells[i], 0) - z.params.distance; assert.equal(label, g ? Math.abs(g) + (g < 0 ? ' short' : ' too far') : ''); }
      else { const pts = z.params.gate ? [z.params.gate, z.params.moon] : [z.params.moon]; pts.forEach(([x, y], i) => { const v = set.rise * x + (set.b - y) * set.run; if (v) assert.equal(label[i], mixed(v, set.run) + (v > 0 ? ' above' : ' below'), z.id + key); }); } if (ok) assert.equal(tag, null); } }
  return `${mine.length} puzzles, ${n} settings`;
});
await q.check(`${pid} all ${nsets} sets played by clicking; screen text matches recomputed values`, async () => {
  const seen = new Set(); await q.begin(p, k); let missTexts = 0;
  for (let r = 0; r <= nsets; r++) { const id0 = (await q.pz(p)).id; if (r === nsets) { assert.equal((await q.st(p)).set, 'a', 'wraps to set a'); await p.evaluate(() => {}); }
    for (let i = 0; i < 16 && (await q.st(p)).screen === 'play'; i++) { const z = await q.pz(p), src = mine.find(m => m.id === z.id); assert.deepEqual(z.params, src.params); seen.add(z.id);
      const pr = (await p.locator('.prompt').innerText()).replace(/\u2212/g, '-'); if (pid === 'p1') { assert.equal(await p.locator('.moon-num').innerText(), String(z.params.distance)); } else for (const c of [z.params.gate, z.params.moon].filter(Boolean)) assert.ok(pr.replace(/\s/g, '').includes(`(${c[0]},${c[1]})`), pr);
      const right = q.answer(z);
      if (z.step === 3 && !(await q.st(p)).attempt) { const bad = pid === 'p1' ? [0] : { ...right, rise: -right.rise }; await q.setTo(p, bad); await q.fire(p); const s = await q.st(p); assert.equal(s.done, false); const t = (await p.locator('.report').innerText()); if (pid === 'p1') assert.ok(t.includes(`${z.params.distance - z.params.cells[0]}`), t); missTexts++; }
      const before = await q.st(p); await q.setTo(p, right); await q.fire(p); const s = await q.st(p); assert.equal(s.done, true, z.id); assert.equal(s.rescues, before.rescues + 1); await q.next(p); }
    if ((await q.st(p)).screen === 'moment') await p.locator('.moment .next').click(); await p.waitForFunction(() => __rr.screen === 'summary'); const ev = (await q.events(p)).filter(e => e.event === 'planet_finished').at(-1); console.log('  run', r + 1, id0, JSON.stringify(ev.goals), '|', (await p.locator('.adult').textContent()).slice(0, 170)); if (r === nsets) assert.ok(Object.values(ev.goals).every(g => g.checks === 0), 'repeats must not count'); else await p.getByRole('button', { name: 'Play again' }).click(); await p.waitForTimeout(80); }
  assert.equal(seen.size, mine.length, `seen ${seen.size}/${mine.length}: missing ${mine.filter(m => !seen.has(m.id)).map(m => m.id)}`); assert.deepEqual(p.errs, []); return `${seen.size} puzzles, ${missTexts} misses`;
});
await b.close(); s.close();
