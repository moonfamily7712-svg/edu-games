// Renders ../sling-sprites.svg to PNG contact sheets, and the mock scene.
// Usage: node contact-sheet-sling.cjs OUT_DIR [PAGE] [SCALE]   (needs Playwright). The mock is OUT_DIR/sling-scene.png.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const svg = read('sprites.svg') + read('lesson-sprites.svg') + read('sling-sprites.svg');
const out = process.argv[2] || '.';
const helper = `const NS='http://www.w3.org/2000/svg';
window.art=(id,w,cls='')=>{const s=document.getElementById(id),e=document.createElementNS(NS,'svg');e.setAttribute('viewBox',s.getAttribute('viewBox'));const b=e.getAttribute('viewBox').split(' ');e.style.width=w+'px';e.style.height=(w*b[3]/b[2])+'px';if(cls)e.setAttribute('class',cls);s.childNodes.forEach(n=>e.append(n.cloneNode(true)));return e};
window.into=(e,sel,id,cls='')=>{const g=document.createElementNS(NS,'g');g.setAttribute('class',cls);document.getElementById(id).childNodes.forEach(n=>g.append(n.cloneNode(true)));e.querySelector(sel).append(g);return e};
window.cap=(e,t)=>{const d=document.createElement('figure');d.append(e);const c=document.createElement('figcaption');c.textContent=t;d.append(c);document.getElementById('m').append(d)};
window.sling=(w,cls,a,shot)=>{const e=art('sling',w,cls);e.style.setProperty('--sl-angle',a);if(shot)into(e,cls==='is-pulled'?'.sl-shot-pulled':'.sl-shot',shot);return e};
// one tower: s = px per block unit; returns a box whose bottom centre is the foot of the tower
window.tower=(s,p,alien,o={})=>{const W=200*s,ps=o.pirate||120,H=(180+ps*1.125)*s,d=document.createElement('div');d.style.cssText='position:absolute;width:'+W+'px;height:'+H+'px';
 const put=(e,x,y)=>{e.style.position='absolute';e.style.left=x*s+'px';e.style.bottom=y*s+'px';d.append(e);return e},b=(k,x,y)=>put(art('block-'+k,document.getElementById('block-'+k).viewBox.baseVal.width*s),x,y);
 put(art('tower-rock',200*s),0,0);b('plank-tin',20,50);put(into(art('cage',120*s),'.cg-slot',alien),40,70);b('cube-tin',10,70);b('cube-tin',150,70);b('post-biscuit',20,110);b('post-biscuit',160,110);b('plank-biscuit',20,190);put(art(p,ps*s),(200-ps)/2,204);return d};
// protractor and shot, drawn plainly in page units: 0 on the right is the inner row
window.board=(W,H,cx,cy,R,o)=>{const e=document.createElementNS(NS,'svg');e.setAttribute('viewBox','0 0 '+W+' '+H);e.style.cssText='position:absolute;left:0;top:0;width:'+W+'px;height:'+H+'px';
 const q=(a,r)=>[(cx+Math.cos(a*Math.PI/180)*r).toFixed(1),(cy-Math.sin(a*Math.PI/180)*r).toFixed(1)],P=(a,r)=>q(a,r).join(' '),f=o.font,ro=R-f*1.8,ri=ro-f*1.6,rw=ri-f*1.15;let t='',lab='';
 for(let a=0;a<=180;a+=5)t+='M'+P(a,R)+'L'+P(a,R-(a%10?f*.5:f*.95));
 for(let a=0;a<=180;a+=10){const L=(r,v,c)=>{const [x,y]=q(a,r),dy=0;lab+='<g transform="translate('+x+' '+(+y+dy)+') rotate('+(90-a)*(a%180?1:0)+') scale('+(v>99?(o.cond||.84):1)+' 1)"><text y="'+f*.36+'" text-anchor="middle" fill="'+c+'" stroke="#17474C" stroke-width="'+f*.42+'" stroke-linejoin="round" paint-order="stroke" style="font:800 '+f+'px system-ui">'+v+'</text></g>'};L(ro,180-a,'#8EDBE0');L(ri,a,'#FFC94A')}
 e.innerHTML='<path d="M'+P(180,R)+'A'+R+' '+R+' 0 0 1 '+P(0,R)+'V'+(cy+f*.8)+'H'+(cx-R)+'Z" fill="#17474C" stroke="#8FB8AF" stroke-width="3" stroke-linejoin="round"/><path d="'+t+'" stroke="#FFF4DE" stroke-width="1.6"/>'
 +(o.mine?'<path d="M'+cx+' '+cy+'L'+P(0,rw)+'A'+rw+' '+rw+' 0 0 0 '+P(o.mine,rw)+'Z" fill="#FF9A82" fill-opacity=".5" stroke="#FF9A82" stroke-width="2"/>':'')
 +'<path d="M'+P(0,R)+'L'+cx+' '+cy+'L'+P(o.angle,o.reach)+'" fill="none" stroke="#FFF4DE" stroke-width="'+o.line+'" stroke-linecap="round" stroke-linejoin="round"/>'
 +(o.mine?'<path d="M'+cx+' '+cy+'L'+P(o.mine,o.far)+'" stroke="#0F3236" stroke-width="'+(o.line+3)+'"/><path d="M'+cx+' '+cy+'L'+P(o.mine,o.far)+'" stroke="#FF9A82" stroke-width="'+o.line+'" stroke-dasharray="11 7"/>':'')+lab;return e};`;
