export const clone=v=>JSON.parse(JSON.stringify(v));
export const normalize=s=>String(s).normalize('NFKC').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]/g,'');
export const matches=(item,guess)=>[item.word,...(item.aliases||[])].some(a=>normalize(a)===normalize(guess));
export const shuffle=(xs,rng=Math.random)=>{const a=[...xs];for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
// A persistent cycle, reconciled to edits; newly enabled words join the unseen pool.
export function draw(items,rotation={},count=1,rng=Math.random){
 const ids=items.map(i=>i.id),valid=new Set(ids);let seen=[...new Set(rotation.seen||[])];let queue=[...new Set(rotation.queue||[])].filter(id=>!seen.includes(id));
 queue.push(...shuffle(ids.filter(id=>!seen.includes(id)&&!queue.includes(id)),rng));const result=[];
 while(result.length<count&&ids.length){
  if(!queue.some(id=>valid.has(id))){const previous=seen.filter(id=>valid.has(id)).at(-1);let cycle=shuffle(ids,rng);if(cycle.length>1&&cycle[0]===previous)[cycle[0],cycle[1]]=[cycle[1],cycle[0]];seen=seen.filter(id=>!valid.has(id));queue.push(...cycle);}
  const at=queue.findIndex(id=>valid.has(id)),id=queue.splice(at,1)[0];seen.push(id);result.push(id);
 }
 return {ids:result,rotation:{seen,queue}};
}
export function zoomScale(start,earned,stages){return 1+(start-1)*Math.max(0,1-earned/stages);}
export function choicesFor(item,items,rng=Math.random){const words=[item.word,...shuffle(items.filter(i=>i.id!==item.id&&normalize(i.word)!==normalize(item.word)),rng).slice(0,3).map(i=>i.word)];return shuffle(words,rng);}
export const pointsFor=(s)=>Math.max(10,100-(Math.max(0,s.clues-1)*10)-(s.wrong*10)-(s.picture?20:0));
export function pictureAvailable(c,s){return c.pictureRule==='immediate'||(c.pictureRule==='clues'&&s.clues>=c.pictureAt)||(c.pictureRule==='wrong'&&s.wrong>=c.pictureAt);}
export function validateLesson(v,isDraft=false){
 if(!v||typeof v!=='object'||typeof v.id!=='string'||typeof v.name!=='string'||!Array.isArray(v.items)||!v.config||!Array.isArray(v.questions)||!Array.isArray(v.categories))throw Error('This is not a Mystery Rescue lesson.');
 if(v.items.length>2000||v.questions.length>1000)throw Error('This file has too many entries.');
 if(!Array.isArray(v.config.categories)||(!isDraft&&!v.config.categories.length))throw Error('Choose at least one category.');
 if(![3,5].includes(Number(v.config.clueCount))||![3,5].includes(Number(v.config.stages)))throw Error('Clues and zoom stages must be 3 or 5.');
 if(![5,10,15,20].includes(Number(v.config.rounds))||![0,3,4,5,6,8,10].includes(Number(v.config.attempts)))throw Error('Choose valid rounds and attempts.');
 if(Number(v.config.startZoom)<2||Number(v.config.startZoom)>12)throw Error('Starting zoom must be between 2 and 12.');
 const categoryIds=new Set(v.categories.map(c=>c.id));if(v.categories.some(c=>typeof c.label!=='string'||typeof c.mission!=='string')||v.config.categories.some(id=>!categoryIds.has(id)))throw Error('Check category names and selected categories.');
 const enums={mode:['rescue','quick'],missionMode:['shared','category'],answerMode:['choice','spell'],reveal:['both','clues','zoom'],cluePolicy:['request','auto'],pictureRule:['immediate','clues','wrong','off'],playMode:['solo','class','teams'],level:['all','easy','stretch'],scene:['forest','golden','dusk']};for(const [key,values]of Object.entries(enums))if(!values.includes(v.config[key]))throw Error('Check the '+key+' setting.');
 if(!Array.isArray(v.config.questions)||(!isDraft&&!v.config.questions.length))throw Error('Choose at least one challenge type.');
 const ids=new Set();for(const i of v.items){if(typeof i.id!=='string'||ids.has(i.id)||typeof i.word!=='string'||(!isDraft&&!i.word.trim())||i.word.length>60||!categoryIds.has(i.category)||!Array.isArray(i.clues)||(!isDraft&&i.clues.length<3)||i.clues.some(x=>typeof x!=='string')||!Array.isArray(i.aliases)||i.aliases.some(a=>typeof a!=='string'))throw Error('Check each word, its unique ID, accepted answers, and at least three clues.');ids.add(i.id);if(i.image&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(i.image))throw Error('Pictures must be uploaded PNG, JPEG, or WebP images.');}
 if(!isDraft&&!v.items.some(i=>i.enabled&&v.config.categories.includes(i.category)))throw Error('Enable at least one word in your selected categories.');
 for(const q of v.questions){if(!q.id||typeof q.answer!=='string'||typeof q.hint!=='string'||typeof q.prompt!=='string'||!Array.isArray(q.choices)||(!isDraft&&q.choices.length<2)||(!isDraft&&!q.choices.includes(q.answer))||q.choices.some(x=>typeof x!=='string'))throw Error('Each challenge needs two or more choices including its exact answer.');}
 if(!isDraft&&v.config.reveal!=='clues'&&!v.questions.some(q=>q.enabled&&v.config.questions.includes(q.kind)&&(v.config.level==='all'||q.level===v.config.level)))throw Error('Enable a challenge that matches your question categories and difficulty.');
 for(const k of ['background','ending','avatar'])if(v.config[k]&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v.config[k]))throw Error('Custom artwork must be uploaded images.');
 return true;
}

// Word-focused zoom tasks use the current mystery's clues without naming the answer.
export function focusedChallenges(item,items,categories){
 const category=categories.find(c=>c.id===item.category);
 const other=shuffle(items.filter(i=>i.enabled&&i.category!==item.category&&i.clues?.[1]&&i.clues[1]!==item.clues[1]));
 const details=[...new Set([item.clues[1],...other.map(i=>i.clues[1])])].slice(0,3);
 const labels=[category?.label||item.category,...shuffle(categories.filter(c=>c.id!==item.category)).slice(0,2).map(c=>c.label)];
 return [
 {id:`focused-${item.id}-detail`,kind:'word',level:'easy',prompt:`Think about this clue: “${item.clues[0]}” Which extra detail fits this mystery?`,choices:details,answer:item.clues[1],hint:item.clues[0],enabled:true},
 {id:`focused-${item.id}-trail`,kind:'word',level:'easy',prompt:`Which group fits this clue? “${item.clues[0]}”`,choices:labels,answer:category?.label||item.category,hint:item.clues[1],enabled:true}
 ].filter(q=>q.choices.length>=2);
}
export function learningSummary(history=[]){
 return {independent:history.filter(h=>h.correct&&h.independent===true).length,assisted:history.filter(h=>h.correct&&h.independent===false).length,earlier:history.filter(h=>h.correct&&typeof h.independent!=='boolean').length,practice:history.filter(h=>!h.correct).length};
}
