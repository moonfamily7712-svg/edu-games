// Plays the start of Hot Cross Buns with the Orca screen reader in Firefox and prints what Orca says. Start it with orca.sh.
const {Builder,By,Key}=require('selenium-webdriver'),FF=require('selenium-webdriver/firefox'),fs=require('fs'),cp=require('child_process');
const log=()=>{try{return fs.readFileSync(process.env.ORCA_LOG,'utf8')}catch{return ''}};let at=0;
const said=()=>{const s=log(),x=s.slice(at);at=s.length;return [...x.matchAll(/SPEECH OUTPUT: '([^\n]*?)' \{/g)].map(m=>m[1]).filter(Boolean)};
(async()=>{const o=new FF.Options().setBinary(process.env.FIREFOX).setPreference('accessibility.force_disabled',-1);
 const d=await new Builder().forBrowser('firefox').setFirefoxOptions(o).setFirefoxService(new FF.ServiceBuilder(process.env.GECKODRIVER)).build();
 const key=async(k,ms=900)=>{cp.execSync('xdotool key '+k);await d.sleep(ms);console.log('  ['+k+']',JSON.stringify(said()))};const js=(s,...a)=>d.executeScript('return window.eval(arguments[0])',`(function(){${s}}).apply(null,${JSON.stringify(a)})`);
 const step=async(n,f)=>{console.log('#',n);await f();await d.sleep(1100);console.log('  heard',JSON.stringify(said()))};
 const lang=process.env.L||'en';
 await step('open page',async()=>{await d.get(process.env.U+'/piano-band/credits.html');await js("localStorage.setItem('moon-piano-parade-v1',JSON.stringify({band:{lang:arguments[0]}}))",lang);await d.get(process.env.U+'/piano-band/');await d.sleep(2500)});
 for(const k of ['Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab'])await key(k,700);
 await step('start Learn, Hot Cross Buns',async()=>{await js(`document.querySelector('[data-song="hot-cross"][data-mode="learn"]').focus()`);await d.sleep(600);cp.execSync('xdotool key Return');await d.sleep(4000)});
 if(process.env.FM){cp.execSync('xdotool keydown Insert key a keyup Insert');await d.sleep(1200);console.log('  [Orca+A]',JSON.stringify(said()))}
 for(let i=0;i<4;i++){const s=await js('return {phase,m:E.pending(game)&&E.pending(game).m,code:E.pending(game)&&keys.get(E.pending(game).m).code,fb:document.getElementById("feedback").textContent}');console.log('  screen:',JSON.stringify(s));await key(s.code.replace(/^(Key|Digit)/,'').toLowerCase().replace('semicolon','semicolon'),1500)}
 console.log('hits',await js('return game.notes.filter(n=>n.hit).length'));
 await js("document.querySelector('.key').focus()");await d.sleep(900);console.log('  key focus',JSON.stringify(said()));await key('Tab');await key('Return',1500);await key('Escape',1500);await key('Tab');await key('Tab');await key('Return',1500);console.log(JSON.stringify(await js('return [state,document.activeElement.id,game.notes.filter(n=>n.hit).length,game.extra]')));
 await d.quit()})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
