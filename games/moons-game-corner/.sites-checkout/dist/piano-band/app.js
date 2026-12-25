'use strict';
const $=id=>document.getElementById(id),STORE='moon-piano-parade-v1',E=BandEngine,X=BandText,tr=X.t;
/* Shares the piano game's saved record, so the teacher's "Next student" (here and on the homepage) clears
   both versions' best scores. This version keeps its scores under "band-..." and its settings under "band". */
let saved;try{saved=JSON.parse(localStorage.getItem(STORE)||'{}')}catch{saved={}}if(!saved||typeof saved!=='object'||Array.isArray(saved))saved={};
const prefs=saved;if(!prefs.best||typeof prefs.best!=='object'||Array.isArray(prefs.best))prefs.best={};
const set={lang:'en',level:1,speed:100,names:true,letters:true,sound:true,guide:true,replay:true,volume:80,ahead:3,delay:0,calm:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,...(prefs.band&&typeof prefs.band==='object'?prefs.band:{})};
const clamp=(v,a,b,d)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):d;
set.level=[1,2,3].includes(+set.level)?+set.level:1;set.speed=[50,70,85,100].includes(+set.speed)?+set.speed:100;set.ahead=clamp(set.ahead,2,5,3);set.delay=clamp(set.delay,0,400,0);set.volume=clamp(set.volume,0,100,80);set.lang=set.lang==='ko'?'ko':'en';
/* Until someone chooses, calm view follows the device's reduced-motion setting and is not saved. */
let calmChosen=!!prefs.band&&typeof prefs.band==='object'&&'calm' in prefs.band;prefs.band=set;
const isObject=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function stored(){try{const now=JSON.parse(localStorage.getItem(STORE)||'{}');return isObject(now)?now:{}}catch{return null}}
/* Scores are written only when they change (save(true)), so a tab left open cannot bring back scores the teacher cleared. */
function save(scores=false){const now=stored()||{},band={...set};if(!calmChosen)delete band.calm;try{localStorage.setItem(STORE,JSON.stringify({...now,...(scores?{best:prefs.best}:{}),band}))}catch{}}
function reloadBest(){const now=stored();if(!now)return;const before=Object.keys(prefs.best).length;prefs.best=isObject(now.best)?now.best:{};if(before&&!Object.keys(prefs.best).length&&state!=='menu')leave();else if(state==='menu')catalog()}
window.addEventListener('storage',e=>{if(e.key===STORE||e.key===null)reloadBest();if(e.key===StudioStudentReset?.MARK&&state!=='menu')leave()});window.addEventListener('pageshow',e=>{if(e.persisted)reloadBest()});
X.start(set.lang);
const LEVELS={1:'Easy',2:'Intermediate',3:'Hard'},MODES={listen:'Listen',learn:'Learn',play:'Play with the band'};
const COLORS=['#ffb3b3','#f4a0c0','#ffd79a','#f3c08d','#fff09a','#bdeab0','#8fdcc9','#a3e4e6','#a5c8ff','#c7b8fb','#dbb2f0','#f6c0e4'];

let song=null,mode='play',game=null,spu=1,t=0,state='menu',phase='',list=[],next=0,groups=[],group=0,keys=new Map(),down=new Map(),raf=0,last=0,anchor=null,countEnd=0,flash=0,token=0,rest=0,restFor=0,cued=null,sent=-Infinity;

