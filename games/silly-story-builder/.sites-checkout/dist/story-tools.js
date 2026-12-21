/* Supported sound-based article rules and local draft persistence. No network calls.
   English pronunciation is not fully predictable from spelling. Teachers may add
   exact word/phrase overrides for accents, names or abbreviations in Settings. */
const StoryTools=(()=>{
 function article(text,overrides={}){
  const phrase=String(text).trim().replace(/^["'“‘(]+/,'').toLowerCase();
  const word=phrase.split(/[\s-]/)[0];
  for(const value of [phrase,word])if(Object.hasOwn(overrides||{},value)&&['a','an'].includes(overrides[value]))return overrides[value];
  if(/^(honest|honor|honour|hour|heir)/.test(word))return 'an';
  if(/^(one($|[^a-z])|once|ewe|euro|eulogy|euphem|euph|euc|ubiquit|unicorn|uniform|unique|unit($|s$)|united|universe|university|universal|use($|s$|ful|less)|user|usual|utility|utensil)/.test(word))return 'a';
  const original=String(text).trim();
  if(/^[A-Z]{2,}\b/.test(original))return /^[AEFHILMNORSX]/.test(original)?'an':'a';
  if(/^(8|11(?:\b)|18(?:\b))/.test(word))return 'an';
  return /^[aeiou]/.test(word)?'an':'a';
 }
 function parseOverrides(text){const values=Object.create(null);for(const line of String(text||'').split('\n')){if(!line.trim())continue;const m=line.match(/^\s*([^=]{1,80})\s*=\s*(a|an)\s*$/i);if(!m)return {error:'Use one word or phrase followed by =a or =an on each line.'};values[m[1].trim().toLowerCase()]=m[2].toLowerCase()}return {values};}
 function readDrafts(storage){const empty={version:1,lastKey:'',drafts:{}};try{const data=JSON.parse(storage.getItem('silly-story-drafts-v1')||'null');if(!data||data.version!==1||!data.drafts||typeof data.drafts!=='object')return empty;for(const [k,d]of Object.entries(data.drafts)){if(!/^(school|space|magic|jungle|custom):(beginner|intermediate|advanced)$/.test(k)||!d||d.chosen+':'+d.level!==k||!Number.isInteger(d.index)||!d.words||typeof d.words!=='object'||Array.isArray(d.words)){delete data.drafts[k];continue}d.words=Object.fromEntries(Object.entries(d.words).filter(([key,v])=>/^[a-z0-9]+$/i.test(key)&&typeof v==='string').map(([key,v])=>[key,v.slice(0,60)]));}
  // Clear markers (SP-C-01): a whole-store generation and per-draft counters. Older payloads without them read as 0.
  const count=v=>Number.isInteger(v)&&v>=0&&v<=1e9?v:0;data.generation=count(data.generation);const cleared={};if(data.cleared&&typeof data.cleared==='object'&&!Array.isArray(data.cleared))for(const [k,v]of Object.entries(data.cleared))if(/^(school|space|magic|jungle|custom):(beginner|intermediate|advanced)$/.test(k)&&count(v))cleared[k]=count(v);data.cleared=cleared;return data}catch{return empty}}
 function writeDrafts(storage,data){try{storage.setItem('silly-story-drafts-v1',JSON.stringify(data));return true}catch{return false}}
 return {article,parseOverrides,readDrafts,writeDrafts};
})();
if(typeof module!=='undefined')module.exports=StoryTools;
