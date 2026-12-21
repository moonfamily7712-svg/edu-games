/* Headless Chrome check of MathQuest described-route fixes (A11Y-C-01..13).
   Usage: serve games/moons-game-corner/.sites-checkout/dist on http://127.0.0.1:8765 (e.g. python3 -m http.server 8765 --bind 127.0.0.1),
   then: node implementation/2026-12-21-claude/fixes/mathquest-browser-check.cjs
   Needs the locally installed playwright module and /usr/bin/google-chrome. No network beyond localhost. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'/opt/node22/lib/node_modules/playwright');
const assert=require('assert/strict');
const base=process.env.MQ_URL||'http://127.0.0.1:8765/mathquest/index.html';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});
 const out=[];
 for(const vp of [{width:360,height:740,name:'phone-portrait'},{width:1280,height:800,name:'desktop'}]){
  const page=await browser.newPage({viewport:vp});const errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.location().url||''))errors.push(m.text())});
  await page.goto(base);await page.waitForTimeout(300);
  const css=await page.evaluate(()=>({ink:getComputedStyle(document.documentElement).getPropertyValue('--ink').trim(),muted:getComputedStyle(document.documentElement).getPropertyValue('--muted').trim(),primary:(()=>{const b=document.querySelector('.primary');if(!b)return null;const c=getComputedStyle(b);return [c.color,c.backgroundColor]})()}));
  assert.equal(css.ink,'#243e3b');assert.equal(css.muted,'#4b5d55');if(css.primary)assert.notEqual(css.primary[1],'rgb(255, 253, 245)');
  // Battle: hint, scroll, switch route with the keyboard, answer.
  await page.evaluate(()=>{S.hints=true;S.sound=false;S.lang='en';S.accessibility.representation='visual';S.expansion.settings.retries=0;leaveScreen('battle');w=1;l=0;start(0);if(mqDialog)mqClose()});
  await page.click('button:has-text("Ask")');const hintText=await page.textContent('#hint');
  await page.evaluate(()=>window.scrollTo(0,200));const y0=await page.evaluate(()=>scrollY);
  await page.focus('#mqRepresentation');await page.selectOption('#mqRepresentation','described');await page.waitForTimeout(100);
  const st=await page.evaluate(()=>({hint:xHintLevel,hintText:document.getElementById('hint').textContent,focus:document.activeElement?.id,scale:!!document.querySelector('#mqRouteBody .described-scale'),prompt:document.querySelector('.question h2').textContent,live:document.getElementById('mqAccessLive').textContent,y:scrollY,regions:document.querySelectorAll('section[aria-label]').length}));
  assert.equal(st.hint,1);assert.equal(st.hintText,hintText);assert.equal(st.focus,'mqRepresentation');assert(st.scale);assert(/described scale/.test(st.prompt));assert(/Representation: Described/.test(st.live));assert.equal(st.y,y0);assert.equal(st.regions,0);
  await page.evaluate(()=>answer(String(Q.ans)));
  const after=await page.evaluate(()=>({disabled:document.getElementById('mqRepresentation').disabled,focus:document.activeElement?.textContent,hinted:S.expansion.questionLog[Q.uid].hinted,route:S.expansion.questionLog[Q.uid].route}));
  assert(after.disabled);assert(/Continue/.test(after.focus));assert.equal(after.hinted,true);assert.equal(after.route,'described');
  // Focus ring contrast: outline colour and offset ring on the select.
  await page.evaluate(()=>{S.accessibility.representation='visual';leaveScreen('battle');w=1;l=0;start(0);if(mqDialog)mqClose()});await page.focus('#mqRepresentation');await page.keyboard.press('Shift+Tab');await page.keyboard.press('Tab');
  const ring=await page.evaluate(()=>{const c=getComputedStyle(document.activeElement);return [document.activeElement.id,c.outlineColor,c.outlineStyle,c.borderTopColor]});
  assert.equal(ring[0],'mqRepresentation');assert.equal(ring[1],'rgb(36, 62, 59)');assert.equal(ring[3],'rgb(95, 115, 107)');
  // Lab mosaic, described: live announcement, focus kept on the pressed button, scroll kept.
  await page.evaluate(()=>{S.accessibility.representation='described';xStartPuzzle(3);if(mqDialog)mqClose()});await page.focus('.lab-play .actions button >> nth=1');const y1=await page.evaluate(()=>scrollY);await page.keyboard.press('Enter');await page.waitForTimeout(50);
  const mos=await page.evaluate(()=>({live:document.getElementById('mqAccessLive').textContent,focus:document.activeElement?.getAttribute('onclick'),y:scrollY,status:document.querySelectorAll('#main [role=status]').length}));
  assert(/^Your tile: position/.test(mos.live));assert.equal(mos.focus,"xMoveTile('x',1)");assert.equal(mos.y,y1);assert.equal(mos.status,1/* #xFeedback only */);
  // Lab clock, visual: no target marker until a hint; beam slider name and valuetext.
  await page.evaluate(()=>{S.accessibility.representation='visual';xStartPuzzle(1);if(mqDialog)mqClose()});
  const clock1=await page.evaluate(()=>({circles:document.querySelectorAll('#clockDisplay circle').length,name:document.getElementById('beamAngle').getAttribute('aria-label'),vt:document.getElementById('beamAngle').getAttribute('aria-valuetext')}));
  await page.evaluate(()=>xProgressiveHint());const clock2=await page.evaluate(()=>document.querySelectorAll('#clockDisplay circle').length);
  assert.equal(clock2,clock1.circles+1);assert.equal(clock1.name,'Aim the beam (degrees)');assert(/degrees$/.test(clock1.vt));
  // Digit puzzle: focus moves to the next card after a card is placed.
  await page.evaluate(()=>{xStartPuzzle(0);if(mqDialog)mqClose()});await page.focus('.digit-cards button');await page.keyboard.press('Enter');await page.waitForTimeout(50);
  const dig=await page.evaluate(()=>document.activeElement?.closest?.('.digit-cards')?'card':document.activeElement?.tagName);
  assert.equal(dig,'card');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  out.push(`${vp.name}: OK; errors=${JSON.stringify(errors)}`);assert.equal(overflow,false,"horizontal overflow");
  assert.deepEqual(errors,[]);
  await page.screenshot({path:`/tmp/mathquest-${vp.name}.png`});await page.close();
 }
 await browser.close();console.log(out.join('\n'));console.log('PASS: headless Chrome described-route checks');
})().catch(e=>{console.error(e);process.exit(1)});
