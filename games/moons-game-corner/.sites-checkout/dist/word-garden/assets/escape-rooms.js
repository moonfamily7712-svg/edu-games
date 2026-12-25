'use strict';
/* Garden Adventure as a linked escape room.
   Every solved word puzzle gives a clue puzzle (clue-puzzles.js); its answer is the next hiding place. The syllable answer is the
   secret knock for the word chest, and first letters from the answers open the gate.
   Rooms go from easiest to hardest. The seals, question banks, checkpoints and teacher settings
   underneath are unchanged; when illustrated rooms are off, the original flat board is used. */

// ---- Easy to hard -------------------------------------------------------------------------
const CONCEPT_STEP={'word-choice':1,quantity:1,'basic-be':0,'simple-do':2,continuous:2,modal:3,perfect:4,passive:4};
function wordEffort(w){return w[2].split(' ').length*20+w[0].length}
function questionEffort(index,q){return index===3?q[2].length:sentenceWordCount(q)+(index===1?4*CONCEPT_STEP[grammarConcept(q)]:0)}
const ROOM_CUTS=[0,.15,.35,.55,.78];
// The bank is sorted from easy to hard and shared out; the first room gets the smallest, easiest share. Small teacher banks still give every room something new.
function roomSlice(rows,effort,roomIndex){
 const sorted=rows.map((row,i)=>({row,i,e:effort(row)})).sort((a,b)=>a.e-b.e||a.i-b.i).map(x=>x.row);
 if(sorted.length<=5)return [sorted[Math.min(roomIndex,sorted.length-1)]];
 const cut=i=>i===5?sorted.length:Math.max(i,Math.floor(ROOM_CUTS[i]*sorted.length));return sorted.slice(cut(roomIndex),cut(roomIndex+1));
}
chooseAdventureWords=function(vocabulary){
 const byCount=[1,2,3,4].map(n=>vocabulary.filter(w=>w[2].split(' ').length===n)),counts=[1,2,3,4].filter(n=>byCount[n-1].length);
 if(!counts.length)return [];
 // Lowest syllable counts are used twice before harder ones: 1,1,2,3,4 with the full word list.
 const plan=[0,1,2,3,4].map(i=>counts[Math.floor(i*counts.length/5)]);
 const chosen=[];
 plan.forEach((n,i)=>{let pool=byCount[n-1];const nth=plan.slice(0,i).filter(x=>x===n).length,times=plan.filter(x=>x===n).length;
  if(pool.length>=times*3){const s=pool.slice().sort((a,b)=>wordEffort(a)-wordEffort(b));pool=s.slice(Math.floor(nth*s.length/times),Math.floor((nth+1)*s.length/times));}
  chosen.push(gardenDecks.draw('room-words-'+n+'-'+nth+'of'+times,pool,vocabularyId,chosen.filter(w=>pool.includes(w))));});
 return chosen.sort((a,b)=>wordEffort(a)-wordEffort(b));
};
const drawAnyRoomQuestion=drawRoomQuestion;
drawRoomQuestion=function(index){
 if(playMode==='practice'||roomQuestions[index][room])return drawAnyRoomQuestion(index);
 const bank=[()=>filterSentences(posBank),()=>filterSentences(blankBank),()=>filterSentences(tenseBank),compoundQuestionRows][index]();
 let rows=roomSlice(bank,q=>questionEffort(index,q),room);
 const used=roomQuestions[index].filter(Boolean).map(grammarQuestionId),fresh=rows.filter(q=>!used.includes(grammarQuestionId(q)));if(fresh.length)rows=fresh;
 return roomQuestions[index][room]=gardenDecks.draw('room'+(room+1)+'-'+['pos','tricky','tense','compound'][index]+'-'+skillOptions.sentences.join('-'),rows,grammarQuestionId,[]);
};

