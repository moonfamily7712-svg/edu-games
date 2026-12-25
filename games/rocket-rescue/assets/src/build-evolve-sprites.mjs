// Hand-authored art for the evolved aliens (stages 2 to 6). Run: node build-evolve-sprites.mjs  -> ../evolve-sprites.svg
// Stage 1 is alien-1 to alien-4 in sprites.svg. Every id here is alien-F-sN or starts with g-ev- or c-ev-.
// Same 160x180 canvas, al-* parts and is-happy / is-waving states as stage 1. The k-* idle loops live in sprites.svg.
import { writeFileSync } from 'node:fs';
const n = v => +(+v).toFixed(1), n2 = v => +v.toFixed(2);
let defs = '', syms = '', css = '';
const st = s => s.map((x, i) => { const [c, o, a] = Array.isArray(x) ? x : [x, i / (s.length - 1)]; return `<stop offset="${n2(o)}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`; }).join('');
const lg = (id, s, d = [0, 0, 0, 1]) => { defs += `<linearGradient id="g-ev-${id}" x1="${d[0]}" y1="${d[1]}" x2="${d[2]}" y2="${d[3]}">${st(s)}</linearGradient>`; };
const rg = (id, s, c = [.36, .28, .8]) => { defs += `<radialGradient id="g-ev-${id}" cx="${c[0]}" cy="${c[1]}" r="${c[2]}">${st(s)}</radialGradient>`; };
const clip = (id, d) => { defs += `<clipPath id="c-ev-${id}"><path d="${d}"/></clipPath>`; return `clip-path="url(#c-ev-${id})"`; };
const u = id => `url(#g-ev-${id})`;
const g = (c, inner, a = '') => `<g${c ? ` class="${c}"` : ''}${a ? ' ' + a : ''}>${inner}</g>`;
const S = (c, w = 4) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const C = (x, y, r, f, o = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${o}/>`;
const E = (x, y, a, b, f, o = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" ${o}/>`;
const L = (d, c, w = 4, o = '') => `<path d="${d}" fill="none" ${S(c, w)} ${o}/>`;
const op = v => `opacity="${v}"`;
const rot = (a, x, y) => `transform="rotate(${n(a)} ${x} ${y})"`;
const M = s => `<g transform="matrix(-1 0 0 1 160 0)">${s}</g>`;           // mirror left/right
const both = s => M(s) + s;
const curve = (p, close) => { const N = p.length, at = i => close ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))];
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < (close ? N : N - 1); i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`; }
  return d + (close ? 'Z' : ''); };
const samp = (p, m) => { const o = []; for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < m; k++) { const t = k / m, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
  o.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3))); } o.push(p[p.length - 1]); return o; };
// tapered limb through [x, y, halfWidth]
const limb = (pts, fill, line, sw = 4, m = 3) => { const s = samp(pts, m), nor = s.map((q, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l, dx / l, dy / l]; });
  const off = k => s.map((q, i) => [q[0] + nor[i][0] * q[2] * k, q[1] + nor[i][1] * q[2] * k]), e = s[s.length - 1], en = nor[s.length - 1];
  return P(curve([...off(1), [e[0] + en[2] * e[2], e[1] + en[3] * e[2]], ...off(-1).reverse()]), fill, S(line, sw)); };
const fluff = (cx, cy, rx, ry, k, ph = 0) => { const p = [...Array(k)].map((_, i) => { const a = ph + i / k * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  return p.reduce((d, q, i) => { const r = p[(i + 1) % k], l = Math.hypot(r[0] - q[0], r[1] - q[1]) * .56; return d + `A${n(l)} ${n(l)} 0 0 1 ${n(r[0])} ${n(r[1])}`; }, `M${n(p[0][0])} ${n(p[0][1])}`) + 'Z'; };
const starD = (cx, cy, r, k = .55, a0 = -90, pts = 5) => 'M' + [...Array(pts * 2)].map((_, i) => { const a = (a0 + i * 180 / pts) * Math.PI / 180, q = i % 2 ? r * k : r; return `${n(cx + Math.cos(a) * q)} ${n(cy + Math.sin(a) * q)}`; }).join('L') + 'Z';
const spark = (x, y, r, c = '#FFFBE3') => P(`M${x} ${n(y - r)}Q${x} ${y} ${n(x + r)} ${y}Q${x} ${y} ${x} ${n(y + r)}Q${x} ${y} ${n(x - r)} ${y}Q${x} ${y} ${x} ${n(y - r)}Z`, c);

// ---------- shared parts ----------
const GE = '#8A4E1C', FACE = '#24302F';
rg('eye', ['#FFFFFF', ['#FFFFFF', .62], '#D3E2DC'], [.45, .4, .62]);
lg('gold', ['#FFE48C', ['#FFC03E', .5], '#D98324']);
rg('bead', ['#FFFFFF', ['#FFF3B0', .5], '#FFD36A'], [.38, .32, .75]);
const glowG = (id, c) => rg(id, [[c, 0, .75], [c, .5, .4], [c, 1, 0]], [.5, .5, .5]);
glowG('glow1', '#BFF7F2'); glowG('glow2', '#FFE27A'); glowG('glow3', '#FFB56B'); glowG('glow4', '#DDF58E');
const star = (x, y, r, a = 0) => P(starD(x, y, r, .56, -90 + a), u('gold'), S(GE, 3)) + (r > 8 ? C(x - r * .22, y - r * .28, r * .16, '#fff') : '');
const orb = (x, y, r, f = u('gold'), ln = GE) => C(x, y, r, f, S(ln, 3)) + C(x - r * .33, y - r * .33, r * .28, '#fff');
const eye = (x, y, r, iris, lidc) => g('eye', C(x, y, r, u('eye'), S('#24413F', 2.5)) + g('pupil', C(x + r * .06, y + r * .1, r * .66, iris) + C(x + r * .06, y + r * .12, r * .42, '#15282B') + C(x - r * .2, y - r * .24, r * .24, '#fff') + C(x + r * .3, y + r * .36, r * .12, '#fff')) + g('lid', C(x, y, r + .6, lidc, S('#24413F', 2.5)) + L(`M${n(x - r * .7)} ${n(y + r * .2)}Q${n(x)} ${n(y + r * .75)} ${n(x + r * .7)} ${n(y + r * .2)}`, '#24413F', 3)));
const joy = (x, y, r) => L(`M${n(x - r)} ${n(y + r * .35)}Q${n(x)} ${n(y - r * 1.05)} ${n(x + r)} ${n(y + r * .35)}`, FACE, n(Math.max(4, r * .34)));
const grin = (x, y, w, h) => P(`M${n(x - w)} ${n(y)}Q${x} ${n(y + h * .35)} ${n(x + w)} ${n(y)}Q${n(x + w * .85)} ${n(y + h)} ${x} ${n(y + h)}Q${n(x - w * .85)} ${n(y + h)} ${n(x - w)} ${n(y)}Z`, '#5A1F2B', S('#3A1820', 3)) + P(`M${n(x - w * .5)} ${n(y + h * .8)}Q${x} ${n(y + h * .35)} ${n(x + w * .5)} ${n(y + h * .8)}Q${x} ${n(y + h * 1.08)} ${n(x - w * .5)} ${n(y + h * .8)}Z`, '#FF8F86');
const cheeks = (x, d, y, r, c) => E(x - d, y, r, r * .62, c, op(.6)) + E(x + d, y, r, r * .62, c, op(.6));
const smile = (x, y, w, h) => L(`M${n(x - w)} ${n(y)}Q${x} ${n(y + h)} ${n(x + w)} ${n(y)}`, FACE, 4);
const glow = (f, x, y, r) => C(x, y, r, u('glow' + f), 'class="ev-glow"');
// one alien: parts drawn back to front; `at` gives turning points that differ from stage 1
const alien = (f, s, { shadow = 40, back = '', tail = '', feet = '', armL, armR, ant = '', body, front = '', idle, happy, antFront, glow: gl = '', at = {} }) => {
  const id = `ev-${f}-${s}`;
  for (const [k, v] of Object.entries(at)) css += `.${id} .${k}{transform-origin:${v[0]}px ${v[1]}px}`;
  const antenna = g('al-antenna', ant);
  const out = `<g class="alien ${id}">${E(80, 172, shadow, 6.5, '#0B2427', 'opacity=".28" class="al-shadow"')}<g class="al-all">${gl}${back}${tail && g('al-tail', tail)}${feet && g('al-feet', feet)}${g('al-arm-l', armL)}${g('al-arm-r', armR)}${g('al-body', (antFront ? '' : antenna) + body + g('al-idle', idle) + g('al-happy', happy) + (antFront ? antenna : '') + front)}</g></g>`;
  syms += `\n<symbol id="alien-${f}-s${s}" viewBox="0 0 160 180">${out.replace(/\s*\n\s*/g, '')}</symbol>`;
};
const wings = s => g('ev-wing-l', M(s)) + g('ev-wing-r', s);

// ================= FAMILY 1: blue cloud fluff, one orange eye. The antenna light grows. =================
{ const ln = '#1F6374', F = u('a1'), W = u('cloud');
rg('a1', ['#C9F6F4', ['#74CFD6', .5], '#2F8CA0']);
rg('cloud', ['#FFFFFF', ['#E2FAF7', .55], '#9ADCE0'], [.4, .25, .85]);
const face = (x, y, r) => { const k = r / 29; return {
  idle: eye(x, y, r, '#E07B39', '#8EDBE0') + smile(x, y + 40 * k, 11 * k, 9 * k) + cheeks(x, 25 * k, y + 34 * k, 8 * k, '#FF8F7A'),
  happy: C(x, y, r, '#BDF1F0', S(ln, 2.5)) + joy(x, y + 4 * k, 18 * k) + grin(x, y + 34 * k, 16 * k, 18 * k) + cheeks(x, 27 * k, y + 34 * k, 8.5 * k, '#FF7F6B') }; };
const tufts = a => a.map(([x, y]) => L(`M${x} ${y}q4 5 9 1`, '#E8FFFD', 3.5, op(.75))).join('');
const foot = (x, y = 164, a = 16, b = 9) => E(x, y, a, b, '#F2A24A', S(GE));
const swirl = (x, y, k = 1, c = '#E8FFFD', w = 4) => L(`M${x - 12 * k} ${y + 4 * k}C${x - 12 * k} ${y - 14 * k} ${x + 14 * k} ${y - 14 * k} ${x + 12 * k} ${y + 2 * k}C${x + 10 * k} ${y + 13 * k} ${x - 6 * k} ${y + 11 * k} ${x - 4 * k} ${y + 2 * k}C${x - 3 * k} ${y - 3 * k} ${x + 4 * k} ${y - 3 * k} ${x + 4 * k} ${y + 1.5 * k}`, c, w);
const cuff = (x, y, r = 9) => P(fluff(x, y, r, r * .8, 7), W, S(ln, 3));

// s2: head and body, side whisker puffs, puff tail, longer antenna
alien(1, 2, { ...face(80, 82, 27), at: { 'al-tail': [116, 148], 'al-arm-l': [52, 130], 'al-arm-r': [108, 130], 'al-antenna': [80, 42] },
  tail: P(fluff(130, 146, 17, 16, 9, .3), F, S(ln)) + tufts([[128, 140], [134, 152]]),
  feet: foot(62) + foot(98),
  armL: M(limb([[108, 128, 9], [126, 124, 8], [138, 110, 9]], F, ln)), armR: limb([[108, 128, 9], [126, 124, 8], [138, 110, 9]], F, ln),
  ant: L('M80 44C70 26 88 26 90 18', ln, 5.5) + orb(94, 15, 11.5),
  body: P(fluff(80, 138, 34, 22, 12, .2), F, S(ln)) + P('M52 140Q80 164 108 140Q104 156 80 158Q56 156 52 140Z', '#1F7488', op(.28))
    + both(P('M108 62C124 56 138 58 148 66Q142 72 136 73Q146 78 150 88Q140 92 130 89Q136 97 134 106Q118 106 106 98Z', F, S(ln)))
    + P(fluff(80, 84, 43, 41, 13, .1), F, S(ln)) + tufts([[46, 66], [58, 53], [106, 58], [58, 144], [92, 146]]) });

// s3: tall runner with a cloud scarf, wind swirl belly, forked antenna with two lights
alien(1, 3, { ...face(80, 65, 23), at: { 'al-tail': [104, 140], 'al-arm-l': [54, 118], 'al-arm-r': [106, 118], 'al-antenna': [80, 36] },
  tail: limb([[104, 142, 9], [126, 146, 11], [142, 134, 10], [140, 118, 6], [131, 120, 3]], F, ln),
  feet: both(limb([[94, 146, 9], [97, 162, 9]], F, ln) + foot(100, 166, 15, 8) + cuff(97, 154, 9)),
  armL: M(limb([[104, 116, 8], [124, 110, 7], [136, 92, 8]], F, ln) + cuff(131, 101, 9)), armR: limb([[104, 116, 8], [124, 110, 7], [136, 92, 8]], F, ln) + cuff(131, 101, 9),
  ant: L('M80 38V24M80 26C76 12 62 14 56 16M80 26C84 12 98 14 104 16', ln, 5.5) + orb(52, 17, 10) + orb(108, 17, 10),
  body: P(fluff(80, 130, 28, 27, 11, .2), F, S(ln)) + swirl(80, 141, .85)
    + both(P('M106 48C118 34 132 30 148 32Q146 44 138 50Q148 52 152 60Q144 70 130 70Q118 78 108 78Z', F, S(ln)) + L('M118 52Q126 44 136 41', '#E8FFFD', 3.5, op(.75)))
    + P(fluff(80, 73, 38, 37, 12, .1), F, S(ln)) + tufts([[50, 56], [60, 45], [104, 52]]),
  front: P(fluff(80, 120, 33, 7, 11, .28), W, S(ln)) });

// s4: cloud wings, swept wind crest, star light
const wing4 = P('M98 116C104 96 116 84 122 70C126 52 146 50 150 66C160 74 158 88 152 92C159 100 156 112 148 114C148 126 136 132 128 126C120 134 106 132 98 124Z', W, S(ln)) + L('M124 84Q132 74 140 76M126 101Q136 92 144 96M118 116Q128 108 136 112', '#8CD3DA', 4);
alien(1, 4, { ...face(80, 80, 24), shadow: 36, at: { 'al-arm-l': [60, 126], 'al-arm-r': [100, 126], 'al-antenna': [80, 46], 'ev-wing-l': [62, 118], 'ev-wing-r': [98, 118] },
  back: wings(wing4),
  feet: both(limb([[91, 148, 8], [94, 162, 8]], F, ln) + foot(96, 166, 14, 8)),
  armL: M(limb([[100, 128, 8], [114, 136, 7], [124, 148, 8]], F, ln) + cuff(116, 139, 8)), armR: limb([[100, 128, 8], [114, 136, 7], [124, 148, 8]], F, ln) + cuff(116, 139, 8),
  ant: L('M80 48C80 38 78 34 80 24', ln, 5.5) + star(80, 17, 14),
  body: P(fluff(80, 132, 25, 26, 11, .2), F, S(ln)) + E(80, 138, 17, 17, '#E2FAF7', op(.9)) + swirl(80, 139, .8, '#4FB3BF')
    + both(P('M88 48C94 30 110 20 128 20Q126 30 120 34Q134 34 140 42Q130 48 124 50Q132 56 132 64Q118 70 108 66Z', F, S(ln)) + L('M100 44Q106 34 114 30', '#E8FFFD', 3.5, op(.75)))
    + P(fluff(80, 82, 36, 35, 12, .1), F, S(ln)) + tufts([[52, 66], [62, 54], [102, 60]]) });

// s5: rides its own whirlwind, wide cloud mane, ringed planet light
alien(1, 5, { ...face(80, 80, 24), shadow: 24, glow: glow(1, 80, 88, 78), at: { 'al-arm-l': [54, 118], 'al-arm-r': [106, 118], 'al-antenna': [80, 50], 'al-tail': [80, 140] },
  tail: P('M44 126Q80 112 116 126C122 138 110 142 104 144C112 150 104 156 98 157C102 162 96 166 90 167Q86 174 74 172Q80 168 74 165C60 164 58 158 62 155C50 152 48 146 54 142C42 140 38 134 44 126Z', F, S(ln)) + L('M52 133Q80 146 108 132M62 149Q80 157 100 148M72 162Q80 165 92 160', '#E8FFFD', 4.5, op(.85)),
  armL: M(limb([[102, 116, 8], [126, 122, 8], [142, 108, 9]], F, ln) + cuff(133, 117, 12) + star(148, 96, 9)), armR: limb([[102, 116, 8], [126, 122, 8], [142, 108, 9]], F, ln) + cuff(133, 117, 12) + star(148, 96, 9),
  ant: L('M80 52V34', ln, 5.5) + C(80, 21, 13, u('gold'), S(GE, 3)) + L('M71 17q8 4 18 1M70 25q10 4 20 1', '#D98324', 2.5) + P('M60 27C56 33 72 32 86 26C102 19 108 11 100 12C104 14 96 19 84 23C72 27 62 29 60 27Z', '#FFF3B0', S(GE, 2.5)),
  body: P(fluff(80, 82, 57, 38, 15, .1), W, S(ln)) + L('M34 74q4-9 11-10M126 74q-4-9-11-10M34 96q4 8 11 9M126 96q-4 8-11 9', '#8CD3DA', 4)
    + P(fluff(80, 122, 28, 14, 11, .2), F, S(ln)) + P(fluff(80, 84, 36, 35, 12, .1), F, S(ln)) + tufts([[52, 68], [62, 56], [102, 62]]) });

// s6: sky wings, crown of star lights, a ring with little moons, comet tail
const wing6 = P('M96 124C98 92 118 50 146 26C158 40 156 54 150 62C160 68 158 82 150 88C158 96 154 108 146 111C148 122 138 128 130 127C122 134 106 134 96 130Z', W, S(ln)) + P('M100 118C106 92 122 66 142 46C144 58 134 72 124 82C132 82 138 86 140 90C130 98 122 100 116 106C124 106 130 109 132 113C122 120 108 122 100 118Z', '#74CFD6', op(.55)) + L('M112 96Q124 70 143 44M112 112Q128 94 143 82', '#fff', 4, op(.85));
const ring = up => { const d = `M15 148A66 12 -6 0 ${up} 145 134`; return L(d, GE, 8) + L(d, '#FFD868', 4); };
alien(1, 6, { ...face(80, 73, 21), shadow: 46, glow: glow(1, 80, 90, 80), at: { 'al-arm-l': [58, 122], 'al-arm-r': [102, 122], 'al-antenna': [80, 52], 'ev-wing-l': [62, 122], 'ev-wing-r': [98, 122], 'al-tail': [104, 148] },
  back: wings(wing6), tail: both(limb([[98, 146, 8], [118, 158, 9], [138, 156, 8], [146, 144, 5], [138, 139, 3]], F, ln)),
  feet: both(foot(97, 165, 16, 9) + cuff(94, 155, 9)),
  armL: M(limb([[100, 122, 8], [116, 122, 7], [126, 110, 8]], F, ln) + cuff(120, 118, 8)), armR: limb([[100, 122, 8], [116, 122, 7], [126, 110, 8]], F, ln) + cuff(120, 118, 8),
  ant: L('M80 54V26M66 56C62 44 58 40 52 34M94 56C98 44 102 40 108 34', ln, 5.5) + star(51, 29, 10.5, -12) + star(109, 29, 10.5, 12) + star(80, 19, 16),
  body: ring(1) + P(fluff(80, 134, 27, 24, 11, .2), F, S(ln)) + P(starD(80, 137, 9, .56), '#fff', op(.85))
    + both(P('M106 58C116 52 124 52 130 56Q126 62 122 64Q130 68 132 76Q124 80 118 80Q122 88 120 94Q110 96 104 92Z', F, S(ln))) + P(fluff(80, 84, 35, 34, 12, .1), F, S(ln)) + tufts([[52, 70], [62, 58], [102, 64]]),
  front: P(fluff(80, 122, 28, 6, 10, .3), W, S(ln, 3.5)) + g('ev-orbit', ring(0) + orb(40, 154.5, 7) + orb(123, 147, 9, '#FF9F6B')) }); }

// ================= FAMILY 2: yellow pear, three eyes on stalks. Its petals grow into a sun. =================
{ const ln = '#8F5216', F = u('a2'), SK = '#FFCF4D', PE = u('petal');
lg('a2', ['#FFF0A0', ['#FFCF4D', .45], '#DE8A2A'], [.1, 0, .9, 1]);
lg('petal', ['#FFB765', ['#F58A3C', .55], '#D9602B']);
lg('wing2', ['#FFF9D8', ['#FFE58A', .6], '#FFB94A']);
const eyes = (a, my, k, chk = 20) => ({
  idle: a.map(([x, y, r]) => eye(x, y, r, '#2F8C6E', '#FFD868')).join('') + smile(80, my, 14 * k, 11 * k) + cheeks(80, chk, my + 3, 6 * k, '#F2785E'),
  happy: a.map(([x, y, r]) => C(x, y, r, '#FFDF7A', S(ln, 3)) + joy(x, y + 1, r * .58)).join('') + grin(80, my - 7 * k, 17 * k, 20 * k) + cheeks(80, chk + 2, my + 3, 7 * k, '#F2694E') });
const stalk = (x1, y1, x, y, w = 6.5) => limb([[x1, y1, w + .5], [(x1 + x) / 2 + (x - x1) * .14, (y1 + y) / 2, w - 1], [x, y, w - .5]], SK, ln);
const hand = (x, y, k = 1) => [[-9, 0], [0, -6], [9, 0]].map(([a, b]) => C(x + a * k, y - 6 * k + b * k, 5.5 * k, '#FFD868', S(ln, 3.5))).join('') + C(x, y, 8.5 * k, '#FFD868');
const arm = (p, h, k) => limb(p, '#FFC03E', ln) + hand(...h, k);
const leaf = (x, y, a, l, w, f = PE, vein = '#FFE0A0', sw = 4) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${P(`M0 0C${-w * 1.3} ${-l * .35} ${-w} ${-l * .8} 0 ${-l}C${w} ${-l * .8} ${w * 1.3} ${-l * .35} 0 0Z`, f, S(ln, sw))}${vein ? L(`M0 ${n(-l * .3)}V${n(-l * .7)}`, vein, 3.5, op(.9)) : ''}</g>`;
const feet = (xs, y = 167) => xs.map(x => E(x, y, 12, 7.5, '#DE8A2A', S(ln))).join('');
const shine = d => L(d, '#fff', 5.5, op(.7));

