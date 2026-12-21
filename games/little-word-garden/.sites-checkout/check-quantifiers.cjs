const fs=require('fs'),vm=require('vm');
const setup=fs.readFileSync('check-skill-options.cjs','utf8').split('let h=harness();assert')[0];
vm.runInNewContext(setup+String.raw`
let h=harness();
assert.equal(h.run('quantifierBlankBank.length'),24);
assert.equal(h.run('teacherCategoryNames.length'),7);
assert.equal(h.run('activeSkillIndices().length'),6);
assert(h.run('blankBank.some(q=>q[1].includes("bored"))'));
for(const pair of [['much','many'],['a little','a few'],['less','fewer']]){
 const qs=JSON.parse(h.run('JSON.stringify(quantifierBlankBank)')).filter(q=>q[1].join()===pair.join());assert.equal(qs.length,8);
 for(const a of pair)assert.equal(qs.filter(q=>q[2]===a).length,4);
 for(const q of qs){assert.equal(q.length,5);assert.equal((q[0].match(/___/g)||[]).length,1);assert(q[1].includes(q[2]));assert(q[3]&&q[4]);}
}
for(const band of ['short','medium','long'])assert(h.run('quantifierBlankBank.some(q=>sentenceBand(q)==='+JSON.stringify(band)+')'));
let old=JSON.parse(h.run('JSON.stringify({schema:1,bankRevision:2,helpingVerbRevision:1,drafts:makeDrafts(),level:"all",support:false,skillOptions:{skills:[true,true,true,true,true,true],syllables:[2,3],sentences:["long"]}})'));
old.drafts[5]='My teacher sentence is ___. | great ; grate | great | Great means very good. | Think about meaning.';
h=harness(old);assert(h.run('blankBank.some(q=>q[0]==="My teacher sentence is ___.")'));assert.equal(h.run('blankBank.length'),25);assert.equal(h.run('skillOptions.syllables.join()'),'2,3');
let saved=JSON.parse(h.storage.get('little-word-garden-categories-v1'));assert.equal(saved.quantifierRevision,1);assert.equal(saved.support,false);
h=harness(saved);assert.equal(h.run('blankBank.length'),25);
// Once migrated, deliberate teacher removals survive reload.
saved.drafts[5]=saved.drafts[5].split('\n').slice(0,1).join('\n');h=harness(saved);assert.equal(h.run('blankBank.length'),1);
console.log('Passed: 24 balanced quantifier questions, unchanged categories, all sentence bands, saved teacher content and filters, one-time migration without duplicates, and preserved teacher removals.');
`,{require,console,structuredClone,URL,Blob,setTimeout});
