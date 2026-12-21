'use strict';
const fs=require('fs'),vm=require('vm');
// Use shipped full-script fixture but track focus, rather than replacing game logic.
const setup=fs.readFileSync('check-skill-options.cjs','utf8').split('let h=harness();assert')[0].replace('focus(){}','focus(){doc.activeElement=this;}');
vm.runInNewContext(setup+String.raw`
let h=harness();
assert.equal(h.run("grammarConcept(blankBank.find(q=>q[0]==='I ___ happy.'))"),'basic-be');
assert.equal(h.run("grammarConcept(blankBank.find(q=>q[0]==='I ___ seen that bird.'))"),'perfect');
assert.equal(h.run("grammarConcept(blankBank.find(q=>q[0].includes('classroom is ___ painted')))"),'passive');
assert.equal(h.run("grammarConcept(blankBank.find(q=>q[0]==='He can ___ quickly.'))"),'modal');
h.unlockTeacher();h.nodes.get('teacher').click();h.nodes.get('conceptBeginner').click();h.nodes.get('save').click();
assert.equal(h.run('skillOptions.concepts.join()'),'word-choice,quantity,basic-be');
assert(h.run("filterSentences(blankBank).some(q=>q[0]==='I ___ happy.')"));
assert(!h.run("filterSentences(blankBank).some(q=>q[0]==='I ___ seen that bird.')"));
assert(h.run("blankBank.some(q=>q[0]==='I ___ seen that bird.')"),'advanced content is retained');
const saved=JSON.parse(h.storage.get('little-word-garden-categories-v1'));
h=harness(saved);assert.equal(h.run('skillOptions.concepts.join()'),'word-choice,quantity,basic-be');
h.unlockTeacher();h.nodes.get('teacher').click();h.nodes.get('conceptAll').click();h.nodes.get('save').click();
assert(h.run("filterSentences(blankBank).some(q=>q[0]==='I ___ seen that bird.')"));
// Short practice remains a real 5-question session and counts assistance honestly.
h.nodes.get('chooseMode').click();h.nodes.get('practiceChoice').value='3';h.nodes.get('practiceLength').value='5';h.nodes.get('startPractice').click();
assert.equal(h.run('practiceSession.limit'),5);assert.equal(h.c.document.activeElement,h.nodes.get('qtitle'));
for(let n=0;n<5;n++){
 const answer=h.run('qAnswer');
 if(n===0){const wrong=h.nodes.get('choices').children.find(b=>b.textContent!==answer);wrong.click();assert(!h.c.document.activeElement.disabled);}
 if(n===1)h.nodes.get('hintQuestion').click();
 h.nodes.get('choices').children.find(b=>b.textContent===answer).click();
 assert.equal(h.c.document.activeElement,h.nodes.get('finishQuestion'));
 h.nodes.get('finishQuestion').click();
}
assert(h.nodes.get('practiceSummary').open);assert.equal(h.run('practiceSession.results.filter(r=>r.independent).length'),3);
assert.match(h.nodes.get('practiceResult').textContent,/3 were correct on the first attempt/);
assert.match(h.nodes.get('practiceResult').textContent,/2 were completed with support/);
assert.match(h.nodes.get('practiceResult').textContent,/not a mastery score/);
assert.equal(h.c.document.activeElement,h.nodes.get('practiceContinue'));
h.nodes.get('practiceContinue').click();assert.equal(h.run('practiceSession.results.length'),0);assert.equal(h.run('practiceSession.limit'),5);
// Re-rendering a selected spelling slot restores focus on its replacement.
h.nodes.get('chooseMode').click();h.nodes.get('practiceChoice').value='0';h.nodes.get('startPractice').click();
h.run("active=locked.findIndex(v=>!v);render()");let slot=h.nodes.get('slots').children[h.run('active')];slot.focus();slot.click();
assert.equal(h.c.document.activeElement,h.nodes.get('slots').children[h.run('active')]);
console.log('Passed: concept classification, foundation/all presets, persisted filters with advanced content retained, short-session completion, first-attempt/help separation, summary and slot/question/answer focus.');
`,{require,console,structuredClone,URL,Blob,setTimeout});
