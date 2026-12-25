// Hand-authored art source for Rocket Rescue. Run: node build-sprites.mjs  -> ../sprites.svg
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const n = v => +v.toFixed(1);
let defs = '', syms = '';
const lg = (id, stops, d = [0, 0, 0, 1]) => { defs += `<linearGradient id="${id}" x1="${d[0]}" y1="${d[1]}" x2="${d[2]}" y2="${d[3]}">${st(stops)}</linearGradient>`; };
const rg = (id, stops, c = [.36, .28, .8]) => { defs += `<radialGradient id="${id}" cx="${c[0]}" cy="${c[1]}" r="${c[2]}">${st(stops)}</radialGradient>`; };
const st = s => s.map((x, i) => { const [c, o, a] = Array.isArray(x) ? x : [x, i / (s.length - 1)]; return `<stop offset="${n2(o)}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`; }).join('');
const n2 = v => +v.toFixed(2);
const clip = (id, inner) => { defs += `<clipPath id="${id}">${inner}</clipPath>`; };
const sym = (id, w, h, body, extra = '') => { syms += `\n<symbol id="${id}" viewBox="0 0 ${w} ${h}"${extra}>${body.replace(/\s*\n\s*/g, '')}</symbol>`; };
const g = (c, inner, a = '') => `<g class="${c}"${a}>${inner}</g>`;
const P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const C = (x, y, r, f, o = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${o}/>`;
const E = (x, y, rx, ry, f, o = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}" ${o}/>`;
const R = (x, y, w, h, r, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
const S = (c, w = 4) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const L = (d, c, w = 4, o = '') => `<path d="${d}" fill="none" ${S(c, w)} ${o}/>`;
const rot = (a, x, y) => `transform="rotate(${a} ${x} ${y})"`;
// smooth curve through points
const curve = (p, close) => {
  const N = p.length, at = i => close ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))];
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < (close ? N : N - 1); i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`; }
  return d + (close ? 'Z' : '');
};
const samp = (p, m) => { const o = []; for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < m; k++) { const t = k / m, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
  o.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3))); } o.push(p[p.length - 1]); return o; };
// tapered limb: points are [x,y,halfWidth]; side -1/1 = where suckers sit
const limb = (pts, fill, line, { side = 1, suck, shade, m = 3, sw = 4, hi } = {}) => {
  const s = samp(pts, m), nor = s.map((q, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l, dx / l, dy / l]; });
  const off = k => s.map((q, i) => [q[0] + nor[i][0] * q[2] * k, q[1] + nor[i][1] * q[2] * k]);
  const e = s[s.length - 1], en = nor[s.length - 1], tip = [e[0] + en[2] * e[2], e[1] + en[3] * e[2]];
  let o = P(curve([...off(1), tip, ...off(-1).reverse()]), fill, S(line, sw));
  if (shade) o += P(curve([...off(side * .9), ...off(side * .3).reverse()]), shade, 'opacity=".55"');
  if (hi) o += L(curve(off(-side * .5).slice(1, -2)), hi, 5, 'opacity=".55"');
  if (suck) { const q = samp(pts, 3); for (let i = 3; i < q.length - 1; i += 2) { const a = q[i - 1], b = q[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), r = q[i][2] * .3; o += C(q[i][0] - dy / l * q[i][2] * .55 * side, q[i][1] + dx / l * q[i][2] * .55 * side, r, suck, S(line, 1.5)); } }
  return o;
};
const fluff = (cx, cy, rx, ry, k, ph = 0) => { const p = [...Array(k)].map((_, i) => { const a = ph + i / k * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  return p.reduce((d, q, i) => { const r = p[(i + 1) % k], l = Math.hypot(r[0] - q[0], r[1] - q[1]) * .56; return d + `A${n(l)} ${n(l)} 0 0 1 ${n(r[0])} ${n(r[1])}`; }, `M${n(p[0][0])} ${n(p[0][1])}`) + 'Z'; };
const star = (cx, cy, r, k = .5, a0 = -90, pts = 5) => 'M' + [...Array(pts * 2)].map((_, i) => { const a = (a0 + i * 180 / pts) * Math.PI / 180, q = i % 2 ? r * k : r; return `${n(cx + Math.cos(a) * q)} ${n(cy + Math.sin(a) * q)}`; }).join('L') + 'Z';
const spark = (x, y, r) => `M${x} ${n(y - r)}Q${x} ${y} ${n(x + r)} ${y}Q${x} ${y} ${x} ${n(y + r)}Q${x} ${y} ${n(x - r)} ${y}Q${x} ${y} ${x} ${n(y - r)}Z`;

// ---------- palette ----------
const K = '#16363A', CR = '#FFF4DE', MU = '#FFC94A', TO = '#E8503A';
lg('g-sky', ['#0F3236', ['#1B4F50', .45], ['#3F7A70', .78], '#B98D6B']);
rg('g-neb1', [['#F6A273', 0, .75], ['#E5785A', .45, .34], ['#E5785A', 1, 0]], [.5, .5, .5]);
rg('g-neb2', [['#8FD0B0', 0, .5], ['#6BB79C', .5, .2], ['#6BB79C', 1, 0]], [.5, .5, .5]);
rg('g-neb3', [['#FFE0A0', 0, .8], ['#F6B26B', .4, .3], ['#F6A273', 1, 0]], [.5, .5, .5]);
rg('g-eye', ['#FFFFFF', ['#FFFFFF', .62], '#D3E2DC'], [.45, .4, .62]);
lg('g-white', ['#FFFDF4', ['#FFF0D2', .55], '#E2BE93'], [0, 0, 1, .25]);
lg('g-red', ['#FF8462', ['#E8503A', .5], '#AE2F2C'], [0, 0, 1, .4]);
lg('g-redv', ['#FF8462', ['#E8503A', .55], '#B5332D']);
lg('g-gold', ['#FFE48C', ['#FFC03E', .5], '#D98324']);
lg('g-steel', ['#DCEBE2', ['#8FB3AB', .5], '#4F7774'], [0, 0, 1, 0]);
rg('g-glass', ['#3F8C8B', '#123C42'], [.35, .25, .9]);
lg('g-flame1', ['#FFB23E', ['#F4662F', .5], ['#F0603A', 1, .8]]);
lg('g-flame2', ['#FFE98A', ['#FFB02E', .7], ['#FF9A2E', 1, .9]]);
lg('g-juice', ['#D9F57E', ['#8CCB3F', .55], '#4B8F3A']);
rg('g-bub', [['#E8FFF6', 0, .05], ['#CFF5EA', .68, .16], ['#E8FFF6', .92, .5], ['#FFFFFF', 1, .85]], [.5, .5, .5]);

// ---------- faces ----------
const eye = (x, y, r, iris, lidc) => g('eye', C(x, y, r, 'url(#g-eye)', S('#24413F', 2.5)) + g('pupil', C(x + r * .06, y + r * .1, r * .66, iris) + C(x + r * .06, y + r * .12, r * .42, '#15282B') + C(x - r * .2, y - r * .24, r * .24, '#fff') + C(x + r * .3, y + r * .36, r * .12, '#fff')) + (lidc ? g('lid', C(x, y, r + .6, lidc, S('#24413F', 2.5)) + L(`M${n(x - r * .7)} ${n(y + r * .2)}Q${x} ${n(y + r * .75)} ${n(x + r * .7)} ${n(y + r * .2)}`, '#24413F', 3)) : ''));
const joy = (x, y, r, c = '#24302F') => L(`M${n(x - r)} ${n(y + r * .35)}Q${x} ${n(y - r * 1.05)} ${n(x + r)} ${n(y + r * .35)}`, c, Math.max(4, r * .34));
const grin = (x, y, w, h, c = '#5A1F2B') => P(`M${x - w} ${y}Q${x} ${n(y + h * .35)} ${x + w} ${y}Q${n(x + w * .85)} ${y + h} ${x} ${y + h}Q${n(x - w * .85)} ${y + h} ${x - w} ${y}Z`, c, S('#3A1820', 3)) + P(`M${n(x - w * .5)} ${n(y + h * .8)}Q${x} ${n(y + h * .35)} ${n(x + w * .5)} ${n(y + h * .8)}Q${x} ${n(y + h * 1.08)} ${n(x - w * .5)} ${n(y + h * .8)}Z`, '#FF8F86');
const cheeks = (x1, x2, y, r, c) => E(x1, y, r, r * .62, c, 'opacity=".6"') + E(x2, y, r, r * .62, c, 'opacity=".6"');
const shadow = (x, y, rx, ry = 7) => E(x, y, rx, ry, '#0B2427', 'opacity=".28" class="al-shadow"');
const smile = (x, y, w, h) => L(`M${x - w} ${y}Q${x} ${y + h} ${x + w} ${y}`, '#24302F', 4);

// ---------- rocket ----------
const hull = 'M100 14C126 30 160 74 162 132C163 176 150 214 136 240Q100 254 64 240C50 214 37 176 38 132C40 74 74 30 100 14Z';
clip('c-hull', `<path d="${hull}"/>`); clip('c-port', '<circle cx="100" cy="112" r="28"/>');
const flame = g('rk-flame', g('flame-outer', P('M70 256C48 292 74 312 82 326C86 316 90 318 100 348C110 318 116 316 120 324C130 308 150 290 130 256Z', 'url(#g-flame1)')) + g('flame-mid', P('M78 256C66 284 86 300 100 326C114 300 134 284 122 256Z', 'url(#g-flame2)')) + g('flame-core', P('M88 256C82 272 92 286 100 300C108 286 118 272 112 256Z', '#FFFBE3')));
const sput = g('rk-sputter', [[74, 276, 15], [100, 292, 20], [126, 274, 14], [84, 308, 10], [118, 312, 12]].map(([x, y, r], i) => C(x, y, r, ['#C9D8CE', '#EAF0E2', '#DCE6D8'][i % 3], S('#7F9C94', 3))).join('') + L('M92 288q8-9 16 0', '#7F9C94', 3));
const mouse = g('rk-pilot', C(78, 94, 13, '#D9A066', S('#7A4A2B', 3)) + C(122, 94, 13, '#D9A066', S('#7A4A2B', 3)) + C(78, 95, 7, '#FFB9A0') + C(122, 95, 7, '#FFB9A0') + E(100, 121, 27, 24, '#F0BE83', S('#7A4A2B', 3)) + E(100, 131, 16, 12, '#FFF0D2') + P('M74 108Q78 88 100 88Q122 88 126 108Q100 98 74 108Z', '#2F7F78', S('#174A4A', 3)) + C(90, 116, 5, '#24302F') + C(110, 116, 5, '#24302F') + C(88.5, 114, 1.8, '#fff') + C(108.5, 114, 1.8, '#fff') + E(100, 124, 4, 3, '#7A3B33') + L('M94 129q6 6 12 0', '#7A4A2B', 2.6) + cheeks(80, 120, 125, 5, '#F2785E'));
const slots = [0, 1, 2, 3, 4].map(i => g(`rk-slot rk-slot-${i + 1}`, R(72, n(210 - i * 12), 56, 9.5, 4.5, 'url(#g-juice)') + R(76, n(211.6 - i * 12), 30, 2.4, 1.2, '#F6FFD0', 'opacity=".8"'))).join('');
const rocketBody = `
${g('rk-nozzle', P('M72 236H128L136 258Q100 268 64 258Z', 'url(#g-steel)', S('#2C5452')) + L('M70 249Q100 257 130 249', '#2C5452', 2.5))}
${g('rk-fins', P('M46 158C14 172 4 208 10 250Q12 260 22 254C36 244 50 238 66 236Z', 'url(#g-redv)', S('#7E2324')) + P('M10 232Q8 262 22 254Q34 246 42 243Q22 240 10 232Z', 'url(#g-gold)', S('#7E2324', 3)) + P('M154 158C186 172 196 208 190 250Q188 260 178 254C164 244 150 238 134 236Z', 'url(#g-redv)', S('#7E2324')) + P('M190 232Q192 262 178 254Q166 246 158 243Q178 240 190 232Z', 'url(#g-gold)', S('#7E2324', 3)) + L('M34 184Q22 200 22 220', '#FFB79E', 5, 'opacity=".8"'))}
${P(hull, 'url(#g-white)')}
<g clip-path="url(#c-hull)">${P('M20 0H180V62Q100 88 20 62Z', 'url(#g-red)')}${L('M20 64Q100 90 180 64', MU, 7)}${P('M168 40C176 120 166 200 128 250H180V40Z', '#A9713F', 'opacity=".22"')}${P('M30 222Q100 246 170 222V260H30Z', 'url(#g-red)')}${L('M30 221Q100 245 170 221', MU, 5)}</g>
${L('M56 98C58 78 66 60 78 46', '#fff', 8, 'opacity=".75"')}${L('M51 134Q50 124 52 116', '#fff', 7, 'opacity=".75"')}
${P(hull, 'none', S('#7A4632', 4.5))}
${C(100, 112, 36, 'url(#g-gold)', S('#8A4E1C'))}${C(100, 112, 28, 'url(#g-glass)', S('#8A4E1C', 3))}
<g clip-path="url(#c-port)">${mouse}</g>
${L('M79 105Q83 92 95 88', '#fff', 5, 'opacity=".7"')}
${[[-90], [-30], [30], [90], [150], [210]].map(([a]) => C(100 + Math.cos(a * Math.PI / 180) * 32, 112 + Math.sin(a * Math.PI / 180) * 32, 2, '#8A4E1C')).join('')}
${g('rk-tank', R(64, 156, 72, 68, 14, 'url(#g-steel)', S('#2C5452')) + R(69, 159, 62, 62, 10, '#123C42') + slots + L('M75 168V204', '#fff', 3.5, 'opacity=".35"'))}
${C(48, 146, 2.5, '#A9713F')}${C(152, 146, 2.5, '#7A4632')}${C(56, 206, 2.5, '#A9713F')}${C(146, 206, 2.5, '#7A4632')}
${L('M100 14V4', '#7A4632', 4)}${C(100, 5, 5, MU, S('#8A4E1C', 3))}`;
sym('rocket', 200, 350, `<g class="rocket">${flame}${sput}<g class="rk-ship"><g class="rk-passenger" transform="translate(134 0) rotate(24) scale(.66)"></g>${rocketBody}</g></g>`);
sym('rocket-ghost', 200, 350, `<g class="rk-ghost" fill="#FFF4DE" fill-opacity=".14" ${S(CR, 6)} stroke-dasharray="13 11"><path d="M46 158C14 172 4 208 10 250Q12 260 22 254C36 244 50 238 66 236M154 158C186 172 196 208 190 250Q188 260 178 254C164 244 150 238 134 236"/><path d="${hull}"/><circle cx="100" cy="112" r="32"/></g>`);
// small nose-right version for the coordinate grid
sym('rocket-mini', 80, 48, `<g class="rocket"><g class="rk-flame">${P('M16 15C4 15 6 21 0 24C6 27 4 33 16 33Z', 'url(#g-flame1)')}${P('M16 18.5C9 19 10 22 6 24C10 26 9 29 16 29.5Z', '#FFE98A')}</g>
${R(12, 17, 9, 14, 2.5, 'url(#g-steel)', S('#2C5452', 2.5))}${P('M42 12L26 2Q16 -1 14 8Q14 13 20 17ZM42 36L26 46Q16 49 14 40Q14 35 20 31Z', 'url(#g-redv)', S('#7E2324', 2.5))}${P('M19 13Q50 -1 77 24Q50 49 19 35Q16 24 19 13Z', 'url(#g-white)')}${P('M59 11Q69 16 77 24Q69 32 59 37Q64 24 59 11Z', TO)}${L('M60.5 13.5Q64 24 60.5 34.5', MU, 2.6)}${P('M19 13Q50 -1 77 24Q50 49 19 35Q16 24 19 13Z', 'none', S('#7A4632', 2.5))}${R(23, 18, 13, 12, 3, '#123C42', S('#4F7774', 2))}${C(48, 24, 6, 'url(#g-glass)', S('#D98324', 3))}${L('M45 22q1-2 3-2', '#fff', 1.8)}${L('M24 13.5Q36 9 46 10', '#fff', 2.5)}</g>`);

// ---------- aliens: 160x180, feet near y=170 ----------
// 1 fluffy one-eye
rg('g-a1', ['#C9F6F4', ['#74CFD6', .5], '#2F8CA0']);
{ const ln = '#1F6374';
const arm = (s) => limb([[80 + s * 50, 110, 10], [80 + s * 64, 104, 8], [80 + s * 70, 88, 8], [80 + s * 68, 76, 9]], 'url(#g-a1)', ln);
sym('alien-1', 160, 180, `<g class="alien">${shadow(80, 172, 44)}<g class="al-all">
${g('al-feet', E(60, 164, 17, 10, '#F2A24A', S('#8A4E1C')) + E(100, 164, 17, 10, '#F2A24A', S('#8A4E1C')))}
${g('al-arm-l', arm(-1))}${g('al-arm-r', arm(1))}
${g('al-body', g('al-antenna', L('M80 46Q74 28 84 16', ln, 5) + C(85, 14, 9, 'url(#g-gold)', S('#8A4E1C', 3)) + C(82, 11, 2.6, '#fff')) + P(fluff(80, 102, 52, 53, 15, .1), 'url(#g-a1)', S(ln)) + P('M36 124Q80 176 124 124Q118 152 80 156Q42 152 36 124Z', '#1F7488', 'opacity=".28"') + [[46, 82], [58, 66], [104, 142], [118, 118], [40, 112], [60, 144]].map(([x, y]) => L(`M${x} ${y}q4 5 9 1`, '#E8FFFD', 3.5, 'opacity=".75"')).join('')
+ g('al-idle', eye(80, 90, 29, '#E07B39', '#8EDBE0') + smile(80, 131, 11, 9) + cheeks(47, 113, 126, 9, '#FF8F7A')) + g('al-happy', C(80, 90, 29, '#BDF1F0', S(ln, 2.5)) + joy(80, 94, 18) + grin(80, 124, 16, 19) + cheeks(47, 113, 126, 10, '#FF7F6B')))}</g></g>`); }
// 2 tall pear with three eye stalks
lg('g-a2', ['#FFF0A0', ['#FFCF4D', .45], '#DE8A2A'], [.1, 0, .9, 1]);
{ const ln = '#8F5216', body = 'M80 52C100 52 108 68 110 88C113 104 128 116 127 138C126 162 106 168 80 168C54 168 34 162 33 138C32 116 47 104 50 88C52 68 60 52 80 52Z';
const hand = x => [[-9, 72], [0, 66], [9, 72]].map(([d, y]) => C(x + d, y, 5.5, '#FFD868', S(ln, 3.5))).join('') + C(x, 78, 8.5, '#FFD868') ;
const stalk = (x1, y1, x, y) => limb([[x1, y1, 7], [(x1 + x) / 2 + (x - x1) * .1, (y1 + y) / 2, 5.5], [x, y, 6]], '#FFCF4D', ln);
sym('alien-2', 160, 180, `<g class="alien">${shadow(80, 173, 46)}<g class="al-all">
${g('al-feet', [56, 80, 104].map(x => E(x, 167, 12, 8, '#DE8A2A', S(ln))).join(''))}
${g('al-arm-l', limb([[48, 104, 8], [32, 106, 7], [20, 94, 6], [16, 80, 7]], '#FFC03E', ln) + hand(16))}${g('al-arm-r', limb([[112, 104, 8], [128, 106, 7], [140, 94, 6], [144, 80, 7]], '#FFC03E', ln) + hand(144))}
${g('al-body', g('al-antenna', stalk(66, 62, 44, 36) + stalk(94, 62, 116, 36) + stalk(80, 60, 80, 28)) + P(body, 'url(#g-a2)', S(ln)) + E(80, 136, 30, 26, '#FFF6CE', 'opacity=".85"') + L('M62 130q18 8 36 0M60 142q20 8 40 0', '#EBC065', 3) + L('M58 88Q60 72 68 64', '#fff', 6, 'opacity=".7"') + [[115, 128, 5], [118, 142, 3.5], [44, 128, 4]].map(a => C(...a, '#D9822B', 'opacity=".7"')).join('')
+ g('al-idle', eye(44, 30, 14, '#2F8C6E', '#FFD868') + eye(116, 30, 14, '#2F8C6E', '#FFD868') + eye(80, 21, 16, '#2F8C6E', '#FFD868') + smile(80, 92, 14, 11) + cheeks(60, 100, 95, 6, '#F2785E')) + g('al-happy', [[44, 30, 14], [116, 30, 14], [80, 21, 16]].map(([x, y, r]) => C(x, y, r, '#FFDF7A', S(ln, 3)) + joy(x, y + 1, r * .58)).join('') + grin(80, 84, 17, 21) + cheeks(58, 102, 95, 7, '#F2694E')))}</g></g>`); }
// 3 lantern-cap: striped cap with glowing beads
rg('g-a3', ['#FFC79A', ['#F5854B', .55], '#BE4A2A'], [.35, .2, .9]);
lg('g-a3b', ['#FFF1DA', '#E9BE95']);
{ const ln = '#7C3320', cap = 'M80 26C124 26 152 58 150 86C149 100 130 98 118 104C106 110 94 102 80 104C66 102 54 110 42 104C30 98 11 100 10 86C8 58 36 26 80 26Z';
clip('c-cap', `<path d="${cap}"/>`);
sym('alien-3', 160, 180, `<g class="alien">${shadow(80, 172, 40)}<g class="al-all">
${g('al-feet', E(62, 165, 15, 9, '#C95A34', S(ln)) + E(98, 165, 15, 9, '#C95A34', S(ln)))}
${g('al-arm-l', limb([[48, 128, 8], [34, 126, 7], [24, 114, 8]], 'url(#g-a3b)', ln))}${g('al-arm-r', limb([[112, 128, 8], [126, 126, 7], [136, 114, 8]], 'url(#g-a3b)', ln))}
${g('al-body', P('M50 92Q42 126 44 146Q46 166 80 166Q114 166 116 146Q118 126 110 92Z', 'url(#g-a3b)', S(ln)) + P('M48 100Q80 122 112 100L113 112Q80 126 47 112Z', '#B4734A', 'opacity=".35"')
+ g('al-idle', eye(63, 126, 13, '#7B4BA0', '#F7D9B7') + eye(97, 126, 13, '#7B4BA0', '#F7D9B7') + smile(80, 145, 7, 7) + cheeks(55, 105, 146, 7, '#F2785E')) + g('al-happy', joy(63, 126, 10) + joy(97, 126, 10) + grin(80, 138, 12, 17) + cheeks(54, 106, 143, 8, '#F2694E'))
+ g('al-antenna', P(cap, 'url(#g-a3)') + `<g clip-path="url(#c-cap)">${P('M80 20C58 44 50 74 52 106H26C20 70 40 36 80 20ZM80 20C102 44 110 74 108 106H134C140 70 120 36 80 20Z', '#FFD98A', 'opacity=".9"')}${L('M12 96Q30 100 42 97Q60 103 80 97Q100 103 118 97Q136 92 150 90', '#8E3220', 10, 'opacity=".3"')}</g>` + P(cap, 'none', S(ln)) + L('M80 27Q74 14 84 9Q96 6 94 16', ln, 6) + [[12, 98], [40, 106], [80, 108], [120, 106], [148, 98]].map(([x, y]) => C(x, y, 7.5, '#FFF3B0', S(ln, 3.5)) + C(x - 2, y - 2, 2, '#fff')).join('') + L('M27 62Q36 46 52 38', '#fff', 6, 'opacity=".7"')))}</g></g>`); }
// 4 sprout with long leaf ears and curly tail
rg('g-a4', ['#EEF9A8', ['#A9D65C', .5], '#4F8F3C'], [.35, .22, .9]);
{ const ln = '#355F2B';
const ear = s => { const x = v => 80 + s * v; return P(`M${x(16)} 72C${x(14)} 40 ${x(34)} 12 ${x(62)} 8C${x(68)} 36 ${x(56)} 66 ${x(34)} 82Z`, 'url(#g-a4)', S(ln)) + P(`M${x(24)} 70C${x(26)} 48 ${x(38)} 28 ${x(55)} 19C${x(57)} 40 ${x(48)} 60 ${x(32)} 73Z`, '#FF9F8C', 'opacity=".85"') + L(`M${x(28)} 68Q${x(38)} 44 ${x(52)} 26`, '#D9694F', 2.5); };
sym('alien-4', 160, 180, `<g class="alien">${shadow(80, 172, 44)}<g class="al-all">
${g('al-tail', limb([[112, 150, 9], [134, 152, 7], [146, 138, 6], [138, 126, 5], [130, 134, 4]], '#8CC24C', ln))}
${g('al-feet', E(58, 165, 18, 9, '#7DB544', S(ln)) + E(102, 165, 18, 9, '#7DB544', S(ln)) + L('M50 165v3M58 166v3M102 166v3M110 165v3', ln, 2.5))}
${g('al-arm-l', limb([[46, 130, 8], [32, 126, 7], [24, 112, 8]], '#9CCD52', ln))}${g('al-arm-r', limb([[114, 130, 8], [128, 126, 7], [136, 112, 8]], '#9CCD52', ln))}
${g('al-body', g('al-antenna', g('ear-l', ear(-1)) + g('ear-r', ear(1))) + P('M80 56C116 56 128 84 122 108C126 122 124 166 80 166C36 166 34 122 38 108C32 84 44 56 80 56Z', 'url(#g-a4)', S(ln)) + E(80, 146, 25, 17, '#FBFCD8', 'opacity=".9"') + L('M54 78Q60 68 70 65', '#fff', 6, 'opacity=".75"') + [[70, 62], [80, 59], [90, 62]].map(([x, y], i) => L(`M${x} ${y}q${(i - 1) * 5}-9 ${(i - 1) * 8}-13`, ln, 4)).join('')
+ g('al-idle', eye(60, 98, 17, '#2A7E8C', '#B9DF70') + eye(100, 98, 17, '#2A7E8C', '#B9DF70') + E(80, 112, 5, 3.5, '#C9543F') + L('M70 119q5 7 10 0q5 7 10 0', '#24302F', 3.5) + cheeks(45, 115, 118, 8, '#FF8F7A')) + g('al-happy', joy(60, 100, 13) + joy(100, 100, 13) + E(80, 110, 5, 3.5, '#C9543F') + grin(80, 116, 14, 17) + cheeks(45, 115, 116, 9, '#FF7F6B')))}</g></g>`); }

// ---------- octopus 640x400 ----------
rg('g-oct', ['#FFC2BE', ['#F2708A', .42], ['#D23F6C', .75], '#96264F'], [.36, .24, .85]);
lg('g-octl', ['#EE6886', '#C93A68']);
rg('g-octb', ['#F2708A', '#A82C57'], [.4, .3, .8]);
{ const ln = '#6E1B3C', sk = '#FFD3C4', sh = '#A62A58';
const T = (pts, side, back) => limb(pts, back ? '#B5315E' : 'url(#g-octl)', ln, { side, suck: back ? null : sk, shade: sh, sw: 4.5, hi: back ? null : '#FFB3B8' });
const bubble = (k, x, y, r) => g(`oc-bubble oc-bubble-${k}`, C(x, y, r, '#0F3236', 'opacity=".28"') + `<g class="oc-slot oc-slot-${k}" transform="translate(${n(x - r * .72)} ${n(y - r * .84)}) scale(${n2(r * 1.62 / 180)})"></g>` + C(x, y, r, 'url(#g-bub)', S('#EFFFF8', 2.5)) + L(`M${n(x - r * .68)} ${n(y - r * .2)}Q${n(x - r * .6)} ${n(y - r * .62)} ${n(x - r * .18)} ${n(y - r * .72)}`, '#fff', 6, 'opacity=".9"') + C(x + r * .55, y + r * .52, 4, '#fff', 'opacity=".9"'));
const head = 'M320 30C412 30 462 92 456 164C452 206 432 226 424 256C414 294 226 294 216 256C208 226 188 206 184 164C178 92 228 30 320 30Z';
clip('c-oct', `<path d="${head}"/>`);
const swirl = (x, y) => C(x, y, 31, 'url(#g-eye)', S('#24413F', 3.5)) + g('oc-swirl', L(`M${x} ${y}c4-5 11 0 8 7c-4 9-19 6-20-5c-1-14 17-21 28-11c10 10 6 29-9 33`, '#24413F', 4.5));
const brow = s => L(`M${320 + s * 82} ${118}Q${320 + s * 58} ${s < 0 ? 100 : 94} ${320 + s * 32} ${s < 0 ? 114 : 106}`, ln, 7);
const faces = g('oc-idle', eye(266, 160, 34, '#2F9C8B', '#E8648A') + eye(374, 160, 34, '#2F9C8B', '#E8648A') + brow(-1) + brow(1) + L('M284 218Q316 244 356 212', '#4A1230', 6) + L('M350 208q9-2 11 7', '#4A1230', 5) + cheeks(228, 412, 206, 17, '#FF9D7E'))
+ g('oc-giggle', joy(266, 164, 25, '#4A1230') + joy(374, 164, 25, '#4A1230') + brow(-1) + brow(1) + grin(320, 204, 30, 32) + cheeks(226, 414, 204, 20, '#FF9D7E'))
+ g('oc-tickled', L('M244 144L282 162L244 180M396 144L358 162L396 180', '#4A1230', 8) + grin(320, 196, 42, 50) + cheeks(226, 414, 206, 22, '#FF9D7E') + P('M214 166c-14 14-12 26-2 26s12-12 2-26ZM426 166c14 14 12 26 2 26s-12-12-2-26Z', '#BDF1F0', S('#2F8CA0', 2.5)))
+ g('oc-dizzy', swirl(266, 160) + swirl(374, 160) + L('M280 212Q300 246 320 224Q340 246 362 210', '#4A1230', 6) + P('M310 230Q312 250 324 250Q336 248 332 230Q322 224 310 230Z', '#FF8F86', S('#4A1230', 3.5)) + cheeks(228, 412, 208, 20, '#FF9D7E'));
const spots = [[238, 78, 13, 10], [262, 60, 8, 6], [410, 92, 15, 12], [392, 66, 8, 7], [428, 122, 8, 9], [216, 108, 8, 9]].map(([x, y, a, b]) => E(x, y, a, b, '#FFB59E', 'opacity=".75"')).join('');
sym('octopus', 640, 400, `<g class="octopus"><g class="oc-all">
${g('oc-tent oc-tent-back', T([[250, 250, 26], [200, 312, 22], [216, 366, 16], [262, 372, 9], [262, 352, 6]], 1, 1) + T([[390, 250, 26], [440, 312, 22], [424, 366, 16], [378, 372, 9], [378, 352, 6]], -1, 1))}
${g('oc-hold oc-hold-1', T([[234, 236, 32], [168, 268, 27], [100, 246, 21], [62, 196, 16], [72, 150, 12], [104, 140, 9]], 1) + bubble(1, 82, 92, 62))}
${g('oc-hold oc-hold-3', T([[406, 236, 32], [472, 268, 27], [540, 246, 21], [578, 196, 16], [568, 150, 12], [536, 140, 9]], -1) + bubble(3, 558, 92, 62))}
${g('oc-tent oc-tent-4', T([[262, 262, 27], [214, 316, 24], [146, 326, 19], [104, 352, 14], [122, 384, 9], [150, 374, 6]], -1))}
${g('oc-tent oc-tent-5', T([[378, 262, 27], [426, 316, 24], [494, 326, 19], [536, 352, 14], [518, 384, 9], [490, 374, 6]], 1))}
${g('oc-hold oc-hold-2', T([[318, 250, 27], [282, 296, 23], [262, 330, 19], [276, 372, 14], [308, 384, 10], [332, 376, 7]], 1) + bubble(2, 322, 342, 52))}
${g('oc-head', P(head, 'url(#g-oct)') + `<g clip-path="url(#c-oct)">${P('M456 90C452 200 400 262 214 252V310H480V90Z', '#8E2350', 'opacity=".28"')}${spots}</g>` + P(head, 'none', S(ln, 5)) + L('M212 128Q224 76 276 54', '#fff', 10, 'opacity=".6"') + L('M294 47L306 45', '#fff', 10, 'opacity=".6"') + g('oc-hat', P('M288 36Q320 48 352 36L346 14Q320 22 294 14Z', 'url(#g-gold)', S('#8A4E1C')) + P('M294 14L288 -2L306 6L320 -8L334 6L352 -2L346 14Q320 22 294 14Z', 'url(#g-gold)', S('#8A4E1C')) + C(320, 28, 5, TO, S('#8A4E1C', 2.5)), ' transform="rotate(12 320 40) translate(6 16)"') + faces)}
${g('oc-stars', [[186, 66], [236, 24], [410, 22], [456, 62]].map(([x, y], i) => P(star(x, y + 4, i % 3 ? 11 : 14), MU, S('#8A4E1C', 3))).join(''))}
</g></g>`);
// compact peeking strip for phones, 360x72
const sb = (k, x) => g(`oc-hold oc-hold-${k}`, limb([[x - 10, 90, 13], [x - 6, 74, 11], [x, 58, 8]], 'url(#g-octl)', ln, { sw: 3 }) + bubble(k, x, 33, 29));
sym('octopus-strip', 360, 72, `<g class="octopus octo-strip"><g class="oc-all"><g class="oc-head">${P('M14 84C6 32 40 6 82 6C124 6 158 32 150 84Z', 'url(#g-oct)', S(ln, 4))}${L('M28 42Q34 24 56 16', '#fff', 5, 'opacity=".6"')}${E(126, 26, 7, 5, '#FFB59E')}${E(116, 17, 4, 3, '#FFB59E')}<g transform="translate(-52 -3) scale(.42) rotate(8 320 40)">${P('M288 40Q320 52 352 40L352 2L334 14L320 -2L306 14L288 2Z', 'url(#g-gold)', S('#8A4E1C', 6))}</g>
${g('oc-idle', eye(60, 44, 16, '#2F9C8B', '#E8648A') + eye(104, 44, 16, '#2F9C8B', '#E8648A') + L('M72 63Q82 70 94 62', '#4A1230', 4) + cheeks(38, 126, 61, 8, '#FF9D7E'))}${g('oc-giggle', joy(60, 46, 12, '#4A1230') + joy(104, 46, 12, '#4A1230') + grin(82, 55, 12, 14) + cheeks(38, 126, 59, 9, '#FF9D7E'))}${g('oc-tickled', L('M50 36L68 44L50 52M114 36L96 44L114 52', '#4A1230', 5) + grin(82, 52, 15, 17) + cheeks(38, 126, 59, 9, '#FF9D7E'))}${g('oc-dizzy', [60, 104].map(x => C(x, 44, 16, 'url(#g-eye)', S('#24413F', 2.5)) + L(`M${x} 44c2-3 6 0 4 4c-2 5-10 3-10-3c0-7 9-11 15-5c5 5 3 15-5 17`, '#24413F', 3)).join('') + grin(82, 56, 9, 12) + cheeks(38, 126, 61, 8, '#FF9D7E'))}</g>${sb(1, 192)}${sb(2, 258)}${sb(3, 324)}</g></g>`); }

// ---------- moon, gate, cell, tank, lever, lamp ----------
rg('g-moon', ['#FFFBEA', ['#F6E3BB', .5], ['#D9AE82', .85], '#B07F62'], [.34, .28, .85]);
const crater = (x, y, a, b) => E(x, y, a, b, '#C99B72', 'opacity=".75"') + E(x + 1, y + b * .28, a * .86, b * .68, '#E8CB9C');
sym('moon', 200, 200, `<g class="moon"><circle class="moon-halo" cx="100" cy="106" r="92" fill="#FFE9B8" opacity=".16"/>${C(100, 106, 78, 'url(#g-moon)', S('#8A5F45'))}${crater(48, 82, 13, 10)}${crater(62, 150, 16, 10)}${crater(146, 146, 14, 10)}${crater(154, 88, 9, 9)}${crater(100, 170, 9, 5)}${crater(112, 44, 10, 5)}
${L('M36 74Q50 48 78 38', '#fff', 7, 'opacity=".85"')}<circle class="moon-plate" cx="100" cy="106" r="40" fill="#FFF9EA" stroke="#C99B72" stroke-width="3"/>
${g('moon-flag', L('M140 40V4', '#6D7F7A', 5) + P('M142 6Q156 0 168 8Q178 14 188 8V30Q176 36 166 30Q154 24 142 30Z', 'url(#g-red)', S('#7E2324', 3)) + P(star(164, 19, 7), CR))}</g>`);
sym('star-gate', 140, 160, `<g class="gate">${g('gate-lit', C(70, 70, 66, 'url(#g-neb3)') + C(70, 70, 40, '#FFE98A', 'opacity=".35"'))}
${P('M44 124H96L108 152Q70 160 32 152Z', 'url(#g-steel)', S('#2C5452'))}
<circle cx="70" cy="70" r="48" fill="none" stroke="#2C5452" stroke-width="20"/><circle cx="70" cy="70" r="48" fill="none" stroke="#7FB8AC" stroke-width="13"/><circle cx="70" cy="70" r="51" fill="none" stroke="#D5F2E4" stroke-width="3" opacity=".8"/>
${[-90, -18, 54, 126, 198].map(a => { const x = 70 + 48 * Math.cos(a * Math.PI / 180), y = 70 + 48 * Math.sin(a * Math.PI / 180); return P(star(x, y, 11), '#214D4E', S(CR, 2.5) + ' class="gate-star"') + P(star(x, y, 12), MU, S('#8A4E1C', 2.5) + ' class="gate-lit"'); }).join('')}
${g('gate-point', C(70, 70, 5, CR, S(K, 2.5)))}${g('gate-lit', P(spark(20, 22, 14), CR) + P(spark(124, 30, 11), CR) + P(spark(118, 122, 9), CR))}</g>`);
sym('fuel-cell', 56, 72, `<g class="cell">${R(18, 2, 20, 10, 4, 'url(#g-steel)', S('#2C5452', 2.500))}${R(4, 9, 48, 60, 13, 'url(#g-juice)', S('#2D5A2A', 3))}${P('M6 24Q17 18 28 24T50 24V20Q50 11 40 11H16Q6 11 6 20Z', '#F4FFD2', 'opacity=".7"')}
<g class="cell-bub">${C(13, 60, 2.500, '#F4FFD2')}${C(44, 62, 2, '#F4FFD2')}${C(43, 29, 2, '#fff')}</g>${R(10, 26, 36, 30, 9, '#FFF9EA', S('#2D5A2A', 2))}${L('M11 34V22Q11 16 17 15', '#fff', 3, 'opacity=".9"')}<g class="cell-loaded">${C(46, 11, 9, 'url(#g-gold)', S('#8A4E1C', 2))}${L('M42 11l3 3.500 5.500-6.500', '#4A2A0C', 2.800)}</g></g>`);
sym('fuel-tank', 360, 92, `<g class="tank">${L('M334 46H352', '#8FB3AB', 14)}${R(4, 6, 336, 80, 26, 'url(#g-white)', S('#7A4632'))}${P('M30 6H16Q4 12 4 32V60Q4 80 16 86H30Z', 'url(#g-redv)', S('#7A4632'))}${P('M314 6H328Q340 12 340 32V60Q340 80 328 86H314Z', 'url(#g-redv)', S('#7A4632'))}${L('M40 14H302', '#fff', 5, 'opacity=".8"')}
${[0, 1, 2, 3, 4].map(i => R(36 + i * 55, 20, 50, 58, 11, '#1B4A4D', S('#0F3236', 3) + ` class="tank-slot tank-slot-${i + 1}"`) + `<path d="M${54 + i * 55} 49h14m-7-7v14" stroke="#7FB8AC" stroke-width="3.500" stroke-linecap="round" class="tank-plus"/>`).join('')}</g>`);
sym('lever', 120, 120, `<g class="lever">${g('lever-arm', limb([[60, 90, 7], [60, 60, 6], [60, 34, 6]], 'url(#g-steel)', '#2C5452', { m: 1 }) + C(60, 26, 18, 'url(#g-red)', S('#7E2324')) + E(54, 20, 6, 4, '#fff', 'opacity=".75"'))}${P('M18 92Q18 72 38 72H82Q102 72 102 92V104H18Z', 'url(#g-white)', S('#7A4632'))}${R(10, 100, 100, 15, 7, 'url(#g-gold)', S('#8A4E1C'))}${R(54, 74, 12, 20, 6, K)}${C(34, 88, 5, '#8CCB3F', S('#2D5A2A', 2.500))}${C(86, 88, 5, MU, S('#8A4E1C', 2.500))}</g>`);
sym('chain-lamp', 48, 56, `<g class="lamp"><g class="lamp-on">${C(24, 24, 24, 'url(#g-neb3)')}</g>${C(24, 24, 15, '#1B4A4D', S('#7FB8AC', 3))}${P(star(24, 25, 8), 'none', S('#7FB8AC', 2))}<g class="lamp-on">${C(24, 24, 15, 'url(#g-gold)', S('#8A4E1C', 3))}${P(star(24, 25, 9), CR, S('#8A4E1C', 2))}</g>${R(15, 40, 18, 12, 4, 'url(#g-steel)', S('#2C5452', 2.500))}</g>`);

// ---------- planets 200x200 ----------
const ball = (id, cols, line, inner, front = '', back = '', r = 70) => { rg('g-' + id, cols, [.34, .26, .9]); clip('c-' + id, `<circle cx="100" cy="104" r="${r}"/>`);
  sym(id, 200, 200, `<g class="planet">${back}${C(100, 104, r, `url(#g-${id})`)}<g clip-path="url(#c-${id})">${inner}${P('M176 60Q176 164 60 176L120 200H200V60Z', '#0F3236', 'opacity=".22"')}</g>${C(100, 104, r, 'none', S(line, 4.5))}${L('M44 86Q52 58 78 47', '#fff', 7, 'opacity=".65"')}${front}</g>`); };
const tree = (x, y, s, a, c = '#5FA04A') => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${L('M0 6V-8', '#7A4A2B', 6)}${P('M0 -46Q22 -26 16 -12Q0 -2 -16 -12Q-22 -26 0 -46Z', c, S('#2F5A2A', 3.5))}${L('M-7 -20Q-7 -28 -2 -33', '#DDF29A', 3)}</g>`;
// p1: orchard world, fuel-berry trees, windmill-ish pump
ball('planet-1', ['#FFE3A6', ['#F5A24E', .5], '#C4552E'], '#7C3320', P('M20 126Q52 104 84 120T150 116T190 128V200H20Z', '#8FBF50') + P('M20 146Q60 128 100 142T190 144V200H20Z', '#5F9B45') + P('M88 200Q74 168 98 150Q112 140 100 130Q120 140 112 154Q100 172 124 200Z', '#FFE9B8') + E(66, 74, 16, 8, '#FFD084', 'opacity=".8"') + E(120, 84, 22, 9, '#FFD084', 'opacity=".6"'),
  tree(46, 58, .8, -42) + tree(76, 40, 1, -18, '#7DB544') + g('pl-pump', R(104, 14, 26, 28, 7, 'url(#g-red)', S('#7E2324', 3.5)) + R(109, 19, 16, 9, 3, '#FFF9EA') + L('M130 26q10 0 9 10q-1 8 6 8', '#2C5452', 4), ` ${rot(9, 116, 40)}`) + tree(150, 58, .7, 40));
