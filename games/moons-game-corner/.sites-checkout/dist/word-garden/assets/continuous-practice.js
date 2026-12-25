'use strict';
let practiceSession=null;
const adventureBeginMode=beginMode, adventureRefreshMode=refreshModeStatus, adventureMenu=openModeMenu;
function practiceStyleFields(){const mixed=$('practiceStyle').value==='mixed';$('singlePracticeFields').hidden=mixed;$('mixedPracticeFields').hidden=!mixed;}
$('practiceStyle').onchange=practiceStyleFields;
openModeMenu=function(){silence();for(const id of ['questionDialog','puzzleDialog','practiceSummary'])if($(id).open)$(id).close();adventureMenu();for(let i=0;i<6;i++){$('mixSkill'+i).disabled=!skillOptions.skills[i];if(!skillOptions.skills[i])$('mixSkill'+i).checked=false;}practiceStyleFields();$('resumePractice').hidden=!practiceSession||practiceSession.done>=practiceSession.limit;};
refreshModeStatus=function(){if(practiceSession&&playMode==='practice')$('modeStatus').textContent='Skill Practice · '+(practiceSession.skills.length===1?skillLabels[practiceSession.skills[0]]:'Mixed skills')+' · Question '+Math.min(practiceSession.limit,practiceSession.done+1)+' of '+practiceSession.limit;else adventureRefreshMode();};
function nextPracticeSkill(){let p=practiceSession;if(!p.queue.length){p.queue=fisherYates(p.skills.slice());if(p.queue.length>1&&p.queue[0]===p.last)[p.queue[0],p.queue[1]]=[p.queue[1],p.queue[0]];}const next=p.queue.shift();p.last=next;return next;}
function showPracticeQuestion(){const p=practiceSession;if(!p)return;silence();for(const id of ['questionDialog','puzzleDialog','practiceSummary','modeDialog','narratorDialog'])if($(id).open)$(id).close();if(p.done>=p.limit){const independent=p.results.filter(r=>r.independent).length;const breakdown=p.skills.map(i=>skillLabels[i]+': '+p.results.filter(r=>r.skill===i&&r.independent).length+' independent / '+p.results.filter(r=>r.skill===i).length+' practised').join(' · ');$('practiceResult').textContent='You completed '+p.limit+' questions! '+independent+' were correct on the first attempt without hints or given letters; '+(p.limit-independent)+' were completed with support or another try. '+breakdown+'. This is practice progress, not a mastery score. Try a new example next time!';$('practiceSummary').showModal();$('practiceContinue').textContent='Keep going · '+p.limit+' more';$('practiceContinue').focus();return;}
 practiceSkill=nextPracticeSkill();room=0;found=true;seals.fill(false);solved=collected=finished=extraHelp=false;tries=0;letters=[];locked=[];roomQuestions=[[],[],[],[]];
 if(practiceSkill<2){let pool=filteredVocabulary(words);const word=gardenDecks.draw('practice-vocabulary-'+skillOptions.syllables.join('-'),pool,vocabularyId,p.words.slice(-1));p.words.push(word);adventure[0]=word;}
 refreshModeStatus();practiceBuilding=true;try{if(practiceSkill===0)$('chest').click();else openQuestion(practiceSkill);}finally{practiceBuilding=false;}
 applyPracticeLabels();
}
// Shared by a fresh draw, an in-tab resume and a restored checkpoint, so every route shows the same practice labels.
function applyPracticeLabels(){const p=practiceSession;if(!p||playMode!=='practice'||p.done>=p.limit)return;const spelling=practiceSkill===0;$(spelling?'claim':'finishQuestion').textContent='Next question';const id='practiceProgress'+(spelling?'Spelling':'Question');let progress=document.getElementById(id);if(!progress){progress=document.createElement('p');progress.id=id;progress.setAttribute('role','status');$(spelling?'puzzleDialog':'questionDialog').append(progress);}progress.hidden=false;progress.textContent='Question '+(p.done+1)+' of '+p.limit+' · '+skillLabels[practiceSkill];}
// Reopen the current practice item without drawing another one. Attempts, wrong choices, hints and given letters stay.
function resumeCurrentPractice(){const p=practiceSession;if(!p||playMode!=='practice')return false;if(p.done>=p.limit){showPracticeQuestion();return true;}silence();for(const id of ['modeDialog','narratorDialog','discoveryDialog','practiceSummary'])if(document.getElementById(id)?.open)$(id).close();
 practiceBuilding=true;try{if(practiceSkill===0){if(!$('puzzleDialog').open)$('chest').click();}else if(qType===practiceSkill&&$('choices').children.length){if(!$('questionDialog').open)$('questionDialog').showModal();}else openQuestion(practiceSkill);}finally{practiceBuilding=false;}
 applyPracticeLabels();if(practiceSkill===0){if(!finished)$('slots').children[active]?.focus();}else if(qDone)$('finishQuestion').focus();else([...$('choices').children].find(b=>!b.disabled)||$('qtitle')).focus();return true;}
