'use strict';
function refreshModeStatus(){
 $('modeStatus').textContent=playMode==='practice'?'Skill Practice · '+sealNames[practiceSkill]+' · 5 puzzles':'Garden Adventure · '+activeSkillIndices().length+' skills per room';
}
function openModeMenu(){silence();if($('narratorDialog').open)closeNarrator();$('practiceChoice').replaceChildren();skillOptions.skills.forEach((on,i)=>{if(on){let option=document.createElement('option');option.value=String(i);option.textContent=sealNames[i];$('practiceChoice').append(option)}});$('modeError').textContent='';$('modeDialog').showModal()}
function beginMode(mode){try{validateSkillPools({words,pos:posBank,blank:blankBank,tense:tenseBank},compoundActive,skillOptions);const next=Number($('practiceChoice').value);if(mode==='practice'&&!skillOptions.skills[next])throw Error('Choose an enabled practice skill.');playMode=mode;practiceSkill=next;$('modeDialog').close();newAdventure();refreshModeStatus()}catch(e){$('modeError').textContent=e.message}}
$('modeTeacher').onclick=()=>{$('modeDialog').close();$('teacher').click()};$('chooseMode').onclick=openModeMenu;$('closeMode').onclick=()=>$('modeDialog').close();$('startAdventure').onclick=()=>beginMode('adventure');$('startPractice').onclick=()=>beginMode('practice');
const loadBeforeMode=loadRoom;loadRoom=function(){loadBeforeMode();refreshModeStatus()};
const appearanceBeforeSkills=applyAppearance;applyAppearance=function(){appearanceBeforeSkills();const ending=appearanceActive.ending;const oldDefault=/solved 25 challenges|completed your selected challenges/.test(ending.message);if(oldDefault)$('winDialog').querySelector('.win > p').textContent=playMode==='practice'?'You solved five '+sealNames[practiceSkill].toLowerCase()+' puzzles and opened the garden. Wonderful work!':'You explored five rooms, solved '+(activeSkillIndices().length*5)+' challenges, and collected all five keys. Wonderful word work!'};
$('skillSettings').addEventListener('change',updateSkillCounts);$('compoundSettings').addEventListener('change',updateSkillCounts);$('categoryText').addEventListener('input',updateSkillCounts);
// Always open on the game’s own landing screen; the main games homepage remains unchanged.
refreshModeStatus();queueMicrotask(openModeMenu);
