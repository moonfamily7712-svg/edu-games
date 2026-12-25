// Independent static checks of every song, level and speed. Usage: node data.cjs
const path=require('path'),root=path.resolve(__dirname,'../../../moons-game-corner/.sites-checkout/dist/piano-band');
const S=require(root+'/songs.js'),E=require(root+'/engine.js'),K=require(root+'/keys.js'),T=require(root+'/tunes.js');
let bad=0;const out=(n,rows,info)=>{if(rows.length&&!info)bad++;console.log(rows.length?(info?'INFO':'FAIL'):'PASS',n,rows.length?`(${rows.length})\n   `+rows.slice(0,25).join('\n   '):'')};
const PC=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const unreachable=[],pastEnd=[],hardSame=[],fast={1:[],2:[],3:[]},perfect=[],zero=[],chordy=[],dur=[],latency=[],sameKey=[];
for(const s of S){const secs=s.end*s.sec;dur.push([s.id,secs]);
 for(const l of [1,2,3]){const g=E.create(s,l),ks=E.layout(s.range[l]),code=new Map(ks.map(k=>[k.m,(k.black?K.black:K.white)[k.index]]));
  for(const n of g.notes){if(!code.get(n.m))unreachable.push(`${s.id} L${l} ${n.m}`);if(n.t>=s.end||n.t<0)pastEnd.push(`${s.id} L${l} ${n.t}`)}
  const ts=[...new Set(g.notes.map(n=>n.t))];let min=9;for(let i=1;i<ts.length;i++)min=Math.min(min,(ts[i]-ts[i-1])*s.sec);
  let same=9;const lastOn={};for(const n of g.notes){if(lastOn[n.m]!==undefined)same=Math.min(same,(n.t-lastOn[n.m])*s.sec);lastOn[n.m]=n.t}
  if(min<.25)fast[l].push(`${s.id} ${Math.round(min*1000)}ms`);if(same<.2)sameKey.push(`${s.id} L${l} ${Math.round(same*1000)}ms`);
  const big=Math.max(...ts.map(t=>g.notes.filter(n=>n.t===t).length));if(big>2)chordy.push(`${s.id} L${l} ${big} keys`);
  for(const pct of [50,70,85,100]){const spu=s.sec*100/pct,p=E.create(s,l);for(const n of p.notes){E.advance(p,n.t,spu);E.press(p,n.m,n.t,spu)}const r=E.result(p);if(r.first!==r.total||r.onTime!==r.total||r.extra)perfect.push(`${s.id} L${l} ${pct}% ${JSON.stringify(r)}`);
   const z=E.create(s,l);E.advance(z,s.end+9,spu);const q=E.result(z);if(q.score||q.keyGoal||q.beatGoal)zero.push(s.id+l)}
  // A player who is always 0.18 s late (inside the 0.22 s window) must not be charged extras.
  const spu=s.sec,p=E.create(s,l);for(const n of p.notes){const at=n.t+.18/spu;E.advance(p,at,spu);E.press(p,n.m,at,spu)}const r=E.result(p);if(r.first<r.total*.8)latency.push(`${s.id} L${l} ${r.first}/${r.total}`)}}