// p2: ringed line world
ball('planet-2', ['#E4FBE4', ['#7CC9B4', .5], '#2B7F80'], '#1D5558', P('M20 70Q100 40 190 62V82Q100 62 20 92Z', '#F2F7D0', 'opacity=".75"') + P('M20 112Q100 84 190 104V116Q100 98 20 128Z', '#4FA99B', 'opacity=".8"') + P('M20 146Q100 124 190 138V156Q100 142 20 164Z', '#F2F7D0', 'opacity=".5"'),
  `<g ${rot(-16, 100, 104)}>${L('M32 92C-24 118 40 138 100 138S224 118 168 92', '#8F5216', 17)}${L('M32 92C-24 118 40 138 100 138S224 118 168 92', '#FFC03E', 10)}${L('M22 104C10 120 56 133 100 133S190 120 178 104', '#FFF0B8', 3)}</g>` + C(162, 34, 13, 'url(#g-moon)', S('#8A5F45', 3)) + E(158, 31, 3, 2.5, '#C99B72') + E(167, 38, 2.5, 2, '#C99B72'),
  `<g ${rot(-16, 100, 104)}>${L('M32 92C60 76 140 76 168 92', '#8F5216', 17)}${L('M32 92C60 76 140 76 168 92', '#D98324', 10)}</g>`);
