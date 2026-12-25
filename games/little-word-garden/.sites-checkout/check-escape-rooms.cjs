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
// Pip's case: each friend looks different, can be the one, and the clues leave 4, 3, 2 and 1 friend.
const friends=get('mysteryFriends');assert.equal(friends.length,6);assert.equal(new Set(friends.map(f=>f.traits.join())).size,6);
for(const pair of get('mysteryTraits'))for(const t of pair){assert.equal(typeof h.run('mysteryArt['+JSON.stringify(t.art)+']'),'string');for(const x of [t.found,t.cross,t.has])assert(ko.test(x[1])&&!ko.test(x[0]));}
assert.equal(typeof h.run('mysteryArt.party'),'string');for(const [i,f] of friends.entries()){assert(ko.test(f.name[1]));assert(h.run('friendArt(mysteryFriends['+i+'])').startsWith('<svg'));const k=get('(c=>({steps:c.steps,left:c.left.map(l=>l.map(f=>f.id))}))(mysteryCase(mysteryFriends['+i+']))');assert.deepEqual(k.left.map(l=>l.length),[4,3,2,1]);assert.deepEqual(k.left[3],[f.id]);
 assert(ko.test(f.lost.name[1]));assert.equal(typeof h.run('mysteryArt['+JSON.stringify(f.lost.art)+']'),'string');
 // Misleading clues point at two innocent friends who are still possible, and a true clue clears each one.
 const [a,b]=get('mysteryCase(mysteryFriends['+i+']).tricks.map(f=>f.id)');assert(a!==b&&a!==f.id&&b!==f.id);assert(k.left[1].includes(a)&&!k.left[2].includes(a));assert(k.left[2].includes(b)&&!k.left[3].includes(b));assert.equal(new Set(k.steps).size,4);}
// Clue puzzles: a riddle and code word for each place, a mix of puzzle types, boards that fit, and arrows that lead to one place.
const riddles=get('placeRiddles'),types=['jigsaw','twin','map','code','riddle'],size=get('[JIGSAW,TWIN_PAIRS,MAP,CODE_LONGEST]');
for(const [name,scene] of Object.entries(places)){
 assert.deepEqual(Object.keys(riddles[name]).sort(),scene.places.map(p=>p.id).sort());for(const i of [1,2])assert.equal(new Set(Object.values(riddles[name]).map(x=>x[i])).size,scene.places.length,'one riddle for each place');
 for(const [word,en,kr] of Object.values(riddles[name])){assert(/^[a-z]{3,9}$/.test(word));assert(ko.test(kr)&&!ko.test(en));assert(!new RegExp('\\b'+word+'\\b','i').test(en),'riddle gives the word away: '+en);assert(new Set(word).size<=12);}
 const r=Object.keys(places).indexOf(name),words=new Set(Object.values(riddles[name]).map(x=>x[0]));assert(words.size-1>=size[1][r],'enough different pairs');
}
for(let r=1;r<5;r++){assert(size[0][r][0]*size[0][r][1]>=size[0][r-1][0]*size[0][r-1][1]);assert(size[1][r]>=size[1][r-1]);assert(size[2][r][2]>size[2][r-1][2]);assert(size[3][r]>size[3][r-1]);}
for(let n=0;n<60;n++)for(let r=0;r<5;r++){
 const art=Object.keys(places)[r],kinds=get('clueKinds('+r+',"'+art+'",hidingPlaces(roomPlaces.'+art+'.places).slice(0,7),"s'+n+'")');assert.equal(kinds.length,7);assert(kinds.every((k,i)=>types.includes(k)&&k!==kinds[i-1]));assert(r||!kinds.includes('code'));assert(new Set(kinds).size>=4);
 const [c,w,steps]=size[2][r],m=get('mapPath('+[c,w,steps]+',seeded("m'+n+r+'"))');let x=m.path[0]%c,y=Math.floor(m.path[0]/c);for(const a of m.arrows){x+=a==='→'?1:a==='←'?-1:0;y+=a==='↓'?1:a==='↑'?-1:0;assert(x>=0&&x<c&&y>=0&&y<w);}assert.equal(y*c+x,m.path.at(-1));assert.equal(new Set(m.path).size,steps+1);
 for(const [word] of Object.values(riddles[art])){const k=get('codeFor("'+word+'",3,seeded("c'+n+'"))');assert([...word].every(l=>k.some(q=>q.letter===l)));assert.equal(new Set(k.map(q=>q.sign)).size,k.length);}
}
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
console.log('Passed: searchable places, clue puzzles, five rising rooms over 40 adventures, gate words, small banks, practice draws and language setting.');
`,{require,console,structuredClone,URL,Blob,setTimeout});
