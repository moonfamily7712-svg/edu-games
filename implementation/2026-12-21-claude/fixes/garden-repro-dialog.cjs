'use strict';
const {load,KEY}=require('./garden-harness.cjs');const raw=load();const harness=m=>{const h=raw(m);h.c.confirm=()=>true;return h;};
const out=[];const log=(id,ok,msg)=>{out.push((ok?'REPRODUCED ':'not reproduced ')+id+': '+msg);};
const optIn=h=>{h.nodes.get('rememberGarden').checked=true;h.nodes.get('rememberGarden').onchange();};

// QA-C-01: practice paused, mode menu closed with X, reload -> restored practice has no question; "Resume practice" opens an empty dialog.
{let h=harness();optIn(h);h.c.confirm=()=>true;
 h.nodes.get('practiceChoice').value='3';h.nodes.get('practiceLength').value='5';h.nodes.get('startPractice').click();
 const ans=h.run('qAnswer');const wrong=h.nodes.get('choices').children.find(b=>b.textContent!==ans);wrong.click();h.nodes.get('hintQuestion').click();
 h.nodes.get('closeQuestion').click();           // pause -> mode menu
 h.nodes.get('closeMode').click();               // child closes the menu with X
 h.run('gardenResume.save()');                   // debounced click save / pagehide
 const saved=JSON.parse(h.storage.get(KEY));
 let h2=harness(new Map(h.storage));const ok=h2.run('gardenResume.restore()');h2.flush();
 const qOpen=h2.nodes.get('questionDialog').open,kids=h2.nodes.get('choices').children.length;
 h2.nodes.get('chooseMode').click();const resumeVisible=!h2.nodes.get('resumePractice').hidden;h2.nodes.get('resumePractice').click();
 const kids2=h2.nodes.get('choices').children.length,attempts=h2.run('qAttempts'),hint=h2.run('qUsedHint');
 log('QA-C-01',saved.dialog===null&&ok&&!qOpen&&kids2===0&&resumeVisible,`saved.dialog=${saved.dialog} saved.question.attempts=${saved.question.attempts} usedHint=${saved.question.usedHint}; after restore questionDialog.open=${qOpen}, choices=${kids}; resumePractice visible=${resumeVisible}; after Resume practice: choices=${kids2}, qAttempts=${attempts}, qUsedHint=${hint}, dialog open=${h2.nodes.get('questionDialog').open}`);
 // The garden objects stay clickable in practice mode: the child reopens the same skill slot from the scene.
 h2.nodes.get('closeQuestion').click();h2.nodes.get('closeMode').click();
 h2.nodes.get('blankItem').click();const a2=h2.run('qAnswer');h2.nodes.get('choices').children.find(b=>b.textContent===a2).click();h2.nodes.get('finishQuestion').click();
 const r=h2.run('JSON.stringify(practiceSession.results)');
 log('QA-C-01b',/"independent":true/.test(r),'after restore, tapping the Tricky-words object in the scene and answering recorded results='+r+' although the saved slot had attempts=1 and usedHint=true');
 // In-tab variant (no reload): pause, close menu, tap the same object.
 let t=harness();optIn(t);t.nodes.get('practiceChoice').value='3';t.nodes.get('practiceLength').value='5';t.nodes.get('startPractice').click();
 const ta=t.run('qAnswer');t.nodes.get('choices').children.find(b=>b.textContent!==ta).click();t.nodes.get('hintQuestion').click();t.nodes.get('closeQuestion').click();t.nodes.get('closeMode').click();
 t.nodes.get('blankItem').click();const tb=t.run('qAnswer');t.nodes.get('choices').children.find(b=>b.textContent===tb).click();t.nodes.get('finishQuestion').click();
 const tr=t.run('JSON.stringify(practiceSession.results)');
 log('QA-C-01c',/"independent":true/.test(tr),'in-tab (no reload) pause -> close menu -> tap object -> answer: results='+tr+', same question='+(ta===tb));
}