// ---- The chain of puzzles in a room --------------------------------------------------------
const CHAIN=[1,0,5,2,3,4]; // syllables, spelling, compound words, parts of speech, tricky words, verb tense
const GATE_WORDS=[2,2,3,3,4],GATE_EXTRAS=[0,1,1,2,3];
function chainSteps(){const on=activeSkillIndices();return CHAIN.filter(i=>on.includes(i))}
function seeded(text){let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return (h>>>0)/4294967296}}
// Same adventure words, same hiding places: nothing extra has to be saved for Resume.
function adventureSeed(){return adventure.map(w=>w[0]).join('-')}
function hidingPlaces(places,roomIndex=room){const r=seeded(adventureSeed()+'#'+roomIndex),list=places.slice();for(let i=list.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
function mysteryFriend(){return mysteryFriends[Math.floor(seeded(adventureSeed()+'#who')()*mysteryFriends.length)]}
// Pip's case. steps: four trait numbers; after each one 4, 3, 2 and then 1 friend still fits.
function mysteryCase(friend=mysteryFriend()){
 const left=order=>{let list=mysteryFriends;return order.map(t=>(list=list.filter(f=>f.traits[t]===friend.traits[t])))};
 const orders=[];for(const a of [0,1,2,3])for(const b of [0,1,2,3])for(const c of [0,1,2,3]){const d=6-a-b-c;if(new Set([a,b,c,d]).size===4&&left([a,b,c,d]).map(l=>l.length).join()==='4,3,2,1')orders.push([a,b,c,d])}
 const steps=orders[Math.floor(seeded(adventureSeed()+'#case')()*orders.length)];const list=left(steps),kase={friend,steps,left:list};
 // Misleading clues. The first points at the friend whom gate 3 clears; the second at the friend whom the last clue clears.
 kase.tricks=[list[1].find(f=>!list[2].includes(f)),list[2].find(f=>f!==friend)];return kase;
}
// Gates 1 to 3 each give a trait clue. Gate 2 adds a misleading clue. Gate 4 gives the reason and a second misleading clue.
// Gate 5 gives the last trait clue. Trait clues are always true, so a misleading clue never makes the child cross out the right friend.
const GATE_CLUE=[0,1,2,null,3];
function gateWords(){
 const out=[],add=(w,art)=>{w=String(w||'').toLowerCase();if(/^[a-z]/.test(w)&&!out.some(o=>o.word===w))out.push({word:w,art})};
 const on=activeSkillIndices();
 if(on.includes(0)||on.includes(1))add(current()[0],current()[1]);
 const q=roomQuestions.map(list=>list[room]);
 if(q[3])add(q[3][2],'🧩');if(q[2])add(q[2][2],'⏰');if(q[1])add(q[1][2],'✉️');
 if(q[0])add((q[0][1].match(/[“"‘']([^”"’']+)[”"’']/)||[])[1],'🖼️');
 return out.slice(0,GATE_WORDS[room]);
}

// ---- The room on screen --------------------------------------------------------------------
const escapeRoom=(()=>{
 if(typeof document.createTreeWalker!=='function')return null; // no real page (script checks)
 const W=1400,EDGE=14,VIEW=625,NEAR=1100,WIDEST=1120; // WIDEST: never show the whole room at once
 const stage=document.createElement('div');stage.id='roomStage';stage.tabIndex=0;stage.setAttribute('role','group');
 stage.innerHTML='<div id="roomLens"><div id="roomWorld"></div></div><button type="button" class="turn" id="turnLeft">◀</button><button type="button" class="turn" id="turnRight">▶</button><p id="roomSay" role="status"></p>';
 document.querySelector('.gardenViewport').before(stage);
 const dialog=document.createElement('dialog');dialog.id='escapeDialog';dialog.setAttribute('aria-labelledby','escapeTitle');
 dialog.innerHTML='<div class="dialogtop"><h2 id="escapeTitle" tabindex="-1"></h2><button type="button" id="closeEscape">✕</button></div><div id="escapeBody"></div>';document.body.append(dialog);
 const world=$('roomWorld'),lens=$('roomLens'),body=$('escapeBody');
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;if(tag==='button')n.type='button';return n};
 const button=(text,fn,cls)=>{const b=el('button',cls,text);b.onclick=fn;return b};
 const say=gardenLanguage.pick;
 const thingName=i=>i<0?say('Picture clue','그림 단서'):gardenLanguage.text(['Word chest','Clap book','Word picture','Secret letter','Time clock','Compound words'][i]);
 const THING={'-1':'frame',0:'chest',1:'books',2:'frame',3:'letter',4:'clock',5:'puzzle'};
 let scale=1,seen=800,top=EDGE,cam=700,built='',places=[],misses=0,shown=-1,knocked=false,lastDone=0,lastRoom='',reveal=null,dragged=false,message=null,gateOpen=false,kinds=[],clueSolved=false,clueSeen=false,clueStep;

 function active(){return illustratedBoardActive}
 function art(){return (roomArtworkPath(roomArtworkActive,room).match(/uniform-(\w+)/)||[])[1]||'potting'}
 function sprite(node,name,w){const [x,y,cw,ch]=roomProps.at[name],f=w/cw;node.classList.add('sprite');node.style.width=w+'px';node.style.height=ch*f+'px';node.style.backgroundSize=roomProps.width*f+'px '+roomProps.height*f+'px';node.style.backgroundPosition=-x*f+'px '+-y*f+'px';return ch*f}
 function done(){const s=chainSteps();return s.filter(i=>seals[i]).length}
 // -1: the picture clue; otherwise the skill to do now; null: everything is solved.
 function now(){if(!found)return -1;const next=chainSteps().find(i=>!seals[i]);return next===undefined?null:next}
 function placeOf(step){return hidden[step<0?0:1+chainSteps().indexOf(step)]}
 let hidden=[];
 function clueKind(step){return kinds[hidden.indexOf(placeOf(step))]}
 // A riddle is answered in the room itself; the other clue puzzles must be solved first.
 function clueOpen(step){return clueSolved||clueKind(step)==='riddle'&&clueSeen}

 function build(){
  const name=art(),scene=roomPlaces[name],[base,eye]=roomDepth[name],key=name+'|'+adventureSeed()+'|'+room;
  if(key===built)return;built=key;places=scene.places;hidden=hidingPlaces(places);kinds=clueKinds(room,name,hidden.slice(0,7),adventureSeed());world.replaceChildren();
  const picture='url("assets/uniform-'+name+'.webp")',bottom=653-14,depth=NEAR*(1-(base-eye)/(bottom-eye));
  const wall=el('div','roomWall');wall.style.height=base+'px';wall.style.backgroundImage=picture;
  const floor=el('div','roomFloor');floor.style.top=base-.5+'px';floor.style.height=depth+'px';floor.style.backgroundImage='url("assets/floor-'+name+'.webp")';
  world.append(wall,floor);world.dataset.eye=eye;
  for(const p of places){
   const b=el('button','place '+(p.box?'painted':'standing'));b.dataset.place=p.id;
   if(p.box){const [x,y,w,h]=p.box,dx=w*.08,dy=h*.08,cut=el('span','cut');cut.style.backgroundImage=picture;cut.style.backgroundPosition=-(x-dx)+'px '+-(y-dy)+'px';b.append(cut);Object.assign(b.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',transform:'translateZ(1px)'});p.at={x:x+w/2,top:y,z:1,w,h};}
   else{const shade=el('span','shade'),prop=el('span','prop'),h=sprite(prop,p.sprite,p.w);b.append(shade,prop);Object.assign(b.style,{left:p.x-p.w/2+'px',top:base-h+'px',width:p.w+'px',height:h+'px',transform:'translateZ('+p.z+'px)'});p.at={x:p.x,top:base-h,z:p.z,w:p.w,h};}
   b.onclick=()=>search(p,b);b.onfocus=()=>bringIntoView(p.at);world.append(b);
  }
  const g=scene.gate,b=el('button','place standing');b.id='roomGate';const shade=el('span','shade'),prop=el('span','prop'),h=sprite(prop,'gate',g.w);b.append(shade,prop);
  Object.assign(b.style,{left:g.x-g.w/2+'px',top:base-h+'px',width:g.w+'px',height:h+'px',transform:'translateZ('+g.z+'px)'});b.onclick=gate;b.onfocus=()=>bringIntoView({x:g.x,z:g.z});world.append(b);
  measure();look(620);
 }
 function measure(){const r={width:stage.clientWidth,height:stage.clientHeight};if(!r.height)return;scale=Math.max(r.height/VIEW,r.width/WIDEST);seen=r.width/scale;top=EDGE+(VIEW-r.height/scale)*.15;lens.style.width=seen+'px';lens.style.height=r.height/scale+'px';lens.style.perspectiveOrigin='50% '+((world.dataset.eye||250)-top)+'px';lens.style.transform='scale('+scale+')';look(cam)}
 function look(x){const min=EDGE+seen/2,max=W-EDGE-seen/2;cam=Math.max(min,Math.min(max,x));world.style.transform='translate3d('+(seen/2-cam)+'px,'+-top+'px,0)';$('turnLeft').disabled=cam<=min+1;$('turnRight').disabled=cam>=max-1}
 function bringIntoView(at){const k=NEAR/(NEAR-at.z),off=(at.x-cam)*k,room=seen/2-90;if(Math.abs(off)>room)look(at.x-Math.sign(off)*room/k*.6)}
 function tell(en,ko){message=en?[en,ko]:null;$('roomSay').textContent=en?say(en,ko):''}

 // ---- searching
 function stepsHere(p){const n=hidden.indexOf(p);return n<0?null:n===0?-1:chainSteps()[n-1]??null}
 function inPractice(){if(practiceSession&&playMode==='practice'){resumeCurrentPractice();return true}return false}
 function wiggle(b){b.classList.remove('open');void b.offsetWidth;b.classList.add('open');setTimeout(()=>b.classList.remove('open'),800)}
 function search(p,b){
  if(dragged||inPractice())return;silence();wiggle(b);
  const here=stepsHere(p),want=now();
  if(want!==null&&here===want&&!clueOpen(want)){tell('Something is stuck in here! Solve the clue puzzle first.','안에 뭔가 끼어 있어요! 단서 퍼즐을 먼저 풀어요.');return}
  if(want!==null&&here===want){tell();showThing(p,want);setTimeout(()=>{if(reveal?.step===want&&!document.querySelector('dialog[open]'))useThing(want)},reduced()?150:750);return}
  if(here!==null&&(here===-1?found:seals[here])){tell('You already searched here. Follow the new clue!','여기는 벌써 찾아봤어요. 새 단서를 따라가요!');return}
  if(here!==null){tell('Something is stuck in here! We need another clue first.','안에 뭔가 끼어 있어요! 다른 단서가 먼저 필요해요.');return}
  misses++;tell(...[['Nothing here. Look at the clue again!','여기엔 없어요. 단서를 다시 봐요!'],['Hmm, empty! Let’s keep looking.','음, 비어 있네요! 계속 찾아봐요.'],['Not here! Try looking left and right.','여기가 아니에요! 왼쪽과 오른쪽도 살펴봐요.']][misses%3]);refresh();
 }
 function reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches}
 function showThing(p,step){
  document.querySelector('.foundThing')?.remove();const b=el('button','foundThing'),prop=el('span','prop'),w=Math.max(90,Math.min(130,p.at.w)),h=sprite(prop,THING[step],w);
  b.append(prop);b.setAttribute('aria-label',thingName(step));Object.assign(b.style,{left:p.at.x-w/2+'px',top:Math.max(top+14,p.at.top-h*.55)+'px',width:w+'px',height:h+'px',transform:'translateZ('+(p.at.z+4)+'px)'});
  b.onclick=()=>{if(!dragged&&!inPractice())useThing(step)};b.onfocus=()=>bringIntoView(p.at);world.append(b);reveal={step,node:b};
 }
 function useThing(step){
  if(step===-1)return pictureClue();
  if(step===0&&!knocked&&activeSkillIndices().includes(1))return knock();
  $(skillIds[step]).click();
 }

 // ---- dialogs
 function open(title,...nodes){silence();$('escapeTitle').textContent=title;body.replaceChildren(...nodes);$('closeEscape').setAttribute('aria-label',say('Close','닫기'));if(!dialog.open)dialog.showModal();$('escapeTitle').focus()}
 function close(){silence();if(dialog.open)dialog.close();stage.focus({preventScroll:true})}
 $('closeEscape').onclick=close;dialog.addEventListener('cancel',silence);dialog.addEventListener('close',()=>refresh());
 const row=(...n)=>{const r=el('div','actions');r.append(...n);return r};
 const hear=(en,ko)=>button(say('🔊 Listen','🔊 듣기'),()=>gardenLanguage.speak(en,ko));
 function cluePicture(p,size){
  const box=el('span','clueArt'),i=el('i');box.setAttribute('role','img');box.setAttribute('aria-label',say('Clue picture','단서 그림'));
  let w=p.at.w,h=p.at.h;const f=size/Math.max(w,h)*.92;box.style.width=box.style.height=size+'px';
  if(p.box){const [x,y]=p.box,cx=(x+w/2)*f-size/2,cy=(y+h/2)*f-size/2;Object.assign(i.style,{inset:0,backgroundImage:'url("assets/uniform-'+art()+'.webp")',backgroundSize:W*f+'px '+653*f+'px',backgroundPosition:-cx+'px '+-cy+'px'});}
  else{const nh=sprite(i,p.sprite,w*f);i.style.left=(size-w*f)/2+'px';i.style.top=(size-nh)/2+'px';}
  box.append(i);return box;
 }
 function pictureClue(){
  const w=current();found=true;reveal?.node.remove();reveal=null;updateSeals();
  open(say('You found a picture clue!','그림 단서를 찾았어요!'),el('div','bigEmoji',w[1]),el('p','',w[3]),button(say('🔊 Hear the word','🔊 단어 듣기'),()=>speak(w[0])),el('p','',say('Remember this picture! It is the secret word for this room.','이 그림을 기억하세요! 이 방의 비밀 단어예요.')),row(button(say('What’s next?','다음은?'),nextClue,'primary')));
 }
 function nextClue(){
  const step=now();misses=0;tell();
  if(step===null){open(say('The gate is ready!','문을 열 준비가 됐어요!'),gateArt(170),el('p','',say('Find the gate. The first letters of your answers will open it.','문을 찾으세요. 정답의 첫 글자들이 문을 열어 줘요.')),row(button(say('Go to the gate','문으로 가기'),()=>{close();look(roomPlaces[art()].gate.x)},'primary')));refresh();return}
  clueSolved=false;openClue();
 }
 function openClue(){
  const step=now();if(step===null||inPractice())return;if(clueSolved)return showAnswer(step);
  clueSeen=true;const kind=clueKind(step),p=placeOf(step);
  const tools={el,button,say,hear,art:art(),picture:cluePicture,right:()=>gardenFeedback.answer(true),wrong:()=>gardenFeedback.answer(false)};
  const nodes=clueBoard(kind,p,places,room,adventureSeed()+'#'+room+'clue'+step,tools,()=>{clueSolved=true;showAnswer(step)});
  open(say('Clue puzzle','단서 퍼즐'),...nodes);if(kind==='riddle')body.append(row(button(say('I’ll look for it!','찾아볼게요!'),close,'primary')));refresh();
  if(narratorVoice&&kind==='riddle')gardenLanguage.speak(...placeRiddles[art()][p.id].slice(1));
 }
 function showAnswer(step){
  const p=placeOf(step);refresh();
  open(say('You solved the clue!','단서를 풀었어요!'),cluePicture(p,190),el('p','',say(...p.clue)),row(hear(...p.clue),button(say('Let’s look!','찾아봐요!'),close,'primary')));
  if(narratorVoice)gardenLanguage.speak(...p.clue);
 }
 function gateArt(size){const box=el('span','clueArt'),i=el('i'),w=size*.8,h=sprite(i,'gate',w);box.style.width=box.style.height=size+'px';i.style.left=(size-w)/2+'px';i.style.top=(size-h)/2+'px';box.append(i);return box}
 // The syllable answer is the secret knock.
 function knock(){
  const need=current()[2].split(' ').length;let n=0;const dots=el('div','knockDots',''),status=el('p','');status.id='escapeStatus';status.setAttribute('role','status');
  const chest=el('span','prop');chest.style.position='static';sprite(chest,'chest',150);
  const count=()=>{dots.textContent='●'.repeat(n);dots.setAttribute('aria-label',say(n+' knocks',n+'번 두드림'))};count();
  open(say('The secret knock','비밀 노크'),chest,el('p','',say('Knock once for each syllable in the secret word.','비밀 단어의 음절 수만큼 두드리세요.')),row(el('span','',current()[1]),button(say('🔊 Hear the word','🔊 단어 듣기'),()=>speak(current()[0]))),dots,status,
   row(button(say('✊ Knock','✊ 똑똑'),()=>{if(n<6)n++;count();status.textContent=''}),button(say('Open the chest','상자 열기'),()=>{
    if(n===need){knocked=true;gardenFeedback.answer(true);close();$('chest').click();return}
    gardenFeedback.answer(false);dots.classList.remove('shake');void dots.offsetWidth;dots.classList.add('shake');status.textContent=n?say('The chest stays shut. Clap it: '+current()[2].replaceAll(' ',' • '),'상자가 안 열려요. 손뼉을 쳐 봐요: '+current()[2].replaceAll(' ',' • ')):say('Tap Knock first!','먼저 똑똑을 누르세요!');n=0;count();
   },'primary')));
 }
 // First letters of the answers open the gate.
 function gate(){
  if(dragged||inPractice())return;silence();
  if(now()!==null||!collected){wiggle($('roomGate'));const left=chainSteps().filter(i=>!seals[i]).length;tell('The gate is locked. '+left+(left===1?' puzzle is':' puzzles are')+' left.','문이 잠겨 있어요. 퍼즐이 '+left+'개 남았어요.');return}
  const items=gateWords();if(!items.length||gateOpen)return afterGate(); // closing Pip's clue early does not lock the gate again
  let at=0;const words=el('div','codeRow'),tiles=el('div','codeRow'),status=el('p','');status.id='escapeStatus';status.setAttribute('role','status');
  const letters=items.map(i=>i.word[0]),spare='abcdefghilmnoprstw'.split('').filter(c=>!letters.includes(c)),tray=fisherYates(letters.concat(fisherYates(spare).slice(0,GATE_EXTRAS[room])));
  const chips=items.map(i=>{const b=el('button','codeWord'),gap=el('span','gap','?');b.append(i.art+' ',gap,i.word.slice(1));b.setAttribute('aria-label',say('Hear ','듣기: ')+i.word);b.onclick=()=>speak(i.word);words.append(b);return {b,gap}});
  const mark=()=>chips.forEach((c,i)=>{c.b.classList.toggle('now',i===at);c.b.classList.toggle('done',i<at)});mark();
  tray.forEach(letter=>{const t=button(letter,()=>{
   if(letter===letters[at]){chips[at].gap.textContent=letter;t.disabled=true;at++;mark();if(at===letters.length){gardenFeedback.answer(true);afterGate()}else{status.textContent=say('Yes! Next word.','맞아요! 다음 단어.');const f=[...tiles.children].find(x=>!x.disabled);f?.focus()}}
   else{gardenFeedback.answer(false);t.classList.remove('shake');void t.offsetWidth;t.classList.add('shake');status.textContent=say('Listen to the word. Which letter comes first?','단어를 들어 보세요. 첫 글자는 무엇일까요?');speak(items[at].word)}
  },'codeTile');tiles.append(t)});
  open(say('Open the gate','문 열기'),el('p','',say('Your answers lost their first letters! Tap the letters to put them back.','정답 단어들의 첫 글자가 사라졌어요! 글자를 눌러 채워 주세요.')),words,tiles,status,row(button(say('🔊 Hear the word','🔊 단어 듣기'),()=>speak(items[Math.min(at,items.length-1)].word))));
 }
 function noteArt(kind,cls=''){const n=el('span','noteClue '+cls);n.innerHTML=mysteryArt[kind];return n}
 // ---- Pip the detective: each gate gives a clue, and the child helps Pip cross out friends who do not fit.
 const fits=(kase,i,f)=>f.traits[kase.steps[i]]===kase.friend.traits[kase.steps[i]],clueAt=(kase,i)=>mysteryTraits[kase.steps[i]][kase.friend.traits[kase.steps[i]]],otherAt=(kase,i)=>mysteryTraits[kase.steps[i]][1-kase.friend.traits[kase.steps[i]]];
 const traitsOf=f=>[0,1].map(l=>f.name[l]+(l?': ':': ')+f.traits.map((v,t)=>mysteryTraits[t][v].has[l]).join(', '));
 const trickFound=f=>[f.name[0]+'’s '+f.lost.name[0]+'! Hmm… was it '+f.name[0]+'?',f.name[1]+'의 '+f.lost.name[1]+'! 흠… 혹시 '+f.name[1]+'였을까요?'];
 const trickOver=f=>[f.name[0]+'’s '+f.lost.name[0]+' was a trick clue! '+f.name[0]+' only lost it here.',f.name[1]+'의 '+f.lost.name[1]+'! 그건 속임수 단서였어요. '+f.name[1]+'가 잃어버린 것뿐이에요.'];
 const both=(a,b)=>[a[0]+' '+b[0],a[1]+' '+b[1]];
 function pipSays(en,ko){const box=el('div','pipThinks'),pic=el('span','pipDetective'),img=el('img'),text=el('p','',say(en,ko));img.src='assets/pip-mouse.webp';img.alt='';pic.append(img,el('span','lens','🔍'));box.append(pic,text);box.text=text;return box}
 // cluesUsed: how many trait clues have already ruled friends out.
 // maybe: the friend whom a misleading clue points at right now. The mark is a guess, not a rule.
 function board(kase,cluesUsed,onPick,maybe){
  const grid=el('div','suspects'),left=cluesUsed?kase.left[cluesUsed-1]:mysteryFriends;
  for(const f of mysteryFriends){const out=!left.includes(f),b=button('',()=>onPick?onPick(f,b):gardenLanguage.speak(...traitsOf(f)),'suspect');b.dataset.friend=f.id;b.innerHTML=friendArt(f);b.append(el('span','suspectName',say(...f.name)));crossOut(b,f,out,!!onPick);if(f===maybe&&!out){b.append(el('span','maybe','?'));b.setAttribute('aria-label',b.getAttribute('aria-label')+say('. Maybe?','. 혹시?'))}grid.append(b)}
  return grid;
 }
 function crossOut(b,f,out,locks){if(out)b.querySelector('.maybe')?.remove();b.classList.toggle('out',out);b.disabled=out&&locks;b.setAttribute('aria-label',say(...traitsOf(f))+(out?say('. Crossed out','. 지웠어요'):''))}
 const statusLine=()=>{const p=el('p','');p.id='escapeStatus';p.setAttribute('role','status');return p};
 function clueShelf(kase,count){const shelf=el('div','codeRow clueShelf');const add=(kind,text,mark='')=>{const b=button('',()=>gardenLanguage.speak(...text),'noteButton '+mark);b.append(noteArt(kind));if(mark)b.append(el('span','maybe',mark==='trick'?'✕':'?'));b.setAttribute('aria-label',say(...text));shelf.append(b)};for(let i=0;i<count;i++)add(clueAt(kase,i).art,clueAt(kase,i).found);const [a,b]=kase.tricks;if(room>1)add(a.lost.art,room>2?trickOver(a):trickFound(a),room>2?'trick':'open');if(room>3){add('party',PARTY);add(b.lost.art,trickFound(b),'open')}return shelf}
 const PARTY=['A party hat and a balloon! Somebody is planning a surprise.','파티 모자와 풍선이에요! 누군가 깜짝 놀랄 일을 준비하나 봐요.'];
 const nextRoom=()=>button(say('Next room','다음 방'),()=>{if(dialog.open)dialog.close();$('door').click()},'primary');
 function afterGate(){
  gateOpen=true;const kase=mysteryCase(),i=GATE_CLUE[room];
  if(room===4)return who(kase);
  if(i===null){const suspect=kase.tricks[1],text=both(PARTY,trickFound(suspect)),found=el('div','codeRow');found.append(noteArt('party'),noteArt(suspect.lost.art));open(say('The gate is open! Pip found two clues.','문이 열렸어요! 핍이 단서 두 개를 찾았어요.'),found,pipSays(...text),board(kase,3,null,suspect),row(hear(...text),nextRoom()));if(narratorVoice)gardenLanguage.speak(...text);return}
  const clue=clueAt(kase,i),ask=otherAt(kase,i).cross,status=statusLine(),pip=pipSays(...clue.found),task=el('p','crossTask',say(...ask)),before=i?kase.left[i-1]:mysteryFriends,actions=row(hear(clue.found[0]+' '+ask[0],clue.found[1]+' '+ask[1]));let todo=before.length-kase.left[i].length;
  const grid=board(kase,i,(f,b)=>{
   if(!todo)return;
   if(fits(kase,i,f)){gardenFeedback.answer(false);b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');status.textContent=say(f.name[0]+' '+clue.has[0]+', just like the clue. '+f.name[0]+' stays!',f.name[1]+'는 단서처럼 '+clue.has[1]+'. 지우지 않아요!');return}
   crossOut(b,f,true,true);todo--;status.textContent=say('Not '+f.name[0]+'!',f.name[1]+'는 아니에요!');
   if(todo){[...grid.children].find(x=>!x.disabled)?.focus();return}
   const n=kase.left[i].length,done=[['','','Two','Three','Four'][n]+' friends are left.'+(room===2?'':' We’re getting closer!'),'이제 '+['','','두','세','네'][n]+' 친구가 남았어요.'+(room===2?'':' 점점 가까워지고 있어요!')],said=room===2?both(done,trickOver(kase.tricks[0])):done;
   gardenFeedback.answer(true);task.remove();pip.text.textContent=say(...said);status.textContent='';const go=room===1?button(say('What’s that?','저게 뭐지?'),()=>trick(kase),'primary'):nextRoom();actions.replaceChildren(hear(...said),go);go.focus();if(narratorVoice)gardenLanguage.speak(...said);
  },room===2?kase.tricks[0]:null);
  open(say('The gate is open! Pip found a clue.','문이 열렸어요! 핍이 단서를 찾았어요.'),el('div','clueTalk'),task,grid,status,actions);body.querySelector('.clueTalk').append(noteArt(clue.art),pip);
  if(narratorVoice)gardenLanguage.speak(clue.found[0]+' '+ask[0],clue.found[1]+' '+ask[1]);
 }
 // Gate 2: something that points at the wrong friend. Gate 3 clears it up.
 function trick(kase){const f=kase.tricks[0],text=trickFound(f);open(say('Another clue?','또 다른 단서일까요?'),noteArt(f.lost.art,'big'),pipSays(...text),board(kase,2,null,f),row(hear(...text),nextRoom()));if(narratorVoice)gardenLanguage.speak(...text)}
 function openNotebook(){
  const kase=mysteryCase(),count=Math.min(room,3),text=count===1?['These friends are left. Every gate gives us a new clue!','이 친구들이 남았어요. 문을 열 때마다 새 단서를 찾을 거예요!']:count?['These friends are left. Be careful, a clue with a ? could be a trick!','이 친구들이 남았어요. 물음표가 있는 단서는 속임수일 수도 있으니 조심해요!']:['One of these friends locked the garden. Every gate will give us a clue!','이 친구들 중 하나가 정원을 잠갔어요. 문을 열 때마다 단서를 찾을 거예요!'];
  open(say('Pip’s detective notebook','핍의 탐정 수첩'),pipSays(...text),...(count?[clueShelf(kase,count)]:[]),board(kase,count,null,room===2?kase.tricks[0]:room===4?kase.tricks[1]:null),row(hear(...text),button(say('Keep looking','계속 찾기'),close,'primary')));
 }
 function who(kase){
  const clue=clueAt(kase,3),status=statusLine(),ask=['Who locked the garden? Tap the friend who fits every clue!','누가 정원을 잠갔을까요? 모든 단서에 맞는 친구를 누르세요!'];
  const grid=board(kase,3,(f,b)=>{
   if(f===kase.friend){gardenFeedback.answer(true);if(dialog.open)dialog.close();ending();$('door').click();return}
   gardenFeedback.answer(false);crossOut(b,f,true,true);status.textContent=say(f.name[0]+' '+otherAt(kase,3).has[0]+'. That doesn’t fit the last clue. '+trickOver(f)[0],f.name[1]+'는 '+otherAt(kase,3).has[1]+'. 마지막 단서와 달라요. '+trickOver(f)[1]);[...grid.children].find(x=>!x.disabled)?.focus();
  },kase.tricks[1]);
  const talk=el('div','clueTalk');talk.append(noteArt(clue.art),pipSays(...clue.found));
  open(say('The last clue!','마지막 단서예요!'),talk,el('p','crossTask',say(...ask)),grid,status,row(hear(clue.found[0]+' '+ask[0],clue.found[1]+' '+ask[1])));
  if(narratorVoice)gardenLanguage.speak(clue.found[0]+' '+ask[0],clue.found[1]+' '+ask[1]);
 }
 function ending(){
  let box=$('mysteryEnding');if(!box){box=el('div');box.id='mysteryEnding';document.querySelector('.pipCongrats').before(box)}
  const {friend:f,tricks:[,helper]}=mysteryCase(),pic=el('span','culprit'),cake=el('span'),words=el('div');pic.innerHTML=friendArt(f);sprite(cake,'cake',90);
  words.append(el('p','',say('Pip: “I figured it out! It was you, '+f.name[0]+'!”','핍: “알아냈어요! '+f.name[1]+', 바로 너였구나!”')),el('p','',say(f.name[0]+': “Yes, it was me! I locked the garden to hide your surprise party. Surprise, Pip!”',f.name[1]+': “맞아, 나야! 네 깜짝 파티를 숨기려고 정원을 잠갔어. 놀랐지, 핍!”')),el('p','',say(helper.name[0]+': “I only helped with the balloons. My '+helper.lost.name[0]+' tricked you!”',helper.name[1]+': “나는 풍선만 도와줬어. 내 '+helper.lost.name[1]+'에 속았지?”')));box.replaceChildren(pic,words,cake);
 }

 // ---- keeping the page in step with the game
 function clueText(){const s=now();if(s===null)return say('All puzzles are solved! Go to the gate.','퍼즐을 모두 풀었어요! 문으로 가세요.');if(reveal?.step===s)return say('You found it! Tap it to start.','찾았어요! 눌러서 시작하세요.');if(clueSolved)return say(...placeOf(s).clue);if(clueKind(s)==='riddle'&&clueSeen)return say(...placeRiddles[art()][placeOf(s).id].slice(1));return say('Solve the clue puzzle to find the next hiding place.','단서 퍼즐을 풀어 다음 장소를 알아내세요.')}
 function refresh(){
  document.body.classList.toggle('room3d',active());const bar=document.querySelector('.guide');if(active()){if(bar.nextElementSibling!==stage)stage.before(bar)}else if(bar.previousElementSibling!==$('seals'))$('seals').after(bar);if(!active()||!adventure.length)return;build();
  const step=now(),id=room+'|'+adventureSeed();if(clueStep!==id+'|'+step){clueStep=id+'|'+step;clueSolved=clueSeen=false}
  if(id!==lastRoom){lastRoom=id;knocked=gateOpen=false;misses=0;reveal?.node.remove();reveal=null;tell()}
  if(reveal&&reveal.step!==step){reveal.node.remove();reveal=null}
  for(const b of world.querySelectorAll('.place[data-place]')){const p=places.find(x=>x.id===b.dataset.place),here=stepsHere(p),solved=here!==null&&(here===-1?found:seals[here]);b.querySelector('.tick')?.remove();if(solved)b.append(el('span','tick','✓'));b.setAttribute('aria-label',say(...p.name)+(solved?say(', searched',', 찾아봄'):''));b.classList.toggle('glow',here!==null&&here===step&&reveal===null&&clueOpen(step)&&misses>=(room===0?2:room<3?3:4))}
  const g=$('roomGate');g.classList.toggle('glow',step===null&&collected);g.setAttribute('aria-label',step===null?say('Gate, ready to open','문, 열 수 있어요'):say('Locked gate','잠긴 문'));
  if(reveal)reveal.node.setAttribute('aria-label',thingName(reveal.step));
  $('guide').textContent=clueText();const mark=el('span','clueArt clueMark','🧩');$('clueThumb').replaceChildren(step===null?gateArt(72):clueSolved?cluePicture(placeOf(step),72):mark);$('openClue').hidden=step===null||clueSolved;$('hearClue').hidden=!$('openClue').hidden;$('openClue').textContent=say('🧩 Clue','🧩 단서');
  $('hearClue').textContent=say('🔊 Listen','🔊 듣기');$('notebook').textContent=say('📒 Notebook','📒 수첩');
  $('turnLeft').setAttribute('aria-label',say('Look left','왼쪽 보기'));$('turnRight').setAttribute('aria-label',say('Look right','오른쪽 보기'));
  stage.setAttribute('aria-label',say('The room. Drag, or use the arrow keys, to look around.','방이에요. 끌거나 화살표 키로 둘러보세요.'));
  if(message)$('roomSay').textContent=say(...message);
 }

 // ---- looking around
 let start=null;
 stage.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.turn'))return;dragged=false;start={x:e.clientX,cam,id:e.pointerId}});
 window.addEventListener('pointermove',e=>{if(!start||e.pointerId!==start.id)return;const d=e.clientX-start.x;if(!dragged&&Math.abs(d)<9)return;dragged=true;stage.classList.add('dragging');look(start.cam-d/scale/1.2)});
 const drop=e=>{if(!start||e.pointerId!==start.id)return;start=null;stage.classList.remove('dragging');setTimeout(()=>{dragged=false},0)};window.addEventListener('pointerup',drop);window.addEventListener('pointercancel',drop);
 $('turnLeft').onclick=()=>look(cam-seen*.4);$('turnRight').onclick=()=>look(cam+seen*.4);
 stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();look(cam+(e.key==='ArrowLeft'?-120:120))}});
 stage.addEventListener('scroll',()=>{stage.scrollLeft=stage.scrollTop=0});
 new ResizeObserver(measure).observe(stage);

 // ---- joining the existing game
 const guide=document.querySelector('.guide');const thumb=el('span');thumb.id='clueThumb';$('guide').before(thumb);
 const tools=el('div','guideButtons'),listen=button('',()=>{const s=now();if(s===null)gardenLanguage.speak('All puzzles are solved! Go to the gate.','퍼즐을 모두 풀었어요! 문으로 가세요.');else gardenLanguage.speak(...placeOf(s).clue)}),book=button('',()=>openNotebook()),puzzle=button('',openClue,'primary');puzzle.id='openClue';listen.id='hearClue';book.id='notebook';guide.append(tools);tools.append(puzzle,listen,book,$('talkToPip'));
 $('talkToPip').onclick=(old=>()=>{if(!active())return old();const s=now();openNarrator([s===null?{heading:say('Great teamwork!','정말 잘했어요!'),text:clueText()}:{heading:say('Let’s follow the clue!','단서를 따라가요!'),text:clueText()+' '+say('The answer to the clue puzzle is the hiding place. Then look left and right in the room.','단서 퍼즐의 답이 숨겨진 장소예요. 방의 왼쪽과 오른쪽을 살펴보세요.')}])})($('talkToPip').onclick);
 introCards=(old=>()=>active()&&playMode!=='practice'?[{heading:say('Oh no! The gates are locked!','이런! 문이 잠겼어요!'),text:say('We’re trapped in here! I’m Pip the detective. One of my friends locked the garden. Help me find out who while we escape! Be careful, some clues can trick us.','우리가 갇혔어요! 나는 탐정 핍이에요. 내 친구 중 하나가 정원을 잠갔어요. 탈출하면서 누구인지 함께 찾아봐요! 속임수 단서도 있으니 조심해요.')},{heading:say('Look for clues!','단서를 찾아요!'),text:say('Solve the clue puzzle. Its answer is a place in the room! Look around and tap that place to find a word puzzle.','단서 퍼즐을 푸세요. 퍼즐의 답은 방 안의 어떤 장소예요! 방을 둘러보고 그 장소를 누르면 단어 퍼즐이 나와요.')},{heading:say('Let’s explore!','탐험을 시작해요!'),text:say('Drag the room, or tap the arrows, to look left and right. You can ask for hints, and there’s no timer. We can do this!','방을 끌거나 화살표를 눌러 왼쪽과 오른쪽을 보세요. 힌트를 볼 수 있고 시간 제한도 없어요. 우리는 할 수 있어요!')}]:old())(introCards);
 const arrivals=[null,['This kitchen smells yummy! Four friends could have locked the garden. Let’s find another clue.','부엌에서 맛있는 냄새가 나요! 이제 네 친구가 남았어요. 다른 단서를 찾아봐요.'],['So many books, and even clouds! Three friends are left. Was it %A? Let’s find out.','책도 많고 구름도 있어요! 이제 세 친구가 남았어요. 정말 %A였을까요? 알아봐요.'],['Shh, it’s night time in here. It was one of two friends! The clue puzzles are trickier now, so think carefully!','쉿, 여기는 밤이에요. 두 친구 중 하나예요! 이제 단서 퍼즐이 조금 더 어려워요. 잘 생각해 보세요!'],['We’re outside! Somebody is planning a surprise. Was it %B? One more clue, and I will know who locked the garden!','밖으로 나왔어요! 누군가 깜짝 놀랄 일을 준비하고 있어요. 정말 %B였을까요? 단서 하나만 더 찾으면 누가 정원을 잠갔는지 알 수 있어요!']];
 roomCard=(old=>()=>active()&&playMode!=='practice'&&arrivals[room]?[{heading:gardenLanguage.text($('roomTitle').textContent),text:say(...arrivals[room].map((t,l)=>t.replace('%A',()=>mysteryCase().tricks[0].name[l]).replace('%B',()=>mysteryCase().tricks[1].name[l])))}]:old())(roomCard);
 const sealsBefore=updateSeals;updateSeals=function(){
  sealsBefore();const n=done(),same=lastRoom===room+'|'+adventureSeed();refresh();
  if(active()&&playMode!=='practice'&&same&&n===lastDone+1&&!window.gardenResumeRestoring&&found)queueMicrotask(nextClue);lastDone=n;
 };
 const saved=applyAppearance;applyAppearance=function(){saved();refresh()};
 $('winDialog').addEventListener('close',()=>$('mysteryEnding')?.remove());
 $('narratorDialog').addEventListener('close',()=>{if(active())queueMicrotask(()=>{if(document.querySelector('dialog[open]'))return;stage.focus({preventScroll:true});if(!clueSeen&&now()===-1&&playMode!=='practice')openClue()})});
 for(const id of ['questionDialog','puzzleDialog'])$(id).addEventListener('close',()=>{if(active())queueMicrotask(()=>{if(!document.querySelector('dialog[open]')){refresh();stage.focus({preventScroll:true})}})});
 const help=$('helpDialog').querySelector('ol'),flatHelp=help.innerHTML;
 $('instructions').onclick=(old=>()=>{if(active()){help.replaceChildren(...[['Solve the clue puzzle. The answer is a place in the room.','단서 퍼즐을 푸세요. 답은 방 안의 어떤 장소예요.'],['Look around the room and tap that place.','방을 둘러보고 그 장소를 누르세요.'],['Solve the word puzzle there to get the next clue.','거기 있는 단어 퍼즐을 풀면 다음 단서가 나와요.'],['When every puzzle is done, put the first letters back to open the gate.','퍼즐을 모두 풀면 첫 글자를 채워 문을 여세요.']].map(t=>el('li','',say(...t))))}else help.innerHTML=flatHelp;old()})($('instructions').onclick);
 gardenLanguage.onChange(()=>{if(dialog.open)close();refresh()});
 refresh();
 return {refresh,now,placeOf,look,gateWords,clueKind,get clueSolved(){return clueSolved}};
})();
