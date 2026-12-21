// Regressions for the 2026-12-21 independent QA (QA-C-08..16) and safety/privacy (SP-C-04, SP-C-06, SP-C-07) findings.
// Drives the shipped app.js handlers in the check-rounds.cjs VM harness with fake media APIs. Not a browser or microphone test.
const fs=require('node:fs'),assert=require('node:assert/strict');
let prefix=fs.readFileSync('check-rounds.cjs','utf8').split('(async()=>')[0];
const swap=(a,b)=>{assert(prefix.includes(a),'harness anchor missing: '+a);prefix=prefix.replace(a,b)};
swap('function harness(){','function harness(seed={}){const audioUrls=[],gum=[],tracks=[],recorders=[];let confirmAnswer=true,confirms=0;');
swap("localStorage:{getItem:()=>null,setItem(){}}","localStorage:{m:new Map(Object.entries(seed)),deny:false,getItem(k){return this.m.has(k)?this.m.get(k):null},setItem(k,v){if(this.deny)throw new Error('denied');this.m.set(k,String(v))}}");
swap("close(){this.open=false;this.onclose?.()},setPointerCapture(){},addEventListener(){}","close(){this.open=false;this.onclose?.();for(const [t,f] of (this._l||[]).splice(0))if(t==='close')f()},setPointerCapture(){},addEventListener(t,f){(this._l=this._l||[]).push([t,f])},appendChild(n){this.children=[...(this.children||[]),n]}");
swap('document:{querySelector:node,','document:{createElement:tag=>({tagName:tag.toUpperCase()}),querySelector:node,');
swap('class Audio{play(){','class Audio{constructor(url){this.url=url;audioUrls.push(url)}play(){');
swap('Image:class{},console,Math',"Image:class{},FileReader:class{readAsDataURL(file){this.result=file.data;queueMicrotask(()=>this.onload?.())}},Blob:class{constructor(parts,o){this.size=4;this.data='data:'+(o?.type||'audio/webm')+';base64,AAAA'}},navigator:{mediaDevices:{getUserMedia:()=>new Promise((resolve,reject)=>gum.push({resolve,reject}))}},MediaRecorder:class{constructor(s){this.stream=s;this.state='inactive';this.mimeType='audio/webm';recorders.push(this)}start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable?.({data:'x'});this.onstop?.()}},queueMicrotask,confirm:()=>{confirms++;return confirmAnswer},alert(){},console,Math");
swap('return {run,advance,node,','return {c,audioUrls,gum,tracks,recorders,grant(i=gum.length-1){const t={stopped:false,stop(){this.stopped=true}};tracks.push(t);gum[i].resolve({getTracks:()=>[t]});return t},answer:v=>confirmAnswer=v,confirms:()=>confirms,stored:k=>c.localStorage.m.get(k),run,advance,node,');
const harness=new Function('require',prefix+';return harness;')(require);
const flush=async()=>{for(let i=0;i<40;i++)await Promise.resolve()};
const clip='data:audio/webm;base64,AAAA',clip2='data:audio/ogg;base64,BBBB',png='data:image/png;base64,iVBORw0KGgo=';
const pass=[];