const zz = `<g class="pl-sleep" fill="none" ${S(CR, 5)}><path d="M142 42h14l-14 16h14"/><path d="M164 20h10l-10 12h10" stroke-width="4"/></g>`;
const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M-44 14Q-58 12 -54 -2Q-50 -14 -36 -10Q-30 -30 -8 -26Q8 -36 22 -20Q46 -24 48 -4Q60 4 48 14Z', '#EFE6CF', S('#8FA79C', 4))}${L('M-30 0Q-24 -14 -10 -14', '#fff', 5)}</g>`;
ball('planet-3', ['#D9EEF0', '#8FB9C2', '#4F7F8E'], '#345E6B', P('M60 20L78 54L100 34L124 60L150 30V20Z', '#F4FBF8', 'opacity=".9"') + P('M20 180Q60 140 96 160T190 150V200H20Z', '#F4FBF8', 'opacity=".8"') + L('M56 96L74 108L70 126M126 92L112 106L124 122', '#5E93A1', 4), zz + cloud(64, 156, .95));
ball('planet-4', ['#F4DDB4', '#CFA073', '#8A5E48'], '#5F4034', [[70, 78, 15], [124, 72, 11], [98, 120, 18], [142, 116, 12], [56, 122, 9], [110, 158, 10]].map(([x, y, r]) => E(x, y, r, r * .85, '#8E6349', 'opacity=".7"') + E(x + 1, y + 3, r * .8, r * .62, '#B98A64')).join(''), zz + cloud(140, 158, .9));
ball('planet-5', ['#E9D9C8', '#C99AA0', '#8A5A6A'], '#5E3A49', [60, 90, 122, 152].map((y, i) => P(`M20 ${y}Q60 ${y - 14} 100 ${y}T190 ${y}V${y + 12}Q140 ${y + 24} 100 ${y + 12}T20 ${y + 12}Z`, i % 2 ? '#B27F8C' : '#EFDCCB', 'opacity=".7"')).join('') + E(126, 104, 20, 12, '#8A5A6A', 'opacity=".7"') + E(126, 104, 11, 6, '#EFDCCB'), zz + cloud(58, 154, .85));
ball('planet-6', ['#DDE3B4', '#9DAE7C', '#5B7358'], '#3E533E', P(fluff(74, 88, 26, 18, 9), '#6F8A5E', 'opacity=".8"') + P(fluff(134, 126, 30, 20, 9), '#6F8A5E', 'opacity=".8"') + P(fluff(120, 62, 14, 9, 7), '#6F8A5E', 'opacity=".7"') + P(fluff(68, 148, 16, 10, 7), '#C8D29C', 'opacity=".7"'), zz + cloud(136, 162, .9));

