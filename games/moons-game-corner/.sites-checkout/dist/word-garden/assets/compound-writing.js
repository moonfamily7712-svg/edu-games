'use strict';
/* Compound words are written letter by letter, not picked from choices.
   Right letters stay after each try. The hint gives the first letter of each part. After three tries that miss,
   light letters show the rest to copy, so a child can always finish. The one hidden choice button holds the answer:
   pressing it from here runs the same "correct" steps as every other question. */
const COPY_AFTER=3;
let writing=null;
const writingRow=()=>roomQuestions[3][room];
function newWriting(row){const n=row[2].length;return {row,first:row.partPictures[0].name.length,letters:Array(n).fill(''),locked:Array(n).fill(false),active:0}}
const writingFinished=()=>writing.locked.every(Boolean);
const nextBox=from=>{const free=i=>!writing.locked[i]&&!writing.letters[i],n=writing.letters.length;for(let k=0;k<n;k++){const i=(from+k)%n;if(free(i))return i}return -1};
const writingSnapshot=()=>writing&&{letters:writing.letters.slice(),locked:writing.locked.slice()};
function restoreWriting(saved){
 writing=newWriting(writingRow());if(saved){writing.letters=saved.letters.slice();writing.locked=saved.locked.slice()}
 if(qDone){writing.letters=[...qAnswer];writing.locked.fill(true)}
 writing.active=Math.max(0,nextBox(0));drawWriting();
}
// Saved letters must fit the word: every kept letter is the right one.
function validWriting(saved,word){return !!saved&&['letters','locked'].every(k=>Array.isArray(saved[k])&&saved[k].length===word.length)&&saved.letters.every(l=>typeof l==='string'&&/^[a-z]?$/.test(l))&&saved.locked.every((on,i)=>typeof on==='boolean'&&(!on||saved.letters[i]===word[i]))}
function writeLetter(c){
 if(!writing||qDone||writing.locked[writing.active])return;
 writing.letters[writing.active]=c;const next=nextBox(writing.active);if(next>=0)writing.active=next;drawWriting();
}
function eraseLetter(){
 if(!writing||qDone)return;
 if(!writing.letters[writing.active])for(let i=writing.active-1;i>=0;i--)if(!writing.locked[i]){writing.active=i;break}
 if(!writing.locked[writing.active])writing.letters[writing.active]='';drawWriting();
}
function checkWriting(){
 if(!writing||qDone)return;
 if(writing.letters.some(l=>!l)){$('qfeedback').textContent='Fill every empty box first. You can do it!';return}
 writing.letters.forEach((l,i)=>{if(l===qAnswer[i])writing.locked[i]=true;else writing.letters[i]=''});
 if(writingFinished()){[...$('choices').children].find(b=>b.textContent===qAnswer).click();drawWriting();return}
 qAttempts++;gardenFeedback.answer(false);writing.active=nextBox(0);
 $('qfeedback').textContent=qAttempts>=COPY_AFTER?'Copy the light letters to finish the word.':'Matching letters stay. Try the empty boxes again!';drawWriting();
}
function hintWriting(){
 if(!writing||qDone)return;
 for(const i of [0,writing.first]){writing.letters[i]=qAnswer[i];writing.locked[i]=true}
 writing.active=Math.max(0,nextBox(0));drawWriting();
}
let drawWriting=()=>{};
if(typeof document.createTreeWalker==='function'){
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const panel=make('div'),boxes=make('div'),keys=make('div'),hear=make('button','','🔊 Hear the two words'),erase=make('button','','⌫ Erase'),done=make('button','primary','Check my word'),actions=make('div','actions'),listen=make('div','actions'),read=$('readQuestion'),puzzle=$('choices').parentElement;
 panel.id='compoundWriting';boxes.id='writeBoxes';keys.id='writeKeys';keys.setAttribute('role','group');keys.setAttribute('aria-label','Letter keyboard');erase.id='writeErase';done.id='writeCheck';hear.id='writeHear';
 for(const c of 'abcdefghijklmnopqrstuvwxyz'){const b=make('button','',c);b.onclick=()=>writeLetter(c);keys.append(b)}
 hear.onclick=()=>speak(writing.row.partPictures.map(p=>p.name).join('. '));erase.onclick=eraseLetter;done.onclick=checkWriting;
 actions.append(erase,done);listen.append(hear);panel.append(listen,boxes,keys,actions);$('choices').before(panel);
 // Feedback and both listen buttons belong beside the boxes, where the child is looking.
 const feedback=$('qfeedback'),home=$('choices');
 drawWriting=()=>{
  const focused=boxes.contains(document.activeElement),light=qAttempts>=COPY_AFTER;boxes.replaceChildren();
  const groups=[make('span','writePart'),make('span','writePart')];boxes.append(...groups);
  writing.letters.forEach((l,i)=>{const on=i===writing.active&&!qDone,b=make('button','tile'+(writing.locked[i]?' locked':'')+(on?' selected':''),l||(light?qAnswer[i]:''));
   if(!l&&light)b.classList.add('light');b.disabled=writing.locked[i]||qDone;b.setAttribute('aria-label','Letter '+(i+1)+': '+(l||(light?qAnswer[i]:'empty'))+(writing.locked[i]?', given or matched':''));if(on)b.setAttribute('aria-current','true');
   b.onclick=()=>{writing.active=i;drawWriting()};groups[i<writing.first?0:1].append(b)});
  keys.hidden=actions.hidden=qDone;if(focused&&!qDone)boxes.querySelector('.selected')?.focus();
 };
 document.addEventListener('keydown',e=>{
  if(!$('questionDialog').open||panel.hidden||qDone||e.ctrlKey||e.metaKey||e.altKey)return;
  if(/^[a-z]$/i.test(e.key)){e.preventDefault();writeLetter(e.key.toLowerCase())}else if(e.key==='Backspace'){e.preventDefault();eraseLetter()}else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();checkWriting()}
 });
 const show=on=>{panel.hidden=!on;home.hidden=on;puzzle.classList.toggle('writingWord',on);if(on){boxes.after(feedback);hear.before(read)}else{home.after(feedback);$('clapBookSpeech').before(read)}};show(false);
 const openAny=openQuestion;openQuestion=function(type){
  const result=openAny(type);if(qType!==type||!$('questionDialog').open)return result;
  show(type===5);if(type===5){
   // Closing and reopening an unanswered question keeps its letters.
   if(writing?.row!==writingRow()||writingFinished())writing=newWriting(writingRow());
   $('qfeedback').textContent=!qAttempts?'Write the word that the two pictures make.':qAttempts>=COPY_AFTER?'Copy the light letters to finish the word.':'Matching letters stay. Try the empty boxes again!';drawWriting();
  }
  return result;
 };
 const hintAny=$('hintQuestion').onclick;$('hintQuestion').onclick=()=>{hintAny();if(qType===5)hintWriting()};
}
