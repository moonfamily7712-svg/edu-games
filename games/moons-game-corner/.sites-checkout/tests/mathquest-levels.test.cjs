const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),G=require('../dist/mathquest/geometry.js'),E=require('../dist/mathquest/engine.js');
const nodes=new Map();function el(id){if(!nodes.has(id))nodes.set(id,{id,textContent:'',innerHTML:'',style:{},className:'',children:[],classList:{add(){},remove(){}},focus(){},remove(){},matches(){return false},insertAdjacentHTML(){},querySelector(){return null},appendChild(){},setAttribute(){}});return nodes.get(id)}
const store={};const context={console,document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>el('nav'),documentElement:{lang:'en'},body:{appendChild(){},insertAdjacentHTML(){}},createElement:()=>el('new')},window:{addEventListener(){},scrollTo(){},setTimeout(){},speechSynthesis:{cancel(){},getVoices:()=>[]}},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},structuredClone,requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout(){},setInterval:()=>1,clearInterval(){},confirm:()=>true,alert(){},performance:{now:()=>0},Image:function(){},FormData,URL,Blob};Object.assign(context,context.window);context.window=context;vm.createContext(context);for(const f of ['engine','prototype','adventure','story-data','story-state','story','expansion-engine','authored','expansion-art','expansion'])vm.runInContext(fs.readFileSync('dist/mathquest/'+f+'.js','utf8'),context);let run=s=>vm.runInContext(s,context);

vm.runInContext(fs.readFileSync('dist/mathquest/learning.js','utf8'),context);


// Simulate a saved one-question checkpoint before the update.
run('S.storySettings.count=1;S.story.current=2;var e=currentEntry();e.phase="challenge";e.count=1;e.goal=3;S.done["5-0"]=true;S.gold=777');
for(const f of ['geometry','levels'])vm.runInContext(fs.readFileSync('dist/mathquest/'+f+'.js','utf8'),context);
assert.equal(run('S.storySettings.count'),5);assert.equal(run('currentEntry().count'),1);assert.equal(run('currentEntry().goal'),5);assert.equal(run('S.gold'),777);assert(run('S.done["5-0"]'));
run('S.story=SF.cleanStory(null);S.story.current=2;S.sound=false;storyViewing=2;mqSelectDifficulty(1);storyChallenge();mqClose()');assert.equal(run('Q.d'),1);assert.equal(run('currentEntry().goal'),5);
for(let i=0;i<4;i++){run('answer(Q.ans);advance();mqClose()');assert.equal(run('currentEntry().phase'),'challenge');assert.equal(run('Q.d'),1)}
run('answer(Q.ans);advance()');assert.equal(run('currentEntry().phase'),'consequence');assert.equal(run('currentEntry().count'),5);assert.equal(run('S.done["0-0"]'),true);
run('storyContinue();mqSelectDifficulty(2);storyChallenge();mqClose();answer(Q.ans);advance();mqClose();S.d=0;answer(Q.ans);advance();mqClose()');assert.equal(run('Q.d'),2);assert.equal(run('S.d'),0);assert.equal(run('S.expansion.settings.adaptive'),false);
run('var backup=JSON.stringify(S);S=JSON.parse(backup);normalizeStory();storyOpen();mqClose()');assert.equal(run('Q.d'),2);assert.equal(run('currentEntry().count'),2);
run('S.storySettings.count=10;S.storySettings.questionCountVersion=2;mqLevelMigrate()');assert.equal(run('S.storySettings.count'),10);
assert(run('activePool(1,0,0).every(q=>q.ans%5===0)'));assert(run('activePool(0,0,0).every(q=>["place-value","digit","expanded-form","compose"].includes(q.kind))'));
let polygons=0;for(let d=0;d<3;d++)for(const l of [4,5])for(const q of E.pool(1,l,d)){const angles=[...q.data.angles,q.ans],points=G.polygon(angles),fit=G.fit(points);angles.forEach((a,i)=>{assert(Math.abs(G.interior(points,i)-a)<1e-7);assert(Math.abs(G.interior(fit,i)-a)<1e-7)});polygons++}
for(const angles of [[45,90,45],[30,60,90],[90,90,90,90],[65,65,60,170]]){const p=G.fit(G.polygon(angles));angles.forEach((a,i)=>assert(Math.abs(G.interior(p,i)-a)<1e-7))}
for(let a=0;a<=180;a++){const [x,y]=G.ray(a);assert(Math.abs(Math.atan2(180-y,x-180)*180/Math.PI-a)<1e-8)}
// The actual protractor SVG uses a uniform radius for both axes.
for(const a of [30,45,60,90,135]){const svg=run(`protractor(${a})`),m=svg.match(/M338 180H180L([\d.e+-]+) ([\d.e+-]+)/);assert(m);assert(Math.abs(Math.atan2(180-Number(m[2]),Number(m[1])-180)*180/Math.PI-a)<1e-8)}
assert(run('mqPolygonSvg([45,90,45])').includes('preserveAspectRatio="xMidYMid meet"'));
console.log(`PASS: five-question gates, checkpoint migration, all three player difficulties, fixed set difficulty after reload, teacher count overrides, beginner consistency, ${polygons} accurate generated polygons, and 181 angle rays.`);
