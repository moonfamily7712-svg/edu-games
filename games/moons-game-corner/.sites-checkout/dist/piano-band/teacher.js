'use strict';
/* This version's own copy: it adds the language switch and shows its words in the chosen language.
   2026-12-21 Next student for Piano Parade (owner request). Play settings stay open to every player
   (sound, speed and note names are access needs); only clearing best scores and changing the language need the teacher login.
   Uses teacher-auth.js and student-reset.js (shared, byte-identical copies). */
(function(){
 const A=()=>window.StudioTeacherAuth,box=$('nextConfirm'),status=$('nextStatus'),lockBtn=$('lockTeacher'),langBox=$('langBox'),pick=$('lang');
 /* Looks at the session without calling isUnlocked(), which would restart its 20 minutes each time a child opens Settings. */
 let here=false;const unlocked=()=>{try{const s=JSON.parse(sessionStorage.getItem('studio-teacher-session-v1'));return !!s&&s.until>Date.now()}catch{return here}};
 function lock(){if(A())A().lock();here=false;box.hidden=true;syncLock()}
 function syncLock(){const open=!!A()&&unlocked();lockBtn.hidden=!open;if(!open)langBox.hidden=true}
 $('settings').addEventListener('toggle',syncLock);$('settingsButton').addEventListener('click',syncLock);
 /* Asks for the teacher login, then runs the task. */
 function teacher(task){status.textContent='';if(!A()){status.textContent=tr('The teacher login file did not load. Reload the page.');return}
  A().requireTeacher(ok=>{here=ok;syncLock();if(ok)task()},{lang:set.lang})}
 $('changeLang').onclick=()=>teacher(()=>{box.hidden=true;pick.value=set.lang;langBox.hidden=false;pick.focus()});
 pick.onchange=()=>{const next=pick.value;if(!A()||!A().isUnlocked()){pick.value=set.lang;langBox.hidden=true;$('changeLang').click();return}
  setLanguage(next);status.textContent=tr('The game is now in English.');pick.focus()};
 $('nextStudent').onclick=()=>teacher(()=>{langBox.hidden=true;box.hidden=false;$('nextNo').focus()});
 $('nextNo').onclick=()=>{box.hidden=true;$('nextStudent').focus()};
 lockBtn.onclick=()=>{lock();status.textContent=tr('Teacher area locked.');$('nextStudent').focus()};
 $('nextYes').onclick=()=>{if(!A()||!A().isUnlocked()){box.hidden=true;$('nextStudent').click();return}
  const r=pianoNextStudent();lock();
  status.textContent=tr(r.ok?'Ready for the next student. Best scores were cleared; play settings were kept.':'Best scores were NOT cleared from this device. They are cleared for this tab only.');
  $('nextStudent').focus()};
})();
/* Returns {ok,cleared,reason}. */
function pianoNextStudent(){const R=window.StudioStudentReset;if(!R)return {ok:false,cleared:[],reason:'student-reset.js did not load'};
 const cleared=R.piano(prefs);if(!prefs.best||typeof prefs.best!=='object')prefs.best={};save(true);R.mark(window);let ok=false;
 try{const back=JSON.parse(localStorage.getItem(STORE));ok=!!back&&JSON.stringify(back.best||{})==='{}'}catch{ok=false}
 /* The last learner's song must not finish as the next learner's score. */
 try{if(state!=='menu')leave();else catalog()}catch{}
 return ok?{ok:true,cleared}:{ok:false,cleared,reason:'browser storage did not keep the change'}}