// ---------- backgrounds ----------
const streak = (p, c) => limb(p, c, 'none');
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const dots = (k, a, b, c) => { let d = ''; for (let i = 0; i < k; i++) { const x = Math.round(rnd() * 1200), y = Math.round(rnd() * 800), r = n(a + rnd() * (b - a)); d += `M${x} ${y}h.1`; } return `<path d="${d}" stroke="${c}" stroke-width="${a + b}" stroke-linecap="round" fill="none"/>`; };
const sl = ' preserveAspectRatio="xMidYMid slice"';
sym('bg-sky', 1200, 800, `${R(0, 0, 1200, 800, 0, 'url(#g-sky)')}${E(930, 250, 440, 230, 'url(#g-neb1)', rot(-24, 930, 250))}${E(200, 480, 430, 210, 'url(#g-neb2)', rot(18, 200, 480))}${E(960, 230, 200, 80, 'url(#g-neb3)', rot(-24, 960, 230))}${E(560, 700, 560, 160, 'url(#g-neb1)', 'opacity=".7"')}
<g opacity=".16">${streak([[640, 420, 1], [820, 330, 14], [980, 214, 30], [1240, 70, 12]], '#FFE0B0')}${streak([[760, 420, 1], [930, 330, 10], [1060, 230, 16], [1240, 150, 5]], '#FFD0A0')}${streak([[-20, 580, 10], [130, 520, 22], [280, 520, 14], [470, 410, 1]], '#BDEBD2')}</g>
<g opacity=".5">${C(120, 130, 46, '#2D6663')}${E(120, 130, 80, 10, 'none', S('#4F8C80', 5) + ' ' + rot(-18, 120, 130))}${C(1090, 520, 26, '#5C8C7C')}</g>`, sl);
sym('bg-stars-far', 1200, 800, dots(110, .9, 1.3, '#E9F2DC') + `<g opacity=".7">${dots(40, 1.4, 2, '#FFE0A8')}</g>`, sl);
sym('bg-stars-near', 1200, 800, g('twinkle-a', [[90, 300, 13], [420, 110, 16], [760, 90, 11], [1120, 330, 14], [610, 420, 9]].map(a => P(spark(...a), CR)).join('')) + g('twinkle-b', [[250, 210, 10], [560, 240, 12], [880, 480, 13], [1040, 60, 10], [330, 620, 11]].map(a => P(spark(...a), '#FFE0A0')).join('')) + dots(18, 2, 3, CR), sl);
sym('meteor', 140, 80, `<g class="meteor">${limb([[44, 56, 19], [82, 32, 11], [132, 6, 1.5]], '#E88A52', 'none')}${limb([[44, 56, 12], [76, 36, 7], [112, 16, 1]], '#FFD98A', 'none')}${P(curve([[22, 46], [36, 34], [54, 36], [66, 48], [64, 66], [48, 76], [28, 74], [16, 62]], 1), '#B98A64', S('#5F4034'))}${E(34, 54, 6, 5, '#8E6349')}${E(50, 63, 5, 4, '#8E6349')}${L('M28 46Q34 40 42 40', '#F4DDB4', 4)}</g>`);

