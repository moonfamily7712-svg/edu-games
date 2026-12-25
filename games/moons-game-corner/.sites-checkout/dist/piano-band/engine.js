'use strict';
/* Pure rules: no page, sound or clock. t is song time in units; spu is real seconds per unit at the chosen speed. */
const BandEngine=(()=>{
 const HIT=.22,ONTIME=.12; // seconds either side of the note
 const LATE=.45,BOUNCE=.12,REPEAT=.4; // a right key this late still finds its note; a second touch of the same key this soon is a bounce
 const isBlack=m=>[1,3,6,8,10].includes(((m%12)+12)%12);
 const NAMES=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
 const name=m=>NAMES[m%12];
 const spoken=m=>name(m).replace('♯',' sharp')+(m<60?' very low':m<72?' low':m<84?' high':m<96?' very high':' highest');
 const mine=(song,n,level)=>n.lv>0&&n.lv<=level&&n.m>=song.range[level][0]&&n.m<=song.range[level][1];
 function split(song,level){const player=[],auto=[];for(const n of song.melody)(mine(song,n,level)?player:auto).push(n);return {player,auto}}
 function create(song,level){return {level,notes:split(song,level).player.map(n=>({t:n.t,d:n.d,m:n.m,hit:false,missed:false,spoiled:false,err:null})),tapped:new Map(),lag:0,extra:0,streak:0,best:0}}
 const pending=g=>g.notes.find(n=>!n.hit&&!n.missed)||null;
 function record(g,n,err){n.hit=true;n.err=err;g.streak=n.spoiled?0:g.streak+1;g.best=Math.max(g.best,g.streak);return n}
 /* A second touch of the key just played is a shaky finger, not a new answer. It returns undefined and changes nothing. */
 const since=(g,m,sec)=>sec-(g.tapped.get(m)??-Infinity),bounced=(g,m,sec)=>since(g,m,sec)<BOUNCE;
 function wrong(g,n){g.extra++;g.streak=0;if(n)n.spoiled=true;return null}
 /* With the band: the open note on this key that best fits how late the player has been pressing, so a child who is
    always a little late is matched to the right one of several repeats. A note that has just gone by still counts, so finding the right key and being on the beat are judged separately. Any other press counts as an extra
    and marks the notes still open, so pressing every key cannot look like finding the right one. */
 function press(g,m,t,spu){const sec=t*spu,late=n=>(t-n.t)*spu,off=n=>Math.abs(late(n)-g.lag);
  if(bounced(g,m,sec))return undefined;
  let n=null;for(const x of g.notes)if(!x.hit&&x.m===m&&late(x)>=-HIT&&late(x)<=LATE&&(!n||off(x)<off(n)-1e-6))n=x;
  /* Touching the key just played again soon after is an extra press, but it does not spoil the search for the next note. */
  if(!n&&since(g,m,sec)<REPEAT){g.extra++;g.streak=0;return null}
  if(!n){for(const x of g.notes)if(x.missed&&!x.hit&&late(x)<=LATE)x.spoiled=true;return wrong(g,pending(g))}
  g.tapped.set(m,sec);g.lag=Math.max(0,late(n));n.missed=false;return record(g,n,late(n))}
 /* Learn: only the next note (or any note of the next chord) counts, however long it takes. */
 function pressLearn(g,m,sec=NaN){const n=pending(g);if(!n)return null;if(bounced(g,m,sec))return undefined;const same=g.notes.find(x=>!x.hit&&x.t===n.t&&x.m===m);if(!same)return wrong(g,n);g.tapped.set(m,sec);return record(g,same,null)}
 function advance(g,t,spu){let missed=0;for(const n of g.notes)if(!n.hit&&!n.missed&&(t-n.t)*spu>HIT){n.missed=true;g.streak=0;missed++}return missed}
 function result(g){const total=g.notes.length,hits=g.notes.filter(n=>n.hit).length,first=g.notes.filter(n=>n.hit&&!n.spoiled).length,onTime=g.notes.filter(n=>n.hit&&n.err!==null&&Math.abs(n.err)<=ONTIME).length;
  return {total,hits,first,onTime,extra:g.extra,best:g.best,keyGoal:first>=total*.8,/* Far more presses than notes is not keeping the beat. */
   beatGoal:onTime>=total*.7&&g.extra<=total,score:Math.max(0,first*100+onTime*50-g.extra*10)}}
 /* Learn mode plays each phrase back; a phrase lasts until the next one that has a player note. */
 function phrases(song,notes){const groups=[];for(const n of notes){const k=Math.max(0,Math.floor((n.t-song.lead)/song.phrase));let p=groups.at(-1);if(!p||p.k!==k)groups.push(p={k,from:groups.length?song.lead+k*song.phrase:0,notes:[]});p.notes.push(n)}
  groups.forEach((p,i)=>p.to=groups[i+1]?.from??song.end);return groups}
 /* Real piano layout for a pitch range, as fractions of the width. */
 function layout([lo,hi]){if(isBlack(lo))lo--;if(isBlack(hi))hi++;const whites=[],keys=[];for(let m=lo;m<=hi;m++)if(!isBlack(m))whites.push(m);const w=1/whites.length;
  whites.forEach((m,i)=>keys.push({m,black:false,left:i*w,width:w,index:i}));
  whites.forEach((m,i)=>{if(whites[i+1]-m===2)keys.push({m:m+1,black:true,left:(i+1)*w-w*.31,width:w*.62,index:i})});return keys}
 return {HIT,ONTIME,LATE,isBlack,name,spoken,split,create,pending,press,pressLearn,advance,result,phrases,layout};
})();
if(typeof module!=='undefined')module.exports=BandEngine;