function paceOf(s){const at=[...new Set(E.split(s,set.level).player.map(n=>n.t))].sort((a,b)=>a-b),gaps=at.slice(1).map((x,i)=>(x-at[i])*s.sec*100/set.speed).sort((a,b)=>a-b),gap=gaps[gaps.length>>1]??1;return gap<.5?['🐇','Fast notes']:gap<1?['🚶','Steady notes']:['🐌','Slow notes']}
function catalog(){const kind=$('genre').value,q=$('search').value.trim().toLowerCase(),plain=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),shown=BAND_SONGS.filter(s=>(kind==='all'||s.genre===kind)&&plain([s.title,s.by,...(X.SONGS[s.id]||[])].join(' ')).includes(plain(q)));$('found').textContent=shown.length?tr(shown.length===1?'1 song':'{n} songs',{n:shown.length}):tr('No songs found. Try another word.');$('songs').replaceChildren(...shown.map(s=>{const card=document.createElement('article');card.className='song';
  const best=prefs.best[`band-${s.id}-${set.level}`],secs=Math.round(s.end*s.sec*100/set.speed);
  const pic=document.createElement('div');pic.className='pic';pic.textContent=s.icon;pic.setAttribute('aria-hidden','true');
  const h=document.createElement('h2');h.textContent=X.title(s);const p=document.createElement('p');p.textContent=tr('{by} · {secs} seconds · {level}: {n} notes',{by:X.by(s),secs,level:tr(LEVELS[set.level]),n:E.split(s,set.level).player.length})+(Number.isFinite(best?.accuracy)?tr(' · Best {n}% right keys',{n:best.accuracy}):'');
  /* How fast the keys come, as a picture and a word, so a slow song is easy to find. */
  const pace=document.createElement('div'),[mark,word]=paceOf(s);pace.className='pace';const face=document.createElement('span');face.textContent=mark;face.setAttribute('aria-hidden','true');pace.append(face,' '+tr(word));
  const row=document.createElement('div');row.className='modes';
  for(const [m,icon] of [['listen','👂'],['learn','🐢'],['play','🎹']]){const b=document.createElement('button');b.type='button';b.dataset.mode=m;b.dataset.song=s.id;b.setAttribute('aria-label',tr('{mode}: {title}',{mode:tr(MODES[m]),title:X.title(s)}));const i=document.createElement('span');i.textContent=icon;i.setAttribute('aria-hidden','true');b.append(i,tr(MODES[m]));b.onclick=()=>begin(s,m);row.append(b)}
  card.append(pic,h,p,pace,row);return card}))}

function buildKeys(){keys=new Map();const box=$('keyboard');box.replaceChildren();for(const k of E.layout(song.range[set.level])){const b=document.createElement('button');b.type='button';b.className='key'+(k.black?' black':'');b.dataset.m=k.m;b.style.left=k.left*100+'%';b.style.width=k.width*100+'%';b.style.setProperty('--note',COLORS[k.m%12]);
  const type=(k.black?BandKeys.black:BandKeys.white)[k.index];b.setAttribute('aria-label',X.spoken(k.m,E));const n=document.createElement('span');n.className='name';n.textContent=set.names?X.note(k.m,E):'';const c=document.createElement('kbd');c.textContent=type?type[1]:'';c.setAttribute('aria-hidden','true');if(type)b.setAttribute('aria-keyshortcuts',type[1]);b.append(n,c);
  b.addEventListener('click',e=>{if(e.detail===0){press('assist',k.m,true);setTimeout(()=>lift('assist'),250)}});box.append(b);keys.set(k.m,{...k,el:b,code:type&&type[0]})}}

async function begin(s,m){const mine=++token;song=s;mode=m;state='loading';document.body.classList.add('playing');$('menu').hidden=true;$('play').hidden=false;$('overlay').hidden=true;$('keyboard').inert=false;$('pause').disabled=$('skip').disabled=false;
  $('title').textContent=X.title(s);$('detail').textContent=tr('{mode} · {level} · {speed}% speed',{mode:tr(MODES[m]),level:tr(LEVELS[set.level]),speed:set.speed});hideSkip();$('count').hidden=true;
  game=E.create(s,set.level);spu=s.sec*100/set.speed;buildKeys();groups=E.phrases(s,game.notes);group=0;phase='';rest=0;cued=null;sent=-Infinity;game.notes.forEach((n,i)=>n.room=(game.notes.slice(i+1).find(x=>x.m===n.m)?.t??Infinity)-n.t);t=-lead();say(tr('Getting the band ready…'));cancelAnimationFrame(raf);resize();draw();$('pause').focus({preventScroll:true});
  if(set.sound){BandAudio.setVolume(set.volume/100);BandAudio.start();const ok=await BandAudio.load();if(mine!==token)return;if(!ok)say(tr('Sound is unavailable. You can still play.'));if(state==='loading')await Promise.race([BandAudio.start(),new Promise(ok=>setTimeout(ok,1000))]);if(mine!==token)return}
  if(state!=='loading')return; // paused while the recordings were loading
  if(document.hidden||$('settings').open){pause();return}
  state='on';enter();last=performance.now();anchor=null;raf=requestAnimationFrame(frame)}
