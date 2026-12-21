const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const nodes=new Map();function el(id){if(!nodes.has(id))nodes.set(id,{id,textContent:'',innerHTML:'',style:{},className:'',children:[],classList:{add(){},remove(){},toggle(){}},focus(){},remove(){},matches(){return false},insertAdjacentHTML(){},querySelector(){return null},appendChild(){},setPointerCapture(){},setAttribute(){}});return nodes.get(id)}
const store={};const context={console,document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>el('nav'),documentElement:{lang:'en'},body:{appendChild(){},insertAdjacentHTML(){}},createElement:()=>el('new')},window:{addEventListener(){},scrollTo(){},setTimeout(){},speechSynthesis:{cancel(){},getVoices:()=>[]}},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},structuredClone,requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout(){},setInterval:()=>1,clearInterval(){},confirm:()=>true,alert(){},performance:{now:()=>0},Image:function(){},FormData,URL,Blob};Object.assign(context,context.window);context.window=context;vm.createContext(context);for(const f of ['engine','prototype','adventure','story-data','story-state','story','expansion-engine','authored','expansion-art','expansion'])vm.runInContext(fs.readFileSync('dist/mathquest/'+f+'.js','utf8'),context);let run=s=>vm.runInContext(s,context);

vm.runInContext(fs.readFileSync('dist/mathquest/learning.js','utf8'),context);



for(const f of ['geometry','levels','overworld'])vm.runInContext(fs.readFileSync('dist/mathquest/'+f+'.js','utf8'),context);
run('S.sound=false;region(0);mqMapStep(mqMap,.016)');assert.equal(run('screen'),'overworld');assert.equal(run('mqMap.ground'),true);
const x=run('mqMap.x');run('mqMap.right=true;for(let i=0;i<20;i++)mqMapStep(mqMap,.016);mqMap.right=false');assert(run('mqMap.x')>x);
const y=run('mqMap.y');run('mqMapJump();mqMapStep(mqMap,.016)');assert(run('mqMap.y')<y);const vy=run('mqMap.vy');run('mqMapJump()');assert.equal(run('mqMap.vy'),vy);
run('for(let i=0;i<100;i++)mqMapStep(mqMap,.016)');assert.equal(run('mqMap.ground'),true);assert.equal(run('mqMap.y+mqMap.height'),390);
run('region(0);mqMap.target=mqMap.portals[1];for(let i=0;i<600;i++)mqMapStep(mqMap,.016)');assert.equal(run('mqMap.near.kind'),'side');assert.equal(run('mqMap.y+mqMap.height'),260);assert.equal(run('mqMap.ground'),true);
run('mqMapEnter("side")');assert.equal(run('screen'),'sidequests');assert.equal(run('mqMap'),null);assert(run('S.overworld.positions[0].x')>500);
run('S.free=false;S.done={};region(0);mqMap.x=920;mqMap.y=308;mqMapStep(mqMap,.016);mqMapEnter("next")');assert.equal(run('mqMap.world'),0);assert.equal(run('screen'),'overworld');
run('W[0][4].forEach((_,j)=>S.done["0-"+j]=true);mqMapEnter("next")');assert.equal(run('mqMap.world'),1);assert.equal(run('w'),1);
run('S.free=true;region(0);mqMap.x=920;mqMap.y=308;mqMapTick(16)');assert.equal(run('mqMap.world'),1);
run('region(0);mqMap.x=215;mqMap.y=308;mqMapStep(mqMap,.016);S.story=SF.cleanStory(null);S.story.current=2;mqMapInteract()');assert.equal(run('screen'),'story');assert.equal(run('S.story.current'),2);
run('region(0);mqMap.x=300;leaveScreen("battle")');assert.equal(run('mqMap'),null);assert.equal(run('S.overworld.positions[0].x'),300);
run('region(5);mqMap.x=920;mqMap.y=308;mqMapStep(mqMap,.016);mqMapEnter("next")');assert.equal(run('screen'),'village');assert.equal(run('mqMap'),null);
assert(JSON.parse(store['mq-v1']).overworld.positions);console.log('PASS: movement, jump physics/no double jump, platform landings, touch auto-walk to elevated quests, story routing, side-quest routing, sequential locks, automatic next-world exit, final village exit, saved positions, and cleanup.');