// QA-C-02: teacher Save with no content change overwrites the student's saved checkpoint with a fresh room-1 game, no confirmation.
{let h=harness();optIn(h);h.c.confirm=()=>{throw Error('unexpected confirm')};
 h.nodes.get('startAdventure').click();h.flush();h.run('room=2;loadRoom();found=true;seals[1]=true;updateSeals();gardenResume.save()');
 const before=JSON.parse(h.storage.get(KEY));
 let confirms=0;h.c.confirm=()=>{confirms++;return true};
 h.nodes.get('chooseMode').click();h.nodes.get('modeTeacher').click();h.nodes.get('save').click(); // teacher opens settings and saves unchanged settings
 const after=JSON.parse(h.storage.get(KEY));
 log('QA-C-02',before.room===2&&after.room===0&&confirms===0,`checkpoint room before teacher Save=${before.room}, seals[1]=${before.seals[1]}; after unchanged teacher Save room=${after.room}, seals[1]=${after.seals[1]}, confirm() calls=${confirms}, settingsError="${h.nodes.get('settingsError').textContent}"`);
}

// QA-C-03: opting out cannot persist when setItem(PREF) fails (e.g. quota) but removeItem works; UI reports normal state; reload re-enables remembering.
{let h=harness();optIn(h);h.nodes.get('startAdventure').click();h.flush();h.run('gardenResume.save()');
 const real=h.c.localStorage.setItem;h.c.localStorage.setItem=(k,v)=>{if(k.endsWith('-enabled'))throw Object.assign(Error('QuotaExceededError'),{name:'QuotaExceededError'});return real(k,v)};
 h.c.confirm=()=>true;h.nodes.get('rememberGarden').checked=false;h.nodes.get('rememberGarden').onchange();
 const note=h.nodes.get('gardenResumeNote').textContent;const pref=h.storage.get(KEY+'-enabled');
 let h2=harness(new Map(h.storage));const reChecked=h2.nodes.get('rememberGarden').checked;
 h2.nodes.get('startAdventure').click();h2.flush();h2.run('gardenResume.save()');
 log('QA-C-03',pref==='true'&&reChecked&&h2.storage.has(KEY),`after turning remembering off: stored pref="${pref}", note="${note}"; after reload rememberGarden.checked=${reChecked}; new game auto-saved=${h2.storage.has(KEY)}`);
 // same via Clear saved progress
 let h3=harness();optIn(h3);h3.nodes.get('startAdventure').click();h3.flush();h3.run('gardenResume.save()');const r3=h3.c.localStorage.setItem;h3.c.localStorage.setItem=(k,v)=>{if(k.endsWith('-enabled'))throw Error('QuotaExceededError');return r3(k,v)};h3.c.confirm=()=>true;h3.nodes.get('clearSavedGarden').click();
 const n3=h3.nodes.get('gardenResumeNote').textContent;let h4=harness(new Map(h3.storage));
 log('QA-C-03b',h4.nodes.get('rememberGarden').checked,`Clear saved progress with PREF write failing: note="${n3}"; after reload rememberGarden.checked=${h4.nodes.get('rememberGarden').checked}`);
}

