/* Regressions for accessibility review A11Y-C-01..13 (implementation/2026-12-21-claude/reviews/accessibility.md).
   Uses the same actual-app VM fixture as mathquest-improvements.test.cjs. */
const fs=require('fs');
const source=fs.readFileSync('tests/mathquest-improvements.test.cjs','utf8');
const fixture=source.slice(0,source.indexOf("run('S.sound"));
if(!fixture.includes('vm.createContext'))throw Error('Missing actual-app fixture');
new Function('require',fixture+`
vm.runInContext(fs.readFileSync('dist/mathquest/accessibility.js','utf8'),context);
run("var el=id=>document.getElementById(id)");
const reset=()=>run('S.sound=false;S.lang="en";S.hints=true;S.expansion.settings.retries=0;S.accessibility.representation="visual";S.expansion.analytics={};S.expansion.questionLog={};xSession=null');
const key=()=>run('Q.w+"-"+Q.l+"-"+Q.d');
// C-01: hint, switch route, correct answer is still helped evidence; xHintLevel is not reset.
reset();
for(let i=0;i<5;i++){run('leaveScreen("battle");w=1;l=0;start(0);S.accessibility.representation="visual";hint();mqSetRepresentation("described")');assert.equal(run('xHintLevel'),1);run('answer(String(Q.ans))');assert.equal(run('S.expansion.questionLog[Q.uid].hinted'),true)}
let a=run('S.expansion.analytics['+JSON.stringify(key())+']');assert.equal(a.hintedQuestions,5);assert.equal(run('xEvidenceSummary(S.expansion.analytics['+JSON.stringify(key())+']).secure'),false);
// C-01: worked help (xMarkHint) before the first answer stays sticky even if xHintLevel is reset afterwards.
reset();run('leaveScreen("battle");w=1;l=0;start(0);xMarkHint();xHintLevel=0;answer(String(Q.ans))');
assert.equal(run('S.expansion.questionLog[Q.uid].hinted'),true);assert.equal(run('S.expansion.analytics['+JSON.stringify(key())+'].independentFirstCorrect'),0);assert.equal(run('"hintPending" in S.expansion.questionLog[Q.uid]'),false);
// A stale help mark from an earlier, completed encounter does not taint a new encounter.
run('S.expansion.questionLog[Q.uid].hinted=true;S.expansion.questionLog[Q.uid].active=false;xHintLevel=0;locked=false;xTrack(true,Q)');assert.equal(run('S.expansion.questionLog[Q.uid].hinted'),false);
// C-01: gradual progression band streak does not advance on helped-then-switched answers.
reset();run('S.gradual={version:1,skills:{}};leaveScreen("battle");w=1;l=0;start(0)');const pkey=run('Q.progression&&Q.progression.key');
if(pkey){run('hint();mqSetRepresentation("described");answer(String(Q.ans))');assert.equal(run('MQProgression.state(S.gradual.skills['+JSON.stringify(pkey)+']).streak'),0)}
// C-02: retry limit remains expired after a route switch.
reset();run('S.expansion.settings.retries=1;leaveScreen("battle");w=1;l=0;start(0);answer("999")');assert.equal(run('xExpired'),true);
run('mqSetRepresentation("described")');assert.equal(run('xExpired'),true);run('answer(String(Q.ans))');assert.equal(run('locked'),false);run('S.expansion.settings.retries=0');
// C-03: draw slider value and hint text survive a route switch; only the route body re-renders.
reset();run('leaveScreen("battle");w=1;l=1;start(0);Q={uid:"draw-keep",visual:"draw",ans:70,w:1,l:1,d:0,q:"Draw 70°.",k:"70°",h:"h",hk:"h"};locked=false;el("slider").value="70";el("hint").textContent="Kept hint";el("mqRouteBody").innerHTML="old"');
run('mqSetRepresentation("described")');assert.equal(run('el("slider").value'),'70');assert.equal(run('el("hint").textContent'),'Kept hint');
assert(run('el("mqRouteBody").innerHTML').includes('Read the scale intervals'));assert(run('el("drawing").innerHTML').includes('<dd>7</dd>'));
// C-04: route is stored in the question log; described answers do not reach diagram Secure; recorded separately.
reset();run('S.accessibility.representation="described"');for(let i=0;i<5;i++)run('leaveScreen("battle");w=1;l=0;start(0);answer(String(Q.ans))');
const k4=JSON.stringify(key());assert.equal(run('xEvidenceSummary(S.expansion.analytics['+k4+']).secure'),false);assert.equal(run('S.expansion.analytics['+k4+'].describedRoute.independentFirstCorrect'),5);assert.equal(run('S.expansion.analytics['+k4+'].describedRoute.encounters'),5);
assert(run('Object.values(S.expansion.questionLog).every(x=>x.route==="described")'));
run('record()');const rec=el('main').innerHTML;assert(rec.includes('Described-route evidence by lesson'));assert(rec.includes('Consistent on the described route (not diagram measurement)'));
// Visual answers still count toward Secure.
reset();for(let i=0;i<5;i++)run('leaveScreen("battle");w=1;l=0;start(0);answer(String(Q.ans))');assert.equal(run('xEvidenceSummary(S.expansion.analytics['+JSON.stringify(key())+']).secure'),true);assert(run('Object.values(S.expansion.questionLog).every(x=>x.route==="visual")'));
// Viewing the described route then switching back to the diagram before answering still counts as described.
reset();run('leaveScreen("battle");w=1;l=0;start(0);mqSetRepresentation("described");mqSetRepresentation("visual");answer(String(Q.ans))');assert.equal(run('S.expansion.questionLog[Q.uid].route'),'described');
// Legacy save without a route field loads and renders.
reset();run('S.expansion.analytics={"1-0-0":{encounters:3,responses:3,correct:3,incorrect:0,firstCorrect:3,hintedCorrect:0,hintedQuestions:0,types:{},evidenceVersion:2,assessedEncounters:3,independentFirstCorrect:3}};S.expansion.questionLog={"legacy":{active:false,tries:1,hinted:false}};S.accessibility={representation:"bogus"};mqAccessNormalize();record()');
assert.equal(run('S.accessibility.representation'),'visual');assert(el('main').innerHTML.includes('No described-route answers yet.'));
// C-05: visual clock hides the target marker until a recorded hint.
run('Q={uid:"clock-1",interactive:"clock",w:1,l:0,d:0,data:{hour:3,minute:20},ans:20,h:"h",hk:"h"};xState={angle:5};S.accessibility.representation="visual";locked=false;xHintLevel=0');
const cx=String(500+135*Math.cos(20*Math.PI/180));assert(!run('xClockSvg(5)').includes(cx));
run('xSession={world:1,kind:"puzzle",d:0};S.expansion.questionLog={};xProgressiveHint()');assert(run('xClockSvg(5)').includes(cx));assert(run('xClockSvg(5)').includes('hint marker'));assert.equal(run('S.expansion.questionLog["clock-1"].hintPending'),true);
assert(run('el("clockDisplay").innerHTML').includes(cx));run('xSession=null');
// C-06/07: persistent live region gets a short summary; mosaic and clock markup carry no live region.
run('S.accessibility.representation="described";xSession={world:3,kind:"puzzle",d:0};Q={uid:"m",interactive:"mosaic",w:3,l:0,d:0,data:{x:2,y:1,rot:90,flip:1},ans:"2,1,90,1",q:"q",k:"k"};xState={x:0,y:0,rot:0,flip:0};locked=false;xMoveTile("x",1)');
const live=run('el("mqAccessLive").textContent');assert(live.startsWith('Your tile: position (1, 0).'));assert(live.length<90);assert(!run('xClockSvg(5)').includes('role="status"'));
run('xTileTurn()');assert(run('el("mqAccessLive").textContent').includes('Dark dot'));run('xSession=null');
run('Q={visual:"shape",ans:"90,1",data:{tileVariant:18},w:3,l:3,d:0,q:"q",k:"k"};rot=0;flip=0');const shape=run('visual()');assert(!shape.includes('role="status"'));assert(!/id="tile"[^>]*aria-live/.test(shape));
run('rot=90;updateTile()');const tileLive=run('el("mqAccessLive").textContent');assert(tileLive.includes('Dark dot upper / right'));assert(!tileLive.includes('L-shaped'));assert(!run('el("tile").innerHTML').includes('L-shaped'));
// C-09: select disabled once a battle question locks; switching while locked is refused and announced.
reset();run('leaveScreen("battle");w=1;l=0;start(0);el("mqRepresentation").disabled=false;answer(String(Q.ans))');assert.equal(run('locked'),true);assert.equal(run('el("mqRepresentation").disabled'),true);
run('mqSetRepresentation("described")');assert.equal(run('S.accessibility.representation'),'visual');assert(run('el("mqAccessLive").textContent').includes('next question'));
// C-10/12: bilingual names containing the visible label, degree valuetext, group not region, described prompt.
run('S.lang="ko";xSession={world:1,kind:"puzzle",d:0};Q={uid:"c2",interactive:"clock",w:1,l:0,d:0,data:{hour:3,minute:20},ans:20};xState={angle:30};locked=false;xRenderPuzzle()');
let lab=el('main').innerHTML;assert(lab.includes('aria-label="빛 조준 (도)"'));assert(lab.includes('aria-valuetext="30도"'));run('xSession=null;S.lang="en"');
run('Q={uid:"d1",visual:"draw",ans:70,w:1,l:1,d:0};S.accessibility.representation="visual"');const draw=run('visual()');assert(draw.includes('aria-label="Angle (degrees)"'));assert(draw.includes('aria-valuetext="0 degrees"'));assert(draw.includes('role="group"'));assert(!draw.includes('<section class="representation-control"'));
run('Q={uid:"a1",visual:"angle",ans:50,w:1,l:0,d:0,q:"Measure the marked angle using the protractor.",k:"각도기를 사용하여 표시한 각의 크기를 구하세요."};S.accessibility.representation="described"');
assert.equal(run('mqAccessPromptText()'),'Measure the marked angle using the described scale below.');run('S.lang="ko"');assert(!run('mqAccessPromptText()').includes('각도기'));run('S.lang="en";S.accessibility.representation="visual"');assert(run('mqAccessPromptText()').includes('using the protractor'));
// C-11: CSS root variables parse (no stray fragment), focus outline and borders meet contrast choices.
const css=fs.readFileSync('dist/mathquest/style.css','utf8');assert(css.startsWith(':root{'));assert(css.includes('--muted:#4b5d55'));assert(css.includes('outline:3px solid #243e3b'));assert(!css.includes('#cf9a3c'));assert(!css.includes('#b8cbb9'));
assert(fs.readFileSync('dist/mathquest/index.html','utf8').includes('id="mqAccessLive"'));
console.log('PASS: route switch keeps hint/limit/slider/hint text, sticky per-encounter help, route-tagged evidence kept out of diagram Secure, clock marker only as recorded hint, persistent short live announcements, locked select, bilingual labels, described prompt, CSS contrast fixes.');
`)(require);
