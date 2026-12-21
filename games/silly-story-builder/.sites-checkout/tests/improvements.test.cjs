const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
const tools=require('../dist/story-tools.js');
for(const [word,a]of Object.entries({honest:'an',hourglass:'an',honourable:'an',heir:'an',useful:'a',unicorn:'a',university:'a',uniform:'a',unique:'a',one:'a',once:'a',umbrella:'an',apple:'an',orange:'an',penguin:'a',MRI:'an',USB:'a'}))assert.equal(tools.article(word),a,word);
assert.equal(tools.article('herb',{herb:'a'}),'a');assert.equal(tools.article('herb',{herb:'an'}),'an');
assert.equal(tools.parseOverrides('herb=an\nUSEFUL=a').values.useful,'a');assert.ok(tools.parseOverrides('wrong').error);
function harness(store=new Map(),deny=false){
 const nodes=new Map();let focused=null;
 class El{constructor(id=''){this.id=id;this.value='';this.checked=false;this.dataset={};this.style={};this.classList={add(){},remove(){}};this.children=[];this.open=false;this._html=''}set innerHTML(s){this._html=s;for(const tag of s.match(/<[^>]+>/g)||[]){const m=tag.match(/\bid="([^"]+)"/);if(m){const el=new El(m[1]);el.value=tag.match(/\bvalue="([^"]*)"/)?.[1]||'';const k=tag.match(/data-key="([^"]+)"/)?.[1];if(k)el.dataset.key=k;nodes.set(el.id,el)}}}get innerHTML(){return this._html}append(x){this.children.push(x)}setAttribute(k,v){this[k]=v}focus(){focused=this.id}scrollIntoView(){}showModal(){this.open=true}close(){this.open=false}addEventListener(){}querySelector(){return this}replaceChildren(){this.children=[]}}
 const get=id=>{if(!nodes.has(id))nodes.set(id,new El(id));return nodes.get(id)};
 const storage={getItem(k){if(deny)throw Error('Storage denied');return store.get(k)||null},setItem(k,v){if(deny)throw Error('Storage denied');store.set(k,v)}};
 const sandbox={console,localStorage:storage,document:{getElementById:get,querySelectorAll(sel){if(sel==='[data-key]')return [...nodes.values()].filter(n=>n.dataset.key);return []},createElement(){return new El()},body:{style:{}}},window:{confirm(){return true},print(){},listeners:{},addEventListener(k,f){(this.listeners[k]??=[]).push(f)},btoa,TextEncoder,crypto:require('node:crypto').webcrypto},navigator:{clipboard:{writeText:async()=>{}}},setTimeout(){},clearTimeout(){},safeNarrator:x=>x,cancelSpeech(){},renderNarrator(){},narratorOpened:0,openNarrator(){sandbox.narratorOpened++},updateNarratorGuide(){},initVoiceSettings(){},initNarrator(){},refreshVoiceChoices(){},openNarratorSettings(){},narratorSettingsToSave(){return {}},readStory(){}};
 const ctx=vm.createContext(sandbox);
 for(const file of ['teacher-auth.js','story-tools.js','stories.js'])vm.runInContext(fs.readFileSync(path.join(root,'dist',file),'utf8'),ctx,{filename:file});
 vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],ctx,{filename:'actual-index-inline.js'});
 // Real device-local teacher login (teacher-auth.js): creating it also starts the teacher's tab session.
 return {ctx,run:s=>vm.runInContext(s,ctx),get,store,focused:()=>focused,auth:()=>sandbox.window.StudioTeacherAuth,login:(id='Room 4 teacher',pw='story-pw')=>sandbox.window.StudioTeacherAuth._createLogin(id,pw)};
}
const h=harness();
(async()=>{
h.get('w-adjective').value='honest';h.get('w-adjective').oninput();assert.equal(JSON.parse(h.store.get('silly-story-drafts-v1')).drafts['school:beginner'].words.adjective,'honest','actual input autosaves a partial draft');
const defaults="words=Object.fromEntries(Object.entries(defs).map(([k,d])=>[k,d[4][0]]));words.name='Luna';words.name2='Waffles';words.animal='penguin';";
h.run("chosen='school';selectedLevel='advanced';activeStory=leveledStoryBank.advanced.school[0];"+defaults+"words.adjective='honest';revealed=true;render()");
assert.match(h.get('story').innerHTML,/an <mark>honest<\/mark> <mark>penguin<\/mark>/,'actual renderer uses first sound');
h.run("words.adjective='useful';render()");assert.match(h.get('story').innerHTML,/a <mark>useful<\/mark>/);assert.doesNotMatch(h.get('story').innerHTML,/an <mark>useful/);
// Drafts retain both the chosen exact plot and words when changing adventure/level.
h.run("words.adjective='honest';revealed=false;saveDraft();switchContext('space','beginner');words.adjective='tiny';saveDraft();switchContext('school','advanced')");
assert.equal(h.run('words.adjective'),'honest');assert.equal(h.run('activeStory.title'),'The Animal Principal');
h.run("changeLevel('intermediate');words.adjective='sleepy';saveDraft();changeLevel('advanced')");assert.equal(h.run('words.adjective'),'honest');
const resumed=harness(h.store);assert.equal(resumed.run('chosen'),'school');assert.equal(resumed.run('selectedLevel'),'advanced');assert.equal(resumed.run('words.adjective'),'honest');assert.equal(resumed.run('activeStory.title'),'The Animal Principal');
// Actual revision handlers recognize role, then update the rendered sentence and draft.
h.run('revealed=true;render()');h.get('reviseKey').value='adjective';h.get('reviseRole').value='Noun';h.get('checkRole').onclick();assert.match(h.get('revisionFeedback').textContent,/Try again/);h.get('reviseRole').value='Adjective';h.get('checkRole').onclick();assert.match(h.get('revisionFeedback').textContent,/not a mastery score/);h.get('revisionWord').value='useful';h.get('applyRevision').onclick();assert.equal(h.run('words.adjective'),'useful');assert.match(h.get('story').innerHTML,/a <mark>useful/);
// Browser storage is optional; every basic render/input path still works when denied.
const denied=harness(new Map(),true);denied.run(defaults+"revealed=true;render()");assert.match(denied.get('story').innerHTML,/penguin/);assert.match(denied.run('draftWarning'),/visit only/);
// Invalid stored drafts are not executable or trusted as content schemas.
const invalid=new Map([['silly-story-drafts-v1',JSON.stringify({version:1,lastKey:'school:beginner',drafts:{'school:beginner':{chosen:'school',level:'beginner',index:999,words:{name:'Luna'}}}})]]);assert.doesNotThrow(()=>harness(invalid));
// Every built-in remains a complete 14/16/18-sentence story with 12/14/15 prompts.
const counts=h.run("Object.entries(leveledStoryBank).map(([level,groups])=>({level,stories:Object.values(groups).flat().map(s=>({n:s.sentences.length,unique:new Set([...s.text.matchAll(/\\{(\\w+)\\}/g)].map(x=>x[1])).size,unknown:[...s.text.matchAll(/\\{(\\w+)\\}/g)].some(x=>!defs[x[1]]),paragraphs:s.text.split('\\n\\n').length}))}))");
for(const {level,stories}of counts){assert.equal(stories.length,20);for(const s of stories){assert.equal(s.n,{beginner:14,intermediate:16,advanced:18}[level]);assert.equal(s.unique,{beginner:12,intermediate:14,advanced:15}[level]);assert.equal(s.unknown,false);assert.ok(s.paragraphs>=3)}}
// Teacher deletion removes all draft text across contexts but keeps teacher configuration.
await h.login();h.store.set('silly-config','teacher-settings-sentinel');h.get('clearAllDrafts').onclick();
const cleared=JSON.parse(h.store.get('silly-story-drafts-v1'));
assert(Object.values(cleared.drafts).every(d=>Object.keys(d.words).length===0&&!d.reflection));
assert.equal(h.store.get('silly-config'),'teacher-settings-sentinel');
await denied.login();denied.get('clearAllDrafts').onclick();assert.match(denied.get('draftPrivacyStatus').textContent,/No deletion is confirmed/);
console.log('PASS: actual renderer a/an examples; teacher sound overrides; multi-context/reload drafts; revision role check and story update; denied/invalid storage; all60 built-in stories retain sentences/prompts. VM DOM harness, not a browser.');
})().catch(e=>{console.error(e);process.exit(1)});
