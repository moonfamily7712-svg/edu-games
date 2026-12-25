// Every game copy of teacher-auth.js must equal studio/shared/teacher-auth.js, and the hub's
// bundled Letter Catcher, Sentence Bridge, Word Garden and Story Builder must equal their standalone dists byte for byte.
// The whole site is published from the hub's dist, so nothing in it may link to the old separate sites.
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..','..','..'),games=path.join(root,'games');
const shared=fs.readFileSync(path.join(root,'studio/shared/teacher-auth.js'));
function walk(d,out=[]){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory()){if(e.name!=='node_modules')walk(p,out)}else out.push(p)}return out}
const copies=walk(games).filter(p=>path.basename(p)==='teacher-auth.js');
assert.ok(copies.length>=9,'expected teacher-auth.js in every game, found '+copies.length);
for(const c of copies)assert.ok(fs.readFileSync(c).equals(shared),'out of sync: '+path.relative(root,c));
for(const [a,b] of [['little-letter-catcher/.sites-checkout/dist','moons-game-corner/.sites-checkout/dist/letter-catcher'],['sentence-bridge/.sites-checkout/dist','moons-game-corner/.sites-checkout/dist/sentence-bridge'],['little-word-garden/.sites-checkout/dist','moons-game-corner/.sites-checkout/dist/word-garden'],['silly-story-builder/.sites-checkout/dist','moons-game-corner/.sites-checkout/dist/story-builder']]){
 const A=path.join(games,a),B=path.join(games,b),fa=walk(A).map(p=>path.relative(A,p)).sort(),fb=walk(B).map(p=>path.relative(B,p)).sort();
 assert.deepStrictEqual(fa,fb,'file lists differ: '+b);for(const f of fa)assert.ok(fs.readFileSync(path.join(A,f)).equals(fs.readFileSync(path.join(B,f))),'differs: '+b+'/'+f)}
const hub=path.join(games,'moons-game-corner/.sites-checkout/dist');for(const f of walk(hub))if(/\.(html|m?js|css|json)$/.test(f))assert.ok(!/chatgpt\.site/.test(fs.readFileSync(f,'utf8')),'links to an old site: '+path.relative(hub,f));
assert.match(fs.readFileSync(path.join(hub,'index.html'),'utf8'),/href="\/word-garden\/"[\s\S]*href="\/story-builder\/"/);
console.log('PASS shared teacher-auth copies ('+copies.length+') and bundled games in sync');
