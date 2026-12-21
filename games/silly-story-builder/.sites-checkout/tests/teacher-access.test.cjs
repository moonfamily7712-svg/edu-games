'use strict';
// Teacher login gate, Lock teacher area and Next student (owner request 2026-12-21; SP-C-02 adult gate, SP-C-03b shared-device drafts).
// Reuses the VM DOM harness from improvements.test.cjs with the real teacher-auth.js. Not a browser.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
const testSrc=fs.readFileSync(path.join(__dirname,'improvements.test.cjs'),'utf8');
const harness=new Function('require','fs','path','vm','root','html','__dirname',testSrc.slice(testSrc.indexOf('function harness('),testSrc.indexOf('const h=harness();'))+';return harness;')(require,fs,path,vm,root,html,__dirname);
const KEY='silly-story-drafts-v1',stored=store=>store.get(KEY)||'';
const notice=tab=>tab.get('game').children.filter(n=>n.id==='draftNotice').at(-1);

// The shipped copy is byte-identical to the studio module and loads right after the speech guard.
assert.equal(fs.readFileSync(path.join(root,'dist/teacher-auth.js'),'utf8'),fs.readFileSync(path.join(root,'../../../studio/shared/teacher-auth.js'),'utf8'));
const tags=[...html.matchAll(/<script\b[^>]*>/gi)].map(m=>m[0]);
assert.match(tags[0],/src="\.\/speech-safety\.js"/);assert.match(tags[1],/src="\.\/teacher-auth\.js"/);assert.equal(tags.filter(t=>/teacher-auth/.test(t)).length,1);
// Avatar upload and Clear all drafts live only inside the gated dialog.
const dialogHtml=html.slice(html.indexOf('<dialog id="teacher"'),html.indexOf('</dialog>',html.indexOf('<dialog id="teacher"')));
for(const id of ['npcUpload','clearAllDrafts','nextStudent','lockTeacher','customText'])assert(dialogHtml.includes('id="'+id+'"'),id+' inside teacher dialog');

