const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [mode,init] of [['storage',()=>{for(const k of ['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw new DOMException('denied','SecurityError')}})}],['nospeech',()=>{for(const o of [window,Window.prototype,Object.getPrototypeOf(window)]){try{delete o.speechSynthesis;delete o.SpeechSynthesisUtterance}catch(e){}};window.__hasSpeech='speechSynthesis' in window}]])
for(const u of ['http://127.0.0.1:8000/','http://127.0.0.1:8000/mathquest/','http://127.0.0.1:8000/piano/','http://127.0.0.1:8000/mystery-rescue/','http://127.0.0.1:8000/letter-catcher/','http://127.0.0.1:8000/sentence-bridge/','http://127.0.0.1:8001/','http://127.0.0.1:8002/']){
const c=await b.newContext({viewport:{width:360,height:740}});await c.addInitScript(init);const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(String(x).slice(0,160)+' @'+(x.stack||'').split('\n')[1]));
await p.goto(u);await p.waitForTimeout(800);
// click first few buttons to exercise
for(let i=0;i<4;i++){const bt=await p.$$('button:visible');if(!bt[i])break;try{await bt[i].click({timeout:1500});await p.waitForTimeout(300)}catch(x){}}
console.log(mode,u,e.length?JSON.stringify(e):'ok');await c.close()}
if(process.argv[2]==='story'){} 
const c=await b.newContext({viewport:{width:683,height:384}});const p=await c.newPage();await p.goto('http://127.0.0.1:8002/');await p.waitForTimeout(800);
console.log(await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(e=>e.tagName+'.'+e.className+'#'+e.id+' r='+Math.round(e.getBoundingClientRect().right))));
const g=await (await b.newContext()).newPage();await g.goto('http://127.0.0.1:8001/');await g.waitForTimeout(800);console.log(await g.evaluate(()=>[...document.querySelectorAll('input[type=checkbox],input[type=radio]')].map(e=>e.id+' '+(e.labels[0]?.textContent||'').trim().slice(0,40)+' lab:'+Math.round(e.labels[0]?.getBoundingClientRect().height||0))));
await b.close()})();
