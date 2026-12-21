'use strict';
// Teacher login gate, Lock teacher area and Next student (owner request 2026-12-21; closes the Garden side of the
// adult-gate gap). Uses the full-app VM harness from check-skill-options.cjs with the real teacher-auth.js. Not a browser.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
let source=fs.readFileSync('check-skill-options.cjs','utf8').split('let h=harness();assert')[0];
source=source.replace("storage=new Map(saved?[['little-word-garden-categories-v1',JSON.stringify(saved)]]:[])","storage=saved instanceof Map?new Map(saved):new Map(saved?[['little-word-garden-categories-v1',JSON.stringify(saved)]]:[])");
source=source.replace('focus(){}','focus(){doc.activeElement=this;}');
source=source.replace("setItem:(k,v)=>storage.set(k,v)","setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)");
const html=fs.readFileSync('dist/index.html','utf8');
// The shipped copy is byte-identical to the studio module and loads right after the speech guard.
assert.equal(fs.readFileSync('dist/teacher-auth.js','utf8'),fs.readFileSync(path.join(__dirname,'../../../studio/shared/teacher-auth.js'),'utf8'),'dist/teacher-auth.js matches studio/shared/teacher-auth.js');
const tags=[...html.matchAll(/<script\b[^>]*>/gi)].map(m=>m[0]);
assert.match(tags[0],/src="\.\/speech-safety\.js"/);assert.match(tags[1],/src="\.\/teacher-auth\.js"/);
assert.equal(tags.filter(t=>/teacher-auth\.js/.test(t)).length,1);
assert(tags.indexOf('<script src="assets/teacher-access.js">')>tags.indexOf('<script src="assets/session-resume.js">'),'gate is installed after every teacher-button wrapper');
const run=vm.runInNewContext(source+String.raw`
(async()=>{
const key='little-word-garden-session-v1',pref=key+'-enabled',cats='little-word-garden-categories-v1',fx='little-word-garden-effects-v1',decks='little-word-garden-shuffled-decks-v1';
const yes=h=>{assert(h.nodes.get('gardenConfirm').open,'in-page confirmation is open');h.nodes.get('gardenConfirmYes').click();};
const no=h=>{assert(h.nodes.get('gardenConfirm').open);h.nodes.get('gardenConfirmNo').click();};
const A=h=>h.c.window.StudioTeacherAuth;
// Browser globals the login module reads at call time (the VM harness window lacks them).
const baseHarness=harness;harness=(...a)=>{const h=baseHarness(...a);Object.assign(h.c.window,{btoa,TextEncoder,crypto:webcrypto});return h;};
const authDialog=h=>h.c.document.body.children.filter(n=>n.tagName==='DIALOG'&&n.className==='sta-dialog').at(-1);

// 1. Locked: no entry opens Teacher settings; the grown-up check (first-time setup) appears instead.
{let h=harness();assert.equal(A(h).isSetUp(),false);
 h.nodes.get('teacher').click();assert(!h.nodes.get('teacherDialog').open,'header button is gated');assert(authDialog(h)?.open,'login/setup dialog opened');
 let m=harness();m.flush();assert(m.nodes.get('modeDialog').open);m.nodes.get('modeTeacher').click();
 assert(!m.nodes.get('teacherDialog').open,'mode-menu button is gated');assert(m.nodes.get('modeDialog').open,'the child stays on the mode menu; nothing was reset');}

// 2. Real login: create, lock, wrong password, log in again.
{let h=harness();const auth=A(h);
 assert.equal((await auth._createLogin('Room 4 teacher','garden-pw')).ok,true);assert(auth.isUnlocked());
 h.nodes.get('teacher').click();assert(h.nodes.get('teacherDialog').open,'opens after login');
 assert.equal(h.nodes.get('teacherAccessStatus').textContent,'');
 h.nodes.get('lockTeacher').click();assert(!h.nodes.get('teacherDialog').open);assert(!auth.isUnlocked());assert.match(h.nodes.get('guide').textContent,/Teacher area locked/);
 h.nodes.get('teacher').click();assert(!h.nodes.get('teacherDialog').open,'locked again');
 assert.equal((await auth._verify('Room 4 teacher','nope')).ok,false);assert(!auth.isUnlocked());
 assert.equal((await auth._verify('room 4 TEACHER','garden-pw')).ok,true);
 h.nodes.get('chooseMode').click();h.nodes.get('modeTeacher').click();assert(h.nodes.get('teacherDialog').open,'mode-menu entry opens after login');
 // Expired while open: the next click inside the window is stopped and the window closes.
 auth.lock();let stopped=0;const ev={preventDefault(){stopped++},stopImmediatePropagation(){stopped++}};
 for(const f of h.nodes.get('teacherDialog').listeners.click)f(ev);assert.equal(stopped,2);assert(!h.nodes.get('teacherDialog').open);assert.match(h.nodes.get('guide').textContent,/locked itself/);
 // The password is never stored in the clear.
 assert(![...h.storage.values()].some(v=>String(v).includes('garden-pw')));}

// 3. Next student clears only per-student progress and keeps teacher settings.
{let h=harness();h.unlockTeacher();
 h.nodes.get('teacher').click();h.nodes.get('save').click();assert(h.storage.has(cats),'teacher categories saved');
 h.storage.set(fx,'off');
 h.nodes.get('chooseMode').click();h.nodes.get('rememberGarden').checked=true;h.nodes.get('rememberGarden').onchange();
 h.nodes.get('startPractice').click();h.flush();h.run('room=2;found=true;seals[1]=true;gardenResume.save()');
 assert(h.storage.has(key)&&h.storage.get(pref)==='true'&&h.storage.has(decks));
 const keep=Object.fromEntries([cats,fx,'studio-teacher-auth-v1'].map(k=>[k,h.storage.get(k)]));
 h.run("$('questionDialog').open&&$('questionDialog').close()");
 h.nodes.get('teacher').click();assert(h.nodes.get('teacherDialog').open);
 // Cancel changes nothing.
 h.nodes.get('nextStudent').click();no(h);assert(h.storage.has(key));assert(h.nodes.get('teacherDialog').open);assert(A(h).isUnlocked());
 h.nodes.get('nextStudent').click();assert.match(h.nodes.get('gardenConfirmText').textContent,/clears the saved game.*locks the teacher area/);yes(h);
 assert(!h.storage.has(key),'checkpoint deleted');assert(!h.storage.has(pref),'remember choice deleted');
 for(const [k,v] of Object.entries(keep))assert.equal(h.storage.get(k),v,k+' kept');
 // The device-wide no-repeat rotation is kept (the fresh game draws from it, so it advances rather than resetting).
 assert(h.storage.has(decks),'shuffled decks kept');
 assert(!A(h).isUnlocked(),'teacher area locked');assert(!h.nodes.get('teacherDialog').open);
 assert(h.nodes.get('modeDialog').open,'fresh start on the mode menu');assert.equal(h.nodes.get('rememberGarden').checked,false);
 assert.equal(h.run('playMode'),'adventure');assert.equal(h.run('practiceSession'),null);assert.equal(h.run('room'),0);assert.equal(h.run('seals.some(Boolean)'),false);
 assert.match(h.nodes.get('modeError').textContent,/Ready for the next student.*locked/);assert(h.nodes.get('resumeSavedGarden').hidden);
 // Reload: nothing to resume, teacher categories still active, login still required.
 let r=harness(new Map(h.storage));r.flush();assert(r.nodes.get('resumeSavedGarden').hidden);assert.equal(r.nodes.get('rememberGarden').checked,false);
 assert.equal(r.storage.get(cats),keep[cats]);r.nodes.get('teacher').click();assert(!r.nodes.get('teacherDialog').open);}

// 4. Honest failure: if the checkpoint cannot be deleted, nothing is claimed and the area stays open.
{let h=harness();h.unlockTeacher();h.nodes.get('rememberGarden').checked=true;h.nodes.get('rememberGarden').onchange();h.nodes.get('startAdventure').click();h.flush();h.run('room=3;loadRoom();gardenResume.save()');
 const real=h.c.localStorage.removeItem;h.c.localStorage.removeItem=k=>{if(k===key)throw Error('SecurityError');return real(k)};
 h.nodes.get('teacher').click();h.nodes.get('nextStudent').click();yes(h);
 assert(h.storage.has(key),'checkpoint still stored');assert(h.nodes.get('teacherDialog').open,'teacher sees the failure');assert(A(h).isUnlocked(),'not silently locked');
 assert.match(h.nodes.get('teacherAccessStatus').textContent,/not completed.*did not confirm.*still unlocked/);assert.equal(h.run('room'),3,'game not reset on failure');
 // Only the Remember opt-out fails: checkpoint gone, fresh start, warning says it may return.
 let p=harness();p.unlockTeacher();p.nodes.get('rememberGarden').checked=true;p.nodes.get('rememberGarden').onchange();p.nodes.get('startAdventure').click();p.flush();p.run('gardenResume.save()');
 const real2=p.c.localStorage.removeItem;p.c.localStorage.removeItem=k=>{if(k===pref)throw Error('SecurityError');return real2(k)};
 p.nodes.get('teacher').click();p.nodes.get('nextStudent').click();yes(p);assert(!p.storage.has(key));assert(!A(p).isUnlocked());
 assert.match(p.nodes.get('modeError').textContent,/could not save turning off/);}

// 5. Missing login module fails closed with a message.
{let h=harness();h.c.window.StudioTeacherAuth=undefined;h.nodes.get('teacher').click();assert(!h.nodes.get('teacherDialog').open);assert.match(h.nodes.get('guide').textContent,/could not load/);}
console.log('PASS: teacher-auth.js byte-identical and loaded second; header and mode-menu entries gated; real create/lock/wrong/login; expired-session click guard; Next student clears checkpoint and Remember only, keeps categories/effects/decks/login, locks and fresh-starts; cancel; honest delete failure; fail-closed without the module. VM harness, not a browser.');
})()`,{require,console,structuredClone,URL,Blob,setTimeout,Map,fs,TextEncoder,btoa,webcrypto:require('crypto').webcrypto});
run.catch(e=>{console.error(e);process.exit(1);});