const lead=()=>Math.max(song.pulse*song.bar,2/spu);
/* Builds the list of sounds the game plays for the current part. */
function enter(){const everything=mode==='listen'||phase==='replay',{player,auto}=E.split(song,set.level),out=[];
  if(mode==='learn'&&phase!=='replay'){phase='wait';list=[];next=0;cue();return}
  for(const b of song.band)out.push(b);for(const n of auto)out.push({...n,i:'piano',g:n.extra?.25:.8});
  if(everything)for(const n of player)out.push({...n,i:'piano',g:n.extra?.5:1});else if(set.guide)for(const n of player)out.push({...n,i:'piano',g:n.extra?.1:.22});
  list=out.sort((a,b)=>a.t-b.t);next=0;while(next<list.length&&list[next].t<t-1e-6)next++}
function schedule(){if(!set.sound||!BandAudio.ready())return;const now=performance.now()/1000,seen=BandAudio.now()-now;anchor=anchor===null||Math.abs(seen-anchor)>.15?seen:anchor+(seen-anchor)*.02;
  /* With slow headphones the band is played early by the chosen delay, so it is heard as the drawn note lands. */
  const early=set.delay/1000;const stop=phase==='replay'?groups[group].to-1e-6:Infinity;while(next<list.length&&list[next].t<stop&&(list[next].t-t)*spu-early<.25){const n=list[next++];sent=n.t;const at=anchor+now+(n.t-t)*spu-early;if((n.t-t)*spu-early>-.1)BandAudio.play(n.i,n.m,{at,dur:n.d*spu*(n.i==='piano'?1.05:1),gain:n.g})}}

function tick(now){if(state!=='on')return;const dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;
  if(mode==='learn'&&phase==='wait'){if(phraseDone()){rest+=dt;if(rest>=restFor||!set.replay&&group<groups.length-1)playBack();return}const n=E.pending(game);if(n)t=Math.min(n.t,t+dt/spu*1.6);return}
  t+=dt/spu;schedule();
  if(mode==='play'){if(E.advance(game,t,spu))say(tr('Keep going!'))}
  if(phase==='replay'&&t>=groups[group].to){BandAudio.silence();group++;phase='wait';hideSkip();if(group>=groups.length)finish();else{t=Math.max(groups[group].from,groups[group].notes[0].t-lead()/2);enter()}return}
  if(t>=song.end)finish()}
function frame(now){if(state==='count'){const left=countEnd-now;if(left<=0){$('count').hidden=true;state='on';last=now;anchor=null;if(set.sound)BandAudio.start()}else $('count').textContent=Math.ceil(left/600)}
  else tick(now);draw(now);if(state==='on'||state==='count')raf=requestAnimationFrame(frame)}

/* icon is a picture for players who do not read yet. CSS shows it; screen readers get the words. */
function say(text,icon=''){if($('feedback').textContent!==text)$('feedback').textContent=text;$('feedback').dataset.icon=icon;flash=performance.now()+900}
function hideSkip(){if(document.activeElement===$('skip'))$('pause').focus({preventScroll:true});$('skip').hidden=true}
const phraseDone=()=>groups[group].notes.every(n=>n.hit);
const waiting=()=>{const n=E.pending(game);return n?game.notes.filter(x=>!x.hit&&x.t===n.t):[]},names=()=>waiting().map(n=>X.spoken(n.m,E).replace(/ sharp| 샤프/,'♯')).join(X.lang==='ko'?', ':' and ');
/* Writes once for each new note, so a screen reader hears each prompt once. A repeated note adds an invisible space, which makes it a new message. */
function cue(){const n=E.pending(game),el=$('feedback'),who=names();if(!who)return;const text=tr('Play {n}',{n:who}),now=el.textContent;if(n===cued&&now.trimEnd()===text)return;cued=n;el.dataset.icon='';el.textContent=now===text?text+'\u00a0':text}
/* A mouse or a single focused key can only press one key, so it plays the whole chord. */
function press(id,m,whole=false){if(state!=='on'||down.has(id)||!keys.has(m)||mode==='listen'||phase==='replay')return;tick(performance.now());if(state!=='on'||phase==='replay')return;
  if(mode==='learn'&&phraseDone())return; // the phrase is about to be played back
  const v={m,voice:null};down.set(id,v);keys.get(m).el.classList.add('down');
  const sec=performance.now()/1000,hit=mode==='learn'?E.pressLearn(game,m,sec):E.press(game,m,t,spu);
  if(hit&&whole)for(const n of game.notes)if(!n.hit&&n.t===hit.t){mode==='learn'?E.pressLearn(game,n.m,sec):E.press(game,n.m,t,spu);if(set.sound)BandAudio.play('piano',n.m,{dur:n.d*spu})}
  if(set.sound){BandAudio.start();v.voice=BandAudio.play('piano',m,{gain:hit?1:.45})}
  if(hit)keys.get(m).el.classList.add('good');
  if(mode==='learn'){if(hit){if(phraseDone()){say(tr('That phrase is yours!'),'⭐');rest=0;restFor=Math.min(.7,hit.d*spu)}else cue()}else if(hit===null&&names())say(tr('Try {n}',{n:names()}),'👉')}
  else if(hit){const beat=Math.abs(hit.err)<=E.ONTIME;say(tr(beat?'On the beat!':hit.err<0?'A little early':'A little late'),beat?'⭐':hit.err<0?'🐇':'🐌')}
  stats()}
