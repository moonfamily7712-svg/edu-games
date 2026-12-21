const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const nodes=new Map();function el(id){if(!nodes.has(id))nodes.set(id,{id,textContent:'',innerHTML:'',style:{},className:'',children:[],classList:{add(){},remove(){}},focus(){},remove(){},matches(){return false},insertAdjacentHTML(){},querySelector(){return null},appendChild(){},setAttribute(){}});return nodes.get(id)}
const store={};const context={console,document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>el('nav'),documentElement:{lang:'en'},body:{appendChild(){},insertAdjacentHTML(){}},createElement:()=>el('new')},window:{addEventListener(){},scrollTo(){},setTimeout(){},speechSynthesis:{cancel(){},getVoices:()=>[]}},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},structuredClone,requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout(){},setInterval:()=>1,clearInterval(){},confirm:()=>true,alert(){},performance:{now:()=>0},Image:function(){},FormData,URL,Blob};Object.assign(context,context.window);context.window=context;vm.createContext(context);for(const f of ['engine','prototype','adventure','story-data','story-state','story','expansion-engine','authored','expansion-art','expansion'])vm.runInContext(fs.readFileSync('dist/mathquest/'+f+'.js','utf8'),context);let run=s=>vm.runInContext(s,context);

vm.runInContext(fs.readFileSync('dist/mathquest/learning.js','utf8'),context);


run('S.story.current=2;var e=currentEntry();e.phase="challenge";e.count=2;e.goal=5;e.rewarded=false;e.pending={question:structuredClone(E.pool(0,3,0).find(q=>q.data?.position===5)),hp:80,locked:false};var uid=e.pending.question.uid;e.pending.question.q="Old ambiguous sequence";S.miss=[structuredClone(e.pending.question)];S.expansion.review[uid]={question:structuredClone(e.pending.question),misses:2};S.gold=321');
vm.runInContext(fs.readFileSync('dist/mathquest/content-audit.js','utf8'),context);
assert(run('currentEntry().pending.question.q.includes("as number 1")'));assert.equal(run('currentEntry().count'),2);assert.equal(run('currentEntry().goal'),5);assert.equal(run('currentEntry().pending.hp'),80);assert.equal(run('S.gold'),321);assert(run('S.miss[0].explanation.includes("4 jumps")'));assert.equal(run('S.expansion.review[uid].misses'),2);
assert.equal(run('mqQuestionGraph(MQ_AUTHORED.find(q=>q.template==="scale"))'),'');
assert.equal(run('mqQuestionGraph(XE.make(4,0,3,0)).match(/<svg/g).length'),2);
assert(run('mqQuestionGraph(XE.make(4,0,5,0)).includes("Day 1")'));assert(!run('mqQuestionGraph(XE.make(4,0,5,0)).includes("Harbor")'));
const missing=run('mqQuestionGraph(XE.make(4,0,1,0))');assert(missing.includes('>?</text>'));assert.equal((missing.match(/<rect/g)||[]).length,3);
run('var teacher={uid:"teacher-a",source:"teacher",q:"My wording",ans:99};var retained=mqAuditedQuestion(teacher)');assert.equal(run('retained.q'),'My wording');assert.equal(run('retained.ans'),99);
console.log('PASS: refreshed built-in checkpoints/review, unchanged score and completion counters, preserved teacher content, question-specific charts, missing-data masking, and two-graph comparison.');
