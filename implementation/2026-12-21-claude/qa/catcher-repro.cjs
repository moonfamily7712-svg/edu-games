'use strict';
// Read-only reproductions against the shipped Little Letter Catcher standalone dist.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ROOT='/home/user/edu-games/games/little-letter-catcher/.sites-checkout';process.chdir(ROOT);
const out=[];const log=(id,ok,msg)=>out.push((ok?'REPRODUCED ':'not reproduced ')+id+': '+msg);
let prefix=fs.readFileSync(path.join(ROOT,'check-rounds.cjs'),'utf8').split('(async()=>')[0];
prefix=prefix.replace('function harness(){','function harness(seed={}){');
prefix=prefix.replace("localStorage:{getItem:()=>null,setItem(){}}","localStorage:{_m:new Map(Object.entries(seed)),getItem(k){return this._m.has(k)?this._m.get(k):null},setItem(k,v){this._m.set(k,String(v))}}");
prefix=prefix.replace('Image:class{},console,Math','Image:class{},FileReader:class{readAsDataURL(file){this.result=file.data||("data:"+(file.type||"")+";base64,QUJD");queueMicrotask(()=>this.onload?.())}},Blob:class{constructor(parts,o){this.size=3;this.type=o?.type||""}},navigator:{mediaDevices:{getUserMedia:()=>globalThis.__gum()}},MediaRecorder:class{constructor(s){this.stream=s;this.state="inactive";this.mimeType="audio/webm";globalThis.__recorders.push(this)}start(){this.state="recording"}stop(){this.state="inactive";this.ondataavailable?.({data:"x"});this.onstop?.()}},queueMicrotask,confirm:()=>true,alert(){},console,Math');
prefix=prefix.replace('vm.createContext(c);','globalThis.__recorders=[];vm.createContext(c);');
prefix=prefix.replace('return {run,advance,node,','return {c,run,advance,node,');
const harness=new Function('require',prefix+';return harness;')(require);
const flush=async()=>{for(let i=0;i<40;i++)await Promise.resolve()};
const clip='data:audio/webm;base64,AAAA';

