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
function browserStore(raw, shared) {
  const box = shared || new Map(raw === undefined ? [] : [['rocketRescue.v1', typeof raw === 'string' ? raw : JSON.stringify(raw)]]);
  const ctx = vm.createContext({ console, setTimeout, clearTimeout, localStorage: { getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) } });
  for (const f of ['core', 'evolve', 'tabs', 'sling-rules', 'select']) vm.runInContext(readFileSync(join(root, 'build/js', f + '.js'), 'utf8'), ctx);
  const R = vm.runInContext('RR', ctx);
  return { R, store: R.store, E: R.evolve, box, saved: () => JSON.parse(box.get('rocketRescue.v1')) };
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

/* ---------- two tabs (QA-26) ---------- */
// two tabs on one storage; nothing tells them about each other, as with a tab that was asleep
const twoTabs = raw => { const a = browserStore(raw), b = browserStore(undefined, a.box); a.store.load(); b.store.load(); return [a, b]; };
const answer = (tab, id, right) => {
  const d = tab.store.data, L = d.lessons['4-1-U1-L1'] = d.lessons['4-1-U1-L1'] || tab.R.newLessonRecord(), v = L.q[id] || [0, 0, 0];
  L.q[id] = [v[0] + 1, v[1] + (right ? 1 : 0), v[2]]; L.last = { s: [right ? 1 : 0, 0, right ? 0 : 1] };
  if (right) d.rescues++; else L.review.s = 0;
  tab.store.save();
};
test('QA-26 two tabs take turns: rescues, records, merges and settings of both are kept', () => {
  const [a, b] = twoTabs({ ...OLD, rescues: 16 });
  answer(a, 'q1', true); answer(b, 'q1', false); answer(b, 'q2', true); answer(a, 'q3', true);
  a.E.merge(a.store.data, 1, 1); a.store.save();
  b.E.merge(b.store.data, 2, 1); b.store.save();
  a.store.data.settings.sound = true; a.store.save();
  b.store.data.settings.shortcuts = true; b.store.save();
  const d = a.saved();
  assert.equal(d.rescues, 19);
  assert.deepEqual(d.lessons['4-1-U1-L1'].q, { q1: [2, 1, 0], q2: [1, 1, 0], q3: [1, 1, 0] });
  assert.deepEqual(d.lessons['4-1-U1-L1'].review, { s: 0 });
  assert.deepEqual(d.merges.map(r => r[0]), [1, 1, 0, 0]);
  assert.deepEqual([d.settings.sound, d.settings.shortcuts, d.settings.lang], [true, true, 'ko']);
  assert.deepEqual(Object.keys(d).sort(), [...Object.keys(OLD), 'merges'].sort(), 'nothing new is saved');
});
test('QA-26 the same pair merged in both tabs counts once', () => {
  const [a, b] = twoTabs({ ...OLD, rescues: 8 });
  a.E.merge(a.store.data, 1, 1); a.store.save(); b.E.merge(b.store.data, 1, 1); b.store.save();
  assert.deepEqual(b.saved().merges[0], [1, 0, 0, 0, 0]);
  assert.equal(total(b.store.data), 8);
});
test('QA-26 a reset stays a reset: the other tab adds only what comes after it, also when saving is off meanwhile', () => {
  const [a, b] = twoTabs({ ...OLD, rescues: 16, merges: [[2, 1, 0, 0, 0]] });
  answer(b, 'q1', true); a.store.reset();
  let told = 0; b.store.onreset = () => told++;
  answer(b, 'q2', true);
  let d = b.saved();
  assert.equal(told, 1);
  assert.deepEqual([d.rescues, d.merges[0][0], d.hugsby, d.launched.length, d.checks.length, d.resets], [1, 0, 0, 0, 0, 1]);
  assert.deepEqual(d.lessons['4-1-U1-L1'].q, { q2: [1, 1, 0] });
  // reset while saving is off; the other tab switches saving on again with its old progress
  const [x, y] = twoTabs({ ...OLD, rescues: 16 });
  x.store.data.settings.save = false; x.store.save(); x.store.reset(); y.store.sync();
  assert.deepEqual(y.saved(), { v: 1, settings: { save: false }, resets: 1 });
  y.store.data.settings.save = true; y.store.save(); assert.equal(y.saved().rescues, 0);
  x.store.sync(); assert.equal(x.saved().rescues, 0); y.store.save(); assert.equal(y.saved().rescues, 0);
});
test('S-12 progress cleared while saving is off stays cleared, though the tab that cleared it is gone', () => {
  const [a, b] = twoTabs({ ...OLD, settings: { ...OLD.settings, sound: false, lang: 'en' }, rescues: 16 });
  a.store.data.settings.save = false; a.store.save(); a.store.reset(); b.store.sync(); // and a is closed
  b.store.data.settings.save = true; b.store.save();
  const d = b.saved();
  assert.deepEqual([d.rescues, d.resets, d.launched.length, d.settings.sound, d.settings.lang, d.settings.save], [0, 1, 0, false, 'en', true]);
  answer(b, 'q1', true);
  assert.equal(b.saved().rescues, 1);
});
test('QA-26 saving off in one tab: the other writes nothing either, and loses nothing when it is on again', () => {
  const [a, b] = twoTabs({ ...OLD, rescues: 16 });
  a.store.data.settings.save = false; a.store.save();
  answer(b, 'q1', true);
  assert.deepEqual(b.saved(), { v: 1, settings: { save: false } });
  b.store.data.settings.save = true; b.store.save();
  a.store.data.rescues++; a.store.save();
  assert.equal(a.saved().rescues, 18);
});
test('QA-26 an old copy written over newer data by an older version is healed; damaged text is no danger', () => {
  const [a] = twoTabs({ ...OLD, rescues: 16 }), before = a.box.get('rocketRescue.v1');
  answer(a, 'q1', true); a.box.set('rocketRescue.v1', before); answer(a, 'q2', true);
  assert.equal(a.saved().rescues, 18);
  assert.deepEqual(Object.keys(a.saved().lessons['4-1-U1-L1'].q), ['q1', 'q2']);
  for (const bad of ['{"v":1,', 'null', '7', '{"v":2}', '{"v":1,"lessons":7,"merges":"x","rescues":-4}']) { a.box.set('rocketRescue.v1', bad); a.store.save(); assert.ok(a.saved().rescues === 18 || /-4/.test(bad), bad); }
});
test('QA-26 the same flight in two tabs: the one that got further is kept; one finished elsewhere stays counted', () => {
  const L = '4-1-U1-L1', items = n => Array.from({ length: n }, (_, i) => ['q' + i, '0123', '', 'done', 0]);
  const now = n => ({ i: n, items: items(n), missed: [], plan: null, review: [], left: 2, counted: true, who: '1234123412'.slice(0, n) });
  const [a, b] = twoTabs({ ...OLD, lessons: { [L]: { q: {}, review: {}, flights: 0, best: -1, last: {}, now: now(2) } } });
  a.store.data.lessons[L].now = now(6); a.store.save();
  b.store.data.lessons[L].now = now(3); b.store.save();
  assert.equal(b.saved().lessons[L].now.i, 6);
  delete a.store.data.lessons[L].now; a.store.data.lessons[L].flights++; a.store.data.lessons[L].best = 9; a.store.save();
  b.store.data.rescues++; b.store.save();
  assert.deepEqual([b.saved().lessons[L].now, b.saved().lessons[L].flights, b.saved().lessons[L].best], [undefined, 1, 9]);
});
test('QA-26 check results: both tabs\' new ones are added once, at most 60', () => {
  const [a, b] = twoTabs({ ...OLD, checks: Array.from({ length: 60 }, (_, i) => ({ goal: 'G' + i, ok: true, s: 1 })) });
  for (const [t, goal] of [[a, 'A'], [b, 'B'], [a, 'C']]) { t.store.data.checks = [...t.store.data.checks, { goal, ok: true, s: 2 }].slice(-60); t.store.save(); }
  assert.equal(a.saved().checks.length, 60);
  assert.deepEqual(a.saved().checks.slice(-4).map(c => c.goal), ['G59', 'A', 'B', 'C']);
});
test('QA-30 the families of a flight are saved with it; damaged ones are dropped, the flight stays', () => {
  const L = '4-1-U1-L1', now = who => ({ i: 0, items: [], missed: [], plan: null, review: [], left: 2, counted: false, who });
  for (const [who, kept] of [['1234', '1234'], ['5', undefined], [7, undefined], [['1'], undefined], ['12341234123', undefined], [undefined, undefined]]) {
    const b = browserStore({ ...OLD, lessons: { [L]: { q: {}, now: now(who) } } }); b.store.load();
    assert.equal(b.store.data.lessons[L].now.i, 0); assert.equal(b.store.data.lessons[L].now.who, kept);
  }
});
