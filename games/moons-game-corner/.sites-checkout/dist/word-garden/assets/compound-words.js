'use strict';
const compoundPartArtwork={"sun":{"sheet":0,"index":0},"flower":{"sheet":0,"index":1},"rain":{"sheet":0,"index":2},"bow":{"sheet":0,"index":3},"snow":{"sheet":0,"index":4},"man":{"sheet":0,"index":5},"tooth":{"sheet":0,"index":6},"brush":{"sheet":0,"index":7},"foot":{"sheet":0,"index":8},"ball":{"sheet":1,"index":0},"cup":{"sheet":1,"index":1},"cake":{"sheet":1,"index":2},"coat":{"sheet":1,"index":3},"sand":{"sheet":1,"index":4},"box":{"sheet":1,"index":5},"star":{"sheet":1,"index":6},"fish":{"sheet":1,"index":7},"sea":{"sheet":1,"index":8},"shell":{"sheet":2,"index":0},"mail":{"sheet":2,"index":1},"moon":{"sheet":2,"index":2},"light":{"sheet":2,"index":3},"pan":{"sheet":2,"index":4},"basket":{"sheet":2,"index":5},"butter":{"sheet":2,"index":6},"fly":{"sheet":2,"index":7},"lady":{"sheet":2,"index":8},"bug":{"sheet":3,"index":0},"bird":{"sheet":3,"index":1},"house":{"sheet":3,"index":2},"tree":{"sheet":3,"index":3},"dog":{"sheet":3,"index":4},"glasses":{"sheet":3,"index":5},"door":{"sheet":3,"index":6},"bell":{"sheet":3,"index":7},"water":{"sheet":3,"index":8},"melon":{"sheet":4,"index":0},"tea":{"sheet":4,"index":1},"pot":{"sheet":4,"index":2},"book":{"sheet":4,"index":3},"shelf":{"sheet":4,"index":4},"hair":{"sheet":4,"index":5},"drop":{"sheet":4,"index":6},"room":{"sheet":4,"index":7},"bed":{"sheet":4,"index":8}};
function compoundParts(row){return [row[1],row[2]].map((name,i)=>row[6+i]?{name,emoji:row[6+i]}:compoundPartArtwork[name]?{name,...compoundPartArtwork[name]}:null)}
function picturedCompoundRows(settings=compoundActive,options=skillOptions){return settings.rows.filter(row=>options.syllables.includes(row[4].split(' ').length)&&compoundParts(row).every(Boolean))}
function renderCompoundPictures(host,q){host.replaceChildren();host.classList.add('compoundPicture');q.partPictures.forEach((part,i)=>{if(i){const plus=document.createElement('span');plus.className='compoundPlus';plus.textContent='+';plus.setAttribute('aria-label','plus');host.append(plus)}const picture=document.createElement('span');picture.className='compoundPart';picture.setAttribute('role','img');picture.setAttribute('aria-label',part.name);const graphic=document.createElement('span');graphic.className='compoundPartGraphic';graphic.setAttribute('aria-hidden','true');if(part.emoji){graphic.classList.add('emojiPartGraphic');graphic.textContent=part.emoji}else{const sheet=compoundPictureCrops[part.sheet],rect=sheet.rects[part.index],[left,top,width,height]=rect,edge=Math.max(width,height);graphic.classList.add('croppedPartGraphic');graphic.style.width=(width/edge*90)+'%';graphic.style.height=(height/edge*90)+'%';const image=document.createElement('img');image.src='assets/compound-parts-'+part.sheet+'.webp';image.alt='';image.draggable=false;image.style.width=(sheet.width/width*100)+'%';image.style.height=(sheet.height/height*100)+'%';image.style.left=(-left/width*100)+'%';image.style.top=(-top/height*100)+'%';graphic.append(image)}picture.append(graphic);host.append(picture)})}
const defaultCompoundRows=[
['sunflower','sun','flower','🌻','sun flow er','A tall flower with a large center and bright petals.'],
['rainbow','rain','bow','🌈','rain bow','A colorful arc sometimes seen after rain.'],
['snowman','snow','man','⛄','snow man','A figure made by stacking balls of snow.'],
['toothbrush','tooth','brush','🪥','tooth brush','A small brush used to clean your teeth.'],
['football','foot','ball','🏈','foot ball','A ball used in a sport called football.'],
['bedroom','bed','room','🛏️','bed room','A room where people sleep.'],
['classroom','class','room','🏫','class room','A room where a class learns together.'],
['cupcake','cup','cake','🧁','cup cake','A small cake made for one person.'],
['raincoat','rain','coat','🧥','rain coat','A coat that helps keep you dry in the rain.'],
['backpack','back','pack','🎒','back pack','A bag carried on your back.'],
['playground','play','ground','🛝','play ground','An outdoor place with equipment for playing.'],
['sandbox','sand','box','🏖️','sand box','A container or play area filled with sand.'],
['starfish','star','fish','⭐','star fish','A sea animal with arms arranged like a star.'],
['seashell','sea','shell','🐚','sea shell','A hard shell from an animal that lives in the sea.'],
['mailbox','mail','box','📬','mail box','A box where letters are delivered or collected.'],
['sunshine','sun','shine','☀️','sun shine','Light that comes from the sun.'],
['moonlight','moon','light','🌙','moon light','Light from the moon that brightens the night.'],
['snowball','snow','ball','❄️','snow ball','Snow pressed into a round ball.'],
['pancake','pan','cake','🥞','pan cake','A flat cake cooked in a pan.'],
['popcorn','pop','corn','🍿','pop corn','Corn kernels that puff up when heated.'],
['baseball','base','ball','⚾','base ball','A game in which players hit a ball and run around bases.'],
['basketball','basket','ball','🏀','bas ket ball','A game in which players shoot a ball through a high hoop.'],
['butterfly','butter','fly','🦋','but ter fly','An insect with colorful wings that was once a caterpillar.'],
['ladybug','lady','bug','🐞','la dy bug','A small beetle often shown with a red back and black spots.'],
['birdhouse','bird','house','🐦','bird house','A small shelter made for a bird.'],
['treehouse','tree','house','🌳','tree house','A small house or platform built in a tree.'],
['doghouse','dog','house','🐕','dog house','A small outdoor shelter made for a dog.'],
['lighthouse','light','house','🗼','light house','A tower with a bright light that helps guide ships.'],
['notebook','note','book','📓','note book','A book of blank or lined pages used for writing.'],
['storybook','story','book','📚','sto ry book','A book that contains stories.'],
['bookcase','book','case','📚','book case','A piece of furniture with shelves for books.'],
['bookshelf','book','shelf','📚','book shelf','A shelf used to hold books.'],
['toothpaste','tooth','paste','🪥','tooth paste','A paste used with a brush to clean teeth.'],
['hairbrush','hair','brush','🪮','hair brush','A brush used to tidy hair.'],
['bathtub','bath','tub','🛁','bath tub','A large container in which you take a bath.'],
['sunglasses','sun','glasses','🕶️','sun glass es','Glasses that protect your eyes from bright sunlight.'],
['raindrop','rain','drop','💧','rain drop','One small drop of rain.'],
['snowflake','snow','flake','❄️','snow flake','One small crystal of snow.'],
['doorbell','door','bell','🔔','door bell','A bell you ring to let someone know you are at the door.'],
['teapot','tea','pot','🫖','tea pot','A pot used to make or serve tea.'],
['sunset','sun','set','🌇','sun set','The time when the sun disappears below the horizon.'],
['watermelon','water','melon','🍉','wa ter mel on','A large fruit with green skin and juicy flesh.']
];
function validateCompoundSettings(value){
 const settings=value||{vocabulary:'mixed',questions:'mixed',rows:defaultCompoundRows};
 if(!['mixed','only','off'].includes(settings.vocabulary)||!['mixed','only','off'].includes(settings.questions))throw Error('Choose a valid compound vocabulary and question setting.');
 if(!Array.isArray(settings.rows)||settings.rows.length<2||settings.rows.length>500)throw Error('Add 2–500 compound words.');
 const seen=new Set();
 const rows=settings.rows.map((row,index)=>{
  const error=message=>{throw Error('Compound words, line '+(index+1)+': '+message)};
  if(!Array.isArray(row)||![6,8].includes(row.length)||row.some(field=>typeof field!=='string'||!field.trim()||field.length>500))error('use six fields, or add both optional picture emojis as fields seven and eight.');
  const [word,first,second,picture,parts,clue]=row.map(x=>x.trim());
  if(!/^[a-z]{2,16}$/i.test(word)||! /^[a-z]+$/i.test(first)||! /^[a-z]+$/i.test(second))error('use a closed compound of 2–16 letters and two letter-only parts.');
  if((first+second).toLowerCase()!==word.toLowerCase())error('the two smaller words must join to spell the compound word.');
  const syllables=parts.toLowerCase().split(/\s+/);
  if(syllables.length<1||syllables.length>4||syllables.join('')!==word.toLowerCase())error('use 1–4 syllable parts that join to spell the word.');
  if(row.length===8&&row.slice(6).some(field=>/[\p{L}\p{N}]/u.test(field)))error('optional part pictures must be emojis, without letters or numbers.');
  if(row.some(field=>/[<>]/.test(field)))error('use plain text without HTML tags.');
  if(seen.has(word.toLowerCase()))error('this compound word is already in the list.');seen.add(word.toLowerCase());
  return [word.toLowerCase(),first.toLowerCase(),second.toLowerCase(),picture,syllables.join(' '),clue,...row.slice(6).map(x=>x.trim())];
 });
 return {vocabulary:settings.vocabulary,questions:settings.questions,rows};
}
let compoundActive=validateCompoundSettings();
try{const saved=JSON.parse(localStorage.getItem('little-word-garden-categories-v1')||'null');if(saved?.compound)compoundActive=validateCompoundSettings(saved.compound);}catch{}
let compoundDraft=validateCompoundSettings(compoundActive);
function compoundVocabulary(vocabulary,settings=compoundActive){
 const lookup=new Map(vocabulary.map(row=>[row[0],row]));
 if(settings.vocabulary!=='off')for(const [word,,,picture,parts,clue] of settings.rows)if(!lookup.has(word))lookup.set(word,[word,picture,parts,clue]);
 if(settings.vocabulary==='only'){const allowed=new Set(settings.rows.map(row=>row[0]));return [...lookup.values()].filter(row=>allowed.has(row[0]));}
 return [...lookup.values()];
}
function compoundQuestionRows(){
 const rows=compoundActive.rows;
 return picturedCompoundRows().map(row=>{
  const [word,first,second,,,clue]=row;
  const q=['Which compound word do these pictures make?','',word,first+' + '+second+' = '+word+'. '+clue];
  q.compound=true;q.questionId='picture-compound:'+word;q.partPictures=compoundParts(row);
  q.choices=[word,...fisherYates(rows.filter(other=>other[0]!==word)).slice(0,2).map(other=>other[0])];
  q.hint='Look at each picture. Say the two picture names, then join them in order.';
  return q;
 });
}

