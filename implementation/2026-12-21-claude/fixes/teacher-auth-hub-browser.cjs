/* Headless Chromium check of the teacher login + Next student on the homepage hub.
   Usage: node implementation/2026-12-21-claude/fixes/teacher-auth-hub-browser.cjs http://127.0.0.1:PORT/ [outdir]
   Serves nothing itself; start a local server on games/moons-game-corner/.sites-checkout/dist first. */
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),'/usr/lib/node_modules','/usr/local/lib/node_modules']}));
const fs=require('fs'),path=require('path');
const base=process.argv[2],outdir=process.argv[3]||'implementation/2026-12-21-claude/browser/teacher-auth-hub';
fs.mkdirSync(outdir,{recursive:true});
const ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],TENS={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const word=w=>w.split('-').reduce((n,p)=>n+(TENS[p]??ONES.indexOf(p)),0);
async function login(page,first){
 await page.waitForSelector('dialog.sta-dialog[open]');
 if(first){const label=await page.textContent('label[for="sta_adult"]');const m=label.match(/^(\S+) times (\S+)$/)||label.match(/(\d+) × (\d+)/);const ans=/\d/.test(m[1])?m[1]*m[2]:word(m[1])*word(m[2]);
  await page.fill('#sta_adult',String(ans));await page.keyboard.press('Enter');await page.waitForSelector('#sta_pw2');
  await page.fill('#sta_id','classteacher');await page.fill('#sta_pw','correct-horse');await page.fill('#sta_pw2','correct-horse');await page.click('dialog.sta-dialog button.sta-primary');}
 else{await page.waitForSelector('#sta_pw');
  // one wrong try first, then keyboard-only correct login (Enter submits)
  await page.fill('#sta_id','classteacher');await page.fill('#sta_pw','wrong-pass');await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.sta-err')?.textContent.length>0);
  await page.fill('#sta_pw','correct-horse');await page.keyboard.press('Enter');}
 await page.waitForSelector('dialog.sta-dialog',{state:'detached',timeout:20000});
}
async function targets(page,sel){return page.$$eval(sel,els=>els.filter(e=>e.offsetParent!==null).map(e=>{const r=e.getBoundingClientRect();return {id:e.id||e.textContent.trim().slice(0,30),w:Math.round(r.width),h:Math.round(r.height)}}))}
const overflow=page=>page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
(async()=>{
 const browser=await chromium.launch();const out={base,browser:'chromium '+browser.version(),runs:[]};
 for(const vp of [{width:360,height:640,isMobile:true,hasTouch:true},{width:1366,height:768}]){
  const ctx=await browser.newContext({viewport:{width:vp.width,height:vp.height},isMobile:!!vp.isMobile,hasTouch:!!vp.hasTouch});
  const run={viewport:vp.width+'x'+vp.height,input:vp.hasTouch?'touch (tap) + keyboard':'mouse + keyboard',errors:[],external:[],steps:{}};
  ctx.on('request',r=>{if(!r.url().startsWith(base))run.external.push(r.url())});
  const watch=p=>{p.on('pageerror',e=>run.errors.push(p.url()+' '+e));p.on('console',m=>{if(m.type()==='error')run.errors.push(p.url()+' console '+m.text())})};
  const click=(p,s)=>vp.hasTouch?p.tap(s):p.click(s);
  // Homepage: seed learner + teacher data for all five same-origin games.
  let page=await ctx.newPage();watch(page);await page.goto(base);
  await page.evaluate(()=>{localStorage.clear();sessionStorage.clear();
   localStorage.setItem('mq-v1',JSON.stringify({gold:650,xp:800,done:{'0-0':true},lang:'en',d:2,count:10,custom:{'0-0-0':[{uid:'t'}]},settingsVersions:{Mon:{d:2}}}));
   localStorage.setItem('moon.mystery-rescue.v1',JSON.stringify({schema:1,lessons:[{id:'keep',name:'Class lesson'}],active:'keep',rotations:{keep:{a:1}},questionRotations:{},session:{phase:'playing',rescued:['fox']}}));
   localStorage.setItem('catcher-settings','{"group":"short-a"}');sessionStorage.setItem('catcher-tutorial','1');
   localStorage.setItem('moon-sentence-bridge-v1',JSON.stringify({schema:1,config:{min:3,max:9},profiles:{'explorer-1':{level:'beginner',total:5}},decks:{a:[1]},lastProfile:'explorer-2'}));
   localStorage.setItem('moon-piano-parade-v1',JSON.stringify({speed:55,best:{moon:{score:5}}}));});
  await page.reload();
  run.steps.homeHeaderTargets=await targets(page,'header button');
  await page.focus('#teacherBtn');await page.keyboard.press('Enter');await login(page,true);
  run.steps.panelOpen=await page.evaluate(()=>({visible:!document.getElementById('teacherPanel').hidden,focus:document.activeElement.id,expanded:document.getElementById('teacherBtn').getAttribute('aria-expanded')}));
  run.steps.panelTargets=await targets(page,'#teacherPanel button');run.steps.panelOverflowPx=await overflow(page);
  await click(page,'#tpNext');run.steps.confirmFocus=await page.evaluate(()=>document.activeElement.id);
  await page.screenshot({path:path.join(outdir,`home-confirm-${vp.width}.png`)});
  await click(page,'#tpYes');
  run.steps.homeResult=await page.evaluate(()=>({text:document.getElementById('tpResult').innerText,
   mq:JSON.parse(localStorage.getItem('mq-v1')),mr:JSON.parse(localStorage.getItem('moon.mystery-rescue.v1')),lc:[localStorage.getItem('catcher-settings'),sessionStorage.getItem('catcher-tutorial')],
   sb:JSON.parse(localStorage.getItem('moon-sentence-bridge-v1')),piano:JSON.parse(localStorage.getItem('moon-piano-parade-v1')),auth:!!localStorage.getItem('studio-teacher-auth-v1')}));
  await page.screenshot({path:path.join(outdir,`home-result-${vp.width}.png`),fullPage:false});
  await click(page,'#tpLock');run.steps.homeLocked=await page.evaluate(()=>({hidden:document.getElementById('teacherPanel').hidden,unlocked:StudioTeacherAuth.isUnlocked(),focus:document.activeElement.id,live:document.getElementById('tpLive').textContent}));
  await page.close();
  // MathQuest: Teacher nav requires the login; Next student keeps settings.
  page=await ctx.newPage();watch(page);await page.goto(base+'mathquest/');await page.evaluate(()=>{S.gold=444;S.done={'1-1':true};S.d=1;save()});
  await click(page,'header nav button[onclick="settings()"]');run.steps.mqLockedShowsLogin=await page.isVisible('dialog.sta-dialog[open]');
  run.steps.mqWorkshopHiddenWhileLocked=!(await page.evaluate(()=>document.getElementById('main').innerHTML.includes('TEACHER WORKSHOP')));
  await login(page,false);
  run.steps.mqPanel=await page.isVisible('#mqTeacherSession');run.steps.mqTargets=await targets(page,'#mqTeacherSession button');
  await click(page,'#mqNextStudent');await click(page,'#mqNextYes');
  run.steps.mqResult=await page.evaluate(()=>({status:document.getElementById('mqNextStatus').textContent,gold:S.gold,done:S.done,d:S.d,count:S.count,custom:S.custom,saved:JSON.parse(localStorage.getItem('mq-v1')).gold,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}));
  await page.screenshot({path:path.join(outdir,`mathquest-${vp.width}.png`)});
  await click(page,'#mqLockTeacher');run.steps.mqLocked=await page.evaluate(()=>StudioTeacherAuth.isUnlocked()===false&&!document.getElementById('main').innerHTML.includes('TEACHER WORKSHOP'));
  await page.close();
  // Mystery Rescue.
  page=await ctx.newPage();watch(page);await page.goto(base+'mystery-rescue/');await page.evaluate(()=>localStorage.removeItem('moon.mystery-rescue.v1'));await page.reload();
  await click(page,'#begin');await page.waitForTimeout(300);await page.keyboard.press('Escape');
  run.steps.mrSessionBefore=await page.evaluate(()=>JSON.parse(localStorage.getItem('moon.mystery-rescue.v1')).session?.phase);
  await click(page,'#teacher');await login(page,false);await page.waitForSelector('#nextstudent');
  run.steps.mrTargets=await targets(page,'.teacher-session button');
  await click(page,'#nextstudent');await click(page,'#nextyes');
  run.steps.mrResult=await page.evaluate(()=>({status:document.getElementById('nextstatus').textContent,db:JSON.parse(localStorage.getItem('moon.mystery-rescue.v1'))}));
  run.steps.mrResult.homeHasContinue=await page.evaluate(()=>/Continue/i.test(document.getElementById('app').innerText));run.steps.mrResult.db={session:run.steps.mrResult.db.session,lessons:run.steps.mrResult.db.lessons.map(l=>l.name),rotations:run.steps.mrResult.db.rotations};
  await page.screenshot({path:path.join(outdir,`mystery-rescue-${vp.width}.png`)});
  await click(page,'#lockteacher');run.steps.mrLocked=await page.evaluate(()=>({unlocked:StudioTeacherAuth.isUnlocked(),modal:document.getElementById('modal').open}));
  await page.close();
  // Piano: settings stay open; Next student needs the login.
  page=await ctx.newPage();watch(page);await page.goto(base+'piano/index.html?v=keyboard60-2');await page.evaluate(()=>{prefs.best={moon:{score:9}};save()});
  await click(page,'#settingsButton');run.steps.pianoSettingsOpenWithoutLogin=await page.isVisible('#speed');
  await click(page,'#nextStudent');await login(page,false);await page.waitForSelector('#nextYes');
  run.steps.pianoTargets=await targets(page,'.teacher-box button');
  await click(page,'#nextYes');run.steps.pianoResult=await page.evaluate(()=>({status:document.getElementById('nextStatus').textContent,saved:JSON.parse(localStorage.getItem('moon-piano-parade-v1')),dialogOpen:document.getElementById('settings').open}));
  await page.screenshot({path:path.join(outdir,`piano-${vp.width}.png`)});
  await page.close();
  out.runs.push(run);await ctx.close();
 }
 await browser.close();
 fs.writeFileSync(path.join(outdir,'results.json'),JSON.stringify(out,null,1)+'\n');console.log(JSON.stringify(out,null,1));
})().catch(e=>{console.error(e);process.exit(1)});
