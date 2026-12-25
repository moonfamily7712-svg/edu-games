'use strict';
/* Clue puzzles. The answer to every puzzle is the next hiding place in the room.
   jigsaw: rebuild its picture · twin: find the picture without a twin · map: follow the arrows
   code: change symbols into letters · riddle: listen, think, and find it in the room.
   No timer and no limit on tries. Puzzles come from the adventure's words, so Resume needs no extra saved data. */

// [English word for the secret code, English riddle, Korean riddle]. Riddles must fit only one place in their room.
const placeRiddles={
 potting:{
  barrel:['barrel','I am big, round and made of wood. Metal bands go around me.','나는 크고 둥글고 나무로 만들었어요. 쇠로 된 띠를 두르고 있어요.'],
  flowers:['flowers','We are pink. We sit in a silver bucket.','우리는 분홍색이에요. 은색 양동이에 담겨 있어요.'],
  can:['can','I give plants a drink. I am made of metal.','나는 식물에게 물을 줘요. 쇠로 만들었어요.'],
  herbs:['herbs','We hang upside down on the wall. We smell nice.','우리는 벽에 거꾸로 매달려 있어요. 좋은 냄새가 나요.'],
  jars:['jars','We are made of glass. We keep seeds safe on a shelf.','우리는 유리로 만들었어요. 선반 위에서 씨앗을 지켜요.'],
  tray:['tray','Many baby plants grow in me, all in a row.','내 안에는 아기 식물들이 한 줄로 자라요.'],
  woven:['basket','I am small and made of twigs. I have no handle. I hide under the table.','나는 작고 나뭇가지로 엮었어요. 손잡이가 없고 탁자 밑에 있어요.'],
  box:['box','I am brown and square. I have a lid on top.','나는 갈색이고 네모나요. 위에 뚜껑이 있어요.'],
  plant:['plant','I stand on the floor in an orange pot. My leaves are big and green.','나는 바닥에 놓인 주황색 화분에 살아요. 잎이 크고 초록색이에요.'],
  basket:['basket','I am made of twigs. I stand on the floor. Hold my tall handle!','나는 나뭇가지로 엮었고 바닥에 있어요. 높은 손잡이를 잡아 보세요!']},
 kitchen:{
  cupboard:['cupboard','I am blue and high on the wall. Open my doors to find plates.','나는 파란색이고 벽 높은 곳에 있어요. 문을 열면 접시가 있어요.'],
  kettle:['kettle','I sit on the stove. I sing when the water is hot.','나는 가스레인지 위에 있어요. 물이 뜨거워지면 노래해요.'],
  pans:['pans','We hang on the wall, big, middle and small. We help cook eggs.','우리는 큰 것, 중간 것, 작은 것이 벽에 걸려 있어요. 달걀 요리를 도와줘요.'],
  oven:['oven','I am very hot inside. I bake cakes and bread.','내 안은 아주 뜨거워요. 케이크와 빵을 구워요.'],
  jars:['jars','We are glass and stand on a high shelf. One of us is red.','우리는 유리로 되어 있고 높은 선반에 서 있어요. 하나는 빨간색이에요.'],
  curtain:['curtain','I am yellow. Close me to hide the window.','나는 노란색이에요. 나를 닫으면 창문이 가려져요.'],
  fruit:['fruit','We are red and green. You can eat us. We sit in a bowl.','우리는 빨간색과 초록색이에요. 먹을 수 있고 그릇에 담겨 있어요.'],
  jug:['jug','White flowers live in me, next to the window.','창문 옆에 있어요. 내 안에 하얀 꽃이 있어요.'],
  pot:['pot','I am silver with two handles. Soup cooks in me.','나는 은색이고 손잡이가 두 개예요. 나로 국을 끓여요.'],
  basket:['basket','I am made of twigs. Carry me to a picnic.','나는 나뭇가지로 엮었어요. 소풍 갈 때 들고 가요.'],
  cup:['cup','You can drink from me. I have one handle and a pink flower.','나로 음료를 마셔요. 손잡이가 하나이고 분홍 꽃이 있어요.']},
 library:{
  ladder:['ladder','Climb me to reach the high books.','나를 타고 올라가면 높은 곳의 책을 꺼낼 수 있어요.'],
  globe:['globe','I am round and gold. I spin around on the desk.','나는 둥글고 금색이에요. 책상 위에서 빙글빙글 돌아요.'],
  redbooks:['books','We are two red things to read. We lie on the desk.','우리는 읽을 수 있는 빨간 것 두 개예요. 책상 위에 누워 있어요.'],
  lantern:['lamp','I hang up high by the leaves. I shine yellow.','나는 나뭇잎 옆 높은 곳에 매달려 있어요. 노랗게 빛나요.'],
  cloud:['cloud','I am white and soft. I float inside the room.','나는 하얗고 폭신해요. 방 안에 둥둥 떠 있어요.'],
  desk:['desk','I am round and made of wood. Books live under my top.','나는 둥글고 나무로 만들었어요. 내 밑에는 책이 가득해요.'],
  stairs:['steps','Walk up me, one, two, three, to the big window.','하나, 둘, 셋, 나를 밟고 올라가면 큰 창문이 있어요.'],
  bigbook:['book','I am very big and red. I lie on the floor. Read my stories!','나는 아주 크고 빨간색이에요. 바닥에 누워 있어요. 내 이야기를 읽어 보세요!'],
  box:['box','I am brown and square. What is under my lid?','나는 갈색이고 네모나요. 뚜껑 밑에 무엇이 있을까요?'],
  star:['star','I have five points. You see me in the sky at night, but I am on the floor!','나는 뾰족한 끝이 다섯 개예요. 밤하늘에 있는데 지금은 바닥에 있어요!'],
  plant:['plant','I live in an orange pot. I need water and sun.','나는 주황색 화분에 살아요. 물과 햇빛이 필요해요.']},
 moon:{
  picture:['picture','I hang on the wall in a frame. I have four little stars.','나는 액자에 담겨 벽에 걸려 있어요. 작은 별이 네 개 있어요.'],
  lamp:['lamp','I stand next to the bed. Turn me on to read a story.','나는 침대 옆에 서 있어요. 나를 켜고 이야기책을 읽어요.'],
  drawers:['drawers','Pull my two gold handles. I keep your socks.','금색 손잡이 두 개를 당겨 보세요. 나는 양말을 넣어 두는 곳이에요.'],
  bed:['bed','I have a pillow and a blanket. You sleep on me.','나는 베개와 이불이 있어요. 내 위에서 잠을 자요.'],
  curtain:['curtain','I am long and purple. I hang by the window.','나는 길고 보라색이에요. 창문 옆에 걸려 있어요.'],
  lantern:['lantern','I am a little light with a ring on top. I sit by the window.','나는 위에 고리가 달린 작은 등이에요. 창가에 앉아 있어요.'],
  telescope:['telescope','I have three legs. Look through me to see the moon.','나는 다리가 세 개예요. 나를 들여다보면 달이 보여요.'],
  shelf:['shelf','I am high on the wall. Many books stand on me.','나는 벽 높은 곳에 있어요. 책이 많이 꽂혀 있어요.'],
  ball:['ball','I am round with many colors. I bounce!','나는 둥글고 알록달록해요. 통통 튀어요!'],
  box:['box','I am brown and square. Toys sleep under my lid.','나는 갈색이고 네모나요. 뚜껑 밑에서 장난감이 잠자요.'],
  coat:['coat','I have two sleeves and three buttons. Wear me when it is cold.','나는 소매가 두 개, 단추가 세 개예요. 추울 때 입어요.']},
 garden:{
  bushes:['bush','I am green and leafy by the fence. I am the small one.','나는 울타리 옆에 있고 초록 잎이 많아요. 둘 중에 작은 쪽이에요.'],
  bigbush:['bush','I am green and leafy by the fence. I am the big one.','나는 울타리 옆에 있고 초록 잎이 많아요. 둘 중에 큰 쪽이에요.'],
  tree:['tree','I am very tall. Birds sit on my branches.','나는 키가 아주 커요. 새들이 내 가지에 앉아요.'],
  house:['house','I have a door, windows and a red roof.','나는 문과 창문과 빨간 지붕이 있어요.'],
  flower:['flower','I am pink with one tall stem. Bees like me.','나는 분홍색이고 긴 줄기가 하나 있어요. 벌이 나를 좋아해요.'],
  sand:['sand','I am a yellow hill. Dig in me at the beach.','나는 노란 언덕이에요. 바닷가에서 나를 파며 놀아요.'],
  basket:['basket','I am made of twigs. Fill me with apples.','나는 나뭇가지로 엮었어요. 사과를 가득 담아 보세요.'],
  ball:['ball','I am round. Kick me or throw me!','나는 둥글어요. 차거나 던져 보세요!'],
  pot:['pot','I am silver with two handles. I belong in a kitchen!','나는 은색이고 손잡이가 두 개예요. 원래는 부엌에 있어야 해요!'],
  plant:['plant','I live in an orange pot. I have big green leaves.','나는 주황색 화분에 살아요. 크고 초록색인 잎이 있어요.']}
};
const JIGSAW=[[2,2],[2,2],[3,2],[3,2],[3,3]],TWIN_PAIRS=[2,3,4,4,5],MAP=[[3,3,2],[3,3,3],[4,3,4],[4,3,5],[4,4,6]],CODE_LONGEST=[0,5,6,7,9],CODE_SPARE=[0,1,2,2,3];
const CODE_SIGNS=['★','●','▲','♥','◆','■','☀','☂','♣','♪','✚','☾'].map(s=>s+'\uFE0E'); // FE0E: plain signs, not emoji
const mix=(list,r)=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// One puzzle type for each clue in a room: every type is used before one repeats, and never twice in a row.
function clueKinds(roomIndex,art,order,seed){
 const r=seeded(seed+'#kinds'+roomIndex),pool=roomIndex?['jigsaw','twin','map','code','riddle']:['jigsaw','twin','map','riddle'];let bag=[],last='';
 return order.map(p=>{const fits=k=>k!==last&&(k!=='code'||placeRiddles[art][p.id][0].length<=CODE_LONGEST[roomIndex]);let i=bag.findIndex(fits);if(i<0){bag=bag.concat(mix(pool,r));i=bag.findIndex(fits)}last=bag.splice(i,1)[0];return last});
}
// A walk that never crosses itself. Cells are numbered left to right, top to bottom.
function mapPath(cols,rows,steps,r){
 for(;;){const path=[Math.floor(r()*cols*rows)],arrows=[];
  while(arrows.length<steps){const c=path.at(-1),x=c%cols,y=Math.floor(c/cols),next=[['→',x+1<cols,c+1],['←',x>0,c-1],['↓',y+1<rows,c+cols],['↑',y>0,c-cols]].filter(([,ok,to])=>ok&&!path.includes(to));if(!next.length)break;const [a,,to]=next[Math.floor(r()*next.length)];arrows.push(a);path.push(to)}
  if(arrows.length===steps)return {path,arrows};}
}
function codeFor(word,extras,r){const letters=[...new Set(word)],spare=mix('abcdefghiklmnoprstuw'.split('').filter(c=>!letters.includes(c)),r).slice(0,extras),signs=mix(CODE_SIGNS,r);return mix(letters.concat(spare),r).slice(0,CODE_SIGNS.length).map((letter,i)=>({letter,sign:signs[i]}))}

