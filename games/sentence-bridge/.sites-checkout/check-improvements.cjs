'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),E=require('./dist/engine.js');
const bank=E.validateBank(JSON.parse(fs.readFileSync('dist/bank.json')));
// Exercise the shipped application using its existing lightweight DOM harness.
const base=fs.readFileSync('check-game.cjs','utf8').split('(async()=>{let h=harness();')[0];
const helper=base.slice(base.indexOf('function harness('),base.indexOf('function solve('));
const makeHarness=new Function('fs','vm','bank',helper+';return harness;')(fs,vm,bank);
(async()=>{
 const h=makeHarness();await h.flush();
 h.run("startPractice('advanced',7)");
 const totalBefore=h.run('profile.total');
 h.nodes.get('translation').value='어젯밤 나는 집에서 행복했어요.';
 h.run("q=bank.find(x=>x.id==='b035');session.items[0].row=q;finishAnswer()");
 assert.equal(h.run('session.results[0].status'),'needs-review');
 assert.equal(h.run('profile.total'),totalBefore);
 assert.equal(h.run('E.resultCounts(session.results).total'),0);
 assert.equal(h.run('E.resultCounts(session.results).pending'),1);
 assert.equal(h.run('resolveReview(0,true,true)'),true);
 assert.equal(h.run('profile.total'),totalBefore+1);
 assert.equal(h.run('session.results[0].correct'),true);
 assert(h.run("E.accepted(bank.find(x=>x.id==='b035'),'어젯밤 나는 집에서 행복했어요.')"));
 assert.equal(h.run('resolveReview(0,true,true)'),false);
 assert.equal(h.run('profile.total'),totalBefore+1,'Teacher double click cannot double count');
 h.run("startPractice('advanced',3)");h.nodes.get('translation').value='아무 문장';h.run('finishAnswer()');
 assert.equal(h.run('resolveReview(0,false,false)'),true);
 assert.equal(h.run('session.results[0].status'),'incorrect');
 assert.equal(h.run('E.resultCounts(session.results).total'),1);
 // Pending translations neither count as wrong nor establish a placement recommendation.
 h.run("beginPlacement();session.results=[{status:'needs-review',review:true,correct:false}];showResults()");
 assert(h.nodes.get('resultTitle').textContent.includes('검토 대기'));
 assert(!h.run('profile.placed'));
 // All-pending practice leaves progression unchanged (there is no zero-denominator success).
 h.run("startPractice('advanced',3);session.results=Array.from({length:6},()=>({status:'needs-review',review:true,correct:false}));showResults()");
 assert.equal(h.run('profile.length'),3);
 assert.equal(E.nextStage('beginner',3,0,0,3,10).length,3);
 // Actual legacy persisted names are removed while aggregate progression is retained.
 const storage=[['moon-sentence-bridge-v1',JSON.stringify({schema:1,config:{min:3,max:10,auto:true,bank:true,review:true,voice:''},profiles:{'Real Child':{level:'intermediate',length:5,correct:12,total:15,placed:true}},lastName:'Real Child',decks:{},custom:null})]];
 const migrated=makeHarness(storage);await migrated.flush();
 const saved=JSON.parse(migrated.storage.get('moon-sentence-bridge-v1'));
 assert(!JSON.stringify(saved).includes('Real Child'));
 assert.equal(saved.profiles['explorer-1'].correct,12);assert.equal(saved.profiles['explorer-1'].total,15);
 assert.equal(migrated.nodes.get('learnerName').value,'explorer-1');
 // Content sharing is deliberately separated from learner data.
 const exported=E.contentExport(saved,{config:saved.config,bank});
 assert.equal(exported.kind,'content');assert(!('profiles' in exported));assert(!('decks' in exported));assert(!('lastProfile' in exported));
 await migrated.run("StudioTeacherAuth._createLogin('teacher1','secret1')");migrated.nodes.get('teacher').click();migrated.run("localStorage.setItem=()=>{throw Error('quota')}");
 migrated.nodes.get('settingsForm').onsubmit({preventDefault(){}});
 assert(migrated.nodes.get('settingsNotice').textContent.includes('저장하지 못했어요'));
 assert(!migrated.nodes.get('settingsNotice').textContent.startsWith('저장했어요'));
 migrated.nodes.get('deleteProfile').click();assert.equal(migrated.run('Object.keys(state.profiles).length'),0);
 // Author-written contrast sets retain one and only one correct answer.
 const kids=bank.find(x=>x.id==='b008'),opts=E.choices(kids,bank);
 assert.equal(opts.length,4);assert(opts.includes('아이들은 게임을 했어요.'));
 assert.equal(opts.filter(x=>E.accepted(kids,x)).length,1);
 assert(E.teachingHint(bank.find(x=>x.id==='b002')).includes('can'));
 assert(new Set(bank.map(E.teachingHint)).size>2,'Hints now distinguish sentence features');
 // Incomplete submissions use the authored live-region path.
 const fresh=makeHarness();await fresh.flush();fresh.run("startPractice('advanced',3);finishAnswer()");
 assert(fresh.nodes.get('inputNotice').textContent.includes('한국어 답'));
 assert.equal(fresh.run('checked'),false);
 console.log('Passed: pending/accept/reject/double-review counts, current-result alternative, placement pending, zero-denominator progression, legacy name removal with preserved aggregates, content-only export, save failure honesty, deletion, authored contrast answers, targeted hints, and required-input announcement.');
})().catch(e=>{console.error(e);process.exitCode=1});