// s2: long eye stalks, petal ruff, little leaf tail
{ const e = [[34, 40, 14], [126, 40, 14], [80, 21, 16]];
alien(2, 2, { ...eyes(e, 88, .9, 19), shadow: 44, at: { 'al-antenna': [80, 70], 'al-arm-l': [50, 126], 'al-arm-r': [110, 126], 'al-tail': [112, 156] },
  tail: leaf(112, 158, 78, 40, 11), feet: feet([58, 80, 102]),
  armL: M(arm([[108, 126, 8], [124, 128, 7], [136, 118, 6], [140, 106, 7]], [140, 104])), armR: arm([[108, 126, 8], [124, 128, 7], [136, 118, 6], [140, 106, 7]], [140, 104]),
  ant: stalk(66, 74, 36, 48) + stalk(94, 74, 124, 48) + stalk(80, 72, 80, 30, 7),
  body: P('M80 104C104 106 118 122 117 142C116 162 102 168 80 168C58 168 44 162 43 142C42 122 56 106 80 104Z', F, S(ln)) + E(80, 146, 24, 18, '#FFF6CE', op(.85)) + L('M66 141q14 6 28 0M66 152q14 6 28 0', '#EBC065', 3)
    + [-98, 98, -124, 124, -150, 150, 180].map(a => leaf(80, 97, a, Math.abs(a) < 100 ? 54 : Math.abs(a) < 130 ? 46 : 38, 11.5)).join('')
    + P('M80 56C100 56 110 70 110 86C110 104 96 110 80 110C64 110 50 104 50 86C50 70 60 56 80 56Z', F, S(ln)) + shine('M59 86Q60 72 68 66') }); }