out('every player note has a computer key',unreachable);out('no player note outside the song',pastEnd);out('perfect play scores 100% at every speed',perfect);out('no play scores zero and no goals',zero);
out('PB-QA-04 steady 0.18 s late still finds keys',latency);
for(const l of [1,2,3])out(`level ${l}: notes closer than 250 ms at full speed`,fast[l],true);
out('same key repeated in under 200 ms',sameKey,true);out('more than two keys at once',chordy,true);
dur.sort((a,b)=>a[1]-b[1]);console.log('INFO seconds: shortest',dur.slice(0,4).map(x=>x[0]+' '+x[1].toFixed(0)).join(', '),'longest',dur.slice(-4).map(x=>x[0]+' '+x[1].toFixed(0)).join(', '),'under 45s:',dur.filter(x=>x[1]<45).length,'of',dur.length);
// Out-of-chord melody share per bar; long clashing notes on strong beats.
const tones=c=>{const r=PC.indexOf({'Bb':'A#','Eb':'D#','Ab':'G#','Db':'C#','Gb':'F#'}[c.slice(0,2)]||(c[1]==='#'?c.slice(0,2):c[0]));return [r,(r+(c.endsWith('m')?3:4))%12,(r+7)%12]};
const clash=[];for(const x of T){if(!x.chords)continue;const s=S.find(q=>q.id===x.id),mv=x.move||0;x.chords.split(' ').forEach((c,i)=>{const ps=c.split('/'),from=s.lead+i*x.bar,half=ps.length>1?(x.bar===3?2:x.bar/2):x.bar;let tot=0,off=0;for(const n of s.melody){if(n.extra||n.t<from-1e-6||n.t>=from+x.bar-1e-6)continue;const p=ps[n.t-from>=half-1e-6?1:0]||ps[0];tot+=n.d;if(!tones(p).includes((n.m-mv+120)%12))off+=n.d}if(tot&&off/tot>.7)clash.push(`${x.id} bar ${i+1} chord ${c}: ${Math.round(off/tot*100)}% of tune outside the chord`)})}
out('bars where over 70% of the tune is outside its chord (ear check)',clash,true);
// Fairness probes. "Right key first try" should measure the key, not the clock.
for(const late of [.1,.15,.18,.25,.3,.4]){let none=0,part=0,n=0;for(const s of S)for(const l of [1,2,3]){n++;const g=E.create(s,l);for(const x of g.notes.map(x=>x)){const at=x.t+late/s.sec;E.advance(g,at,s.sec);E.press(g,x.m,at,s.sec)}const r=E.result(g);if(!r.keyGoal)none++}console.log(`INFO every right key, once, in order, always ${late} s late: key star lost on ${none} of ${n} song levels`)}
{const s=S.find(s=>s.id==='mary'),g=E.create(s,1);for(const x of g.notes){const at=x.t+.3/s.sec;E.advance(g,at,s.sec);E.press(g,x.m,at,s.sec)}const r=E.result(g);if(!r.keyGoal){bad++;console.log('FAIL PB-QA-04 mary Easy, right keys 0.3 s late, right-key score',r.first+'/'+r.total,'extras',r.extra)}}
// The learning spec promises: a right key up to 0.45 s late counts for the key goal, and a second touch within 0.12 s is ignored.
const starLost=(late,bounce,learn)=>{const lost=[];for(const s of S)for(const l of [1,2,3]){const g=E.create(s,l),u=s.sec;if(learn){let sec=0;for(const x of [...g.notes]){sec+=.4;E.pressLearn(g,x.m,sec);E.pressLearn(g,x.m,sec+bounce)}}
 else{const ev=[];for(const x of g.notes){ev.push([x.t*u+late,x.m]);if(bounce)ev.push([x.t*u+late+bounce,x.m])}ev.sort((a,b)=>a[0]-b[0]);for(const [sec,m] of ev){E.advance(g,sec/u,u);E.press(g,m,sec/u,u)}}const r=E.result(g);if(!r.keyGoal)lost.push(`${s.id} L${l} ${r.first}/${r.total}`)}return lost};
for(const late of [.25,.3,.4])out(`PB-QA-04 every right key ${late} s late still earns the key star`,starLost(late,0));
out('PB-QA-04 on-beat play with a 70 ms double tap on every note still earns the key star',starLost(0,.07));out('PB-QA-04 the same in Learn',starLost(0,.07,true));
const twinkle=S.find(s=>s.id==='twinkle');
{const g=E.create(twinkle,2),spu=twinkle.sec;for(const n of g.notes){E.advance(g,n.t,spu);for(let m=60;m<=81;m++)if(m===n.m)E.press(g,m,n.t,spu);E.press(g,n.m,n.t+.1/spu,spu)}console.log('INFO double tap on every note (twinkle L2):',JSON.stringify(E.result(g)))}
let starN=0,cells=0;for(const s of S)for(const l of [1,2,3]){cells++;const g=E.create(s,l),ks=E.layout(s.range[l]);for(const n of g.notes){E.advance(g,n.t,s.sec);for(const k of ks)E.press(g,k.m,n.t,s.sec)}if(E.result(g).beatGoal)starN++;}
console.log(`INFO pressing the whole keyboard on each note earns the beat star on ${starN} of ${cells} song levels`);
console.log(bad?`TOTAL FAIL ${bad}`:'TOTAL PASS');process.exit(bad?1:0);
