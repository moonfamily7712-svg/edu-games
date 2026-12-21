'use strict';
// Dolch service words and nouns are a historical public-domain word collection.
const extraWordGroups={
 'sight-preprimer':{label:'Sight words · Pre-primer (40)',words:`a and away big blue can come down find for funny go help here i in is it jump little look make me my not one play red run said see the three to two up we where yellow you`.split(' ')},
 'sight-primer':{label:'Sight words · Primer (52)',words:`all am are at ate be black brown but came did do eat four get good have he into like must new no now on our out please pretty ran ride saw say she so soon that there they this too under want was well went what white who will with yes`.split(' ')},
 'sight-grade1':{label:'Sight words · Grade 1 (41)',words:`after again an any as ask by could every fly from give going had has her him his how just know let live may of old once open over put round some stop take thank them then think walk were when`.split(' ')},
 'sight-grade2':{label:'Sight words · Grade 2 (46)',words:`always around because been before best both buy call cold does don't fast first five found gave goes green its made many off or pull read right sing sit sleep tell their these those upon us use very wash which why wish work would write your`.split(' ')},
 'sight-grade3':{label:'Sight words · Grade 3 (41)',words:`about better bring carry clean cut done draw drink eight fall far full got grow hold hot hurt if keep kind laugh light long much myself never only own pick seven shall show six small start ten today together try warm`.split(' ')},
 'sight-nouns':{label:'Sight words · Nouns (95)',words:`apple,baby,back,ball,bear,bed,bell,bird,birthday,boat,box,boy,bread,brother,cake,car,cat,chair,chicken,children,christmas,coat,corn,cow,day,dog,doll,door,duck,egg,eye,farm,farmer,father,feet,fire,fish,floor,flower,game,garden,girl,good-bye,grass,ground,hand,head,hill,home,horse,house,kitty,leg,letter,man,men,milk,money,morning,mother,name,nest,night,paper,party,picture,pig,rabbit,rain,ring,robin,santa claus,school,seed,sheep,shoe,sister,snow,song,squirrel,stick,street,sun,table,thing,time,top,toy,tree,watch,water,way,wind,window,wood`.split(',')},
 'long-a-e':{label:'Long a · a_e',words:'cake bake make lake take name game same late gate date plate shape snake skate brave flame grape plane frame'.split(' ')},
 'long-e-e':{label:'Long e · e_e',words:'these theme eve gene scene complete compete delete extreme athlete concrete'.split(' ')},
 'long-i-e':{label:'Long i · i_e',words:'bike like hike kite bite five nine line pine time lime dime ride side wide hide smile slide drive white shine prize'.split(' ')},
 'long-o-e':{label:'Long o · o_e',words:'home hope rope rose nose note cone bone stone phone globe smoke joke broke alone those close drove slope vote'.split(' ')},
 'long-u-e':{label:'Long u · u_e',words:'cube cute tube tune mule huge use fuse fume duke june rude rule flute prune'.split(' ')},
 'long-y-i':{label:'Long i · final y',words:'my by fly sky cry dry try why shy spy fry sly'.split(' ')},
 'long-y-e':{label:'Long e · final y',words:'baby happy funny sunny puppy candy city party pretty story very only easy family'.split(' ')},
 'team-ea-short':{label:'Vowel team · ea (bread)',words:'bread head dead ready heavy weather feather thread spread sweat'.split(' ')},
 'team-ai':{label:'Vowel team · ai (rain)',words:'rain train pain paint tail mail sail nail wait chain brain snail trail grain plain'.split(' ')},
 'team-ay':{label:'Vowel team · ay (play)',words:'day play say stay way may pay lay bay hay tray gray clay spray away'.split(' ')},
 'team-ee':{label:'Vowel team · ee (tree)',words:'see bee tree free three green seed feet meet week deep sleep sheep sweet street teeth queen wheel cheese'.split(' ')},
 'team-ea':{label:'Vowel team · ea (eat)',words:'eat sea tea leaf meat team seat peach beach dream clean each speak teach reach treat steam cream'.split(' ')},
 'team-oa':{label:'Vowel team · oa (boat)',words:'boat coat goat road toad soap loaf oak float toast coach coast throat'.split(' ')},
 'team-ow-long':{label:'Vowel team · ow (snow)',words:'snow grow show low slow throw blow bowl window yellow pillow follow crow glow row'.split(' ')},
 'team-oe':{label:'Vowel team · oe (toe)',words:'toe goes foe hoe woe toes'.split(' ')},
 'team-ie':{label:'Vowel team · ie (pie)',words:'pie tie lie die cried dried tried tied flies fried'.split(' ')},
 'team-igh':{label:'Vowel pattern · igh (night)',words:'night light right bright sight high sigh tight might fight flight fright'.split(' ')},
 'team-ue':{label:'Vowel team · ue (blue)',words:'blue true glue clue due hue rescue argue statue value'.split(' ')},
 'team-ew':{label:'Vowel team · ew (new)',words:'new few grew flew blew chew crew drew threw stew'.split(' ')},
 'team-ei-ey':{label:'Vowel teams · ei / ey (receive / key)',words:'receive ceiling receipt key donkey monkey chimney'.split(' ')},
 'team-eigh-ey':{label:'Vowel patterns · eigh / ey (eight / they)',words:'eight weight weigh neighbor sleigh they obey prey'.split(' ')},
 'team-oo-long':{label:'Vowel team · oo (moon)',words:'moon food spoon boot room school pool zoo roof tooth cool shoot goose loose too'.split(' ')},
 'team-oo-short':{label:'Vowel team · oo (book)',words:'book look cook foot good wood wool stood hook took shook brook'.split(' ')},
 'team-oi':{label:'Vowel team · oi (coin)',words:'coin oil soil boil foil join point noise voice choice spoil'.split(' ')},
 'team-oy':{label:'Vowel team · oy (toy)',words:'toy boy joy enjoy royal loyal annoy'.split(' ')},
 'team-ou':{label:'Vowel team · ou (out)',words:'out loud cloud round found ground house mouth mouse south shout sound count proud'.split(' ')},
 'team-ow-ou':{label:'Vowel team · ow (cow)',words:'cow now how down brown town crown clown owl flower shower power'.split(' ')},
 'team-au':{label:'Vowel team · au (sauce)',words:'sauce haul pause cause autumn author launch fault'.split(' ')},
 'team-aw':{label:'Vowel team · aw (saw)',words:'saw paw raw draw straw claw dawn yawn lawn'.split(' ')}
};
const combinedWordGroups={
 'sight-all':{label:'Sight words · All Dolch levels',ids:['sight-preprimer','sight-primer','sight-grade1','sight-grade2','sight-grade3']},
 'sight-plus-nouns':{label:'Sight words · All Dolch levels + nouns',ids:['sight-preprimer','sight-primer','sight-grade1','sight-grade2','sight-grade3','sight-nouns']},
 'long-all':{label:'Long vowels · All groups',ids:Object.keys(extraWordGroups).filter(k=>k.startsWith('long-'))},
 'team-all':{label:'Vowel teams · All patterns',ids:Object.keys(extraWordGroups).filter(k=>k.startsWith('team-'))}
};
function spelling(word){return String(word).toLowerCase().replace(/[^a-z]/g,'')}
function normalizeWord(word){return String(word).toLowerCase().replace(/[’‘]/g,"'").trim().replace(/\s+/g,' ')}
function validWord(word){return /^[a-z]+(?:[' -][a-z]+)*$/.test(word)&&spelling(word).length<=20}
function parseWordList(text){return [...new Set(String(text).split(/[\n,]+/).map(normalizeWord).filter(Boolean))]}
function looseWordList(text){return [...new Set(String(text).toLowerCase().replace(/santa\s+claus/g,'santa_claus').split(/[\s,]+/).map(w=>normalizeWord(w.replace('_',' '))).filter(w=>validWord(w)))]}
function groupWords(id){
 if(extraWordGroups[id])return [...new Set((Array.isArray(cfg.listEdits?.[id])?cfg.listEdits[id]:extraWordGroups[id].words).map(normalizeWord).filter(validWord))];
 if(combinedWordGroups[id])return [...new Set(combinedWordGroups[id].ids.flatMap(groupWords))];
 return [];
}
function wordGroupOptions(){return Object.entries({...combinedWordGroups,...extraWordGroups}).map(([id,group])=>id+':'+group.label.replace(/ \(\d+\)$/,'')+' ('+groupWords(id).length+')').join('|')}
function wordLabel(word){return word==='i'?'I':word==='christmas'?'Christmas':word==='santa claus'?'Santa Claus':word}
function usesShortVowelPhonics(){return ['beginner','all'].includes(cfg.group)||cfg.group.startsWith('vowel')||cfg.group.startsWith('family')}
function collectionLimit(){return mode==='guided'?spelling(target).length:Math.max(1,...pool().map(w=>spelling(w).length))}
function freeAutoComplete(){const word=collected.join(''),list=pool();return list.some(w=>spelling(w)===word)&&!list.some(w=>spelling(w).length>word.length&&spelling(w).startsWith(word))}
function slotsHTML(){
 let letterIndex=0;
 const characters=mode==='guided'?[...target]:Array(Math.min(collectionLimit(),Math.max(Math.min(3,collectionLimit()),collected.length+1))).fill('');
 return characters.map(char=>{
  if(char&&!/[a-z]/.test(char))return `<span class="slot punctuation" aria-label="${char===' '?'space':char}">${escapeHTML(char===' '?'·':char)}</span>`;
  const i=letterIndex++,letter=collected[i],next=i===collected.length;
  return `<div class="slot ${letter?'filled':''} ${next?'next':''}" style="color:${cfg.colors&&/[aeiou]/.test(letter||'')?'#b76648':'#244a40'}">${letter?display(letter):mode==='guided'&&cfg.reveal&&next?'<span class="hint">'+display(spelling(target)[i])+'</span>':''}</div>`;
 }).join('');
}
function wordListEditorHTML(){return '<h3 class="wide">Edit learning lists</h3><p class="wide notice">Select a list below, then add or remove words, one entry per line. Save settings to keep your edits. Combined groups use your edited sublists. Punctuation and spaces are shown automatically. Words may contain up to 20 letters. <a href="word-list-notes.html" target="_blank" rel="noopener">About these word lists</a></p><label class="setting wide">List to edit<select id="listEditor">'+Object.entries(extraWordGroups).map(([id,g])=>'<option value="'+id+'">'+escapeHTML(g.label)+'</option>').join('')+'</select></label><label class="setting wide">Words in selected list<textarea id="listWords" rows="8"></textarea></label><div class="wide actions"><button type="button" id="restoreWordList">Restore this list</button><span id="listWordCount" role="status"></span></div>';}
function initWordListEditor(){
 let active=extraWordGroups[cfg.group]?cfg.group:'sight-preprimer';
 const draft=JSON.parse(JSON.stringify(cfg.listEdits||{}));
 const stash=()=>{draft[active]=parseWordList($('#listWords').value)};
 const count=()=>{$('#listWordCount').textContent=parseWordList($('#listWords').value).length+' words';};
 const load=()=>{$('#listEditor').value=active;$('#listWords').value=(draft[active]||extraWordGroups[active].words).join('\n');count();};
 $('#listEditor').onchange=()=>{stash();active=$('#listEditor').value;load();};
 $('#listWords').oninput=count;
 $('#restoreWordList').onclick=()=>{draft[active]=extraWordGroups[active].words.slice();load();};
 load();
 return ()=>{stash();for(const [id,words]of Object.entries(draft)){if(!extraWordGroups[id])continue;const invalid=words.find(w=>!validWord(w));if(invalid)throw Error('Check '+extraWordGroups[id].label+': “'+invalid+'” needs 1–20 letters; apostrophes, hyphens and spaces are allowed.');if(words.length>2000)throw Error('Use at most 2,000 entries in one list.');}return draft;};
}
