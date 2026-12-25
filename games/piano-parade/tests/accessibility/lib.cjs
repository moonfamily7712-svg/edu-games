// Shared helpers: serves dist on a random localhost port and opens pages in Chromium.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'../../../moons-game-corner/.sites-checkout/dist');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg'};
const server=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(e?'':d)})});
exports.root=root;
exports.start=async()=>{await new Promise(k=>server.listen(0,'127.0.0.1',k));const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 return {base,browser,async open({url='/piano-band/',band={},...o}={}){const c=await browser.newContext({viewport:{width:1280,height:800},...o});const p=await c.newPage();
  await p.route(u=>!u.href.startsWith(base)&&!u.href.startsWith('data:'),r=>r.abort());
  await p.addInitScript(b=>{if(!localStorage.getItem('moon-piano-parade-v1'))localStorage.setItem('moon-piano-parade-v1',JSON.stringify({best:{},band:b}))},band);await p.goto(base+url,{waitUntil:'load'});return p},
  async stop(){await browser.close();server.close()}}};
exports.go=async(p,id,m)=>{await p.click(`[data-song="${id}"][data-mode="${m}"]`);await p.waitForFunction(()=>state==='on')};
