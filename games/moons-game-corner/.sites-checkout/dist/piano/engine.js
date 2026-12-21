/* Pure score/timing model: seconds use the song clock, independent of rendering. */
const PianoEngine=(()=>{
 const windowFor=speed=>.19*speed;
 function create(song,speed=1){const sec=60/song.bpm;return {notes:song.events.flatMap(([beat,keys,dur])=>keys.map(key=>({key,time:beat*sec,duration:dur*sec,hold:dur>=1.5,hit:false,done:false,miss:false}))),score:0,streak:0,best:0,hits:0,timingPerfect:0,holdsCompleted:0,total:song.events.reduce((a,e)=>a+e[1].length,0),speed};}
 function press(g,key,t,practice){const n=g.notes.find(n=>n.key===key&&!n.hit&&!n.done&&Math.abs(n.time-t)<=windowFor(g.speed));if(!n)return null;n.hit=true;g.hits++;g.streak++;g.best=Math.max(g.best,g.streak);const perfect=practice||Math.abs(n.time-t)<=.085*g.speed;g.score+=perfect?100:70;if(!n.hold)n.done=true;if(!practice&&perfect)g.timingPerfect++;return {note:n,label:practice?'Correct note!':perfect?'Perfect!':'Nice!'};}
 function release(g,n,t){if(!n||n.done)return;const good=t>=n.time+n.duration-.2*g.speed;n.done=true;if(good){g.score+=50;g.holdsCompleted++}else{n.miss=true;g.streak=0}return good;}
 function advance(g,t,practice){let misses=0;for(const n of g.notes){if(!n.hit&&!n.done&&t>n.time+windowFor(g.speed)&&!practice){n.done=n.miss=true;g.streak=0;misses++}if(n.hit&&!n.done&&t+1e-8>=n.time+n.duration){n.done=true;g.score+=50;g.holdsCompleted++}}return misses;}
 function gate(g,t){const next=g.notes.find(n=>!n.hit&&!n.done);return next?Math.min(t,next.time):t;}
 return {create,press,release,advance,gate};
})();
if(typeof module!=='undefined')module.exports=PianoEngine;
