const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const urls=['http://127.0.0.1:8000/','http://127.0.0.1:8000/mathquest/','http://127.0.0.1:8000/piano/','http://127.0.0.1:8000/mystery-rescue/','http://127.0.0.1:8000/letter-catcher/','http://127.0.0.1:8000/sentence-bridge/','http://127.0.0.1:8001/','http://127.0.0.1:8002/'];
for(const u of urls){const c=await b.newContext({viewport:{width:360,height:740},hasTouch:true,isMobile:true});const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(String(x).slice(0,120)));
await p.goto(u);await p.waitForTimeout(900);
// dismiss intro dialogs
for(const t of ['Skip intro','Skip','닫기','Close']){const x=p.getByRole('button',{name:t,exact:true});if(await x.count()&&await x.first().isVisible())try{await x.first().click({timeout:800})}catch(_){}}
const cands=await p.$$eval('button,a,[role=button]',els=>els.filter(e=>e.offsetParent&&/teacher|교사|선생|⚙/i.test((e.getAttribute('aria-label')||'')+e.textContent)).map((e,i)=>{e.setAttribute('data-cand',i);return (e.getAttribute('aria-label')||e.textContent).trim().slice(0,40)}));
let res='no teacher button visible';
if(cands.length){await p.click('[data-cand="0"]',{timeout:2000}).catch(x=>res='click fail');await p.waitForTimeout(500);
 const st=await p.evaluate(()=>{const d=document.querySelector('.sta-dialog');const open=[...document.querySelectorAll('dialog[open]')].map(x=>x.id||x.className);return {sta:!!d&&d.open,title:d&&d.querySelector('h2').textContent,focus:document.activeElement&&document.activeElement.id,open}});res=JSON.stringify(st)}
console.log(u,'| btn:',cands[0],'|',res,e.length?'ERR '+e:'');await c.close()}
await b.close()})();
