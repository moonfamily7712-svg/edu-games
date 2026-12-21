'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let source=fs.readFileSync('check-skill-options.cjs','utf8').split('let h=harness();assert')[0];
// Supply an actual previous-device storage map and real page event recording.
source=source.replace("storage=new Map(saved?[['little-word-garden-categories-v1',JSON.stringify(saved)]]:[])","storage=saved instanceof Map?new Map(saved):new Map(saved?[['little-word-garden-categories-v1',JSON.stringify(saved)]]:[])");
source=source.replace('focus(){}','focus(){doc.activeElement=this;}');
source=source.replace("setItem:(k,v)=>storage.set(k,v)","setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)");
vm.runInNewContext(source+String.raw`
const key='little-word-garden-session-v1';
// The game uses an in-page confirmation dialog. Older steps below answer it through h.c.confirm, as they did for window.confirm;
// when h.c.confirm is not set the dialog stays open so a step can press its real buttons.
const baseHarness=harness;harness=(...a)=>{const h=baseHarness(...a);const d=h.nodes.get('gardenConfirm');const show=d.showModal;h.asked=0;d.showModal=function(){show.call(this);h.asked++;if(typeof h.c.confirm==='function'){const ok=h.c.confirm(h.nodes.get('gardenConfirmText').textContent);h.nodes.get(ok?'gardenConfirmYes':'gardenConfirmNo').click();}};return h;};
let h=harness();
assert(!h.storage.has(key),'no checkpoint saved without opt-in');
h.nodes.get('rememberGarden').checked=true;h.nodes.get('rememberGarden').onchange();
h.nodes.get('startAdventure').click();h.flush();h.run('found=true');h.nodes.get('chest').click();
h.run("letters[0]=current()[0][0];active=Math.min(1,letters.length-1);tries=2;extraHelp=true");
assert(h.run('gardenResume.save()'));const saved=JSON.parse(h.storage.get(key));
assert.equal(saved.tries,2);assert.equal(saved.extraHelp,true);const word=h.run('current()[0]');
const copy=new Map(h.storage);h=harness(copy);h.flush();assert(!h.nodes.get('resumeSavedGarden').hidden);assert(h.run('gardenResume.restore()'));h.flush();
assert.equal(h.run('current()[0]'),word);assert.equal(h.run('tries'),2);assert(h.run('extraHelp'));assert(h.nodes.get('puzzleDialog').open);assert.equal(h.run('letters[0]'),word[0]);
// Grammar progress resumes the same question, wrong option and used hint, not a fresh draw.
h.c.confirm=()=>true;h.nodes.get('chooseMode').click();h.nodes.get('practiceChoice').value='3';h.nodes.get('practiceLength').value='5';h.nodes.get('startPractice').click();
let correct=h.run('qAnswer'),wrong=h.nodes.get('choices').children.find(b=>b.textContent!==correct);const wrongText=wrong.textContent;wrong.click();h.nodes.get('hintQuestion').click();h.run('gardenResume.save()');
let storage=new Map(h.storage);h=harness(storage);assert(h.run('gardenResume.restore()'));h.flush();
assert.equal(h.run('qAnswer'),correct);assert.equal(h.run('qAttempts'),1);assert(h.run('qUsedHint'));assert(h.nodes.get('choices').children.find(b=>b.textContent===wrongText).disabled);
h.nodes.get('choices').children.find(b=>b.textContent===correct).click();h.nodes.get('finishQuestion').click();h.run('gardenResume.save()');
assert.equal(h.run('practiceSession.done'),1);assert.equal(h.run('practiceSession.results[0].independent'),false);
storage=new Map(h.storage);h=harness(storage);assert(h.run('gardenResume.restore()'));h.flush();assert.equal(h.run('practiceSession.done'),1);assert.equal(h.run('practiceSession.results[0].independent'),false);
// Saved completed-but-uncollected answer is not answered/scored twice after refresh.
correct=h.run('qAnswer');h.nodes.get('choices').children.find(b=>b.textContent===correct).click();h.run('gardenResume.save()');storage=new Map(h.storage);h=harness(storage);assert(h.run('gardenResume.restore()'));h.flush();assert(h.run('qDone'));assert.equal(h.run('practiceSession.done'),1);h.nodes.get('finishQuestion').click();assert.equal(h.run('practiceSession.done'),2);
// A saved compound task retains its actual randomized distractors after reload.
h.c.confirm=()=>true;h.nodes.get('chooseMode').click();h.nodes.get('practiceChoice').value='5';h.nodes.get('startPractice').click();
correct=h.run('qAnswer');const compoundChoices=h.nodes.get('choices').children.map(b=>b.textContent);h.run('gardenResume.save()');storage=new Map(h.storage);h=harness(storage);assert(h.run('gardenResume.restore()'));h.flush();assert.equal(h.run('qAnswer'),correct);assert.deepEqual(h.nodes.get('choices').children.map(b=>b.textContent),compoundChoices);
// Existing room seals/key and matching-letter locks also survive an adventure checkpoint.
h.c.confirm=()=>true;h.nodes.get('chooseMode').click();h.nodes.get('startAdventure').click();h.flush();h.run('room=2;loadRoom();found=true;seals[1]=true;updateSeals();gardenResume.save()');storage=new Map(h.storage);h=harness(storage);assert(h.run('gardenResume.restore()'));h.flush();assert.equal(h.run('room'),2);assert(h.run('seals[1]'));assert(h.run('found'));
// A collected room key is reconstructed visibly, not just as an internal boolean.
h.run('seals.fill(true);updateSeals();gardenResume.save()');storage=new Map(h.storage);h=harness(storage);assert(h.run('gardenResume.restore()'));h.flush();assert(h.run('collected'));assert.equal(h.nodes.get('doorLabel').textContent,'Use your key');assert.match(h.nodes.get('keyCount').textContent,/3 \/ 5/);
// Current bank edits invalidate an old checkpoint without applying its room or evidence.
const stable=JSON.parse(h.storage.get(key));const before=h.run('room');h.run("blankBank[0][3]+=' Changed teacher explanation.'");assert.equal(h.run('gardenResume.restore()'),false);assert.equal(h.run('room'),before);
// Bad choices/evidence are rejected before any state mutates.
h=harness(storage);h.c.confirm=()=>true;h.nodes.get('chooseMode').click();h.nodes.get('practiceChoice').value='3';h.nodes.get('startPractice').click();h.run('gardenResume.save()');let forged=JSON.parse(h.storage.get(key));forged.question.choices[0].text='<script>bad</script>';h.storage.set(key,JSON.stringify(forged));h=harness(new Map(h.storage));const originalRoom=h.run('room');assert.equal(h.run('gardenResume.restore()'),false);assert.equal(h.run('room'),originalRoom);
// Denied persistence still starts and saves a checkpoint only in this tab.
h=harness();h.c.localStorage.getItem=()=>{throw Error('SecurityError')};h.c.localStorage.setItem=()=>{throw Error('SecurityError')};h.nodes.get('rememberGarden').checked=true;h.nodes.get('rememberGarden').onchange();h.nodes.get('startPractice').click();assert(h.run('practiceSession'));assert.equal(h.run('gardenResume.save()'),false);assert(!h.nodes.get('resumeSavedGarden').hidden);assert.match(h.nodes.get('gardenResumeNote').textContent,/still play/);
// Denied deletion is never reported as removed: retain the checkpoint and retry control.
h=harness(storage);h.c.confirm=()=>true;const teacherBefore=h.storage.get('little-word-garden-categories-v1');h.c.localStorage.removeItem=()=>{throw Error('SecurityError')};h.nodes.get('clearSavedGarden').click();assert(h.storage.has(key));assert(!h.nodes.get('clearSavedGarden').hidden);assert(!h.nodes.get('resumeSavedGarden').hidden);assert.match(h.nodes.get('gardenResumeNote').textContent,/deletion could not be confirmed/);assert.equal(h.storage.get('little-word-garden-categories-v1'),teacherBefore);
h=harness(new Map(h.storage));assert(h.storage.has(key));assert(!h.nodes.get('clearSavedGarden').hidden);assert(!h.nodes.get('resumeSavedGarden').hidden);
// Turning remembering off uses the same honest deletion-failure path; a refresh cannot hide it.
h=harness(storage);h.c.confirm=()=>true;h.c.localStorage.removeItem=()=>{throw Error('SecurityError')};h.nodes.get('rememberGarden').checked=false;h.nodes.get('rememberGarden').onchange();assert(!h.nodes.get('clearSavedGarden').hidden);assert.match(h.nodes.get('gardenResumeNote').textContent,/deletion could not be confirmed/);assert.equal(h.nodes.get('rememberGarden').checked,false);assert(h.storage.has(key));
// Clearing progress is explicit, disables auto-save and preserves teacher settings.
h=harness(storage);h.c.confirm=()=>false;h.nodes.get('clearSavedGarden').click();assert(h.storage.has(key));h.c.confirm=()=>true;h.nodes.get('clearSavedGarden').click();assert(!h.storage.has(key));assert.equal(h.nodes.get('rememberGarden').checked,false);h.run('gardenResume.save()');assert(!h.storage.has(key));
assert(h.run("blankBank.find(q=>q[0]==='___ is a little frog beside the pond.')[3].includes('frog is beside the pond')"));
assert.equal((html.match(/<script src="\.\/speech-safety\.js"><\/script>/g)||[]).length,1);assert(html.indexOf('src="./speech-safety.js"')<html.indexOf('src="assets/compound-crops.js"'));
console.log('PASS: opt-in, spelling refresh/attempt/help recovery, exact grammar choices and current results, no duplicate evidence, stale/corrupt checkpoint rejection, storage-denied in-tab play/resume, confirmed clear and early speech guard load.');
`,{require,console,structuredClone,URL,Blob,setTimeout,Map});
