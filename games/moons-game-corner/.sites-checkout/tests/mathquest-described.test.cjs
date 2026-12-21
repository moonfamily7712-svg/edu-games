/* Real shipped renderer/wrapper tests using the existing full app VM fixture. */
const fs=require('fs');
const source=fs.readFileSync('tests/mathquest-improvements.test.cjs','utf8');
const fixture=source.slice(0,source.indexOf("run('S.sound"));
if(!fixture.includes('vm.createContext'))throw Error('Missing actual-app fixture');
new Function('require',fixture+`
vm.runInContext(fs.readFileSync('dist/mathquest/accessibility.js','utf8'),context);
run('S.sound=false;S.lang="en";S.accessibility.representation="described"');
// Every generated main tile rotation/reflection has a distinct pair of actual landmarks.
const signatures=new Set();
for(const r of [0,90,180,270])for(const f of [0,1]){
 const o=run('mqAccessOrientation('+r+','+f+')');signatures.add(o.dot+'|'+o.bend);
}
assert.equal(signatures.size,8);
assert.equal(run('mqAccessOrientation(0,0).dot'),'upper / left');
assert.equal(run('mqAccessOrientation(90,0).dot'),'upper / right');
assert.equal(run('mqAccessOrientation(0,1).dot'),'upper / right');
assert.equal(run('mqAccessOrientation(0,0).bend'),'lower / left');
assert.equal(run('mqAccessOrientation(0,0,0,true).bend'),'lower / center');
assert.equal(run('mqAccessOrientation(90,0,0,true).bend'),'center / left');
const mosaicSignatures=new Set();for(const r of [0,90,180,270])for(const f of [0,1]){const o=run('mqAccessOrientation('+r+','+f+',0,true)');mosaicSignatures.add(o.dot+'|'+o.bend)}assert.equal(mosaicSignatures.size,8);
// Text scale gives the same raw division observations, without outputting requested angle.
run('Q={uid:"described-angle",visual:"angle",ans:137,w:1,l:0,d:0,data:{angle:137}};locked=false');
const angle=run('visual()');assert(angle.includes('Read the scale intervals'));assert(angle.includes('<dd>13</dd>'));assert(angle.includes('<dd>7</dd>'));assert(!angle.includes('137°'));assert(!angle.includes('<svg'));
assert(angle.includes('switching is not a hint'));assert(angle.includes('mqRepresentation'));
for(const n of [0,5,40,90,179,180]){const text=run('mqAccessScale('+n+')');assert(text.includes('<dd>'+Math.floor(n/10)+'</dd>'));assert(text.includes('<dd>'+(n%10)+'</dd>'))}
run('Q={visual:"shape",ans:"90,1",data:{tileVariant:18},w:3,l:3,d:0};rot=0;flip=0');
const shape=run('visual()');assert(shape.includes('Dark dot'));assert(shape.includes('Inside bend'));assert(shape.includes('Your tile landmarks'));assert(!shape.includes('<svg'));assert(!shape.includes('90,1'));
run('rot=90;updateTile()');assert(el('tile').innerHTML.includes('upper / right'));
// The alternate clock exposes given time and current control only, not computed target.
run('Q={interactive:"clock",w:1,data:{hour:3,minute:20},ans:20};xState={angle:5}');
const clock=run('xClockSvg(5)');assert(clock.includes('3:20'));assert(clock.includes('Your beam angle: 5°'));assert(!clock.includes('20°'));
run('Q={interactive:"mosaic",w:3,data:{x:2,y:1,rot:90,flip:1},ans:"2,1,90,1"};xState={x:0,y:0,rot:0,flip:0}');
const mosaic=run('xMosaicSvg()');assert(mosaic.includes('Target tile'));assert(mosaic.includes('Your tile'));assert(mosaic.includes('Position: (2, 1)'));assert(!mosaic.includes('role="status"'))/* A11Y-C-06: no live region inside re-rendered markup */;assert(!mosaic.includes('2,1,90,1'));
// Original correct-answer checker remains authoritative; route response evidence is separate.
run('S.accessibility.evidence={};xSession=null;xHintLevel=0;S.expansion.analytics={};S.expansion.questionLog={};Q={uid:"route-1",w:1,l:0,d:0,visual:"angle",ans:137};xTrack(true,Q)');
assert.equal(run('S.accessibility.evidence.described.responses'),1);assert.equal(run('S.accessibility.evidence.described.correct'),1);
run('S.accessibility.representation="visual";Q={uid:"route-2",w:1,l:0,d:0,visual:"angle",ans:137};xTrack(false,Q)');assert.equal(run('S.accessibility.evidence.visual.responses'),1);assert.equal(run('S.accessibility.evidence.visual.correct'),0);
run('record()');assert(el('main').innerHTML.includes('Representation practice'));assert(el('main').innerHTML.includes('not a visual-measurement or mastery score'));
// Settings persist representation; switching question route doesn't reset the question/input state.
run('leaveScreen("battle");locked=false;Q={uid:"keep-this",visual:"shape",ans:"90,1",data:{tileVariant:5},w:3,l:3,d:0};rot=90;flip=1;mqSetRepresentation("described")');assert.equal(run('Q.uid'),'keep-this');assert.equal(run('rot'),90);assert.equal(run('flip'),1);
run('locked=true;mqSetRepresentation("visual")');assert.equal(run('S.accessibility.representation'),'described');
assert(fs.readFileSync('dist/mathquest/index.html','utf8').includes('src="accessibility.js"'));
console.log('PASS: described angle interval math, eight distinct primary/mosaic landmark transformations, masked answers, original controls/checkers, representation evidence and safe locked-state switching.');
`)(require);