// s3: four arms, striped bee-waist body, petal topknots
{ const e = [[40, 44, 14], [120, 44, 14], [80, 32, 15]];
const up = arm([[104, 112, 7], [122, 108, 6.5], [134, 94, 6], [138, 82, 6]], [139, 80], .9), low = arm([[104, 130, 7], [120, 138, 6.5], [134, 136, 6], [141, 128, 6]], [143, 128], .8);
alien(2, 3, { ...eyes(e, 86, .85, 18), shadow: 42, at: { 'al-antenna': [80, 68], 'al-arm-l': [58, 118], 'al-arm-r': [102, 118] },
  feet: feet([58, 80, 102]), armL: M(low + up), armR: low + up,
  ant: [[40, 34, -28, 26], [120, 34, 28, 26]].map(a => leaf(a[0], a[1], a[2], a[3], 8)).join('') + leaf(80, 20, -36, 16, 6) + leaf(80, 20, 36, 16, 6) + stalk(66, 70, 42, 52) + stalk(94, 70, 118, 52) + stalk(80, 70, 80, 36, 7),
  body: (() => { const b = 'M80 98C98 98 104 108 102 118C100 124 120 134 118 150C116 164 102 168 80 168C58 168 44 164 42 150C40 134 60 124 58 118C56 108 62 98 80 98Z', c = clip('b23', b);
    return P(b, F, S(ln)) + g('', L('M50 122Q80 134 110 122M36 142Q80 156 124 142M40 162Q80 174 120 162', '#E8783A', 8), c) + P(b, 'none', S(ln)); })()
    + P('M80 54C100 54 108 68 108 82C108 98 96 104 80 104C64 104 52 98 52 82C52 68 60 54 80 54Z', F, S(ln)) + shine('M60 82Q61 70 69 63'),
  front: leaf(80, 100, 140, 24, 8) + leaf(80, 100, -140, 24, 8) + orb(80, 104, 7) }); }

