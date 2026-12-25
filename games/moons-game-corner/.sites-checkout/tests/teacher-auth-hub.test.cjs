/* 2026-12-21 teacher login + Next student across the homepage hub (MathQuest, Mystery Rescue, Piano,
   homepage; Letter Catcher and Sentence Bridge only via the homepage reset, read-only here).
   Run from games/moons-game-corner/.sites-checkout: node tests/teacher-auth-hub.test.cjs */
const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const D='dist/',read=f=>fs.readFileSync(D+f,'utf8'),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const SHARED=path.resolve('../../../studio/shared/teacher-auth.js');
const R=require(path.resolve(D+'student-reset.js'));
(async()=>{
// 1. Byte-identical shared files and script order.
for(const f of ['teacher-auth.js','mathquest/teacher-auth.js','mystery-rescue/teacher-auth.js','piano/teacher-auth.js'])assert.equal(sha(D+f),sha(SHARED),f+' must equal studio/shared/teacher-auth.js');
for(const f of ['mathquest/student-reset.js','mystery-rescue/student-reset.js','piano/student-reset.js'])assert.equal(sha(D+f),sha(D+'student-reset.js'),f+' must equal dist/student-reset.js');
const scripts=html=>[...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1].replace(/^\.\//,'').replace(/\?.*$/,''));
for(const g of ['mathquest','mystery-rescue']){const s=scripts(read(g+'/index.html'));assert.deepEqual(s.slice(0,3),['speech-safety.js','teacher-auth.js','student-reset.js'],g+' speech guard first, then teacher login')}
const mqs=scripts(read('mathquest/index.html'));assert.equal(mqs.at(-1),'teacher-gate.js');assert.equal(mqs.at(-2),'accessibility.js');
const ps=scripts(read('piano/index.html'));assert(ps.indexOf('teacher-auth.js')<ps.indexOf('app.js')&&ps.indexOf('student-reset.js')<ps.indexOf('app.js')&&ps.at(-1)==='teacher.js');
const hs=scripts(read('index.html'));assert.deepEqual(hs,['teacher-auth.js','student-reset.js','hub-teacher.js']);
const home=read('index.html');for(const id of ['teacherBtn','teacherPanel','tpNext','tpLock','tpConfirm','tpYes','tpNo','tpResult'])assert(home.includes('id="'+id+'"'),id);
assert(!/confirm\(/.test(read('hub-teacher.js')+read('mathquest/teacher-gate.js')+read('piano/teacher.js')),'in-page confirmation, never window.confirm');
// Mystery Rescue: the only Teacher entry is gated; Next student uses the shared rule.
const mr=read('mystery-rescue/app.js');assert(mr.includes("$('#teacher').onclick=()=>teacherGate(openTeacher);"));assert.equal((mr.match(/(?<!function )openTeacher\(\)/g)||[]).length,0,'no ungated openTeacher() call');
assert(mr.includes('R.mysteryRescue(db)')&&mr.includes('bindTeacherSession()'));
// Piano settings (sound, speed, labels) stay open to players; only Next student is gated.
const pt=read('piano/teacher.js');assert(pt.includes('requireTeacher')&&!read('piano/app.js').includes('requireTeacher'));

// 2. Storage-key inventory: every key each game's source touches is classified (drift guard).
const keysIn=src=>new Set([...src.matchAll(/(?:local|session)Storage\.(?:get|set|remove)Item\(\s*['"]([^'"]+)['"]/g)].map(m=>m[1]));
assert.deepEqual([...keysIn(read('letter-catcher/app.js'))].sort(),['catcher-presets','catcher-settings','catcher-tutorial']);
assert(read('sentence-bridge/app.js').includes("KEY='moon-sentence-bridge-v1'"));assert.deepEqual([...keysIn(read('sentence-bridge/app.js'))],[]);
assert(mr.includes("const KEY='moon.mystery-rescue.v1',DRAFT=KEY+'.draft'"));
assert(read('piano/app.js').includes("STORE='moon-piano-parade-v1'"));
const mqKeys=new Set();for(const f of fs.readdirSync(D+'mathquest').filter(f=>f.endsWith('.js')&&f!=='teacher-auth.js'))keysIn(read('mathquest/'+f)).forEach(k=>mqKeys.add(k));assert.deepEqual([...mqKeys],['mq-v1']);
assert.deepEqual(R.GAMES.map(g=>[g.id,g.store,g.key||g.keys.join()]),[['mathquest','localStorage','mq-v1'],['mystery-rescue','localStorage','moon.mystery-rescue.v1'],['letter-catcher','sessionStorage','catcher-tutorial'],['sentence-bridge','localStorage','moon-sentence-bridge-v1'],['piano','localStorage','moon-piano-parade-v1'],['word-garden','localStorage','little-word-garden-session-v1,little-word-garden-session-v1-enabled'],['story-builder','localStorage','silly-story-drafts-v1']]);

// 3. Homepage "all games" reset: exact keys touched, teacher data kept, honest results.
function mem(){const m=new Map();return{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i],get length(){return m.size},_m:m}}
function seeded(){const w={localStorage:mem(),sessionStorage:mem()},L=w.localStorage;
 L.setItem('mq-v1',JSON.stringify({gold:700,xp:900,done:{'0-0':true},stats:{'0-0':[4,5]},miss:[{w:0}],plots:{12:'🏡',3:'🌷'},used:{a:1},guardians:{0:true},resources:{wood:3,stone:0,crystal:0},inventory:{x:1},bankUsed:{k:[1]},story:{current:4},gradual:{version:1,skills:{a:{}}},overworld:{positions:{0:{x:40}}},lang:'ko',d:2,count:10,penalty:'hint',free:false,custom:{'0-0-0':[{uid:'t1'}]},disabled:['u1'],settingsVersions:{Kim:{d:2}},narrator:'Pip',notes:'unit 3',storySettings:{enabled:true,count:3,readAloud:true},learning:{disabled:['main-0-1'],seen:{a:true}},accessibility:{representation:'described',evidence:{visual:{responses:3,correct:2}}},expansion:{settings:{adaptive:true,timer:0},custom:[{uid:'c'}],companions:{0:{voice:'v'}},authoredEdits:{a:1},disabled:['d'],backgrounds:{0:'data:x'},used:{a:1},questionLog:{q:{tries:2}},analytics:{'0-0-0':{encounters:3}},review:{a:1},missions:{a:1},daily:{d:1},buildings:{b:1},equipment:['hat'],costume:'wizard',color:'#000000'}}));
 L.setItem('moon.mystery-rescue.v1',JSON.stringify({schema:1,lessons:[{id:'L1',name:'Class set',config:{rounds:5}}],active:'L1',rotations:{L1:{seen:['a']}},questionRotations:{L1:{q:1}},session:{lessonId:'L1',phase:'playing',rescued:['owl'],history:[{correct:true}],teamScores:[3]}}));
 L.setItem('moon.mystery-rescue.v1.draft',JSON.stringify({id:'L1',name:'draft'}));
 L.setItem('catcher-settings',JSON.stringify({group:'short-a',pin:'1234',media:{}}));L.setItem('catcher-presets',JSON.stringify({Mon:{group:'short-a'}}));
 w.sessionStorage.setItem('catcher-tutorial','1');
 L.setItem('moon-sentence-bridge-v1',JSON.stringify({schema:1,config:{min:3,max:10,auto:true,bank:true,review:true,voice:''},profiles:{'explorer-1':{level:'beginner',total:9,correct:7}},decks:{k:['a']},custom:null,bankRevision:2,lastProfile:'explorer-2',lastName:'Minji',privacyRevision:1}));
 L.setItem('moon-piano-parade-v1',JSON.stringify({speed:60,labels:false,sound:false,volume:20,best:{moon:{score:900,accuracy:98}}}));
 L.setItem('little-word-garden-session-v1','{}');L.setItem('little-word-garden-session-v1-enabled','true');L.setItem('little-word-garden-categories-v1','{}');
 L.setItem('silly-story-drafts-v1',JSON.stringify({version:1,lastKey:'school:beginner',drafts:{'school:beginner':{words:{a:'zebra'}}},generation:4,cleared:{}}));L.setItem('silly-config','{}');
 L.setItem('studio-teacher-auth-v1','{"v":1}');w.sessionStorage.setItem('studio-teacher-session-v1','{"until":1}');return w}
let w=seeded();const before=new Set(w.localStorage._m.keys());const rows=R.resetAll(w);
assert.deepEqual(rows.map(r=>[r.id,r.status]),[['mathquest','cleared'],['mystery-rescue','cleared'],['letter-catcher','cleared'],['sentence-bridge','cleared'],['piano','cleared'],['word-garden','cleared'],['story-builder','cleared']]);
before.delete('little-word-garden-session-v1');before.delete('little-word-garden-session-v1-enabled');before.add('studio-next-student-v1');
assert.deepEqual(new Set(w.localStorage._m.keys()),before,'only the Garden saved game is deleted; mixed keys are rewritten; the counter for open tabs is added');
assert.deepEqual([...w.sessionStorage._m.keys()],['studio-teacher-session-v1'],'only catcher-tutorial leaves sessionStorage; login session kept');
const J=k=>JSON.parse(w.localStorage.getItem(k));
let mq=J('mq-v1');for(const k of R.MQ_TOP)assert(!(k in mq),'mq '+k);for(const k of R.MQ_EXPANSION)assert(!(k in mq.expansion),'mq expansion.'+k);
assert.deepEqual([mq.lang,mq.d,mq.count,mq.penalty,mq.free,mq.notes,mq.narrator],['ko',2,10,'hint',false,'unit 3','Pip']);
assert.deepEqual(mq.custom,{'0-0-0':[{uid:'t1'}]});assert.deepEqual(mq.settingsVersions,{Kim:{d:2}});assert.deepEqual(mq.learning,{disabled:['main-0-1']});assert.deepEqual(mq.accessibility,{representation:'described'});
assert.deepEqual(Object.keys(mq.expansion).sort(),['authoredEdits','backgrounds','companions','custom','disabled','settings']);assert.equal(mq.storySettings.count,3);
let m=J('moon.mystery-rescue.v1');assert.equal(m.session,null);assert.deepEqual([m.rotations,m.questionRotations],[{},{}]);assert.equal(m.lessons[0].name,'Class set');assert.equal(m.active,'L1');
assert.equal(w.localStorage.getItem('moon.mystery-rescue.v1.draft'),JSON.stringify({id:'L1',name:'draft'}));
assert.equal(w.localStorage.getItem('catcher-settings'),JSON.stringify({group:'short-a',pin:'1234',media:{}}));assert(w.localStorage.getItem('catcher-presets').includes('Mon'));
let sb=J('moon-sentence-bridge-v1');assert.deepEqual([sb.profiles,sb.decks,sb.lastProfile,'lastName' in sb],[{},{},'explorer-1',false]);assert.equal(sb.config.max,10);assert.equal(sb.bankRevision,2);
let story=J('silly-story-drafts-v1');assert.deepEqual([story.drafts,story.lastKey,story.generation],[{},'',5]);
let p=J('moon-piano-parade-v1');assert.deepEqual(p.best,{});assert.deepEqual([p.speed,p.labels,p.sound,p.volume],[60,false,false,20]);
assert.equal(w.localStorage.getItem('studio-teacher-auth-v1'),'{"v":1}');
// Second press: nothing left; empty device: nothing saved.
assert.deepEqual(R.resetAll(w).map(r=>r.status),Array(7).fill('nothing'));
assert.deepEqual(R.resetAll({localStorage:mem(),sessionStorage:mem()}).map(r=>r.status),Array(7).fill('nothing'));
// Honest failures: unreadable mixed save left unchanged; write refused; storage blocked.
w=seeded();w.localStorage.setItem('mq-v1','{broken');const set=w.localStorage.setItem;w.localStorage.setItem=(k,v)=>{if(k==='moon-piano-parade-v1')throw new Error('QuotaExceededError');set(k,v)};
let res=R.resetAll(w);assert.equal(res[0].status,'failed');assert.match(res[0].reason,/left unchanged/);assert.equal(w.localStorage.getItem('mq-v1'),'{broken');
assert.equal(res[4].status,'failed');assert.match(res[4].reason,/Quota/);assert.equal(res[1].status,'cleared');
const blocked={};Object.defineProperty(blocked,'localStorage',{get(){throw new Error('SecurityError')}});Object.defineProperty(blocked,'sessionStorage',{get(){throw new Error('SecurityError')}});
assert(R.resetAll(blocked).every(r=>r.status==='failed'&&r.reason==='storage unavailable'));

// 4. MathQuest in the actual app (VM fixture from mathquest-improvements.test.cjs, with a DOM factory
//    rich enough for the login dialog): gating, Next student, legacy save compatibility.
const fixtureSrc=fs.readFileSync('tests/mathquest-improvements.test.cjs','utf8');let fixture=fixtureSrc.slice(0,fixtureSrc.indexOf("run('S.sound"));
assert(fixture.includes("createElement:()=>el('new')")&&fixture.includes('const store={};'));
function mqApp(seed){
 const fx=fixture.replace('const store={};','const store=SEED;').replace("createElement:()=>el('new')",'createElement:fake').replace("const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');","const vm=require('vm');")
  .replace('Object.assign(context,context.window);',"Object.assign(context,context.window);Object.assign(context,{crypto:CRYPTO,TextEncoder,btoa:s=>Buffer.from(s,'binary').toString('base64')});");
 const fake=t=>({tagName:t,children:[],attrs:{},style:{},className:'',textContent:'',parentNode:null,setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},addEventListener(){},appendChild(c){c.parentNode=this;this.children.push(c);return c},removeChild(c){this.children=this.children.filter(x=>x!==c);c.parentNode=null},querySelector(){return null},focus(){},showModal(){this.open=true},close(){this.open=false}});
 return new Function('require','fs','SEED','fake','CRYPTO',fx+`;for(const f of ['accessibility','teacher-auth','student-reset','teacher-gate'])vm.runInContext(fs.readFileSync('dist/mathquest/'+f+'.js','utf8'),context);context.__dialogs=()=>0;return {run,store,el,context};`)(require,fs,seed,fake,crypto.webcrypto);
}
// Legacy V1 prototype save (before expansion/story/gradual existed) still loads.
const legacy={gold:340,xp:420,done:{'0-0':true,'0-1':true},stats:{'0-0':[3,4]},miss:[{w:0,l:0}],plots:{12:'🏡',3:'🌷'},used:{'0-0':[1]},d:1,lang:'ko',count:10,penalty:'hint',free:false};
const app=mqApp({'mq-v1':JSON.stringify(legacy)});const run=app.run;
assert.deepEqual([run('S.gold'),run('Object.keys(S.done).length'),run('S.lang'),run('S.count'),run('S.story.current'),run('typeof S.expansion.settings')],[340,2,'ko',10,0,'object']);
// Gate: locked -> settings() never renders the workshop; a login dialog is shown instead.
run('home()');run('settings()');assert(!app.el('main').innerHTML.includes('TEACHER WORKSHOP'),'locked: workshop hidden');assert(!app.el('main').innerHTML.includes('mqTeacherSession'));
assert.equal(run('StudioTeacherAuth.isUnlocked()'),false);
// Unlock (core API, as the dialog would) -> workshop + session panel.
assert.ok((await run("StudioTeacherAuth._createLogin('teacher1','secret12')")).ok);
run('settings()');let html=app.el('main').innerHTML;assert(html.includes('TEACHER WORKSHOP')&&html.includes('id="mqTeacherSession"')&&html.includes('mqNextStudentAsk()')&&html.includes('mqTeacherLock()'));
assert(html.includes('다음 학생'),'Korean UI when S.lang is ko');
// Customize teacher data, earn progress, then Next student.
run(`S.custom={'0-0-0':[{uid:'teacher-1'}]};S.settingsVersions={Monday:{d:1}};S.notes='unit';S.learning.disabled=['main-0-1'];S.learning.seen={x:true};S.accessibility.representation='described';S.accessibility.evidence.visual.responses=7;S.expansion.settings.timer=30;S.expansion.custom=[{uid:'c1'}];S.expansion.companions={0:{voice:'v'}};S.expansion.analytics={'0-0-0':{encounters:4}};S.expansion.questionLog={q:{tries:1}};S.expansion.buildings={b:1};S.expansion.costume='wizard';S.story.current=5;S.gradual={version:1,skills:{k:{band:2}}};S.overworld.positions={0:{x:50}};S.guardians={0:true};S.resources.wood=9;S.storySettings.count=3;save()`);
const r=run('mqNextStudentReset()');assert.equal(r.ok,true);assert(r.cleared.includes('gold')&&r.cleared.includes('expansion.analytics')&&r.cleared.includes('learning.seen'));
const fresh=mqApp({'mq-v1':JSON.stringify({storySettings:{enabled:true,count:3,readAloud:false}})});fresh.run('home()');run('home()');
const storyShape="JSON.stringify([S.story.current,S.story.finished,S.story.choices,Object.values(S.story.entries).every(e=>e.phase==='read'&&e.count===0&&!e.rewarded)])";assert.equal(run(storyShape),fresh.run(storyShape),'story restarts');
for(const k of ['gold','xp','done','used','stats','miss','plots','guardians','resources','inventory','bankUsed','gradual'])assert.deepEqual(run('JSON.stringify(S.'+k+')'),fresh.run('JSON.stringify(S.'+k+')'),'reset '+k+' equals a fresh device');
for(const k of ['used','questionLog','analytics','review','missions','daily','buildings','equipment','costume','color'])assert.deepEqual(run('JSON.stringify(S.expansion.'+k+')'),fresh.run('JSON.stringify(S.expansion.'+k+')'),'reset expansion.'+k);
assert.equal(run('JSON.stringify(S.overworld.positions)'),'{}');assert.equal(run('JSON.stringify(S.learning.seen)'),'{}');assert.equal(run('S.accessibility.evidence.visual.responses'),0);
assert.deepEqual(JSON.parse(run(`JSON.stringify([S.lang,S.d,S.count,S.penalty,S.free,S.notes,S.custom,S.settingsVersions,S.learning.disabled,S.accessibility.representation,S.expansion.settings.timer,S.expansion.custom,S.expansion.companions,S.storySettings.count])`)),['ko',1,10,'hint',false,'unit',{'0-0-0':[{uid:'teacher-1'}]},{Monday:{d:1}},['main-0-1'],'described',30,[{uid:'c1'}],{0:{voice:'v'}},3]);
const saved=JSON.parse(app.store['mq-v1']);assert.equal(saved.gold,100);assert.deepEqual(saved.done,{});assert.equal(saved.lang,'ko');assert.deepEqual(saved.custom,{'0-0-0':[{uid:'teacher-1'}]});
// The saved, reset game reloads cleanly.
const reloaded=mqApp({'mq-v1':app.store['mq-v1']});assert.deepEqual([reloaded.run('S.gold'),reloaded.run('S.lang'),reloaded.run('S.story.current'),reloaded.run('Object.keys(S.done).length')],[100,'ko',0,0]);reloaded.run('home();record();village()');
// UI path: confirm -> status message; storage failure is reported, not hidden.
run('settings();mqNextStudentRun()');assert(app.el('toast').textContent.includes('다음 학생'));assert.equal(run('StudioTeacherAuth.isUnlocked()'),false,'Next student locks the teacher area');await run("StudioTeacherAuth._verify('teacher1','secret12')");
run(`localStorage.setItem=()=>{throw new Error('QuotaExceededError')}`);const bad=run('mqNextStudentReset()');assert.equal(bad.ok,false);assert.match(bad.reason,/did not keep/);
run('S.lang="en";settings();mqNextStudentRun()');assert(app.el('mqNextStatus').textContent.includes('NOT fully cleared'));
// Lock -> the teacher area needs the login again.
run('mqTeacherLock()');assert.equal(run('StudioTeacherAuth.isUnlocked()'),false);run('settings()');assert(!app.el('main').innerHTML.includes('TEACHER WORKSHOP'));
// Next student while the session has expired asks for the login instead of clearing.
const app2=mqApp({'mq-v1':JSON.stringify(legacy)});await app2.run("StudioTeacherAuth._createLogin('teacher1','secret12')");app2.run('StudioTeacherAuth.lock();mqNextStudentRun()');assert.equal(app2.run('S.gold'),340,'no reset without login');
console.log('PASS teacher-auth hub: gating, per-game Next student, homepage key list, legacy saves');
})().catch(e=>{console.error(e);process.exit(1)});
