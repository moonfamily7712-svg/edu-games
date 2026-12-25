'use strict';
// Teacher login gate, old-PIN migration and "Next student" for Little Letter Catcher. Drives the shipped dist/app.js and
// dist/teacher-auth.js in the check-rounds.cjs VM harness with a small fake DOM for the login dialog. Not a browser test.
const fs=require('node:fs'),assert=require('node:assert/strict');
let prefix=fs.readFileSync('check-rounds.cjs','utf8').split('(async()=>')[0];
const swap=(a,b)=>{assert(prefix.includes(a),'harness anchor missing: '+a);prefix=prefix.replace(a,b)};
swap('function harness(){','function harness(seed={},extra={}){');
swap("localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:()=>null,setItem(){}}",
 "localStorage:{m:new Map(Object.entries(seed)),deny:false,getItem(k){return this.m.has(k)?this.m.get(k):null},setItem(k,v){if(this.deny)throw new Error('denied');this.m.set(k,String(v))},removeItem(k){if(this.deny)throw new Error('denied');this.m.delete(k)}},sessionStorage:{m:new Map(),deny:false,getItem(k){return this.m.has(k)?this.m.get(k):null},setItem(k,v){this.m.set(k,String(v))},removeItem(k){if(this.deny)return;this.m.delete(k)}}");
swap('window:{speechSynthesis:speech,addEventListener(){}},','speechSynthesis:speech,addEventListener(){},');
swap('vm.createContext(c);','c.window=c;Object.assign(c.document,extra.document||{});delete extra.document;Object.assign(c,extra);vm.createContext(c);');
swap("for(const f of ['audio-player.js',","for(const f of ['teacher-auth.js','audio-player.js',");
swap('return {run,advance,node,','return {c,run,advance,node,');
const harness=new Function('require',prefix+';return harness;')(require);
const AUTH='studio-teacher-auth-v1';
function find(root,pred,out=[]){for(const c of root.children||[]){if(pred(c))out.push(c);find(c,pred,out)}return out}
function mk(tag){const e={tagName:tag.toUpperCase(),children:[],attrs:{},style:{},textContent:'',value:'',className:'',showModal(){this.open=true},close(){this.open=false},focus(){}};
 e.setAttribute=(k,v)=>{e.attrs[k]=String(v)};e.getAttribute=k=>e.attrs[k]??null;e.addEventListener=(t,f)=>{(e._l=e._l||{})[t]=[...(e._l[t]||[]),f]};e.appendChild=n=>{e.children.push(n);n.parentNode=e;return n};e.removeChild=n=>{e.children=e.children.filter(x=>x!==n);n.parentNode=null;return n};
 e.querySelector=sel=>find(e,sel.startsWith('.')?x=>String(x.className).split(' ').includes(sel.slice(1)):x=>x.tagName===sel.toUpperCase())[0]||null;return e}
const NUM={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19};
function setup(seed){const body=mk('body'),h=harness(seed,{document:{createElement:mk,body,head:mk('head'),getElementById:()=>null},crypto:globalThis.crypto,TextEncoder,btoa});
 const ui={dialog:()=>body.children.find(x=>x.tagName==='DIALOG'),title:()=>find(ui.dialog(),x=>x.tagName==='H2')[0].textContent,err:()=>ui.dialog().querySelector('.sta-err').textContent,
  input:n=>find(ui.dialog(),x=>x.tagName==='INPUT'&&x.attrs.name===n)[0],answer:()=>{const [a,b]=find(ui.dialog(),x=>x.tagName==='LABEL')[0].textContent.split(' times ').map(w=>NUM[w]??(w.includes('-')?{twenty:20}[w.split('-')[0]]+NUM[w.split('-')[1]]:{twenty:20}[w]));return a*b},
  press:text=>{const b=find(ui.dialog(),x=>x.tagName==='BUTTON'&&x.textContent===text)[0];assert(b,'button '+text);for(const f of (b._l||{}).click||[])f({preventDefault(){}})}};
 const settingsOpen=()=>h.node('#modal').open&&String(h.node('#modalBody').innerHTML).includes('Make it their kind of adventure');
 return {h,ui,settingsOpen,ls:k=>h.c.localStorage.m.get(k),ss:h.c.sessionStorage}}