(async()=>{
// SP-C-04 / QA-C-12: word recorder stops on close, discards late grants and editor replacement, and needs review before saving.
{const h=harness();h.run('settings()');h.node('#mediaWord').value='cat';
 h.node('#recordAudio').onclick();const t=h.grant();await flush();assert.equal(h.recorders.at(-1).state,'recording');
 h.node('#modal').close();await flush();assert(t.stopped,'mic track stops when settings close');assert.equal(h.recorders.at(-1).state,'inactive');
 await h.advance(11000);assert.equal(h.run('Object.keys(cfg.media).length'),0,'closed recording is discarded, not saved');assert(!String(h.stored('catcher-settings')||'').includes('data:audio'));
 h.run('settings()');const p=h.node('#recordAudio').onclick();h.node('#modal').close();const late=h.grant();await p;await flush();assert(late.stopped,'permission granted after close is stopped immediately');assert.equal(h.recorders.length,1,'no recorder starts after close');
 h.run('settings()');h.node('#recordAudio').onclick();const t2=h.grant();await flush();h.run('settings()');assert(t2.stopped,'editor re-render (load/reset/save setup) stops the mic');await h.advance(11000);assert.equal(h.run('Object.keys(cfg.media).length'),0);
 // Normal adult flow: record, stop, preview/check, save into the word chosen when recording.
 h.node('#mediaWord').value='cat';h.node('#recordAudio').onclick();const t3=h.grant();await flush();h.node('#recordAudio').onclick();await flush();assert(t3.stopped);
 assert.equal(h.run('Object.keys(cfg.media).length'),0,'stop does not auto-save');assert(h.node('#mediaStatus').textContent.includes('ready'));
 h.node('#saveAudio').onclick();assert.equal(h.run('Object.keys(cfg.media).length'),0,'unchecked clip is not saved');assert(h.node('#mediaStatus').textContent.includes('check'));
 h.node('#audioReviewed').checked=true;h.node('#saveAudio').onclick();assert.equal(h.run('cfg.media.cat.audio'),clip);assert(h.stored('catcher-settings').includes('"cat":{"audio":"data:audio/webm'));
 // The 10 s limit also stops the track.
 h.node('#recordAudio').onclick();const t4=h.grant();await flush();await h.advance(10001);assert(t4.stopped,'10 s limit stops the track');
 pass.push('SP-C-04/QA-C-12');}

// QA-C-11: rapid double activation makes one microphone request per recorder; Stop leaves no live track.
for(const id of ['#recordSound','#recordAudio']){const h=harness();h.run('settings()');
 h.node(id).onclick();h.node(id).onclick();assert.equal(h.gum.length,1,id+' double tap requests the mic once');assert.equal(h.node(id).disabled,true,'button disabled while permission is pending');
 h.grant(0);await flush();assert.equal(h.node(id).disabled,false);h.node(id).onclick();await flush();h.node('#modal').close();await h.advance(11000);
 assert(h.tracks.every(t=>t.stopped),id+' no orphaned track');assert(h.recorders.every(r=>r.state==='inactive'));}
pass.push('QA-C-11');

// QA-C-15: older setups without media keys keep the current library; replacing a non-empty library asks first.
{const old={group:'beginner',audio:'sounds',count:5,goal:10},withSounds={group:'team-ai',soundMedia:{'rain:ai':{audio:clip2,reviewed:true}},media:{},characterImage:'',narratorImage:''};
 const seed={'catcher-presets':JSON.stringify({'Old setup':old,'New setup':withSounds}),'catcher-settings':JSON.stringify({soundMedia:{'ship:sh':{audio:clip,reviewed:true}},media:{cat:{audio:clip}}})};
 const h=harness(seed);h.run('settings()');h.node('#preset').value='Old setup';h.node('#loadPreset').onclick();
 assert.equal(h.run("Object.keys(cfg.soundMedia).join()"),'ship:sh');assert.equal(h.run('cfg.media.cat.audio'),clip);assert.equal(h.confirms(),0);assert(JSON.parse(h.stored('catcher-settings')).soundMedia['ship:sh']);
 h.answer(false);h.node('#preset').value='New setup';h.node('#loadPreset').onclick();assert.equal(h.confirms(),1,'confirm before replacing non-empty library');
 assert.equal(h.run("Object.keys(cfg.soundMedia).join()"),'ship:sh','cancel keeps current recordings');assert.equal(h.run('cfg.group'),'team-ai','other settings still load');assert(h.node('#saved').textContent.includes('kept'));
 h.answer(true);h.node('#preset').value='New setup';h.node('#loadPreset').onclick();assert.equal(h.run("Object.keys(cfg.soundMedia).join()"),'rain:ai','OK replaces with the setup library');
 pass.push('QA-C-15');}

// QA-C-14: setups are deep copies; Reset clears word media and never mutates defaults.
{const h=harness();h.run("cfg.listEdits={'team-ai':['rain']}");h.run('settings()');h.node('#presetName').value='Class A';h.node('#savePreset').onclick();
 h.node('#mediaWord').value='cat';h.node('#wordAudio').files=[{type:'audio/webm',size:6,data:clip}];h.node('#wordAudio').onchange();await flush();h.node('#audioReviewed').checked=true;h.node('#saveAudio').onclick();assert.equal(h.run('cfg.media.cat.audio'),clip);assert.equal(h.run("!!presets['Class A'].media.cat"),false,'existing setup unchanged in memory');assert.equal(JSON.parse(h.stored('catcher-presets'))['Class A'].media.cat,undefined);
 h.run("cfg.listEdits['team-ai'].push('train')");assert.deepEqual(JSON.parse(JSON.stringify(h.run("presets['Class A'].listEdits['team-ai']"))),['rain'],'list edits deep-copied');
 h.node('#reset').onclick();assert.equal(h.run('Object.keys(cfg.media).length'),0);assert.equal(h.run('Object.keys(defaults.media).length'),0);assert.equal(h.run('cfg.media===defaults.media'),false);
 pass.push('QA-C-14');}

// SP-C-06: clear-all also strips every saved setup, with honest failure wording.
{const h=harness();h.run(`cfg.media={cat:{audio:'${clip}',picture:'${png}'}};cfg.soundMedia={'ship:sh':{audio:'${clip}',reviewed:true}};cfg.characterImage='${png}';cfg.narratorImage='${png}'`);h.run('settings()');h.node('#presetName').value='X';h.node('#savePreset').onclick();
 assert(h.stored('catcher-presets').includes('data:'));h.node('#clearMedia').onclick();
 for(const k of ['catcher-settings','catcher-presets'])assert(!h.stored(k).includes('data:'),k+' still holds media');
 assert(h.node('#mediaStatus').textContent.includes('saved setups'));h.node('#preset').value='X';h.node('#loadPreset').onclick();assert.equal(h.run('Object.keys(cfg.media).length+Object.keys(cfg.soundMedia).length'),0);
 h.run(`presets.X.media={cat:{audio:'${clip}'}}`);h.c.localStorage.deny=true;h.run('settings()');h.node('#clearMedia').onclick();assert(h.node('#mediaStatus').textContent.includes('could not be confirmed'));
 pass.push('SP-C-06');}

// QA-C-13 / SP-C-07: stored, preset and uploaded media are validated; images built with DOM properties.
{const bad={media:{cat:{audio:'https://example.invalid/track.mp3',picture:'x" onerror="globalThis.__xss=1'},dog:{audio:'data:text/html;base64,PHNjcmlwdD4=',picture:'https://example.invalid/a.png'},hen:{picture:png,audio:clip}},characterImage:'https://example.invalid/c.png',narratorImage:'javascript:alert(1)'};
 const h=harness({'catcher-settings':JSON.stringify(bad),'catcher-presets':JSON.stringify({Tampered:{...bad,characterImage:'data:image/svg+xml;base64,PHN2Zz4='}})});
 assert.deepEqual(JSON.parse(h.run('JSON.stringify(cfg.media)')),{hen:{picture:png,audio:clip}});assert.equal(h.run('cfg.characterImage+cfg.narratorImage'),'');
 {const pr=h.run("wordAudio('cat')");await h.advance(9000);await pr;}assert(!h.audioUrls.some(u=>/^https?:/.test(u)),'no remote audio request');
 h.run("picture('cat')");assert.equal(h.node('#picture').textContent,'🐱');assert(!String(h.node('#picture').innerHTML||'').includes('onerror'));
 h.run("picture('hen')");const img=h.node('#picture').children.at(-1);assert.equal(img.tagName,'IMG');assert.equal(img.src,png);assert.equal(img.alt,'hen');
 h.run('settings()');h.node('#preset').value='Tampered';h.node('#loadPreset').onclick();assert.equal(h.run("cfg.characterImage"),'','svg/remote character image rejected on preset load');assert.equal(h.run("cfg.media.cat"),undefined);
 h.node('#mediaWord').value='dog';h.node('#wordAudio').files=[{type:'text/html',size:3000,data:'data:text/html;base64,PHNjcmlwdD4='}];h.node('#wordAudio').onchange();await flush();
 h.node('#audioReviewed').checked=true;h.node('#saveAudio').onclick();assert.equal(h.run('cfg.media.dog'),undefined,'non-audio upload rejected');
 h.node('#wordPicture').files=[{type:'text/html',size:30,data:'data:text/html;base64,AAAA'}];h.node('#wordPicture').onchange();assert(h.node('#mediaStatus').textContent.includes('image'));
 const app=fs.readFileSync('dist/app.js','utf8');assert(!/<img[^>]*\$\{/.test(app),'no template-literal <img> with interpolated src');assert(!/src="'\s*\+/.test(app),'no concatenated <img src>');
 pass.push('QA-C-13/SP-C-07');}

// QA-C-09: a checked word-specific split-vowel recording plays in any word set; long-all infers the split from list membership.
{const h=harness();h.run(`cfg.soundMedia=CatcherAudio.soundMap({'cake:a_e':{audio:'${clip}',reviewed:true}})`);
 for(const g of ['long-a-e','long-all','sight-nouns','sight-plus-nouns','everything','custom']){h.run(`cfg.group='${g}'`);h.audioUrls.length=0;const pr=h.run("CatcherAudio.blend('cake','sounds',soundOptions('cake'))");await h.advance(30000);await pr;assert(h.audioUrls.includes(clip),'cake:a_e plays in '+g);}
 h.run("cfg.group='long-all'");assert.equal(h.run("soundOptions('bike').splitVowel"),'i');assert(h.run("CatcherAudio.parts('bike',cfg.group,soundOptions('bike')).some(p=>p.key==='i_e')"));
 h.run("cfg.group='sight-nouns';cfg.soundMedia={}");assert(!h.run("CatcherAudio.parts('cake',cfg.group,soundOptions('cake')).some(p=>p.key==='a_e')"),'no recording: no guessed split outside long lists');
 pass.push('QA-C-09');}

// QA-C-16: MIME parameters/spaces normalised; m4a and wave accepted.
{const h=harness();assert(h.run("CatcherAudio.validAudio('data:audio/ogg; codecs=opus;base64,AAAA')"));assert(h.run("CatcherAudio.validAudio('data:audio/x-m4a;base64,AAAA')"));assert(!h.run("CatcherAudio.validAudio('data:audio/x-evil;base64,AAAA')"));
 for(const t of ['audio/x-m4a','audio/wave','audio/aac','Audio/Ogg; codecs=opus'])assert(h.run(`!!CatcherAudio.audioType('${t}')`),t);assert(!h.run("CatcherAudio.audioType('text/html')"));
 assert.equal(h.run("CatcherAudio.cleanAudio('data:audio/ogg; codecs=opus;base64,AAAA')"),'data:audio/ogg;codecs=opus;base64,AAAA');
 h.run('settings()');h.node('#mediaWord').value='ship';h.node('#soundUnit').value='sh';h.node('#soundScope').value='word';h.node('#soundFile').files=[{type:'audio/x-m4a',size:6,data:'data:audio/x-m4a;base64,AAAA'}];h.node('#soundFile').onchange();await flush();h.node('#soundReviewed').checked=true;h.node('#saveSound').onclick();assert(h.run("cfg.soundMedia['ship:sh']?.reviewed"),'m4a sound saved');
 pass.push('QA-C-16');}

// QA-C-08 / QA-C-10: exception grouping, and only playable patterns can be saved.
{const h=harness();const seg=w=>h.run(`CatcherAudio.parts('${w}','').map(p=>p.key).join('.')`);
 assert.equal(seg('going'),'g.o.i.ng');assert.equal(seg('doing'),'d.o.i.ng');assert.equal(seg('does'),'d.o.e.s');assert.equal(seg('away'),'a.w.ay');assert.equal(seg('eye'),'e.y.e');assert.equal(seg('goes'),'g.oe.s');assert.equal(seg('coin'),'c.oi.n');
 h.audioUrls.length=0;const pr=h.run(`CatcherAudio.blend('going','sounds',{word:'going',recordings:CatcherAudio.soundMap({oi:{audio:'${clip}',reviewed:true}}),group:'sight-grade1',shortVowels:false})`);await h.advance(30000);await pr;assert(!h.audioUrls.includes(clip),'general oi not used in going');
 h.run('settings()');const save=(word,unit,scope='word')=>{h.node('#mediaWord').value=word;h.node('#soundUnit').value=unit;h.node('#soundScope').value=scope;h.node('#soundFile').files=[{type:'audio/webm',size:6,data:clip}];h.node('#soundFile').onchange();};
 for(const [w,u,scope,ok] of [['car','ar','word',false],['knee','kn','word',false],['catch','tch','word',false],['bird','ir','word',false],['going','oi','word',false],['car','ar','general',false],['ship','sh','word',true],['cake','a_e','word',true],['rain','ai','general',true],['change','a_e','word',false]]){save(w,u,scope);await flush();h.node('#soundReviewed').checked=true;h.node('#saveSound').onclick();const key=(scope==='word'?w+':':'')+u;assert.equal(h.run(`!!cfg.soundMedia['${key}']`),ok,key);if(!ok)assert(/does not play|not a pattern/.test(h.node('#soundStatus').textContent),key+' explains');}
 pass.push('QA-C-08/QA-C-10');}

console.log('PASS review fixes: '+pass.join(', ')+'.');
})().catch(e=>{console.error(e);process.exitCode=1});
