// Core tests for studio/shared/teacher-auth.js (no DOM). Run: node studio/shared/tests/teacher-auth.test.cjs
const assert=require('assert'),crypto=require('crypto'),path=require('path'),vm=require('vm'),fs=require('fs');
const src=fs.readFileSync(path.join(__dirname,'..','teacher-auth.js'),'utf8');
function mem(){const m=new Map();return{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),_m:m}}
function load(opts={}){const ctx={localStorage:mem(),sessionStorage:mem(),TextEncoder,btoa:s=>Buffer.from(s,'binary').toString('base64'),Date,Math,Promise,Uint8Array,JSON,String,parseInt,Error,console};
 if(!opts.noCrypto)ctx.crypto=crypto.webcrypto;ctx.window=ctx;vm.createContext(ctx);vm.runInContext(src.replace("typeof window !== 'undefined' ? window : globalThis","window"),ctx);return ctx}
(async()=>{
 // sha256 fallback matches node
 const c0=load();for(const s of ['','abc','a'.repeat(55),'a'.repeat(64),'x'.repeat(200)]){assert.strictEqual(Buffer.from(c0.StudioTeacherAuth._sha256(new TextEncoder().encode(s))).toString('hex'),crypto.createHash('sha256').update(s).digest('hex'))}
 for(const noCrypto of [false,true]){
  const c=load({noCrypto}),A=c.StudioTeacherAuth;
  assert.strictEqual(A.isSetUp(),false);
  assert.strictEqual((await A._createLogin('ab','secret1')).error,'idShort');
  assert.strictEqual((await A._createLogin('MsKim','12345')).error,'pwShort');
  const r=await A._createLogin('MsKim','secret1');assert.ok(r.ok&&r.persisted);
  const rec=JSON.parse(c.localStorage.getItem(A._keys.auth));assert.ok(!JSON.stringify(rec).includes('secret1'),'password not stored');assert.strictEqual(rec.alg,noCrypto?'sha256x':'pbkdf2');
  assert.ok(A.isUnlocked());A.lock();assert.ok(!A.isUnlocked());
  assert.ok((await A._verify('mskim','secret1')).ok,'ID case-insensitive');A.lock();
  for(let i=0;i<4;i++)assert.strictEqual((await A._verify('MsKim','wrong')).error,'wrong');
  const w=await A._verify('MsKim','wrong');assert.strictEqual(w.error,'wait');assert.ok(w.seconds>0&&w.seconds<=30);
  assert.strictEqual((await A._verify('MsKim','secret1')).error,'wait','right password still waits during lockout');
  const r2=JSON.parse(c.localStorage.getItem(A._keys.auth));r2.lockUntil=Date.now()-1;c.localStorage.setItem(A._keys.auth,JSON.stringify(r2));
  assert.ok((await A._verify('MsKim','secret1')).ok);
  // next student
  c.localStorage.setItem('progress','1');c.sessionStorage.setItem('progress','2');c.localStorage.setItem('teacher-settings','keep');
  assert.ok(A.nextStudent(['progress']).ok);assert.strictEqual(c.localStorage.getItem('progress'),null);assert.strictEqual(c.sessionStorage.getItem('progress'),null);assert.strictEqual(c.localStorage.getItem('teacher-settings'),'keep');
  c.localStorage.setItem('progress','1');const orig=c.localStorage.removeItem;c.localStorage.removeItem=()=>{throw new Error('denied')};
  const ns=A.nextStudent(['progress']);assert.ok(!ns.ok&&ns.failed.includes('progress'),'honest failure');c.localStorage.removeItem=orig;
  assert.ok(A._resetLogin().ok);assert.ok(!A.isSetUp());
 }
 // denied storage: login still works in-memory for the tab
 const d=load();for(const k of ['localStorage','sessionStorage'])Object.defineProperty(d,k,{get(){throw new Error('SecurityError')}});
 const rd=await d.StudioTeacherAuth._createLogin('teacher','secret1');assert.ok(rd.ok&&!rd.persisted);assert.ok(d.StudioTeacherAuth.isSetUp()&&d.StudioTeacherAuth.isUnlocked());
 console.log('PASS teacher-auth core');
})().catch(e=>{console.error(e);process.exit(1)});
