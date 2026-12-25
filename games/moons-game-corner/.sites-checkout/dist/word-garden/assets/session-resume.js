'use strict';
/* An optional, nonidentifying checkpoint. No markup or executable content is read
   from storage: saved IDs must resolve against the unchanged active lesson. */
const gardenResume=(()=>{
 const KEY='little-word-garden-session-v1',PREF=KEY+'-enabled';
 let enabled=false,started=false,restoring=false,pauseKind=null,memory=null,pending=false,storageWorks=true,saveTimer=null,cachedSignature='',signatureRefs=[],pendingDeletion=false,prefWarning=false,failedCheckpoint=null,lastNote=null;
 // The checkpoint is signed with the saved/active letter-help setting, never an unsaved teacher draft (QA-C-07).
 let activeSupport=!!$('support').checked;
 const note=$('gardenResumeNote'),remember=$('rememberGarden');
 try{enabled=localStorage.getItem(PREF)==='true';const raw=localStorage.getItem(KEY);if(raw&&raw.length<500000)memory=JSON.parse(raw);}catch{storageWorks=false;}
 remember.checked=enabled;
 function banks(){return [filterSentences(posBank),filterSentences(blankBank),filterSentences(tenseBank),compoundQuestionRows()];}
 function signature(force=false){const refs=[words,posBank,blankBank,tenseBank,compoundActive,skillOptions,activeSupport];if(!force&&cachedSignature&&refs.every((v,i)=>v===signatureRefs[i]))return cachedSignature;signatureRefs=refs;return cachedSignature=JSON.stringify({vocabulary:filteredVocabulary(words),banks:banks().map(b=>b.map(q=>[...q,q.questionId||null,q.compound||false,q.partPictures||null,q.hint||null,q.compound?null:q.choices||null])),skills:skillOptions,compound:compoundActive,support:activeSupport});}
 function practiceItem(){return playMode==='practice'&&practiceSession&&practiceSession.done<practiceSession.limit?(practiceSkill===0?'spelling':'question'):null;}
 // In Skill Practice the current item is always the paused screen, even after the menu is closed (QA-C-01).
 function kind(){if($('practiceSummary').open||practiceSession?.done>=practiceSession?.limit)return 'summary';const item=practiceItem();if(item)return item;if($('questionDialog').open)return 'question';if($('puzzleDialog').open)return 'spelling';return $('modeDialog').open?pauseKind:null;}
 // Save the English source of a translated message, so a checkpoint reopens correctly in either language.
 function shownText(id){return String((typeof gardenLanguage!=='undefined'&&gardenLanguage.source($(id)))||$(id).textContent||'')}
 function capture(){
  if(!started||!adventure.length||$('winDialog').open)return null;
  const p=practiceSession&&playMode==='practice'?{...practiceSession,words:practiceSession.words.slice(-20).map(vocabularyId)}:null;
  return {version:1,signature:signature(),mode:playMode,skill:practiceSkill,adventure:adventure.map(vocabularyId),room,found,solved,collected,letters:letters.slice(),locked:locked.slice(),active:letters.length?active:0,tries,finished,extraHelp,seals:seals.slice(),roomQuestions:roomQuestions.map(list=>Array.from({length:5},(_,i)=>list[i]?grammarQuestionId(list[i]):null)),practice:p,dialog:kind(),question:{type:qType,done:qDone,attempts:qAttempts,usedHint:qUsedHint,choices:[...$('choices').children].map(b=>({text:b.textContent,disabled:!!b.disabled,wrong:b.classList.contains('wrong'),right:b.classList.contains('right')})),write:qType===5?writingSnapshot():null},ui:{status:shownText('status'),syllables:shownText('syllables'),guide:shownText('guide'),feedback:shownText('qfeedback')}};
 }
 const bool=v=>typeof v==='boolean',integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 // Older practice checkpoints could store dialog:null while an item was paused; they reopen that item.
 function normalize(s){if(s&&typeof s==='object'&&s.mode==='practice'&&s.dialog===null&&s.practice&&Number.isInteger(s.practice.done)&&s.practice.done<s.practice.limit)return {...s,dialog:s.skill===0?'spelling':'question'};return s;}
 function validate(s){
  s=normalize(s);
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
  const q=s.question;if(!q||!integer(q.type,0,5)||!bool(q.done)||!bool(q.usedHint)||!integer(q.attempts,0,999)||!Array.isArray(q.choices)||q.choices.length>8||q.choices.some(c=>typeof c.text!=='string'||c.text.length>1000||!bool(c.disabled)||!bool(c.wrong)||!bool(c.right)))throw Error('Saved answer progress is incomplete.');
  // Compound words saved while they still had three choices go on as a word to write.
  if(s.dialog==='question'&&q.type===5&&!q.write){const word=mapped[3][s.room]?.[2]||'';q.choices=[{text:word,disabled:q.done,wrong:false,right:q.done}];q.write={letters:Array(word.length).fill(''),locked:Array(word.length).fill(false)};if(!q.done)s.ui.feedback='Write the word that the two pictures make.';}
  if(s.dialog==='question'&&(!s.found||q.type<1||s.seals[q.type]))throw Error('Saved question state is inconsistent.');
  if(s.dialog==='question'){const row=q.type===1?null:mapped[({2:0,3:1,4:2,5:3})[q.type]][s.room];if(q.type!==1&&!row)throw Error('Saved question is missing.');const options=q.type===1?['1','2','3','4']:q.type===2||q.type===5?row.choices||['Noun','Verb','Adjective']:row[1];const answer=q.type===1?String(selected[s.room][2].split(' ').length):row[2];const isCompound=!!row?.compound;if(isCompound&&!validWriting(q.write,answer))throw Error('Saved letters do not match this word.');const allowed=options,count=options.length;if(q.choices.length!==count||new Set(q.choices.map(c=>c.text)).size!==count||q.choices.some(c=>!allowed.includes(c.text))||!q.choices.some(c=>c.text===answer))throw Error('Saved choices do not match this lesson.');const wrong=q.choices.filter(c=>c.wrong).length;if(q.done){if((isCompound?q.attempts<1:q.attempts!==wrong+1)||q.choices.some(c=>!c.disabled)||q.choices.filter(c=>c.right&&c.text===answer).length!==1||q.choices.some(c=>c.right&&c.text!==answer))throw Error('Saved success evidence is incomplete.');}else if(!isCompound&&q.attempts!==wrong||q.choices.some(c=>c.right||c.disabled!==c.wrong||c.wrong&&c.text===answer))throw Error('Saved attempt evidence is incomplete.');}
  if(s.dialog==='spelling'&&(!s.found||s.seals[0]))throw Error('Saved spelling state is inconsistent.');
  if(s.mode==='practice'){
   const p=s.practice;if(!p||!Array.isArray(p.skills)||!p.skills.length||p.skills.length>6||new Set(p.skills).size!==p.skills.length||p.skills.some(i=>!integer(i,0,5)||!skillOptions.skills[i])||!p.skills.includes(s.skill)||![5,10].includes(p.limit)||!integer(p.done,0,p.limit)||!Array.isArray(p.results)||p.results.length!==p.done||!Array.isArray(p.queue)||p.queue.length>6||p.queue.some(i=>!p.skills.includes(i))||!Array.isArray(p.words)||p.words.length>20||p.words.some(id=>!vocab.has(id)))throw Error('Saved practice progress is incomplete.');
   for(const r of p.results)if(!p.skills.includes(r.skill)||!bool(r.independent)||!bool(r.hint)||!integer(r.attempts,1,8)||(r.independent&&(r.attempts!==1||r.hint)))throw Error('Saved learning evidence is inconsistent.');
   if(p.done===p.limit&&s.dialog!=='summary')throw Error('Saved summary is incomplete.');
   if(p.done<p.limit&&(s.dialog!==(s.skill===0?'spelling':'question')||(s.dialog==='question'&&s.question.type!==s.skill)))throw Error('Saved practice question does not match its skill.');
  }else if(s.practice!==null||s.dialog==='summary')throw Error('Saved adventure state is inconsistent.');
  return {selected,mapped,vocab,s};
 }
 function read(){if(memory&&memory===failedCheckpoint)return null;try{return memory&&validate(memory)?memory:null;}catch{return null;}}
 function refresh(){remember.checked=enabled;const valid=read();$('resumeSavedGarden').hidden=!valid;$('clearSavedGarden').hidden=!memory&&!pendingDeletion;const next=pendingDeletion?'Saved progress deletion could not be confirmed. Try Clear saved progress again, or remove this site’s data in your browser settings.':memory&&!valid?'The saved game does not match this lesson. Start fresh or clear it.':!storageWorks?'Saving is unavailable in this browser. You can still play; any checkpoint lasts only in this tab.':valid?'A game is saved on this device. Resume it or start fresh. No name is stored.':'Optionally keep your room, answers, and practice progress on this device. No name is stored.';
  const text=memory&&memory===failedCheckpoint?'This saved game could not be restored safely. Start fresh or clear it; your teacher’s settings are unchanged.':prefWarning&&!enabled&&!pendingDeletion?'Remembering is off in this tab, but this browser could not save that choice, so it may turn on again next visit. You can remove this site’s data in your browser settings.':next;
  // Rewrite the status only when it changes, so a screen reader is not re-told the same note (A11Y-C-17).
  if(note.textContent!==text)note.textContent=text;}
 function save(){pending=false;clearTimeout(saveTimer);saveTimer=null;if(!enabled||restoring||!started)return false;if($('winDialog').open){clear(false);started=false;return true;}const s=capture();if(!s)return false;try{validate(s);}catch{return false;}memory=s;failedCheckpoint=null;try{localStorage.setItem(KEY,JSON.stringify(s));storageWorks=true;pendingDeletion=false;}catch{storageWorks=false;}refresh();return storageWorks;}
 function later(){if(!enabled||restoring)return;pending=true;clearTimeout(saveTimer);saveTimer=setTimeout(save,300);}
 // In-page confirmation (A11Y-C-15): window.confirm can be blocked in sandboxed frames or suppressed by the browser,
 // which would leave a child unable to start. Cancel is focused first; Escape cancels; focus returns to the opener.
 const confirmBox=$('gardenConfirm');let confirmDone=null;
 function ask(message,yesLabel,onYes,onNo){
  const opener=document.activeElement;
  const finish=ok=>{if(!confirmDone)return;confirmDone=null;if(confirmBox.open)confirmBox.close();const target=(ok?onYes:onNo)?.();if(target!==false)(target||opener)?.focus?.();};
  if(!confirmBox||typeof confirmBox.showModal!=='function'){let ok=true;try{if(typeof confirm==='function')ok=confirm(message)!==false;}catch{ok=true;}confirmDone=finish;finish(ok);return;}
  $('gardenConfirmText').textContent=message;$('gardenConfirmYes').textContent=yesLabel;confirmDone=finish;
  $('gardenConfirmYes').onclick=()=>finish(true);$('gardenConfirmNo').onclick=()=>finish(false);
  confirmBox.showModal();if(confirmBox.open)$('gardenConfirmNo').focus();
 }
 if(confirmBox)confirmBox.addEventListener('cancel',e=>{e.preventDefault?.();confirmDone?.(false);});
 // Opting out removes the preference instead of writing 'false': the default is off, and removal cannot hit a storage quota (QA-C-03).
 function forgetPreference(){try{if(typeof localStorage.removeItem==='function')localStorage.removeItem(PREF);else localStorage.setItem(PREF,'false');prefWarning=false;}catch{let stored=null;try{stored=localStorage.getItem(PREF);}catch{}prefWarning=stored==='true';}}
 function wipe(optOut){
  const previous=memory,previousPause=pauseKind;
  if(optOut){started=false;enabled=false;remember.checked=false;forgetPreference();}
  try{if(typeof localStorage.removeItem==='function')localStorage.removeItem(KEY);else localStorage.setItem(KEY,'');memory=null;failedCheckpoint=null;pauseKind=null;pendingDeletion=false;storageWorks=true;}
  catch{memory=previous;pauseKind=previousPause;pendingDeletion=true;storageWorks=false;}
  refresh();return !pendingDeletion;
 }
 function clear(askFirst=true){
  if(!askFirst)return wipe(false);
  ask('Clear saved game progress and turn off remembering on this device? Your teacher’s words and settings will stay.','Clear saved progress',()=>wipe(true)?remember:$('clearSavedGarden'));
  return undefined;
 }

 function restore(){
  signature(true);if(!read()){refresh();return false;}const resolved=validate(memory),s=resolved.s;silence();restoring=true;window.gardenResumeRestoring=true;
  // Snapshot so a checkpoint that fails a late check is not half-applied (QA-C-05).
  const before={adventure,room,playMode,practiceSkill,practiceSession,found,solved,collected,letters,locked,active,tries,finished,extraHelp,seals,roomQuestions,qType,qDone,qAttempts,qUsedHint,guide:String($('guide').textContent||''),status:String($('status').textContent||'')};
  try{
   for(const id of ['modeDialog','questionDialog','puzzleDialog','practiceSummary','narratorDialog','discoveryDialog'])if($(id).open)$(id).close();
   adventure=resolved.selected;room=s.room;playMode=s.mode;practiceSkill=s.skill;practiceSession=null;loadRoom();
   found=s.found;solved=s.solved;collected=s.collected;letters=s.letters.slice();locked=s.locked.slice();active=s.active;tries=s.tries;finished=s.finished;extraHelp=s.extraHelp;seals=s.seals.slice();roomQuestions=resolved.mapped;
   practiceSession=s.practice?{...s.practice,skills:s.practice.skills.slice(),queue:s.practice.queue.slice(),results:s.practice.results.map(r=>({...r})),words:s.practice.words.map(id=>resolved.vocab.get(id))}:null;
   $('searchArt').textContent=found?'📜':rooms[room][1];collected=false;updateSeals();$('guide').textContent=s.ui.guide;render();$('status').textContent=s.ui.status;$('syllables').textContent=s.ui.syllables;refreshModeStatus();
   if(typeof resetQuestionMemory==='function')resetQuestionMemory();
   if(s.dialog==='summary'){showPracticeQuestion();}
   else if(s.dialog==='question'){
    openQuestion(s.question.type);
    const children=[...$('choices').children],byText=new Map(children.map(b=>[b.textContent,b]));
    if(s.question.choices.length!==children.length||s.question.choices.some(c=>!byText.has(c.text))||new Set(s.question.choices.map(c=>c.text)).size!==children.length)throw Error('Saved answer choices no longer match.');
    qAttempts=s.question.attempts;qUsedHint=s.question.usedHint;qDone=s.question.done;
    const ordered=s.question.choices.map(c=>{const b=byText.get(c.text);b.disabled=c.disabled;b.classList.toggle('wrong',c.wrong);b.classList.toggle('right',c.right);return b;});$('choices').replaceChildren(...ordered);if(qType===5)restoreWriting(s.question.write);
    $('qfeedback').textContent=s.ui.feedback;$('qhint').hidden=!qUsedHint;$('qhint').textContent=qHint;$('finishQuestion').hidden=!qDone;$('hintQuestion').hidden=qDone;
    if(typeof applyPracticeLabels==='function')applyPracticeLabels();
    if(qDone)$('finishQuestion').focus();else(ordered.find(b=>!b.disabled)||$('qtitle')).focus();
   }else if(s.dialog==='spelling'){$('picture').textContent=current()[1];$('clue').textContent=current()[3];$('puzzleDialog').showModal();render();if(typeof applyPracticeLabels==='function')applyPracticeLabels();if(!finished)$('slots').children[active]?.focus();}
   started=true;pauseKind=null;return true;
  }catch{
   for(const id of ['questionDialog','puzzleDialog','practiceSummary'])if($(id).open)$(id).close();
   ({adventure,room,playMode,practiceSkill,practiceSession,qType,qDone,qAttempts,qUsedHint}=before);
   try{loadRoom();}catch{}
   ({found,solved,collected,letters,locked,active,tries,finished,extraHelp,seals,roomQuestions}=before);
   try{updateSeals();render();refreshModeStatus();}catch{}
   $('guide').textContent=before.guide;$('status').textContent=before.status;
   failedCheckpoint=memory;pauseKind=null;menu();refresh();return false;}
  finally{restoring=false;queueMicrotask(()=>{window.gardenResumeRestoring=false;});}
 }
 // A teacher Save keeps a checkpoint that still matches the lesson; only relevant changes make it stale (QA-C-02).
 const restart=newAdventure;newAdventure=function(){const teacherSave=$('teacherDialog').open,result=restart();if(result!==false&&teacherSave){activeSupport=!!$('support').checked;signature(true);}if(result!==false&&!restoring){if(teacherSave&&enabled&&read()){started=false;refresh();}else{started=true;save();}}return result;};
 // Closing Teacher settings without saving puts the letter-help checkbox back to the active value (QA-C-07).
 $('teacherDialog').addEventListener('close',()=>{if($('support').checked!==activeSupport)$('support').checked=activeSupport;});
 const begin=beginMode;
 function startMode(mode){pauseKind=null;begin(mode);if(!$('modeDialog').open){started=true;save();}}
 // Only a resumable saved game is worth a question; a stale or failed one is simply replaced (A11Y-C-16).
 beginMode=function(mode){if(enabled&&read()){ask('Start fresh and replace the saved game? You can choose Resume saved game instead.','Start fresh',()=>{startMode(mode);return false;});return;}startMode(mode);};
 const menu=openModeMenu;openModeMenu=function(){pauseKind=$('questionDialog').open?'question':$('puzzleDialog').open?'spelling':null;save();menu();refresh();};
 $('startAdventure').onclick=()=>beginMode('adventure');$('startPractice').onclick=()=>beginMode('practice');$('chooseMode').onclick=openModeMenu;
 for(const id of ['practiceMenu','modeTeacher']){const previous=$(id).onclick;$(id).onclick=()=>{save();started=false;previous();};}
 $('resumeSavedGarden').onclick=restore;$('clearSavedGarden').onclick=()=>clear();
 function setRemember(next){enabled=next;if(enabled){prefWarning=false;try{localStorage.setItem(PREF,'true');}catch{storageWorks=false;}save();}else{forgetPreference();wipe(false);}refresh();}
 remember.onchange=()=>{const next=!!remember.checked;if(!next&&memory){ask('Stop remembering and clear saved game progress? Teacher settings will stay.','Stop remembering',()=>{setRemember(false);},()=>{remember.checked=enabled;});return;}setRemember(next);};
 for(const event of ['click','input','change','keydown'])document.addEventListener(event,later,true);
 window.addEventListener('pagehide',save);window.addEventListener('beforeunload',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
 // Teacher "Next student": delete the checkpoint and the Remember choice (the default is off). Reports honestly:
 // checkpointDeleted is false when removal could not be confirmed; rememberOffSaved is false when the opt-out may return next visit.
 function nextStudent(){const deleted=wipe(true);started=false;pauseKind=null;return {checkpointDeleted:deleted,rememberOffSaved:!prefWarning};}
 // The homepage "Next student" bumps this counter. An open garden forgets its game too, and starts fresh unless a teacher is editing.
 window.addEventListener('storage',e=>{if(e.key!=='studio-next-student-v1')return;nextStudent();if(!$('teacherDialog').open)location.reload();});
 refresh();return {capture,validate,save,restore,clear,refresh,signature,KEY,PREF,ask,nextStudent};
})();
