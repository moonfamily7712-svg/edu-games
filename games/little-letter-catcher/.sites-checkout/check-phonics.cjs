const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
(async()=>{
 let spoken=[],played=[],failAudio=false,voices=[{voiceURI:'local-en',lang:'en-US',localService:true}];
 const synth={getVoices:()=>voices,cancel(){},speak:u=>{spoken.push(u.text);queueMicrotask(()=>u.onend?.())}};
 const c={muted:false,window:{speechSynthesis:synth},Audio:class{constructor(url){this.url=url}play(){played.push(this.url);if(failAudio)return Promise.reject(Error('failed'));queueMicrotask(()=>this.onended?.());return Promise.resolve()}pause(){}},SpeechSynthesisUtterance:class{constructor(text){this.text=text}},setTimeout,clearTimeout,queueMicrotask,document:{getElementById:()=>null,body:{prepend(){}},createElement:()=>({setAttribute(){},style:{}})}};
 vm.createContext(c);vm.runInContext(fs.readFileSync('dist/speech-safety.js','utf8'),c);vm.runInContext(fs.readFileSync('dist/phonics-map.js','utf8'),c);vm.runInContext(fs.readFileSync('dist/audio-player.js','utf8'),c);const run=s=>vm.runInContext(s,c);
 await run("CatcherAudio.letter('a')");assert.equal(played.at(-1),'audio/short-a.mp3');assert.equal(spoken.length,0);
 for(const l of 'bcdfghjklmnpqrstvwxyz')await run(`CatcherAudio.letter('${l}','sounds',{shortVowels:false})`);
 assert.deepEqual(spoken,[],'consonants play their recorded sound, never the letter name');
 assert.deepEqual(played.slice(1),[...'bkdfghjklmnp','qu',...'rstvwxyz'].map(x=>'audio/'+x+'.mp3'));
 // Every built-in word: catching it letter by letter and blending it use sounds only.
 const map=JSON.parse(JSON.stringify(run('phonicsMap')));
 for(const [word,sounds]of Object.entries(map)){assert.equal(sounds.split(' ').length,word.length,'one entry per letter: '+word);if(sounds.includes('?')){assert(['one','once'].includes(word),word);continue;}
  spoken=[];played=[];for(let i=1;i<=word.length;i++)await run(`CatcherAudio.progress('${word}',${i},'sounds',{group:'sight-nouns',shortVowels:false})`);
  const wanted=sounds.split(' ').filter(x=>x!=='-'&&x!=='+').map(x=>'audio/'+x+'.mp3');assert.deepEqual(played,wanted,word);
  played=[];await run(`CatcherAudio.blend('${word}','sounds',{group:'sight-nouns',shortVowels:false})`);assert.deepEqual(played,wanted,word);assert.deepEqual(spoken,[],word);}
 for(const [word,expected]of [['cat','k short-a t'],['cake','k long-a k'],['city','s short-i t long-e'],['know','n long-o'],['his','h short-i z']]){played=[];await run(`CatcherAudio.blend('${word}','sounds',{group:'${word==='cake'?'long-a-e':'sight-nouns'}',shortVowels:false})`);assert.deepEqual(played,expected.split(' ').map(x=>'audio/'+x+'.mp3'),word);}
 const clips=new Set(Object.values(map).flatMap(v=>v.split(' ')).filter(x=>!['+','-','?'].includes(x)));for(const l of 'bdfghjklmnprstvwxyz')clips.add(l);
 const missing=[...clips].filter(x=>!fs.existsSync('dist/audio/'+x+'.mp3')).sort();assert.deepEqual(missing,[],'every sound the game asks for is bundled');
 spoken=[];
 const clip='data:audio/webm;codecs=opus;base64,AAAA';c.clip=clip;
 assert(run('CatcherAudio.validAudio(clip)'));assert(!run("CatcherAudio.validAudio('https://example.invalid/audio.mp3')"));assert(!run("CatcherAudio.validAudio('data:text/html;base64,AAAA')"));
 assert.equal(run("Object.keys(CatcherAudio.soundMap({'sh':{audio:clip,reviewed:false}})).length"),0);
 c.recordings=run("CatcherAudio.soundMap({'ship:sh':{audio:clip,reviewed:true}})");
 const before=played.length;
 await run("CatcherAudio.progress('ship',1,'sounds',{recordings,shortVowels:false})");assert.equal(played.length,before,'do not play half of a recorded group');
 await run("CatcherAudio.progress('ship',2,'sounds',{recordings,shortVowels:false})");assert.equal(played.at(-1),clip,'group plays once both letters are selected');
 spoken=[];await run("CatcherAudio.progress('shop',2,'sounds',{recordings,shortVowels:false})");assert.deepEqual([played.at(-1),spoken.length],['audio/sh.mp3',0],'word-specific model must not apply to different word');
 const parts=JSON.parse(JSON.stringify(run("CatcherAudio.parts('cake','long-a-e')")));assert(parts.some(p=>p.key==='a_e'&&JSON.stringify(p.indices)==='[1,3]'));
 for(const [word,expected] of [['delete',[3,5]],['extreme',[4,6]],['cake',[1,3]]]){const group=word==='cake'?'long-a-e':'long-e-e';const units=JSON.parse(JSON.stringify(run(`CatcherAudio.parts('${word}','${group}')`)));const split=units.find(p=>p.key===(word==='cake'?'a_e':'e_e'));assert.deepEqual(split.indices,expected,'split vowel belongs to final syllable, not first written vowel: '+word);}
 assert(!run("CatcherAudio.parts('change','long-a-e').some(p=>p.key==='a_e')"),'custom spelling outside bounded final VCe rule needs explicit educator support, not guessed grouping');
 const rain=JSON.parse(JSON.stringify(run("CatcherAudio.parts('rain','team-ai')")));assert(rain.some(p=>p.key==='ai'&&JSON.stringify(p.indices)==='[1,2]'));
 c.splitRecordings=run("CatcherAudio.soundMap({'cake:a_e':{audio:clip,reviewed:true}})");
 played=[];await run("CatcherAudio.progress('cake',2,'sounds',{recordings:splitRecordings,group:'long-a-e',shortVowels:false})");assert.equal(played.length,0);
 await run("CatcherAudio.progress('cake',4,'sounds',{recordings:splitRecordings,group:'long-a-e',shortVowels:false})");assert.deepEqual(played,[clip]);
 spoken=[];played=[];failAudio=true;await run("CatcherAudio.letter('b','sounds',{recordings:{b:{audio:clip,reviewed:true}},shortVowels:false})");assert.deepEqual(spoken,['b'],'failed recording falls back to letter name');
 voices=[];spoken=[];await run("CatcherAudio.letter('z','sounds',{shortVowels:false})");assert.equal(spoken.length,0,'no device voice does not invoke remote fallback or hang');
 const html=fs.readFileSync('dist/index.html','utf8');assert(html.indexOf('speech-safety.js')<html.indexOf('audio-player.js')&&html.includes('speech-safety.js'));
 const app=fs.readFileSync('dist/app.js','utf8');assert(app.includes('I listened and checked'));assert(app.includes("f.size>500*1024"));assert(app.includes('cfg.soundMedia={}'));assert(!app.includes('Consonant sounds are browser-voice approximations'));
 console.log('PASS: real recorded vowels, recorded consonant and pattern sounds for every built-in word, letter-name fallback only on failure, contextual digraph/split-vowel clips, invalid/unreviewed clip rejection, audio failure/no local voice recovery, teacher controls and early speech guard.');
})().catch(e=>{console.error(e);process.exitCode=1});

