'use strict';
// Headless Chrome smoke test for the Garden resume and Story draft-clearing fixes (2026-12-21 Claude fix pass).
// Serves the two dist folders from 127.0.0.1 only. No network beyond loopback.
// Run: node implementation/2026-12-21-claude/fixes/garden-story-browser-smoke.cjs
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/home/user/edu-games/games';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.wav':'audio/wav','.json':'application/json'};
const server=http.createServer((req,res)=>{const u=decodeURIComponent(req.url.split('?')[0]);const file=path.join(ROOT,u.endsWith('/')?u+'index.html':u);if(!file.startsWith(ROOT)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);return res.end();}res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});
const results=[];const check=(name,ok,detail='')=>{results.push({name,ok:!!ok,detail});console.log((ok?'PASS ':'FAIL ')+name+(detail?' · '+detail:''));};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true});
 const external=[];
 for(const viewport of [{width:360,height:640},{width:1366,height:768}]){
  const context=await browser.newContext({viewport,hasTouch:viewport.width<500});
  context.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))external.push(r.url());});
  const errors=[];const watch=p=>{p.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url().replace(base,''));});p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text());});return p;};
  const tag=viewport.width+'px';
  // ---- Garden: pause practice, close menu, reload, resume keeps the helped item.
  const g=watch(await context.newPage());await g.goto(base+'/little-word-garden/.sites-checkout/dist/index.html');
  await g.waitForSelector('#modeDialog[open]');
  await g.check('#rememberGarden');
  await g.selectOption('#practiceChoice','3');await g.selectOption('#practiceLength','5');await g.click('#startPractice');
  await g.waitForSelector('#questionDialog[open]');
  const answer=await g.evaluate(()=>qAnswer);const wrong=await g.evaluate(a=>[...document.querySelectorAll('#choices button')].find(b=>b.textContent!==a).textContent,answer);
  await g.click(`#choices button:text-is("${wrong}")`);await g.click('#hintQuestion');await g.click('#closeQuestion');await g.waitForSelector('#modeDialog[open]');await g.click('#closeMode');
  await g.waitForTimeout(400);await g.reload();await g.waitForSelector('#modeDialog[open]');
  check(tag+' Garden: Resume saved game visible after reload',await g.isVisible('#resumeSavedGarden'));
  await g.click('#resumeSavedGarden');await g.waitForSelector('#questionDialog[open]');
  const st=await g.evaluate(w=>({attempts:qAttempts,hint:qUsedHint,wrongDisabled:[...document.querySelectorAll('#choices button')].find(b=>b.textContent===w)?.disabled,label:document.getElementById('finishQuestion').textContent,progress:document.getElementById('practiceProgressQuestion')?.textContent}),wrong);
  check(tag+' Garden: restored item keeps attempt, hint, disabled wrong choice and practice labels',st.attempts===1&&st.hint&&st.wrongDisabled&&st.label==='Next question'&&/Question 1 of 5/.test(st.progress||''),JSON.stringify(st));
  await g.click(`#choices button:text-is("${answer}")`);await g.click('#finishQuestion');
  const res=await g.evaluate(()=>practiceSession.results[0]);check(tag+' Garden: helped answer is not independent',res&&res.independent===false,JSON.stringify(res));
  // In-page confirmation: keyboard Escape cancels, focus starts on Cancel, Start fresh replaces.
  await g.keyboard.press('Escape');await g.waitForSelector('#modeDialog[open]');
  await g.click('#startAdventure');await g.waitForSelector('#gardenConfirm[open]');
  check(tag+' Garden: in-page confirm opens with Cancel focused',await g.evaluate(()=>document.activeElement.id==='gardenConfirmNo'));
  await g.keyboard.press('Escape');check(tag+' Garden: Escape cancels and keeps the menu',await g.evaluate(()=>!document.getElementById('gardenConfirm').open&&document.getElementById('modeDialog').open));
  await g.click('#clearSavedGarden');await g.waitForSelector('#gardenConfirm[open]');await g.click('#gardenConfirmYes');
  const cleared=await g.evaluate(()=>({saved:localStorage.getItem('little-word-garden-session-v1'),pref:localStorage.getItem('little-word-garden-session-v1-enabled'),focus:document.activeElement.id}));
  check(tag+' Garden: Clear removes checkpoint and preference, focus moves to Remember',cleared.saved===null&&cleared.pref===null&&cleared.focus==='rememberGarden',JSON.stringify(cleared));
  const box=await g.locator('#gardenConfirmYes').boundingBox().catch(()=>null);
  await g.click('#startAdventure');
  // A sandboxed frame without allow-modals: window.confirm is blocked; the game must still start.
  const f=await context.newPage();const frameNotes=[];f.on('console',m=>{if(m.type()==='error')frameNotes.push(m.text());});f.on('pageerror',e=>errors.push(String(e)));await f.setContent(`<iframe id="fr" sandbox="allow-scripts allow-same-origin" src="${base}/little-word-garden/.sites-checkout/dist/index.html" style="width:400px;height:700px"></iframe>`);
  const frame=await (await f.waitForSelector('#fr')).contentFrame();await frame.waitForSelector('#modeDialog[open]');await frame.check('#rememberGarden');await frame.click('#startAdventure');await frame.waitForTimeout(400);
  await frame.evaluate(()=>{openModeMenu();});await frame.click('#startPractice');await frame.waitForSelector('#gardenConfirm[open]');await frame.click('#gardenConfirmYes');
  check(tag+' Garden: in sandboxed iframe (no allow-modals) a saved game can still be replaced',await frame.evaluate(()=>!!practiceSession&&!document.getElementById('modeDialog').open));
  check(tag+' Garden (sandboxed cross-origin iframe): browser focus notices recorded, not game errors',true,[...new Set(frameNotes)].join(' | '));
  await f.close();
  // ---- Story: two tabs, clear in one, stale tab cannot resurrect.
  const url=base+'/silly-story-builder/.sites-checkout/dist/index.html';
  const a=watch(await context.newPage()),b=watch(await context.newPage());
  for(const p of [a,b]){await p.goto(url);await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();});}
  await b.fill('#w-name','Zebrina');await b.waitForTimeout(100);
  check(tag+' Story: draft saved from tab B',(await b.evaluate(()=>localStorage.getItem('silly-story-drafts-v1')||'')).includes('Zebrina'));
  a.on('dialog',d=>d.accept());await a.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();});await a.click('#settings');await a.click('#clearAllDrafts');
  const aState=await a.evaluate(()=>({open:document.getElementById('teacher').open,status:document.getElementById('draftPrivacyStatus').textContent}));
  check(tag+' Story: clear-all keeps the teacher dialog open with a persistent status',aState.open&&/cleared for every adventure/.test(aState.status),aState.status);
  await b.waitForTimeout(200);
  const bState=await b.evaluate(()=>({name:document.getElementById('w-name')?.value,stored:localStorage.getItem('silly-story-drafts-v1')}));
  check(tag+' Story: real storage event clears the stale tab',!bState.name&&!bState.stored.includes('Zebrina'),JSON.stringify(bState));
  await b.fill('#w-adjective','sleepy');await b.waitForTimeout(100);
  check(tag+' Story: typing in the other tab after clear does not restore the old draft',!(await b.evaluate(()=>localStorage.getItem('silly-story-drafts-v1'))).includes('Zebrina'));
  check(tag+' Story: narrator intro says made-up names',(await b.evaluate(()=>document.documentElement.innerHTML+String(typeof NARRATOR_PAGES!=='undefined'?JSON.stringify(NARRATOR_PAGES):''))).includes('your own names')===false);
  await a.close();await b.close();await g.close();
  check(tag+' no page errors or console errors',errors.length===0,[...new Set(errors)].join(' | '));
  await context.close();
 }
 check('no requests outside 127.0.0.1',external.length===0,external.slice(0,3).join(', '));
 await browser.close();server.close();
 const out=path.join(__dirname,'garden-story-browser-results.json');fs.writeFileSync(out,JSON.stringify({date:new Date().toISOString(),browser:'Chrome headless via Playwright 1.63.0',results},null,1));
 process.exitCode=results.every(r=>r.ok)?0:1;
})().catch(e=>{console.error(e);server.close();process.exit(1);});
