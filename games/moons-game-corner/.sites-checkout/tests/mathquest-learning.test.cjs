const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const nodes=new Map();function el(id){if(!nodes.has(id))nodes.set(id,{id,textContent:'',innerHTML:'',style:{},className:'',children:[],classList:{add(){},remove(){}},focus(){},remove(){},matches(){return false},insertAdjacentHTML(){},querySelector(){return null},appendChild(){},setAttribute(){}});return nodes.get(id)}
const store={};const context={console,document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>el('nav'),documentElement:{lang:'en'},body:{appendChild(){},insertAdjacentHTML(){}},createElement:()=>el('new')},window:{addEventListener(){},scrollTo(){},setTimeout(){},speechSynthesis:{cancel(){},getVoices:()=>[]}},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},structuredClone,requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout(){},setInterval:()=>1,clearInterval(){},confirm:()=>true,alert(){},performance:{now:()=>0},Image:function(){},FormData,URL,Blob};Object.assign(context,context.window);context.window=context;vm.createContext(context);for(const f of ['engine','prototype','adventure','story-data','story-state','story','expansion-engine','authored','expansion-art','expansion'])vm.runInContext(fs.readFileSync('dist/mathquest/'+f+'.js','utf8'),context);let run=s=>vm.runInContext(s,context);

vm.runInContext(fs.readFileSync('dist/mathquest/learning.js','utf8'),context);

run('S.sound=false;w=1;start(4)');assert.equal(run('mqDialog.intro'),true);assert.equal(run('S.learning.seen["main-1-4"]'),undefined);
run('mqClose();var oldUid=Q.uid;start(4)');assert.equal(run('mqDialog'),null);assert.equal(run('S.learning.seen["main-1-4"]'),true);
run('answer(-999)');assert.equal(run('mqDialog.intro'),false);assert.equal(run('locked'),false);assert(run('mqWorked(Q,true)').includes('180°'));
run('mqClose();S.expansion.settings.timer=30;play();mqExplain(false)');assert.equal(run('xTimer'),null);assert.equal(run('mqWasTimer'),true);run('mqClose()');assert.equal(run('xTimer'),1);
run('S.expansion.settings.timer=0;S.learning.disabled=["main-1-4"];w=1;var uid=Q.uid;start(4)');assert.equal(run('Q.uid'),run('uid'));assert.equal(run('activePool(1,4,0).length'),0);
run('S.learning.disabled=["main-0-0"];S.story=SF.cleanStory(null);S.story.current=2;storyViewing=2;var goldBefore=S.gold;storyChallenge()');assert.equal(run('S.story.current'),3);assert.equal(run('S.story.entries[2].skipped'),true);assert.equal(run('S.done["0-0"]'),undefined);assert.equal(run('S.gold'),run('goldBefore'));
run('S.learning.disabled=["extra-1-0"];S.expansion.settings.questionSource="generated";S.expansion.settings.reviewAuto=false;var chosen=Array.from({length:50},()=>xChoose(1,0))');assert(run('chosen.every(q=>q.template!=="clock-angle")'));
run('S.learning.disabled=MQSupport.extraNames[1].map((_,j)=>"extra-1-"+j)');assert.equal(run('xChoose(1,0)'),null);
run('S.learning.disabled=[];S.learning.seen={};xStartPuzzle(5)');assert.equal(run('mqDialog.intro'),true);run('mqClose();xSubmit()');assert.equal(run('mqDialog.intro'),false);run('mqClose();xState.right.push(Q.data.remaining);xSubmit()');assert.equal(run('locked'),true);
run('home();xTrailStart(0);xTrail.x=838;xTrail.y=195;xTrail.vy=0;xTrail.shards=[0,1];xTrailTick(1)');assert.equal(run('screen'),'trail');
run('xTrail.shards=[0,1,2];xTrail.x=780;xTrailTick(2)');assert.equal(run('screen'),'trail');
run('xTrail.x=838;xTrail.y=195;xTrail.vy=0;xTrailTick(3)');assert.equal(run('screen'),'lab');assert.equal(run('xTrail'),null);assert.equal(run('S.expansion.missions[0].trail'),true);
run('mqClose();home();S.learning.disabled=["main-1-4"];var backup=JSON.stringify(S);S=JSON.parse(backup);mqHydrate()');assert.equal(run('mqEnabled(1,4)'),false);assert.equal(run('S.learning.seen["main-1-4"]'),undefined);
for(let a=0;a<6;a++)for(let b=0;b<run(`W[${a}][4].length`);b++){const d=run(`MQSupport.lessons[${a}][${b}]`);assert.equal(d.length,3);assert.equal(d[0].split('|').length,3);assert.equal(d[1].split('|').length,3)}
const scenes=require('../dist/mathquest/story-data.js');for(const q of scenes){assert(q.text.split(/\s+/).length<50);assert(q.textKo.length<150)}
assert.equal(run('S.plots[12]'),'🏡');assert(JSON.parse(store['mq-v1']).learning);
console.log('PASS: one-time introductions, replay/help, timer pause/resume, lesson and generated topic exclusions, no-reward story skips, incorrect-answer animation, interactive puzzle flow, collision-only automatic exits, short bilingual scenes, and saved settings.');
