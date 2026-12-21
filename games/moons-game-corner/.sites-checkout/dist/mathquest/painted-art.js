/* Visual-only asset upgrade. Mathematical diagrams and gameplay functions are unchanged. */
(function(){
const fallback={environment:MQArt.environment,portrait:MQArt.portrait,player:MQArt.player};
const rootPath='/mathquest/assets/painted/';
const titles=['Dragon’s Treasure','Angle Islands','Clockwork City','Shape Shifter Forest','Mystery Village','Pattern Citadel','Numeria Home Village','Stillheart Chamber'];
const names=['Pip','Ember','Captain Hoot','Cog','Flip','Sherlock Bun','Rune','Hero'];
// Regions inside the two equal-cell environment atlases.
function environment(i=0){if(!Number.isInteger(i)||i<0||i>7)return fallback.environment(0);let sheet=i<4?'worlds-a':'worlds-b',cell=i%4,x=cell%2*768,y=Math.floor(cell/2)*512;return `<svg class="world-illustration painted-environment" viewBox="${x} ${y} 768 512" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${titles[i]}"><image href="${rootPath+sheet}.webp" x="0" y="0" width="1536" height="1024"/></svg>`}
// Explicit source clips prevent neighboring cells from painting into letterboxed viewports.
const cells=[[0,75,380,350],[380,0,390,470],[780,0,380,475],[1175,0,361,470],[0,490,385,510],[386,490,355,510],[750,490,410,510],[1160,475,376,540]];
let spriteSequence=0;
function sprite(i,size=90,extra=''){const [x,y,w,h]=cells[i],pad=14,id='mq-sprite-clip-'+(++spriteSequence);return `<svg class="companion-art painted-character ${extra}" viewBox="${x-pad} ${y-pad} ${w+pad*2} ${h+pad*2}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${names[i]}" style="overflow:hidden;isolation:isolate"><defs><clipPath id="${id}" clipPathUnits="userSpaceOnUse"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${id})"><image href="${rootPath}characters.webp" x="0" y="0" width="1536" height="1024"/></g></svg>`}
function portrait(i,size=90){let n=i+1;if(!Number.isInteger(n)||n<0||n>6)return fallback.portrait(i,size);return sprite(n,size)}
function player(color='#6e9680',costume='traveler'){// Keep existing explicitly selected vector costumes/colors working.
if(color!=='#6e9680'||costume!=='traveler')return fallback.player(color,costume);return sprite(7,90,'painted-player')}
MQArt.environment=environment;MQArt.portrait=portrait;MQArt.player=player;
landscape=function(i=-1){const scene=i<0?6:i;if(scene<6&&S.expansion.backgrounds[scene])return `<img class="uploaded-landscape" src="${S.expansion.backgrounds[scene]}" alt="${esc(W[scene][1])}">`;return environment(scene)};
storyArt=function(index,complete=false){let s=MQ_STORY[index],scene=s.world>=0?s.world:6;if([0,1,26,27,31].includes(index))scene=6;if([29,30].includes(index))scene=7;let companionIndex=scene===6||scene===7?0:s.world+1;return `<div class="story-vector painted-story ${complete?'story-restored':''}">${landscape(scene)}<div class="story-companion">${xCompArt(companionIndex,130)}</div></div>`};
window.MQ_PAINTED_ART={environments:8,characters:8,root:rootPath,cells,titles};
home();
})();
