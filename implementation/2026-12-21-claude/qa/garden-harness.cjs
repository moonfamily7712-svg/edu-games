'use strict';
// Builds the same full-app VM harness used by check-session-resume.cjs (read-only use of the shipped checkout).
const fs=require('fs'),path=require('path');
const ROOT='/home/user/edu-games/games/little-word-garden/.sites-checkout';
function load(){
 process.chdir(ROOT);
 let source=fs.readFileSync(path.join(ROOT,'check-skill-options.cjs'),'utf8').split('let h=harness();assert')[0];
 source=source.replace("storage=new Map(saved?[['little-word-garden-categories-v1',JSON.stringify(saved)]]:[])","storage=saved instanceof Map?new Map(saved):new Map(saved?[['little-word-garden-categories-v1',JSON.stringify(saved)]]:[])");
 source=source.replace('focus(){}','focus(){doc.activeElement=this;}');
 source=source.replace("setItem:(k,v)=>storage.set(k,v)","setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)");
 // expose harness to the caller
 const vm=require('vm');const ctx={require,console,structuredClone,URL,Blob,setTimeout,Map,module:{}};
 vm.runInNewContext(source+';module.exports=harness;',ctx);
 return ctx.module.exports;
}
module.exports={load,KEY:'little-word-garden-session-v1'};
