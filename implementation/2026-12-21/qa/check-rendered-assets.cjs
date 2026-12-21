const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..');
const garden=path.join(root,'games/little-word-garden/.sites-checkout/dist');
const images=[];class El{constructor(tag='span'){this.tagName=tag.toUpperCase();this.children=[];this.classList={add(){}};this.style={}}replaceChildren(){this.children=[]}append(n){this.children.push(n)}setAttribute(){}set src(s){this._src=s;images.push(s)}}
const g={localStorage:{getItem:()=>null},document:{addEventListener(){},createElement:tag=>new El(tag)},skillOptions:{syllables:[1,2,3,4]},fisherYates:a=>a.slice().reverse()};vm.createContext(g);
for(const f of ['compound-crops.js','compound-words.js'])vm.runInContext(fs.readFileSync(path.join(garden,'assets',f),'utf8'),g);
const questions=vm.runInContext('compoundQuestionRows()',g);for(const q of questions){g.host=new El();g.q=q;vm.runInContext('renderCompoundPictures(host,q)',g)}
assert(images.length>40);for(const src of images){assert(src.endsWith('.webp'),src);assert(fs.existsSync(path.join(garden,src)),src)}
const hub=path.join(root,'games/moons-game-corner/.sites-checkout/dist');
const m={MQArt:{environment:()=>'',portrait:()=>'',player:()=>''},home(){},S:{expansion:{backgrounds:{}}}};m.window=m;vm.createContext(m);vm.runInContext(fs.readFileSync(path.join(hub,'mathquest/painted-art.js'),'utf8'),m);
const graphics=[];for(let i=0;i<8;i++)graphics.push(m.MQArt.environment(i));for(let i=-1;i<7;i++)graphics.push(m.MQArt.portrait(i));graphics.push(m.MQArt.player());
let hrefs=[];for(const svg of graphics)for(const [,href]of svg.matchAll(/<image href="([^"]+)"/g)){hrefs.push(href);assert(href.endsWith('.webp'));assert(fs.existsSync(path.join(hub,href)),href)}
assert(hrefs.length===16);for(const file of [...new Set([...images.map(p=>path.join(garden,p)),...hrefs.map(p=>path.join(hub,p))])]){const b=fs.readFileSync(file);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP')}
console.log(`PASS: actual DOM rendering of ${questions.length} compounds generated ${images.length} existing WebP image paths; all8 MathQuest environments and8 character/player sprites reference existing WebP assets.`);