function playBack(){rest=0;if(!set.replay){group++;if(group>=groups.length)finish();else t=Math.max(t,Math.min(groups[group].notes[0].t,groups[group].notes[0].t-lead()/2));return}
  liftAll();phase='replay';t=groups[group].from-set.delay/1000/spu;sent=-Infinity;enter();last=performance.now();anchor=null;$('skip').hidden=false;$('feedback').dataset.icon='👂';$('feedback').textContent=tr('Now hear it with the band')}
function lift(id){const v=down.get(id);if(!v)return;down.delete(id);BandAudio.stop(v.voice);if(![...down.values()].some(x=>x.m===v.m))keys.get(v.m)?.el.classList.remove('down','good')}
function liftAll(){for(const id of [...down.keys()])lift(id)}
function stats(){const done=game.notes.filter(n=>n.hit||n.missed).length;$('bar').style.width=(mode==='listen'?clamp(t/song.end,0,1,0):done/Math.max(1,game.notes.length))*100+'%'}

function pause(){if(state==='count')$('count').hidden=true;else if(state==='loading')enter();else if(state==='on')tick(performance.now());if(!['on','count','loading'].includes(state))return;state='paused';$('skip').disabled=true;liftAll();BandAudio.hold();overlay(tr('Paused'),tr('Take your time. The band will wait.'),true)}
function resume(){if(state!=='paused')return;$('overlay').hidden=true;$('keyboard').inert=false;$('skip').disabled=false;$('pause').focus({preventScroll:true});if(mode==='learn'&&phase==='wait'){state='on';last=performance.now();if(set.sound)BandAudio.start();cue()}else{state='count';countEnd=performance.now()+1800;$('count').hidden=false}raf=requestAnimationFrame(frame)}
function overlay(title,text,canResume,rows=[],harder=false){$('overTitle').textContent=title;$('overText').textContent=text;$('overRows').replaceChildren(...rows.map(([icon,label,got])=>{const li=document.createElement('li');const i=document.createElement('span');i.textContent=icon;i.setAttribute('aria-hidden','true');li.append(i,label);li.classList.toggle('got',got);return li}));$('resume').hidden=!canResume;$('harder').hidden=!harder||set.level===3;$('slow').hidden=canResume||mode!=='learn';if(set.level<3)$('harder').textContent=tr('▲ Try {level}',{level:tr(LEVELS[set.level+1])});$('overlay').hidden=false;$('keyboard').inert=true;(canResume?$('resume'):$('again')).focus({preventScroll:true})}
function finish(){state='done';phase='';liftAll();hideSkip();$('pause').disabled=true;const r=E.result(game);
  if(mode==='listen'){overlay(tr('That was {title}',{title:X.title(song)}),tr('Ready to try it yourself?'),false);return}
  const rows=[[r.keyGoal?'⭐':'🎹',tr('Right key first try: {a} of {b}',{a:r.first,b:r.total}),r.keyGoal]];
  if(mode==='play'){rows.push([r.beatGoal?'⭐':'🥁',tr('On the beat: {a} of {b}',{a:r.onTime,b:r.total}),r.beatGoal]);if(r.extra)rows.push(['👆',tr('Extra key presses: {n}',{n:r.extra}),false]);
   if(r.hits){const now=stored();if(now)prefs.best=isObject(now.best)?now.best:{};const id=`band-${song.id}-${set.level}`,old=prefs.best[id],top=(a,b)=>Number.isFinite(b)?Math.max(a,b):a;prefs.best[id]={score:top(r.score,old?.score),accuracy:top(Math.round(r.first/r.total*100),old?.accuracy)};save(true)}}
  overlay(r.keyGoal?tr('Beautiful playing!'):r.hits?tr('The band loved that!'):tr('That was {title}',{title:X.title(song)}),mode==='learn'?tr('You played all of {title}. Next, try it slowly with the band.',{title:X.title(song)}):r.keyGoal?'':tr('Try Learn or a slower speed to find the keys in your own time.'),false,rows,mode==='play'&&r.keyGoal)}
