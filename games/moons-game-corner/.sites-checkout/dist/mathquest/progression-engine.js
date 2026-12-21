/* Small, overlapping practice steps inside the selected Beginner/Intermediate/Advanced level. */
(function(root){
const templateSteps={
'digit-maximum':0,'digit-minimum':0,'missing-place':0,'number-line':1,'conditional-digits':2,'closest-target':3,'digit-cards':1,'place-value':0,'regrouping':2,'error-analysis':3,'optimization':3,
'clock-angle':0,'paper-fold':1,'composite-angle':2,'triangle-unknown':2,'quadrilateral-unknown':3,'angle-error':3,
'equal-packing':0,'transport-ceiling':1,'money-change':1,'production-stages':2,'reverse-division':2,'remainder-error':3,
 'translate-point':0,'reflect-point':1,'rotate-point':1,'transform-chain':2,'inverse-transform':3,'orientation-pattern':2,
 'read-horizontal':0,'reconstruct-total':1,'compare-multiples':1,'compare-two-graphs':2,'supported-evidence':2,'bounded-prediction':3,
 'balance-addition':0,'equivalent-products':2,'number-grid':2,'growing-tiles':1,'missing-expression':2,'equality-error':3};
function numbers(q){return (String(q.q||'').match(/\d[\d,]*(?:\.\d+)?/g)||[]).map(x=>Number(x.replace(/,/g,''))).filter(Number.isFinite)}
function concept(q){if(q.template)return templateSteps[q.template]??(q.source==='authored'?2:1);const k=q.kind||'',w=q.w,l=q.l;
 if(w===0){if(l<3)return {digit:0,'place-value':1,compare:1,'expanded-form':1,compose:2,successor:2,predecessor:2,difference:2,context:2,'missing-addend':3}[k]??1;if(l===3)return k==='step-size'?0:k==='reverse-step'?1:k==='missing-start'?3:q.data?.step<0?2:1;return ['difference','gap'].includes(k)?2:['order-middle','between'].includes(k)?1:0;}
 if(w===1){if(l<3)return 0;if(l===3)return /^\?/.test(q.q)?2:1;return l===4?1:2;}
 if(w===2){if(l<2)return ['missing-factor','missing-value','inverse-check'].includes(k)?3:k==='decompose'?2:['context','groups'].includes(k)?1:0;if(l<4)return /^\?/.test(q.q)||/÷\s*\?/.test(q.q)?2:['context','groups'].includes(k)?1:0;return q.format==='pair'?2:1;}
 if(w===3){if(l===0)return q.data?.dy?1:0;if(l===1)return 0;return (q.data?.flip?1:0)+(q.data?.rot===270?2:q.data?.rot===180?1:0);}
 if(w===4){if(l<2)return /greatest|interval/.test(q.q)?1:0;return /all four|greatest and smallest/.test(q.q)?2:1;}
 if(w===5){if(l===0)return 0;if(l===1)return q.visual==='growing'?1:0;if(l===2)return q.q.includes('÷')?2:1;return 2;}return 1;
}
function score(q){const ns=numbers(q),magnitude=Math.log10(Math.max(1,...ns.map(Math.abs))),ops=(String(q.q).match(/[+×÷−]/g)||[]).length;let precision=0;
 if(q.w===1){const angles=q.data?.angles||[q.data?.angle];precision=angles.filter(Number.isFinite).reduce((n,a)=>n+(a%10===0?0:a%5===0?1:2),0)}
 return concept(q)*40+magnitude*3+Math.min(ops,4)+precision;
}
function state(value){return {band:Math.max(0,Math.min(32,Number.isInteger(value?.band)?value.band:0)),streak:Math.max(0,Math.min(4,Number.isInteger(value?.streak)?value.streak:0)),misses:Math.max(0,Math.min(1,Number.isInteger(value?.misses)?value.misses:0)),answered:Math.max(0,Number(value?.answered)||0)}}
function plan(pool,value){const ordered=pool.slice().sort((a,b)=>score(a)-score(b)||String(a.uid).localeCompare(String(b.uid))),size=Math.min(ordered.length,Math.max(5,Math.ceil(ordered.length/10))),stride=Math.max(1,Math.floor(size/2)),maxBand=Math.max(0,Math.ceil((ordered.length-size)/stride)),s=state(value),band=Math.min(s.band,maxBand),start=Math.min(band*stride,Math.max(0,ordered.length-size));return {band,maxBand,start,size,ordered,questions:ordered.slice(start,start+size)};}
function record(value,correct,adaptive=false,maxBand=32){const s=state(value);s.answered++;if(correct){s.misses=0;s.streak++;if(s.streak>=5){s.band=Math.min(maxBand,s.band+1);s.streak=0}}else{s.streak=0;s.misses++;if(adaptive&&s.misses>=2){s.band=Math.max(0,s.band-1);s.misses=0}else s.misses=Math.min(1,s.misses)}return s;}
const api={concept,score,state,plan,record};root.MQProgression=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