// QA-C-04: restored practice question loses practice labelling ("Next question", "Question n of m").
{let h=harness();optIn(h);h.c.confirm=()=>true;h.nodes.get('practiceChoice').value='3';h.nodes.get('practiceLength').value='5';h.nodes.get('startPractice').click();
 const label=h.nodes.get('finishQuestion').textContent,prog=h.c.document.getElementById('practiceProgressQuestion')?.textContent;h.run('gardenResume.save()');
 let h2=harness(new Map(h.storage));h2.run('gardenResume.restore()');h2.flush();
 const label2=h2.nodes.get('finishQuestion').textContent,prog2=h2.c.document.getElementById('practiceProgressQuestion')?.textContent;
 log('QA-C-04',label!==label2||prog!==prog2,`before reload finishQuestion="${label}", progress="${prog}"; after restore finishQuestion="${label2}", progress="${prog2}"`);
 // same for spelling practice
 let s=harness();optIn(s);s.c.confirm=()=>true;s.nodes.get('practiceChoice').value='0';s.nodes.get('startPractice').click();const c1=s.nodes.get('claim').textContent;s.run('gardenResume.save()');let s2=harness(new Map(s.storage));s2.run('gardenResume.restore()');s2.flush();
 log('QA-C-04b',c1!==s2.nodes.get('claim').textContent||!s2.c.document.getElementById('practiceProgressSpelling'),`spelling practice claim before="${c1}" after="${s2.nodes.get('claim').textContent}", progress element after restore=${!!s2.c.document.getElementById('practiceProgressSpelling')}`);
}

// QA-C-05: a checkpoint that passes validate() but fails inside restore() leaves state half-applied and the failure note is overwritten.
{let h=harness();optIn(h);h.nodes.get('practiceChoice').value='3';h.nodes.get('practiceLength').value='5';h.nodes.get('startPractice').click();h.run('gardenResume.save()');
 const s=JSON.parse(h.storage.get(KEY));s.skill=4;s.practice.skills=[3,4];s.practice.queue=[];h.storage.set(KEY,JSON.stringify(s)); // hand-edited but schema-valid
 let h2=harness(new Map(h.storage));h2.flush();const before=h2.run('JSON.stringify({playMode,practice:!!practiceSession,practiceSkill})');let valid=true;
 try{h2.run('gardenResume.validate(JSON.parse(localStorage.getItem("'+KEY+'")))');}catch(e){valid=false}
 const r=h2.run('gardenResume.restore()');const after=h2.run('JSON.stringify({playMode,practice:!!practiceSession,practiceSkill})');
 const note=h2.nodes.get('gardenResumeNote').textContent,resumeShown=!h2.nodes.get('resumeSavedGarden').hidden;
 log('QA-C-05',valid&&r===false&&before!==after&&/Resume it/.test(note),`validate accepted=${valid}; restore returned ${r}; state before=${before} after failed restore=${after}; note shown="${note}"; Resume button still shown=${resumeShown}`);
}

// QA-C-06: question ID collisions in the active default banks (grammarQuestionId / vocabularyId).
{let h=harness();const res=h.run(`(()=>{const out={};const b=[filterSentences(posBank),filterSentences(blankBank),filterSentences(tenseBank),compoundQuestionRows()];b.forEach((rows,i)=>{const m=new Map();for(const q of rows){const id=grammarQuestionId(q);if(m.has(id)&&JSON.stringify(m.get(id))!==JSON.stringify(q))(out['bank'+i]??=[]).push(id);m.set(id,q)}});const v=new Map();for(const w of filteredVocabulary(words)){const id=vocabularyId(w);if(v.has(id))(out.vocab??=[]).push(id);v.set(id,w)}return JSON.stringify(out)})()`);
 log('QA-C-06',res!=='{}','colliding IDs with different content in default banks: '+res);
}

// QA-C-07: unsaved teacher toggle of the live "Give some letters" checkbox silently invalidates the checkpoint.
{let h=harness();optIn(h);h.nodes.get('startAdventure').click();h.flush();h.run('room=3;loadRoom();gardenResume.save()');
 let h2=harness(new Map(h.storage));h2.nodes.get('teacher').click();h2.nodes.get('support').checked=!h2.nodes.get('support').checked;h2.nodes.get('closeTeacher').click();
 const r=h2.run('gardenResume.restore()');log('QA-C-07',r===false,`restore after toggling support without saving returned ${r}; note="${h2.nodes.get('gardenResumeNote').textContent}"`);
}
console.log(out.join('\n'));
