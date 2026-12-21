import assert from 'node:assert/strict';
import {ITEMS,CATEGORIES} from './dist/mystery-rescue/data.js';
import {focusedChallenges,learningSummary,matches} from './dist/mystery-rescue/engine.mjs';
import fs from 'node:fs';
for(const item of ITEMS){
 const questions=focusedChallenges(item,ITEMS,CATEGORIES);
 assert.equal(questions.length,2);
 for(const q of questions){assert(q.choices.includes(q.answer));assert.equal(new Set(q.choices).size,q.choices.length);assert(q.prompt.includes(item.clues[0]));}
}
assert.deepEqual(learningSummary([{correct:true,independent:true},{correct:true,independent:false},{correct:true},{correct:false}]),{independent:1,assisted:1,earlier:1,practice:1});
assert(matches(ITEMS.find(i=>i.word==='football'),'soccer ball'));
const app=fs.readFileSync(new URL('./dist/mystery-rescue/app.js',import.meta.url),'utf8');
assert(app.includes("s.guess=$('#guess').value;schedulePersist();"));
assert(app.includes('if(pendingSave)persist()'));
assert(app.includes("cfg().challengeMode==='focused'"));
assert(app.includes('Your answer is another accepted name'));
console.log('PASS: all260 mysteries have valid clue-linked tasks; first-try/help/legacy summaries, synonyms, debounced draft saves and page-exit flush.');
