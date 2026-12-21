const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const R='/home/user/edu-games/games';
const roots={hub:R+'/moons-game-corner/.sites-checkout/dist',garden:R+'/little-word-garden/.sites-checkout/dist',story:R+'/silly-story-builder/.sites-checkout/dist'};
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.svg':'image/svg+xml','.jpg':'image/jpeg'};
function serve(dir,port){return new Promise(r=>{const s=http.createServer((q,res)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(dir,p);if(!f.startsWith(dir)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)}).listen(port,'127.0.0.1',()=>r(s))})}
const routes=[['hub',8000,'/'],['mathquest',8000,'/mathquest/'],['piano',8000,'/piano/'],['mystery',8000,'/mystery-rescue/'],['catcher',8000,'/letter-catcher/'],['bridge',8000,'/sentence-bridge/'],['garden',8001,'/'],['story',8002,'/']];
const vps={phone:{width:360,height:740,isMobile:true,hasTouch:true},landscape:{width:740,height:360,isMobile:true,hasTouch:true},tablet:{width:768,height:1024,isMobile:true,hasTouch:true},desktop:{width:1366,height:768},zoom200:{width:683,height:384}};
(async()=>{const servers=[await serve(roots.hub,8000),await serve(roots.garden,8001),await serve(roots.story,8002)];
const b=await chromium.launch();const out=[];fs.mkdirSync('/tmp/bt/shots',{recursive:true});
for(const mode of ['normal','denied']){for(const [name,port,p] of routes){for(const [vn,vp] of Object.entries(vps)){if(mode==='denied'&&vn!=='phone')continue;
 const ctx=await b.newContext({viewport:{width:vp.width,height:vp.height},isMobile:!!vp.isMobile,hasTouch:!!vp.hasTouch,deviceScaleFactor:1});
 if(mode==='denied')await ctx.addInitScript(()=>{for(const k of ['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw new DOMException('denied','SecurityError')}});try{delete window.speechSynthesis}catch(e){};Object.defineProperty(window,'speechSynthesis',{value:undefined})});
 const pg=await ctx.newPage();const r={route:name,vp:vn,mode,errors:[],console:[],external:[]};
 pg.on('pageerror',e=>r.errors.push(String(e).slice(0,200)));pg.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))r.console.push(m.text().slice(0,200))});
 pg.on('request',q=>{if(!/^http:\/\/127\.0\.0\.1|^data:|^blob:/.test(q.url()))r.external.push(q.url())});
 await ctx.route(u=>!/^http:\/\/127\.0\.0\.1/.test(u.href),rt=>rt.abort());
 try{await pg.goto(`http://127.0.0.1:${port}${p}`,{waitUntil:'load',timeout:15000});await pg.waitForTimeout(1200);
 r.overflowX=await pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 // keyboard tab through first 25 focus stops; record whether focus is visible (outline or box-shadow)
 const tabs=[];for(let i=0;i<25;i++){await pg.keyboard.press('Tab');tabs.push(await pg.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const s=getComputedStyle(e);const rc=e.getBoundingClientRect();return {tag:e.tagName,name:(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,30),vis:(s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0)||s.boxShadow!=='none',w:Math.round(rc.width),h:Math.round(rc.height),off:rc.width===0||rc.height===0}}))}
 const f=tabs.filter(Boolean);r.focusStops=f.length;r.noVisibleFocus=[...new Set(f.filter(t=>!t.vis).map(t=>t.tag+':'+t.name))].slice(0,6);r.small=[...new Set(f.filter(t=>!t.off&&(t.w<24||t.h<24)).map(t=>t.tag+':'+t.name+` ${t.w}x${t.h}`))].slice(0,6);
 if(mode==='normal'&&['phone','desktop','zoom200'].includes(vn))await pg.screenshot({path:`/tmp/bt/shots/${name}-${vn}.jpg`,quality:50});
 }catch(e){r.errors.push('NAV '+e.message.slice(0,150))}
 out.push(r);await ctx.close()}}}
await b.close();servers.forEach(s=>s.close());fs.writeFileSync('/tmp/bt/sweep.json',JSON.stringify(out,null,1));
for(const r of out)console.log(r.mode,r.route,r.vp,'ovX',r.overflowX,'err',r.errors.length,'cons',r.console.length,'ext',r.external.length,'focus',r.focusStops,'noVis',r.noVisibleFocus?.length,'small',r.small?.length)})();
