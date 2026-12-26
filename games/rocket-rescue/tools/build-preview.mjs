// Makes dist-preview/rocket-rescue.html: one self-contained file with no external requests.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const at = p => new URL('../' + p, import.meta.url), read = p => readFileSync(at(p), 'utf8');
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('Not found in index.html: ' + a); return s.split(a).join(b); }; // plain text, so "$&" in code is safe
let html = read('build/index.html');
for (const sheet of ['style', 'lessons', 'sling', 'angles', 'doors', 'crystals', 'castle', 'dock', 'dock-moves', 'dock-pattern', 'evolve']) html = swap(html, `<link rel="stylesheet" href="css/${sheet}.css">`, `<style>\n${read(`build/css/${sheet}.css`)}</style>`);
html = swap(html, '<div id="sprites" aria-hidden="true"></div>', `<div id="sprites" aria-hidden="true">${read('build/sprites.svg')}</div>`);
const content = JSON.parse(read('build/content.json'));
const inline = (id, path) => `<script type="application/json" id="${id}">${JSON.stringify(JSON.parse(read(path))).replace(/</g, '\\u003c')}</script>\n`;
const data = inline('rr-content', 'build/content.json') + inline('rr-korean', 'build/content.ko.json')
  + content.planets.filter(p => p.status === 'lessons').map(p => inline('rr-lessons-' + p.unit, `build/lessons/${p.unit}.json`)).join('');
for (const [tag, src] of [...html.matchAll(/<script src="([^"]+)"><\/script>/g)]) {
  const js = read('build/' + src); if (/<\/script/i.test(js)) throw new Error('Closing script tag inside ' + src);
  html = swap(html, tag, `<script>\n${js}</script>`);
}
html = swap(html, '<script>RR.start();</script>', data + '<script>RR.start();</script>');
mkdirSync(at('dist-preview/'), { recursive: true }); writeFileSync(at('dist-preview/rocket-rescue.html'), html);
console.log('dist-preview/rocket-rescue.html', Buffer.byteLength(html), 'bytes');
