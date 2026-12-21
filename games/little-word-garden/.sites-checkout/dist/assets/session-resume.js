'use strict';
/* An optional, nonidentifying checkpoint. No markup or executable content is read
   from storage: saved IDs must resolve against the unchanged active lesson. */
const gardenResume=(()=>{
 const KEY='little-word-garden-session-v1',PREF=KEY+'-enabled';
 let enabled=false,started=false,restoring=false,pauseKind=null,memory=null,pending=false,storageWorks=true,saveTimer=null,cachedSignature='',signatureRefs=[],pendingDeletion=false;
 const note=$('gardenResumeNote'),remember=$('rememberGarden');
 try{enabled=localStorage.getItem(PREF)==='true';const raw=localStorage.getItem(KEY);if(raw&&raw.length<500000)memory=JSON.parse(raw);}catch{storageWorks=false;}
 remember.checked=enabled;
 function banks(){return [filterSentences(posBank),filterSentences(blankBank),filterSentences(tenseBank),compoundQuestionRows()];}
 function signature(force=false){const refs=[words,posBank,blankBank,tenseBank,compoundActive,skillOptions,!!$('support').checked];if(!force&&cachedSignature&&refs.every((v,i)=>v===signatureRefs[i]))return cachedSignature;signatureRefs=refs;return cachedSignature=JSON.stringify({vocabulary:filteredVocabulary(words),banks:banks().map(b=>b.map(q=>[...q,q.questionId||null,q.compound||false,q.partPictures||null,q.hint||null,q.compound?null:q.choices||null])),skills:skillOptions,compound:compoundActive,support:!!$('support').checked});}
 function kind(){if($('practiceSummary').open||practiceSession?.done>=practiceSession?.limit)return 'summary';if($('questionDialog').open)return 'question';if($('puzzleDialog').open)return 'spelling';return $('modeDialog').open?pauseKind:null;}
 function capture(){
  if(!started||!adventure.length||$('winDialog').open)return null;
  const p=practiceSession&&playMode==='practice'?{...practiceSession,words:practiceSession.words.slice(-20).map(vocabularyId)}:null;
  return {version:1,signature:signature(),mode:playMode,skill:practiceSkill,adventure:adventure.map(vocabularyId),room,found,solved,collected,letters:letters.slice(),locked:locked.slice(),active:letters.length?active:0,tries,finished,extraHelp,seals:seals.slice(),roomQuestions:roomQuestions.map(list=>Array.from({length:5},(_,i)=>list[i]?grammarQuestionId(list[i]):null)),practice:p,dialog:kind(),question:{type:qType,done:qDone,attempts:qAttempts,usedHint:qUsedHint,choices:[...$('choices').children].map(b=>({text:b.textContent,disabled:!!b.disabled,wrong:b.classList.contains('wrong'),right:b.classList.contains('right')}))},ui:{status:String($('status').textContent||''),syllables:String($('syllables').textContent||''),guide:String($('guide').textContent||''),feedback:String($('qfeedback').textContent||'')}};
 }
 const bool=v=>typeof v==='boolean',integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 function validate(s){
  if(!s||s.version!==1||s.signature!==signature()||!['adventure','practice'].includes(s.mode)||!integer(s.room,0,4)||!integer(s.skill,0,5)||!Array.isArray(s.adventure)||s.adventure.length!==5)throw Error('The saved lesson no longer matches your teacher’s current words or options. Start a fresh game.');
  const vocab=new Map(filteredVocabulary(words).map(w=>[vocabularyId(w),w]));
  const selected=s.adventure.map(id=>vocab.get(id));if(selected.some(w=>!w))throw Error('A saved word is no longer available.');
  for(const k of ['found','solved','collected','finished','extraHelp'])if(!bool(s[k]))throw Error('Saved game flags are incomplete.');
  if(!Array.isArray(s.seals)||s.seals.length!==6||s.seals.some(v=>!bool(v))||!Array.isArray(s.letters)||!Array.isArray(s.locked)||s.letters.length!==s.locked.length||![0,selected[s.room][0].length].includes(s.letters.length)||s.letters.some(v=>typeof v!=='string'||!/^$|^[a-z]$/.test(v))||s.locked.some(v=>!bool(v))||!integer(s.active,-1,Math.max(0,s.letters.length-1))||!integer(s.tries,0,6))throw Error('Saved spelling progress is incomplete.');
  if(s.locked.some((v,i)=>v&&s.letters[i]!==selected[s.room][0][i])||(s.solved&&(!s.finished||s.letters.join('')!==selected[s.room][0])))throw Error('Saved spelling progress cannot be checked.');
  if(s.collected&&!activeSkillIndices().every(i=>s.seals[i]))throw Error('Saved seals are incomplete.');
  const source=banks();if(!Array.isArray(s.roomQuestions)||s.roomQuestions.length!==4)throw Error('Saved question IDs are incomplete.');
  const mapped=s.roomQuestions.map((ids,b)=>{if(!Array.isArray(ids)||ids.length!==5)throw Error('Saved question IDs are incomplete.');return ids.map(id=>{if(id===null)return undefined;const q=source[b].find(q=>grammarQuestionId(q)===id);if(!q)throw Error('A saved question has changed.');return q;});});
  if(![null,'spelling','question','summary'].includes(s.dialog))throw Error('Saved screen is invalid.');
  if(!s.ui||Object.values(s.ui).some(v=>typeof v!=='string'||v.length>4000))throw Error('Saved feedback is invalid.');
  const q=s.question;if(!q||!integer(q.type,0,5)||!bool(q.done)||!bool(q.usedHint)||!integer(q.attempts,0,8)||!Array.isArray(q.choices)||q.choices.length>8||q.choices.some(c=>typeof c.text!=='string'||c.text.length>1000||!bool(c.disabled)||!bool(c.wrong)||!bool(c.right)))throw Error('Saved answer progress is incomplete.');
  if(s.dialog==='question'&&(!s.found||q.type<1||s.seals[q.type]))throw Error('Saved question state is inconsistent.');
  if(s.dialog==='question'){const row=q.type===1?null:mapped[({2:0,3:1,4:2,5:3})[q.type]][s.room];if(q.type!==1&&!row)throw Error('Saved question is missing.');const options=q.type===1?['1','2','3','4']:q.type===2||q.type===5?row.choices||['Noun','Verb','Adjective']:row[1];const answer=q.type===1?String(selected[s.room][2].split(' ').length):row[2];const isCompound=!!row?.compound;const allowed=isCompound?compoundActive.rows.map(r=>r[0]):options;const count=isCompound?3:options.length;if(q.choices.length!==count||new Set(q.choices.map(c=>c.text)).size!==count||q.choices.some(c=>!allowed.includes(c.text))||!q.choices.some(c=>c.text===answer))throw Error('Saved choices do not match this lesson.');const wrong=q.choices.filter(c=>c.wrong).length;if(q.done){if(q.attempts!==wrong+1||q.choices.some(c=>!c.disabled)||q.choices.filter(c=>c.right&&c.text===answer).length!==1||q.choices.some(c=>c.right&&c.text!==answer))throw Error('Saved success evidence is incomplete.');}else if(q.attempts!==wrong||q.choices.some(c=>c.right||c.disabled!==c.wrong||c.wrong&&c.text===answer))throw Error('Saved attempt evidence is incomplete.');}
  if(s.dialog==='spelling'&&(!s.found||s.seals[0]))throw Error('Saved spelling state is inconsistent.');
  if(s.dialog==='question'&&s.question.type!==1){const row=mapped[({2:0,3:1,4:2,5:3})[s.question.type]][s.room];if(row?.compound)row.choices=s.question.choices.map(c=>c.text);}
  if(s.mode==='practice'){
   const p=s.practice;if(!p||!Array.isArray(p.skills)||!p.skills.length||p.skills.length>6||new Set(p.skills).size!==p.skills.length||p.skills.some(i=>!integer(i,0,5)||!skillOptions.skills[i])||!p.skills.includes(s.skill)||![5,10].includes(p.limit)||!integer(p.done,0,p.limit)||!Array.isArray(p.results)||p.results.length!==p.done||!Array.isArray(p.queue)||p.queue.length>6||p.queue.some(i=>!p.skills.includes(i))||!Array.isArray(p.words)||p.words.length>20||p.words.some(id=>!vocab.has(id)))throw Error('Saved practice progress is incomplete.');
   for(const r of p.results)if(!p.skills.includes(r.skill)||!bool(r.independent)||!bool(r.hint)||!integer(r.attempts,1,8)||(r.independent&&(r.attempts!==1||r.hint)))throw Error('Saved learning evidence is inconsistent.');
   if(p.done===p.limit&&s.dialog!=='summary')throw Error('Saved summary is incomplete.');
  }else if(s.practice!==null||s.dialog==='summary')throw Error('Saved adventure state is inconsistent.');
  return {selected,mapped,vocab};
 }
 function read(){try{return memory&&validate(memory)?memory:null;}catch{return null;}}
 function refresh(){remember.checked=enabled;const valid=read();$('resumeSavedGarden').hidden=!valid;$('clearSavedGarden').hidden=!memory&&!pendingDeletion;note.textContent=pendingDeletion?'Saved progress deletion could not be confirmed. Try Clear saved progress again, or remove this site’s data in your browser settings.':memory&&!valid?'The saved game does not match this lesson. Start fresh or clear it.':!storageWorks?'Saving is unavailable in this browser. You can still play; any checkpoint lasts only in this tab.':valid?'A game is saved on this device. Resume it or start fresh. No name is stored.':'Optionally keep your room, answers, and practice progress on this device. No name is stored.';}
 function save(){pending=false;clearTimeout(saveTimer);saveTimer=null;if(!enabled||restoring||!started)return false;if($('winDialog').open){clear(false);started=false;return true;}const s=capture();if(!s)return false;try{validate(s);}catch{return false;}memory=s;try{localStorage.setItem(KEY,JSON.stringify(s));storageWorks=true;pendingDeletion=false;}catch{storageWorks=false;}refresh();return storageWorks;}
 function later(){if(!enabled||restoring)return;pending=true;clearTimeout(saveTimer);saveTimer=setTimeout(save,300);}
 function clear(ask=true){
  if(ask&&!confirm('Clear saved game progress and turn off remembering on this device? Your teacher’s words and settings will stay.'))return false;
  const previous=memory,previousPause=pauseKind;
  if(ask){started=false;enabled=false;remember.checked=false;try{localStorage.setItem(PREF,'false');}catch{storageWorks=false;}}
  try{if(typeof localStorage.removeItem==='function')localStorage.removeItem(KEY);else localStorage.setItem(KEY,'');memory=null;pauseKind=null;pendingDeletion=false;storageWorks=true;}
  catch{memory=previous;pauseKind=previousPause;pendingDeletion=true;storageWorks=false;}
  refresh();return !pendingDeletion;
 }

 function restore(){
  signature(true);const s=read();if(!s){refresh();return false;}const resolved=validate(s);silence();restoring=true;window.gardenResumeRestoring=true;
  try{
   for(const id of ['modeDialog','questionDialog','puzzleDialog','practiceSummary','narratorDialog','discoveryDialog'])if($(id).open)$(id).close();
   adventure=resolved.selected;room=s.room;playMode=s.mode;practiceSkill=s.skill;practiceSession=null;loadRoom();
   found=s.found;solved=s.solved;collected=s.collected;letters=s.letters.slice();locked=s.locked.slice();active=s.active;tries=s.tries;finished=s.finished;extraHelp=s.extraHelp;seals=s.seals.slice();roomQuestions=resolved.mapped;
   practiceSession=s.practice?{...s.practice,skills:s.practice.skills.slice(),queue:s.practice.queue.slice(),results:s.practice.results.map(r=>({...r})),words:s.practice.words.map(id=>resolved.vocab.get(id))}:null;
   $('searchArt').textContent=found?'📜':rooms[room][1];collected=false;updateSeals();$('guide').textContent=s.ui.guide;render();$('status').textContent=s.ui.status;$('syllables').textContent=s.ui.syllables;refreshModeStatus();
   if(s.dialog==='summary'){showPracticeQuestion();}
   else if(s.dialog==='question'){
    openQuestion(s.question.type);
    const children=[...$('choices').children],byText=new Map(children.map(b=>[b.textContent,b]));
    if(s.question.choices.length!==children.length||s.question.choices.some(c=>!byText.has(c.text))||new Set(s.question.choices.map(c=>c.text)).size!==children.length)throw Error('Saved answer choices no longer match.');
    qAttempts=s.question.attempts;qUsedHint=s.question.usedHint;qDone=s.question.done;
    const ordered=s.question.choices.map(c=>{const b=byText.get(c.text);b.disabled=c.disabled;b.classList.toggle('wrong',c.wrong);b.classList.toggle('right',c.right);return b;});$('choices').replaceChildren(...ordered);
    $('qfeedback').textContent=s.ui.feedback;$('qhint').hidden=!qUsedHint;$('qhint').textContent=qHint;$('finishQuestion').hidden=!qDone;$('hintQuestion').hidden=qDone;
    if(qDone)$('finishQuestion').focus();else(ordered.find(b=>!b.disabled)||$('qtitle')).focus();
   }else if(s.dialog==='spelling'){$('picture').textContent=current()[1];$('clue').textContent=current()[3];$('puzzleDialog').showModal();render();if(!finished)$('slots').children[active]?.focus();}
   started=true;pauseKind=null;return true;
  }catch{note.textContent='This saved game could not be restored safely. Start fresh; your teacher’s settings are unchanged.';openModeMenu();return false;}
  finally{restoring=false;queueMicrotask(()=>{window.gardenResumeRestoring=false;});}
 }
 const restart=newAdventure;newAdventure=function(){const result=restart();if(result!==false&&!restoring){started=true;save();}return result;};
 const begin=beginMode;beginMode=function(mode){if(memory&&enabled&&!confirm('Start fresh and replace the saved game? You can choose Resume saved game instead.'))return;pauseKind=null;begin(mode);if(!$('modeDialog').open){started=true;save();}};
 const menu=openModeMenu;openModeMenu=function(){pauseKind=$('questionDialog').open?'question':$('puzzleDialog').open?'spelling':null;save();menu();refresh();};
 $('startAdventure').onclick=()=>beginMode('adventure');$('startPractice').onclick=()=>beginMode('practice');$('chooseMode').onclick=openModeMenu;
 for(const id of ['practiceMenu','modeTeacher']){const previous=$(id).onclick;$(id).onclick=()=>{save();started=false;previous();};}
 $('resumeSavedGarden').onclick=restore;$('clearSavedGarden').onclick=()=>clear();
 remember.onchange=()=>{const next=!!remember.checked;if(!next&&memory&&!confirm('Stop remembering and clear saved game progress? Teacher settings will stay.')){remember.checked=enabled;return;}enabled=next;try{localStorage.setItem(PREF,String(enabled));}catch{storageWorks=false;}if(!enabled)clear(false);else save();refresh();};
 for(const event of ['click','input','change','keydown'])document.addEventListener(event,later,true);
 window.addEventListener('pagehide',save);window.addEventListener('beforeunload',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
 refresh();return {capture,validate,save,restore,clear,refresh,signature,KEY};
})();
