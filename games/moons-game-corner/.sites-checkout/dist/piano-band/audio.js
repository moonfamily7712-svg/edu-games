'use strict';
/* Plays the recorded instruments in samples/. The game works the same if sound is off or cannot start. */
const BandAudio=(()=>{
 const FILES={piano:[39,45,51,57,60,63,66,69,72,75,78,81,84,87],cello:[38,43,47,50],violin:[62,66,69,73,76],harp:[50,57,62,69]};
 const GAIN={piano:1,cello:1,violin:1,harp:1},ATTACK={piano:.002,cello:.03,violin:.09,harp:.002},RELEASE={piano:.12,cello:.1,violin:.14,harp:.2};
 let ctx=null,master=null,volume=.8;const buffers=new Map(),loading=new Map(),live=new Set();
 function open(){if(ctx)return ctx;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  ctx=new C({latencyHint:'interactive'});const squash=ctx.createDynamicsCompressor();squash.threshold.value=-14;squash.ratio.value=4;master=ctx.createGain();master.gain.value=volume;master.connect(squash);squash.connect(ctx.destination);return ctx}
 /* Skip the short silence that MP3 adds, so a key press sounds at once. */
 function onset(b){const d=b.getChannelData(0);let peak=0;for(let i=0;i<d.length;i+=4)peak=Math.max(peak,Math.abs(d[i]));for(let i=0;i<d.length;i++)if(Math.abs(d[i])>peak*.02)return Math.max(0,i/b.sampleRate-.002);return 0}
 /* The one-file preview carries its recordings inside the page (window.BAND_SAMPLES); the site loads them from samples/. */
 async function bytes(name){const text=window.BAND_SAMPLES?.[name];if(text)return Uint8Array.from(atob(text),c=>c.charCodeAt(0)).buffer;const r=await fetch('samples/'+name+'.mp3',{signal:AbortSignal.timeout?.(20000)});if(!r.ok)throw new Error('sample '+name);return r.arrayBuffer()}
 async function one(i,k){const data=await bytes(i+'-'+k);const b=await new Promise((ok,no)=>ctx.decodeAudioData(data,ok,no));buffers.set(i+k,{b,start:onset(b)})}
 /* Waits a short time for the recordings, then the song starts with whatever has arrived. Late ones join in, and failed ones are tried again for the next song. */
 function fetchOne(i,k){const id=i+k;if(buffers.has(id))return null;if(!loading.has(id))loading.set(id,one(i,k).catch(()=>{}).finally(()=>loading.delete(id)));return loading.get(id)}
 function load(){if(!open())return Promise.resolve(false);const all=Promise.all(Object.entries(FILES).flatMap(([i,ks])=>ks.map(k=>fetchOne(i,k))));return Promise.race([all,new Promise(ok=>setTimeout(ok,buffers.size?1500:5000))]).then(()=>FILES.piano.some(k=>buffers.has('piano'+k)))}
 function start(){if(open()&&ctx.state!=='running')return ctx.resume().catch(()=>{})}
 function hold(){if(ctx&&ctx.state==='running')return ctx.suspend().catch(()=>{})}
 const ready=()=>!!ctx&&ctx.state==='running'&&buffers.size>0;
 function play(i,m,{at=0,dur=null,gain=1}={}){if(!ready())return null;const have=FILES[i].filter(k=>buffers.has(i+k)&&Math.abs(k-m)<=12);if(!have.length)return null; // an octave is as far as a recording can be stretched and still sound right
  const k=have.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a),s=buffers.get(i+k);
  const src=ctx.createBufferSource(),g=ctx.createGain(),t=Math.max(at,ctx.currentTime);src.buffer=s.b;src.playbackRate.value=2**((m-k)/12);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain*GAIN[i],t+ATTACK[i]);src.connect(g);g.connect(master);src.start(t,s.start);
  const v={src,g,i};live.add(v);src.onended=()=>live.delete(v);if(dur!==null)stop(v,t+Math.max(dur,ATTACK[i]+.02));return v}
 function stop(v,at=0){if(!v||!ctx)return;const t=Math.max(at,ctx.currentTime);try{v.g.gain.setTargetAtTime(0,t,RELEASE[v.i]);v.src.stop(t+RELEASE[v.i]*6)}catch{}}
 function silence(){for(const v of live)try{v.g.gain.cancelScheduledValues(0);v.g.gain.value=0;v.src.stop()}catch{}live.clear()}
 function setVolume(v){volume=Math.max(0,Math.min(1,v));if(master)master.gain.value=volume}
 return {FILES,load,start,hold,ready,play,stop,silence,setVolume,now:()=>ctx?ctx.currentTime:0};
})();
