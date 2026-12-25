// node naming-mist.mjs : L5 081 to 100, one miss and then the right number: is the tower seen after the miss, do the protractor numbers come back
import * as s from './angles-lib.mjs';
const v=await s.serve(),b=await s.chromium.launch(),p=await s.start(b,v.url,'ko','390x844');let c=0,n=0;const bad=[];
for(let i=81;i<=100;i++){const z=await s.show(p,'L5-'+String(i).padStart(3,'0')),a=parseInt(z.choices.ko[z.answer]);await s.set(p,z,a>90?a-65:a+65);await s.fire(p);await p.waitForTimeout(150);
const g=await p.evaluate(()=>{const L=__rr.puzzle.layout,S=document.querySelector('.sa-stage'),o=S.getBoundingClientRect(),t=document.querySelector('.tw'),r=t.getBoundingClientRect();return [Math.atan2(L.cy-(r.top+r.height/2-o.top),r.left+r.width/2-o.left-L.cx)*180/Math.PI,getComputedStyle(t).visibility!=='hidden']}).catch(()=>null);n++;if(g&&g[1])c++;
await s.set(p,z,a);await s.fire(p);await p.waitForTimeout(100);if(await p.locator('.sa-n.misty').count())bad.push(i)}
console.log('tower in sight after one miss',c,'of',n,'; numbers still hidden after the hit:',bad.join());await b.close();v.close();process.exit()
