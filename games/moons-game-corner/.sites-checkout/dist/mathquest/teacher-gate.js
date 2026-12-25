/* 2026-12-21 teacher login + "Next student" (owner request: teacher ID/password and a reset for the
   next student). Loaded last so it wraps the final settings() chain.
   - Every way into the Teacher workshop goes through settings(), which now requires the device-local
     teacher login (teacher-auth.js). One login covers all games on this site for 20 idle minutes.
   - Lock teacher area ends the login session. Next student uses an in-page confirmation, clears only
     learner progress in mq-v1 (rules in student-reset.js) and keeps teacher settings, banks and setups.
   See implementation/2026-12-21-claude/fixes/teacher-auth-hub.md. */
const mqTeacherInner=settings;
function mqTeacherLang(){return S.lang==='ko'?'ko':'en'}
function mqTeacherAuth(){return window.StudioTeacherAuth||null}
settings=function(){
 const A=mqTeacherAuth();
 if(!A){leaveScreen('settings');show(`<section class="panel"><h1>${T('Teacher workshop unavailable','교사 설정을 열 수 없어요')}</h1><p>${T('The teacher login file did not load. Reload the page and try again.','교사 로그인 파일을 불러오지 못했어요. 새로고침한 뒤 다시 시도해 주세요.')}</p></section>`);return}
 A.requireTeacher(ok=>{
  if(!ok){if(screen==='settings')home();return}
  mqTeacherInner();
  M.insertAdjacentHTML('afterbegin',mqTeacherPanel());
 },{lang:mqTeacherLang()});
};
function mqTeacherPanel(){return `<section class="panel" id="mqTeacherSession" aria-labelledby="mqTeacherSessionTitle"><h2 id="mqTeacherSessionTitle">${T('Teacher session','교사 세션')}</h2><p class="muted">${T('You are logged in as the teacher on this device. Lock the teacher area before handing the device to a learner.','이 기기에서 교사로 로그인되어 있어요. 학생에게 기기를 건네기 전에 교사 영역을 잠그세요.')}</p><div class="actions"><button type="button" id="mqLockTeacher" onclick="mqTeacherLock()">${T('Lock teacher area','교사 영역 잠그기')}</button><button type="button" id="mqNextStudent" onclick="mqNextStudentAsk()">${T('Next student','다음 학생')}</button></div><div id="mqNextConfirm" hidden><p id="mqNextConfirmText"><strong>${T('Clear this learner’s progress?','이 학생의 진도를 지울까요?')}</strong> ${T('Missions, stars, gold, village, records, review mistakes, story progress and practice steps on this device are reset. Teacher settings, language, question banks, named setups, topic choices, narrator and companions are kept.','이 기기의 미션, 별, 골드, 마을, 기록, 복습할 문제, 이야기 진행과 연습 단계가 초기화돼요. 교사 설정, 언어, 문제 은행, 저장한 설정, 주제 선택, 내레이터와 동료는 유지돼요.')}</p><div class="actions"><button type="button" class="primary" id="mqNextYes" onclick="mqNextStudentRun()">${T('Yes, clear student progress','네, 학생 진도 지우기')}</button><button type="button" id="mqNextNo" onclick="mqNextStudentCancel()">${T('Cancel','취소')}</button></div></div><p id="mqNextStatus" role="status" aria-live="polite"></p></section>`}
function mqTeacherLock(){const A=mqTeacherAuth();if(A)A.lock();home();toast(T('Teacher area locked.','교사 영역을 잠갔어요.'));const b=document.querySelector('header nav button[onclick="settings()"]');if(b)b.focus()}
function mqNextStudentAsk(){const box=document.getElementById('mqNextConfirm');if(!box)return;box.hidden=false;document.getElementById('mqNextStatus').textContent='';document.getElementById('mqNextNo').focus()}
function mqNextStudentCancel(){const box=document.getElementById('mqNextConfirm');if(box)box.hidden=true;const b=document.getElementById('mqNextStudent');if(b)b.focus()}
/* Restore the defaults each loader would give a fresh save (prototype.js, adventure.js, story.js,
   expansion.js, learning.js, accessibility.js, progression.js, overworld.js). */
function mqStudentDefaults(){
 const base={gold:100,xp:0,done:{},used:{},stats:{},miss:[],plots:{12:'🏡'}};
 for(const [k,v]of Object.entries(base))if(S[k]===undefined)S[k]=structuredClone(v);
 for(const [k,v]of Object.entries(extras))if(S[k]===undefined)S[k]=structuredClone(v);
 normalizeStory();xHydrate();mqHydrate();mqAccessNormalize();mqGradualStore();
 S.overworld={positions:{},...S.overworld};
}
function mqStudentRuntimeReset(){
 try{leaveScreen('settings')}catch{}
 for(const fn of [()=>{Q=null},()=>{xSession=null},()=>{storyActive=false},()=>{rev=false;boss=false;locked=false;step=0;hp=100},()=>{reviewQueue=[]},()=>{missionComplete=false},()=>{mqMap=null}])try{fn()}catch{}
}
/* Returns {ok, cleared, reason}. Exposed for tests. */
function mqNextStudentReset(){
 const R=window.StudioStudentReset;if(!R)return {ok:false,cleared:[],reason:'student-reset.js did not load'};
 let cleared=[];
 try{mqStudentRuntimeReset();cleared=R.mathquest(S);mqStudentDefaults()}catch(e){return {ok:false,cleared,reason:String(e&&e.message||e)}}
 const text=JSON.stringify(S);let ok=false;
 try{localStorage.setItem('mq-v1',text);ok=localStorage.getItem('mq-v1')===text}catch{ok=false}
 try{save()}catch{}
 return ok?{ok:true,cleared}:{ok:false,cleared,reason:'browser storage did not keep the change'};
}
function mqNextStudentRun(){
 const A=mqTeacherAuth();
 if(!A||!A.isUnlocked()){settings();return}
 const r=mqNextStudentReset();
 if(r.ok)A.lock();else settings();
 const status=r.ok?null:document.getElementById('mqNextStatus');
 const msg=r.ok?T('Ready for the next student. Learner progress on this device was cleared; teacher settings and question banks were kept. The teacher area is locked.','다음 학생을 위한 준비가 끝났어요. 이 기기의 학생 진도를 지웠고 교사 설정과 문제 은행은 유지했어요. 교사 영역은 잠갔어요.')
  :T('Student progress was NOT fully cleared on this device ('+r.reason+'). The game has been reset for this tab only. Try again, or clear this site’s data in the browser settings.','이 기기의 학생 진도를 모두 지우지 못했어요('+r.reason+'). 이 탭에서만 초기화되었어요. 다시 시도하거나 브라우저 설정에서 사이트 데이터를 지워 주세요.');
 if(r.ok){home();toast(msg);const b=document.querySelector('header nav button[onclick="settings()"]');if(b)b.focus();return}
 if(status)status.textContent=msg;
 toast(msg);
 const b=document.getElementById('mqNextStudent');if(b)b.focus();
}