/* Draw one puzzle. t: {el, button, say, picture(place,size), right(), wrong()}; solved() is called once. */
// others: never two places with the same word, because they can look alike (the two bushes).
function clueBoard(kind,place,places,roomIndex,seed,t,solved){
 const {el,button,say}=t,r=seeded(seed),status=el('p','');status.id='escapeStatus';status.setAttribute('role','status');
 const word=p=>placeRiddles[t.art][p.id][0],others=mix(places.filter(p=>word(p)!==word(place)),r).filter((p,i,a)=>a.findIndex(q=>word(q)===word(p))===i),name=p=>say(...p.name),fail=(node,en,ko)=>{t.wrong();status.textContent=say(en,ko);if(node){node.classList.remove('shake');void node.offsetWidth;node.classList.add('shake')}};
 const pic=(p,size,fn,cls='pickPicture')=>{const b=button('',fn,cls);b.append(t.picture(p,size));b.setAttribute('aria-label',name(p));return b};
 const choose=(list,size)=>{const box=el('div','codeRow');for(const p of list){const b=pic(p,size,()=>{if(p===place){t.right();solved()}else{b.disabled=true;fail(null,'Not that one. Try again!','그건 아니에요. 다시 해 봐요!')}});box.append(b)}return box};
 if(kind==='jigsaw'){
  const [cols,rows]=JIGSAW[roomIndex],size=264,w=size/cols,h=size/rows,n=cols*rows,board=el('div','jigsaw');board.style.width=size+'px';board.style.gridTemplateColumns='repeat('+cols+','+w+'px)';
  let order=mix([...Array(n).keys()],r);while(order.filter((v,i)=>v===i).length>n/4)order=mix(order,r);let held=-1;
  const slots=order.map((_,i)=>{const b=button('',()=>tap(i),'jigPiece');b.style.width=w+'px';b.style.height=h+'px';board.append(b);return b});
  const draw=()=>slots.forEach((b,i)=>{const v=order[i],whole=t.picture(place,size);whole.classList.add('jigWhole');whole.style.left=-(v%cols)*w+'px';whole.style.top=-Math.floor(v/cols)*h+'px';whole.setAttribute('aria-hidden','true');b.replaceChildren(whole);b.classList.toggle('held',i===held);b.classList.toggle('fits',v===i);b.setAttribute('aria-pressed',String(i===held));b.setAttribute('aria-label',say('Place '+(i+1)+': piece '+(v+1),(i+1)+'번 자리: '+(v+1)+'번 조각')+(v===i?say(', fits',', 맞았어요'):''))});
  function tap(i){if(held<0)held=i;else{[order[held],order[i]]=[order[i],order[held]];held=-1}draw();if(order.every((v,k)=>v===k)){t.right();solved()}}
  draw();return [el('p','',say('Fix the picture! Tap two pieces to swap them. A green edge means it fits.','그림을 맞춰 보세요! 조각 두 개를 누르면 자리가 바뀌어요. 초록 테두리는 제자리예요.')),board,status];
 }
 if(kind==='twin'){
  const pairs=others.slice(0,TWIN_PAIRS[roomIndex]);
  return [el('p','',say('Every picture has a twin, except one. Tap the one with no twin!','모두 똑같은 짝이 있는데 하나만 짝이 없어요. 짝이 없는 그림을 누르세요!')),choose(mix([...pairs,...pairs,place],r),roomIndex<2?92:78),status];
 }
 if(kind==='map'){
  const [cols,rows,steps]=MAP[roomIndex],{path,arrows}=mapPath(cols,rows,steps,r),cells=[...Array(cols*rows).keys()],board=el('div','clueMap'),end=path.at(-1),free=mix(cells.filter(c=>!path.includes(c)),r),at=new Map([[end,place]]);
  // Middle cells of the path stay as plain stones, so only the pictures can be the answer.
  free.forEach((c,i)=>{if(others[i])at.set(c,others[i])});board.style.gridTemplateColumns='repeat('+cols+',minmax(0,72px))';let tries=0;const nodes=[];
  for(const c of cells){const where=say('row '+(Math.floor(c/cols)+1)+', column '+(c%cols+1),(Math.floor(c/cols)+1)+'째 줄, '+(c%cols+1)+'째 칸');let n;
   if(at.has(c)){const p=at.get(c);n=pic(p,60,()=>{if(c===end){t.right();solved();return}tries++;for(let i=1;i<=Math.min(tries,steps-1);i++){nodes[path[i]].classList.add('walked');nodes[path[i]].textContent=i}fail(n,'Not there. Start at Pip and take one step for each arrow.','거기가 아니에요. 핍에서 출발해 화살표마다 한 칸씩 가세요.')},'mapCell');n.setAttribute('aria-label',name(p)+', '+where)}
   else{n=el('span','mapCell stone');n.setAttribute('role','img');n.setAttribute('aria-label',(c===path[0]?say('Pip starts here','핍이 여기서 출발해요'):say('Stone','돌'))+', '+where);if(c===path[0]){n.classList.add('start');const i=el('img');i.src='assets/pip-mouse.webp';i.alt='';n.append(i)}}
   nodes.push(n);board.append(n)}
  const words={'→':['right','오른쪽'],'←':['left','왼쪽'],'↑':['up','위'],'↓':['down','아래']},line=el('div','arrowLine');line.setAttribute('role','img');line.setAttribute('aria-label',arrows.map(a=>say(...words[a])).join(', '));arrows.forEach(a=>line.append(el('span','',a)));
  return [el('p','',say('Start at Pip. Follow the arrows. Where do you stop?','핍에서 출발해 화살표를 따라가세요. 어디에 도착하나요?')),line,board,status];
 }
 if(kind==='code'){
  const answer=word(place),key=codeFor(answer,CODE_SPARE[roomIndex],r),sign=l=>key.find(k=>k.letter===l).sign;let i=0;
  const top=el('div','codeRow'),tiles=el('div','codeRow'),spots=[...answer].map(l=>{const s=el('span','signSpot'),b=el('b','','_');s.append(sign(l),b);top.append(s);return b}),mark=()=>spots.forEach((b,n)=>b.parentElement.classList.toggle('now',n===i));mark();
  top.setAttribute('role','group');top.setAttribute('aria-label',say('Secret word','비밀 단어'));
  for(const k of key){const b=button('',()=>{if(k.letter===answer[i]){spots[i].textContent=k.letter;i++;mark();status.textContent='';if(i===answer.length){t.right();solved()}}else fail(b,'Find the letter with this sign: '+sign(answer[i]),'이 모양이 있는 글자를 찾으세요: '+sign(answer[i]))},'codeTile signTile');b.append(el('small','',k.sign),k.letter);b.setAttribute('aria-label',k.sign+' '+k.letter);tiles.append(b)}
  return [el('p','',say('It’s a secret code! Match each sign to its letter.','비밀 암호예요! 모양과 같은 글자를 차례로 누르세요.')),top,tiles,status];
 }
 const text=placeRiddles[t.art][place.id].slice(1),help=el('div');
 const hint=button(say('Show three pictures','그림 세 개 보기'),()=>{hint.remove();help.append(choose(mix([place,...others.slice(0,2)],r),96));help.querySelector('button').focus()});help.append(hint);
 return [el('p','',say('What am I?','나는 무엇일까요?')),el('p','riddle',say(...text)),t.hear(...text),help,status];
}
