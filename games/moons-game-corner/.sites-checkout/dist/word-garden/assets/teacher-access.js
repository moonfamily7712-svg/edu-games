'use strict';
/* Teacher login gate, "Lock teacher area" and "Next student" for Little Word Garden.
   Uses the shared device-local login in ../teacher-auth.js (window.StudioTeacherAuth).
   Next student deletes only per-student progress: the resume checkpoint and the "Remember my game" choice.
   Teacher categories/banks, appearance, pictures, voice, sound-effects choice and the shuffled word/question
   rotation (device-wide, holds no student answers) are kept. Nothing leaves the device. */
const gardenTeacherAccess=(()=>{
 const auth=()=>window.StudioTeacherAuth||null,dialog=$('teacherDialog'),status=$('teacherAccessStatus');
 const missing='The teacher login could not load, so teacher settings stay closed. Reload the page and try again.';
 function gate(open){const A=auth();if(!A||typeof A.requireTeacher!=='function'){$('guide').textContent=missing;return false;}A.requireTeacher(ok=>{if(ok)open();},{lang:'en'});return true;}
 function unlocked(){const A=auth();return !!(A&&A.isUnlocked());}
 // Every way into Teacher settings asks for the teacher login first (header button and the mode menu button).
 const openTeacher=$('teacher').onclick;
 $('teacher').onclick=()=>gate(()=>{status.textContent='';openTeacher();});
 const fromMode=$('modeTeacher').onclick;
 $('modeTeacher').onclick=()=>gate(()=>fromMode());
 // If the login expired while the window stayed open (20 minutes without teacher activity), the next
 // click or edit closes it instead of acting; file pickers and checkboxes do not open or change.
 function guard(e){if(unlocked())return true;e.preventDefault?.();e.stopImmediatePropagation?.();if(dialog.open)dialog.close();$('guide').textContent='The teacher area locked itself after 20 minutes without teacher activity. Choose Teacher and log in again.';$('teacher').focus?.();return false;}
 for(const type of ['click','input','change'])dialog.addEventListener(type,guard,true);
 function lockArea(message){const A=auth();if(A)A.lock();if(dialog.open)dialog.close();$('guide').textContent=message;$('teacher').focus?.();}
 $('lockTeacher').onclick=()=>lockArea('Teacher area locked. Choose Teacher and log in to change settings.');
 function freshStart(){
  for(const id of ['questionDialog','puzzleDialog','practiceSummary','winDialog','narratorDialog','discoveryDialog','helpDialog','modeDialog'])if($(id)?.open)$(id).close();
  if(dialog.open)dialog.close();
  practiceSession=null;playMode='adventure';
  newAdventure();refreshModeStatus();
  openModeMenu();
 }
 function nextStudent(){
  if(!unlocked()){lockArea('The teacher area is locked. Log in again to use Next student.');return;}
  const result=gardenResume.nextStudent();
  if(!result.checkpointDeleted){
   // Honest failure: nothing is reported as cleared; the area stays open so the teacher sees this.
   status.textContent='Next student was not completed: this browser did not confirm that the saved game was deleted. Try again, or remove this site’s data in your browser settings. The teacher area is still unlocked.';
   $('nextStudent').focus?.();return;
  }
  const A=auth();if(A)A.lock();
  freshStart();
  $('modeError').textContent=result.rememberOffSaved
   ?'Ready for the next student. The saved game was cleared and the teacher area is locked.'
   :'Ready for the next student. The saved game was cleared and the teacher area is locked, but this browser could not save turning off “Remember my game”, so it may turn on again next visit.';
 }
 $('nextStudent').onclick=()=>{
  if(!unlocked()){lockArea('The teacher area is locked. Log in again to use Next student.');return;}
  status.textContent='';
  gardenResume.ask('Get ready for the next student? This clears the saved game and the “Remember my game” choice on this device, starts a fresh game and locks the teacher area. Unsaved changes in this window are discarded. Your words, settings, pictures and sound choice stay.','Next student',()=>{nextStudent();return false;});
 };
 return {gate,guard,nextStudent,lockArea};
})();
