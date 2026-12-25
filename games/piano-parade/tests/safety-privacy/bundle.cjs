// Shared-address check for the seven bundled games. Usage: node bundle.cjs   (writes bundle-results.json; reads the build only)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'../../../moons-game-corner/.sites-checkout/dist'),types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav'};
const hash=()=>{const h={};(function w(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);fs.statSync(p).isDirectory()?w(p):h['dist/'+path.relative(root,p)]=crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')}})(root);
 // Same method as studio/check_games.py: same text as python json.dumps(sort_keys=True) for these plain ASCII names.
 return {files:Object.keys(h).length,aggregate:crypto.createHash('sha256').update('{'+Object.keys(h).sort().map(k=>JSON.stringify(k)+': "'+h[k]+'"').join(', ')+'}').digest('hex')}};
const out={date:new Date().toISOString(),fingerprintBefore:hash(),checks:[],observed:{}};
const rec=(id,ok,detail)=>{out.checks.push({id,result:ok?'PASS':'FAIL',detail});console.log(ok?'PASS':'FAIL',id,JSON.stringify(detail).slice(0,500))};
const server=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(e?'':d)})});
const GAMES=['word-garden/','story-builder/','mystery-rescue/','letter-catcher/','mathquest/','sentence-bridge/','piano-band/index.html'];
const SES='studio-teacher-session-v1';
(async()=>{await new Promise(ok=>server.listen(0,ok));const base=`http://localhost:${server.address().port}`,browser=await chromium.launch();
 const fresh=async()=>{const c=await browser.newContext();c.setDefaultTimeout(8000);c.reqs=[];c.bad=[];c.on('request',r=>c.reqs.push(r));c.on('response',r=>{if(r.status()>=400)c.bad.push(r.url().replace(base,''))});return c};
 // 1. Every game: requests, cookies, storage on opening, outside links.
 for(const g of ['',...GAMES]){const c=await fresh(),p=await c.newPage();await p.goto(base+'/'+g);await p.waitForTimeout(700);
  const local=u=>u.startsWith(base)||/^(data|blob):/.test(u),links=await p.$$eval('a[href]',a=>a.map(x=>x.href));
  const d={requests:c.reqs.length,outside:c.reqs.map(r=>r.url()).filter(u=>!local(u)),nonGet:c.reqs.filter(r=>r.method()!=='GET').length,missing:c.bad,cookies:(await c.cookies()).length,outsideLinks:links.filter(u=>!local(u)),links:links.map(u=>u.replace(base,'')),storage:await p.evaluate(()=>({local:Object.keys(localStorage),session:Object.keys(sessionStorage)}))};
  rec('open '+(g||'homepage')+': same address only, no cookies, no outside links',!d.outside.length&&!d.nonGet&&!d.cookies&&!d.outsideLinks.length,d);await c.close()}
 // Logs in through the shared core, so the check does not depend on each game's screens.
 const login=p=>p.evaluate(()=>StudioTeacherAuth._createLogin('review-teacher','review-pass-1'));
 const open=p=>p.evaluate(k=>{const s=JSON.parse(sessionStorage.getItem(k)||'null');return !!s&&s.until>Date.now()},SES);
 // 2. A child's story words after the homepage's "Next student for all games".
 {const c=await fresh(),p=await c.newPage();await p.goto(base+'/story-builder/');await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});
  await p.locator('[data-key]').first().fill('zebraword');await p.waitForTimeout(200);const before=await p.evaluate(()=>localStorage.getItem('silly-story-drafts-v1'));
  await p.goto(base+'/');await login(p);await p.click('#teacherBtn');const label=await p.innerText('#tpNext');await p.click('#tpNext');const confirm=await p.innerText('#tpConfirm');await p.click('#tpYes');const said=await p.innerText('#tpResult');
  const after=await p.evaluate(()=>localStorage.getItem('silly-story-drafts-v1'));await p.goto(base+'/story-builder/');const shown=await p.locator('[data-key]').first().inputValue();
  rec('homepage Next student clears the last child\'s story words',before.includes('zebraword')&&!(after||'').includes('zebraword'),{savedBefore:before.includes('zebraword'),stillSaved:(after||'').includes('zebraword'),shownToNextChild:shown,button:label,confirm,said:[said.split('\n')[0],said.split('\n').pop()]});await c.close()}
 // 2b. Word Garden's saved game after the homepage reset, then what other open tabs do.
 const homeReset=async c=>{const h=await c.newPage();await h.goto(base+'/');await login(h);await h.click('#teacherBtn');await h.click('#tpNext');await h.click('#tpYes');const r={said:await h.innerText('#tpResult'),lockedAfter:!await open(h)};return r};
 const WG='little-word-garden-session-v1',garden=p=>p.evaluate(k=>({saved:localStorage.getItem(k)!==null,remember:localStorage.getItem(k+'-enabled')}),WG);
 {const c=await fresh(),p=await c.newPage();await p.goto(base+'/word-garden/');await p.waitForTimeout(400);await p.evaluate(()=>{document.getElementById('rememberGarden').click();document.getElementById('startPractice').click()});await p.waitForTimeout(700);const before=await garden(p);
  await p.goto(base+'/');const r=await homeReset(c),after=await garden(p);await p.goto(base+'/word-garden/');await p.waitForTimeout(400);const offered=await p.evaluate(()=>!document.getElementById('resumeSavedGarden').hidden);
  rec('homepage Next student clears the saved Word Garden game and the remember choice',before.saved&&before.remember==='true'&&!after.saved&&after.remember===null&&!offered&&r.lockedAfter&&/all 7 games/.test(r.said),{before,after,resumeOffered:offered,homepageLocked:r.lockedAfter,said:r.said.split('\n')[0]});await c.close()}
 {const c=await fresh(),p=await c.newPage();await p.goto(base+'/word-garden/');await p.waitForTimeout(400);await p.evaluate(()=>{document.getElementById('rememberGarden').click();document.getElementById('startPractice').click()});await p.waitForTimeout(700);await homeReset(c);await p.bringToFront();await p.keyboard.press('Tab');await p.waitForTimeout(600);const back=await garden(p);await p.reload();await p.waitForTimeout(400);const offered=await p.evaluate(()=>!document.getElementById('resumeSavedGarden').hidden);
  rec('an open Word Garden tab does not save the last game again',!back.saved&&!offered,{afterOpenTabUsed:back,resumeOffered:offered});await c.close()}
 {const c=await fresh(),p=await c.newPage();await p.goto(base+'/story-builder/');await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});await p.locator('[data-key]').first().fill('zebraword');await p.waitForTimeout(200);await homeReset(c);await p.bringToFront();const shown=await p.locator('[data-key]').first().inputValue();await p.locator('[data-key]').nth(1).fill('newword');await p.waitForTimeout(300);const saved=await p.evaluate(()=>localStorage.getItem('silly-story-drafts-v1')||'');
  rec('an open Story Builder tab does not save the last child\'s words again',!saved.includes('zebraword'),{savedAgain:saved.includes('zebraword'),stillOnScreenBeforeTyping:shown==='zebraword'});await c.close()}
 // 3. Is the shared teacher login closed after Next student in each game?
 const flows={
  'word-garden/':async p=>{await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});await p.evaluate(()=>document.getElementById('teacher').click());await p.evaluate(()=>document.getElementById('nextStudent').click());await p.locator('button:visible',{hasText:/^Next student$/}).last().click()},
  'story-builder/':async p=>{await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});await p.click('#settings');await p.click('#nextStudent');await p.click('#storyConfirmYes')},
  'mystery-rescue/':async p=>{await p.click('#teacher');await p.click('#nextstudent');await p.click('#nextyes')},
  'letter-catcher/':async p=>{await p.click('#teacher');await p.click('#nextStudent');await p.click('#confirmNextStudent')},
  'mathquest/':async p=>{await p.evaluate(()=>settings());await p.click('#mqNextStudent');await p.evaluate(()=>mqNextStudentRun())},
  'sentence-bridge/':async p=>{await p.click('#teacher');await p.click('#nextStudent');await p.click('#confirmNextSlot')},
  'piano/':async p=>{await p.click('#settingsButton');await p.click('#nextStudent');await p.click('#nextYes')},
  'piano-band/index.html':async p=>{await p.click('#settingsButton');await p.click('#nextStudent');await p.click('#nextYes')}};
 for(const [g,run] of Object.entries(flows)){const c=await fresh(),p=await c.newPage();try{await p.goto(base+'/'+g);await p.waitForTimeout(500);await login(p);if(!await open(p))throw Error('login did not start');await run(p);await p.waitForTimeout(400);
   const inGame=await open(p);await p.goto(base+'/');await p.click('#teacherBtn');const hub=await p.locator('#teacherPanel').isVisible();rec('Next student in '+g+' closes the shared teacher login',!inGame&&!hub,{sessionStillOpen:inGame,homepageTeacherPanelOpensWithoutLogin:hub})}
  catch(e){out.checks.push({id:'Next student in '+g,result:'NOT TESTED',detail:String(e.message).slice(0,300)});console.log('NOT TESTED',g,String(e.message).slice(0,300))}await c.close()}
 out.fingerprintAfter=hash();rec('build unchanged by this run',out.fingerprintBefore.aggregate===out.fingerprintAfter.aggregate,out.fingerprintAfter);
 fs.writeFileSync(path.join(__dirname,'bundle-results.json'),JSON.stringify(out,null,1)+'\n');await browser.close();server.close()})().catch(e=>{console.error(e);process.exit(2)});
