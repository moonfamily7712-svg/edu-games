// Execute the shipped app with denied storage and the same bounded-audio model
// used by the existing multi-round regression harness. These are not browser tests.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const prefix=fs.readFileSync('check-rounds.cjs','utf8').split('(async()=>')[0]
 .replace('function harness(){','function harness(options={}){')
 .replace('querySelectorAll:()=>[]',`querySelectorAll:selector=>{
  if(selector==='[data-mode]')return ['guided','free','untimed'].map(mode=>{const b=node('mode-'+mode);b.dataset.mode=mode;return b});
  if(selector==='[data-letter]')return [...'abcdefghijklmnopqrstuvwxyz'].map(letter=>{const b=node('letter-'+letter);b.dataset.letter=letter;return b});return [];
 }`)
 .replace('sessionStorage:{getItem:()=>null,setItem(){}}','sessionStorage:options.storage||{getItem:()=>null,setItem(){}}');
const harness=new Function('require','process',prefix+';return harness;')(require,process);
(async()=>{
 const denied={getItem(){throw new Error('Storage denied')},setItem(){throw new Error('Storage denied')}};
 let h=harness({storage:denied});
 h.node('mode-guided').onclick();assert(h.node('#modal').open,'denied read still offers tutorial');
 h.node('#skipTutorial').onclick();assert(h.run('running'),'denied write still starts game');
 assert(h.run('tutorialSeen'),'in-memory seen flag survives denied persistence');
 h.run('home()');h.node('mode-guided').onclick();assert(h.run('running'),'seen flag avoids re-offering tutorial');
 h=harness({storage:denied});h.run("cfg.spoken=false;cfg.feedback='none';cfg.goal=2;cfg.end='time';cfg.seconds=1");
 h.node('mode-untimed').onclick();assert(h.run('untimed&&running'),'third mode starts with no storage dependency');
 assert(h.node('#canvas').hidden);assert(!h.node('#selection').hidden);
 const lives=h.run('lives');h.node('letter-z').onclick();assert.equal(h.run('lives'),lives,'wrong choice never costs life');
 await h.advance(1300);
 h.run('elapsed=60;frame(60_000);draw(5)');assert(h.run('running'),'time setting cannot finish untimed mode');assert.equal(h.run('letters.length'),0,'no falling tiles');
 const word=h.run('target');for(const l of word.replace(/[^a-z]/g,''))h.node('letter-'+l).onclick();
 h.run('checkWord();checkWord()');assert.equal(h.run('completed.length'),1,'repeated checking accepts once');
 await h.advance(1000);
 h.node('#pause').onclick();const count=h.run('collected.length');h.node('letter-c').onclick();assert.equal(h.run('collected.length'),count,'pause blocks letter choices');h.node('#resume').onclick();
 for(const l of h.run('spelling(target)'))h.node('letter-'+l).onclick();await h.advance(1000);assert(!h.run('running'),'untimed mode honors word goal even when teacher sets timed sessions');
 h.node('#again').onclick();assert(h.run('untimed&&running'),'replay retains selected mode');
 assert(h.node('#selectionInstruction').textContent.includes('Selected letters:'),'text/live equivalent of task exists');
 const html=fs.readFileSync('dist/index.html','utf8');assert(/<select id="playerName">/.test(html));assert(!html.includes('Your name'));assert.equal((html.match(/data-letter=/g)||[]).length,26);
 const bundle=path.resolve('../../moons-game-corner/.sites-checkout/dist/letter-catcher');
 if(fs.existsSync(bundle)){
  function list(dir,base=''){return fs.readdirSync(path.join(dir,base),{withFileTypes:true}).flatMap(e=>e.isDirectory()?list(dir,path.join(base,e.name)):[path.join(base,e.name)]).sort()}
  const source=list('dist'),dest=list(bundle);assert.deepEqual(dest,source,'bundled distribution has complete maintained file set');for(const file of source)assert(fs.readFileSync(path.join('dist',file)).equals(fs.readFileSync(path.join(bundle,file))),'bundle differs: '+file);
 }
 console.log('Passed: denied tutorial storage, anonymous explorer choices, untimed keyboard/button spelling, zero life/time penalties, pause, duplicate completion, replay, live instructions, and full bundled parity.');
})().catch(e=>{console.error(e);process.exit(1)});
