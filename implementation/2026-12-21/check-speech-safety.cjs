const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('games/silly-story-builder/.sites-checkout/dist/speech-safety.js','utf8');
let calls=[],errors=[];const voice={voiceURI:'local-en',lang:'en-US',localService:true},remote={voiceURI:'remote-ko',lang:'ko-KR',localService:false};
const synth={getVoices:()=>[voice,remote],speak:u=>calls.push(u)};
const doc={body:{prepend(){}},getElementById:()=>null,createElement:()=>({setAttribute(){},style:{}})};
const ctx={window:{speechSynthesis:synth},document:doc,queueMicrotask:f=>f()};vm.runInNewContext(code,ctx);
assert.deepEqual(synth.getVoices(),[voice]);
synth.speak({lang:'en-US',voice:remote});assert.equal(calls.length,1);assert.equal(calls[0].voice,voice);
synth.speak({lang:'ko-KR',onerror:e=>errors.push(e.error)});assert.equal(calls.length,1);assert.deepEqual(errors,['local-voice-unavailable']);
console.log('PASS: local voices only; remote preference cannot send text to remote voice; missing-language fallback is text plus error callback.');
// File presence alone is insufficient: the guard must execute before game code.
for(const entry of [
 'games/little-word-garden/.sites-checkout/dist/index.html',
 'games/silly-story-builder/.sites-checkout/dist/index.html',
 'games/little-letter-catcher/.sites-checkout/dist/index.html',
 'games/moons-game-corner/.sites-checkout/dist/letter-catcher/index.html',
 'games/moons-game-corner/.sites-checkout/dist/mathquest/index.html',
 'games/moons-game-corner/.sites-checkout/dist/mystery-rescue/index.html'
]){
 const html=fs.readFileSync(entry,'utf8'),scripts=[...html.matchAll(/<script\b[^>]*>/gi)];
 assert(scripts.length,entry);
 assert.match(scripts[0][0],/src=["'](?:\.\/)?speech-safety\.js["']/i,entry+' must load the local speech guard first');
 assert.equal(scripts.filter(m=>/speech-safety\.js/.test(m[0])).length,1,entry+' must load the guard exactly once');
}
console.log('PASS: all6 actual entrypoints load the speech guard exactly once before game code.');