const row = (id, w, states) => states.map(s => `cap(art('${id}',${w},'${s}'),'${s || 'idle'}');`).join('');
const view = `const m=document.getElementById('m');m.style.cssText='position:relative;display:block;padding:0;width:1280px;height:760px;background:#1B4F50;overflow:hidden';
   const view=(x,y,W,H,cx,cy,R,o)=>{const v=document.createElement('div');v.style.cssText='position:absolute;overflow:hidden;border-radius:22px;background:#0F3236;box-shadow:0 0 0 3px #5E9A92;left:'+x+'px;top:'+y+'px;width:'+W+'px;height:'+H+'px';m.append(v);
    const sand=document.createElement('div');sand.style.cssText='position:absolute;left:-10%;width:120%;top:'+(cy+o.sw*.36)+'px;height:400px;border-radius:50% 50% 0 0/60px 60px 0 0;background:#D9B081;border-top:5px solid #FFE9C4';v.append(sand);
    v.append(board(W,H,cx,cy,R,o));const at=(e,px,py,ax,ay)=>{e.style.position='absolute';v.append(e);e.style.left=px-ax+'px';e.style.top=py-ay+'px';return e};
    const a=o.angle*Math.PI/180,tx=cx+Math.cos(a)*o.reach,ty=cy-Math.sin(a)*o.reach,t=tower(o.s,o.p,o.al,{pirate:o.ps});at(t,tx,ty,100*o.s,parseFloat(t.style.height)-130*o.s);
    if(o.mine){const b=o.mine*Math.PI/180,r=at(art('rock',o.rock,'is-hit'),cx+Math.cos(b)*(o.far+o.rock*.42),cy-Math.sin(b)*(o.far+o.rock*.42),o.rock/2,o.rock*.46);}
    const s=sling(o.sw,o.pull?'is-pulled':'',o.arm,o.shot);at(s,cx,cy,o.sw/2,o.sw*110/240);
    const num=document.createElement('b');num.textContent=o.num+'\\u00b0';num.style.cssText='position:absolute;text-align:center;color:#16363A;width:80px;left:'+(cx-40)+'px;top:'+(cy+o.sw*85/240-20)+'px;font:800 '+o.sw*.125+'px/40px system-ui';v.append(num);
    (o.extra||(()=>{}))(at,v);return v};
   const ui=v=>{const p=document.createElement('div');p.style.cssText='position:absolute;inset:0;color:#16363A;font:700 17px/24px system-ui';const btn='position:absolute;border-radius:16px;display:grid;place-items:center;';
     p.innerHTML='<div style="position:absolute;left:12px;right:12px;top:12px;background:#FFF4DE;border-radius:16px;padding:12px 16px;text-align:center">\uac01\ub3c4\ub97c \uc7ac\uc5b4 \ubcf4\uc138\uc694.</div><div style="'+btn+'left:24px;top:556px;width:56px;height:56px;background:#FFF4DE;border:2px solid #5E7F7B;font-size:30px">\u2212</div><div style="'+btn+'left:92px;top:552px;width:176px;height:64px;background:#FFF9EA;border:3px solid #16363A;font:800 34px system-ui">60\u00b0</div><div style="'+btn+'left:280px;top:556px;width:56px;height:56px;background:#FFF4DE;border:2px solid #5E7F7B;font-size:30px">+</div><div style="'+btn+'left:24px;top:630px;width:312px;height:54px;background:#B5332D;color:#fff;border:3px solid #FFF4DE;font:800 20px system-ui;grid-auto-flow:column;gap:10px;justify-content:center"><i></i></div>';
     p.querySelector('i').append(art('icon-sling',26));p.querySelector('i').parentNode.append('\ubc1c\uc0ac');v.append(p)};
   const tag=(at,txt,x,y,bg)=>{const d=document.createElement('span');d.textContent=txt;d.style.cssText='background:'+bg+';color:#16363A;border-radius:12px;padding:1px 8px;font:800 14px/20px system-ui;white-space:nowrap';at(d,x,y,0,0)};`;
