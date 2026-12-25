'use strict';
// Linked escape rooms: clue places, easy-to-hard order, gate words and Korean text. Uses the full-app VM harness; not a browser.
const fs=require('fs'),vm=require('vm');
const setup=fs.readFileSync('check-skill-options.cjs','utf8').split('let h=harness();assert')[0];
vm.runInNewContext(setup+String.raw`
let h=harness();const get=s=>JSON.parse(h.run('JSON.stringify('+s+')'));
const places=get('roomPlaces'),depth=get('roomDepth'),props=get('roomProps.at'),ko=/[가-힣]/;
for(const [name,scene] of Object.entries(places)){
 assert(depth[name]);for(const f of ['uniform-','floor-'])assert(fs.existsSync('dist/assets/'+f+name+'.webp'));
 assert(scene.places.length>=8,'more places than the seven clues');assert.equal(new Set(scene.places.map(p=>p.id)).size,scene.places.length);
 for(const p of scene.places){assert(p.box||props[p.sprite],p.id);assert(ko.test(p.name[1])&&ko.test(p.clue[1])&&!ko.test(p.clue[0]));if(p.box)assert(p.box[0]>=14&&p.box[0]+p.box[2]<=1386);}
}
for(const f of get('mysteryFriends')){assert.equal(f.clues.length,4);assert(props[f.id]);for(const c of f.clues){assert(h.run('typeof mysteryArt['+JSON.stringify(c[0])+']')==='string');assert(ko.test(c[2]));}}
// Words and questions rise from room 1 to room 5, and hiding places repeat only with the same adventure.
for(let n=0;n<40;n++){h.nodes.get('startAdventure').click();h.flush();
 const e=get('adventure.map(wordEffort)');assert.deepEqual(e,e.slice().sort((a,b)=>a-b));assert.equal(new Set(get('adventure.map(w=>w[0])')).size,5);
 assert.deepEqual(get('adventure.map(w=>w[2].split(" ").length)'),[1,1,2,3,4]);
 for(const i of [0,1,2,3]){const q=get('[0,1,2,3,4].map(r=>{room=r;const q=drawRoomQuestion('+i+');return [questionEffort('+i+',q),grammarQuestionId(q)]})');assert(q.every((x,r)=>!r||x[0]>=q[r-1][0]),'questions get harder');assert.equal(new Set(q.map(x=>x[1])).size,5);}
 for(let r=0;r<5;r++){const w=get('(room='+r+',gateWords().map(w=>w.word))');assert.equal(w.length,[2,2,3,3,4][r]);assert(w.every(x=>/^[a-z]/.test(x)));assert.deepEqual(get('hidingPlaces(roomPlaces.potting.places).map(p=>p.id)'),get('hidingPlaces(roomPlaces.potting.places).map(p=>p.id)'));}
 h.run('room=0');}
// Tiny teacher banks and few syllable counts still fill five rooms.
assert.equal(h.run('[0,1,2,3,4].every(r=>roomSlice([1,2],x=>x,r).length>0)'),true);assert.equal(h.run('[0,1,2,3,4].every(r=>roomSlice([1,2,3,4,5,6],x=>x,r).length>0)'),true);
assert.deepEqual(get('chooseAdventureWords(defaults.filter(w=>w[2].split(" ").length===2)).length'),5);
// Practice mode keeps drawing from the whole bank.
h.run("playMode='practice';roomQuestions=[[],[],[],[]];room=0");let hard=false;for(let i=0;i<60;i++)hard=h.run('roomQuestions=[[],[],[],[]],questionEffort(1,drawRoomQuestion(1))')>14||hard;assert(hard);
// Language: Korean instructions, English lesson words, choice stored on the device only.
h=harness();assert.equal(h.run('gardenLanguage.lang'),'en');h.nodes.get('gardenLanguage').click();assert.equal(h.run('gardenLanguage.lang'),'ko');assert.equal(h.storage.get('little-word-garden-language-v1'),'ko');
for(const s of ['Check my word','Choose your answer.','ROOM 2 OF 5','🗝️ 3 / 5 keys','✓ Spelling','4 tries left','Garden Adventure · 6 skills per room','How many syllables are in “boat”?'])assert(ko.test(h.run('gardenLanguage.text('+JSON.stringify(s)+')')),s);
assert.equal(h.run("gardenLanguage.text('You can sail in this on water.')"),'You can sail in this on water.');
console.log('Passed: searchable places, five rising rooms over 40 adventures, gate words, small banks, practice draws and language setting.');
`,{require,console,structuredClone,URL,Blob,setTimeout});
