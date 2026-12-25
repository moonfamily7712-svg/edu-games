// node --test tests/developer/evolve.test.mjs   Counting, saving and reset of merge and evolve. No browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { join } from 'node:path';
import { root, content, loadGame } from './lib.mjs';

const RR = loadGame(), E = RR.evolve, copy = v => JSON.parse(JSON.stringify(v));
const start = rescues => ({ rescues, merges: E.none() });
const total = data => E.FAMILIES.reduce((sum, f) => sum + E.counts(data, f).reduce((n, c, i) => n + c * E.inside(i + 1), 0), 0);
// the saving code with a pretend localStorage
function browserStore(raw) {
  const box = new Map(raw === undefined ? [] : [['rocketRescue.v1', typeof raw === 'string' ? raw : JSON.stringify(raw)]]);
  const ctx = vm.createContext({ console, setTimeout, clearTimeout, localStorage: { getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) } });
  for (const f of ['core', 'evolve']) vm.runInContext(readFileSync(join(root, 'build/js', f + '.js'), 'utf8'), ctx);
  const R = vm.runInContext('RR', ctx);
  return { R, store: R.store, E: R.evolve, saved: () => JSON.parse(box.get('rocketRescue.v1')) };
}

test('babies are dealt 1, 2, 3, 4 in turn and always add up to the rescues', () => {
  for (let n = 0; n <= 300; n++) {
    const each = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) each[E.familyOf(i) - 1]++;
    assert.deepEqual(copy(E.FAMILIES.map(f => E.babies(n, f))), each, 'rescues ' + n);
    assert.equal(total(start(n)), n);
  }
});
test('ten rescues always give at least two pairs, wherever she starts', () => {
  for (let n = 0; n < 40; n++) assert.ok(E.pairs(start(n + 10)) - E.pairs(start(n)) >= 2, 'from ' + n);
  assert.equal(E.pairs(start(10)), 4);
});
test('merging: two become one, no babies are lost, and the last stage takes 32', () => {
  const data = start(128);
  for (const f of E.FAMILIES) {
    let merges = 0;
    for (let s = 1; s < 6; s++) while (E.canMerge(data, f, s)) {
      const before = copy(E.counts(data, f)), made = E.merge(data, f, s), after = E.counts(data, f);
      assert.equal(after[s - 1], before[s - 1] - 2);
      assert.equal(after[s], before[s] + 1);
      assert.equal(made.stage, s + 1);
      merges++;
      assert.equal(total(data), 128);
    }
    assert.equal(merges, 31);
    assert.deepEqual(copy(E.counts(data, f)), [0, 0, 0, 0, 0, 1]);
  }
  assert.equal(E.pairs(data), 0);
  assert.equal(E.found(data), 24);
  data.rescues = 256;
  for (const f of E.FAMILIES) for (let s = 1; s < 6; s++) while (E.merge(data, f, s));
  assert.deepEqual(copy(E.counts(data, 1)), [0, 0, 0, 0, 0, 2]);
  assert.equal(E.merge(data, 1, 6), null, 'two of the last stage do not merge');
});
test('"first" is told once per family and stage, also when the first one has been used up', () => {
  const data = start(32), firsts = [];
  for (let s = 1; s < 4; s++) while (E.canMerge(data, 1, s)) { const m = E.merge(data, 1, s); if (m.first) firsts.push(m.stage); }
  assert.deepEqual(firsts, [2, 3, 4]);
  assert.deepEqual([1, 2, 3, 4, 5].map(s => E.reached(data, 1, s)), [true, true, true, true, false]);
});
test('a merge without a pair does nothing', () => {
  const data = start(3), was = copy(data);
  for (const f of E.FAMILIES) for (const s of E.STAGES) assert.equal(E.merge(data, f, s), null);
  assert.deepEqual(copy(data), was);
});
test('10000 random steps of rescuing and merging: never more aliens than babies, never fewer than none', () => {
  const data = start(0);
  let seed = 7;
  const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
  for (let k = 0; k < 10000; k++) {
    if (rnd(3) === 0) data.rescues++; else E.merge(data, rnd(4) + 1, rnd(6) + 1);
    if (k % 20 === 0) { assert.equal(total(data), data.rescues); for (const f of E.FAMILIES) assert.ok(E.counts(data, f).every(c => c >= 0)); assert.deepEqual(copy(RR.cleanMerges(data.merges, data.rescues)), copy(data.merges)); }
  }
});
test('"more to go" is what is missing: with that many babies the stage can be made, with one fewer it cannot', () => {
  for (const f of E.FAMILIES) for (let s = 2; s <= 6; s++) for (const n of [0, 5, 23, 60, 127]) {
    const reach = babies => { const d = start((babies - 1) * 4 + f); for (let k = 1; k < 6; k++) while (E.merge(d, f, k)); return E.reached(d, f, s); };
    const more = E.toGo(start(n), f, s), have = E.babies(n, f);
    if (more) { assert.ok(reach(have + more)); assert.ok(!reach(have + more - 1)); } else assert.ok(reach(have));
  }
});
test('the base shows the most evolved first, never more than there are', () => {
  const data = start(23);
  E.merge(data, 2, 1); E.merge(data, 2, 1); E.merge(data, 2, 2); E.merge(data, 4, 1);
  const crew = copy(E.crew(data, 14));
  assert.equal(crew.length, 14);
  assert.deepEqual(crew.slice(0, 2), [{ family: 2, stage: 3 }, { family: 4, stage: 2 }]);
  assert.ok(crew.every((c, i) => !i || crew[i - 1].stage >= c.stage));
  assert.equal(E.crew(data, 999).length, E.FAMILIES.reduce((n, f) => n + E.counts(data, f).reduce((a, b) => a + b, 0), 0));
  assert.deepEqual(copy(E.crew(start(6), 14)).map(c => c.family), [1, 2, 3, 4, 1, 2], 'without merges as before this build');
});

