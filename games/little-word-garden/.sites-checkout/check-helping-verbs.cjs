const fs=require('fs'),vm=require('vm');const setup=fs.readFileSync('check-skill-options.cjs','utf8').split('let h=harness();assert')[0];
vm.runInNewContext(setup+String.raw`
let h=harness();assert.equal(h.run('helpingVerbBlankBank.length'),36);assert.equal(h.run('teacherCategoryNames.length'),7);assert.equal(h.run('activeSkillIndices().length'),6);
for(const q of JSON.parse(h.run('JSON.stringify(helpingVerbBlankBank)'))){assert.equal(q.length,5);assert.equal((q[0].match(/___/g)||[]).length,1);assert(q[1].includes(q[2]));assert.equal(new Set(q[1]).size,q[1].length);assert(q[3]&&q[4]);}
for(const band of ['short','medium','long'])assert(h.run('helpingVerbBlankBank.some(q=>sentenceBand(q)==='+JSON.stringify(band)+')'));
let old=JSON.parse(h.run('JSON.stringify({schema:1,bankRevision:2,quantifierRevision:1,drafts:makeDrafts(),level:"all",support:false})'));
old.drafts[5]='My teacher sentence is ___. | great ; grate | great | Great means very good. | Think about meaning.';
h=harness(old);assert.equal(h.run('blankBank.length'),37);assert(h.run('blankBank.some(q=>q[0]==="My teacher sentence is ___.")'));let saved=JSON.parse(h.storage.get('little-word-garden-categories-v1'));assert.equal(saved.helpingVerbRevision,1);h=harness(saved);assert.equal(h.run('blankBank.length'),37);saved.drafts[5]=saved.drafts[5].split('\n').slice(0,1).join('\n');h=harness(saved);assert.equal(h.run('blankBank.length'),1);
console.log('Passed: 36 helping-verb items, existing categories, three sentence bands, answer formats, teacher-content preservation, one-time migration and no reappearance of removed rows.');
`,{require,console,structuredClone,URL,Blob,setTimeout});
