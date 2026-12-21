// Source-level reproduction: execute the shipped mode handler with storage denied.
// This is a VM test, not a real browser/device test.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../../..');
for(const relative of ['games/little-letter-catcher/.sites-checkout/dist/app.js','games/moons-game-corner/.sites-checkout/dist/letter-catcher/app.js']){
 const text=fs.readFileSync(path.join(root,relative),'utf8');
 const registration=text.split('\n').find(line=>line.startsWith("document.querySelectorAll('[data-mode]')"));
 assert(registration,'Expected shipped mode handler');
 const button={dataset:{mode:'guided'}},calls=[];
 const c={document:{querySelectorAll:()=>[button]},cfg:{tutorial:true},sessionStorage:{getItem(){throw Object.assign(new Error('Storage access denied'),{name:'SecurityError'})}},tutorial:m=>calls.push(['tutorial',m]),start:m=>calls.push(['start',m])};
 vm.runInNewContext(registration,c,{filename:relative});
 assert.throws(()=>button.onclick(),e=>e.name==='SecurityError');
 assert.equal(calls.length,0,'Neither tutorial nor game starts');
 console.log(JSON.stringify({finding:'Mode selection throws before starting when sessionStorage is denied',source:relative,mode:'guided',tutorialDefault:true,exception:'SecurityError',gameStarted:false}));
}
