'use strict';
// Regressions for the 2026-12-21 Claude review findings on the Garden resume feature:
// QA-C-01..05, QA-C-07 and A11Y-C-14..17. Uses the same full-app VM harness as check-session-resume.cjs.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let source=fs.readFileSync('check-skill-options.cjs','utf8').split('let h=harness();assert')[0];
source=source.replace("storage=new Map(saved?[['little-word-garden-categories-v1',JSON.stringify(saved)]]:[])","storage=saved instanceof Map?new Map(saved):new Map(saved?[['little-word-garden-categories-v1',JSON.stringify(saved)]]:[])");
source=source.replace('focus(){}','focus(){doc.activeElement=this;}');
source=source.replace("setItem:(k,v)=>storage.set(k,v)","setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)");
vm.runInNewContext(source+String.raw`
const key='little-word-garden-session-v1',pref=key+'-enabled';
const yes=h=>{assert(h.nodes.get('gardenConfirm').open,'in-page confirmation is open');h.nodes.get('gardenConfirmYes').click();assert(!h.nodes.get('gardenConfirm').open);};
const no=h=>{assert(h.nodes.get('gardenConfirm').open,'in-page confirmation is open');h.nodes.get('gardenConfirmNo').click();assert(!h.nodes.get('gardenConfirm').open);};
const optIn=h=>{h.nodes.get('rememberGarden').checked=true;h.nodes.get('rememberGarden').onchange();};
const choice=(h,text)=>h.nodes.get('choices').children.find(b=>b.textContent===text);
function practiceWithHelp(h,skill='3'){
 h.nodes.get('practiceChoice').value=skill;h.nodes.get('practiceLength').value='5';h.nodes.get('startPractice').click();
 const answer=h.run('qAnswer'),wrong=h.nodes.get('choices').children.find(b=>b.textContent!==answer).textContent;
 choice(h,wrong).click();h.nodes.get('hintQuestion').click();return {answer,wrong};
}

// QA-C-01: pause practice, close the menu with X, reload. The same item reopens with its wrong choice and hint.
{let h=harness();optIn(h);const {answer,wrong}=practiceWithHelp(h);const text=h.nodes.get('qtext').textContent;
 h.nodes.get('closeQuestion').click();assert(h.nodes.get('modeDialog').open);h.nodes.get('closeMode').click();h.run('gardenResume.save()');
 const saved=JSON.parse(h.storage.get(key));assert.equal(saved.dialog,'question');assert.equal(saved.question.attempts,1);assert.equal(saved.question.usedHint,true);
 let r=harness(new Map(h.storage));assert(r.run('gardenResume.restore()'));r.flush();
 assert(r.nodes.get('questionDialog').open);assert.equal(r.nodes.get('qtext').textContent,text);assert.equal(r.run('qAttempts'),1);assert(r.run('qUsedHint'));assert(choice(r,wrong).disabled);
 // QA-C-04: practice labels are rebuilt.
 assert.equal(r.nodes.get('finishQuestion').textContent,'Next question');assert.equal(r.c.document.getElementById('practiceProgressQuestion').textContent,'Question 1 of 5 · Tricky words');
 // Resume practice in this tab reopens the same, non-empty item.
 r.nodes.get('closeQuestion').click();assert(!r.nodes.get('resumePractice').hidden);r.nodes.get('resumePractice').click();assert(r.nodes.get('questionDialog').open);assert(r.nodes.get('choices').children.length>1);assert.equal(r.run('qAttempts'),1);assert(r.run('qUsedHint'));
 // Scene objects during practice reopen the current item; the helped answer is never independent.
 r.nodes.get('closeQuestion').click();r.nodes.get('closeMode').click();r.nodes.get('syllableItem').click();assert.equal(r.run('qType'),3);assert.equal(r.nodes.get('qtext').textContent,text);
 choice(r,answer).click();r.nodes.get('finishQuestion').click();assert.deepEqual(JSON.parse(r.run('JSON.stringify(practiceSession.results)')),[{skill:3,independent:false,attempts:2,hint:true}]);
}
// QA-C-01c: the same without a reload.
{let h=harness();optIn(h);const {answer}=practiceWithHelp(h);h.nodes.get('closeQuestion').click();h.nodes.get('closeMode').click();h.nodes.get('blankItem').click();
 assert.equal(h.run('qAttempts'),1);assert(h.run('qUsedHint'));choice(h,answer).click();h.nodes.get('finishQuestion').click();assert.equal(h.run('practiceSession.results[0].independent'),false);}
// Reopening the same unanswered adventure question keeps its attempts and hint (not just in practice).
{let h=harness();h.nodes.get('startAdventure').click();h.flush();h.run('found=true;openQuestion(3)');const answer=h.run('qAnswer'),wrong=h.nodes.get('choices').children.find(b=>b.textContent!==answer).textContent;choice(h,wrong).click();h.nodes.get('hintQuestion').click();h.nodes.get('closeQuestion').click();
 h.nodes.get('blankItem').click();assert.equal(h.run('qAttempts'),1);assert(h.run('qUsedHint'));assert(choice(h,wrong).disabled);assert(!h.nodes.get('qhint').hidden);}
// Spelling practice: pause, close menu, reload keeps letters and help, labels say "Next question".
{let h=harness();optIn(h);h.nodes.get('practiceChoice').value='0';h.nodes.get('practiceLength').value='5';h.nodes.get('startPractice').click();h.run("letters[0]=current()[0][0];tries=1;extraHelp=true");const word=h.run('current()[0]');
 h.nodes.get('closePuzzle').click();h.nodes.get('closeMode').click();h.run('gardenResume.save()');assert.equal(JSON.parse(h.storage.get(key)).dialog,'spelling');
 let r=harness(new Map(h.storage));assert(r.run('gardenResume.restore()'));r.flush();assert(r.nodes.get('puzzleDialog').open);assert.equal(r.run('current()[0]'),word);assert(r.run('extraHelp'));assert.equal(r.nodes.get('claim').textContent,'Next question');assert(r.c.document.getElementById('practiceProgressSpelling'));
 r.nodes.get('closePuzzle').click();r.nodes.get('closeMode').click();r.nodes.get('chest').click();assert(r.nodes.get('puzzleDialog').open);assert.equal(r.run('current()[0]'),word);assert.equal(r.run('letters[0]'),word[0]);assert.equal(r.nodes.get('claim').textContent,'Next question');}
// Compatibility: a checkpoint written by the previous build (practice paused, dialog:null) reopens its item with the saved help.
{let h=harness();optIn(h);const {wrong}=practiceWithHelp(h);h.run('gardenResume.save()');const old=JSON.parse(h.storage.get(key));old.dialog=null;h.storage.set(key,JSON.stringify(old));
 let r=harness(new Map(h.storage));assert(!r.nodes.get('resumeSavedGarden').hidden);assert(r.run('gardenResume.restore()'));assert(r.nodes.get('questionDialog').open);assert.equal(r.run('qAttempts'),1);assert(r.run('qUsedHint'));assert(choice(r,wrong).disabled);}

// QA-C-02: an unchanged teacher Save keeps the saved game; no silent overwrite.
{let h=harness();optIn(h);h.nodes.get('startAdventure').click();h.flush();h.run('room=2;loadRoom();found=true;seals[1]=true;updateSeals();gardenResume.save()');
 h.unlockTeacher();h.nodes.get('chooseMode').click();h.nodes.get('modeTeacher').click();h.nodes.get('save').click();const after=JSON.parse(h.storage.get(key));assert.equal(after.room,2);assert(after.seals[1]);
 h.run('gardenResume.save()');assert.equal(JSON.parse(h.storage.get(key)).room,2,'the teacher-started game does not autosave over the kept checkpoint');
 // A relevant change makes the old checkpoint stale; the new game is then saved normally.
 h.unlockTeacher();h.nodes.get('teacher').click();h.nodes.get('support').checked=!h.nodes.get('support').checked;h.nodes.get('save').click();assert.equal(JSON.parse(h.storage.get(key)).room,0);}

// QA-C-03: opting out uses removeItem, so a failing setItem cannot keep remembering on.
{let h=harness();optIn(h);assert.equal(h.storage.get(pref),'true');h.nodes.get('startAdventure').click();h.flush();h.run('gardenResume.save()');
 const real=h.c.localStorage.setItem;h.c.localStorage.setItem=(k,v)=>{if(k===pref)throw Error('QuotaExceededError');return real(k,v)};
 h.nodes.get('rememberGarden').checked=false;h.nodes.get('rememberGarden').onchange();yes(h);assert(!h.storage.has(pref));assert(!h.storage.has(key));
 let r=harness(new Map(h.storage));assert.equal(r.nodes.get('rememberGarden').checked,false);r.nodes.get('startAdventure').click();r.flush();r.run('gardenResume.save()');assert(!r.storage.has(key));}
// QA-C-03b: Clear saved progress with only the preference removal failing shows a warning, not the normal note.
{let h=harness();optIn(h);h.nodes.get('startAdventure').click();h.flush();h.run('gardenResume.save()');const realRemove=h.c.localStorage.removeItem;h.c.localStorage.removeItem=k=>{if(k===pref)throw Error('SecurityError');return realRemove(k)};
 h.nodes.get('chooseMode').click();h.nodes.get('clearSavedGarden').click();yes(h);assert(!h.storage.has(key));assert.match(h.nodes.get('gardenResumeNote').textContent,/could not save that choice/);}

// QA-C-05: practice question type must equal the practice skill; rejected before any state changes.
{let h=harness();optIn(h);practiceWithHelp(h);h.run('gardenResume.save()');const s=JSON.parse(h.storage.get(key));s.skill=4;s.practice.skills=[3,4];s.practice.queue=[];h.storage.set(key,JSON.stringify(s));
 let r=harness(new Map(h.storage));r.flush();const before=r.run('JSON.stringify({playMode,practice:!!practiceSession,practiceSkill})');assert.equal(r.run('gardenResume.restore()'),false);assert.equal(r.run('JSON.stringify({playMode,practice:!!practiceSession,practiceSkill})'),before);assert(r.nodes.get('resumeSavedGarden').hidden);}
// QA-C-05b: a late failure inside restore() is rolled back, keeps its message after the menu opens, and is not offered again.
{let h=harness();optIn(h);practiceWithHelp(h);h.run('gardenResume.save()');let r=harness(new Map(h.storage));r.flush();const before=r.run('JSON.stringify({playMode,practice:!!practiceSession,practiceSkill,room,adventure:adventure.map(w=>w[0])})');
 r.run("var realOpen=openQuestion;openQuestion=function(t){realOpen(t);$('choices').replaceChildren();}");assert.equal(r.run('gardenResume.restore()'),false);
 assert.equal(r.run('JSON.stringify({playMode,practice:!!practiceSession,practiceSkill,room,adventure:adventure.map(w=>w[0])})'),before);assert(r.nodes.get('modeDialog').open);assert(!r.nodes.get('questionDialog').open);
 assert.match(r.nodes.get('gardenResumeNote').textContent,/could not be restored safely/);assert(r.nodes.get('resumeSavedGarden').hidden);assert(!r.nodes.get('clearSavedGarden').hidden);
 // Starting fresh replaces it without a question (nothing resumable to protect).
 r.nodes.get('startAdventure').click();assert(!r.nodes.get('gardenConfirm').open);assert.equal(JSON.parse(r.storage.get(key)).mode,'adventure');}

// QA-C-07: an unsaved toggle of "Give some letters" is reverted on close and does not invalidate the checkpoint.
{let h=harness();optIn(h);h.nodes.get('startAdventure').click();h.flush();h.run('room=3;loadRoom();gardenResume.save()');let r=harness(new Map(h.storage));const was=r.nodes.get('support').checked;
 r.unlockTeacher();r.nodes.get('teacher').click();r.nodes.get('support').checked=!was;r.nodes.get('closeTeacher').click();assert.equal(r.nodes.get('support').checked,was);assert(r.run('gardenResume.restore()'));assert.equal(r.run('room'),3);
 // Even while the dialog is still open with a draft toggle, the signature uses the active value.
 let t=harness(new Map(h.storage));t.unlockTeacher();t.nodes.get('teacher').click();t.nodes.get('support').checked=!was;assert(!t.nodes.get('resumeSavedGarden').hidden||t.run('gardenResume.validate(JSON.parse(localStorage.getItem("'+key+'")))'));}

// A11Y-C-14: after a successful Clear, focus moves to the Remember checkbox; after a failed Clear it stays on the visible button.
{let h=harness();optIn(h);h.nodes.get('startAdventure').click();h.flush();h.run('gardenResume.save()');h.nodes.get('chooseMode').click();h.nodes.get('clearSavedGarden').focus();h.nodes.get('clearSavedGarden').click();
 assert.equal(h.c.document.activeElement,h.nodes.get('gardenConfirmNo'),'Cancel is focused first');yes(h);assert(h.nodes.get('clearSavedGarden').hidden);assert.equal(h.c.document.activeElement,h.nodes.get('rememberGarden'));
 let f=harness();optIn(f);f.nodes.get('startAdventure').click();f.flush();f.run('gardenResume.save()');f.c.localStorage.removeItem=()=>{throw Error('SecurityError')};f.nodes.get('chooseMode').click();f.nodes.get('clearSavedGarden').focus();f.nodes.get('clearSavedGarden').click();yes(f);assert(!f.nodes.get('clearSavedGarden').hidden);assert.equal(f.c.document.activeElement,f.nodes.get('clearSavedGarden'));}

// A11Y-C-15: no path uses window.confirm; a blocked/suppressed confirm cannot lock a child out.
{assert(!/\bconfirm\(/.test(fs.readFileSync('dist/assets/session-resume.js','utf8').replace(/typeof confirm==='function'\)ok=confirm\(message\)/,'')),'session-resume.js does not call window.confirm on the normal path');
 let h=harness();h.c.confirm=()=>false;optIn(h);h.nodes.get('startAdventure').click();h.flush();h.run('room=1;loadRoom();gardenResume.save()');h.nodes.get('chooseMode').click();
 h.nodes.get('startPractice').click();no(h);assert.equal(JSON.parse(h.storage.get(key)).room,1,'Cancel keeps the saved game');assert(h.nodes.get('modeDialog').open);
 h.nodes.get('startPractice').click();yes(h);assert(h.run('practiceSession'));assert(!h.nodes.get('modeDialog').open);assert.equal(JSON.parse(h.storage.get(key)).mode,'practice');
 // Escape (cancel event) answers Cancel.
 h.nodes.get('chooseMode').click();h.nodes.get('startAdventure').click();for(const f of h.nodes.get('gardenConfirm').listeners.cancel)f({preventDefault(){}});assert(!h.nodes.get('gardenConfirm').open);assert.equal(JSON.parse(h.storage.get(key)).mode,'practice');
 // Unticking Remember and choosing Cancel keeps remembering on.
 h.nodes.get('rememberGarden').checked=false;h.nodes.get('rememberGarden').onchange();no(h);assert.equal(h.nodes.get('rememberGarden').checked,true);assert(h.storage.has(key));}
// A11Y-C-16: a stale checkpoint (Resume hidden) is replaced without asking about "Resume saved game".
{let h=harness();optIn(h);h.nodes.get('startAdventure').click();h.flush();h.run('gardenResume.save()');const s=JSON.parse(h.storage.get(key));s.signature='changed';h.storage.set(key,JSON.stringify(s));let r=harness(new Map(h.storage));r.flush();assert(r.nodes.get('resumeSavedGarden').hidden);
 r.nodes.get('startAdventure').click();assert(!r.nodes.get('gardenConfirm').open);assert(!r.nodes.get('modeDialog').open);assert.notEqual(JSON.parse(r.storage.get(key)).signature,'changed');}
// A11Y-C-17: identical status text is not rewritten on every save.
{let h=harness();optIn(h);h.nodes.get('startAdventure').click();h.flush();h.run('gardenResume.save()');const note=h.nodes.get('gardenResumeNote');let value=note.textContent,writes=0;Object.defineProperty(note,'textContent',{get:()=>value,set:v=>{writes++;value=v;}});
 for(let i=0;i<5;i++)h.run('gardenResume.save()');assert.equal(writes,0);}
assert(/<dialog id="gardenConfirm" aria-labelledby="gardenConfirmTitle" aria-describedby="gardenConfirmText">/.test(html));
console.log('PASS: paused practice item rebuilt on restore/resume with labels and help kept; scene objects reopen the current item; old dialog:null checkpoints; teacher Save keeps a matching checkpoint; removeItem opt-out and warning; validate-then-commit with rollback and persistent failure note; saved support signature; in-page confirm dialog (focus, Cancel, Escape, no lockout); stale checkpoint replaced without asking; note not rewritten.');
`,{require,console,structuredClone,URL,Blob,setTimeout,Map,fs});
