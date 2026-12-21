/* Regressions exercise shipped wrappers, DOM output and actual keyboard listeners. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const nodes=new Map(),listeners={};function el(id){if(!nodes.has(id))nodes.set(id,{id,textContent:'',innerHTML:'',style:{},className:'',children:[],classList:{add(){},remove(){},toggle(){}},focus(){},remove(){},matches(){return false},insertAdjacentHTML(where,html){this.innerHTML=where==='afterbegin'?html+this.innerHTML:this.innerHTML+html},querySelector(){return null},appendChild(){},setPointerCapture(){},setAttribute(){}});return nodes.get(id)}
const store={};const context={console,document:{getElementById:el,querySelectorAll:()=>[],querySelector:()=>el('nav'),documentElement:{lang:'en'},body:{appendChild(){},insertAdjacentHTML(){}},createElement:()=>el('new')},window:{addEventListener(type,fn){(listeners[type]??=[]).push(fn)},scrollTo(){},setTimeout(){},speechSynthesis:{cancel(){},getVoices:()=>[]}},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},structuredClone,requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout(){},setInterval:()=>1,clearInterval(){},confirm:()=>true,alert(){},performance:{now:()=>0},Image:function(){},FormData,URL,Blob};Object.assign(context,context.window);context.window=context;vm.createContext(context);for(const f of ['engine','prototype','adventure','story-data','story-state','story','expansion-engine','authored','expansion-art','expansion','learning','geometry','levels','overworld','content-audit','place-support','progression-engine','progression'])vm.runInContext(fs.readFileSync('dist/mathquest/'+f+'.js','utf8'),context);const run=s=>vm.runInContext(s,context);
run('S.sound=false; S.expansion.analytics={}; S.expansion.questionLog={}; xSession=null; xHintLevel=3; for(let i=0;i<5;i++)xTrack(true,{uid:"hinted-"+i,w:0,l:0,d:0})');
assert.equal(run('xEvidenceSummary(S.expansion.analytics["0-0-0"]).secure'),false);
assert.equal(run('S.expansion.analytics["0-0-0"].independentFirstCorrect'),0);
assert.equal(run('S.expansion.analytics["0-0-0"].hintedCorrect'),5);
run('S.expansion.analytics={};S.expansion.questionLog={};xHintLevel=0;for(let i=0;i<5;i++)xTrack(true,{uid:"independent-"+i,w:0,l:0,d:0})');
assert.equal(run('xEvidenceSummary(S.expansion.analytics["0-0-0"]).secure'),true);
// 'I need help' marks support before the first answer even without progressive-hint clicks.
run('S.expansion.analytics={};S.expansion.questionLog={};xHintLevel=0;Q={uid:"worked-help",w:0,l:0,d:0};xMarkHint();xTrack(true,Q)');
assert.equal(run('S.expansion.analytics["0-0-0"].independentFirstCorrect'),0);
assert.equal(run('S.expansion.analytics["0-0-0"].hintedCorrect'),1);
// Legacy totals survive, but never become invented independent results.
run('S.expansion.analytics={"0-0-0":{encounters:20,responses:20,correct:20,incorrect:0,firstCorrect:20,hintedCorrect:0,hintedQuestions:0,types:{}}};xHydrate()');
assert.equal(run('S.expansion.analytics["0-0-0"].firstCorrect'),20);
assert.equal(run('S.expansion.analytics["0-0-0"].legacyEncounters'),20);
assert.equal(run('xEvidenceSummary(S.expansion.analytics["0-0-0"]).secure'),false);
run('xHintLevel=0;xHydrate();xTrack(true,{uid:"after-migration",w:0,l:0,d:0})');
assert.equal(run('S.expansion.analytics["0-0-0"].assessedEncounters'),1);
assert.equal(run('S.expansion.analytics["0-0-0"].independentFirstCorrect'),1);
run('S.lang="en";record()');assert(el('main').innerHTML.includes('More independent evidence needed'));assert(!el('main').innerHTML.includes('>Secure<'));
// A hint after an initially wrong answer must never create first-try mastery.
run('xTrack(false,{uid:"retry",w:0,l:0,d:0});xHintLevel=2;Q={uid:"retry"};xMarkHint();xTrack(true,{uid:"retry",w:0,l:0,d:0})');
assert.equal(run('S.expansion.analytics["0-0-0"].independentFirstCorrect'),1);
// Actual global handlers must leave interactive activation untouched.
for(const screen of ['overworld','region']){
 run(screen==='overworld'?'region(0);mqMap.ground=true':'leaveScreen("region")');
 let prevented=0;const target={matches:selector=>selector.split(',').includes('button')};
 for(const fn of listeners.keydown)fn({key:' ',target,preventDefault(){prevented++}});
 assert.equal(prevented,0,screen+' Space on focused button');
}
run('region(0);mqMap.ground=true');let jumped=0;for(const fn of listeners.keydown)fn({key:' ',repeat:false,target:{matches:()=>false},preventDefault(){jumped++}});assert(jumped>0);assert(run('mqMap.vy')<0);
// Keyboard/screen-reader click on a movement button starts a bounded automatic walk.
run('region(0)');const before=run('mqMap.x');el('mapRight').onclick({detail:0});run('for(let i=0;i<60;i++)mqMapStep(mqMap,.016)');assert(run('mqMap.x')>before);assert(run('mqMap.x')<before+110);
// The accessible table contains only visible data, not a hidden unknown.
const chart=run('xEvidenceChart([10,20,30,9999],-1,0,{unknown:3})');assert(chart.includes('<table>'));assert(chart.includes('Unknown — work this out'));assert(!chart.includes('<td>9999</td>'));
const graph=run('graph([10,20,30,40],2,2,0)');assert(graph.includes('<th scope="row">C</th><td>0</td>'));assert(!graph.includes('<th scope="row">C</th><td>30</td>'));
const polygon=run('mqPolygonSvg([50,60,70])');assert(polygon.includes('50°, 60°, unknown'));assert(!polygon.includes('in order: 50°, 60°, 70°'));
assert(run('xModeBar()').includes('Continue next mission'));assert(run('xModeBar()').includes('onclick="storyOpen()"'));
console.log('PASS: hint-aware independent evidence, legacy migration, rendered dashboard, retry/hint independence, focused-button Space, real map jump, chart/polygon alternatives and guided saved-story route.');