(async()=>{
// QA-C-08: written-pattern grouping across syllable/morpheme boundaries in the shipped lists.
console.error("start 08");
{const h=harness();const rows=JSON.parse(h.run(`JSON.stringify(Object.keys({...extraWordGroups}).flatMap(g=>groupWords(g).map(w=>[g,w,CatcherAudio.parts(w,g).map(p=>p.key).join('·')])))`));
 const suspects=['going','doing','being','create','poem','diet','quiet','shepherd','mishap','anthill','danger','orange','does','friend','fuel','science','lion','cooperate','reuse'];
 const hits=rows.filter(([,w,p])=>suspects.includes(w)&&/·?(oi|ei|ea|oe|ie|ue|ng|ph|sh|th|oo)·?/.test(p));
 log('QA-C-08',hits.length>0,'shipped words segmented across a boundary: '+[...new Map(hits.map(r=>[r[1],r])).values()].map(r=>r[1]+' ['+r[0]+'] -> '+r[2]).join('; '));
 // effect with a teacher general 'oi' recording (the scope option the UI offers)
 const c=h.c;let played=[];c.Audio=class{constructor(u){this.u=u}play(){played.push(this.u);queueMicrotask(()=>this.onended?.());return Promise.resolve()}pause(){}};
 c.rec=h.run(`CatcherAudio.soundMap({'oi':{audio:'${clip}',reviewed:true}})`);
 {const pr=h.run(`CatcherAudio.blend('going','sounds',{word:'going',recordings:rec,group:'sight-grade1',shortVowels:false})`);await h.advance(30000);await pr;}
 log('QA-C-08b',played.includes(clip),`general "oi" (coin) recording played during blend of "going": played=${JSON.stringify(played)}`);
}
// QA-C-09: word-specific split-vowel recording only works inside the single long-X-e list.
console.error("start 09");
{const h=harness();let played=[];h.c.Audio=class{constructor(u){this.u=u}play(){played.push(this.u);queueMicrotask(()=>this.onended?.());return Promise.resolve()}pause(){}};
 h.c.rec=h.run(`CatcherAudio.soundMap({'cake:a_e':{audio:'${clip}',reviewed:true}})`);
 const res={};for(const g of ['long-a-e','long-all','sight-nouns','sight-plus-nouns','everything','custom']){played=[];const pr=h.run(`CatcherAudio.blend('cake','sounds',{word:'cake',recordings:rec,group:'${g}',shortVowels:false})`);await h.advance(30000);await pr;res[g]=played.includes(clip)}
 log('QA-C-09',Object.values(res).filter(Boolean).length===1,'teacher "cake:a_e" recording played in blend per selectable word set: '+JSON.stringify(res));
}
// QA-C-10: the sound library saves keys the player can never use (e.g. r-controlled "ar", "kn", "tch") and reports success.
console.error("start 10");
{const h=harness();h.run('settings()');const res=[];
 for(const [word,unit] of [['car','ar'],['knee','kn'],['catch','tch'],['bird','ir']]){h.node('#mediaWord').value=word;h.node('#soundUnit').value=unit;h.node('#soundScope').value='word';
  h.node('#soundFile').files=[{type:'audio/webm',size:6,data:clip}];h.node('#soundFile').onchange();await flush();h.node('#soundReviewed').checked=true;h.node('#saveSound').onclick();
  const saved=h.run(`!!cfg.soundMedia['${word}:${unit}']`),usable=h.run(`CatcherAudio.parts('${word}','everything').some(p=>p.key==='${unit}')`);res.push(`${word}:${unit} saved=${saved} msg="${h.node('#soundStatus').textContent}" reachable=${usable}`);}
 log('QA-C-10',res.every(r=>/saved=true/.test(r)&&/reachable=false/.test(r)),res.join(' | '));
}
// QA-C-11: double-activating "Record sound" before permission resolves orphans the first microphone stream.
console.error("start 11");
{const h=harness();h.run('settings()');const c=h.c;const pending=[];const tracks=[];
 globalThis.__gum=()=>new Promise(r=>pending.push(r));
 const mk=()=>{const t={stopped:false,stop(){this.stopped=true}};tracks.push(t);return {getTracks:()=>[t]}};
 h.node('#recordSound').onclick();h.node('#recordSound').onclick(); // double tap while the permission prompt is open
 pending[0](mk());await flush();pending[1](mk());await flush();
 h.node('#recordSound').onclick();await flush();         // teacher presses Stop
 h.node('#modal').close();await flush();await h.advance(11000); // close settings, wait past 10 s limit
 log('QA-C-11',tracks.some(t=>!t.stopped),`getUserMedia calls=${pending.length}; track stopped flags after Stop + modal close + 11 s: ${JSON.stringify(tracks.map(t=>t.stopped))}; recorder states: ${JSON.stringify(globalThis.__recorders.map(r=>r.state))}`);
}
// QA-C-12: legacy word-pronunciation recorder ignores modal close, then saves an unreviewed clip into whichever word the next editor shows.
console.error("start 12");
{const h=harness();h.run('settings()');const c=h.c;const t={stopped:false,stop(){this.stopped=true}};globalThis.__gum=()=>Promise.resolve({getTracks:()=>[t]});
 h.node('#mediaWord').value='cat';h.node('#recordAudio').onclick();await flush();
 h.node('#modal').close();await flush();const afterClose=t.stopped;const recState=globalThis.__recorders.at(-1).state;
 await h.advance(10500);await flush();
 log('QA-C-12',!afterClose&&recState==='recording'&&h.run('!!cfg.media.cat?.audio'),`after closing settings while recording: track stopped=${afterClose}, recorder=${recState}; after 10 s timer: track stopped=${t.stopped}, cfg.media.cat.audio saved=${h.run('!!cfg.media.cat?.audio')} (no review step), persisted=${h.c.localStorage.getItem('catcher-settings')?.includes('"cat":{"audio"')}`);
}
// QA-C-13: word media (cfg.media) is never validated: remote URL accepted for word audio, unescaped markup in picture, any MIME upload.
console.error("start 13");
{const seed={'catcher-settings':JSON.stringify({media:{cat:{audio:'https://example.invalid/track.mp3',picture:'x" onerror="globalThis.__xss=1'}}})};
 const h=harness(seed);let urls=[];h.c.Audio=class{constructor(u){urls.push(u)}play(){queueMicrotask(()=>this.onended?.());return Promise.resolve()}pause(){}};
 {const pr=h.run("wordAudio('cat')");await h.advance(10000);await pr;}h.run("picture('cat')");const html=h.node('#picture').innerHTML;
 h.run('settings()');h.node('#mediaWord').value='dog';h.node('#wordAudio').files=[{type:'text/html',size:3000000,data:'data:text/html;base64,PHNjcmlwdD4='}];h.node('#wordAudio').onchange();await flush();
 log('QA-C-13',urls.includes('https://example.invalid/track.mp3')&&/onerror=/.test(html)&&h.run("String(cfg.media.dog?.audio).startsWith('data:text/html')"),`stored remote word audio passed to new Audio(): ${JSON.stringify(urls)}; picture innerHTML=${html}; 3 MB text/html "word recording" upload stored=${h.run("String(cfg.media.dog?.audio).slice(0,20)")} status="${h.node('#mediaStatus').textContent}"`);
}
// QA-C-14: saved setups share the live cfg.media object; later uploads silently change an existing preset.
console.error("start 14");
{const h=harness();h.run('settings()');h.node('#presetName').value='Class A';h.node('#savePreset').onclick();
 h.node('#mediaWord').value='cat';h.node('#wordAudio').files=[{type:'audio/webm',size:6,data:clip}];h.node('#wordAudio').onchange();await flush();
 const inPreset=h.run("!!presets['Class A'].media?.cat?.audio"),stored=JSON.parse(h.c.localStorage.getItem('catcher-presets'))['Class A'].media?.cat?.audio;
 log('QA-C-14',inPreset&&!!stored,`preset "Class A" saved before the cat recording now contains it: in memory=${inPreset}, in persisted catcher-presets=${!!stored}`);
 // and Reset keeps uploaded word media because defaults.media itself was mutated
 h.node('#reset').onclick();log('QA-C-14b',h.run("!!cfg.media.cat?.audio")&&h.run("!!defaults.media.cat"),`after "Reset": cfg.media.cat present=${h.run("!!cfg.media.cat?.audio")}, defaults.media mutated=${h.run("!!defaults.media.cat")}`);
}
// QA-C-15: loading an older saved setup (no soundMedia key) deletes the current checked sound library without warning.
console.error("start 15");
{const old={group:'beginner',audio:'sounds',count:5,goal:10};const seed={'catcher-presets':JSON.stringify({'Old setup':old}),'catcher-settings':JSON.stringify({soundMedia:{'ship:sh':{audio:clip,reviewed:true}}})};
 const h=harness(seed);let confirms=0;h.c.confirm=()=>{confirms++;return true};const before=h.run("Object.keys(cfg.soundMedia).join()");
 h.run('settings()');h.node('#preset').value='Old setup';h.node('#loadPreset').onclick();
 const after=h.run("Object.keys(cfg.soundMedia).join()"),persisted=JSON.parse(h.c.localStorage.getItem('catcher-settings')).soundMedia;
 log('QA-C-15',before&&!after&&Object.keys(persisted).length===0&&confirms===0,`sound library before loading old setup="${before}", after="${after}", persisted=${JSON.stringify(persisted)}, confirmations=${confirms}`);
}
// QA-C-16: MIME pattern rejects a parameter with a space ("audio/ogg; codecs=opus").
console.error("start 16");
{const h=harness();log('QA-C-16',!h.run("CatcherAudio.validAudio('data:audio/ogg; codecs=opus;base64,AAAA')")&&h.run("CatcherAudio.validAudio('data:audio/ogg;codecs=opus;base64,AAAA')"),`validAudio("data:audio/ogg; codecs=opus;base64,...")=${h.run("CatcherAudio.validAudio('data:audio/ogg; codecs=opus;base64,AAAA')")}; without space=${h.run("CatcherAudio.validAudio('data:audio/ogg;codecs=opus;base64,AAAA')")}; file-picker regex accepts "audio/x-m4a"=${/^audio\/(webm|ogg|mpeg|mp3|mp4|wav|x-wav)(;|$)/i.test('audio/x-m4a')}, "audio/wave"=${/^audio\/(webm|ogg|mpeg|mp3|mp4|wav|x-wav)(;|$)/i.test('audio/wave')}`);}
console.log(out.join('\n'));
})().catch(e=>{console.error(e);process.exit(1)});
