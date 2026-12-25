'use strict';
/* English and Korean. English text is written in the page and the code; KO holds the Korean for each piece of it.
   SONGS gives each song's Korean title and composer. The teacher switches language in Settings (teacher.js). */
const BandText=(()=>{
 const KO={
  'Piano Parade with the band · Moon’s Game Corner':'밴드와 함께하는 피아노 퍼레이드 · 문 게임 코너','Sound credits · Piano Parade':'소리 출처 · 피아노 퍼레이드',
  '⌂ Home':'⌂ 홈','♫ Piano Parade':'♫ 피아노 퍼레이드','⚙ Settings':'⚙ 설정','Settings':'설정','Play along with the band':'밴드와 함께 연주해요',
  'Notes fall toward the piano. Press each key as its note lands.':'음표가 피아노로 내려와요. 음표가 건반에 닿을 때 그 건반을 누르세요.',
  'Choose a level':'단계 고르기','Easy':'쉬움','Intermediate':'보통','Hard':'어려움',
  'Speed':'빠르기','Very slow':'아주 느리게','Slow':'느리게','A little slower':'조금 느리게','Full speed':'원래 빠르기',
  'Kind of music':'음악 종류','All songs':'모든 곡','Classical':'클래식','Children & folk':'동요와 민요','Jazz, blues & tango':'재즈, 블루스, 탱고','Practice tunes':'연습곡',
  'Find a song':'곡 찾기','Try Canon':'예: 캐논','{n} songs':'{n}곡','1 song':'1곡','No songs found. Try another word.':'곡을 찾지 못했어요. 다른 말로 찾아보세요.',
  'On a phone, turn it sideways for bigger keys.':'휴대폰을 옆으로 돌리면 건반이 더 커져요.',
  '{by} · {secs} seconds · {level}: {n} notes':'{by} · {secs}초 · {level}: 음표 {n}개',' · Best {n}% right keys':' · 최고 기록: 맞힌 건반 {n}%',
  'Listen':'듣기','Learn':'배우기','Play with the band':'밴드와 연주하기','{mode}: {title}':'{title}: {mode}','{mode} · {level} · {speed}% speed':'{mode} · {level} · 빠르기 {speed}%',
  'Songs':'곡 목록','♫ Songs':'♫ 곡 목록','⏸ Pause':'⏸ 잠깐 멈춤','Skip ▸':'건너뛰기 ▸','Piano keys':'피아노 건반',
  '▶ Continue':'▶ 계속하기','↻ Start again':'↻ 처음부터 다시','▲ Try {level}':'▲ {level} 단계 해 보기',
  'Getting the band ready…':'밴드가 준비하고 있어요…','Sound is unavailable. You can still play.':'소리가 나오지 않아요. 그래도 연주할 수 있어요.','Get ready…':'준비하세요…',
  'Keep going!':'계속해요!','Play {n}':'{n} 누르기','Try {n}':'다시 해 봐요: {n}','That phrase is yours!':'이 부분을 해냈어요!','On the beat!':'박자에 딱 맞았어요!','A little early':'조금 빨랐어요','A little late':'조금 늦었어요',
  'Now hear it with the band':'이제 밴드와 함께 들어 보세요','Listen and watch the keys':'건반을 보면서 들어 보세요',
  'Paused':'잠깐 멈췄어요','Take your time. The band will wait.':'천천히 하세요. 밴드가 기다려요.','That was {title}':'지금 들은 곡: {title}','Ready to try it yourself?':'이제 직접 해 볼까요?',
  'Right key first try: {a} of {b}':'한 번에 맞힌 건반: {b}개 중 {a}개','On the beat: {a} of {b}':'박자에 맞은 음: {b}개 중 {a}개','Extra key presses: {n}':'더 누른 건반: {n}번',
  'Beautiful playing!':'정말 멋진 연주예요!','The band loved that!':'밴드가 아주 좋아했어요!','You played all of {title}. Next, try it slowly with the band.':'끝까지 연주한 곡: {title}. 이제 밴드와 천천히 연주해 보세요.','🎹 Play slowly with the band':'🎹 밴드와 천천히 연주하기','Slow notes':'느린 음표','Steady notes':'보통 음표','Fast notes':'빠른 음표',
  'Try Learn or a slower speed to find the keys in your own time.':'배우기나 더 느린 빠르기로 천천히 건반을 찾아보세요.',
  'Sound':'소리','Volume':'소리 크기','Play the tune softly to help me':'도움이 되도록 멜로디를 작게 들려주기','In Learn, play each phrase back with the band':'배우기에서 한 부분이 끝나면 밴드와 함께 다시 들려주기',
  'Show note names':'계이름 보이기','Play with letter keys on a computer keyboard':'컴퓨터 자판의 글자 키로 연주하기',
  'If you use a screen reader and letter keys do not play, turn on its focus mode.':'화면 낭독기를 쓸 때 글자 키로 연주되지 않으면 화면 낭독기의 포커스 모드를 켜세요.',
  'Listen: the band plays the song.':'듣기: 밴드가 곡을 들려줘요.','Learn: the song waits for you.':'배우기: 노래가 기다려 줘요.','Play with the band: keep up with the music.':'밴드와 연주하기: 음악에 맞춰 연주해요.','Calm view: notes step on the beat instead of sliding':'차분한 화면: 음표가 미끄러지지 않고 박자마다 움직이기',
  'See notes coming':'음표를 미리 보는 시간','2 seconds ahead':'2초 전부터','3 seconds ahead':'3초 전부터','4 seconds ahead':'4초 전부터','5 seconds ahead':'5초 전부터',
  'Sound delay (for wireless headphones)':'소리 늦춤 (무선 이어폰용)','{n} ms':'{n}밀리초','Settings and best scores stay on this device.':'설정과 최고 기록은 이 기기에만 저장돼요.',
  'For teachers':'선생님용','Change the language, or clear best scores before the next learner. Needs the teacher login.':'언어를 바꾸거나, 다음 학생이 하기 전에 최고 기록을 지울 수 있습니다. 교사 로그인이 필요합니다.',
  'Change language':'언어 바꾸기','Language of the game':'게임 언어','English':'영어','Korean':'한국어','The game is now in English.':'이제 게임이 한국어로 나옵니다.',
  'Next student':'다음 학생','Lock teacher area':'교사 메뉴 잠그기','Clear this learner’s best scores?':'이 학생의 최고 기록을 지울까요?','Settings are kept.':'설정은 그대로 남습니다.','Yes, clear best scores':'네, 최고 기록 지우기','Cancel':'취소',
  'The teacher login file did not load. Reload the page.':'교사 로그인 파일을 불러오지 못했습니다. 페이지를 새로 고치세요.','Teacher area locked.':'교사 메뉴를 잠갔습니다.',
  'Ready for the next student. Best scores were cleared; play settings were kept.':'다음 학생이 할 준비가 됐습니다. 최고 기록은 지웠고 연주 설정은 그대로입니다.',
  'Best scores were NOT cleared from this device. They are cleared for this tab only.':'이 기기에서 최고 기록을 지우지 못했습니다. 지금 이 탭에서만 지워졌습니다.',
  'Sound credits':'소리 출처','Done':'완료'};
 const T='전래곡',P='연습곡';
 const SONGS={canon:['캐논','파헬벨'],elise:['엘리제를 위하여','베토벤'],bumblebee:['왕벌의 비행','림스키코르사코프'],
  'hot-cross':['핫 크로스 번',T],mary:['메리의 어린 양',T],twinkle:['반짝반짝 작은 별',T],frere:['프레르 자크',T],row:['노를 저어라',T],london:['런던 다리',T],mcdonald:['맥도널드 아저씨네 농장',T],bingo:['빙고',T],birthday:['생일 축하합니다','힐 자매 (추정)'],jingle:['징글벨','제임스 로드 피어폰트'],silent:['고요한 밤 거룩한 밤','프란츠 그루버'],deck:['아름답게 장식하세',T],noel:['저 들 밖에 한밤중에',T],manger:['그 어리신 예수','제임스 머리'],grace:['어메이징 그레이스',T],clair:['달빛 아래서',T],
  susanna:['오 수재너','스티븐 포스터'],camptown:['캠프타운 경마','스티븐 포스터'],yankee:['양키 두들',T],skip:['스킵 투 마이 루',T],oldman:['디스 올드 맨',T],weasel:['팝 고즈 더 위즐',T],mulberry:['뽕나무 주위를 돌자',T],oranges:['오렌지와 레몬',T],
  newworld:['신세계 교향곡 라르고','드보르자크'],joy:['환희의 송가','베토벤'],spring:['사계 중 봄','비발디'],minuet:['미뉴에트 사장조','페촐트'],brahms:['브람스의 자장가','브람스'],surprise:['놀람 교향곡','하이든'],triumph:['개선 행진곡','베르디'],morning:['아침의 기분','그리그'],mountain:['산왕의 궁전에서','그리그'],'ode-waltz':['아름답고 푸른 도나우','요한 슈트라우스 2세'],william:['윌리엄 텔 서곡','로시니'],'ode-mozart':['아이네 클라이네 나흐트무지크','모차르트'],habanera:['하바네라','비제'],
  saints:['성자의 행진',T],'drunken-sailor':['술 취한 뱃사람',T],cucaracha:['라 쿠카라차',T],rhapsody:['랩소디 인 블루','조지 거슈윈'],'maple-leaf':['단풍잎 래그','스콧 조플린'],choclo:['엘 초클로','앙헬 비욜도'],
  moonlight:['월광 소나타','베토벤'],fifth:['운명 교향곡','베토벤'],turkish:['터키 행진곡','모차르트'],'swan-lake':['백조의 호수','차이콥스키'],'sugar-plum':['사탕 요정의 춤','차이콥스키'],clairdelune:['달빛','드뷔시'],nocturne:['녹턴 내림마장조','쇼팽'],cancan:['캉캉','오펜바흐'],winter:['사계 중 겨울','비발디'],toccata:['토카타와 푸가 라단조','바흐'],hungarian:['헝가리 무곡 5번','브람스'],gymnopedie:['짐노페디 1번','사티'],valkyries:['발퀴레의 기행','바그너'],campanella:['라 캄파넬라','리스트'],toreador:['투우사의 노래','비제'],'the-swan':['백조','생상스'],liebestraum:['사랑의 꿈','리스트'],jesu:['예수, 인간 소망의 기쁨','바흐'],hallelujah:['할렐루야','헨델'],pomp:['위풍당당 행진곡','엘가'],'wedding-march':['결혼 행진곡','멘델스존'],
  steps:['작은 발걸음',P],rain:['빗방울 왈츠',P],moon:['달빛 산책',P],'joy-chords':['환희의 송가 화음','베토벤, 화음 연습'],'canon-harmony':['캐논 화음','파헬벨, 화음 연습'],buttercups:['미나리아재비 산책',P],paperboat:['종이배',P],sunrise:['해돋이 노래',P],bunny:['깡충깡충 토끼',P],seashell:['조개껍데기 메아리',P],starladder:['별 사다리',P],fireflies:['반딧불이 잡기',P],carousel:['작은 회전목마',P],snowflakes:['눈송이 춤',P],blackkeys:['한밤의 고양이',P],duet:['정원의 이중주',P],cloudcastles:['구름 성',P],comet:['혜성의 꼬리',P],parade:['퍼레이드 피날레',P]};
 const NOTES=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'],HEIGHT={' very low':'아주 낮은',' low':'낮은',' high':'높은',' very high':'아주 높은',' highest':'가장 높은'};
 let lang='en';
 const t=(text,vars={})=>(lang==='ko'?KO[text]??text:text).replace(/\{(\w+)\}/g,(all,k)=>k in vars?vars[k]:all);
 const title=s=>lang==='ko'&&SONGS[s.id]?SONGS[s.id][0]:s.title,by=s=>lang==='ko'&&SONGS[s.id]?SONGS[s.id][1]:s.by;
 /* Note names on the keys and in messages. Korean uses do, re, mi, which Korean schools teach first. */
 const note=(m,E)=>lang==='ko'?NOTES[m%12]:E.name(m);
 const spoken=(m,E)=>{const en=E.spoken(m);if(lang!=='ko')return en;return HEIGHT[/ (?:very low|low|very high|high|highest)$/.exec(en)[0]]+' '+NOTES[m%12].replace('♯',' 샤프')};
 /* The page's own words: remember the English once, then show either language. */
 const parts=[];
 function collect(root){const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);for(let n;n=walk.nextNode();){const text=n.data.trim();if(/[A-Za-z]/.test(text)&&!n.parentElement.closest('script,style,[data-both]'))parts.push({text,set:v=>n.data=n.data.replace(n.data.trim(),()=>v)})}
  for(const a of ['aria-label','placeholder'])for(const e of root.querySelectorAll(`[${a}]`))parts.push({text:e.getAttribute(a),set:v=>e.setAttribute(a,v)})}
 function use(next){lang=next==='ko'?'ko':'en';document.documentElement.lang=lang;for(const p of parts)p.set(t(p.text))}
 function start(next){parts.push({text:document.title,set:v=>document.title=v});collect(document.body);use(next)}
 return {KO,SONGS,t,title,by,note,spoken,start,use,parts,get lang(){return lang}};
})();
if(typeof module!=='undefined')module.exports=BandText;
