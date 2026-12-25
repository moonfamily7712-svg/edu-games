'use strict';
// Teacher login gate + "Next student" for Sentence Bridge. Drives the shipped dist/app.js and dist/teacher-auth.js
// in the check-game.cjs VM harness with a small fake DOM for the login dialog. Not a browser test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),E=require('./dist/engine.js');
const bank=E.validateBank(JSON.parse(fs.readFileSync('dist/bank.json')));
const base=fs.readFileSync('check-game.cjs','utf8');
const helper=base.slice(base.indexOf('function harness('),base.indexOf('function solve('));
const makeHarness=new Function('fs','vm','bank',helper+';return harness;')(fs,vm,bank);
const KEY='moon-sentence-bridge-v1',AUTH='studio-teacher-auth-v1';
function find(root,pred,out=[]){for(const c of root.children||[]){if(pred(c))out.push(c);find(c,pred,out)}return out}
function augment(e){e.attrs={};e.setAttribute=(k,v)=>{e.attrs[k]=String(v)};e.getAttribute=k=>e.attrs[k]??null;e.addEventListener=(t,f)=>{(e._l=e._l||{})[t]=[...((e._l||{})[t]||[]),f]};e.appendChild=n=>{e.children.push(n);n.parentNode=e;return n};e.removeChild=n=>{e.children=e.children.filter(x=>x!==n);n.parentNode=null;return n};e.querySelector=sel=>find(e,sel.startsWith('.')?x=>String(x.className||'').split(' ').includes(sel.slice(1)):x=>x.tagName===sel.toUpperCase())[0]||null;return e}
async function setup(storage){const h=makeHarness(storage);const doc=h.c.document,orig=doc.createElement;doc.createElement=t=>augment(orig(t));doc.body=doc.createElement('body');doc.head=doc.createElement('head');await h.flush();
 const ui={dialog:()=>doc.body.children.find(x=>x.tagName==='DIALOG'),title:()=>find(ui.dialog(),x=>x.tagName==='H2')[0].textContent,err:()=>ui.dialog().querySelector('.sta-err').textContent,
  input:name=>find(ui.dialog(),x=>x.tagName==='INPUT'&&x.attrs.name===name)[0],label:name=>find(ui.dialog(),x=>x.tagName==='LABEL'&&x.attrs.for==='sta_'+name)[0].textContent,
  press:text=>{const b=find(ui.dialog(),x=>x.tagName==='BUTTON'&&x.textContent===text)[0];assert(b,'button '+text);for(const f of (b._l||{}).click||[])f({preventDefault(){}})}};
 return {h,ui,stored:()=>JSON.parse(h.storage.get(KEY)||'null')}}
