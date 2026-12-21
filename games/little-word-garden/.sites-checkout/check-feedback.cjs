const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('dist/index.html','utf8'),source=fs.readFileSync('dist/assets/garden-feedback.js','utf8');
const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]);scripts.forEach(s=>new vm.Script(s));new vm.Script(source);
function harness({mute=false,reduced=false}={}){let audio=[],frames=[],removed=0,rects=0;const ctx={scale(){},clearRect(){},save(){},translate(){},rotate(){},fillRect(){rects++},restore(){}};const host={open:true,append(){}};
 const window={matchMedia:()=>({matches:reduced}),devicePixelRatio:1,innerWidth:1000,innerHeight:700,addEventListener(){}};
 const document={addEventListener(){},getElementById:()=>host,createElement:()=>({setAttribute(){},getContext:()=>ctx,remove(){removed++}})};
 class Audio{constructor(path){this.path=path;this.listeners={};audio.push(this);}addEventListener(name,fn){this.listeners[name]=fn;}play(){return Promise.resolve();}pause(){this.paused=true;}}
 vm.runInNewContext(source,{window,document,Audio,localStorage:{getItem:()=>mute?'off':null},requestAnimationFrame:fn=>(frames.push(fn),frames.length),cancelAnimationFrame(){},performance:{now:()=>0},Math,Set});
 return {api:window.gardenFeedback,audio,frames,host,stats:()=>({removed,rects})};}
let h=harness();h.api.answer(true);h.api.answer(false);assert(h.audio[0].path.endsWith('answer-bell.wav'));assert(h.audio[1].path.endsWith('answer-buzzer.wav'));h.api.win();h.api.win();assert.equal(h.audio.filter(a=>a.path.endsWith('garden-victory.wav')).length,1);h.frames.shift()(100);assert(h.stats().rects>0);h.api.stop();assert(h.audio.every(a=>a.paused));assert(h.stats().removed>0);h.api.win();assert.equal(h.audio.filter(a=>a.path.endsWith('garden-victory.wav')).length,2);
let quiet=harness({mute:true});quiet.api.answer(true);quiet.api.answer(false);quiet.api.win();assert.equal(quiet.audio.length,0);assert.equal(quiet.frames.length,1);
let still=harness({reduced:true});still.api.win();assert.equal(still.frames.length,0);assert.equal(still.audio.length,1);
assert.equal((html.match(/gardenFeedback.answer\(true\)/g)||[]).length,2);assert.equal((html.match(/gardenFeedback.answer\(false\)/g)||[]).length,3);assert(html.includes("$('winDialog').showModal();gardenFeedback.win();"));assert(html.includes("img.src=settings.image||'assets/pip-mouse.webp'"));assert(html.includes('.talking .pipCustomAvatar{animation:pipTalk'));
for(const name of ['answer-bell.wav','answer-buzzer.wav','garden-victory.wav']){const b=fs.readFileSync('dist/assets/'+name);assert.equal(b.toString('ascii',0,4),'RIFF');assert(b.length>10000);}
console.log('Passed: inline-script syntax, correct/wrong sound routes, five answer integration points, final-gate celebration hook, single-fire victory, animated confetti, replay cleanup, mute behavior, reduced motion, WAV assets, and default/custom avatar handling.');
