// Hand-authored art for the angle slingshot. Run: node build-sling-sprites.mjs  -> ../sling-sprites.svg
// Self-contained: every id here starts with g-sl- or c-sl-, so the file can sit beside sprites.svg and lesson-sprites.svg.
import { writeFileSync } from 'node:fs';
const n = v => +(+v).toFixed(1), n2 = v => +v.toFixed(2);
let defs = '', syms = '';
const st = s => s.map((x, i) => { const [c, o, a] = Array.isArray(x) ? x : [x, i / (s.length - 1)]; return `<stop offset="${n2(o)}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`; }).join('');
const lg = (id, s, d = [0, 0, 0, 1]) => { defs += `<linearGradient id="g-sl-${id}" x1="${d[0]}" y1="${d[1]}" x2="${d[2]}" y2="${d[3]}">${st(s)}</linearGradient>`; };
const rg = (id, s, c = [.36, .26, .85]) => { defs += `<radialGradient id="g-sl-${id}" cx="${c[0]}" cy="${c[1]}" r="${c[2]}">${st(s)}</radialGradient>`; };
const clip = (id, d) => { defs += `<clipPath id="c-sl-${id}"><path d="${d}"/></clipPath>`; };
const u = id => `url(#g-sl-${id})`;
const sym = (id, w, h, body) => { syms += `\n<symbol id="${id}" viewBox="0 0 ${w} ${h}">${body.replace(/\s*\n\s*/g, '')}</symbol>`; };
const g = (c, inner, a = '') => `<g class="${c}"${a}>${inner}</g>`;
const S = (c, w = 4) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const C = (x, y, r, f, o = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${o}/>`;
const E = (x, y, a, b, f, o = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" ${o}/>`;
const R = (x, y, w, h, r, f, o = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${f}" ${o}/>`;
const L = (d, c, w = 4, o = '') => `<path d="${d}" fill="none" ${S(c, w)} ${o}/>`;
const op = v => `opacity="${v}"`;
const star = (cx, cy, r, k = .55, a0 = -90, pts = 5) => 'M' + [...Array(pts * 2)].map((_, i) => { const a = (a0 + i * 180 / pts) * Math.PI / 180, q = i % 2 ? r * k : r; return `${n(cx + Math.cos(a) * q)} ${n(cy + Math.sin(a) * q)}`; }).join('L') + 'Z';
const fluff = (cx, cy, rx, ry, k, ph = 0) => { const p = [...Array(k)].map((_, i) => { const a = ph + i / k * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  return p.reduce((d, q, i) => { const r = p[(i + 1) % k], l = Math.hypot(r[0] - q[0], r[1] - q[1]) * .56; return d + `A${n(l)} ${n(l)} 0 0 1 ${n(r[0])} ${n(r[1])}`; }, `M${n(p[0][0])} ${n(p[0][1])}`) + 'Z'; };
// a limb is a thick outlined line with a round mitten
const limb = (d, c, ln, w, hand, hc = c) => L(d, ln, w + 8) + L(d, c, w) + (hand ? C(hand[0], hand[1], hand[2], hc, S(ln, 4)) : '');

// ---------- palette ----------
const K = '#16363A', CR = '#FFF4DE', MU = '#FFC94A', TO = '#E8503A', GE = '#8A4E1C', FACE = '#24302F';
rg('eye', ['#FFFFFF', ['#FFFFFF', .62], '#D3E2DC'], [.45, .4, .62]);
lg('gold', ['#FFE48C', ['#FFC03E', .5], '#D98324']);
lg('red', ['#FF8462', ['#E8503A', .55], '#B5332D']);
lg('steel', ['#DCEBE2', ['#8FB3AB', .5], '#4F7774'], [0, 0, 1, 0]);
lg('teal', ['#5CB3A8', ['#2F7F78', .55], '#1D5558']);
lg('cream', ['#FFFDF4', ['#FFF0D2', .55], '#E2BE93']);
rg('bub', [['#E8FFF6', 0, .04], ['#CFF5EA', .72, .07], ['#E8FFF6', .93, .3], ['#FFFFFF', 1, .85]], [.5, .5, .5]);

// ---------- face parts ----------
const eye = (x, y, r, iris, dx = 0, dy = 0, k = 1) => C(x, y, r, u('eye'), S('#24413F', 2.5)) + C(x + dx + r * .06, y + dy + r * .1, r * .66 * k, iris) + C(x + dx + r * .06, y + dy + r * .12, r * .44 * k, '#15282B') + C(x + dx - r * .2 * k, y + dy - r * .24 * k, r * .24, '#fff') + C(x + dx + r * .28 * k, y + dy + r * .34 * k, r * .12, '#fff');
const joy = (x, y, r) => L(`M${n(x - r)} ${n(y + r * .35)}Q${x} ${n(y - r * 1.05)} ${n(x + r)} ${n(y + r * .35)}`, FACE, Math.max(4.5, r * .36));
const grin = (x, y, w, h) => P(`M${x - w} ${y}Q${x} ${n(y + h * .35)} ${x + w} ${y}Q${n(x + w * .85)} ${y + h} ${x} ${y + h}Q${n(x - w * .85)} ${y + h} ${x - w} ${y}Z`, '#5A1F2B', S('#3A1820', 3)) + P(`M${n(x - w * .5)} ${n(y + h * .8)}Q${x} ${n(y + h * .35)} ${n(x + w * .5)} ${n(y + h * .8)}Q${x} ${n(y + h * 1.08)} ${n(x - w * .5)} ${n(y + h * .8)}Z`, '#FF8F86');
const cheeks = (a, b, y, r, c = '#FF8F7A') => E(a, y, r, r * .66, c, op(.7)) + E(b, y, r, r * .66, c, op(.7));
const pout = (x, y, w) => L(`M${x - w} ${y + 4}Q${x} ${y - w * .8} ${x + w} ${y + 4}`, FACE, 4.5) + L(`M${n(x - w * .42)} ${y + 10}q${n(w * .42)} 4 ${n(w * .84)} 0`, FACE, 3, op(.55));
// brow: t > 0 = grumpy (inner end low), t < 0 = worried (inner end high)
const brows = (a, b, y, w, t, c, k = 6) => L(`M${a - w} ${y - t}Q${a} ${y - 3} ${a + w} ${y + t}M${b - w} ${y + t}Q${b} ${y - 3} ${b + w} ${y - t}`, c, k);

// ---------- sling: 240x240, pivot 120,110 ----------
// The arm points to 0 degrees (right). Rotate .sl-arm about 120,110 by MINUS the angle, or set --sl-angle on the <svg>.
lg('wood', ['#FFD79A', ['#E39A52', .55], '#A85F2E']);
const TIP = [[206, 62], [206, 158]], REST = 178, PULL = 60;
const pouch = x => P(`M${x - 3} 92Q${x - 18} 110 ${x - 3} 128Q${x + 6} 128 ${x + 5} 119Q${x - 4} 110 ${x + 5} 101Q${x + 6} 92 ${x - 3} 92Z`, u('red'), S('#7E2324', 3.5));
const line = (c, a, x, y, col, w) => `<line class="${c}" x1="${a[0]}" y1="${a[1]}" x2="${x}" y2="${y}" ${S(col, w)}/>`;
const bands = x => [0, 1].map(i => { const y = i ? 124 : 96, a = TIP[i], k = 'ab'[i]; return line('sl-band-' + k, a, x - 3, y, '#7E2324', 11) + line('sl-band-' + k, a, x - 3, y, '#FF9A6B', 5); }).join('');
// the shot is 60x60 with its centre at 30,32; .sl-up turns it back so its face stays upright
const up = (x, c) => `<g class="sl-up" style="transform-origin:${n(x + 19.6)}px 110px"><g class="${c}" transform="translate(${x - 2} 87) scale(.72)"></g></g>`;
const fork = 'M120 110H150Q160 110 166 98L180 72Q188 60 206 62M150 110Q160 110 166 122L180 148Q188 160 206 158';
sym('sling', 240, 240, `<g class="sling">
${g('sl-base', E(120, 226, 76, 10, '#0B2427', op(.3)) + P('M84 128Q86 112 120 112Q154 112 156 128L162 160H78Z', u('teal'), S('#174A4A')) + P('M46 222Q40 222 41 212L46 170Q48 158 62 158H178Q192 158 194 170L199 212Q200 222 194 222Z', u('teal'), S('#174A4A')) + L('M60 168H150', '#fff', 5, op(.45)) + R(58, 176, 124, 38, 13, '#FFF9EA', S(GE, 4)) + C(50, 190, 3, MU) + C(190, 190, 3, MU))}
${g('sl-arm', L(fork, '#7A3F1E', 27) + L(fork, u('wood'), 19) + L(fork, '#D98B47', 19) + L('M130 105H148Q158 104 163 93L176 69', '#FFE3B4', 4.5, op(.85)) + L('M168 128L180 151', '#A85F2E', 4, op(.6))
  + TIP.map(([x, y]) => C(x, y, 12, u('gold'), S(GE, 4)) + C(x - 3.5, y - 3.5, 3, '#fff', op(.9))).join('')
  + g('sl-rest', bands(REST) + g('sl-pouch', pouch(REST) + up(REST, 'sl-shot')))
  + g('sl-stretch', bands(PULL) + pouch(PULL) + up(PULL, 'sl-shot-pulled')))}
${g('sl-pivot', C(120, 110, 19, u('gold'), S(GE, 4)) + P(star(120, 111, 11.5), CR, S(GE, 2.5)))}</g>`);

// ---------- star-jelly shots: 60x60, all round ----------
[['#FFF6C4', '#FFC94A', '#D98324', GE, '#FFF4DE'], ['#E2FFFB', '#7FD8D8', '#2F8CA0', '#1F6374', '#FFF4DE'], ['#FFE1E6', '#F78FA8', '#C44A78', '#7A2450', '#FFE98A']].forEach(([a, b, c, ln, s], i) => {
  rg('shot' + (i + 1), [a, [b, .5], c]);
  const top = [P('M30 9Q24 3 30 -2Q36 3 30 9Z', a, S(ln, 3)), L('M30 7Q26-1 32-3Q38-4 37 1', ln, 4), C(22, 5, 4, a, S(ln, 3)) + C(37, 4, 5, a, S(ln, 3))][i];
  sym('shot-' + (i + 1), 60, 60, `<g class="shot">${top}${C(30, 32, 24, u('shot' + (i + 1)), S(ln, 3.5))}${P(star(30, 34, 18, .6), s, op(.55))}${L('M14 27Q17 17 26 14', '#fff', 4.5, op(.9))}${C(43, 45, 2.5, '#fff', op(.8))}
  ${C(22, 32, 3.6, K)}${C(38, 32, 3.6, K)}${C(23.2, 30.7, 1.3, '#fff')}${C(39.2, 30.7, 1.3, '#fff')}${P('M25 37.500Q30 40 35 37.500Q34 45 30 45Q26 45 25 37.500Z', '#5A1F2B')}${cheeks(17, 43, 38, 4, '#F2694E')}</g>`);
});

// ---------- space pirates: 160x180, feet near y=170 ----------
const flag = (x, y, ln) => g('pi-flag', L(`M${x} ${y + 12}V${y - 46}`, GE, 5) + P(`M${x + 2} ${y - 46}Q${x + 14} ${y - 53} ${x + 24} ${y - 45}T${x + 44} ${y - 45}V${y - 20}Q${x + 34} ${y - 14} ${x + 24} ${y - 20}T${x + 2} ${y - 20}Z`, '#FFFDF4', S('#7F9C94', 3)) + C(x, y, 9, ln[0], S(ln[1], 4)));
const pirate = (k, { c, ln, feet, sh, body, over = '', behind = '', face }) => {
  rg('p' + k, c); const m = c[1][0], arm = (d, x, y) => limb(d, m, ln, 11, [x, y, 9.5]);
  const [xl, xr, y] = sh;
  sym('pirate-' + k, 160, 180, `<g class="pirate"><g class="pi-shadow">${E(80, 172, 48, 7, '#0B2427', op(.28))}</g><g class="pi-all">
  ${E(80 - feet, 166, 15, 9, '#8A4B35', S('#4A2418'))}${E(80 + feet, 166, 15, 9, '#8A4B35', S('#4A2418'))}${behind}
  ${g('pi-down-l', arm(`M${xl} ${y}Q${xl - 16} ${y + 8} ${xl - 7} ${y + 22}`, xl - 5, y + 23))}${g('pi-down-r', arm(`M${xr} ${y}Q${xr + 16} ${y + 8} ${xr + 7} ${y + 22}`, xr + 5, y + 23))}
  ${g('pi-up-l', arm(`M${xl} ${y}Q${xl - 16} ${y - 4} ${xl - 14} ${y - 24}`, xl - 14, y - 27))}${g('pi-up-r', arm(`M${xr} ${y}Q${xr + 16} ${y - 4} ${xr + 14} ${y - 24}`, xr + 14, y - 27))}
  ${P(body, u('p' + k), S(ln))}${over}
  ${g('pi-idle', face.idle)}${g('pi-giggle', face.giggle)}${g('pi-surprised', face.surprised)}${g('pi-float', face.float)}${face.top || ''}
  ${flag(xr + 14, y - 27, [m, ln])}</g>
  ${g('pi-bubble', C(80, 88, 84, u('bub'), S('#EFFFF8', 3)) + L('M18 66Q28 34 58 22', '#fff', 7, op(.9)) + C(134, 128, 5, '#fff', op(.9)))}</g>`);
};
// 1: wide dumpling, spotted bandana, star eye patch
{ const ln = '#43296F', x = [56, 106], y = 112, r = 18;
  const patch = L('M26 84L92 106M120 104L140 92', K, 4.5) + P('M88 98Q106 92 124 98Q127 126 106 131Q85 126 88 98Z', '#1D5558', S(K, 4)) + P(star(106, 112, 10), MU, S(GE, 2));
  const E1 = (...a) => eye(x[0], y, r, '#E07B39', ...a), br = (t, yy) => L(`M${x[0] - 17} ${yy - t}Q${x[0]} ${yy - 4} ${x[0] + 16} ${yy + t}`, ln, 6);
  pirate(1, { c: ['#E6D3FF', ['#A884DC', .5], '#6545A0'], ln, feet: 26, sh: [20, 140, 126],
    body: 'M80 58C128 58 152 92 150 126C148 160 118 168 80 168C42 168 12 160 10 126C8 92 32 58 80 58Z',
    over: E(80, 152, 36, 13, '#F3E8FF', op(.55)) + P('M134 82Q158 66 158 84Q156 96 140 92Q156 100 148 112Q136 112 132 92Z', u('red'), S('#7E2324')) + P('M13 98C18 64 46 46 80 46C114 46 142 64 147 98Q80 70 13 98Z', u('red'), S('#7E2324')) + [[42, 74], [66, 60], [94, 58], [120, 74], [80, 72]].map(p => C(...p, 5, CR)).join('') + L('M32 74Q42 60 56 55', '#fff', 5, op(.6)),
    face: { top: patch, idle: E1(2, 2) + br(5, 91) + pout(80, 138, 11) + cheeks(34, 126, 138, 11),
      giggle: joy(x[0], y + 2, 14) + br(-2, 88) + grin(80, 132, 18, 22) + cheeks(34, 126, 136, 12),
      surprised: C(x[0], y, 21, u('eye'), S('#24413F', 2.5)) + C(x[0], y, 8, '#15282B') + C(x[0] - 3, y - 3, 3, '#fff') + br(-3, 83) + E(80, 142, 9, 11, '#5A1F2B', S('#3A1820', 3)) + E(80, 147, 5, 4, '#FF8F86') + cheeks(34, 126, 138, 9),
      float: E1(3, -4) + br(-6, 88) + L('M66 140Q73 134 80 140T94 140', FACE, 4.5) + cheeks(34, 126, 137, 11) } }); }
// 2: tall square-jawed loaf with side fins, plum cocked hat, striped shirt, one proud tooth
{ const ln = '#1D5F6B', X = [58, 102], y = 88, r = 17, H = '#5E2450', body = 'M50 40H110C122 40 126 52 127 70L134 126C138 158 128 169 104 169H56C32 169 22 158 26 126L33 70C34 52 38 40 50 40Z'; clip('p2', body);
  const eyes = (...a) => eye(X[0], y, r, '#C9553A', ...a) + eye(X[1], y, r, '#C9553A', ...a), tooth = R(86, 112, 10, 10, 2.5, '#FFFDF4', S(FACE, 2.5));
  const fin = s => { const q = v => 80 + s * v; return P(`M${q(44)} 78Q${q(68)} 62 ${q(70)} 76Q${q(80)} 86 ${q(68)} 94Q${q(70)} 106 ${q(46)} 106Z`, '#FF9A7A', S('#8C3F2F')) + L(`M${q(52)} 84L${q(64)} 80M${q(52)} 92L${q(66)} 92`, '#8C3F2F', 2.5); };
  lg('plum', ['#D67FB4', ['#9A3F7C', .6], '#6E2A5A']);
  pirate(2, { c: ['#DFFBF6', ['#74CDCB', .5], '#3A93A0'], ln, feet: 24, sh: [30, 130, 134], body, behind: fin(-1) + fin(1),
    over: `<g clip-path="url(#c-sl-p2)">${P('M10 134Q80 146 150 134V172H10Z', '#FFF4DE')}${L('M14 146Q80 158 146 146M14 161Q80 173 146 161', '#D9533C', 7)}</g>` + P(body, 'none', S(ln)) + L('M28 135Q80 146 132 135', ln, 3.5),
    face: { idle: eyes(0, 2) + brows(...X, 68, 14, 4, '#174A55', 7) + L('M64 120Q80 107 98 120', FACE, 4.5) + tooth + cheeks(43, 117, 111, 9),
      giggle: joy(X[0], y + 3, 13) + joy(X[1], y + 3, 13) + brows(...X, 66, 12, -2, '#174A55', 6.5) + grin(80, 108, 19, 21) + R(86, 110.5, 9, 7.5, 2, '#FFFDF4') + cheeks(43, 117, 111, 10),
      surprised: X.map(x => C(x, y, 20, u('eye'), S('#24413F', 2.5)) + C(x, y, 7.5, '#15282B') + C(x - 3, y - 3, 3, '#fff')).join('') + E(80, 119, 9, 9.5, '#5A1F2B', S('#3A1820', 3)) + cheeks(43, 117, 114, 8),
      float: eyes(2, -4) + brows(...X, 66, 12, -5, '#174A55', 6.5) + L('M66 119Q73 113 80 119T94 119', FACE, 4.5) + cheeks(43, 117, 112, 9),
      top: P('M20 56C8 44 6 24 18 14C32 24 46 18 58 10Q80 -4 102 10C114 18 128 24 142 14C154 24 152 44 140 56Q112 42 80 50Q48 42 20 56Z', u('plum'), S(H)) + L('M22 50Q50 38 80 44Q110 38 138 50', MU, 5) + L('M20 24Q32 32 46 25', '#fff', 4.5, op(.6)) + P(star(80, 23, 12), u('gold'), S(GE, 3)) } }); }
// 3: little onion with handle ears and a paper boat hat
{ const ln = '#2E4A80', X = [58, 102], y = 110, r = 18;
  const eyes = (...a) => eye(X[0], y, r, '#A8562E', ...a) + eye(X[1], y, r, '#A8562E', ...a);
  const ear = (x, s) => C(x, 104, 18, '#8FB0E6', S(ln)) + C(x + s * 1, 104, 10, '#FFB9A0');
  pirate(3, { c: ['#EAF3FF', ['#96B6EA', .5], '#5073B8'], ln, feet: 24, sh: [28, 132, 138], behind: ear(20, 1) + ear(140, -1),
    body: 'M80 50C108 50 128 82 136 116C143 148 126 168 80 168C34 168 17 148 24 116C32 82 52 50 80 50Z',
    over: E(80, 152, 34, 12, '#F4F9FF', op(.6)) + L('M40 88Q46 76 54 70', '#fff', 6, op(.75)) + C(11, 121, 6, 'none', S(MU, 3.5)),
    face: { idle: eyes(-2, 1) + brows(...X, 88, 13, 4, ln, 6) + pout(80, 138, 9) + cheeks(40, 120, 136, 10) + [[33, 128], [38, 124], [122, 124], [127, 128]].map(p => C(...p, 1.8, ln, op(.6))).join(''),
      giggle: joy(X[0], y + 3, 13) + joy(X[1], y + 3, 13) + brows(...X, 88, 11, -2, ln, 5.5) + grin(80, 130, 15, 20) + R(76, 131.5, 8, 6.5, 2, '#FFFDF4') + cheeks(40, 120, 134, 11),
      surprised: X.map(x => C(x, y, 20.5, u('eye'), S('#24413F', 2.5)) + C(x, y, 7.5, '#15282B') + C(x - 3, y - 3, 3, '#fff')).join('') + E(80, 142, 8, 9.5, '#5A1F2B', S('#3A1820', 3)) + cheeks(40, 120, 137, 9),
      float: eyes(2, -4) + brows(...X, 86, 11, -5, ln, 5.5) + L('M68 138Q74 132 80 138T92 138', FACE, 4.5) + cheeks(40, 120, 135, 10),
      top: g('pi-hat', P('M80 6L112 56H48Z', u('cream'), S('#9A7449')) + L('M80 8V54', '#D9B98C', 3) + P('M26 46Q80 62 134 46L118 76Q80 88 42 76Z', u('cream'), S('#9A7449')) + P(star(80, 67, 9), TO) + L('M38 56Q50 60 62 61', '#fff', 4), ' transform="rotate(-5 80 60)"') } }); }

// ---------- Captain Grumpy: 320x300, feet near y=286 ----------
rg('cap', ['#F2ECF7', ['#B4A5CB', .45], '#6B5C88']);
{ const ln = '#40345A', X = [122, 198], y = 134, r = 23, body = 'M160 66C232 66 266 122 268 190C270 262 232 284 160 284C88 284 50 262 52 190C54 122 88 66 160 66Z'; clip('cap', body);
  const BIC = 'M36 114C10 96 6 54 26 28C62 46 84 26 108 8Q160 -22 212 8C236 26 258 46 294 28C314 54 310 96 284 114C252 82 206 78 160 88C114 78 68 82 36 114Z';
  const RD = '#7E2324', sleeve = (d, h) => limb(d, TO, RD, 22, null) + C(h[0], h[1], 15, MU, S(GE, 4)) + C(h[2], h[3], 13.5, '#C4B6D8', S(ln, 4));
  const eyes = (...a) => eye(X[0], y, r, '#3F8F9A', ...a) + eye(X[1], y, r, '#3F8F9A', ...a);
  // eyebrows like two fluffy caterpillars
  const brow = (t, dy) => X.map((x, i) => `<g transform="rotate(${(i ? -1 : 1) * t} ${x} ${104 + dy})">${P(fluff(x, 104 + dy, 27, 10, 9, .2), u('cream'), S('#9A7449', 3.5))}</g>`).join('');
  const half = up => { const f = up ? 'M160 162C146 154 122 158 104 168C88 176 74 172 74 158C74 148 84 144 90 150C80 128 50 138 52 162C54 190 88 204 116 200C138 197 154 188 160 176Z' : 'M160 162C144 152 118 160 104 176C94 188 86 206 70 210C84 220 108 218 122 206C138 200 154 190 160 176Z';
    const p = P(f, u('cream'), S('#9A7449', 4)) + L(up ? 'M146 172Q122 178 104 184M134 184Q118 190 98 190' : 'M146 172Q124 180 108 198M134 186Q124 194 112 206', '#D3A873', 3.5); return p + `<g transform="translate(320 0) scale(-1 1)">${p}</g>`; };
  const nose = E(160, 156, 15, 12, '#E58FA0', S(ln, 4)) + E(155, 152, 4.5, 3, '#fff', op(.8));
  const stU = half(1) + nose, stD = half(0) + nose, lip = L('M146 209Q160 198 174 209', FACE, 5.5) + L('M152 217q8 4 16 0', FACE, 3.5, op(.6));
  sym('captain', 320, 300, `<g class="captain">${E(160, 288, 92, 9, '#0B2427', op(.28))}<g class="ca-all">
  ${E(118, 280, 28, 13, '#4A2F3F', S('#2B1B28'))}${E(202, 280, 28, 13, '#4A2F3F', S('#2B1B28'))}
  ${g('ca-arms-up', sleeve('M66 214Q34 200 34 164', [34, 158, 33, 142]) + sleeve('M254 214Q286 200 286 164', [286, 158, 287, 142]))}
  ${g('ca-arms-hip', sleeve('M68 206Q24 214 44 244', [50, 249, 62, 254]) + sleeve('M252 206Q296 214 276 244', [270, 249, 258, 254]))}
  ${P(body, u('cap'), S(ln))}<g clip-path="url(#c-sl-cap)">${P('M40 200Q160 236 280 200V300H40Z', u('red'))}${P('M130 214Q160 222 190 214L178 300H142Z', CR)}${L('M130 212L142 300M190 212L178 300', RD, 4)}${P('M108 206L132 214L140 262L112 240Z', '#FF9A7A', S(RD, 3))}${P('M212 206L188 214L180 262L208 240Z', '#FF9A7A', S(RD, 3))}${L('M40 200Q160 238 280 200', RD, 4)}</g>${P(body, 'none', S(ln, 4.5))}
  ${[232, 254].map(v => C(160, v, 5, MU, S(GE, 2.5))).join('')}
  ${[[62, 204], [258, 204]].map(([x, v]) => L(`M${x - 11} ${v + 6}v9M${x} ${v + 8}v10M${x + 11} ${v + 6}v9`, GE, 7) + L(`M${x - 11} ${v + 6}v9M${x} ${v + 8}v10M${x + 11} ${v + 6}v9`, MU, 3.5) + E(x, v, 22, 9, u('gold'), S(GE, 4))).join('')}
  ${g('ca-idle', eyes(1, 3) + brow(20, 6) + lip + cheeks(82, 238, 160, 13) + stU)}
  ${g('ca-giggle', joy(X[0], y + 4, 18) + joy(X[1], y + 4, 18) + brow(-5, 3) + grin(160, 190, 22, 27) + cheeks(80, 240, 154, 14) + stU)}
  ${g('ca-surprised', X.map(x => C(x, y, 27, u('eye'), S('#24413F', 3)) + C(x, y, 10, '#15282B') + C(x - 4, y - 4, 4, '#fff')).join('') + brow(-9, -1) + E(160, 208, 12, 14, '#5A1F2B', S('#3A1820', 3.5)) + E(160, 215, 7, 5, '#FF8F86') + stU)}
  ${g('ca-pout', eyes(7, 7) + brow(-15, 4) + L('M140 210Q147 203 153 209T167 209T180 210', FACE, 5) + E(82, 168, 19, 15, '#FF9F92', op(.75)) + E(238, 168, 19, 15, '#FF9F92', op(.75)) + P('M224 156Q233 168 224 172Q215 168 224 156Z', '#BDF1F0', S('#2F8CA0', 2.5)) + stD)}
  ${g('ca-glad', joy(X[0], y + 4, 18) + eye(X[1], y, r, '#3F8F9A', 2, 0) + brow(-7, 2) + grin(160, 188, 26, 30) + cheeks(80, 240, 156, 15) + stU)}
  ${g('ca-arms-fold', limb('M70 222Q92 258 156 248', TO, RD, 21) + limb('M250 222Q228 258 164 248', TO, RD, 21) + C(150, 252, 13, '#C4B6D8', S(ln, 4)) + C(172, 246, 13, '#C4B6D8', S(ln, 4)))}
  ${g('ca-arms-belly', limb('M70 220Q84 258 112 252', TO, RD, 21) + C(122, 250, 14, '#C4B6D8', S(ln, 4)) + limb('M250 220Q236 258 208 252', TO, RD, 21) + C(198, 250, 14, '#C4B6D8', S(ln, 4)))}
  ${g('ca-hat', P(BIC, u('teal'), S('#174A4A', 5)) + L('M34 38C66 52 88 34 112 16Q160 -14 208 16C232 34 254 52 286 38', MU, 6) + L('M38 100C72 72 116 68 160 78C204 68 248 72 282 100', MU, 8) + L('M34 54Q56 62 78 52', '#fff', 6, op(.55)) + C(34, 34, 9, u('gold'), S(GE, 3.5)) + C(286, 34, 9, u('gold'), S(GE, 3.5)) + P(star(160, 38, 27), u('gold'), S(GE, 4)) + L('M149 32Q152 24 158 20', '#fff', 4.5))}
  ${g('ca-broom', limb('M252 212Q286 214 284 188', TO, RD, 22) + L('M298 84L276 232', GE, 13) + L('M298 84L276 232', '#E39A52', 6) + P('M264 226L292 230Q312 262 306 292Q276 300 238 284Q256 260 264 226Z', u('gold'), S(GE)) + L('M268 246Q262 268 254 284M280 246Q278 270 272 290M291 246Q296 270 291 291', '#C9762A', 3.5) + L('M264 232L292 236', '#B5332D', 8) + C(286, 176, 15, MU, S(GE, 4)) + C(287, 162, 14, '#C4B6D8', S(ln, 4)))}
  </g></g>`); }

// ---------- tower blocks: 1 grid step = 20 units, edges flush with the viewBox ----------
// biscuit = pirate ship's biscuit; tin = the biscuit tin
lg('bis', ['#FFE6AE', ['#F4B868', .55], '#CF8440']); lg('tin', ['#E8F6EE', ['#A3CEC4', .5], '#5F9490']);
const BL = '#8A4B22', TL = '#2C5452';
const biscuit = (w, h) => { let holes = ''; const cx = Math.max(1, Math.round(w / 20)), cy = Math.max(1, Math.round(h / 20));
  for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) if (Math.min(cx, cy) === 1 || (i + j) % 2 === 0 || cx * cy === 4) holes += C((i + .5) * w / cx, (j + .5) * h / cy, 2.3, '#A8622F');
  return R(1.5, 1.5, w - 3, h - 3, 6, u('bis'), S(BL, 3)) + holes + L(w > h ? `M8 5.500H${Math.min(w - 12, 60)}` : `M6 9V${h * .55}`, '#FFF9E2', 3, op(.9)); };
const tin = (w, h) => { const b = w > h * 2 || h > w * 2; const band = b ? '' : R(3, h * .36, w - 6, h * .3, 0, '#F2785E') + P(star(w / 2, h * .515, 6.5), CR);
  return R(1.5, 1.5, w - 3, h - 3, 4, u('tin'), S(TL, 3)) + band + (b ? (w > h ? R(w * .3, 3, w * .4, h - 6, 0, '#F2785E') : R(3, h * .34, w - 6, h * .32, 0, '#F2785E')) : '') + [[7, 7], [w - 7, 7], [7, h - 7], [w - 7, h - 7]].map(p => C(...p, 1.9, TL)).join('') + L(w > h ? `M14 5.500H${w * .28}` : `M${b ? 6 : 12} ${b ? 13 : 5.5}${b ? `V${h * .3}` : `H${w - 14}`}`, '#fff', 2.5, op(.9)); };
[['plank', 160, 20], ['post', 20, 80], ['cube', 40, 40]].forEach(([k, w, h]) => { sym(`block-${k}-biscuit`, w, h, biscuit(w, h)); sym(`block-${k}-tin`, w, h, tin(w, h)); });
const roof = 'M36 4Q40 1 44 4L77 34Q79 38.5 74 38.500H6Q1 38.5 3 34Z';
sym('block-roof-biscuit', 80, 40, P(roof, u('bis'), S(BL, 3)) + [[40, 16], [27, 29], [40, 29], [53, 29]].map(p => C(...p, 2.3, '#A8622F')).join('') + L('M16 26L34 10', '#FFF9E2', 3, op(.9)));
sym('block-roof-tin', 80, 40, P(roof, u('tin'), S(TL, 3)) + P('M24.5 16.500H55.500L66 27H14Z', '#F2785E') + P(star(40, 21.5, 5.5), CR) + L('M30 11L36 6', '#fff', 2.5));
const keg = 'M8 1.500H32Q38.5 13 38.5 25T32 48.500H8Q1.5 37 1.5 25T8 1.500Z';
sym('block-barrel-biscuit', 40, 50, P(keg, u('bis'), S(BL, 3)) + L('M14 3Q9 25 14 47M26 3Q31 25 26 47', '#C98443', 2.5) + L('M4.5 13H35.500M4.5 37H35.5', '#A8622F', 4.5) + P(star(20, 25, 7), CR, S(BL, 2)));
sym('block-barrel-tin', 40, 50, P(keg, u('tin'), S(TL, 3)) + P('M3 17H37Q39 25 37 33H3Q1 25 3 17Z', '#F2785E') + P(star(20, 25, 7), CR) + L('M4.5 11H35.500M4.5 39H35.5', TL, 3) + L('M10 6V8', '#fff', 3));
sym('rubble', 160, 70, `<g class="rubble">${[[34, 42, 20, 7], [126, 42, 20, 7], [80, 34, 26, 9], [57, 50, 17, 7], [104, 50, 17, 7]].map(([x, y, r, k], i) => g('rb-puff', P(fluff(x, y, r, r * .8, k), i % 2 ? '#FFF7E4' : '#EFE6CF', S('#8FA79C', 3)))).join('')}
${g('rb-bits', `<g transform="rotate(-14 40 58)">${R(24, 50, 30, 15, 4, u('bis'), S(BL, 3))}${C(33, 57.5, 2, '#A8622F')}${C(44, 57.5, 2, '#A8622F')}</g><g transform="rotate(11 116 57)">${R(100, 49, 32, 15, 3, u('tin'), S(TL, 3))}${R(110, 51, 11, 11, 0, '#F2785E')}</g>` + P('M70 66L76 50L92 54L94 66Z', u('bis'), S(BL, 3)) + [[14, 64], [148, 63], [62, 66]].map(p => C(...p, 3.5, '#E3A55C', S(BL, 2))).join(''))}</g>`);
sym('tower-rock', 200, 60, `<g>${P('M8 14Q10 4 30 4H172Q192 4 193 15Q194 30 164 36Q150 56 112 57Q64 58 46 40Q10 34 8 14Z', '#B8876A', S('#5F3D30'))}${P('M8 14Q10 4 30 4H172Q192 4 193 15Q160 24 100 23T8 14Z', '#F2D3A2')}${E(70, 38, 13, 6, '#7D5442', op(.6))}${E(134, 35, 9, 5, '#7D5442', op(.6))}${L('M26 10H80', '#fff', 4, op(.6))}</g>`);
sym('tower-flag', 50, 60, `<g>${L('M8 58V6', GE, 6)}${L('M8 58V6', '#E39A52', 2.5)}${g('tw-flag', P('M10 7Q24 1 32 8T47 9L40 20L46 32Q36 36 28 31T10 32Z', u('red'), S('#7E2324', 3.5)) + P(star(26, 20, 7.5), CR))}${C(8, 5, 4.5, MU, S(GE, 2.5))}</g>`);

// ---------- cage: 120x120, flush edges ----------
const bar = (x, a, b) => L(`M${x} ${a}V${b}`, GE, 8) + L(`M${x} ${a}V${b}`, MU, 3.5);
sym('cage', 120, 120, `<g class="cage">${R(6, 8, 108, 104, 8, '#123C42')}${g('cg-in', `<g class="cg-slot" transform="translate(17 13) scale(.54)"></g>`)}
${g('cg-door', [36, 84].map(x => bar(x, 14, 106)).join('') + g('cg-lock', L('M77 78V71a7 7 0 0 1 14 0V78', '#DCEBE2', 5) + R(71, 77, 26, 22, 6, u('red'), S('#7E2324', 3.5)) + P(star(84, 88, 7), CR)))}
${g('cg-door-open', L('M112 16L136 26V110L112 106', GE, 9) + L('M112 16L136 26V110L112 106', MU, 4) + L('M124 22V107', GE, 7) + L('M124 22V107', MU, 3))}
${bar(9, 10, 110)}${bar(111, 10, 110)}${R(1.5, 1.5, 117, 14, 6, u('gold'), S(GE, 3))}${R(1.5, 104.5, 117, 14, 6, u('gold'), S(GE, 3))}${L('M9 6H50', '#FFFBE3', 3)}</g>`);

// ---------- cloud, rock, impact star ----------
rg('cloud', ['#FFFFFF', ['#F6ECD6', .6], '#B9CBBF'], [.4, .2, .9]);
sym('cloud', 240, 220, `<g class="cloud">${g('cl-back', P(fluff(120, 116, 92, 76, 11, .3), '#A9C0B4', S('#6F8F86', 4)))}${g('cl-main', P(fluff(120, 112, 80, 68, 9, .1), u('cloud'), S('#8FA79C', 4)) + L('M52 92Q60 62 90 50', '#fff', 9, op(.9)) + L('M150 164Q172 160 180 142M70 158Q82 168 98 166', '#A9C0B4', 5))}${g('cl-face', L('M84 112q10 8 20 0M136 112q10 8 20 0', K, 5.5) + E(120, 130, 6, 5, '#5A1F2B') + cheeks(76, 164, 126, 9, '#F6A273'))}
${g('cl-wisps', L('M34 150Q22 118 48 98Q50 62 88 60M206 150Q220 118 192 98Q190 62 152 60M70 188Q120 206 170 188', '#DCE8DC', 7, 'stroke-dasharray="34 16"'))}</g>`);
rg('rock', ['#F0D2B4', ['#BC8B6C', .5], '#74503F']);
sym('rock', 120, 110, `<g class="rock">${P('M26 26Q44 6 68 12Q98 10 106 38Q120 62 100 84Q82 106 54 98Q22 102 14 72Q6 44 26 26Z', u('rock'), S('#5F3D30', 4.5))}${E(86, 32, 10, 7, '#7D5442', op(.6))}${E(32, 80, 9, 6, '#7D5442', op(.6))}${E(92, 74, 7, 5, '#7D5442', op(.6))}${L('M26 46Q32 30 46 24', '#fff', 6, op(.65))}
${g('rk2-idle', L('M36 56q8 7 16 0M68 56q8 7 16 0', FACE, 4.5) + L('M54 72q6 4 12 0', FACE, 4))}${g('rk2-hit', C(44, 54, 8, '#fff', S(FACE, 2.5)) + C(76, 54, 8, '#fff', S(FACE, 2.5)) + C(44, 55, 3.5, FACE) + C(76, 55, 3.5, FACE) + E(60, 75, 5.5, 6.5, '#5A1F2B', S('#3A1820', 2.5)))}${cheeks(32, 88, 67, 6, '#F2785E')}</g>`);
sym('impact-star', 120, 120, `<g class="impact">${P(star(60, 60, 56, .6, -90, 9), MU, S(GE, 4))}${P(star(60, 60, 37, .62, -70, 9), CR)}${[[18, 14], [104, 20], [102, 104], [14, 98]].map(([x, y], i) => P(star(x, y, 9), i % 2 ? '#8EDBE0' : '#FF9A82', S(i % 2 ? '#1F6374' : '#7E2324', 2.5))).join('')}</g>`);

// ---------- planet for the star map, matching planet-numbers ----------
rg('pl', ['#DDF8FF', ['#6DBCE6', .45], '#2F6DA6'], [.34, .26, .9]); defs += '<clipPath id="c-sl-pl"><circle cx="100" cy="114" r="68"/></clipPath>';
{ const pt = (a, r) => `${n(100 + Math.cos(a * Math.PI / 180) * r)} ${n(50 - Math.sin(a * Math.PI / 180) * r)}`, tick = a => `M${pt(a, 47)}L${pt(a, a % 90 ? 40 : 36)}`;
sym('planet-angles', 200, 200, `<g class="planet">${C(100, 112, 84, '#CFEFFF', op(.12))}
<g transform="rotate(-4 100 64)">${P('M46 62V50A54 54 0 0 1 154 50V62ZM76 50H124A24 24 0 0 0 76 50Z', u('gold'), S(GE, 4) + ' fill-rule="evenodd"')}${L([30, 60, 90, 120, 150].map(tick).join(''), GE, 4)}${L('M53 46Q55 28 67 17', '#FFFBE3', 4.5, op(.9))}</g>
${C(100, 114, 68, u('pl'))}<g clip-path="url(#c-sl-pl)">${P('M20 196L96 142L200 150V204H20Z', '#8FE0C4', op(.6))}${P('M20 204L96 142L60 204Z', '#FFE98A', op(.75))}${P('M176 74Q176 176 60 186L120 204H204V70Z', '#0F3236', op(.2))}</g>${C(100, 114, 68, 'none', S('#1F4A75', 4.5))}${L('M46 98Q52 72 76 60', '#fff', 7, op(.65))}
${[78, 122].map(x => C(x, 112, 8, K) + C(x + 3, 109, 2.8, '#fff')).join('')}${P('M84 126Q100 144 116 126Z', '#7B1E3C', S(K, 4))}${E(63, 126, 9, 5.5, '#FF9F8C', op(.75))}${E(137, 126, 9, 5.5, '#FF9F8C', op(.75))}
${L('M22 142C-6 160 34 178 100 172S206 122 176 104', '#0F3236', 4, 'opacity=".55" stroke-dasharray="1 11"')}${C(26, 140, 12, u('shot3'), S('#7A2450', 3.5))}${P(star(26, 141, 6), '#FFE98A')}${C(180, 104, 9, u('shot1'), S(GE, 3.5))}</g>`); }

sym('icon-sling', 24, 24, `<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21.5V16L5 10.5V4.5M12 16L19 10.5V4.5"/><path d="M5 5L9 8M19 5L15 8" stroke-width="1.8"/><circle cx="12" cy="7.6" r="3" fill="currentColor" stroke="none"/></g>`);

// ---------- states and idle motion ----------
const css = `
.pi-giggle,.pi-surprised,.pi-float,.pi-up-l,.pi-up-r,.pi-flag,.pi-bubble,.ca-giggle,.ca-surprised,.ca-pout,.ca-glad,.ca-arms-up,.ca-arms-fold,.ca-arms-belly,.ca-broom,.sl-stretch,.cg-door-open,.cl-wisps,.rk2-hit{display:none}
.is-giggle .pi-giggle,.is-surprised .pi-surprised,.is-surprised .pi-up-l,.is-surprised .pi-up-r,.is-floating .pi-float,.is-floating .pi-up-r,.is-floating .pi-flag,.is-floating .pi-bubble,.is-giggle .ca-giggle,.is-giggle .ca-arms-belly,.is-surprised .ca-surprised,.is-surprised .ca-arms-up,.is-pout .ca-pout,.is-pout .ca-arms-fold,.is-broom .ca-glad,.is-broom .ca-broom,.is-pulled .sl-stretch,.is-open .cg-door-open,.is-thin .cl-wisps,.is-hit .rk2-hit{display:inline}
.is-giggle .pi-idle,.is-surprised .pi-idle,.is-floating .pi-idle,.is-surprised .pi-down-l,.is-surprised .pi-down-r,.is-floating .pi-down-r,.is-floating .pi-shadow,.is-giggle .ca-idle,.is-surprised .ca-idle,.is-pout .ca-idle,.is-broom .ca-idle,.is-giggle .ca-arms-hip,.is-surprised .ca-arms-hip,.is-pout .ca-arms-hip,.is-pulled .sl-rest,.is-open .cg-door,.is-thin .cl-face,.is-thin .cl-main,.is-hit .rk2-idle{display:none}
.is-floating .pi-all{transform:translate(22px,28px) scale(.68)}.is-thin .cl-back{opacity:.28}.is-gone .cloud{opacity:0}
.sl-arm{transform-origin:120px 110px;transform:rotate(calc(var(--sl-angle,0)*-1deg))}
.sl-up{transform:rotate(calc(var(--sl-angle,0)*1deg))}
.pirate{transform-origin:80px 168px}.captain{transform-origin:160px 284px}.tw-flag{transform-origin:8px 20px}
[data-motion=full] .pirate,[data-motion=full] .captain{animation:sl-breathe 2.8s ease-in-out infinite}
[data-motion=full] .is-giggle .pirate,[data-motion=full] .is-giggle .captain{animation:sl-giggle .4s ease-in-out 4}
[data-motion=full] .is-floating .pirate{animation:sl-float 3.6s ease-in-out infinite}
[data-motion=full] .tw-flag{animation:sl-sway 2.4s ease-in-out infinite}
[data-motion=full] .cloud>g{transition:opacity .6s}
@keyframes sl-breathe{50%{transform:scale(1.015,.975)}}
@keyframes sl-giggle{50%{transform:translateY(-5px)}}
@keyframes sl-float{50%{transform:translateY(-6px) rotate(3deg)}}
@keyframes sl-sway{0%,to{transform:skewY(-4deg)}50%{transform:skewY(5deg)}}
`.trim();
const fix = s => s.replace(/ +\/>/g, "/>");
const out = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><style>${css}</style><defs>${defs}</defs>${fix(syms)}\n</svg>\n`;
writeFileSync(new URL('../sling-sprites.svg', import.meta.url), out);
console.log('sling-sprites.svg', out.length, 'bytes', (out.match(/<symbol/g) || []).length, 'symbols');