async function until(fn,what){const t=Date.now();while(!fn()){if(Date.now()-t>15000)throw Error('timeout: '+what);await new Promise(r=>setTimeout(r,10))}}
const pass=[];
(async()=>{
// 1. Fresh device, no old PIN: the adult check comes first; cancel or wrong answer keeps settings closed.
{const {h,ui,settingsOpen,ls}=setup();h.node('#teacher').onclick();assert(!settingsOpen(),'settings closed before login');assert.equal(ui.title(),'Grown-ups only');
 ui.press('Cancel');assert(!ui.dialog());assert(!settingsOpen());assert(!ls(AUTH));
 h.node('#teacher').onclick();ui.input('adult').value='0';ui.press('Continue');assert.equal(ui.title(),'Grown-ups only');assert(ui.err().includes('not right'));
 ui.input('adult').value=String(ui.answer());ui.press('Continue');assert.equal(ui.title(),'Create the teacher login');
 ui.input('id').value='ms-lee';ui.input('pw').value='meadow7';ui.input('pw2').value='meadow7';ui.press('Create login');await until(settingsOpen,'settings after create');
 assert(!ls(AUTH).includes('meadow7'),'password not stored');assert(!String(h.node('#modalBody').innerHTML).includes('teacher PIN'),'old PIN field removed');
 h.node('#lockTeacher').onclick();assert.equal(h.node('#modal').open,false,'lock closes the teacher area');assert.equal(h.run('StudioTeacherAuth.isUnlocked()'),false);
 h.node('#teacher').onclick();assert.equal(ui.title(),'Teacher login');ui.input('id').value='ms-lee';ui.input('pw').value='nope123';ui.press('Log in');await until(()=>ui.err(),'wrong pw');assert(!settingsOpen());
 ui.input('pw').value='meadow7';ui.press('Log in');await until(settingsOpen,'settings after login');
 pass.push('gate: adult check, create, lock, wrong/right password');}

// 2. Existing teacher with an old PIN: the PIN is asked once, a login is created, then the PIN is removed everywhere.
{const media={cat:{audio:'data:audio/webm;base64,AAAA'}},seed={'catcher-settings':JSON.stringify({pin:'4321',group:'vowela',custom:'zip',goal:7,media}),'catcher-presets':JSON.stringify({'Class A':{pin:'4321',group:'familyat',goal:4}})};
 const {h,ui,settingsOpen,ls}=setup(seed);h.node('#teacher').onclick();assert.equal(ui.title(),'Enter your old PIN');
 ui.input('pin').value='1111';ui.press('Continue');assert(ui.err().includes('not right'));assert(!settingsOpen());assert(JSON.parse(ls('catcher-settings')).pin,'wrong PIN changes nothing');
 ui.input('pin').value='4321';ui.press('Continue');assert.equal(ui.title(),'Create the teacher login');
 ui.input('id').value='ms-lee';ui.input('pw').value='meadow7';ui.input('pw2').value='meadow7';ui.press('Create login');await until(settingsOpen,'settings after migration');
 const s=JSON.parse(ls('catcher-settings')),p=JSON.parse(ls('catcher-presets'));
 assert(!('pin' in s),'old PIN removed from settings');assert(!('pin' in p['Class A']),'old PIN removed from saved setups');
 assert.equal(s.group,'vowela');assert.equal(s.custom,'zip');assert.equal(s.goal,7);assert.deepEqual(s.media,media);assert.equal(p['Class A'].group,'familyat');
 h.node('#lockTeacher').onclick();h.node('#teacher').onclick();assert.equal(ui.title(),'Teacher login','after migration the PIN is no longer offered');
 // Saving settings and setups never writes a PIN back.
 ui.input('id').value='ms-lee';ui.input('pw').value='meadow7';ui.press('Log in');await until(settingsOpen,'relogin');
 assert(!/\bpin\b/.test(fs.readFileSync('dist/app.js','utf8').match(/const defaults=\{[^}]*\}/)[0]),'no PIN default');
 pass.push('legacy PIN migration keeps settings/setups/media');}

// 3. Next student: confirm in page, clears only the student key, resets the game, keeps all teacher data.
{const seed={'catcher-settings':JSON.stringify({group:'vowela',goal:7}),'catcher-presets':JSON.stringify({'Class A':{group:'familyat'}})};
 const {h,ui,settingsOpen,ls,ss}=setup(seed);await h.run("StudioTeacherAuth._createLogin('ms-lee','meadow7')");const auth=ls(AUTH);
 h.run("start('guided');score=30;completed=['cat','hat'];attempts={cat:2};rememberTutorial()");h.node('#playerName').value='Star finder';assert(ss.m.has('catcher-tutorial'));
 h.node('#teacher').onclick();assert(settingsOpen());assert(h.run('paused'),'game pauses behind the teacher area');
 h.node('#nextStudentConfirm').hidden=true;h.node('#nextStudent').onclick();assert.equal(h.node('#nextStudentConfirm').hidden,false,'in-page confirmation');assert(ss.m.has('catcher-tutorial'),'nothing cleared before confirming');
 h.node('#cancelNextStudent').onclick();assert.equal(h.node('#nextStudentConfirm').hidden,true);assert.equal(h.run('score'),30);
 h.node('#nextStudent').onclick();h.node('#confirmNextStudent').onclick();
 assert(!ss.m.has('catcher-tutorial'),'student key cleared');assert.equal(h.run('hasSeenTutorial()'),false);
 assert.equal(h.run('running'),false);assert.equal(h.run('score'),0);assert.equal(h.run('completed.length'),0);assert.equal(h.run('Object.keys(attempts).length'),0);assert.equal(h.node('#playerName').value,'Little explorer');assert.equal(h.node('#welcome').hidden,false);assert.equal(h.node('#game').hidden,true);
 assert.equal(ls('catcher-settings'),seed['catcher-settings'],'settings untouched');assert.equal(ls('catcher-presets'),seed['catcher-presets'],'setups untouched');assert.equal(ls(AUTH),auth,'login kept');
 assert(h.node('#message').textContent.startsWith('Ready for the next student'));assert.equal(h.run('StudioTeacherAuth.isUnlocked()'),false,'Next student locks the teacher area');assert(!settingsOpen());
 await h.run("StudioTeacherAuth._verify('ms-lee','meadow7')");h.node('#teacher').onclick();
 // Honest failure when the browser does not delete the key.
 h.run('rememberTutorial()');ss.deny=true;h.node('#nextStudent').onclick();h.node('#confirmNextStudent').onclick();
 assert(h.node('#classroomStatus').textContent.includes('did not confirm deleting'),'failure is reported');assert(h.node('#classroomStatus').textContent.includes('catcher-tutorial'));assert(!h.node('#classroomStatus').textContent.startsWith('Ready'));
 pass.push('next student: confirm, clears catcher-tutorial + in-memory game, keeps teacher data, honest failure');}
console.log('PASS Letter Catcher teacher auth: '+pass.join('; '));
})().catch(e=>{console.error(e);process.exit(1)});
