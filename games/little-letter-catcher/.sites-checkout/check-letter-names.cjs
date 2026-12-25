// By default every letter says its name, short vowels included, while catching and in the finished-word review.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync('dist/app.js','utf8'),player=fs.readFileSync('dist/audio-player.js','utf8');
const code=app.slice(app.indexOf('const defaults='),app.indexOf('let tutorialSeen'));
function load(saved){const c={localStorage:{getItem:k=>k==='catcher-settings'&&saved?JSON.stringify(saved):null},console};vm.createContext(c);
 vm.runInContext(player,Object.assign(c,{window:{},muted:false}));vm.runInContext(code+';this.cfg=cfg;this.fresh=fresh;this.useLetterNames=useLetterNames',c);return c;}
(async()=>{
 const clip='data:audio/webm;base64,AAAA';
 assert.equal(load().cfg.audio,'names','new device');
 assert.equal(load({audio:'sounds',goal:7}).cfg.audio,'names','old default moves over');assert.equal(load({audio:'sounds',goal:7}).cfg.goal,7);
 assert.equal(load({audio:'sounds',audioVersion:2}).cfg.audio,'sounds','a later choice of sounds is kept');
 assert.equal(load({audio:'effects'}).cfg.audio,'effects','effects-only is kept');
 assert.equal(load({audio:'sounds',soundMedia:{b:{audio:clip,reviewed:true}}}).cfg.audio,'sounds','teacher-recorded sounds are kept');
 assert(app.includes('...useLetterNames(clone(p))'),'saved setups move over when loaded');
 const spoken=[],played=[];
 const c={muted:false,setTimeout,clearTimeout,queueMicrotask,window:{speechSynthesis:{getVoices:()=>[],cancel(){},speak(u){spoken.push(u.text);queueMicrotask(()=>u.onend())}}},SpeechSynthesisUtterance:class{constructor(t){this.text=t}},Audio:class{constructor(u){played.push(u)}play(){return Promise.resolve()}pause(){}}};
 vm.createContext(c);vm.runInContext(player+';this.A=CatcherAudio',c);
 const mode=load().cfg.audio;
 for(const word of ['cat','bed','pig','fox','sun','cake','ship']){spoken.length=0;for(let i=1;i<=word.length;i++)await c.A.progress(word,i,mode,{group:'beginner',shortVowels:true});assert.deepEqual(spoken,[...word],word);
  spoken.length=0;await c.A.blend(word,mode,{group:'beginner',shortVowels:true});assert.deepEqual(spoken.join(', ').split(', '),word==='ship'?['s','h','i','p']:[...word],word);}
 assert.deepEqual(played,[],'no sound recording plays by default');
 console.log('PASS letter names by default: catching and word review, one-time move of older settings, later choices and teacher recordings kept.');
})().catch(e=>{console.error(e);process.exit(1)});