function leave(){token++;state='menu';phase='';cancelAnimationFrame(raf);liftAll();BandAudio.silence();BandAudio.hold();document.body.classList.remove('playing');$('play').hidden=true;$('menu').hidden=false;const back=song&&document.querySelector(`[data-song="${song.id}"][data-mode="${mode}"]`);catalog();if(back)document.querySelector(`[data-song="${song.id}"][data-mode="${mode}"]`)?.focus()}

const canvas=$('roll'),pen=canvas.getContext('2d');let W=0,H=0;
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);W=r.width;H=r.height;canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);pen.setTransform(d,0,0,d,0,0)}
function draw(now=performance.now()){if(!W||!song)return;pen.clearRect(0,0,W,H);
  for(const k of keys.values())if(!k.black){pen.fillStyle=k.index%2?'#ffffff08':'#ffffff12';pen.fillRect(k.left*W,0,k.width*W,H)}
  /* Calm view moves one beat at a time instead of sliding. */
  const at=set.calm?Math.floor((t+1e-6)/song.pulse)*song.pulse:t,scale=H/(set.ahead/spu),target=mode==='learn'&&phase==='wait'?waiting():[];
  for(const n of game.notes){const k=keys.get(n.m),bottom=H-(n.t-at)*scale;if(bottom<-4)break;if(mode==='play'&&(n.hit||n.missed)||phase==='wait'&&n.hit)continue;const tall=Math.max(24,Math.min(n.d*scale-3,H*.6)),fits=Math.max(4,n.room*scale-3);if(bottom-Math.min(tall,fits)>H)continue;if((mode==='listen'||phase==='replay')&&t>=n.t+n.d)continue;
   const w=k.width*W-(k.black?2:6),x=k.left*W+(k.black?1:3),b=bottom,high=Math.min(tall,fits);pen.fillStyle=COLORS[n.m%12];pen.beginPath();pen.roundRect(x,b-high,w,high,Math.min(9,w/3,high/2));pen.fill();if(k.black){pen.strokeStyle='#fff';pen.lineWidth=2;pen.stroke()}
   if(set.names&&high>=14){pen.fillStyle='#1b2340';pen.font=`800 ${Math.max(12,Math.min(18,w/1.7))}px system-ui,sans-serif`;pen.textAlign='center';pen.fillText(X.note(n.m,E),x+w/2,b-7)}}
  const glow=new Set(),sound=new Set();for(const n of target)glow.add(n.m);for(const n of game.notes){const gap=(n.t-t)*spu;if(gap>E.HIT)break;if(mode==='play'&&!n.hit&&gap>=-E.LATE)glow.add(n.m);if((mode==='listen'||phase==='replay')&&gap<=0&&t<n.t+Math.max(n.d*.9,.05/spu))sound.add(n.m)}
  for(const [m,k] of keys){k.el.classList.toggle('target',glow.has(m));k.el.classList.toggle('demo',sound.has(m))}
  const beat=Math.floor(t/song.pulse),dots=$('beats').children;if(dots.length!==song.bar)$('beats').replaceChildren(...Array.from({length:song.bar},()=>document.createElement('i')));const on=phase==='wait'?-1:((beat%song.bar)+song.bar)%song.bar;for(let i=0;i<song.bar;i++)dots[i]?.classList.toggle('on',i===on);
  if(mode==='listen')stats();if(state==='on'&&now>flash&&mode!=='learn'){$('feedback').dataset.icon='';const text=t<0?tr('Get ready…'):mode==='listen'?tr('Listen and watch the keys'):'';if($('feedback').textContent!==text)$('feedback').textContent=text}
  if(state==='on'&&now>flash&&phase==='wait')cue()}

