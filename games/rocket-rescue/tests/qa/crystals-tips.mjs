// node crystals-tips.mjs : U2 L6 to L8, no browser. Every tip each wrong choice brings, and every whole-number miss whose tip could be about another mistake.
import { readFileSync, readdirSync } from 'node:fs'; import vm from 'node:vm'; import { game } from './qalib.mjs';
const g = { console }; g.globalThis = g; vm.createContext(g); for (const f of ['angle-rules', 'crystal-rules', 'sling-rules']) vm.runInContext(readFileSync(`${game}/build/js/${f}.js`, 'utf8'), g);
const L = JSON.parse(readFileSync(`${game}/build/lessons/4-1-U2.json`)), by = {};
for (const q of L.questions.filter(q => /L[678]-/.test(q.id) && q.scene)) { const s = q.scene, a = g.RR.sling.answer(s); q.choices.ko.forEach((c, i) => { if (i === q.answer) return; const v = parseInt(c), t = g.RR.sling.tip(q, v); ((by[q.id.slice(7, 9) + ' ' + s.kind + (s.way ? ':' + s.way : '') + ' ' + t] ??= [])).push(`${q.id.slice(10)}:${v}(${s.parts}${s.other ? '/' + s.other : ''}${s.by ? ' by' + s.by : ''}=${a})`); }); }
for (const k of Object.keys(by).sort()) console.log(k, by[k].length, by[k].slice(0, +process.argv[2] || 5).join('  '));
console.log(L.questions.filter(q => /L[678]-/.test(q.id) && !q.scene).map(q => q.id.slice(7) + ' ' + q.nudge + ' ' + JSON.stringify(q.reveal)).join('\n'));
