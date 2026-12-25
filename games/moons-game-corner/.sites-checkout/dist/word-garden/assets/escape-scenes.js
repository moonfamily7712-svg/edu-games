'use strict';
/* Places to search in each room. Units are the painting's own 1400 x 653 grid.
   Painted places: box [left, top, width, height] on the back wall.
   Standing objects: sprite, x (centre), z (distance in front of the wall) and w (width).
   Each place has a name and a clue sentence in English and Korean. */
// room: [where the wall meets the floor, eye height]. tools/build-room-depth.py reads this line.
const roomDepth={"potting":[452,240],"kitchen":[500,255],"library":[400,230],"moon":[385,215],"garden":[408,285]};
const roomPlaces={
 potting:{gate:{x:1255,z:40,w:190},places:[
  {id:'barrel',box:[95,325,122,142],name:['Barrel','나무통'],clue:['Look behind the barrel.','나무통 뒤를 찾아보세요.']},
  {id:'flowers',box:[205,258,165,195],name:['Pink flowers','분홍 꽃'],clue:['Look in the pink flowers.','분홍 꽃 속을 찾아보세요.']},
  {id:'can',box:[508,256,128,92],name:['Watering can','물뿌리개'],clue:['Look inside the watering can.','물뿌리개 안을 찾아보세요.']},
  {id:'herbs',box:[772,72,180,134],name:['Hanging herbs','매달린 허브'],clue:['Look behind the hanging herbs.','매달린 허브 뒤를 찾아보세요.']},
  {id:'jars',box:[1026,166,104,60],name:['Seed jars','씨앗 병'],clue:['Look at the seed jars.','씨앗 병을 살펴보세요.']},
  {id:'tray',box:[745,258,232,90],name:['Little plants','새싹 상자'],clue:['Look under the little plants.','새싹 상자 밑을 찾아보세요.']},
  {id:'woven',box:[750,368,94,60],name:['Small basket','작은 바구니'],clue:['Look in the small basket under the table.','탁자 밑 작은 바구니를 찾아보세요.']},
  {id:'box',sprite:'box',x:420,z:330,w:125,name:['Box','상자'],clue:['Look inside the box.','상자 안을 찾아보세요.']},
  {id:'plant',sprite:'plant',x:1080,z:300,w:120,name:['Potted plant','화분'],clue:['Look behind the potted plant.','화분 뒤를 찾아보세요.']},
  {id:'basket',sprite:'basket',x:600,z:380,w:120,name:['Big basket','큰 바구니'],clue:['Look inside the big basket.','큰 바구니 안을 찾아보세요.']}]},
 kitchen:{gate:{x:1265,z:25,w:200},places:[
  {id:'cupboard',box:[64,55,92,168],name:['Blue cupboard','파란 찬장'],clue:['Open the blue cupboard.','파란 찬장을 열어 보세요.']},
  {id:'kettle',box:[414,278,76,60],name:['Kettle','주전자'],clue:['Look inside the kettle.','주전자 안을 찾아보세요.']},
  {id:'pans',box:[512,198,122,108],name:['Hanging pans','걸려 있는 냄비'],clue:['Look behind the hanging pans.','걸려 있는 냄비 뒤를 찾아보세요.']},
  {id:'oven',box:[345,385,188,112],name:['Oven','오븐'],clue:['Look inside the oven.','오븐 안을 찾아보세요.']},
  {id:'jars',box:[652,34,122,70],name:['Jars on the shelf','선반 위의 병'],clue:['Look at the jars on the shelf.','선반 위의 병을 살펴보세요.']},
  {id:'curtain',box:[812,55,110,240],name:['Yellow curtain','노란 커튼'],clue:['Look behind the yellow curtain.','노란 커튼 뒤를 찾아보세요.']},
  {id:'fruit',box:[826,280,90,64],name:['Fruit bowl','과일 그릇'],clue:['Look in the fruit bowl.','과일 그릇 안을 찾아보세요.']},
  {id:'jug',box:[964,226,88,118],name:['Flower jug','꽃병'],clue:['Look behind the flower jug.','꽃병 뒤를 찾아보세요.']},
  {id:'pot',sprite:'pot',x:560,z:270,w:125,name:['Big pot','큰 냄비'],clue:['Look inside the big pot.','큰 냄비 안을 찾아보세요.']},
  {id:'basket',sprite:'basket',x:1040,z:290,w:120,name:['Basket','바구니'],clue:['Look inside the basket.','바구니 안을 찾아보세요.']},
  {id:'cup',sprite:'cup',x:240,z:260,w:105,name:['Teacup','찻잔'],clue:['Look inside the teacup.','찻잔 안을 찾아보세요.']}]},
 library:{gate:{x:1215,z:150,w:180},places:[
  {id:'ladder',box:[168,186,134,220],name:['Ladder','사다리'],clue:['Look behind the ladder.','사다리 뒤를 찾아보세요.']},
  {id:'globe',box:[816,226,86,96],name:['Globe','지구본'],clue:['Look behind the globe.','지구본 뒤를 찾아보세요.']},
  {id:'redbooks',box:[886,286,74,36],name:['Red books','빨간 책'],clue:['Look under the red books.','빨간 책 밑을 찾아보세요.']},
  {id:'lantern',box:[240,14,72,112],name:['Yellow lamp','노란 등불'],clue:['Look at the yellow lamp by the leaves.','나뭇잎 옆 노란 등불을 살펴보세요.']},
  {id:'cloud',box:[540,248,106,46],name:['Low cloud','낮은 구름'],clue:['Look behind the low cloud.','낮게 뜬 구름 뒤를 찾아보세요.']},
  {id:'desk',box:[720,318,264,84],name:['Round desk','둥근 책상'],clue:['Look under the round desk.','둥근 책상 밑을 찾아보세요.']},
  {id:'stairs',box:[395,333,215,52],name:['Steps','계단'],clue:['Look on the steps.','계단 위를 찾아보세요.']},
  {id:'bigbook',sprite:'redbook',x:470,z:380,w:125,name:['Giant book','커다란 책'],clue:['Look inside the giant book.','커다란 책 속을 찾아보세요.']},
  {id:'box',sprite:'box',x:1010,z:430,w:115,name:['Box','상자'],clue:['Look inside the box.','상자 안을 찾아보세요.']},
  {id:'star',sprite:'star',x:700,z:450,w:95,name:['Gold star','금색 별'],clue:['Look behind the gold star.','금색 별 뒤를 찾아보세요.']},
  {id:'plant',sprite:'plant',x:220,z:400,w:110,name:['Potted plant','화분'],clue:['Look behind the potted plant.','화분 뒤를 찾아보세요.']}]},
 moon:{gate:{x:1225,z:60,w:180},places:[
  {id:'picture',box:[302,62,78,124],name:['Star picture','별 그림'],clue:['Look behind the star picture.','별 그림 뒤를 찾아보세요.']},
  {id:'lamp',box:[226,243,82,96],name:['Yellow lamp','노란 램프'],clue:['Look under the yellow lamp.','노란 램프 밑을 찾아보세요.']},
  {id:'drawers',box:[168,334,168,90],name:['Drawers','서랍'],clue:['Open the drawers.','서랍을 열어 보세요.']},
  {id:'bed',box:[342,280,312,132],name:['Bed','침대'],clue:['Look under the bed.','침대 밑을 찾아보세요.']},
  {id:'curtain',box:[792,38,128,320],name:['Purple curtain','보라색 커튼'],clue:['Look behind the purple curtain.','보라색 커튼 뒤를 찾아보세요.']},
  {id:'lantern',box:[868,248,54,82],name:['Little lantern','작은 등불'],clue:['Look behind the little lantern.','작은 등불 뒤를 찾아보세요.']},
  {id:'telescope',box:[984,218,100,168],name:['Telescope','망원경'],clue:['Look through the telescope.','망원경을 들여다보세요.']},
  {id:'shelf',box:[55,35,168,150],name:['Bookshelf','책꽂이'],clue:['Look on the bookshelf.','책꽂이를 살펴보세요.']},
  {id:'ball',sprite:'ball',x:460,z:400,w:105,name:['Ball','공'],clue:['Look behind the ball.','공 뒤를 찾아보세요.']},
  {id:'box',sprite:'box',x:950,z:430,w:115,name:['Toy box','장난감 상자'],clue:['Look inside the toy box.','장난감 상자 안을 찾아보세요.']},
  {id:'coat',sprite:'coat',x:700,z:360,w:120,name:['Blue coat','파란 코트'],clue:['Look under the blue coat.','파란 코트 밑을 찾아보세요.']}]},
 garden:{gate:{x:1215,z:60,w:190},places:[
  {id:'bushes',box:[332,322,118,74],name:['Little bush','작은 덤불'],clue:['Look behind the little bush at the fence.','울타리 옆 작은 덤불 뒤를 찾아보세요.']},
  {id:'bigbush',box:[892,310,170,82],name:['Big bush','큰 덤불'],clue:['Look behind the big bush at the fence.','울타리 옆 큰 덤불 뒤를 찾아보세요.']},
  {id:'tree',sprite:'tree',x:190,z:110,w:270,name:['Tree','나무'],clue:['Look behind the tree.','나무 뒤를 찾아보세요.']},
  {id:'house',sprite:'house',x:790,z:60,w:200,name:['Little house','작은 집'],clue:['Look inside the little house.','작은 집 안을 찾아보세요.']},
  {id:'flower',sprite:'flower',x:560,z:260,w:105,name:['Pink flower','분홍 꽃'],clue:['Look behind the pink flower.','분홍 꽃 뒤를 찾아보세요.']},
  {id:'sand',sprite:'sand',x:950,z:330,w:140,name:['Sand pile','모래 더미'],clue:['Dig in the sand.','모래를 파 보세요.']},
  {id:'basket',sprite:'basket',x:390,z:420,w:115,name:['Basket','바구니'],clue:['Look inside the basket.','바구니 안을 찾아보세요.']},
  {id:'ball',sprite:'ball',x:700,z:480,w:90,name:['Ball','공'],clue:['Look behind the ball.','공 뒤를 찾아보세요.']},
  {id:'pot',sprite:'pot',x:1100,z:450,w:105,name:['Big pot','큰 냄비'],clue:['Look inside the big pot.','큰 냄비 안을 찾아보세요.']},
  {id:'plant',sprite:'plant',x:230,z:380,w:105,name:['Potted plant','화분'],clue:['Look behind the potted plant.','화분 뒤를 찾아보세요.']}]}
};
/* Pip the detective: who locked the garden? */
// traits: [fur 1 or feathers 0, red striped scarf 1 or blue dotted 0, boots 1 or bare paws 0, cookie 1 or apple 0].
// lost: something the friend dropped earlier. Pip finds it as a misleading clue when that friend is innocent.
// Every friend can be the answer: some order of four clues always leaves 4, 3, 2 and then 1 friend.
const mysteryFriends=[
 {id:'puppy',name:['Puppy','강아지'],lost:{art:'bone',name:['bone','뼈다귀']},traits:[1,1,1,0]},{id:'cat',name:['Cat','고양이'],lost:{art:'yarn',name:['ball of yarn','털실 공']},traits:[1,1,0,1]},{id:'owl',name:['Owl','부엉이'],lost:{art:'book',name:['storybook','이야기책']},traits:[0,0,1,1]},
 {id:'rabbit',name:['Rabbit','토끼'],lost:{art:'rope',name:['jump rope','줄넘기']},traits:[1,1,0,0]},{id:'duck',name:['Duck','오리'],lost:{art:'umbrella',name:['umbrella','우산']},traits:[0,1,1,1]},{id:'fox',name:['Fox','여우'],lost:{art:'kite',name:['kite','연']},traits:[1,0,1,1]}
];
// For each trait, [value 0, value 1]: found = what Pip finds and thinks, cross = who to cross out when the OTHER value was found, has = what a friend has.
const mysteryTraits=[
 [{art:'feather',found:['A feather! The one who locked the garden has feathers.','깃털이에요! 정원을 잠근 친구는 깃털이 있어요.'],cross:['Cross out the friends with feathers.','깃털이 있는 친구를 지우세요.'],has:['has feathers','깃털이 있어요']},
  {art:'fur',found:['Some soft fur! The one who locked the garden has fur.','부드러운 털이에요! 정원을 잠근 친구는 털이 있어요.'],cross:['Cross out the friends with fur.','털이 있는 친구를 지우세요.'],has:['has fur','털이 있어요']}],
 [{art:'bluescarf',found:['A bit of a blue scarf with dots! The one who locked the garden has a blue scarf.','점무늬 파란 목도리 조각이에요! 정원을 잠근 친구는 파란 목도리를 했어요.'],cross:['Cross out the friends with a blue scarf.','파란 목도리를 한 친구를 지우세요.'],has:['has a blue scarf','파란 목도리를 했어요']},
  {art:'redscarf',found:['A bit of a red scarf with stripes! The one who locked the garden has a red scarf.','줄무늬 빨간 목도리 조각이에요! 정원을 잠근 친구는 빨간 목도리를 했어요.'],cross:['Cross out the friends with a red scarf.','빨간 목도리를 한 친구를 지우세요.'],has:['has a red scarf','빨간 목도리를 했어요']}],
 [{art:'paw',found:['Paw prints with toes! The one who locked the garden wears no boots.','발가락이 보이는 발자국이에요! 정원을 잠근 친구는 장화를 안 신었어요.'],cross:['Cross out the friends with no boots.','장화를 안 신은 친구를 지우세요.'],has:['has no boots','장화를 안 신었어요']},
  {art:'bootprint',found:['Boot prints! The one who locked the garden wears boots.','장화 발자국이에요! 정원을 잠근 친구는 장화를 신었어요.'],cross:['Cross out the friends with boots.','장화를 신은 친구를 지우세요.'],has:['has boots','장화를 신었어요']}],
 [{art:'core',found:['An apple core! The one who locked the garden has apples.','먹고 남은 사과예요! 정원을 잠근 친구는 사과를 들고 있어요.'],cross:['Cross out the friends with an apple.','사과를 든 친구를 지우세요.'],has:['has an apple','사과를 들고 있어요']},
  {art:'crumbs',found:['Cookie crumbs! The one who locked the garden has cookies.','쿠키 부스러기예요! 정원을 잠근 친구는 쿠키를 들고 있어요.'],cross:['Cross out the friends with a cookie.','쿠키를 든 친구를 지우세요.'],has:['has a cookie','쿠키를 들고 있어요']}]
];