// A question that is reopened before it is answered keeps its attempts, wrong choices and hint use, so help is never lost from the evidence.
let practiceBuilding=false,questionMemory=null;
function resetQuestionMemory(){questionMemory=null;}
const openQuestionBeforeMemory=openQuestion;
openQuestion=function(type){
 if(questionMemory&&!qDone&&qType===questionMemory.type&&$('choices').children.length){questionMemory.attempts=qAttempts;questionMemory.hint=qUsedHint;questionMemory.wrong=[...$('choices').children].filter(b=>b.classList.contains('wrong')).map(b=>b.textContent);}else questionMemory=null;
 const previous=questionMemory,result=openQuestionBeforeMemory(type);
 if(qType!==type||!$('questionDialog').open)return result;
 const identity={type,room,text:String($('qtext').textContent),answer:qAnswer};
 if(previous&&previous.wrong&&previous.type===identity.type&&previous.room===identity.room&&previous.text===identity.text&&previous.answer===identity.answer){
  qAttempts=previous.attempts;qUsedHint=previous.hint;
  for(const b of $('choices').children)if(previous.wrong.includes(b.textContent)){b.disabled=true;b.classList.add('wrong');}
  if(qUsedHint){$('qhint').textContent=qHint;$('qhint').hidden=false;}
  if(qAttempts)$('qfeedback').textContent='Not quite. '+qHint+' Try another answer.';
  ([...$('choices').children].find(b=>!b.disabled)||$('qtitle')).focus();
 }
 questionMemory=identity;return result;
};
beginMode=function(mode){resetQuestionMemory();if(mode!=='practice'){practiceSession=null;for(const id of ['practiceProgressSpelling','practiceProgressQuestion'])if(document.getElementById(id))$(id).hidden=true;$('finishQuestion').textContent='Collect this seal';return adventureBeginMode(mode);}try{validateSkillPools({words,pos:posBank,blank:blankBank,tense:tenseBank},compoundActive,skillOptions);let selected=$('practiceStyle').value==='mixed'?skillOptions.skills.map((on,i)=>on&&$('mixSkill'+i).checked?i:-1).filter(i=>i>=0):[Number($('practiceChoice').value)];if(!selected.length||selected.some(i=>!skillOptions.skills[i]))throw Error('Choose at least one available skill.');practiceSession={skills:selected,queue:[],last:null,done:0,limit:Number($('practiceLength').value)===5?5:10,results:[],words:[]};playMode='practice';$('modeDialog').close();showPracticeQuestion();}catch(e){$('modeError').textContent=e.message;}};
function completePracticeQuestion(){if(!practiceSession)return;practiceSession.results.push({skill:practiceSkill,independent:practiceSkill===0?tries===1&&!extraHelp&&!locked.some(Boolean):qAttempts===1&&!qUsedHint,attempts:practiceSkill===0?tries:qAttempts,hint:practiceSkill===0?extraHelp||locked.some(Boolean):qUsedHint});practiceSession.done++;showPracticeQuestion();}
const adventureFinish=$('finishQuestion').onclick,adventureClaim=$('claim').onclick;
$('finishQuestion').onclick=()=>{if(practiceSession&&playMode==='practice'){if(qDone)completePracticeQuestion();}else adventureFinish();};
$('claim').onclick=()=>{if(practiceSession&&playMode==='practice'){if(solved)completePracticeQuestion();}else adventureClaim();};
function pausePractice(){silence();openModeMenu();}
for(const [dialog,button] of [['questionDialog','closeQuestion'],['puzzleDialog','closePuzzle']]){const original=$(button).onclick;$(button).onclick=()=>{if(practiceSession)pausePractice();else original();};$(dialog).addEventListener('cancel',e=>{if(practiceSession){e.preventDefault();pausePractice();}});}
// Resume keeps the current question, answers, and spelling progress rather than drawing another card.
$('resumePractice').onclick=()=>{$('modeDialog').close();resumeCurrentPractice();};
// During Skill Practice the garden's challenge objects reopen the current practice item; they never start a different flow.
for(const id of ['chest','syllableItem','posItem','blankItem','tenseItem','compoundItem']){const original=$(id).onclick;$(id).onclick=function(...args){if(practiceSession&&playMode==='practice'&&!practiceBuilding){resumeCurrentPractice();return;}return original?.apply(this,args);};}
$('practiceContinue').onclick=()=>{practiceSession.done=0;practiceSession.results=[];showPracticeQuestion();};$('practiceMenu').onclick=()=>{practiceSession=null;playMode='adventure';openModeMenu();};
$('chooseMode').onclick=openModeMenu;$('startPractice').onclick=()=>beginMode('practice');$('startAdventure').onclick=()=>beginMode('adventure');
const teacherFromPractice=$('modeTeacher').onclick;$('modeTeacher').onclick=()=>{practiceSession=null;playMode='adventure';teacherFromPractice();};

queueMicrotask(()=>{for(let i=0;i<6;i++){ $('mixSkill'+i).disabled=!skillOptions.skills[i];if(!skillOptions.skills[i])$('mixSkill'+i).checked=false;}});
