'use strict';
// One queue for word speech and phonics prevents the final catch from being cut off.
const CatcherAudio=(()=>{
 let queue=Promise.resolve(),epoch=0,current=null,complete=null;
 function stop(){epoch++;if(current){current.pause();current.currentTime=0;}current=null;window.speechSynthesis?.cancel();if(complete)complete();complete=null;queue=Promise.resolve();}
 function schedule(task){const token=epoch;const request=queue.then(()=>token===epoch&&!muted?task(token):undefined);queue=request.catch(()=>{});return queue;}
 function clipNow(url,token){return new Promise(resolve=>{if(token!==epoch||muted)return resolve(false);let audio=new Audio(url),done=false;current=audio;let timer;
 const finish=ok=>{if(done)return;done=true;clearTimeout(timer);audio.pause();if(current===audio)current=null;if(complete===cancel)complete=null;resolve(ok);};const cancel=()=>finish(false);complete=cancel;
 audio.onended=()=>finish(true);audio.onerror=()=>finish(false);timer=setTimeout(()=>finish(false),9000);audio.play().catch(()=>finish(false));});}
 function speechNow(text,token){return new Promise(resolve=>{if(token!==epoch||muted||!window.speechSynthesis)return resolve();let done=false,timer;const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.7;const voices=window.speechSynthesis.getVoices();const voice=voices.find(v=>v.lang==='en-US')||voices.find(v=>/^en[-_]/i.test(v.lang));if(voice)u.voice=voice;
 const finish=()=>{if(done)return;done=true;clearTimeout(timer);if(complete===finish)complete=null;resolve();};complete=finish;u.onend=u.onerror=finish;timer=setTimeout(()=>{if(token===epoch)window.speechSynthesis.cancel();finish();},8000);try{window.speechSynthesis.speak(u)}catch{finish()}});}
 // Bundled recordings in audio/. Built-in words use the checked letter-by-letter table in phonics-map.js.
 // Other words use these general rules; a spelling with several common sounds stays unmatched and gets letter names.
 const general={c:'k',q:'qu',ck:'k',ph:'f',wh:'w',qu:'qu',sh:'sh',ch:'ch',th:'th',ng:'ng',ai:'long-a',ay:'long-a',eigh:'long-a',ee:'long-e',igh:'long-i',oa:'long-o',oi:'oi',oy:'oi',au:'aw',aw:'aw',a_e:'long-a',e_e:'long-e',i_e:'long-i',o_e:'long-o',u_e:'long-u'};
 // Returns a sound name, '-' for a silent letter, or '' when no single sound can be promised.
 function soundFor(unit,word,options={}){
  const text=String(word||'').toLowerCase().replace(/[^a-z]/g,''),key=unit.key,at=unit.indices?.[0];
  if(typeof phonicsMap==='object'&&Object.hasOwn(phonicsMap,text)&&at!==undefined){const s=phonicsMap[text].split(' ')[at];return s==='?'?'':s==='+'?'-':s||'';}
  if(at!==undefined&&key.length===1){
   if(at>0&&text[at-1]===key&&!/[aeiou]/.test(key))return '-';
   if(key==='c'&&/[eiy]/.test(text[at+1]||''))return 's';
   if(key==='y'&&at>0)return '';
  }
  if(general[key])return general[key];
  if(/^[aeiou]$/.test(key))return options.shortVowels===false?'':'short-'+key;
  return /^[a-z]$/.test(key)?key:'';
 }
 // Written groups are not assumed to have one universal pronunciation.
 // A teacher can provide a reviewed general recording, or a word-specific one.
 const units='eigh igh ai ay ee ea oa ow oe ie ue ew ei ey ou oi oy oo au aw sh ch th ng ck ph wh qu'.split(' ');
 // Greedy grouping would cross a morpheme or syllable boundary in these shipped words (go+ing, do+es, a+way), or group an irregular spelling.
 const wordUnits={going:'g o i ng',doing:'d o i ng',being:'b e i ng',does:'d o e s',away:'a w ay',eye:'e y e'};
 const audioTypes=['webm','ogg','mpeg','mp3','mp4','wav','x-wav','wave','x-m4a','aac'];
 // Browsers may report "audio/ogg; codecs=opus"; compare only the normalised base type.
 function audioType(type){const base=String(type||'').split(';')[0].replace(/\s+/g,'').toLowerCase();return base.startsWith('audio/')&&audioTypes.includes(base.slice(6))?base:'';}
 function cleanAudio(data){return typeof data==='string'?data.replace(/^data:([^,]{0,200}),/,(m,h)=>'data:'+h.replace(/\s+/g,'').toLowerCase()+','):data;}
 function validAudio(data,max=700000){if(typeof data!=='string'||data.length>max)return false;const m=/^data:([^,;]{1,40})((?:\s*;\s*[a-zA-Z-]{1,20}=[A-Za-z0-9.,_ -]{0,60})*)\s*;\s*base64,[A-Za-z0-9+/=]+$/.exec(data);return !!m&&!!audioType(m[1]);}
 function validKey(key){return /^(?:[a-z]{1,20}:)?(?:[a-z]{1,4}|[aeiou]_e)$/.test(key);}
 function supported(unit){return /^[a-z]$/.test(unit)||units.includes(unit)||/^[aeiou]_e$/.test(unit);}
 function soundMap(value){const result=Object.create(null);let bytes=0;for(const [key,record]of Object.entries(value&&typeof value==='object'?value:{})){if(!validKey(key)||!record||record.reviewed!==true||!validAudio(record.audio))continue;if(Object.keys(result).length>=80)break;bytes+=record.audio.length;if(bytes>2200000)break;result[key]={audio:record.audio,reviewed:true};}return result;}
 function splitRecorded(text,recordings){return [...'aeiou'].find(v=>{const r=recordings?.[text+':'+v+'_e'];return r?.reviewed===true&&validAudio(r.audio)})||'';}
 function parts(word,group='',options={}){
  const text=String(word).toLowerCase().replace(/[^a-z]/g,'');let split;
  if(wordUnits[text]){let i=0;return wordUnits[text].split(' ').map(key=>{const unit={key,indices:Array.from({length:key.length},(_,n)=>i+n)};i+=key.length;return unit;});}
  // A list (long-a-e), the caller's list membership, or a checked word-specific split recording selects the split vowel.
  const vowel=(String(group).match(/^long-([aeiou])-e$/)||[])[1]||(/^[aeiou]$/.test(options.splitVowel||'')?options.splitVowel:'')||splitRecorded(text,options.recordings);
  if(vowel&&text.endsWith('e')){const start=text.length-3;/* Only the final vowel-consonant-e spelling is inferred, not an earlier syllable. */if(start>=0&&text[start]===vowel&&/^[bcdfghjklmnpqrstvwxyz]$/.test(text[start+1]))split={key:vowel+'_e',indices:[start,text.length-1]};}
  const result=[];
  for(let i=0;i<text.length;){if(split?.indices.includes(i)){if(i===split.indices[0])result.push(split);i++;continue;}
   const key=units.find(u=>text.startsWith(u,i)&&![...u].some((_,n)=>split?.indices.includes(i+n)))||text[i];result.push({key,indices:Array.from({length:key.length},(_,n)=>i+n)});i+=key.length;
  }return result;
 }
 // A saved recording must be reachable by the player's grouping, otherwise it would silently never play.
 function playable(key){const m=/^(?:([a-z]{1,20}):)?([a-z]{1,4}|[aeiou]_e)$/.exec(String(key));if(!m)return false;if(!m[1])return supported(m[2]);return parts(m[1],'',{splitVowel:m[2].endsWith('_e')?m[2][0]:''}).some(p=>p.key===m[2]);}
 function recording(key,options={}){const map=options.recordings||{},word=String(options.word||'').toLowerCase().replace(/[^a-z]/g,'');for(const k of [word+':'+key,key]){const r=map[k];if(r?.reviewed===true&&validAudio(r.audio))return r.audio;}return null;}
 async function unitNow(key,token,options={}){
  const clip=recording(key,options);if(clip&&await clipNow(clip,token))return {kind:'recorded',key};
  if(token!==epoch||muted)return {kind:'unavailable',key};
  const sound=soundFor(options.unit||{key},options.word,options);
  if(sound==='-')return {kind:'silent',key};
  if(sound&&await clipNow('audio/'+sound+'.mp3',token))return {kind:sound==='short-'+key?'recorded-vowel':'recorded-sound',key};
  if(token===epoch&&!muted)await speechNow([...key.replace('_','')].join(', '),token);
  return {kind:'letter-names',key};
 }

 return {stop,parts,soundFor,soundMap,validAudio,cleanAudio,audioType,validKey,playable,supported,recording,idle:()=>queue,speak:text=>schedule(t=>speechNow(text,t)),clip:url=>schedule(t=>clipNow(url,t)),letter:(letter,kind='sounds',options={})=>schedule(async token=>{
  const l=letter.toLowerCase();if(kind==='effects')return {kind:'effects',key:l};if(kind==='names'){await speechNow(l,token);return {kind:'letter-names',key:l};}
  return unitNow(l,token,options);
 }),
 progress:(word,count,kind='sounds',options={})=>schedule(async token=>{
  const text=String(word).toLowerCase().replace(/[^a-z]/g,'');const l=text[count-1];if(!l||kind==='effects')return;
  if(kind==='names')return speechNow(l,token);
  const unit=parts(word,options.group,{...options,word}).find(p=>p.indices.includes(count-1));
  if(unit&&recording(unit.key,{...options,word})){if(Math.max(...unit.indices)===count-1)return unitNow(unit.key,token,{...options,word});return {kind:'group-pending',key:unit.key};}
  const sound=unit&&soundFor(unit,word,options);
  if(sound){
   // A split vowel (a_e) sounds at its vowel and its final e is silent; other groups sound once complete.
   const due=unit.key.includes('_')?unit.indices[0]:Math.max(...unit.indices);
   if(count-1!==due)return {kind:'group-pending',key:unit.key};
   return unitNow(unit.key,token,{...options,word,unit});
  }
  return unitNow(l,token,{...options,word,shortVowels:false,unit:{key:l,indices:[count-1]}});
 }),
 blend:(word,kind='sounds',options={})=>schedule(async token=>{
  for(const part of parts(word,options.group,{...options,word})){if(token!==epoch||muted)return;if(kind==='effects')return;if(kind==='names'){await speechNow([...part.key.replace('_','')].join(', '),token);continue;}await unitNow(part.key,token,{...options,word,unit:part});}
 })};
})();
