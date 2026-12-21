// Safety reviewer probe: microphone lifetime when the teacher modal closes mid-recording.
// Compares the new sound-library recorder (#recordSound) with the older word recorder (#recordAudio).
// Uses the shipped check-rounds.cjs harness prefix, extended with listeners and fake media APIs. Read-only on production files.
const fs=require('node:fs'),path=require('node:path');
const dir='/home/user/edu-games/games/little-letter-catcher/.sites-checkout';
process.chdir(dir);
let prefix=fs.readFileSync('check-rounds.cjs','utf8').split('(async()=>')[0];
prefix=prefix.replace("close(){this.open=false;this.onclose?.()},setPointerCapture(){},addEventListener(){}",
 "close(){this.open=false;this.onclose?.();for(const [t,f] of (this._l||[]).splice(0))if(t==='close')f()},setPointerCapture(){},addEventListener(t,f){(this._l=this._l||[]).push([t,f])}");
prefix=prefix.replace('Image:class{},console,Math',
 "Image:class{},tracks:[],navigator:{mediaDevices:{getUserMedia:async()=>{const t={stopped:false,stop(){this.stopped=true}};c.tracks.push(t);return {getTracks:()=>[t]}}}},MediaRecorder:class{constructor(s){this.state='inactive';this.mimeType='audio/webm'}start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable?.({data:'x'});this.onstop?.()}},Blob:class{constructor(p,o){this.size=4;this.data='data:audio/webm;base64,AAAA'}},FileReader:class{readAsDataURL(b){this.result=b.data;this.onload?.()}},confirm:()=>true,alert(){},console,Math");
const harness=new Function('require',prefix+';return harness;')(require);
(async()=>{
 for(const id of ['#recordSound','#recordAudio']){
  const h=harness();h.run('settings()');h.node('#mediaWord').value='cat';
  await h.node(id).onclick();await h.advance(1);
  const trackLive=()=>h.run('tracks').map(t=>!t.stopped);
  console.log(id,'recording started, track live:',trackLive());
  h.node('#modal').close();await h.advance(1);
  console.log(id,'after modal close, track live:',trackLive(),'modal open:',h.node('#modal').open);
  await h.advance(10000);
  console.log(id,'after 10 s, track live:',trackLive(),'saved word audio after close:',JSON.stringify(h.run('cfg.media.cat||null')),'soundMedia keys:',h.run('Object.keys(cfg.soundMedia)'));
  // Pending permission resolving after close
  const h2=harness();h2.run('settings()');
  const p=h2.node(id).onclick(); h2.node('#modal').close(); await p; await h2.advance(1);
  console.log(id,'permission resolved after close -> track live:',h2.run('tracks').map(t=>!t.stopped),'recorder started:',h2.run('typeof recorder!=="undefined"&&recorder?.state'));
 }
})().catch(e=>{console.error(e);process.exitCode=1});