// s4: butterfly sun wings
{ const e = [[50, 40, 14], [110, 40, 14], [80, 24, 16]];
const w = P('M96 112C98 78 118 48 142 50C160 54 158 84 144 98C138 106 126 110 116 112C134 112 148 122 146 138C142 154 122 154 112 144C104 136 98 124 96 112Z', u('wing2'), S(ln)) + C(136, 76, 12, '#F58A3C', S('#D9602B', 2.5)) + C(136, 76, 5, '#FFF3B0') + C(130, 134, 8, '#F58A3C', S('#D9602B', 2.5)) + L('M104 104Q110 86 120 74M108 120L118 126', '#F0A640', 4) + shine('M122 62Q130 56 140 58');
alien(2, 4, { ...eyes(e, 88, .85, 18), shadow: 36, at: { 'al-antenna': [80, 70], 'al-arm-l': [62, 120], 'al-arm-r': [98, 120], 'ev-wing-l': [66, 112], 'ev-wing-r': [94, 112] },
  back: wings(w), feet: feet([68, 92]),
  armL: M(arm([[98, 116, 6.5], [112, 122, 6], [120, 114, 6], [122, 106, 6]], [122, 104], .8)), armR: arm([[98, 116, 6.5], [112, 122, 6], [120, 114, 6], [122, 106, 6]], [122, 104], .8),
  ant: stalk(68, 70, 52, 48) + stalk(92, 70, 108, 48) + stalk(80, 70, 80, 34, 7),
  body: (() => { const b = 'M80 100C94 100 100 108 100 120C102 140 100 154 92 162Q80 170 68 162C60 154 58 140 60 120C60 108 66 100 80 100Z', c = clip('b24', b);
    return P(b, F, S(ln)) + g('', L('M50 130Q80 140 110 130M50 149Q80 159 110 149', '#E8783A', 8), c) + P(b, 'none', S(ln)); })()
    + P('M80 56C100 56 108 70 108 84C108 100 96 106 80 106C64 106 52 100 52 84C52 70 60 56 80 56Z', F, S(ln)) + shine('M60 84Q61 72 69 65'),
  front: [-130, -155, 155, 130].map(a => leaf(80, 102, a, 22, 7)).join('') + orb(80, 106, 6) }); }

// s5: a whole sunflower opens behind it
{ const e = [[50, 52, 14], [110, 52, 14], [80, 38, 16]];
const petals = [...Array(11)].map((_, i) => 180 / 11 * (2 * i)).map((a, i) => { const r = a * Math.PI / 180; return leaf(80 + Math.sin(r) * 34, 82 - Math.cos(r) * 34, a, 41, 15, i % 2 && i < 10 ? u('gold') : PE, '#FFE9A8'); }).join('');
alien(2, 5, { ...eyes(e, 98, .85, 18), shadow: 44, glow: glow(2, 80, 82, 80), at: { 'al-antenna': [80, 78], 'al-arm-l': [60, 128], 'al-arm-r': [100, 128] },
  back: g('ev-sun', petals) + C(80, 82, 46, '#B8622A', S(ln)) + C(80, 82, 38, '#D9843A') ,
  feet: feet([60, 80, 100]),
  armL: M(arm([[98, 126, 7], [116, 134, 6.5], [130, 130, 6], [138, 122, 6]], [140, 120], .9)), armR: arm([[98, 126, 7], [116, 134, 6.5], [130, 130, 6], [138, 122, 6]], [140, 120], .9),
  ant: stalk(68, 82, 52, 60) + stalk(92, 82, 108, 60) + stalk(80, 82, 80, 48, 7),
  body: P('M80 112C96 112 100 124 104 136C108 148 120 152 118 162Q100 170 80 170Q60 170 42 162C40 152 52 148 56 136C60 124 64 112 80 112Z', F, S(ln)) + L('M66 134Q62 150 58 162M94 134Q98 150 102 162M80 138V165', '#E8783A', 5)
    + P('M80 66C100 66 108 80 108 94C108 110 96 116 80 116C64 116 52 110 52 94C52 80 60 66 80 66Z', F, S(ln)) + shine('M60 94Q61 82 69 75'),
  front: [-98, 98, -138, 138].map(a => leaf(80, 115, a, 26, 9)).join('') + star(80, 118, 10) }); }

// s6: living sun: long star-tipped rays, four arms, three trailing ribbons, star crowns
{ const e = [[49, 50, 14], [111, 50, 14], [80, 37, 16]];
const ray = [[56, 80, 13], [82, 68, 13], [108, 70, 12]].map(([a, l, w], i) => { const r = a * Math.PI / 180, tx = 80 + Math.sin(r) * l, ty = 98 - Math.cos(r) * l; return leaf(80, 98, a, l, w, i % 2 ? u('gold') : PE, '') + leaf(80, 98, a, l * .72, w * .42, '#FFF3B0', '', 0) + star(tx, ty, 9, a); });
const small = [36, 69, 95].map(a => leaf(80, 98, a, a < 40 ? 70 : 56, 10, '#FFE08A', '')).join('');
const up = arm([[98, 120, 7], [114, 122, 6.5], [124, 112, 6], [126, 102, 6]], [126, 101], .85), low = arm([[98, 132, 7], [112, 142, 6.5], [124, 142, 6], [132, 136, 6]], [134, 136], .8);
alien(2, 6, { ...eyes(e, 97, .85, 18), shadow: 30, glow: glow(2, 80, 92, 80), at: { 'al-antenna': [80, 76], 'al-arm-l': [60, 124], 'al-arm-r': [100, 124], 'al-tail': [80, 146], 'ev-wing-l': [80, 98], 'ev-wing-r': [80, 98] },
  back: wings(small + ray.join('')),
  tail: both(limb([[88, 142, 8], [98, 158, 8], [116, 167, 7], [130, 160, 5], [124, 153, 3]], PE, ln)) + limb([[80, 144, 10], [80, 158, 8], [80, 168, 4]], u('gold'), ln),
  armL: M(low + up), armR: low + up,
  ant: stalk(68, 80, 51, 58) + stalk(92, 80, 109, 58) + stalk(80, 80, 80, 46, 7) + star(80, 13, 12) + star(43, 33, 8.5, -20) + star(117, 33, 8.5, 20),
  body: (() => { const b = 'M80 110C96 110 102 118 101 128C100 142 94 154 80 156C66 154 60 142 59 128C58 118 64 110 80 110Z', c = clip('b26', b);
    return P(b, F, S(ln)) + g('', L('M50 134Q80 144 110 134M56 149Q80 158 104 149', '#E8783A', 7), c) + P(b, 'none', S(ln)); })()
    + P('M80 64C100 64 108 78 108 92C108 108 96 114 80 114C64 114 52 108 52 92C52 78 60 64 80 64Z', F, S(ln)) + shine('M60 92Q61 80 69 73'),
  front: [-98, 98, -140, 140].map(a => leaf(80, 113, a, 24, 8.5)).join('') + star(80, 116, 10) }); } }

