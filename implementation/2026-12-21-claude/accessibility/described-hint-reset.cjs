/* Accessibility reviewer repro (read-only on production files). Run from the hub checkout root:
   node /home/user/edu-games/implementation/2026-12-21-claude/accessibility/described-hint-reset.cjs */
const fs=require('fs');process.chdir('/home/user/edu-games/games/moons-game-corner/.sites-checkout');
const source=fs.readFileSync('tests/mathquest-improvements.test.cjs','utf8');
const fixture=source.slice(0,source.indexOf("run('S.sound"));
new Function('require','out',fixture+`
vm.runInContext(fs.readFileSync('dist/mathquest/accessibility.js','utf8'),context);
run('S.sound=false;S.lang="en";S.hints=true;S.accessibility.representation="visual";S.expansion.analytics={};S.expansion.questionLog={}');
function scenario(label,switchRoute){
 run('leaveScreen("battle");w=1;l=0;start(0)');
 const q=run('Q');out.push(label+': question='+JSON.stringify({uid:q.uid,visual:q.visual,ans:q.ans}));
 run('hint()');out.push('  after hint xHintLevel='+run('xHintLevel'));
 if(switchRoute){run('mqSetRepresentation("described")');out.push('  after route switch xHintLevel='+run('xHintLevel'));}
 run('answer(String(Q.ans))');
 const key=run('Q.w+"-"+Q.l+"-"+Q.d');const a=run('S.expansion.analytics['+JSON.stringify(key)+']');const log=run('S.expansion.questionLog[Q.uid]');
 out.push('  analytics '+key+' independentFirstCorrect='+a.independentFirstCorrect+' hintedQuestions='+a.hintedQuestions+' log.hinted='+log.hinted+' locked='+run('locked'));
 run('S.accessibility.representation="visual"');
}
scenario('A hint then answer (control)',false);
run('S.expansion.analytics={};S.expansion.questionLog={}');
scenario('B hint, switch representation, answer',true);
// Secure accumulation: 5 helped-then-switched answers
run('S.expansion.analytics={};S.expansion.questionLog={}');
for(let i=0;i<5;i++){run('leaveScreen("battle");w=1;l=0;start(0);S.accessibility.representation="visual";hint();mqSetRepresentation("described");answer(String(Q.ans))');}
const key=run('Q.w+"-"+Q.l+"-"+Q.d');out.push('C five hinted+switched: summary='+JSON.stringify(run('xEvidenceSummary(S.expansion.analytics['+JSON.stringify(key)+'])')));
// Described protractor text for current question
run('leaveScreen("battle");w=1;l=0;start(0);S.accessibility.representation="described"');out.push('D described markup for ans='+run('Q.ans')+': '+run('visual()').replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').slice(0,900));
`)(require,global.out=[]);
console.log(global.out.join('\n'));