(async()=>{
// 1. Locked (no login yet, and after Lock): Teacher settings does not open; every in-dialog action refuses.
{const t=harness(),A=t.auth();assert.equal(A.isSetUp(),false);
 t.get('settings').onclick();assert(!t.get('teacher').open,'settings gated before any login exists');
 t.get('w-name').value='Zebrina';t.get('w-name').oninput();
 t.get('clearAllDrafts').onclick();assert(stored(t.store).includes('Zebrina'),'clear-all refuses while locked');
 t.store.set('silly-config','{"ending":"kept"}');t.get('ending').value='child edit';t.get('save').onclick();assert.equal(t.store.get('silly-config'),'{"ending":"kept"}','save refuses while locked');
 t.get('nextStudent').onclick();assert(!t.get('storyConfirm').open);
 let stopped=0;assert.equal(t.run('teacherGuard')({preventDefault(){stopped++},stopImmediatePropagation(){stopped++}}),false);assert.equal(stopped,2,'capture guard stops clicks (file picker) while locked');}

// 2. Real login flow: create, open, lock, wrong password, log in again; password never stored in the clear.
{const t=harness(),A=t.auth();
 assert.equal((await A._createLogin('Room 4 teacher','story-pw')).ok,true);
 t.get('settings').onclick();assert(t.get('teacher').open);assert.equal(t.get('teacherAccessStatus').textContent,'');
 t.get('lockTeacher').onclick();assert(!t.get('teacher').open);assert(!A.isUnlocked());
 t.get('settings').onclick();assert(!t.get('teacher').open);
 assert.equal((await A._verify('Room 4 teacher','wrong-pw')).ok,false);t.get('settings').onclick();assert(!t.get('teacher').open);
 assert.equal((await A._verify('room 4 teacher','story-pw')).ok,true);t.get('settings').onclick();assert(t.get('teacher').open);
 // Expired while the window is open: the guard closes it and refuses.
 A.lock();assert.equal(t.run('teacherGuard')({}),false);assert(!t.get('teacher').open);
 assert(![...t.store.values()].some(v=>String(v).includes('story-pw')));}

// 3. Next student: clears every draft (all contexts, with the cross-tab generation), keeps teacher data, locks, fresh start.
{const store=new Map(),t=harness(store),other=harness(store);await t.login();
 t.get('w-name').value='Zebrina';t.get('w-name').oninput();t.run("switchContext('space','advanced')");t.get('w-adjective').value='sparkly';t.get('w-adjective').oninput();
 other.get('w-name').value='Otherkid';other.get('w-name').oninput();
 store.set('silly-config','{"ending":"teacher ending"}');store.set('silly-reading-level','advanced');const rotation=store.get('silly-story-rotation-levels-v2');
 const before=JSON.parse(stored(store)).generation||0;
 t.get('settings').onclick();assert(t.get('teacher').open);
 // Cancel keeps everything.
 t.get('nextStudent').onclick();assert(t.get('storyConfirm').open);t.get('storyConfirmNo').onclick();assert(!t.get('storyConfirm').open);assert(stored(store).includes('sparkly'));assert(t.get('teacher').open);
 t.get('nextStudent').onclick();assert.match(t.get('storyConfirmText').textContent,/clears every saved story draft.*locks teacher settings/);t.get('storyConfirmYes').onclick();
 for(const w of ['Zebrina','sparkly','Otherkid'])assert(!stored(store).includes(w),w+' removed');
 assert(JSON.parse(stored(store)).generation>before,'cross-tab clear counter advanced');
 assert.equal(store.get('silly-config'),'{"ending":"teacher ending"}');assert.equal(store.get('silly-reading-level'),'advanced');
 // The no-repeat rotation is kept (the fresh story draws from it, so it advances rather than resetting).
 assert(rotation&&store.has('silly-story-rotation-levels-v2'));assert.equal(t.run('narratorOpened'),1,'narrator intro shown again, as on a fresh load');
 assert(!t.get('teacher').open);assert(!t.auth().isUnlocked(),'locked after Next student');
 assert.equal(t.run('chosen'),'school');assert.equal(t.run('revealed'),false);assert.equal(t.run('Object.keys(words).length'),0);
 assert.match(notice(t).textContent,/Ready for the next student/);
 // The other open tab drops its stale words on its next render instead of writing them back.
 other.run('render()');assert.equal(other.run('words.name'),undefined);assert(!stored(store).includes('Otherkid'));
 // Reload: nothing restores.
 const reload=harness(store);assert.equal(reload.run('Object.keys(words).length'),0);reload.get('settings').onclick();assert(!reload.get('teacher').open,'a reload is still locked');}

// 4. Honest failure: storage denied -> not completed, area stays open and unlocked, words in this window cleared.
{const d=harness(new Map(),true);await d.login();d.get('w-name').value='Zed';d.get('w-name').oninput();
 d.get('settings').onclick();d.get('nextStudent').onclick();d.get('storyConfirmYes').onclick();
 assert.match(d.get('teacherAccessStatus').textContent,/not completed.*could not be confirmed.*still unlocked/);assert(d.get('teacher').open);assert(d.auth().isUnlocked());
 assert.equal(d.run('words.name'),undefined);}

// 5. Missing login module fails closed.
{const t=harness();t.ctx.window.StudioTeacherAuth=undefined;t.get('settings').onclick();assert(!t.get('teacher').open);}
console.log('PASS: teacher-auth.js byte-identical and loaded second; settings/upload/clear-all/save gated (no login, after Lock, after expiry); real create/lock/wrong/login; Next student clears all drafts across contexts and tabs, keeps config/reading level/rotation, locks, fresh start; cancel; honest storage failure; fail-closed without module. VM harness, not a browser.');
})().catch(e=>{console.error(e);process.exit(1)});