// ================= FAMILY 3: cream body under an orange striped lantern cap. The cap grows. =================
{ const ln = '#7C3320', F = u('a3'), B = u('a3b'), YE = '#FFD98A';
rg('a3', ['#FFC79A', ['#F5854B', .55], '#BE4A2A'], [.35, .2, .9]);
lg('a3b', ['#FFF1DA', '#E9BE95']);
lg('robe', ['#F5854B', '#B8432A']);
const face3 = (y, k = 1) => ({
  idle: eye(80 - 17 * k, y, 13 * k, '#7B4BA0', '#F7D9B7') + eye(80 + 17 * k, y, 13 * k, '#7B4BA0', '#F7D9B7') + smile(80, y + 19 * k, 7 * k, 7 * k) + cheeks(80, 25 * k, y + 20 * k, 7 * k, '#F2785E'),
  happy: joy(80 - 17 * k, y, 10 * k) + joy(80 + 17 * k, y, 10 * k) + grin(80, y + 12 * k, 12 * k, 17 * k) + cheeks(80, 26 * k, y + 17 * k, 8 * k, '#F2694E') });
const bead = (x, y, r = 7) => C(x, y, r, '#FFF3B0', S(ln, 3.5)) + C(x - 2, y - 2, 2, '#fff');
const foot = (x, y = 165) => E(x, y, 14, 8.5, '#C95A34', S(ln));
const arm = p => limb(p, B, ln);
// hanging paper lantern
const lantern = (x, y, r) => L(`M${x} ${n(y - r * 1.8)}V${n(y - r)}`, ln, 3) + E(x, y, r, r * 1.05, u('bead'), S(ln, 3.5)) + L(`M${n(x - r * .4)} ${n(y - r * .8)}Q${n(x - r * .75)} ${y} ${n(x - r * .4)} ${n(y + r * .8)}M${n(x + r * .4)} ${n(y - r * .8)}Q${n(x + r * .75)} ${y} ${n(x + r * .4)} ${n(y + r * .8)}`, '#E8A24A', 2) + L(`M${n(x - r * .45)} ${n(y - r)}H${n(x + r * .45)}M${n(x - r * .45)} ${n(y + r)}H${n(x + r * .45)}`, ln, 4);
const cap = (id, d, stripes, extra = '') => { const c = clip(id, d); return P(d, F) + g('', P(stripes, YE, op(.9)) + extra, c) + P(d, 'none', S(ln)); };
const dome = (t, r, w) => { const x = v => n(80 + v * w); return `M80 ${t}C${x(.62)} ${t} ${x(1.02)} ${n(t + (r - t) * .54)} ${x(1)} ${r}C${x(.98)} ${r + 13} ${x(.72)} ${r + 11} ${x(.54)} ${r + 16}C${x(.36)} ${r + 21} ${x(.2)} ${r + 14} 80 ${r + 16}C${x(-.2)} ${r + 14} ${x(-.36)} ${r + 21} ${x(-.54)} ${r + 16}C${x(-.72)} ${r + 11} ${x(-.98)} ${r + 13} ${x(-1)} ${r}C${x(-1.02)} ${n(t + (r - t) * .54)} ${x(-.62)} ${t} 80 ${t}Z`; };
const bands = (t, b, w) => { const x = v => n(80 + v * w); return `M80 ${t - 6}C${x(-.32)} ${n(t + (b - t) * .3)} ${x(-.42)} ${n(t + (b - t) * .7)} ${x(-.4)} ${b}H${x(-.77)}C${x(-.86)} ${n(t + (b - t) * .5)} ${x(-.55)} ${n(t + 8)} 80 ${t - 6}ZM80 ${t - 6}C${x(.32)} ${n(t + (b - t) * .3)} ${x(.42)} ${n(t + (b - t) * .7)} ${x(.4)} ${b}H${x(.77)}C${x(.86)} ${n(t + (b - t) * .5)} ${x(.55)} ${n(t + 8)} 80 ${t - 6}Z`; };
const torso = (t, b, w, w2) => P(`M${80 - w} ${t}Q${80 - w2 - 3} ${n(t + (b - t) * .5)} ${80 - w2} ${b - 18}Q${80 - w2 + 2} ${b} 80 ${b}Q${80 + w2 - 2} ${b} ${80 + w2} ${b - 18}Q${80 + w2 + 3} ${n(t + (b - t) * .5)} ${80 + w} ${t}Z`, B, S(ln));
const shade = (y, w = 32) => P(`M${80 - w} ${y}Q80 ${y + 14} ${80 + w} ${y}V${y + 11}Q80 ${y + 20} ${80 - w} ${y + 11}Z`, '#B4734A', op(.35));

// s2: two-storey cap, bigger curl
alien(3, 2, { ...face3(130), shadow: 40, antFront: true, at: { 'al-antenna': [80, 104], 'al-arm-l': [50, 134], 'al-arm-r': [110, 134] },
  feet: foot(62) + foot(98), armL: M(arm([[110, 134, 8], [126, 136, 7], [138, 126, 8]])), armR: arm([[110, 134, 8], [126, 136, 7], [138, 126, 8]]),
  body: torso(96, 166, 30, 35) + shade(104, 30),
  ant: cap('c32', dome(48, 92, 66), bands(48, 112, 66), L('M14 101Q30 106 44 104Q62 110 80 104Q98 110 116 104Q134 102 148 98', '#8E3220', 8, op(.3))) + [[16, 104], [46, 111], [80, 112], [114, 111], [144, 104]].map(a => bead(...a)).join('')
    + L('M80 24C78 8 96 2 100 12Q101 19 94 18', ln, 6) + cap('c32b', dome(22, 54, 40), bands(22, 74, 40)) + [[40, 63], [80, 73], [120, 63]].map(a => bead(...a, 6)).join('') + L('M50 48Q56 36 66 32M24 84Q28 70 38 63', '#fff', 5, op(.7)) });

// s3: onion dome with a lamp on the curl and long bead braids
{ const d = 'M80 20C84 38 104 40 124 54C148 72 142 104 118 108C106 111 94 104 80 106C66 104 54 111 42 108C18 104 12 72 36 54C56 40 76 38 80 20Z';
const braid = L('M134 98C150 110 146 128 144 146', ln, 4) + [[139, 106], [146, 119], [146, 133]].map(a => bead(...a, 6.5)).join('') + P('M144 142L154 162Q144 168 134 162Z', '#E8604A', S(ln, 3.5));
alien(3, 3, { ...face3(128), shadow: 42, antFront: true, at: { 'al-antenna': [80, 106], 'al-arm-l': [52, 136], 'al-arm-r': [108, 136] },
  feet: foot(63) + foot(97), armL: M(arm([[108, 138, 7.5], [120, 146, 7], [130, 140, 7]])), armR: arm([[108, 138, 7.5], [120, 146, 7], [130, 140, 7]]),
  body: torso(94, 166, 28, 33) + shade(105, 28),
  ant: both(braid) + L('M80 24C78 4 102 0 114 14', ln, 6) + lantern(116, 32, 10) + cap('c33', d, 'M80 14C76 50 52 60 54 112H28C18 80 40 54 80 14ZM80 14C84 50 108 60 106 112H132C142 80 120 54 80 14Z', L('M20 96Q32 104 44 102Q62 104 80 100Q98 104 116 102Q130 102 142 94', '#8E3220', 9, op(.3)))
    + [[42, 110], [80, 109], [118, 110]].map(a => bead(...a)).join('') + L('M29 78Q32 64 46 57', '#fff', 6, op(.7)),
  }); }

// s4: star-topped carnival tent hat, swinging lanterns, wide cape
{ const d = 'M80 22C92 46 126 58 154 78Q150 98 131 90Q124 107 106 97Q95 111 80 100Q65 111 54 97Q36 107 29 90Q10 98 6 78C34 58 68 46 80 22Z';
const cape = 'M54 104C46 128 34 148 18 158Q34 170 46 162Q56 173 68 165Q80 172 92 165Q104 173 114 162Q126 170 142 158C126 148 114 128 106 104Z', c = clip('c34k', cape);
alien(3, 4, { ...face3(119), shadow: 56, antFront: true, at: { 'al-antenna': [80, 100], 'al-arm-l': [54, 134], 'al-arm-r': [106, 134], 'ev-wing-l': [146, 84], 'ev-wing-r': [146, 84] },
  back: P(cape, u('robe'), S(ln)) + g('', L('M58 110Q50 146 32 168M102 110Q110 146 128 168', YE, 7, op(.9)), c),
  feet: foot(66, 166) + foot(94, 166), armL: M(arm([[106, 134, 7.5], [122, 134, 7], [132, 124, 8]])), armR: arm([[106, 134, 7.5], [122, 134, 7], [132, 124, 8]]),
  body: torso(92, 162, 27, 30) + shade(101, 26),
  ant: both(lantern(147, 106, 10)) + cap('c34', d, 'M80 16C74 50 62 70 54 104L29 98C34 76 66 56 80 16ZM80 16C86 50 98 70 106 104L131 98C126 76 94 56 80 16Z', L('M6 84Q20 92 30 84Q42 98 54 90Q66 102 80 94Q94 102 106 90Q118 98 130 84Q140 92 154 84', '#8E3220', 7, op(.28)))
    + star(80, 18, 14) + L('M30 70Q44 60 56 54', '#fff', 5.5, op(.7)) + [[54, 99], [106, 99]].map(a => bead(...a, 6)).join(''),
  front: both(P('M80 158Q90 150 96 155Q98 165 89 165Z', '#E8604A', S(ln, 3))) + bead(80, 158, 5) }); }

// s5: the cap fills up and lifts it into the air like a balloon
{ const d = 'M80 8C118 8 144 32 144 60C144 84 120 96 108 110Q80 118 52 110C40 96 16 84 16 60C16 32 42 8 80 8Z';
const fin = P('M134 74C146 66 154 66 157 70Q154 78 148 80Q156 84 157 92Q150 96 142 94Q146 102 143 108Q130 108 122 96Z', '#FFD98A', S(ln)) + L('M136 84L148 73M134 91L148 89', '#E8783A', 3.5);
alien(3, 5, { ...face3(133, .92), shadow: 26, antFront: true, glow: glow(3, 80, 72, 80), at: { 'al-antenna': [80, 112], 'al-arm-l': [54, 138], 'al-arm-r': [106, 138], 'ev-wing-l': [30, 84], 'ev-wing-r': [130, 84], 'al-tail': [80, 152] },
  back: wings(fin),
  tail: both(limb([[92, 150, 5], [108, 158, 6], [122, 152, 6], [134, 158, 5], [142, 152, 3]], '#E8604A', ln, 3.5)),
  feet: both(L('M90 156V163', ln, 6) + E(92, 166, 11, 7, '#C95A34', S(ln))),
  armL: M(arm([[104, 136, 7], [120, 134, 6.5], [128, 122, 7]])), armR: arm([[104, 136, 7], [120, 134, 6.5], [128, 122, 7]]),
  body: torso(106, 160, 24, 29) + shade(113, 24),
  ant: cap('c35', d, 'M80 2C52 24 46 80 66 118H48C20 90 16 30 80 2ZM80 2C108 24 114 80 94 118H112C140 90 144 30 80 2Z', P('M144 30C150 84 116 112 80 118H130L160 60Z', '#8E3220', op(.16)))
    + L('M17 62Q32 84 48 70Q64 92 80 74Q96 92 112 70Q128 84 143 62', ln, 4) + [[17, 63], [32, 76], [48, 72], [64, 83], [80, 77], [96, 83], [112, 72], [128, 76], [143, 63]].map((a, i) => i % 2 ? '' : bead(...a, 6.5)).join('') + star(32, 80, 8) + star(64, 86, 8) + star(96, 86, 8) + star(128, 80, 8)
    + P('M50 108Q80 118 110 108L108 118Q80 127 52 118Z', u('gold'), S(ln)) + L('M34 48Q40 30 58 22', '#fff', 7, op(.75)) }); }

// s6: lantern palace: three upturned roofs, star crown, flame ribbons, royal robe
{ const roof = (t, r, w, tw) => { const x = v => n(80 + v); return `M${x(-tw)} ${t}Q80 ${t - 5} ${x(tw)} ${t}C${x(tw + 5)} ${n(t + (r - t) * .6)} ${x(w * .7)} ${r - 5} ${x(w)} ${r - 14}C${x(w + 3)} ${r - 2} ${x(w * .8)} ${r + 7} ${x(w * .55)} ${r + 7}Q80 ${r + 15} ${x(-w * .55)} ${r + 7}C${x(-w * .8)} ${r + 7} ${x(-w - 3)} ${r - 2} ${x(-w)} ${r - 14}C${x(-w * .7)} ${r - 5} ${x(-tw - 5)} ${n(t + (r - t) * .6)} ${x(-tw)} ${t}Z`; };
const rb = (t, r, w, tw) => { const x = v => n(80 + v); return both(`<path d="M${x(tw * .3)} ${t - 8}C${x(tw * .5)} ${r - 8} ${x(w * .2)} ${r} ${x(w * .22)} ${r + 16}H${x(w * .6)}C${x(w * .5)} ${r - 4} ${x(tw)} ${r - 8} ${x(tw * .8)} ${t - 8}Z" fill="${YE}" opacity=".9"/>`); };
const tier = (id, t, r, w, tw) => { const d = roof(t, r, w, tw), c = clip(id, d); return P(d, F) + g('', rb(t, r, w, tw) + L(`M${n(80 - w * .72)} ${r + 1}Q${n(80 - w * .55)} ${r - 5} ${n(80 - tw - 2)} ${n(t + (r - t) * .45)}`, '#fff', 4.5, op(.75)), c) + P(d, 'none', S(ln)); };
const flame = P('M98 158C112 150 116 134 132 126C128 136 132 138 140 132C146 128 150 124 154 114C160 134 152 144 144 148C150 150 154 148 157 146C154 160 138 170 120 169Q106 170 98 166Z', u('gold'), S(ln)) + P('M106 160C120 156 122 146 128 142C130 148 138 146 144 142C142 154 130 162 118 163Z', '#F5854B');
alien(3, 6, { ...face3(125), shadow: 60, antFront: true, glow: glow(3, 80, 90, 80), at: { 'al-antenna': [80, 104], 'al-arm-l': [52, 134], 'al-arm-r': [108, 134], 'ev-wing-l': [58, 160], 'ev-wing-r': [102, 160] },
  back: wings(flame),
  feet: foot(64, 166) + foot(96, 166), armL: M(arm([[106, 134, 7.5], [120, 132, 7], [128, 120, 8]])), armR: arm([[106, 134, 7.5], [120, 132, 7], [128, 120, 8]]),
  body: torso(92, 164, 28, 33) + shade(104, 28),
  ant: tier('c36a', 66, 95, 68, 32) + tier('c36b', 42, 66, 52, 22) + tier('c36c', 24, 42, 36, 12)
    + both(lantern(146, 101, 9.5)) + both(lantern(131, 66, 7)) + both(bead(98, 105, 6) + star(116, 25, 7, 14)) + bead(80, 107, 7) + both(bead(100, 73, 5)) + star(80, 17, 15),
  front: P('M50 154Q80 168 110 154L110 160Q104 166 80 167Q56 166 50 160Z', u('robe'), S(ln, 3)) + star(80, 160, 8) }); } }