function wordPictureRows(){return compoundActive.questions==='only'?compoundQuestionRows():compoundActive.questions==='off'?posBank:[...posBank,...compoundQuestionRows()];}
function readCompoundDraft(){
 return validateCompoundSettings({vocabulary:$('compoundVocabulary').value,questions:$('compoundQuestions').value,rows:$('compoundEditor').value.split('\n').filter(line=>line.trim()).map(line=>line.split('|').map(field=>field.trim()))});
}
function showCompoundEditor(settings=compoundActive){
 compoundDraft=validateCompoundSettings(settings);
 $('compoundVocabulary').value=compoundDraft.vocabulary;$('compoundQuestions').value=compoundDraft.questions;
 $('compoundEditor').value=compoundDraft.rows.map(row=>row.join(' | ')).join('\n');
 $('compoundCount').textContent=compoundDraft.rows.length+' vocabulary words · '+picturedCompoundRows(compoundDraft,{syllables:[1,2,3,4]}).length+' picture-pair questions. Words without both part pictures are used for vocabulary only.';
}
function setCompoundSealName(){sealNames[2]='Parts of speech';}

function validateCompoundAdventure(vocabulary,level,settings){if(!compoundVocabulary(vocabulary,settings).some(row=>level==='all'||row[2].split(' ').length===Number(level)))throw Error('No words match this syllable count and vocabulary selection. Choose another syllable count or mix in the original vocabulary.');}
document.addEventListener('DOMContentLoaded',()=>{$('restoreCompoundDefaults').onclick=()=>showCompoundEditor({vocabulary:$('compoundVocabulary').value,questions:$('compoundQuestions').value,rows:defaultCompoundRows});});