// Exercise the actual teacher upload/review/save/delete handlers, not a mirrored implementation.
{
let prefix=fs.readFileSync('check-rounds.cjs','utf8').split('(async()=>')[0];
prefix=prefix.replace('Image:class{},console,Math','Image:class{},pendingReaders:[],FileReader:class{readAsDataURL(file){this.result=file.data;if(file.delayed){c.pendingReaders.push(this);return;}this.onload?.()}},confirm:()=>true,alert(){},console,Math');
const harness=new Function('require',prefix+';return harness;')(require);const h=harness();
h.run('settings()');h.node('#mediaWord').value='ship';h.node('#soundUnit').value='sh';h.node('#soundScope').value='word';
h.node('#soundFile').files=[{type:'audio/webm',size:6,data:'data:audio/webm;base64,AAAA'}];h.node('#soundFile').onchange();
h.node('#saveSound').onclick();assert.equal(h.run('Object.keys(cfg.soundMedia).length'),0);
h.node('#soundReviewed').checked=true;h.node('#saveSound').onclick();assert(h.run("cfg.soundMedia['ship:sh'].reviewed"));
h.node('#deleteSound').onclick();assert.equal(h.run('Object.keys(cfg.soundMedia).length'),0);
// A denied storage write cannot claim that the old persisted clip was deleted.
h.run("cfg.soundMedia={'ship:sh':{audio:'data:audio/webm;base64,AAAA',reviewed:true}};localStorage.setItem=()=>{throw new Error('denied')}");
h.node('#deleteSound').onclick();assert.equal(h.run('Object.keys(cfg.soundMedia).length'),0);assert(h.node('#soundStatus').textContent.includes('this tab only'));assert(h.node('#soundStatus').textContent.includes('could not be confirmed'));
h.run("cfg.soundMedia={'ship:sh':{audio:'data:audio/webm;base64,AAAA',reviewed:true}};cfg.media={ship:{audio:'data:audio/webm;base64,AAAA'}};cfg.characterImage='old-image'");
h.node('#clearMedia').onclick();assert.equal(h.run('Object.keys(cfg.soundMedia).length'),0);assert.equal(h.run('Object.keys(cfg.media).length'),0);assert(h.node('#mediaStatus').textContent.includes('this tab only'));assert(h.node('#mediaStatus').textContent.includes('could not be confirmed'));
// A delayed upload from a closed/replaced editor must not write into the new editor.
h.node('#soundFile').files=[{type:'audio/webm',size:6,data:'data:audio/webm;base64,BBBB',delayed:true}];h.node('#soundFile').onchange();
h.node('#modal').close();h.node('#soundStatus').textContent='Closed editor sentinel';h.run('pendingReaders[0].onload()');assert.equal(h.node('#soundStatus').textContent,'Closed editor sentinel');
h.run('settings()');h.node('#soundStatus').textContent='New editor sentinel';h.run('pendingReaders[0].onload()');assert.equal(h.node('#soundStatus').textContent,'New editor sentinel');
h.node('#mediaWord').value='ship';h.node('#soundUnit').value='sh';h.node('#soundScope').value='word';h.node('#soundReviewed').checked=true;h.node('#saveSound').onclick();assert.equal(h.run('Object.keys(cfg.soundMedia).length'),0);assert(h.node('#soundStatus').textContent.includes('new sound first'));
console.log('PASS teacher actual handlers: reviewed save/delete, denied-write honest deletion, and delayed upload isolation after close/reopen');
}