// ================= FAMILY 4: green sprout with leaf ears and curly tail. The ears grow into wings. =================
{ const ln = '#355F2B', F = u('a4'), PK = '#FF9F8C', LIMB = '#9CCD52';
rg('a4', ['#EEF9A8', ['#A9D65C', .5], '#4F8F3C'], [.35, .22, .9]);
lg('leaf4', ['#D8F08A', ['#8CC24C', .55], '#4F8F3C'], [0, 0, 1, 1]);
rg('fl4', ['#FFFDF2', ['#FFD3C4', .55], '#FF9F8C'], [.5, .5, .6]);
const face = (y, k = 1) => ({
  idle: eye(80 - 20 * k, y, 17 * k, '#2A7E8C', '#B9DF70') + eye(80 + 20 * k, y, 17 * k, '#2A7E8C', '#B9DF70') + E(80, y + 14 * k, 5 * k, 3.5 * k, '#C9543F') + L(`M${n(80 - 10 * k)} ${n(y + 21 * k)}q${n(5 * k)} ${n(7 * k)} ${n(10 * k)} 0q${n(5 * k)} ${n(7 * k)} ${n(10 * k)} 0`, FACE, 3.5) + cheeks(80, 29 * k, y + 21 * k, 6.5 * k, '#FF8F7A'),
  happy: joy(80 - 20 * k, y + 2 * k, 13 * k) + joy(80 + 20 * k, y + 2 * k, 13 * k) + E(80, y + 12 * k, 5 * k, 3.5 * k, '#C9543F') + grin(80, y + 18 * k, 14 * k, 17 * k) + cheeks(80, 29 * k, y + 19 * k, 7 * k, '#FF7F6B') });
const head = (y, w = 38, h = 35) => P(`M80 ${y - h}C${80 + w * .85} ${y - h} ${80 + w + 2} ${n(y - h * .3)} ${80 + w} ${y + 4}C${80 + w - 2} ${n(y + h * .8)} ${80 + w * .6} ${y + h} 80 ${y + h}C${80 - w * .6} ${y + h} ${80 - w + 2} ${n(y + h * .8)} ${80 - w} ${y + 4}C${80 - w - 2} ${n(y - h * .3)} ${80 - w * .85} ${y - h} 80 ${y - h}Z`, F, S(ln)) + L(`M${80 - w * .68} ${y - h * .5}Q${80 - w * .5} ${y - h * .8} ${80 - w * .22} ${y - h * .82}`, '#fff', 5.5, op(.75));
const leaf = (x, y, a, l, w, f = u('leaf4'), sw = 4, vein = '#4F8F3C') => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${P(`M0 0C${n(-w * 1.3)} ${n(-l * .3)} ${n(-w)} ${n(-l * .75)} 0 ${-l}C${n(w)} ${n(-l * .75)} ${n(w * 1.3)} ${n(-l * .3)} 0 0Z`, f, S(ln, sw))}${L(`M0 ${n(-l * .15)}V${n(-l * .72)}`, vein, 2.5)}</g>`;
const flower = (x, y, r, k = 5, a0 = -90) => [...Array(k)].map((_, i) => { const a = (a0 + i * 360 / k) * Math.PI / 180; return C(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .46, u('fl4'), S('#B5472F', 2.5)); }).join('') + [...Array(k)].map((_, i) => { const a = (a0 + i * 360 / k) * Math.PI / 180; return C(x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .45, r * .34, '#FFD3C4'); }).join('') + C(x, y, r * .32, '#FFC94A', S(GE, 2));
const foot = (x, y = 165, a = 16) => E(x, y, a, 8.5, '#7DB544', S(ln)) + L(`M${x - 5} ${y}v3M${x + 5} ${y}v3`, ln, 2.5);
const belly = (y, a = 20, b = 15) => E(80, y, a, b, '#FBFCD8', op(.9));

// s2: tall ears (one flops over), bud on top, leaf on the tail
{ const ear = P('M94 70C88 44 98 16 118 5C132 24 130 56 112 74Z', F, S(ln)) + P('M101 66C97 46 104 28 116 18C122 36 120 52 108 66Z', PK, op(.85)) + L('M105 64Q106 44 114 28', '#D9694F', 2.5);
const flop = P('M94 70C90 48 98 28 114 20C132 10 150 22 154 44C142 48 132 46 126 40C128 56 122 68 112 76Z', F, S(ln)) + P('M101 66C99 50 106 38 116 32C120 44 118 56 108 67Z', PK, op(.85)) + P('M114 20C132 10 150 22 154 44C140 48 126 42 114 20Z', '#8CC24C', S(ln)) + L('M124 25Q138 28 147 38', '#4F8F3C', 2.5);
alien(4, 2, { ...face(92, .92), shadow: 42, at: { 'al-antenna': [80, 72], 'al-tail': [106, 154], 'al-arm-l': [54, 134], 'al-arm-r': [106, 134] },
  tail: limb([[104, 154, 8], [126, 158, 7], [140, 146, 6], [138, 132, 5]], '#8CC24C', ln) + leaf(138, 134, 14, 38, 14),
  feet: foot(61) + foot(99), armL: M(limb([[106, 132, 7.5], [120, 128, 7], [128, 114, 7.5]], LIMB, ln)), armR: limb([[106, 132, 7.5], [120, 128, 7], [128, 114, 7.5]], LIMB, ln),
  ant: g('ear-l', M(ear)) + g('ear-r', flop) + L('M80 62V44', ln, 4.5) + leaf(80, 54, -60, 15, 6, u('leaf4'), 3) + P('M80 50C68 44 70 30 80 24C90 30 92 44 80 50Z', PK, S('#B5472F', 3)) + L('M80 46V34', '#FFE3D8', 3),
  body: P('M80 112C100 112 112 130 112 146C112 162 100 167 80 167C60 167 48 162 48 146C48 130 60 112 80 112Z', F, S(ln)) + belly(149, 20, 13) + head(94, 40, 34) }); }

// s3: split jungle-leaf ears held wide, leaf ruff, tall crest, big spiral tail
{ const ear = P('M104 72C108 48 126 28 154 22Q158 34 153 42L139 46L156 50Q157 60 150 68L133 64L144 76Q136 88 118 88Z', F, S(ln)) + L('M112 78Q124 52 146 32M128 54L140 57', '#4F8F3C', 3) ;
alien(4, 3, { ...face(82, .86), shadow: 42, at: { 'al-antenna': [80, 60], 'al-tail': [102, 146], 'al-arm-l': [58, 126], 'al-arm-r': [102, 126] },
  tail: limb([[100, 148, 8], [122, 158, 8], [144, 148, 7.5], [146, 124, 6.5], [130, 116, 5.5], [122, 128, 4.5], [131, 135, 3.5]], '#8CC24C', ln),
  feet: both(limb([[93, 148, 8.5], [95, 160, 8.5]], LIMB, ln)) + foot(63, 166, 15) + foot(97, 166, 15),
  armL: M(limb([[102, 124, 7], [116, 118, 6.5], [122, 104, 7]], LIMB, ln)), armR: limb([[102, 124, 7], [116, 118, 6.5], [122, 104, 7]], LIMB, ln),
  ant: g('ear-l', M(ear)) + g('ear-r', ear) + leaf(80, 58, -34, 40, 10) + leaf(80, 58, 34, 40, 10) + leaf(80, 58, 0, 52, 12),
  body: P('M80 104C98 104 107 122 106 138C105 152 96 158 80 158C64 158 55 152 54 138C53 122 62 104 80 104Z', F, S(ln)) + belly(140, 16, 13) + L('M58 128q7 1 9 5M102 128q-7 1-9 5', '#4F8F3C', 4)
    + [-100, 100, -122, 122, -146, 146, 180].map(a => leaf(80, 106, a, 32, 9)).join('') + head(83, 36, 32) }); }

// s4: ears are now wings, and it flies
{ const wing = P('M98 74C98 42 116 12 142 8C158 26 160 62 150 86C142 106 124 114 110 104C104 96 98 88 98 74Z', F, S(ln)) + P('M106 78C108 52 122 28 140 20C149 38 149 64 141 80C134 94 122 100 114 94Z', PK, op(.85)) + L('M112 88Q118 54 138 30M119 64L112 56M124 53L136 52M118 74L134 74', '#D9694F', 3);
alien(4, 4, { ...face(84, .86), shadow: 24, at: { 'al-antenna': [80, 80], 'al-tail': [84, 146], 'al-arm-l': [62, 124], 'al-arm-r': [98, 124], 'ear-l': [60, 84], 'ear-r': [100, 84] },
  tail: limb([[86, 144, 7], [104, 154, 7], [124, 152, 6], [134, 142, 5]], '#8CC24C', ln) + leaf(132, 144, 24, 28, 11) + leaf(131, 146, 72, 25, 10),
  feet: both(limb([[90, 142, 7.5], [94, 153, 7.5]], LIMB, ln)) + E(64, 159, 11, 8, '#7DB544', S(ln)) + E(96, 159, 11, 8, '#7DB544', S(ln)),
  armL: M(limb([[98, 124, 7], [114, 126, 6.5], [126, 118, 7]], LIMB, ln)), armR: limb([[98, 124, 7], [114, 126, 6.5], [126, 118, 7]], LIMB, ln),
  ant: g('ear-l', M(wing)) + g('ear-r', wing) + L('M80 56V34', ln, 4.5) + leaf(80, 48, -58, 17, 7, u('leaf4'), 3) + leaf(80, 48, 58, 17, 7, u('leaf4'), 3) + flower(80, 24, 15),
  body: P('M80 106C96 106 104 120 103 132C102 146 94 151 80 151C66 151 58 146 57 132C56 120 64 106 80 106Z', F, S(ln)) + belly(135, 15, 11) + [-125, 125, -152, 152].map(a => leaf(80, 107, a, 24, 8)).join('') + head(85, 35, 31) }); }

// s5: four heart leaves make a lucky clover, two curling tails with blossoms
{ const heart = (a, k = 1) => `<g transform="translate(80 74) rotate(${a}) scale(${k})">${P('M0 0C-14 -20 -34 -30 -32 -50C-30 -68 -8 -70 0 -56C8 -70 30 -68 32 -50C34 -30 14 -20 0 0Z', F, S(ln, n(4 / k)))}${P('M0 -14C-9 -26 -22 -34 -21 -47C-19 -57 -6 -57 0 -46C6 -57 19 -57 21 -47C22 -34 9 -26 0 -14Z', '#F2FBC0', op(.75))}${L('M0 -14V-40', '#4F8F3C', 3)}</g>`;
const tail = limb([[96, 150, 7], [116, 162, 7], [138, 158, 6.5], [146, 142, 5.5], [136, 134, 4.5]], '#8CC24C', ln) + flower(135, 132, 11);
alien(4, 5, { ...face(78, .84), shadow: 50, glow: glow(4, 80, 78, 78), at: { 'al-antenna': [80, 74], 'al-tail': [80, 154], 'al-arm-l': [60, 128], 'al-arm-r': [100, 128], 'ear-l': [80, 74], 'ear-r': [80, 74] },
  tail: both(tail), feet: foot(64, 166, 15) + foot(96, 166, 15),
  armL: M(limb([[100, 128, 7], [114, 130, 6.5], [122, 120, 7]], LIMB, ln)), armR: limb([[100, 128, 7], [114, 130, 6.5], [122, 120, 7]], LIMB, ln),
  ant: g('ear-l', heart(-128, .86) + heart(-46)) + g('ear-r', heart(128, .86) + heart(46)),
  body: P('M80 104C98 104 106 124 107 142C108 160 98 167 80 167C62 167 52 160 53 142C54 124 62 104 80 104Z', F, S(ln)) + belly(147, 17, 14) + [-112, 112, -136, 136, -160, 160].map(a => leaf(80, 103, a, 28, 8)).join('') + head(79, 35, 31),
  front: flower(80, 47, 10) + star(80, 120, 8) }); }

// s6: garden guardian: four great leaf wings with star fruit, blossom and star crown, twin spiral tails
{ const up = P('M96 92C94 56 112 20 146 10Q156 22 156 36L141 41L158 47Q159 60 154 70L137 68L150 79Q140 96 122 100Q106 102 96 92Z', F, S(ln)) + P('M104 88C104 62 118 36 140 24Q146 32 144 36L128 42L134 48Q148 50 147 56L128 60L138 78Q128 90 114 90Z', '#F2FBC0', op(.7)) + L('M106 88Q116 52 142 22M117 62L128 60M112 75L128 78', '#4F8F3C', 3);
const low = P('M96 104C116 98 142 102 154 116Q152 124 146 127L132 122L140 132Q130 142 116 140Q102 132 96 116Z', F, S(ln)) + P('M106 111C122 107 136 110 145 117L126 117L130 132Q116 132 106 111Z', '#F2FBC0', op(.7)) + L('M102 110Q122 112 144 119', '#4F8F3C', 3);
const tail = limb([[96, 152, 7.5], [114, 164, 7], [136, 164, 6.5], [150, 152, 5.5], [142, 142, 4.5], [134, 149, 3]], '#8CC24C', ln);
alien(4, 6, { ...face(84, .86), shadow: 56, glow: glow(4, 80, 86, 80), at: { 'al-antenna': [80, 96], 'al-tail': [80, 156], 'al-arm-l': [60, 128], 'al-arm-r': [100, 128], 'ear-l': [64, 96], 'ear-r': [96, 96] },
  tail: both(tail), feet: foot(64, 166, 15) + foot(96, 166, 15),
  armL: M(limb([[98, 126, 7], [112, 130, 6.5], [120, 122, 7]], LIMB, ln)), armR: limb([[98, 126, 7], [112, 130, 6.5], [120, 122, 7]], LIMB, ln),
  ant: g('ear-l', M(low + up + star(148, 12, 9, 20) + star(152, 118, 7, 20))) + g('ear-r', low + up + star(148, 12, 9, 20) + star(152, 118, 7, 20)),
  body: P('M80 108C98 108 106 126 107 142C108 160 98 167 80 167C62 167 52 160 53 142C54 126 62 108 80 108Z', F, S(ln)) + belly(148, 17, 13) + [-108, 108, -132, 132, -156, 156].map(a => leaf(80, 109, a, 30, 8.5)).join('') + head(85, 35, 31),
  front: L('M80 50V30M68 52L60 36M92 52L100 36', ln, 4) + star(58, 30, 9, -12) + star(102, 30, 9, 12) + star(80, 20, 14) + both(flower(105, 62, 9)) + both(flower(94, 53, 8.5)) + flower(80, 50, 11) + flower(80, 125, 8.5) }); } }

// ---------- states and gentle extra loops (only with data-motion="full") ----------
const states = `.al-happy,.lid{display:none}.is-happy .al-happy{display:inline}.is-happy .al-idle{display:none}
.is-shape .al-shadow,.is-shape .ev-glow{display:none}.is-shape .al-all{filter:brightness(0)}
${css}
[data-motion=full] .ev-wing-l{animation:ev-flap 2.8s ease-in-out infinite}
[data-motion=full] .ev-wing-r{animation:ev-flap 2.8s ease-in-out infinite reverse}
@keyframes ev-flap{0%,to{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}`;
const fix = s => s.replace(/ +\/>/g, '/>').replace(/(?<![\d.])0\.(\d)/g, '.$1');
const out = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><style>${states}</style><defs>${defs}</defs>${fix(syms)}\n</svg>\n`;
writeFileSync(new URL('../evolve-sprites.svg', import.meta.url), out);
console.log('evolve-sprites.svg', out.length, 'bytes', (out.match(/<symbol/g) || []).length, 'symbols');
