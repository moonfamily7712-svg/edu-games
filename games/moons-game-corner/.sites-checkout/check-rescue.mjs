import assert from 'node:assert/strict';
import {ITEMS,CATEGORIES,CHALLENGES,DEFAULTS} from './dist/mystery-rescue/data.js';
import {matches,draw,zoomScale,validateLesson,choicesFor,pictureAvailable} from './dist/mystery-rescue/engine.mjs';
const lesson={id:'test',name:'Test',items:ITEMS,categories:CATEGORIES,questions:CHALLENGES,config:DEFAULTS};
assert.equal(ITEMS.length,260);assert.equal(new Set(ITEMS.map(x=>x.id)).size,260);assert.equal(new Set(ITEMS.map(x=>x.word.toLowerCase())).size,260);
for(const c of CATEGORIES){assert.equal(ITEMS.filter(x=>x.category===c.id).length,20);}
assert.equal(CATEGORIES.length,13);assert(validateLesson(lesson));
let rotation={},seen=[];for(let i=0;i<260;i++){let d=draw(ITEMS,rotation);rotation=JSON.parse(JSON.stringify(d.rotation));seen.push(d.ids[0]);}assert.equal(new Set(seen).size,260);assert.notEqual(draw(ITEMS,rotation).ids[0],seen.at(-1));
// Category switches retain seen history; disabled entries reconcile without duplicates.
let d=draw(ITEMS.slice(0,20),{},10);assert.equal(new Set(d.ids).size,10);let added=draw(ITEMS.slice(0,40),d.rotation,30);assert.equal(new Set([...d.ids,...added.ids]).size,40);
for(const item of ITEMS){assert(matches(item,item.word.toUpperCase()));assert.equal(choicesFor(item,ITEMS.filter(i=>i.category===item.category)).length,4);assert(item.clues.every(c=>c.length>8));assert(item.cell<40);}
assert(matches(ITEMS.find(i=>i.word==='football'),'Soccer Ball'));assert(matches(ITEMS.find(i=>i.word==='T-shirt'),'t shirt'));assert(matches(ITEMS.find(i=>i.word==='ice cream'),'icecream'));
assert.equal(zoomScale(7,0,5),7);assert.equal(zoomScale(7,5,5),1);assert(zoomScale(7,1,5)<7);
assert(!pictureAvailable(DEFAULTS,{clues:1,wrong:0}));assert(pictureAvailable(DEFAULTS,{clues:3,wrong:0}));
for(const q of CHALLENGES)assert(q.choices.includes(q.answer));
assert.throws(()=>validateLesson({...lesson,config:{...DEFAULTS,categories:[]}}));assert.throws(()=>validateLesson({...lesson,questions:[{id:'bad',prompt:'?',choices:['a','b'],answer:'c'}]}));
console.log('Passed: 260 unique words, 13 categories, full-cycle nonrepeat rotation, restart persistence, category reconciliation, accepted answers, 4-choice rounds, zoom stages, hint thresholds, 46 valid questions, and import validation.');

// Switching away and back must preserve both trails' unused words.
let trail=draw(ITEMS.slice(0,20),{},10), second=draw(ITEMS.slice(20,40),trail.rotation,10), back=draw(ITEMS.slice(0,20),second.rotation,10);
assert.equal(new Set([...trail.ids,...back.ids]).size,20);
assert.throws(()=>validateLesson({...lesson,config:{...DEFAULTS,background:"data:image/png;base64,abc');alert(1)"}}));
console.log('Passed: category-switch regression and unsafe image import rejection.');
