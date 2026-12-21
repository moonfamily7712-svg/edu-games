const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync('games/silly-story-builder/.sites-checkout/dist/index.html','utf8');
const fn=html.match(/function source\(\)\{.*?\}function storyHTML/s)[0].replace(/function storyHTML$/,'');
for(const adjective of ['honest','useful']){
 const c={words:{adjective,animal:'penguin'},current:()=>({text:'A visitor brought a {adjective} {animal}.'})};vm.createContext(c);vm.runInContext(fn,c);console.log(adjective+': '+vm.runInContext('source().replace(/\\{(\\w+)\\}/g,(m,k)=>words[k]||m)',c));
}
const txt=fs.readFileSync('games/silly-story-builder/.sites-checkout/dist/stories.js','utf8');
const stories=JSON.parse(txt.slice(txt.indexOf('{'),txt.lastIndexOf('}')+1));
for(const [level,themes] of Object.entries(stories)){
 const all=Object.values(themes).flat();
 const counts=all.map(x=>x.sentences.length);console.log(level+': '+all.length+' plots; '+Math.min(...counts)+'–'+Math.max(...counts)+' sentences');
}
const bank=JSON.parse(fs.readFileSync('games/sentence-bridge/.sites-checkout/dist/bank.json','utf8'));
console.log('Bridge rows '+bank.length+'; distinct hints '+new Set(bank.map(x=>x.hint)).size);
