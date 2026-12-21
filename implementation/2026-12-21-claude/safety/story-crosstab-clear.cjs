// Safety reviewer probe: does "Clear all saved story drafts" in one tab survive a second open tab?
// Reuses the shipped VM harness from tests/improvements.test.cjs (read-only).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root='/home/user/edu-games/games/silly-story-builder/.sites-checkout';
const testSrc=fs.readFileSync(path.join(root,'tests/improvements.test.cjs'),'utf8');
const harnessSrc=testSrc.slice(testSrc.indexOf('function harness('),testSrc.indexOf('const h=harness();'));
const html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
const harness=new Function('require','fs','path','vm','root','html','__dirname',harnessSrc+';return harness;')(require,fs,path,vm,root,html,path.join(root,'tests'));
const store=new Map();
const tabA=harness(store), tabB=harness(store);
// Child types a (possibly real) name in tab B in school:beginner
tabB.get('w-name').value='RealChildName';tabB.get('w-name').oninput();
// Also a draft in another context
tabB.run("switchContext('space','advanced')");
const before=JSON.parse(store.get('silly-story-drafts-v1'));
assert.ok(JSON.stringify(before).includes('RealChildName'));
// Teacher opens tab A (loaded earlier, its memory has no name) and clears all drafts
tabA.get('clearAllDrafts').onclick();
const afterClear=store.get('silly-story-drafts-v1');
console.log('after clear in tab A, contains name:',afterClear.includes('RealChildName'));
// Tab B is still open; child types any letter in any field
tabB.run("render()"); // any re-render calls saveDraft()
const afterB=store.get('silly-story-drafts-v1');
console.log('after any render/input in stale tab B, contains name:',afterB.includes('RealChildName'));
const reloaded=harness(store);
reloaded.run("switchContext('school','beginner')");
console.log('fresh reload restores name in school:beginner:',reloaded.run('words.name'));
