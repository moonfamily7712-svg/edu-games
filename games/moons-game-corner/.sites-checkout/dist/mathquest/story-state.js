/* Pure story progression rules shared by the UI and tests. */
(function(root){
const defaults={enabled:true,count:5,readAloud:false};
function cleanStory(value){let v=value&&typeof value==='object'?value:{};let current=Number.isInteger(v.current)?Math.max(0,Math.min(31,v.current)):0;let entries={};for(let [key,e]of Object.entries(v.entries||{})){if(!/^\d+$/.test(key)||+key>31||!e||typeof e!=='object')continue;entries[key]={...e,phase:['read','challenge','consequence','complete'].includes(e.phase)?e.phase:'read',count:Number.isInteger(e.count)?Math.max(0,Math.min(15,e.count)):0,goal:[1,3,5,10,15].includes(e.goal)?e.goal:5,rewarded:e.rewarded===true};}return {version:1,current,finished:v.finished===true&&current===31,entries,choices:v.choices&&typeof v.choices==='object'?v.choices:{}}}
function entry(state,index,goal=5){if(!state.entries[index])state.entries[index]={phase:'read',count:0,goal,rewarded:false};return state.entries[index]}
function canAdvance(state,index,isGate){const e=entry(state,index);return index===state.current&&(isGate?e.phase==='consequence'||e.phase==='complete':e.phase==='complete')}
function advance(state,index,isGate){if(!canAdvance(state,index,isGate))return false;entry(state,index).phase='complete';if(index===31)state.finished=true;else state.current=index+1;return true}
function solved(state,index){const e=entry(state,index);if(e.phase!=='challenge')return false;e.count++;e.pending=null;if(e.count>=e.goal)e.phase='consequence';return true}
const api={defaults,cleanStory,entry,canAdvance,advance,solved};root.MQStoryFlow=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