const pages = {
  pirates: [1, 2, 3].map(i => row('pirate-' + i, 225, ['', 'is-giggle', 'is-surprised', 'is-floating'])).join('') + [1, 2, 3].map(i => ['', 'is-giggle', 'is-surprised', 'is-floating'].map(s => `cap(art('pirate-${i}',42,'${s}'),'42');`).join('')).join(''),
  captain: row('captain', 390, ['', 'is-giggle', 'is-surprised', 'is-pout', 'is-broom']) + row('captain', 84, ['', 'is-giggle', 'is-surprised', 'is-pout', 'is-broom']),
  props: `cap(sling(260,'',0,'shot-1'),'0');cap(sling(260,'is-pulled',45,'shot-2'),'45 pulled');cap(sling(260,'',120,'shot-3'),'120');cap(sling(260,'is-pulled',90,'shot-1'),'90 pulled');[1,2,3].forEach(i=>cap(art('shot-'+i,120),'shot'));[1,2,3].forEach(i=>cap(art('shot-'+i,24),'24'));
   ['plank','post','cube','roof','barrel'].forEach(k=>['biscuit','tin'].forEach(m=>{const i='block-'+k+'-'+m;cap(art(i,document.getElementById(i).viewBox.baseVal.width*1.5),i)}));cap(art('rubble',220),'rubble');cap(art('tower-rock',220),'tower-rock');cap(art('tower-flag',70),'flag');
   cap(into(art('cage',170),'.cg-slot','alien-1'),'cage');cap(into(art('cage',170,'is-open'),'.cg-slot','alien-4','is-happy'),'is-open');cap(into(art('cage',44),'.cg-slot','alien-2'),'44');cap(art('cloud',200),'cloud');cap(art('cloud',200,'is-thin'),'is-thin');cap(art('rock',130),'rock');cap(art('rock',130,'is-hit'),'is-hit');cap(art('impact-star',120),'impact');
   cap(art('planet-numbers',190),'planet-numbers');cap(art('planet-angles',190),'planet-angles');cap(art('planet-angles',72),'72');['play','hint','map','sling','launch'].forEach(i=>{cap(art('icon-'+i,48),i);cap(art('icon-'+i,24),'24')});`,
  scene: `${view}
   view(24,30,360,700,180,432,167,{font:12.5,line:3.5,angle:120,reach:218,far:192,mine:60,rock:46,s:.29,p:'pirate-1',ps:140,al:'alien-1',sw:140,arm:0,num:60,shot:'shot-1',extra:(at,v)=>{ui(v);tag(at,'60\\u00b0',250,190,'#FF9A82')}});
   view(410,30,846,700,470,508,300,{font:21,line:5,angle:120,reach:392,s:.62,p:'pirate-2',ps:125,al:'alien-3',sw:250,arm:0,num:120,pull:1,shot:'shot-3',extra:(at,v)=>{at(art('tower-rock',165),752,196,82,10);at(art('captain',165),752,122,82,77);at(art('pirate-3',104,'is-floating'),92,300,52,58);at(art('alien-2',84,'is-happy'),150,664,42,84);at(art('alien-4',84,'is-waving'),256,680,42,84);at(art('rocket',84),712,690,42,147)}});`,
  narrow: `${view}
   [[170,206,175],[20,154,175],[135,206,187]].forEach(([a,cx,reach],i)=>view(24+i*400,30,360,700,cx,432,146,{font:12,cond:.75,line:3.5,angle:a,reach:reach+3,s:.28,p:'pirate-'+(i+1),ps:135,al:'alien-'+(i+1),sw:120,arm:0,num:a,shot:'shot-'+(i+1)}));`
};
(async () => { const b = await chromium.launch(), only = process.argv[3];
  for (const [k, js] of Object.entries(pages)) { if (only && only !== k) continue; const p = await b.newPage({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: +process.argv[4] || 1 }); p.on('pageerror', e => console.log(k, e.message));
    await p.setContent(`<html><body style="margin:0;background:#1B4F50;color:#FFF4DE;font:14px system-ui">${svg}<div id="m" style="display:flex;flex-wrap:wrap;gap:20px;padding:20px;align-items:end"></div><style>figure{margin:0;text-align:center}svg{overflow:visible}</style><script>${helper}${js}</script></body></html>`);
    await p.screenshot({ path: path.join(out, (k === 'scene' ? 'sling-scene' : k) + '.png'), fullPage: true }); await p.close(); }
  await b.close(); })();