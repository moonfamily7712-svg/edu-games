const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),'/usr/lib/node_modules','/usr/local/lib/node_modules']}));
const url=process.argv[2];
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
 const out=[];
 for(const vp of [{width:360,height:640},{width:1366,height:768}]){
  const page=await browser.newPage({viewport:vp});const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const requests=[];page.on('request',r=>requests.push(r.url()));
  await page.addInitScript(()=>{window.__tracks=[];const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async c=>{const s=await g(c);window.__tracks.push(...s.getTracks());return s};
   localStorage.setItem('catcher-settings',JSON.stringify({media:{cat:{audio:'https://example.invalid/x.mp3',picture:'x" onerror="window.__xss=1'}},characterImage:'https://example.invalid/c.png'}));});
  await page.goto(url);
  await page.click('[data-mode="untimed"]');await page.waitForTimeout(300);
  const playing=await page.evaluate(()=>({target, picHTML:document.querySelector('#picture').innerHTML}));
  await page.click('#home');await page.click('#leave').catch(()=>{});
  await page.click('#teacher');await page.fill('#pinEntry','1234');await page.click('#unlock');
  await page.selectOption('#mediaWord','cat');
  await page.click('#recordAudio');await page.waitForTimeout(800);
  const live1=await page.evaluate(()=>window.__tracks.map(t=>t.readyState));
  await page.keyboard.press('Escape');await page.waitForTimeout(400);
  const afterEsc=await page.evaluate(()=>({tracks:window.__tracks.map(t=>t.readyState),open:document.querySelector('#modal').open,media:JSON.parse(localStorage.getItem('catcher-settings')).media}));
  // record + review + save path
  await page.click('#teacher');await page.fill('#pinEntry','1234');await page.click('#unlock');await page.selectOption('#mediaWord','hat');
  const before=await page.evaluate(()=>window.__tracks.length);
  await page.evaluate(()=>{const b=document.querySelector('#recordAudio');b.click();b.click();});await page.waitForTimeout(900);
  const gumCalls=await page.evaluate(n=>window.__tracks.length-n,before);
  await page.click('#recordAudio');await page.waitForTimeout(700);
  const status0=await page.textContent('#mediaStatus');await page.click('#saveAudio');const statusUnchecked=await page.textContent('#mediaStatus');
  await page.check('#audioReviewed');await page.click('#saveAudio');const status2=await page.textContent('#mediaStatus');const status1={gumCalls,status0,statusUnchecked};
  await page.click('#recordSound');await page.waitForTimeout(500);await page.click('#closeModal');await page.waitForTimeout(400);
  const saved=await page.evaluate(()=>{const m=JSON.parse(localStorage.getItem('catcher-settings')).media;return Object.fromEntries(Object.entries(m).map(([k,v])=>[k,Object.keys(v).map(x=>x+':'+String(v[x]).slice(0,30))]))});
  const tracksEnd=await page.evaluate(()=>window.__tracks.map(t=>t.readyState));
  out.push({vp,errors,xss:await page.evaluate(()=>window.__xss||null),playing,live1,afterEsc,status1,status2,saved,tracksEnd,external:requests.filter(u=>!u.startsWith(url.replace(/index\.html$/,''))&&!u.startsWith('data:'))});
  await page.close();
 }
 console.log(JSON.stringify(out,null,1));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