async function until(fn,what){const t=Date.now();while(!fn()){if(Date.now()-t>15000)throw Error('timeout: '+what);await new Promise(r=>setTimeout(r,10))}}
const seeded=()=>[[KEY,JSON.stringify({schema:1,bankRevision:2,privacyRevision:1,config:{min:4,max:9,auto:false,bank:true,review:true,voice:''},profiles:{'explorer-1':{level:'intermediate',length:5,total:12,correct:9,placed:true},'explorer-2':{level:'advanced',length:7,total:6,correct:5,placed:true}},decks:{'beginner-4':['b010']},lastProfile:'explorer-2',custom:null})]];
const pass=[];
(async()=>{
// 1. First use: the teacher area stays closed until an adult check and a new login; cancel and wrong answers keep it closed.
{const {h,ui}=await setup();h.nodes.get('teacher').click();
 assert.equal(h.nodes.get('settings').open,undefined,'settings stay closed before login');assert.equal(ui.title(),'어른만','adult check first');
 ui.press('취소');assert(!ui.dialog(),'cancel closes the login');assert(!h.nodes.get('settings').open);assert(!h.storage.has(AUTH));
 h.nodes.get('teacher').click();ui.input('adult').value='1';ui.press('계속');assert.equal(ui.title(),'어른만');assert(ui.err().includes('맞지 않'),'wrong adult answer is refused');assert(!h.nodes.get('settings').open);
 const [a,b]=ui.label('adult').match(/\d+/g).map(Number);ui.input('adult').value=String(a*b);ui.press('계속');assert.equal(ui.title(),'교사 로그인 만들기');
 ui.input('id').value='ms-kim';ui.input('pw').value='garden42';ui.input('pw2').value='garden43';ui.press('로그인 만들기');assert(ui.err().includes('다릅니다'));assert(!h.nodes.get('settings').open);
 ui.input('pw2').value='garden42';ui.press('로그인 만들기');await until(()=>h.nodes.get('settings').open,'settings open');
 const rec=JSON.parse(h.c.localStorage.getItem(AUTH)||h.storage.get(AUTH)||'null');assert(rec&&rec.hash&&rec.salt,'login saved as salted hash');assert(!JSON.stringify(rec).includes('garden42'),'password never stored');
 // Lock closes the area; reopening needs the password; a wrong password keeps it closed.
 h.nodes.get('lockTeacher').click();assert.equal(h.nodes.get('settings').open,false,'lock closes settings');assert.equal(h.run('StudioTeacherAuth.isUnlocked()'),false);
 h.nodes.get('teacher').click();assert.equal(ui.title(),'교사 로그인');assert(!h.nodes.get('settings').open);
 ui.input('id').value='ms-kim';ui.input('pw').value='wrong-pw';ui.press('로그인');await until(()=>ui.err(),'wrong password message');assert(ui.err().includes('맞지 않'));assert(!h.nodes.get('settings').open);
 ui.input('pw').value='garden42';ui.press('로그인');await until(()=>h.nodes.get('settings').open,'reopen after login');
 // Export/import/delete/review all live inside the settings dialog, whose only opener is the gated Teacher button.
 assert(!/\$\('teacher'\)\.onclick=settings/.test(fs.readFileSync('dist/app.js','utf8')),'teacher button no longer opens settings directly');
 assert.equal((fs.readFileSync('dist/app.js','utf8').match(/(?<!function )\bsettings\(\)/g)||[]).length,1,'settings() is called only from the gate callback');
 pass.push('gate: adult check, create, lock, wrong/right password');}

// 2. Next student clears only the selected explorer slot after an in-page confirmation; teacher data is kept.
{const {h,ui,stored}=await setup(seeded());await h.run("StudioTeacherAuth._createLogin('ms-kim','garden42')");const auth=h.storage.get(AUTH);
 h.nodes.get('learnerName').value='explorer-2';h.run("startPractice('advanced',7)");h.nodes.get('translation').value='나만의 답';h.run('finishAnswer()');assert(h.run('session.results.length===1'));
 h.nodes.get('teacher').click();assert(h.nodes.get('settings').open);h.nodes.get('nextStudentConfirm').hidden=true;
 h.nodes.get('nextStudent').click();assert.equal(h.nodes.get('nextStudentConfirm').hidden,false,'confirmation shown in page');assert(h.nodes.get('nextStudentText').textContent.includes('탐험가 2'));
 assert(stored().profiles['explorer-2'],'nothing deleted before confirming');h.nodes.get('cancelNextStudent').click();assert.equal(h.nodes.get('nextStudentConfirm').hidden,true);assert(stored().profiles['explorer-2']);
 const before=stored();h.nodes.get('nextStudent').click();h.nodes.get('confirmNextSlot').click();const after=stored();
 assert(!after.profiles['explorer-2'],'selected slot cleared in storage');assert.deepEqual(after.profiles['explorer-1'],before.profiles['explorer-1'],'other slots kept');
 assert.deepEqual(after.config,before.config,'teacher settings kept');assert.deepEqual(after.decks,before.decks);assert.equal(h.storage.get(AUTH),auth,'teacher login kept');
 assert.equal(h.run('session'),null,'typed answers of the current practice are dropped');assert(h.nodes.get('savedSummary').textContent.includes('준비가 끝났어요'));assert.equal(h.nodes.get('settings').open,false);assert.equal(h.run('StudioTeacherAuth.isUnlocked()'),false,'Next student locks the teacher area');
 await h.run("StudioTeacherAuth._verify('ms-kim','garden42')");h.nodes.get('teacher').click();
 // Clear all slots: every profile and deck goes; settings and login remain.
 h.nodes.get('nextStudent').click();h.nodes.get('confirmNextAll').click();const all=stored();assert.deepEqual(all.profiles,{});assert.deepEqual(all.decks,{});assert.deepEqual(all.config,before.config);assert.equal(h.storage.get(AUTH),auth);
 assert.equal(h.run('StudioTeacherAuth.isUnlocked()'),false);
 pass.push('next student: confirm, slot-only, all slots, keeps settings/login');}

// 3. Honest failure: when the browser refuses to save, the message says progress may come back.
{const {h,stored}=await setup(seeded());await h.run("StudioTeacherAuth._createLogin('ms-kim','garden42')");h.nodes.get('learnerName').value='explorer-1';h.nodes.get('teacher').click();
 h.run("localStorage.setItem=()=>{throw Error('quota')}");h.nodes.get('nextStudent').click();h.nodes.get('confirmNextSlot').click();
 assert(h.nodes.get('classroomStatus').textContent.includes('확인하지 못했어요'),'failure reported');assert(!h.nodes.get('classroomStatus').textContent.includes('비웠어요'));assert(stored().profiles['explorer-1'],'storage really still holds it');
 h.nodes.get('deleteProfile').click();assert(h.nodes.get('settingsNotice').textContent.includes('확인하지 못했어요'),'existing delete button is honest too');
 pass.push('honest failure');}
console.log('PASS Sentence Bridge teacher auth: '+pass.join('; '));
})().catch(e=>{console.error(e);process.exit(1)});
