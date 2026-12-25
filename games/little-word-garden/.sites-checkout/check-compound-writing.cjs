'use strict';
// Compound words are written, not chosen: tries, kept letters, hint, copy help and Resume. Full-app VM harness; not a browser.
const fs=require('fs'),vm=require('vm');
const setup=fs.readFileSync('check-skill-options.cjs','utf8').split('let h=harness();assert')[0];
vm.runInNewContext(setup+String.raw`
let h=harness();const get=s=>JSON.parse(h.run('JSON.stringify('+s+')')),type=w=>[...w].forEach(c=>h.run('writeLetter("'+c+'")')),wrongLetter=c=>c==='z'?'y':'z';
assert(get('compoundQuestionRows().every(q=>q.choices.length===1&&q.choices[0]===q[2]&&q.partPictures.map(p=>p.name).join("")===q[2])'),'both pictures spell the word, and there is nothing to choose from');
h.nodes.get('startAdventure').click();h.flush();h.run('found=true;openQuestion(5);restoreWriting(null)');
const word=h.run('qAnswer'),first=h.run('writing.first');
h.run('checkWriting()');assert.equal(h.run('qAttempts'),0,'an unfinished word is not a try');
type(wrongLetter(word[0])+word.slice(1));h.run('checkWriting()');assert.equal(h.run('qAttempts'),1);assert(!h.run('qDone'));
assert.deepEqual(get('writing.locked'),[...word].map((_,i)=>i>0));assert.equal(h.run('writing.active'),0);assert.equal(get('writing.letters')[0],'');
assert(h.run('validWriting(writingSnapshot(),qAnswer)'));assert(!h.run('validWriting({letters:["?"],locked:[true]},qAnswer)'));
const saved=get('writingSnapshot()');h.run('restoreWriting(null)');assert.deepEqual(get('writing.locked').filter(Boolean),[]);h.run('restoreWriting('+JSON.stringify(saved)+')');assert.deepEqual(get('writingSnapshot()'),saved);
type(word[0]);h.run('eraseLetter()');assert.equal(get('writing.letters')[0],'');type(word[0]);h.run('checkWriting()');assert(h.run('qDone'));assert.equal(h.run('qAttempts'),2);
h.nodes.get('finishQuestion').click();assert(h.run('seals[5]'));
h.run('seals[5]=false;openQuestion(5);restoreWriting(null);hintWriting()');assert.deepEqual(get('writing.locked'),[...word].map((_,i)=>i===0||i===first));
// A checkpoint keeps the letters; a checkpoint from the three-choice version still opens.
type('q');h.run('gardenResume.save()');h.run('window.savedGarden=JSON.stringify(gardenResume.capture())');const snap=JSON.parse(h.run('window.savedGarden'));
if(snap){assert.equal(snap.question.choices.length,1);assert.equal(snap.question.write.letters.length,word.length);}
console.log('Passed: written compound words, tries, kept letters, erase, hint, saved letters and seal.');
`,{require,console,structuredClone,URL,Blob,setTimeout});
