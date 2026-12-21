/* Accessibility reviewer repro: retry-limit reset, described-route Secure evidence, locked select, visual clock target marker. */
const fs=require('fs');process.chdir('/home/user/edu-games/games/moons-game-corner/.sites-checkout');
const source=fs.readFileSync('tests/mathquest-improvements.test.cjs','utf8');
const fixture=source.slice(0,source.indexOf("run('S.sound"));
new Function('require','out',fixture+`
vm.runInContext(fs.readFileSync('dist/mathquest/accessibility.js','utf8'),context);
run('S.sound=false;S.lang="en";S.hints=true;S.expansion.analytics={};S.expansion.questionLog={}');
// 1 retry limit bypass
run('S.expansion.settings.retries=1;S.accessibility.representation="visual";leaveScreen("battle");w=1;l=0;start(0);answer("999")');
out.push('1 after wrong answer with retries=1: xExpired='+run('xExpired'));
run('mqSetRepresentation("described")');out.push('  after switching route: xExpired='+run('xExpired'));
run('answer(String(Q.ans))');out.push('  answer accepted after expiry? locked='+run('locked'));
run('S.expansion.settings.retries=0');
// 2 described-only unhinted answers reach Secure on the Measure lesson
run('S.expansion.analytics={};S.expansion.questionLog={};S.accessibility.representation="described"');
for(let i=0;i<5;i++)run('leaveScreen("battle");w=1;l=0;start(0);answer(String(Q.ans))');
out.push('2 five described-route measure answers: '+JSON.stringify(run('xEvidenceSummary(S.expansion.analytics["1-0-"+Q.d])'))+' representation tags='+JSON.stringify(Object.values(run('S.expansion.questionLog')).map(x=>x.accessRepresentation||null)));
// 3 locked battle question still renders an enabled select (answer() disables only buttons/inputs)
run('S.accessibility.representation="visual";leaveScreen("battle");w=1;l=0;start(0)');const html=el('main').innerHTML;
out.push('3 select disabled attribute present before answer: '+/id="mqRepresentation" disabled/.test(html));
// 4 visual clock route draws a marker at the target angle
run('Q={interactive:"clock",w:1,data:{hour:3,minute:20},ans:20};xState={angle:5};S.accessibility.representation="visual";locked=false');
const svg=run('xClockSvg(5)');const cx=(500+135*Math.cos(20*Math.PI/180));out.push('4 visual clock contains target marker at ans: '+svg.includes('cx="'+cx+'"')+' ; aria-label mentions target: '+/target/i.test((svg.match(/aria-label="([^"]*)"/)||[])[1]||''));
`)(require,global.out=[]);
console.log(global.out.join('\n'));
