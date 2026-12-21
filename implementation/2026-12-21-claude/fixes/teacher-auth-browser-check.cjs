'use strict';
// Headless Chrome check: teacher login, Lock teacher area and Next student in Little Word Garden and Silly Story Builder.
// The test server has no /favicon.ico; Chrome's automatic favicon 404 is ignored (not a game request).
// Serves games/ from 127.0.0.1 only; each game gets its own browser context (separate storage, like separate sites).
// Run: node implementation/2026-12-21-claude/fixes/teacher-auth-browser-check.cjs
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/home/user/edu-games/games',OUT='/home/user/edu-games/implementation/2026-12-21-claude/browser';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.wav':'audio/wav','.json':'application/json','.png':'image/png'};
const server=http.createServer((req,res)=>{const u=decodeURIComponent(req.url.split('?')[0]);const file=path.join(ROOT,u.endsWith('/')?u+'index.html':u);if(!file.startsWith(ROOT)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);return res.end();}res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});
const results=[];const check=(name,ok,detail='')=>{results.push({name,ok:!!ok,detail});console.log((ok?'PASS ':'FAIL ')+name+(detail?' · '+detail:''));};
const ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const num=w=>{if(ONES.includes(w))return ONES.indexOf(w);const [t,o]=w.split('-');return TENS[t]+(o?ONES.indexOf(o):0);};
async function grownUp(p){await p.waitForSelector('dialog.sta-dialog[open]');const label=await p.textContent('dialog.sta-dialog label');const [a,b]=label.trim().split(' times ');await p.fill('#sta_adult',String(num(a)*num(b)));await p.click('dialog.sta-dialog button.sta-primary');}
async function createLogin(p,id,pw){await grownUp(p);await p.waitForSelector('#sta_pw2');await p.fill('#sta_id',id);await p.fill('#sta_pw',pw);await p.fill('#sta_pw2',pw);const t=Date.now();await p.click('dialog.sta-dialog button.sta-primary');await p.waitForSelector('dialog.sta-dialog',{state:'detached'});return Date.now()-t;}
async function login(p,id,pw,viaEnter){await p.waitForSelector('#sta_pw');await p.fill('#sta_id',id);await p.fill('#sta_pw',pw);if(viaEnter)await p.press('#sta_pw','Enter');else await p.click('dialog.sta-dialog button.sta-primary');}
const unlocked=p=>p.evaluate(()=>StudioTeacherAuth.isUnlocked());
const minTarget=(p,sel)=>p.evaluate(s=>Math.min(...[...document.querySelectorAll(s)].map(e=>{const r=e.getBoundingClientRect();return Math.min(r.width,r.height);})),sel);
(async()=>{
 fs.mkdirSync(OUT,{recursive:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true});
 const external=[],timings=[];
 for(const viewport of [{width:360,height:640},{width:1366,height:768}]){
  const tag=viewport.width+'px',touch=viewport.width<500;
  const errors=[];const watch=(ctx,p)=>{ctx.on('response',r=>{if(r.status()>=400)errors.push('CTX HTTP '+r.status()+' '+r.url().replace(base,''));});ctx.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))external.push(r.url());});p.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url().replace(base,''));});p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!/\/favicon\.ico$/.test(m.location().url||''))errors.push(m.text()+' @'+(m.location().url||'').replace(base,''));});return p;};
  // ---------------- Garden ----------------
  {const ctx=await browser.newContext({viewport,hasTouch:touch,isMobile:touch});const g=watch(ctx,await ctx.newPage());
   await g.goto(base+'/little-word-garden/.sites-checkout/dist/index.html');await g.waitForSelector('#modeDialog[open]');
   check(tag+' Garden: speech guard then teacher-auth are the first two scripts',await g.evaluate(()=>[...document.scripts].slice(0,2).map(s=>s.getAttribute('src')).join()==='./speech-safety.js,./teacher-auth.js'));
   await g.check('#rememberGarden');await g.click('#startAdventure');await g.waitForTimeout(300);if(await g.isVisible('#narratorDialog'))await g.click('#narratorSkip');await g.waitForTimeout(400);
   check(tag+' Garden: checkpoint saved before hand-over',await g.evaluate(()=>!!localStorage.getItem('little-word-garden-session-v1')));
   await g.click('#teacher');await g.waitForSelector('dialog.sta-dialog[open]');
   check(tag+' Garden: Teacher button asks for a grown-up check, settings stay closed',!(await g.isVisible('#teacherDialog')));
   await g.screenshot({path:OUT+'/auth-garden-adult-check-'+tag+'.png'});
   const ms=await createLogin(g,'Room 4 teacher','garden-pass');timings.push({game:'garden',viewport:tag,createLoginMs:ms});
   await g.waitForSelector('#teacherDialog[open]');check(tag+' Garden: login created; Teacher settings open',await unlocked(g),ms+' ms to create (PBKDF2 120k)');
   const stored=await g.evaluate(()=>localStorage.getItem('studio-teacher-auth-v1'));check(tag+' Garden: only a salted hash is stored',/"alg":"pbkdf2"/.test(stored)&&!stored.includes('garden-pass'));
   check(tag+' Garden: Next student / Lock targets at least 44 px',(await minTarget(g,'#nextStudent,#lockTeacher'))>=44,String(await minTarget(g,'#nextStudent,#lockTeacher')));
   await g.locator('#teacherAccess').scrollIntoViewIfNeeded();await g.screenshot({path:OUT+'/auth-garden-classroom-'+tag+'.png'});
   await g.click('#lockTeacher');check(tag+' Garden: Lock closes settings and locks',!(await g.isVisible('#teacherDialog'))&&!(await unlocked(g)));
   await g.click('#teacher');await login(g,'Room 4 teacher','wrong-pass');await g.waitForFunction(()=>/not right/.test(document.querySelector('dialog.sta-dialog .sta-err')?.textContent||''));
   check(tag+' Garden: wrong password refused with a message',!(await g.isVisible('#teacherDialog')));
   await login(g,'room 4 teacher','garden-pass',true);await g.waitForSelector('#teacherDialog[open]');check(tag+' Garden: login with Enter key (ID case-insensitive) opens settings',await unlocked(g));
   await g.click('#nextStudent');await g.waitForSelector('#gardenConfirm[open]');
   check(tag+' Garden: Next student asks in-page with Cancel focused',await g.evaluate(()=>document.activeElement.id==='gardenConfirmNo'));
   await g.click('#gardenConfirmYes');await g.waitForSelector('#modeDialog[open]');
   const after=await g.evaluate(()=>({cp:localStorage.getItem('little-word-garden-session-v1'),pref:localStorage.getItem('little-word-garden-session-v1-enabled'),auth:!!localStorage.getItem('studio-teacher-auth-v1'),decks:!!localStorage.getItem('little-word-garden-shuffled-decks-v1'),teacherOpen:document.getElementById('teacherDialog').open,note:document.getElementById('modeError').textContent,remember:document.getElementById('rememberGarden').checked,room,playMode}));
   check(tag+' Garden: Next student cleared checkpoint and Remember, kept login and decks, fresh mode menu',after.cp===null&&after.pref===null&&after.auth&&after.decks&&!after.teacherOpen&&!after.remember&&after.room===0&&/Ready for the next student/.test(after.note),JSON.stringify(after));
   check(tag+' Garden: locked after Next student',!(await unlocked(g)));
   await g.screenshot({path:OUT+'/auth-garden-next-student-'+tag+'.png'});
   await g.reload();await g.waitForSelector('#modeDialog[open]');check(tag+' Garden: reload offers no saved game',!(await g.isVisible('#resumeSavedGarden')));
   await g.click('#modeTeacher');await g.waitForSelector('#sta_pw');check(tag+' Garden: mode-menu Teacher settings asks for login after reload',!(await g.isVisible('#teacherDialog')));
   await g.keyboard.press('Escape');await g.waitForSelector('dialog.sta-dialog',{state:'detached'});check(tag+' Garden: Escape cancels the login',!(await g.isVisible('#teacherDialog')));
   await ctx.close();}
  // ---------------- Story ----------------
  {const ctx=await browser.newContext({viewport,hasTouch:touch,isMobile:touch});const s=watch(ctx,await ctx.newPage());
   await s.goto(base+'/silly-story-builder/.sites-checkout/dist/index.html');
   check(tag+' Story: speech guard then teacher-auth are the first two scripts',await s.evaluate(()=>[...document.scripts].slice(0,2).map(x=>x.getAttribute('src')).join()==='./speech-safety.js,./teacher-auth.js'));
   if(await s.isVisible('#narratorIntro'))await s.click('#introSkip');
   await s.fill('#w-name','Zebrina');await s.waitForTimeout(200);
   check(tag+' Story: draft saved before hand-over',await s.evaluate(()=>(localStorage.getItem('silly-story-drafts-v1')||'').includes('Zebrina')));
   await s.click('#settings');await s.waitForSelector('dialog.sta-dialog[open]');check(tag+' Story: Teacher settings asks for a grown-up check',!(await s.isVisible('#teacher')));
   const ms=await createLogin(s,'Room 4 teacher','story-pass');timings.push({game:'story',viewport:tag,createLoginMs:ms});
   await s.waitForSelector('#teacher[open]');check(tag+' Story: login created; Teacher settings open',await unlocked(s),ms+' ms');
   check(tag+' Story: Next student / Lock targets at least 44 px',(await minTarget(s,'#nextStudent,#lockTeacher'))>=44,String(await minTarget(s,'#nextStudent,#lockTeacher')));
   await s.screenshot({path:OUT+'/auth-story-classroom-'+tag+'.png'});
   // Expired session while the window is open: clicking the avatar upload must not open a file picker.
   let chooser=0;s.on('filechooser',()=>chooser++);await s.evaluate(()=>StudioTeacherAuth.lock());
   await s.click('#npcUpload',{force:true}).catch(()=>{});await s.waitForTimeout(300);
   check(tag+' Story: after expiry, avatar upload opens no file picker and settings close',chooser===0&&!(await s.isVisible('#teacher')),'filechooser events: '+chooser);
   await s.click('#settings');await login(s,'Room 4 teacher','story-pass',true);await s.waitForSelector('#teacher[open]');
   check(tag+' Story: log in again with Enter',await unlocked(s));
   await s.click('#lockTeacher');check(tag+' Story: Lock closes settings and locks',!(await s.isVisible('#teacher'))&&!(await unlocked(s)));
   await s.click('#settings');await login(s,'Room 4 teacher','story-pass');await s.waitForSelector('#teacher[open]');
   await s.click('#nextStudent');await s.waitForSelector('#storyConfirm[open]');
   check(tag+' Story: Next student asks in-page with Cancel focused',await s.evaluate(()=>document.activeElement.id==='storyConfirmNo'));
   await s.click('#storyConfirmYes');await s.waitForTimeout(300);
   const after=await s.evaluate(()=>({drafts:localStorage.getItem('silly-story-drafts-v1')||'',auth:!!localStorage.getItem('studio-teacher-auth-v1'),teacherOpen:document.getElementById('teacher').open,intro:document.getElementById('narratorIntro').open,name:document.getElementById('w-name')?.value,notice:document.getElementById('draftNotice')?.textContent||''}));
   check(tag+' Story: Next student cleared drafts, kept login, fresh story, intro shown',!after.drafts.includes('Zebrina')&&after.auth&&!after.teacherOpen&&after.intro&&after.name===''&&/Ready for the next student/.test(after.notice),JSON.stringify(after));
   check(tag+' Story: locked after Next student',!(await unlocked(s)));
   await s.screenshot({path:OUT+'/auth-story-next-student-'+tag+'.png'});
   await s.reload();if(await s.isVisible('#narratorIntro'))await s.click('#introSkip');
   check(tag+' Story: reload shows no previous words',await s.evaluate(()=>document.getElementById('w-name').value===''));
   await s.click('#settings');await s.waitForSelector('#sta_pw');check(tag+' Story: login required after reload',!(await s.isVisible('#teacher')));
   await ctx.close();}
  check(tag+' no page errors or failed requests',errors.length===0,errors.join(' | '));
 }
 check('no requests left 127.0.0.1',external.length===0,external.join(' '));
 await browser.close();server.close();
 const version=(()=>{try{return require('child_process').execSync('/usr/bin/google-chrome --version').toString().trim();}catch{return 'unknown';}})();
 fs.writeFileSync(path.join(__dirname,'teacher-auth-browser-results.json'),JSON.stringify({date:new Date().toISOString(),browser:version+' headless via Playwright',viewports:['360x640 touch/mobile','1366x768'],timings,results},null,1)+'\n');
 const fail=results.filter(r=>!r.ok).length;console.log(`TOTAL ${results.length} FAIL ${fail}`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);server.close();process.exit(1);});