// ---------- moon base ----------
lg('g-ground', ['#F6E3BB', ['#DDB588', .5], '#A87659']);
lg('g-ground2', ['#8FA08C', '#6F8478']);
sym('base-ground', 1200, 500, `${P('M0 150Q120 70 260 120T520 96T800 124T1040 70T1200 120V500H0Z', 'url(#g-ground2)')}${P('M0 226Q180 160 380 204T760 190T1200 214V500H0Z', 'url(#g-ground)')}${L('M0 226Q180 160 380 204T760 190T1200 214', '#FFF7E0', 6, 'opacity=".8"')}
${[[130, 300, 50, 13], [480, 270, 34, 8], [900, 290, 56, 13], [1100, 400, 70, 18], [300, 430, 74, 18], [720, 440, 46, 12]].map(a => E(...a, '#A87659', 'opacity=".55"') + E(a[0], a[1] + a[3] * .35, a[2] * .86, a[3] * .66, '#CFA27A')).join('')}
<g opacity=".6">${limb([[190, 520, 30], [370, 390, 22], [600, 340, 15], [820, 300, 9], [980, 236, 4], [1010, 214, 2]], '#FFF0D0', 'none')}</g>
${[[60, 380], [420, 340], [840, 360], [1010, 460], [560, 470]].map(([x, y]) => P(`M${x} ${y}q4-16 18-14q14-4 18 14Z`, '#C08F6C', S('#8A5F45', 3))).join('')}`, ' preserveAspectRatio="xMidYMax slice"');
const bld = (id, inner, k = 72) => sym(id, 200, 200, `<g class="bld">${E(100, 184, k + 12, 10, '#5F4034', 'opacity=".3"')}${inner}</g>`);
const door = (x, y, w, h) => P(`M${x - w} ${y}V${y - h + w}Q${x - w} ${y - h} ${x} ${y - h}Q${x + w} ${y - h} ${x + w} ${y - h + w}V${y}Z`, 'url(#g-redv)', S('#7E2324', 3.5)) + C(x + w * .45, y - h * .4, 2.5, MU);
const win = (x, y, r) => C(x, y, r, 'url(#g-gold)', S('#7A4632', 3.5)) + L(`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`, '#7A4632', 2.5);
bld('base-1', P('M22 182C22 108 54 74 100 74S178 108 178 182Q100 192 22 182Z', 'url(#g-white)', S('#7A4632')) + P('M178 182C178 120 154 84 118 76C146 110 150 150 140 186Z', '#A9713F', 'opacity=".25"') + L('M40 134Q100 116 160 134', TO, 7) + win(60, 152, 12) + win(142, 152, 12) + door(100, 186, 17, 46) + L('M40 118Q50 94 72 86', '#fff', 7, 'opacity=".8"') + R(118, 48, 18, 36, 5, 'url(#g-steel)', S('#2C5452', 3.5)) + g('bld-anim-smoke', C(130, 36, 8, '#EFE6CF') + C(140, 22, 11, '#EFE6CF', 'opacity=".8"')));
bld('base-2', P('M20 184V110Q20 60 100 60T180 110V184Z', '#BDEBD2', 'opacity=".55"') + g('bld-anim-plants', [[48, 1.3, '#7DB544'], [78, 1.7, '#5FA04A'], [124, 1.5, '#A9D65C'], [154, 1.2, '#5FA04A']].map(([x, s, c]) => tree(x, 168, s, 0, c)).join('') + [[72, 122], [84, 134], [120, 128], [130, 118]].map(([x, y]) => C(x, y, 5, TO, S('#7E2324', 2))).join('')) + P('M20 184V110Q20 60 100 60T180 110V184Z', 'none', S('#F4FFF6', 6)) + P('M20 184V110Q20 60 100 60T180 110V184Z', 'none', S('#2F7F78', 2.5)) + L('M60 184V70M100 184V60M140 184V70M20 116H180', '#EAFBEF', 4, 'opacity=".9"') + L('M32 104Q36 84 54 76', '#fff', 7, 'opacity=".9"') + R(12, 168, 176, 18, 7, 'url(#g-gold)', S('#8A4E1C')));
bld('base-3', R(48, 118, 104, 66, 10, 'url(#g-white)', S('#7A4632')) + `<g class="bld-anim-scope" ${rot(-34, 100, 96)}>${R(92, 78, 96, 28, 8, 'url(#g-steel)', S('#2C5452'))}${R(176, 72, 16, 40, 6, 'url(#g-gold)', S('#8A4E1C'))}</g>` + P('M36 122C36 78 64 58 100 58S164 78 164 122Z', 'url(#g-a1)', S('#1F6374')) + P('M92 58L112 58L124 122H84Z', '#123C42', S('#1F6374', 3)) + L('M50 106Q54 82 72 74', '#fff', 7, 'opacity=".75"') + R(32, 116, 136, 13, 6, 'url(#g-gold)', S('#8A4E1C')) + door(100, 184, 15, 40) + win(66, 154, 9) + win(134, 154, 9));
bld('base-4', L('M76 184L94 66M124 184L106 66M80 160H120M84 134H116M88 108H112M80 160L116 134M120 160L84 134M84 134L112 108M116 134L88 108', '#7E2324', 9) + L('M76 184L94 66M124 184L106 66M80 160H120M84 134H116M88 108H112M80 160L116 134M120 160L84 134M84 134L112 108M116 134L88 108', '#F2785E', 4) + g('bld-anim-dish', P('M58 34Q62 86 122 86Q142 86 150 80Z', 'url(#g-white)', S('#7A4632')) + E(104, 57, 52, 14, '#F3D9B0', S('#7A4632') + ' ' + rot(27, 104, 57)) + L('M104 57L122 26', '#4F7774', 5) + C(124, 22, 8, 'url(#g-gold)', S('#8A4E1C', 3))) + g('bld-anim-waves', L('M140 24q6-10 0-20M154 30q12-18 2-36', MU, 5), ' transform="translate(0 8)"') + R(54, 172, 92, 14, 6, 'url(#g-steel)', S('#2C5452')), 50);
bld('base-5', P('M40 104L54 184H146L160 104Z', 'url(#g-gold)', S('#7C3320')) + L('M60 112L68 180M80 112L84 180M120 112L116 180M140 112L132 180', '#C9762A', 3.5, 'opacity=".8"') + P('M34 112C16 106 20 80 42 80C36 60 56 50 70 54C72 34 92 32 104 14C118 28 130 38 128 54C146 50 164 62 158 80C180 82 184 106 166 112C156 124 144 112 134 114C124 126 112 114 100 115C88 126 76 114 66 114C56 124 44 122 34 112Z', 'url(#g-oct)', S('#6E1B3C')) + L('M46 82Q90 96 150 78M72 56Q100 68 124 52', '#A62A58', 4, 'opacity=".6"') + L('M34 96Q38 88 48 88M62 66Q66 60 74 60', '#fff', 6, 'opacity=".7"') + [[84, 80, 20, MU], [118, 76, -30, '#8EDBE0'], [138, 98, 40, MU], [66, 100, -40, '#8EDBE0'], [102, 104, 10, CR], [100, 44, 50, CR]].map(([x, y, a, c]) => R(x - 5, y - 2.5, 10, 5, 2.5, c, rot(a, x, y))).join('') + C(104, 14, 10, 'url(#g-red)', S('#7E2324', 3.5)) + door(82, 184, 14, 42) + R(106, 136, 32, 26, 6, 'url(#g-glass)', S('#7A4632', 3.5)) + P('M102 134H143L147 146H98Z', '#2F7F78', S('#174A4A', 3)) + g('bld-anim-smoke', C(150, 40, 6, '#EFE6CF') + C(160, 26, 8, '#EFE6CF')));
bld('base-6', L('M40 184V94M84 184V94', '#8A4E1C', 11) + L('M40 184V94M84 184V94', '#FFC94A', 6) + L('M42 110H82M42 132H82M42 154H82', '#8A4E1C', 6) + P('M76 88C120 88 112 152 150 156Q168 158 184 154V174Q150 184 128 166C104 146 108 112 76 110Z', 'url(#g-redv)', S('#7E2324')) + L('M84 94C116 98 110 154 150 162', '#FFB79E', 5) + R(30, 82, 64, 13, 6, 'url(#g-steel)', S('#2C5452')) + L('M40 54V80M84 54V80', '#8A4E1C', 8) + L('M40 54V80M84 54V80', MU, 3.5) + P('M22 58Q62 6 102 58Q92 66 82 58Q72 66 62 58Q52 66 42 58Q32 66 22 58Z', 'url(#g-a1)', S('#1F6374')) + L('M62 24V8', '#1F6374', 4) + g('bld-anim-flag', P('M62 4L84 11L62 18Z', MU, S('#8A4E1C', 3))) + '' + g('bld-anim-ball', C(132, 134, 14, 'url(#g-gold)', S('#8A4E1C', 3.5)) + L('M121 128Q132 136 143 127', TO, 4)), 84);
bld('base-7', E(100, 164, 86, 24, 'url(#g-white)', S('#7A4632')) + E(100, 158, 72, 16, '#3F9C9B', S('#1F6374', 3)) + E(100, 160, 50, 9, '#8EDBE0', 'opacity=".7"') + P('M86 158Q92 122 84 104H116Q108 122 114 158Z', 'url(#g-steel)', S('#2C5452')) + P('M54 92Q60 114 100 114T146 92Z', 'url(#g-gold)', S('#8A4E1C')) + E(100, 92, 46, 9, '#8EDBE0', S('#1F6374', 3)) + g('bld-anim-water', L('M100 88V50M100 58Q78 28 62 54V88M100 58Q122 28 138 54V88', '#D6F8F4', 7) + L('M56 98Q46 120 50 152M144 98Q154 120 150 152', '#BDF1F0', 7)) + P(star(100, 40, 18), 'url(#g-gold)', S('#8A4E1C')) + C(66, 158, 5, '#F2708A', S('#6E1B3C', 2)) + C(134, 160, 4, '#F2708A', S('#6E1B3C', 2)), 84);

