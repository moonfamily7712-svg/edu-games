'use strict';
/* Songs for the band version of Piano Parade. Public-domain tunes, our own arrangements.
   Time is counted in units; `sec` is the length of one unit at full speed and `pulse` is units per beat.
   melody: {t,d,m,lv}. m is a MIDI pitch (60 = middle C). lv is the first level that gives the note to the
   player: 1 Easy, 2 Intermediate, 3 Hard, 0 never. extra marks a harmony note added under the tune for Hard. band: {t,d,m,i,g} where i is the instrument and g the loudness.
   range: the keyboard shown at each level. A note outside the range is always played by the game, never
   moved to another octave, so every tune keeps its real shape. */
const BAND_SONGS=((TUNES)=>{
 const S={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
 const midi=n=>(Number(n.at(-1))+1)*12+S[n[0]]+(n.includes('#')?1:0);
 /* "E5:2" is E5 for two steps, "-" is a rest. Returns notes and the time after the last one. */
 function line(text,step,from=0,shift=0){let t=from;const out=[];for(const token of text.trim().split(/\s+/)){const [n,len]=token.split(':'),d=Number(len||1)*step;if(n!=='-')out.push({t,d,m:midi(n)+shift});t+=d}return {notes:out,end:t}}

 function canon(){
  const a=line('F#5 E5 D5 C#5 B4 A4 B4 C#5',2),b=line('D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A5 G5 B5 A5 G5',1,a.end);
  const c=line('A5:2 F#5 G5 A5:2 F#5 G5 A5 A4 B4 C#5 D5 E5 F#5 G5 F#5:2 D5 E5 F#5:2 F#4 G4 A4 B4 A4 G4 A4 F#4 G4 A4 G4:2 B4 A4 G4:2 F#4 E4 F#4 E4 D4 E4 F#4 G4 A4 B4 G4:2 B4 A4 B4:2 C#5 D5 A4 B4 C#5 D5 E5 F#5 G5 A5',.25,b.end);
  const melody=[...a.notes,...b.notes,...c.notes,{t:c.end,d:4,m:78}];
  for(const n of melody)n.lv=n.t%2===0?1:n.t%1===0?2:3;
  const chords={D:[50,62,66,69],A:[45,61,64,69],Bm:[47,62,66,71],Fm:[42,61,66,69],G:[43,62,67,71],Dl:[38,62,66,69]},order=['D','A','Bm','Fm','G','Dl','G','A'],band=[],bars=c.end/2;
  for(let i=0;i<=bars;i++){const last=i===bars,[root,...top]=chords[last?'D':order[i%8]],t=i*2,d=last?4:2;
   band.push({t,d,m:root,i:'cello',g:.5});
   if(i>=4)for(const m of top.slice(0,2))band.push({t,d,m,i:'violin',g:.12});
   [root+12,...top].forEach((m,j)=>{if(!last||!j)band.push({t:t+j*.5,d:1.5,m,i:'harp',g:.3})})}
  return {id:'canon',title:'Canon',by:'Pachelbel',icon:'🎻',sec:60/66,pulse:1,bar:4,phrase:8,lead:0,melody,band,end:c.end+4,range:{1:[69,81],2:[69,83],3:[65,83]}};
 }

 function elise(){
  const A1='E5 D#5 E5 B4 D5 C5 A4:2 - C4 E4 A4 B4:2 - E4 G#4 B4 C5:2 - E4 ',A2='E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 - C4 E4 A4 B4:2 - E4 C5 B4 ';
  const B='- B4 C5 D5 E5:3 G4 F5 E5 D5:3 F4 E5 D5 C5:3 E4 D5 C5 B4:2 - E4 E5 - - E5 E6 - - D#5 E5 - - D#5 ';
  const l=line('E5 D#5 '+A1+A2+'A4:2 - E4 E5 D#5 '+A1+A2+'A4:2 '+B+'E5 D#5 '+A1+A2+'A4:6',1);
  const melody=l.notes;for(const n of melody)n.lv=(n.t-2)%6===0?1:n.t%2===0?2:3;
  melody[0].lv=1;
  const R={Am:[45,57,60,64],E:[40,56,59,64],C:[48,55,60,64],G:[43,55,59,62]},half=['','Am','E','Am','','Am','E','Am'],bars=[...half,...half,'C','G','Am','E','','',...half],band=[];
  bars.forEach((c,i)=>{if(!c)return;const [r,...top]=R[c],t=2+i*6;
   [r,c==='E'?r+12:r+7,c==='E'?56:r+12].forEach((m,j)=>band.push({t:t+j,d:6-j,m,i:'piano',g:.42}));
   if(i>=8)band.push({t,d:6,m:r,i:'cello',g:.28});
   if(i>=16)for(const m of top.slice(1))if(m>=59)band.push({t,d:6,m,i:'violin',g:.07})});
  return {id:'elise',title:'Für Elise',by:'Beethoven',icon:'🌹',sec:.2464,pulse:2,bar:3,phrase:24,lead:2,melody,band,end:l.end,range:{1:[69,81],2:[64,77],3:[60,77]}};
 }

 function bumblebee(){
  const intro=line('E6 D#6 D6 C#6 D6 C#6 C6 B5 C6 B5 A#5 A5 G#5 G5 F#5 F5 E5 D#5 D5 C#5 D5 C#5 C5 B4 C5 B4 A#4 A4 G#4 G4 F#4 F4',1);
  const a='E4 D#4 D4 C#4 D4 C#4 C4 B3 ',b='E4 D#4 D4 C#4 C4 F4 E4 D#4 ',c='E4 D#4 D4 C#4 C4 C#4 D4 D#4 ',tune=a+b+c+b+c+a+b+c;
  const one=line(tune,1,intro.end,12),two=line(tune,1,one.end,17),three=line(tune,1,two.end,12);
  const run=[...intro.notes,...one.notes,...two.notes,...three.notes],T=three.end;
  /* The game plays the fast run. Easy: one key in each group of eight. Intermediate: one on every beat.
     Hard: two on every beat, and a burst of four fast notes at the start of every other group. */
  for(const n of run){const group=Math.floor(n.t/8),k=n.t%8;n.lv=k===(group%2?4:0)?1:k%4===0?2:k%2===0||(group%2&&k<4)?3:0}
  const melody=[...run,{t:T,d:4,m:81,lv:1},{t:T+4,d:4,m:69,lv:2},{t:T+8,d:8,m:57,lv:0}];
  const R={Am:[45,57,60,64],Dm:[38,57,62,65],E:[40,56,59,64]},part=['Am','Am','Am','Am','Am','E','Am','E'],bars=[...part,...Array(8).fill('Dm'),...part],band=[];
  for(let i=0;i<4;i++)band.push({t:i*8,d:2,m:40,i:'piano',g:.4});
  bars.forEach((ch,i)=>{const [r,...top]=R[ch],t=intro.end+i*8;
   for(const q of [0,4]){const m0=!q?r:r<43?r+7:r-5;band.push({t:t+q,d:1.5,m:m0,i:'piano',g:.5},{t:t+q,d:1.6,m:m0,i:'cello',g:.28});for(const m of top)band.push({t:t+q+2,d:1.2,m,i:'piano',g:.26})}
   if(i%8>=4)for(const m of top.slice(1))band.push({t,d:8,m:m+12,i:'violin',g:.06})});
  for(const k of [0,4,8])for(const m of R.Am)band.push({t:T+k,d:k<8?2:8,m,i:'piano',g:.4});
  return {id:'bumblebee',title:'Flight of the Bumblebee',by:'Rimsky-Korsakov',icon:'🐝',sec:60/138/4,pulse:4,bar:2,phrase:32,lead:0,melody,band,end:T+16,range:{1:[69,81],2:[69,81],3:[71,83]}};
 }

  /* ---- Songs from tunes.js: read the notes, add a band, and choose the notes for each level. ---- */
 const ROOT={C:0,D:2,E:4,F:5,G:7,A:9,B:11},isBlack=m=>[1,3,6,8,10].includes(m%12);
 const root=c=>ROOT[c[0]]+(c[1]==='#'?1:c[1]==='b'?-1:0),tones=c=>{const r=root(c);return [r,r+(c.endsWith('m')?3:4),r+7].map(x=>(x+12)%12)};
 const near=(pc,low)=>low+(((pc-low)%12)+12)%12;
 function read(tune,bar,id){let t=0,lead=null;const notes=[],bars=tune.split('|');bars.forEach((text,i)=>{for(const token of text.trim().split(/\s+/)){const m=/^(?:-|([A-G])([#b]?)('*|,*))(?::([\d.]+))?$/.exec(token);if(!m)throw new Error(id+': cannot read '+token);const d=Number(m[4]||1);if(m[1])notes.push({t,d,m:60+S[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(m[3][0]===','?-m[3].length:m[3].length)});t+=d}
   if(lead===null){lead=t<bar-1e-6&&bars.length>1?t:0}if(i<bars.length-1&&Math.abs((t-lead)/bar-Math.round((t-lead)/bar))>1e-6)throw new Error(id+': bar '+i+' does not add up')});
  return {notes,lead,bars:Math.ceil((t-lead)/bar-1e-6)}}
 function readOld(tune,bar){let t=0;const notes=[];for(const token of tune.trim().split(/\s+/)){const [names,len]=token.split(':'),d=Number(len||1);if(names!=='-')names.split('+').forEach((n,i,all)=>notes.push({t,d,m:n==='C5'?72:60+S[n[0]]+(n.includes('#')?1:0),chord:all.length>1}));t+=d}return {notes,lead:0,bars:Math.ceil(t/bar-1e-6)}}
 /* Practice tunes have no written chords: use the chord that shares the most sound with each bar. */
 function harmonise(notes,bar,bars){const sharp=notes.some(n=>isBlack(n.m)),set=sharp?['F#','D#m','B','C#']:['C','G','F','Am','Dm','Em'],out=[];for(let i=0;i<bars;i++){let best=set[0],top=-1;for(const c of set){const pcs=tones(c);let score=0;for(const n of notes){const share=Math.min(n.t+n.d,(i+1)*bar)-Math.max(n.t,i*bar);if(share>0&&pcs.includes(n.m%12))score+=share*(n.m%12===pcs[0]?1.2:1)}if(c===set[0])score+=.3;if(score>top+1e-9){top=score;best=c}}out.push(best)}out[bars-1]=set[0];return out}
 /* The keyboard for a level: the stretch of keys, that holds the most of its notes, and no wider than it needs to be. */
 function fit(notes,most){let best=null;for(let limit=8;limit<=most;limit++)for(let lo=48;lo<=84;lo++){if(isBlack(lo))continue;let hi=lo,w=1;while(w<limit){hi++;if(!isBlack(hi))w++}const inside=notes.filter(n=>n.m>=lo&&n.m<=hi).length,mid=notes.reduce((a,n)=>a+n.m,0)/notes.length,off=Math.abs((lo+hi)/2-mid);if(!best||inside>best.inside||inside===best.inside&&limit===best.limit&&off<best.off)best={inside,off,limit,range:[lo,hi]}}return best.range}
 function fromTune(x){const compound=x.bar===6||x.bar===9,{notes:base,lead,bars}=x.old?readOld(x.old,x.bar):read(x.tune,x.bar,x.id),bar=x.bar,chords=x.chords?x.chords.split(/\s+/):harmonise(base,bar,bars);if(chords.length!==bars)throw new Error(`${x.id}: ${bars} bars but ${chords.length} chords`);
  const sec=60/x.bpm,length=bars*bar,times=x.times||(length*sec<24?2:1),move=x.move||0,melody=[],band=[];
  for(let r=0;r<times;r++)for(const n of base){const t=n.t+r*length;if(r)for(const o of melody)if(o.t<t&&o.t+o.d>t&&n===base[0])o.d=t-o.t;melody.push({...n,t,m:n.m+move})}
  const easy=bar===4?2:bar===2?1:3;
  for(const n of melody){const at=n.t-lead,on=k=>Math.abs(at/k-Math.round(at/k))<1e-6;n.lv=on(easy)?1:compound?(n.d>=2?2:3):on(1)?2:3}
  if(!melody.some(n=>n.lv===1))melody[0].lv=1;
  /* In a chord, easier levels get the top note only. */
  for(const n of melody)if(n.chord&&melody.some(o=>o.t===n.t&&o.m>n.m))n.lv=3;
  /* Every song needs three levels that really differ. Too close to Easy: Intermediate gets every other Hard note.
     Too close to Intermediate: Hard adds a second note, from the song's own chord, under the strongest beats. */
  const count=l=>melody.filter(n=>n.lv<=l).length;
  if(count(2)<count(1)*1.25)melody.filter(n=>n.lv===3&&!n.chord).forEach((n,i)=>{if(i%2===0)n.lv=2});
  /* Chord pieces that move slowly: Intermediate gets two notes of every other chord. */
  if(count(2)<count(1)*1.25){const second=melody.filter(n=>n.lv===3&&melody.filter(o=>o.t===n.t&&o.m>n.m).length===1);second.forEach((n,i)=>{if(i%2===0)n.lv=2})}
  const chordAt=at=>{const i=Math.floor(at/bar+1e-6)%bars,parts=chords[i].split('/'),into=at-Math.floor(at/bar+1e-6)*bar;return parts[parts.length>1&&into>=(bar===3?2:bar/2)-1e-6?1:0]};
  for(const step of [bar,easy,1]){for(const n of [...melody]){const at=n.t-lead;if(melody.length>=count(2)*1.3)break;if(at<0||n.extra||n.d*sec<.3||Math.abs(at/step-Math.round(at/step))>1e-6||melody.some(o=>o!==n&&o.t===n.t))continue;
    const under=tones(chordAt(at)).map(q=>near((q+move+120)%12,n.m-9)).filter(m=>m<=n.m-3).sort((a,b)=>b-a)[0];if(under)melody.push({t:n.t,d:n.d,m:under,lv:3,extra:true})}}
  /* Intermediate leaves a fifth of a second between any two notes, and Hard between two on the same key. The game plays the rest. */
  for(const level of [2,3]){const last={},drop=n=>n.lv=level===2?3:0;for(const n of melody.filter(n=>n.lv&&n.lv<=level).sort((a,b)=>a.t-b.t)){const o=level===2?Object.values(last).sort((a,b)=>b.t-a.t).find(x=>x.t<n.t):last[n.m];if(o&&(n.t-o.t)*sec<.2){if(o.lv<=n.lv){drop(n);continue}drop(o)}last[n.m]=n}}
  if(count(3)<count(2)*1.25)for(const n of melody.filter(n=>n.lv===2).filter((n,i)=>i%2)){if(count(3)>=count(2)*1.25)break;n.lv=3}
  for(let r=0;r<times;r++)chords.forEach((c,i)=>{const t=lead+(r*bars+i)*bar,last=r===times-1&&i===bars-1,halves=c.split('/'),size=bar===3?[2,1]:[bar/2,bar/2];
   let at=t;halves.forEach((name,h)=>{const d=halves.length>1?size[h]:bar,pcs=tones(name).map(q=>(q+move+120)%12),low=near(pcs[0],40),top=pcs.map(q=>near(q,57)).sort((a,b)=>a-b);
    band.push({t:at,d,m:low,i:'cello',g:.34},{t:at,d:Math.min(d,2),m:low,i:'piano',g:.34});
    if(r*bars+i>=4)for(const m of top.slice(1))band.push({t:at,d,m:m<62?m+12:m,i:'violin',g:.075});
    if(last)for(const m of top)band.push({t:at,d,m,i:'harp',g:.25});
    else for(let q=1;q<d;q++){const pos=at-t+q;if(compound?pos%3!==2:bar===4&&pos%2===0&&d===4){if(bar===4)band.push({t:at+q,d:1.5,m:near(pcs[2],40),i:'piano',g:.26});continue}for(const m of top)band.push({t:at+q,d:compound?1:.9,m,i:'harp',g:.24})}
    at+=d})});
  const end=lead+times*length,part=l=>melody.filter(n=>n.lv<=l),pulse=compound?3:1;
  return {id:x.id,title:x.title,by:x.by,icon:x.icon,genre:x.genre,unsure:!!x.unsure,sec,pulse,bar:bar/pulse,phrase:bar*(bars>=8||bar===2?4:2),lead,melody,band,end,range:{1:fit(part(1),8),2:fit(part(2),9),3:fit(part(3),11)}}}

 const own=[canon(),elise(),bumblebee()];for(const x of own)x.genre='Classical';
 const songs=[...own,...TUNES.map(fromTune)];
 for(const s of songs){s.melody.sort((x,y)=>x.t-y.t);s.band.sort((x,y)=>x.t-y.t)}
 return songs;
})(typeof BAND_TUNES!=='undefined'?BAND_TUNES:require('./tunes.js'));
if(typeof module!=='undefined')module.exports=BAND_SONGS;
