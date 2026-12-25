// Helpers for Unit 3 (ice castle). Answers come from Dan's ORIGINAL file, never from the game.
import * as s from './sling.mjs'; import { mkdirSync } from 'node:fs'; export * from './sling.mjs';
export const pics = '/tmp/qa/k'; mkdirSync(pics, { recursive: true });
export const all = s.src.questions.filter(z => /U3-L[12]-/.test(z.id));
export const num = t => Number((String(t).replace(/,/g, '').match(/\d+/) || [])[0]);
// a flight that stands at question n ('L1-001'); o.at = place in the flight
export async function show(p, n, o = {}) {
  const id = '4-1-U3-' + n, L = id.slice(0, 9);
  await p.evaluate(({ id, L, at }) => { const all = RR.questionsOf('4-1-U3', L), z = all.find(x => x.id === id), lv = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3], i = at ?? lv.lastIndexOf(z.level), items = [], used = new Set([id]); for (let k = 0; k < i; k++) { const y = all.find(x => x.level === lv[k] && !used.has(x.id)); used.add(y.id); items.push([y.id, '0123', '', 'done', 0]); } items.push([id, RR.choiceOrder(z, () => .999).join(''), '', 'pick', 0]); const r = RR.newLessonRecord(); r.now = { i, items, missed: [], plan: null, review: [], left: 2, counted: true }; RR.store.data.lessons[L] = r; RR.openLesson(RR.game.planet('p7'), L); }, { id, L, at: o.at });
  await s.ready(p); await s.pass(p); s.assert.equal((await s.pz(p)).id, id); await p.waitForTimeout(60); return s.byId.get(id);
}
export const box = p => p.locator('#cs-input').inputValue();
export const typed = async p => (await p.locator('#cs-input').count()) > 0;
export async function write(p, v) { for (const d of String(v)) await s.hit(p, p.locator('.cs-key:not(.del)', { hasText: d })); }
// w = 0 the marked answer, 1.. the wrong choices
export async function pick(p, z, w = 0) { const order = [z.answer, ...[0, 1, 2, 3].filter(i => i !== z.answer)], c = order[w]; if (await typed(p)) return write(p, num(z.choices.ko[c])); const f = x => x.replace(/\s+/g, ''), T = await p.locator('.cs-card .cs-text').allInnerTexts(), i = T.findIndex(t => t.split('\n').some(l => [f(z.choices.ko[c]), f(z.choices.en[c])].includes(f(l)))); s.assert.ok(i >= 0, 'card ' + T); await s.hit(p, p.locator('.cs-card').nth(i)); }
// a voice and live regions that write down everything
export const ears = `window.__spoke=[];Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{localService:true,lang:'ko-KR',name:'k'},{localService:true,lang:'en-US',name:'e'}],speak:u=>{__spoke.push(u.text);u.onend&&u.onend()},cancel(){},addEventListener(){}}});window.SpeechSynthesisUtterance=function(t){this.text=t};window.__told=[];addEventListener('DOMContentLoaded',()=>new MutationObserver(l=>l.forEach(m=>{const e=m.target.nodeType===1?m.target:m.target.parentElement,v=e&&e.closest('[aria-live],[role=status],[role=alert]');v&&v.textContent&&__told.push(v.textContent)})).observe(document.body,{subtree:true,childList:true,characterData:true}));`;