// ---------- helpers and effects ----------
sym('ghost-hand', 80, 96, `<g class="hand">${P('M30 52V16Q30 6 38 6T46 16V40Q46 34 53 34T60 42V46Q62 40 68 42T73 50V66Q73 92 50 92H42Q30 92 23 80L9 58Q5 50 12 46T24 50L30 58Z', '#FFF9EA', S(K, 4.500))}${L('M46 42V54M60 48V56', K, 3)}</g>`);
sym('star-link', 40, 40, P(star(20, 21, 17, .55), 'url(#g-gold)', S('#8A4E1C', 3)) + L('M12 17Q15 13 18 10', '#fff', 2.5));
sym('star-link-empty', 40, 40, P(star(20, 21, 17, .55), 'none', S('#9CC7BB', 3) + ' stroke-dasharray="4 5"'));
sym('spark', 40, 40, P(spark(20, 20, 18), '#FFE98A'));
sym('puff', 60, 60, P(fluff(30, 30, 18, 17, 8), '#EFE6CF', S('#8FA79C', 3)));
sym('confetti', 60, 40, P('M6 6l12 4-4 10-12-4Z', TO) + C(30, 10, 5, MU) + P('M44 6l10 8-10 6Z', '#7CC9B4') + L('M8 32q6-8 12 0t12 0', '#F2708A', 4) + P(star(48, 31, 7), CR));
const ic = (id, d) => sym('icon-' + id, 24, 24, `<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</g>`);
const p = d => `<path d="${d}"/>`, pf = d => `<path d="${d}" fill="currentColor"/>`;
ic('play', pf('M8 5.500v13l10-6.500Z')); ic('pause', p('M8 5v14M16 5v14')); ic('next', p('M5 12h13M12 6l6 6-6 6')); ic('back', p('M19 12H6M12 6l-6 6 6 6'));
ic('map', `<circle cx="10" cy="13" r="5.500"/>${p('M3 17Q10 17 21 8')}${pf(star(18.5, 5, 2.6))}`); ic('base', p('M3 19Q3 8 12 8t9 11ZM10 19v-4h4v4M12 8V4l4 1.500-4 1.500'));
ic('sound', pf('M4 10v4h3l5 4V6L7 10Z') + p('M15.500 9.500q2 2.500 0 5M18.500 7q4 5 0 10')); ic('mute', pf('M4 10v4h3l5 4V6L7 10Z') + p('M16 9.500l5 5M21 9.500l-5 5'));
ic('hint', p('M9 17.500h6M10 20.500h4M9 14.500Q6 12.500 6 9a6 6 0 0 1 12 0q0 3.500-3 5.500Z')); ic('read', p('M4 5h16v11h-8l-4 4v-4H4Z') + p('M8 10.500h.1M12 10.500h.1M16 10.500h.1')); ic('restart', p('M5 12a7 7 0 1 0 2.500-5.300M7 3v4.500h4.500'));
ic('settings', p('M4 7h9M17 7h3M4 17h3M11 17h9') + '<circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>'); ic('lock', p('M8 11V8a4 4 0 0 1 8 0v3') + '<rect x="5.500" y="11" width="13" height="9" rx="2.500" fill="currentColor"/>');
ic('check', p('M5 13l4.500 4.500L19 7')); ic('close', p('M6 6l12 12M18 6L6 18')); ic('plus', p('M12 5v14M5 12h14')); ic('minus', p('M5 12h14')); ic('up', p('M12 19V6M6 12l6-6 6 6')); ic('down', p('M12 5v13M6 12l6 6 6-6')); ic('right', p('M5 12h13M12 6l6 6-6 6')); ic('left', p('M19 12H6M12 6l-6 6 6 6'));
ic('help', p('M9 9a3 3 0 1 1 4.500 2.600Q12 12.500 12 14.500M12 18.500v.1')); ic('launch', p('M12 3q5 4 4 11H8Q7 7 12 3ZM8 11l-3 4 3 1M16 11l3 4-3 1M12 17.500V21') + '<circle cx="12" cy="9" r="1.200"/>');