/* Holding Enter down presses a button once. */
document.addEventListener('keydown',e=>{if(e.repeat&&e.key==='Enter'&&e.target?.closest?.('button'))e.preventDefault()},true);
$('keyboard').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-m]');if(!b)return;e.preventDefault();b.releasePointerCapture?.(e.pointerId);press('p'+e.pointerId,+b.dataset.m,e.pointerType==='mouse')});
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,e=>lift('p'+e.pointerId));
$('keyboard').addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{if(!['loading','on','count','paused'].includes(state)||$('settings').open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='Escape'){e.preventDefault();pause();return}
  if(e.code==='Space'){if(e.target?.closest?.('button,a,summary'))return;e.preventDefault();if(!e.repeat)state==='paused'?resume():pause();return}
  if(e.repeat||!set.letters)return;for(const k of keys.values())if(k.code===e.code){e.preventDefault();document.body.classList.add('typing');press(e.code,k.m);return}});
document.addEventListener('keyup',e=>lift(e.code));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('blur',()=>pause());
window.addEventListener('resize',()=>{if(song&&state!=='menu'){resize();draw()}});
$('pause').onclick=pause;$('resume').onclick=resume;$('back').onclick=leave;$('songsButton').onclick=leave;$('again').onclick=()=>{BandAudio.silence();begin(song,mode)};
$('harder').onclick=()=>{set.level++;save();for(const r of document.querySelectorAll('[name=level]'))r.checked=+r.value===set.level;BandAudio.silence();begin(song,mode)};
$('slow').onclick=()=>{set.speed=Math.min(set.speed,70);$('speed').value=set.speed;save();BandAudio.silence();begin(song,'play')};
$('skip').onclick=()=>{if(phase==='replay'){t=groups[group].to;tick(performance.now());$('pause').focus({preventScroll:true})}};
for(const r of document.querySelectorAll('[name=level]')){r.checked=+r.value===set.level;r.onchange=()=>{set.level=+r.value;save();catalog()}}
$('speed').value=set.speed;$('speed').onchange=()=>{set.speed=+$('speed').value;save();catalog()};
const shows=[];
document.body.classList.toggle('noletters',!set.letters);
for(const id of ['names','letters','sound','guide','replay','calm','volume','ahead','delay']){const el=$(id),box=el.type==='checkbox';if(box)el.checked=!!set[id];else el.value=set[id];const show=()=>{const o=$(id+'Out');if(o)o.textContent=id==='volume'?set[id]+'%':id==='delay'?tr('{n} ms',{n:set[id]}):''};shows.push(show);show();
  el.oninput=()=>{set[id]=box?el.checked:+el.value;if(id==='calm')calmChosen=true;show();save();if(id==='volume')BandAudio.setVolume(set.volume/100);if(id==='letters')document.body.classList.toggle('noletters',!set.letters);if(id==='sound'){if(set.sound){BandAudio.setVolume(set.volume/100);BandAudio.load()}else BandAudio.silence()}if(id==='names')for(const [m,k] of keys)k.el.querySelector('.name').textContent=set.names?X.note(m,E):'';if((id==='sound'||id==='guide')&&state==='paused'){enter();while(next<list.length&&list[next].t<=sent)next++}draw()}}
$('genre').onchange=$('search').oninput=catalog;
/* Called by the teacher's language switch. A song in progress goes back to the list, so nothing is left half translated. */
function setLanguage(lang){set.lang=lang==='ko'?'ko':'en';save();X.use(set.lang);if(state!=='menu')leave();else catalog();$('keyboard').replaceChildren();for(const show of shows)show();$('feedback').textContent=''}
$('settingsButton').onclick=$('settings2').onclick=()=>{pause();$('settings').showModal()};
/* The level bar stays on screen, so leave room for it when the page scrolls to a focused button. With very large text it would cover too much, so it scrolls away. */
function fitBar(){const bar=document.querySelector('.levels'),big=bar.offsetHeight>innerHeight*.3;bar.classList.toggle('loose',big);document.documentElement.style.scrollPaddingTop=(big?20:bar.offsetHeight+14)+'px'}
fitBar();if(window.ResizeObserver)new ResizeObserver(fitBar).observe(document.querySelector('.levels'));window.addEventListener('resize',fitBar);
/* A device that starts asking for less motion turns calm view on, unless the player has chosen. */
window.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change',e=>{if(!calmChosen)$('calm').checked=set.calm=e.matches});
catalog();