const OLD = { v: 1, settings: { sound: false, motion: true, shortcuts: false, save: true, lang: 'ko' }, lessons: {}, rescues: 46, hugsby: 5, setsPlayed: { p1: 2 }, launched: ['p1-a-01'], checks: [{ goal: 'G1', ok: true, s: 1 }], session: 3, seen: { p1: 1 }, built: 7 };
test('a save from before this build opens with every alien as a baby, and nothing else changes', () => {
  const b = browserStore(OLD);
  b.store.load();
  assert.deepEqual(copy(b.E.FAMILIES.map(f => b.E.counts(b.store.data, f))), [12, 12, 11, 11].map(n => [n, 0, 0, 0, 0, 0]));
  const now = b.saved(), { merges, ...rest } = now;
  assert.deepEqual(merges, copy(E.none()));
  assert.deepEqual(rest, { ...OLD, session: 4 });
});
test('merges survive closing the page', () => {
  const b = browserStore(OLD);
  b.store.load(); b.E.merge(b.store.data, 1, 1); b.E.merge(b.store.data, 1, 1); b.E.merge(b.store.data, 1, 2); b.store.save();
  const again = browserStore(b.saved());
  again.store.load();
  assert.deepEqual(copy(again.E.counts(again.store.data, 1)), [8, 0, 1, 0, 0, 0]);
  assert.equal(again.store.data.rescues, 46);
});
test('damaged merges are dropped, and the rest of the save is kept', () => {
  const bad = [null, 7, 'x', {}, [], [[]], [null, 3], [['1', -1, 1.5, null, {}]], [[1e9, 5]], [[7]], [[2, 2]], [[0, 1]], { 0: [1] }, [[true]], [[NaN]]];
  for (const merges of bad) {
    const b = browserStore({ ...OLD, merges });
    b.store.load();
    assert.equal(total(b.store.data), 46, JSON.stringify(merges));
    assert.equal(b.store.data.rescues, 46);
    assert.equal(b.store.data.merges.length, 4);
    for (const f of E.FAMILIES) assert.ok(b.E.counts(b.store.data, f).every(c => Number.isInteger(c) && c >= 0));
  }
  const half = browserStore({ ...OLD, merges: [[3, 99, 1, 0, 0], [6, 3, 1, 0, 0], 'x', [5, 2, 1, 0, 0]] });
  half.store.load();
  assert.deepEqual(copy(half.store.data.merges), [[3, 0, 0, 0, 0], [6, 3, 1, 0, 0], [0, 0, 0, 0, 0], [5, 2, 1, 0, 0]]);
  const broken = browserStore('{"v":1,'); // not even JSON
  broken.store.load();
  assert.equal(broken.store.data.rescues, 0);
  const fewer = browserStore({ ...OLD, rescues: 'many', merges: [[3, 1, 0, 0, 0]] });
  fewer.store.load();
  assert.equal(total(fewer.store.data), 0);
});
test('reset clears the merges and keeps the settings; "do not save" writes no merges', () => {
  const b = browserStore(OLD);
  b.store.load(); b.E.merge(b.store.data, 1, 1); b.store.save();
  assert.equal(b.saved().merges[0][0], 1);
  b.store.data.settings.save = false; b.store.save();
  assert.deepEqual(b.saved(), { v: 1, settings: { save: false } });
  b.store.data.settings.save = true; b.store.reset();
  assert.deepEqual(b.saved().merges, copy(E.none()));
  assert.equal(b.saved().rescues, 0);
  assert.equal(b.saved().settings.lang, 'ko');
});

test('names: one source, both languages, all 24 different, and joined to the content by the build', () => {
  const names = JSON.parse(readFileSync(join(root, 'assets/evolve-names.json'), 'utf8')), all = content().aliens;
  assert.deepEqual(all, names);
  assert.equal('aliens' in JSON.parse(readFileSync(join(root, 'content.json'), 'utf8')), false);
  for (const lang of ['ko', 'en']) assert.equal(new Set(E.FAMILIES.flatMap(f => E.STAGES.map(s => all[f][s][lang]))).size, 24);
  const js = readFileSync(join(root, 'build/js/merge-room.js'), 'utf8') + readFileSync(join(root, 'build/js/evolve.js'), 'utf8');
  for (const f of E.FAMILIES) for (const s of E.STAGES) for (const lang of ['ko', 'en']) assert.ok(!js.includes(all[f][s][lang]), all[f][s][lang]);
});
test('every new word is in both languages with the same blanks, and has no em dash', () => {
  const en = content().ui, ko = JSON.parse(readFileSync(join(root, 'build/content.ko.json'), 'utf8')).ui, keys = Object.keys(en).slice(Object.keys(en).indexOf('mergeRoom'));
  assert.ok(keys.length >= 25);
  const blanks = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const k of keys) { assert.ok(ko[k], k); assert.equal(blanks(ko[k]), blanks(en[k]), k); assert.ok(!/\u2014/.test(ko[k] + en[k]), k); }
});
test('every alien has a picture, and ids are unique over all sprites', () => {
  const svg = readFileSync(join(root, 'build/sprites.svg'), 'utf8'), ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const f of E.FAMILIES) for (const s of E.STAGES) assert.ok(ids.includes(E.art(f, s)), E.art(f, s));
});
