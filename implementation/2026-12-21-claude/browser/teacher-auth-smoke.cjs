// Headless Chromium smoke for the teacher login + Next student in Letter Catcher and Sentence Bridge (hub routes, one origin).
// Usage: python3 -m http.server 8765 --bind 127.0.0.1 -d games/moons-game-corner/.sites-checkout/dist &  node <this> http://127.0.0.1:8765
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),'/usr/lib/node_modules','/usr/local/lib/node_modules']}));
const base=process.argv[2]||'http://127.0.0.1:8765',fs=require('fs'),path=require('path');
const ok=(c,m)=>{if(!c)throw new Error('FAILED: '+m)};
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 const out={browser:'Chrome (headless) '+browser.version(),runs:[]};
 for(const vp of [{width:360,height:640},{width:1366,height:768}]){
  const ctx=await browser.newContext({viewport:vp,hasTouch:vp.width<400});const errors=[],external=[];
  const watch=p=>{p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!m.text().startsWith('Failed to load resource'))errors.push(m.text())});p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.status()+' '+r.url())});p.on('request',r=>{if(!r.url().startsWith(base))external.push(r.url())})};
  const run={viewport:vp,steps:[]};const step=s=>run.steps.push(s);
  // Letter Catcher: old PIN -> new login, Next student, lock, keyboard login.
  const page=await ctx.newPage();watch(page);
  await page.goto(base+'/letter-catcher/');
  await page.evaluate(()=>{localStorage.setItem('catcher-settings',JSON.stringify({pin:'4321',group:'vowela',goal:7}));localStorage.setItem('catcher-presets',JSON.stringify({A:{pin:'4321',group:'familyat'}}))});
  await page.reload();
  await page.click('[data-mode="untimed"]');await page.waitForTimeout(200);
  await page.evaluate(()=>sessionStorage.setItem('catcher-tutorial','1'));
  await page.click('#teacher');await page.waitForSelector('dialog.sta-dialog[open]');
  ok(await page.textContent('#staTitle')==='Enter your old PIN','legacy PIN screen');
  const box=await page.locator('dialog.sta-dialog').boundingBox();ok(box.width<=vp.width,'login dialog fits viewport');
  if(vp.width===360)await page.screenshot({path:path.join(__dirname,'teacher-auth-360-legacy.png')});
  await page.fill('#sta_pin','4321');await page.click('dialog.sta-dialog button:has-text("Continue")');
  await page.waitForSelector('#sta_pw2');await page.fill('#sta_id','ms-lee');await page.fill('#sta_pw','meadow7');await page.fill('#sta_pw2','meadow7');await page.click('dialog.sta-dialog button:has-text("Create login")');
  await page.waitForSelector('#nextStudent',{state:'visible'});step('catcher: old PIN accepted once, login created, teacher area open');
  const ls=await page.evaluate(()=>({s:JSON.parse(localStorage.getItem('catcher-settings')),p:JSON.parse(localStorage.getItem('catcher-presets')),auth:localStorage.getItem('studio-teacher-auth-v1')}));
  ok(!('pin' in ls.s)&&!('pin' in ls.p.A)&&ls.s.group==='vowela'&&ls.p.A.group==='familyat','PIN removed, settings kept');ok(!ls.auth.includes('meadow7'),'no plaintext password');
  await page.click('#nextStudent');ok(await page.isVisible('#confirmNextStudent'),'confirm visible');await page.click('#confirmNextStudent');
  const st=await page.textContent('#classroomStatus');ok(st.startsWith('Ready for the next student'),'status: '+st);
  ok(await page.evaluate(()=>sessionStorage.getItem('catcher-tutorial'))===null,'tutorial key cleared');step('catcher: Next student cleared catcher-tutorial, status "Ready…"');
  await page.click('#lockTeacher');await page.waitForTimeout(100);ok(!(await page.evaluate(()=>document.querySelector('#modal').open)),'locked/closed');
  ok(await page.isVisible('#welcome'),'welcome screen after next student');
  await page.click('#teacher');await page.waitForSelector('#sta_pw');ok(await page.textContent('#staTitle')==='Teacher login','login screen after lock');
  await page.fill('#sta_id','ms-lee');await page.fill('#sta_pw','meadow7');await page.keyboard.press('Enter');
  await page.waitForSelector('#nextStudent',{state:'visible'});step('catcher: lock, then keyboard (Enter) login reopens');
  // Sentence Bridge on the same origin shares the studio login; a new tab must log in again.
  const b=await ctx.newPage();watch(b);await b.goto(base+'/sentence-bridge/');await b.waitForFunction(()=>!document.querySelector('#manualStart').disabled);
  await b.click('#manualStart');await b.click('.choice');await b.click('#check');await b.waitForSelector('#next:not([hidden])');
  ok(await b.evaluate(()=>!!JSON.parse(localStorage.getItem('moon-sentence-bridge-v1')).profiles['explorer-1']),'progress saved');
  await b.click('#back');await b.click('#teacher');await b.waitForSelector('dialog.sta-dialog[open]');ok(await b.textContent('#staTitle')==='교사 로그인','bridge asks for the shared login');
  ok(!(await b.evaluate(()=>document.querySelector('#settings').open)),'settings closed before login');
  await b.fill('#sta_id','MS-LEE');await b.fill('#sta_pw','wrong!!');await b.click('dialog.sta-dialog button.sta-primary');await b.waitForFunction(()=>document.querySelector('.sta-err').textContent.length>0);
  ok(!(await b.evaluate(()=>document.querySelector('#settings').open)),'wrong password keeps it closed');
  await b.fill('#sta_pw','meadow7');await b.click('dialog.sta-dialog button.sta-primary');await b.waitForFunction(()=>document.querySelector('#settings').open);step('bridge: wrong password refused; shared login (ID case-insensitive) opens settings');
  await b.click('#nextStudent');await b.click('#confirmNextSlot');const bs=await b.textContent('#classroomStatus');ok(bs.includes('비웠어요'),'bridge status '+bs);
  const after=await b.evaluate(()=>JSON.parse(localStorage.getItem('moon-sentence-bridge-v1')));ok(!after.profiles['explorer-1']&&after.config,'slot cleared, config kept');step('bridge: Next student cleared explorer-1, config kept');
  await b.click('#lockTeacher');ok(!(await b.evaluate(()=>document.querySelector('#settings').open)),'bridge lock');step('bridge: lock closes settings');
  run.errors=errors;run.externalRequests=external;ok(!errors.length,'page errors: '+errors.join(' | '));ok(!external.length,'external requests: '+external.join(' '));
  out.runs.push(run);await ctx.close();
 }
 await browser.close();fs.writeFileSync(path.join(__dirname,'teacher-auth-smoke.json'),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out,null,1));
})().catch(e=>{console.error(e);process.exit(1)});