const css = `
.al-happy,.oc-giggle,.oc-tickled,.oc-dizzy,.oc-stars,.oc-hold.free .oc-bubble,.rk-flame,.rk-sputter,.rk-slot,.lid,.gate-lit,.lamp-on,.cell-loaded{display:none}
.is-happy .al-happy,.is-giggle .oc-giggle,.is-tickled .oc-tickled,.is-dizzy .oc-dizzy,.is-dizzy .oc-stars,.is-flying .rk-flame,.is-sputter .rk-sputter,.rk-slot.on,.is-lit .gate-lit,.is-lit .lamp-on,.is-loaded .cell-loaded{display:inline}
.is-happy .al-idle,.is-giggle .oc-idle,.is-tickled .oc-idle,.is-dizzy .oc-idle{display:none}
.al-all{transform-origin:80px 170px}.al-body{transform-origin:80px 166px}.al-antenna{transform-origin:80px 60px}.al-arm-l{transform-origin:46px 112px}.al-arm-r{transform-origin:114px 112px}.al-tail{transform-origin:112px 150px}
.oc-all{transform-origin:320px 260px}.oc-hold-1{transform-origin:234px 236px}.oc-hold-3{transform-origin:406px 236px}.oc-hold-2{transform-origin:320px 268px}.oc-tent-4{transform-origin:262px 262px}.oc-tent-5{transform-origin:378px 262px}.oc-stars{transform-origin:320px 40px}
.rk-flame{transform-origin:100px 256px}.flame-outer,.flame-mid,.flame-core{transform-origin:100px 256px}.rk-ship{transform-origin:100px 250px}.lever-arm{transform-origin:60px 90px}.is-pulled .lever-arm{transform:rotate(58deg)}
.bld-anim-flag{transform-origin:62px 11px}.bld-anim-water{transform-origin:100px 92px}
[data-motion=full] .al-body{animation:k-breathe 2.6s ease-in-out infinite}
[data-motion=full] .al-antenna{animation:k-sway 3.4s ease-in-out infinite}
[data-motion=full] .al-tail{animation:k-sway 1.8s ease-in-out infinite}
[data-motion=full] .is-waving .al-arm-r{animation:k-wave 1s ease-in-out infinite}
[data-motion=full] .is-happy .al-all{animation:k-hop .9s ease-in-out infinite}
[data-motion=full] .is-happy .al-arm-l{animation:k-wave .9s ease-in-out infinite reverse}
[data-motion=full] .is-happy .al-arm-r{animation:k-wave .9s ease-in-out infinite}
[data-motion=full] .octopus .oc-hold-1,[data-motion=full] .octopus .oc-tent-5{animation:k-tent 4s ease-in-out infinite}
[data-motion=full] .octopus .oc-hold-3,[data-motion=full] .octopus .oc-tent-4{animation:k-tent 4.6s ease-in-out infinite reverse}
[data-motion=full] .octo-strip .oc-hold{animation:none}
[data-motion=full] .is-giggle .oc-head,[data-motion=full] .is-tickled .oc-head{animation:k-giggle .4s ease-in-out 4}
[data-motion=full] .is-dizzy .oc-stars{animation:k-sway 1.6s ease-in-out infinite}
[data-motion=full] .is-flying .flame-outer{animation:k-flame .28s ease-in-out infinite alternate}
[data-motion=full] .is-flying .flame-mid{animation:k-flame .22s ease-in-out infinite alternate-reverse}
[data-motion=full] .twinkle-a{animation:k-twinkle 5s ease-in-out infinite}[data-motion=full] .twinkle-b{animation:k-twinkle 6s ease-in-out -3s infinite}
[data-motion=full] .bld-anim-flag{animation:k-sway 2s ease-in-out infinite}[data-motion=full] .bld-anim-smoke{animation:k-smoke 4s ease-in-out infinite}[data-motion=full] .bld-anim-water{animation:k-breathe 1.6s ease-in-out infinite}
[data-motion=full] .lever-arm{transition:transform .22s ease-in}
@keyframes k-breathe{50%{transform:scale(1.02,.97)}}
@keyframes k-sway{0%,to{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes k-wave{0%,to{transform:rotate(-10deg)}50%{transform:rotate(16deg)}}
@keyframes k-hop{0%,to{transform:scale(1.05,.94)}45%{transform:translateY(-12px) scale(.97,1.04)}}
@keyframes k-tent{0%,to{transform:rotate(-2.5deg)}50%{transform:rotate(3deg)}}
@keyframes k-giggle{50%{transform:translateY(5px)}}
@keyframes k-flame{from{transform:scale(1,.9)}to{transform:scale(.95,1.1)}}
@keyframes k-twinkle{50%{opacity:.45}}
@keyframes k-smoke{50%{transform:translateY(-5px)}}
`.trim();
const fix = s => s.replace(/(\d\.\d*?[1-9])0+(?=[^\d])/g, '$1').replace(/ +\/>/g, '/>');
const out = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><style>${css}</style><defs>${fix(defs)}</defs>${fix(syms)}\n</svg>\n`;
writeFileSync(fileURLToPath(new URL('../sprites.svg', import.meta.url)), out);
console.log(out.length, 'bytes', (out.match(/<symbol/g) || []).length, 'symbols');
