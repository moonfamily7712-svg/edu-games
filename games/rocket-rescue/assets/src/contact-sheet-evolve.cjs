// Renders the 24 aliens. Usage: node contact-sheet-evolve.cjs OUT_DIR   (needs Playwright)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), out = process.argv[2] || '.';
const sprites = rd('sprites.svg') + rd('evolve-sprites.svg');
const helper = `window.art=(id,w,cls='')=>{const s=document.getElementById(id),e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox',s.getAttribute('viewBox'));e.setAttribute('class',cls);e.style.cssText='width:'+w+'px;height:'+w*1.125+'px;overflow:visible;display:block';s.childNodes.forEach(n=>e.append(n.cloneNode(true)));return e};
window.sheet=(w,cls,fams=[1,2,3,4],box)=>{const m=document.getElementById('m');m.style.gridTemplateColumns='repeat(6,'+w+'px)';for(const f of fams)for(let s=1;s<7;s++){const e=art('alien-'+f+(s>1?'-s'+s:''),w,cls);if(box)e.style.outline='1px solid #ffffff55';m.append(e)}};`;
const pages = { all: [`sheet(200,'')`], happy: [`sheet(200,'is-happy')`], silhouettes: [`sheet(200,'is-shape')`, '#FFF4DE'], small48: [`sheet(48,'');m.style.zoom=1`], 'small48-shape': [`sheet(48,'is-shape')`, '#FFF4DE'], paper: [`sheet(200,'')`, '#FFF4DE'], motion: [`document.documentElement.dataset.motion='full';sheet(200,'is-happy')`] };
for (const f of [1, 2, 3, 4]) pages['family' + f] = [`sheet(330,'',[${f}],1)`];
(async () => { const b = await chromium.launch();
  for (const [k, [js, bg]] of Object.entries(pages)) { const p = await b.newPage({ viewport: { width: 400, height: 300 }, deviceScaleFactor: /small/.test(k) ? 2 : 1 }); p.on('pageerror', e => console.log(k, e.message));
    await p.setContent(`<body style="margin:0;width:max-content;background:${bg || '#1B4F50'}">${sprites}<div id="m" style="display:grid;gap:16px;padding:16px"></div><script>${helper}${js}</script></body>`);
    if (k === 'motion') await p.waitForTimeout(400);
    await (await p.$('body')).screenshot({ path: path.join(out, k + '.png') });
    if (k === 'all' || k === 'happy') console.log(k, 'outside canvas:', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#m svg')].flatMap((e, i) => { const r = e.getBoundingClientRect(), k = r.width / 160; let o = [0, 0, 0, 0];
      e.querySelectorAll('path,circle,ellipse').forEach(q => { if (q.closest('.lid,.ev-glow,[clip-path]') || !q.getClientRects().length) return; const b = q.getBoundingClientRect(), h = q.getAttribute('stroke') ? (+q.getAttribute('stroke-width') || 0) / 2 : 0;
        [r.left - b.left, r.top - b.top, b.right - r.right, b.bottom - r.bottom].forEach((v, j) => { o[j] = Math.max(o[j], v / k + h); }); });
      return o.some(v => v > 0) ? [(i / 6 | 0) + 1 + '-' + (i % 6 + 1) + ' LTRB ' + o.map(v => v.toFixed(1))] : []; }))));
    await p.close(); }
  await b.close(); })();
