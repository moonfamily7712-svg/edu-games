'use strict';
const skillIds=['chest','syllableItem','posItem','blankItem','tenseItem','compoundItem'];
const grammarConcepts=['word-choice','quantity','basic-be','simple-do','continuous','modal','perfect','passive'];
const grammarConceptLabels={'word-choice':'Word meaning & homophones',quantity:'Quantity & countability','basic-be':'Basic be verbs','simple-do':'Do / does / did',continuous:'Be + -ing',modal:'Modal + base verb',perfect:'Perfect forms',passive:'Passive forms'};
const beginnerConcepts=['word-choice','quantity','basic-be'];
const skillLabels=['Spelling','Syllables','Parts of speech','Tricky words','Verb tense','Compound words'];
function validateSkillOptions(value,legacyLevel='all'){
 const v=value??{skills:[true,true,true,true,true,true],syllables:legacyLevel==='all'?[1,2,3,4]:[Number(legacyLevel)],sentences:['short','medium','long']};
 if(!v||!Array.isArray(v.skills)||v.skills.length!==6||v.skills.some(x=>typeof x!=='boolean')||!v.skills.some(Boolean))throw Error('Turn on at least one question skill.');
 if(!Array.isArray(v.syllables)||!v.syllables.length||v.syllables.some(n=>![1,2,3,4].includes(n)))throw Error('Include at least one syllable count.');
 if(!Array.isArray(v.sentences)||!v.sentences.length||v.sentences.some(n=>!['short','medium','long'].includes(n)))throw Error('Include at least one sentence length.');
 const concepts=v.concepts??grammarConcepts;
 if(!Array.isArray(concepts)||!concepts.length||concepts.some(c=>!grammarConcepts.includes(c)))throw Error('Include at least one tricky-word concept.');
 return {skills:v.skills.slice(),syllables:[...new Set(v.syllables)],sentences:[...new Set(v.sentences)],concepts:[...new Set(concepts)]};
}
let skillOptions=validateSkillOptions();
try{const saved=JSON.parse(localStorage.getItem('little-word-garden-categories-v1')||'null');skillOptions=validateSkillOptions(saved?.skillOptions,saved?.level)}catch(e){}
let playMode='adventure',practiceSkill=0;
function activeSkillIndices(){return skillOptions.skills.map((on,i)=>on&&(playMode!=='practice'||i===practiceSkill)?i:-1).filter(i=>i>=0)}
function sentenceWordCount(q){return (String(q[0]).replace(/<[^>]*>/g,'').match(/[A-Za-z]+(?:[’'][A-Za-z]+)*|___/g)||[]).length}
function sentenceBand(q){const n=sentenceWordCount(q);return n<=5?'short':n<=8?'medium':'long'}
// Concept tags are independent of reading length; custom rows use a conservative rule-based suggestion.
function grammarConcept(q){
 if(grammarConcepts.includes(q.concept))return q.concept;
 const choices=Array.isArray(q[1])?q[1].map(x=>String(x).toLowerCase()):[],answer=String(q[2]).toLowerCase();
 const full=String(q[0]).replace(/<[^>]*>/g,'').replace('___',answer),explanation=String(q[3]||'');
 if(choices.some(x=>['much','many','few','little','fewer','less','some','any','a few','a little','lots of'].includes(x)))return 'quantity';
 if(/passive|is being painted/i.test(explanation)||/\b(?:am|is|are|was|were) being \w+/i.test(full))return 'passive';
 if(/past participle|had finished|had left/i.test(explanation)||/\b(?:has|have|had) (?:already |just )?(?:been|seen|eaten|finished|written|left|put)\b/i.test(full))return 'perfect';
 if(/modal|base (?:form|verb).*after (?:will|can|should|must|may|could)/i.test(explanation))return 'modal';
 if(choices.some(x=>['do','does','did'].includes(x)))return 'simple-do';
 if(/\b(?:am|is|are|was|were) \w+ing\b/i.test(full))return 'continuous';
 if(choices.some(x=>['am','is','are','was','were','be','been','being'].includes(x)))return 'basic-be';
 return 'word-choice';
}
function filterSentences(bank,options=skillOptions,tricky=typeof blankBank!=='undefined'&&bank===blankBank){return bank.filter(q=>options.sentences.includes(sentenceBand(q))&&(!tricky||(options.concepts??grammarConcepts).includes(grammarConcept(q))))}

function filteredVocabulary(vocabulary,compound=compoundActive,options=skillOptions){return compoundVocabulary(vocabulary,compound).filter(w=>options.syllables.includes(w[2].split(' ').length))}
function readSkillOptions(){return validateSkillOptions({skills:skillLabels.map((_,i)=>$('skillToggle'+i).checked),syllables:[1,2,3,4].filter(n=>$('syllableToggle'+n).checked),sentences:['short','medium','long'].filter(n=>$('sentenceToggle'+n).checked),concepts:grammarConcepts.filter(c=>$('conceptToggle-'+c).checked)})}
function showSkillOptions(options=skillOptions){skillLabels.forEach((_,i)=>$('skillToggle'+i).checked=options.skills[i]);[1,2,3,4].forEach(n=>$('syllableToggle'+n).checked=options.syllables.includes(n));['short','medium','long'].forEach(n=>$('sentenceToggle'+n).checked=options.sentences.includes(n));grammarConcepts.forEach(c=>$('conceptToggle-'+c).checked=(options.concepts??grammarConcepts).includes(c));updateSkillCounts()}
function validateSkillPools(parsed,compound,options){
 if(!filteredVocabulary(parsed.words,compound,options).length)throw Error('No vocabulary matches the selected syllable counts. Include another count or edit your word lists.');
 if(options.skills[5]&&!picturedCompoundRows(compound,options).length)throw Error('Compound words has no picture pairs at the selected syllable counts. Include another count, add both optional part-picture emojis in the compound list, or turn off that skill.');
 [parsed.pos,parsed.blank,parsed.tense].forEach((bank,i)=>{if(options.skills[i+2]&&!filterSentences(bank,options,i===1).length)throw Error(skillLabels[i+2]+' has no sentences at the selected lengths and concepts. Include another length or add sentences.');});
}
function updateSkillCounts(){try{stashEditor();const parsed=parseTeacherDrafts(teacherDrafts,'all'),c=readCompoundDraft(),o=readSkillOptions();$('skillPoolCount').textContent=filteredVocabulary(parsed.words,c,o).length+' vocabulary words · '+picturedCompoundRows(c,o).length+' compound questions · '+[parsed.pos,parsed.blank,parsed.tense].map((b,i)=>filterSentences(b,o,i===1).length+' '+skillLabels[i+2].toLowerCase()+' questions').join(' · ');validateSkillPools(parsed,c,o)}catch(e){$('skillPoolCount').textContent=e.message}}
function requiredSealNames(){return activeSkillIndices().map(i=>sealNames[i])}
function skillMission(){return 'Collect '+activeSkillIndices().length+' '+(activeSkillIndices().length===1?'seal':'seals')+' to make this room’s gate key: '+requiredSealNames().join(', ')+'.'}
