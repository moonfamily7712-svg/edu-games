'use strict';
/* 2026-12-21 Next student for Piano Parade (owner request). Play settings stay open to every player
   (sound, speed and note names are access needs); only clearing best scores needs the teacher login.
   Uses teacher-auth.js and student-reset.js (shared, byte-identical copies). */
(function(){
 const A=()=>window.StudioTeacherAuth,box=$('nextConfirm'),status=$('nextStatus'),lockBtn=$('lockTeacher');
 function syncLock(){lockBtn.hidden=!(A()&&A().isUnlocked())}
 $('settings').addEventListener('toggle',syncLock);$('settingsButton').addEventListener('click',syncLock);
 $('nextStudent').onclick=()=>{status.textContent='';if(!A()){status.textContent='The teacher login file did not load. Reload the page.';return}
  A().requireTeacher(ok=>{syncLock();if(!ok)return;box.hidden=false;$('nextNo').focus()},{lang:'en'})};
 $('nextNo').onclick=()=>{box.hidden=true;$('nextStudent').focus()};
 lockBtn.onclick=()=>{if(A())A().lock();box.hidden=true;syncLock();status.textContent='Teacher area locked.';$('nextStudent').focus()};
 $('nextYes').onclick=()=>{if(!A()||!A().isUnlocked()){box.hidden=true;$('nextStudent').click();return}
  const r=pianoNextStudent();box.hidden=true;if(r.ok){A().lock();syncLock()}
  status.textContent=r.ok?'Ready for the next student. Best scores were cleared; play settings were kept.':'Best scores were NOT cleared from this device ('+r.reason+'). They are cleared for this tab only.';
  $('nextStudent').focus()};
})();
/* Returns {ok,cleared,reason}. */
function pianoNextStudent(){const R=window.StudioStudentReset;if(!R)return {ok:false,cleared:[],reason:'student-reset.js did not load'};
 const cleared=R.piano(prefs);if(!prefs.best||typeof prefs.best!=='object')prefs.best={};save();let ok=false;
 try{const back=JSON.parse(localStorage.getItem(STORE));ok=!!back&&JSON.stringify(back.best||{})==='{}'}catch{ok=false}
 try{catalog()}catch{}
 return ok?{ok:true,cleared}:{ok:false,cleared,reason:'browser storage did not keep the change'}}
