// Every game copy of teacher-auth.js must equal studio/shared/teacher-auth.js, and the hub's
// bundled Letter Catcher / Sentence Bridge must equal their standalone dists byte for byte.
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..','..','..'),games=path.join(root,'games');
const shared=fs.readFileSync(path.join(root,'studio/shared/teacher-auth.js'));
function walk(d,out=[]){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory()){if(e.name!=='node_modules')walk(p,out)}else out.push(p)}return out}
const copies=walk(games).filter(p=>path.basename(p)==='teacher-auth.js');
assert.ok(copies.length>=9,'expected teacher-auth.js in every game, found '+copies.length);
for(const c of copies)assert.ok(fs.readFileSync(c).equals(shared),'out of sync: '+path.relative(root,c));
for(const [a,b] of [['little-letter-catcher/.sites-checkout/dist','moons-game-corner/.sites-checkout/dist/letter-catcher'],['sentence-bridge/.sites-checkout/dist','moons-game-corner/.sites-checkout/dist/sentence-bridge']]){
 const A=path.join(games,a),B=path.join(games,b),fa=walk(A).map(p=>path.relative(A,p)).sort(),fb=walk(B).map(p=>path.relative(B,p)).sort();
 assert.deepStrictEqual(fa,fb,'file lists differ: '+b);for(const f of fa)assert.ok(fs.readFileSync(path.join(A,f)).equals(fs.readFileSync(path.join(B,f))),'differs: '+b+'/'+f)}
console.log('PASS shared teacher-auth copies ('+copies.length+') and bundled games in sync');
