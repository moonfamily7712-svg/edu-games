'use strict';
// Regressions for the 2026-12-21 Claude review findings on Silly Story Builder:
// SP-C-01 (cross-tab / bfcache draft resurrection), SP-C-03, SP-C-03c, A11Y-C-18, A11Y-C-19, A11Y-C-20.
// Reuses the VM DOM harness from improvements.test.cjs. Not a browser.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
const testSrc=fs.readFileSync(path.join(__dirname,'improvements.test.cjs'),'utf8');
const harness=new Function('require','fs','path','vm','root','html','__dirname',testSrc.slice(testSrc.indexOf('function harness('),testSrc.indexOf('const h=harness();'))+';return harness;')(require,fs,path,vm,root,html,__dirname);
const KEY='silly-story-drafts-v1',stored=store=>store.get(KEY)||'';
const notice=tab=>tab.get('game').children.filter(n=>n.id==='draftNotice').at(-1);
const fire=(tab,type,event)=>{for(const f of tab.ctx.window.listeners[type]||[])f(event);};
(async()=>{

// SP-C-01: a stale second tab cannot write cleared drafts back, on render, on input, or via storage/pageshow events.
{const store=new Map(),a=harness(store),b=harness(store);
 b.get('w-name').value='Zebrina';b.get('w-name').oninput();b.run("switchContext('space','advanced')");b.get('w-adjective').value='sparkly';b.get('w-adjective').oninput();
 assert(stored(store).includes('Zebrina')&&stored(store).includes('sparkly'));
 await a.login();a.get('clearAllDrafts').onclick();assert(!stored(store).includes('Zebrina'));assert.equal(JSON.parse(stored(store)).generation,1);
 b.run('render()');assert(!stored(store).includes('Zebrina'),'stale render does not resurrect other contexts');assert(!stored(store).includes('sparkly'),'stale render does not resurrect its own context');assert.equal(b.run('words.adjective'),undefined);
 const reload=harness(store);reload.run("switchContext('school','beginner')");assert.equal(reload.run('words.name'),undefined);}
{const store=new Map(),a=harness(store),b=harness(store);b.get('w-name').value='Zebrina';b.get('w-name').oninput();await a.login();a.get('clearAllDrafts').onclick();
 // Typing in the stale tab: the first save notices the clear instead of writing the old object.
 b.get('w-name').value='Zebrina2';b.get('w-name').oninput();assert(!stored(store).includes('Zebrina'));assert.equal(b.run('words.name'),undefined);assert.match(notice(b).textContent,/cleared in another window/);}
{const store=new Map(),a=harness(store),b=harness(store);b.get('w-name').value='Zebrina';b.get('w-name').oninput();await a.login();a.get('clearAllDrafts').onclick();
 fire(b,'storage',{key:KEY});assert.equal(b.run('words.name'),undefined,'storage event reloads drafts');assert(!stored(store).includes('Zebrina'));
 fire(b,'storage',{key:'silly-config'});assert.equal(b.run('words.name'),undefined);}
{const store=new Map(),a=harness(store),b=harness(store);b.get('w-name').value='Zebrina';b.get('w-name').oninput();await a.login();a.get('clearAllDrafts').onclick();
 fire(b,'pageshow',{persisted:false});assert.equal(b.run('words.name'),'Zebrina','a normal pageshow does nothing');
 fire(b,'pageshow',{persisted:true});assert.equal(b.run('words.name'),undefined,'bfcache restore reloads drafts');assert(!stored(store).includes('Zebrina'));}
// Per-draft "Clear this draft" in one tab is respected by another tab on the same adventure and level.
{const store=new Map(),a=harness(store),b=harness(store);b.get('w-name').value='Zebrina';b.get('w-name').oninput();a.run('drafts=StoryTools.readDrafts(draftStorage);loadContext();render()');assert.equal(a.run('words.name'),'Zebrina');
 notice(a).children[0].onclick();assert(!stored(store).includes('Zebrina'));assert.equal(JSON.parse(stored(store)).cleared['school:beginner'],1);
 b.get('w-adjective').value='sleepy';b.get('w-adjective').oninput();assert(!stored(store).includes('Zebrina'),'stale tab does not restore the cleared draft');}
// A fresh edit after a clear in the same tab is saved normally, and other contexts written by other tabs are kept (merge, not overwrite).
{const store=new Map(),a=harness(store),b=harness(store);await a.login();a.get('clearAllDrafts').onclick();a.get('w-name').value='Pickle';a.get('w-name').oninput();
 b.run("switchContext('jungle','beginner')");b.get('w-adjective').value='muddy';b.get('w-adjective').oninput();a.get('w-name').value='Pickles';a.get('w-name').oninput();
 const data=JSON.parse(stored(store));assert.equal(data.drafts['school:beginner'].words.name,'Pickles');assert.equal(data.drafts['jungle:beginner'].words.adjective,'muddy');}
// Older payloads without clear markers still load.
{const old=new Map([[KEY,JSON.stringify({version:1,lastKey:'space:beginner',drafts:{'space:beginner':{chosen:'space',level:'beginner',index:0,words:{name:'Luna'},revealed:false}}})]]);const t=harness(old);assert.equal(t.run('chosen'),'space');assert.equal(t.run('words.name'),'Luna');assert.equal(t.run('draftGeneration'),0);}

// A11Y-C-18/19: clear-all keeps the teacher dialog open (unsaved edits kept) and reports in its persistent status region; opening settings clears stale status.
{const t=harness();await t.login();t.get('settings').onclick();assert(t.get('teacher').open);t.get('customTitle').value='Unsaved title';t.get('clearAllDrafts').onclick();
 assert(t.get('teacher').open,'dialog stays open');assert.equal(t.get('customTitle').value,'Unsaved title');assert.match(t.get('draftPrivacyStatus').textContent,/cleared for every adventure.*Unsaved changes in this window are still here/);
 t.get('close').onclick();t.get('settings').onclick();assert.equal(t.get('draftPrivacyStatus').textContent,'');
 const d=harness(new Map(),true);await d.login();d.get('settings').onclick();d.get('clearAllDrafts').onclick();assert.match(d.get('draftPrivacyStatus').textContent,/No deletion is confirmed/);d.get('close').onclick();d.get('settings').onclick();assert.equal(d.get('draftPrivacyStatus').textContent,'','stale failure removed on open');}
assert(/<div class="toast hidden" id="toast" role="status">/.test(html));assert(/toastTimer=setTimeout\(\(\)=>el\.classList\.add\('hidden'\),8000\)/.test(html),'toast stays at least 8 s');

// SP-C-03c: honest wording when the saved copy of "Clear this draft" could not be deleted.
{const d=harness(new Map(),true);d.get('w-name').value='Zed';d.get('w-name').oninput();notice(d).children[0].onclick();assert.match(notice(d).textContent,/Cleared in this tab only\. Deleting the saved copy could not be confirmed/);}

// SP-C-03: child-facing copy never invites real or own names, except the "rather than your real name" warning.
{const copy=['index.html','narrator.js','stories.js'].map(f=>fs.readFileSync(path.join(root,'dist',f),'utf8')).join('\n').replace(/rather than your real name/g,'');
 assert.doesNotMatch(copy,/your own names?\b|\byour name\b|\breal names?\b/i);assert.match(fs.readFileSync(path.join(root,'dist/narrator.js'),'utf8'),/add made-up names/);}

// A11Y-C-20: the voice list is rebuilt only when the on-device voice set changes, never while focused; one announcement channel.
{assert.doesNotMatch(html,/<select id="voiceChoice"[^>]*aria-describedby="voiceStatus"/);assert.match(html,/id="voiceStatus" role="status"/);
 const nodes=new Map();let rebuilds=0,voices=[{name:'Ana',lang:'en-US',voiceURI:'ana',localService:true}];const listeners={};
 class El{constructor(id){this.id=id;this.value='';this.textContent='';this.children=[];this.disabled=false;this.ls={};this.open=false}append(x){this.children.push(x)}replaceChildren(){rebuilds++;this.children=[]}addEventListener(k,f){(this.ls[k]??=[]).push(f)}}
 const $=id=>{if(!nodes.has(id))nodes.set(id,new El(id));return nodes.get(id)};const doc={activeElement:null,createElement:()=>new El('')};
 const ctx=vm.createContext({$,document:doc,config:{voiceURI:''},toast(){},window:{SpeechSynthesisUtterance:class{},speechSynthesis:{getVoices:()=>voices,addEventListener:(k,f)=>{(listeners[k]??=[]).push(f)},cancel(){}},addEventListener(){}}});
 vm.runInContext(fs.readFileSync(path.join(root,'dist/speech.js'),'utf8'),ctx);vm.runInContext('initVoiceSettings()',ctx);const changed=()=>listeners.voiceschanged.forEach(f=>f());
 assert.equal(rebuilds,1);$('voiceChoice').onchange();const hint=$('voiceStatus').textContent;changed();changed();assert.equal(rebuilds,1,'same voice set: no rebuild');assert.equal($('voiceStatus').textContent,hint,'hint is kept');
 voices=[...voices,{name:'Ben',lang:'en-GB',voiceURI:'ben',localService:true}];doc.activeElement=$('voiceChoice');changed();assert.equal(rebuilds,1,'deferred while the list is focused');
 doc.activeElement=null;$('voiceChoice').ls.blur.forEach(f=>f());assert.equal(rebuilds,2,'rebuilt once focus leaves');assert.equal($('voiceChoice').children.length,3);changed();assert.equal(rebuilds,2);}
console.log('PASS: cross-tab/bfcache clear cannot resurrect drafts (generation + per-draft markers, storage/pageshow sync, merge-on-save, legacy payloads); clear-all keeps teacher dialog with persistent status; stale status reset; honest per-draft failure; made-up-name copy; voice list rebuilt only on real change and not while focused. VM harness, not a browser.');
})().catch(e=>{console.error(e);process.exit(1)});
