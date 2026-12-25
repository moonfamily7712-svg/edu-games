// Writes assets/lesson-sprites.svg: four moons that hide the alien, and the Large numbers planet. Hand-drawn shapes, no outside art.
import { writeFileSync } from 'node:fs';

const INK = '#16363A';
const line = (color, width) => `stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`;

const MOONS = [
  { light: '#FFF6D8', mid: '#F4CF86', dark: '#D69A55', edge: '#8A5F2E', cheek: '#F2936B', top: cap() },
  { light: '#F0FFF4', mid: '#A9DCC0', dark: '#64A892', edge: '#2F6A5C', cheek: '#F0A07A', top: sprout() },
  { light: '#FBF1FF', mid: '#CDB4E6', dark: '#9377BD', edge: '#5B417F', cheek: '#F290A8', top: star() },
  { light: '#FFF0E6', mid: '#F6AE93', dark: '#D4775F', edge: '#8C3F2F', cheek: '#E8664F', top: bow() }
];

function cap() {
  return `<path d="M60 40Q84 2 128 16Q146 22 152 44Q144 40 134 40Q108 22 60 40Z" fill="#3F8F9A" ${line('#1E4F58', 4)}/>
    <path d="M52 46Q96 18 142 42" fill="none" ${line('#FFF4DE', 11)}/><circle cx="154" cy="48" r="9" fill="#FFF4DE" ${line('#1E4F58', 3)}/>`;
}
function sprout() {
  return `<path d="M100 26V8" fill="none" ${line('#4E6B2C', 6)}/>
    <path d="M100 14Q78 14 74 -4Q94 -8 100 14Z" fill="#8CCB3F" ${line('#3D6A22', 3.5)}/><path d="M100 14Q122 14 126 -6Q106 -8 100 14Z" fill="#B7E07A" ${line('#3D6A22', 3.5)}/>`;
}
function star() {
  return `<path d="M136 12L142 25L156 27L146 37L149 51L136 44L123 51L126 37L116 27L130 25Z" fill="#FFC94A" ${line('#8A4E1C', 3.5)}/>`;
}
function bow() {
  return `<path d="M64 34L38 18Q30 34 40 48Z" fill="#FFC94A" ${line('#8A4E1C', 3.5)}/><path d="M64 34L88 14Q98 30 88 44Z" fill="#FFC94A" ${line('#8A4E1C', 3.5)}/>
    <circle cx="64" cy="33" r="8" fill="#FF9A5C" ${line('#8A4E1C', 3.5)}/>`;
}

const crater = (x, y, r, m) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .66}" fill="${m.edge}" opacity=".3"/><ellipse cx="${x + 1}" cy="${y + r * .18}" rx="${r * .84}" ry="${r * .46}" fill="${m.light}" opacity=".65"/>`;

function moon(m, i) {
  const eyes = [70, 130].map(x => `<circle cx="${x}" cy="88" r="8.5" fill="${INK}"/><circle cx="${x + 3}" cy="84.5" r="3" fill="#fff"/>`).join('');
  const shut = [70, 130].map(x => `<path d="M${x - 9} 86Q${x} 95 ${x + 9} 86" fill="none" ${line(INK, 5)}/>`).join('');
  const joy = [70, 130].map(x => `<path d="M${x - 9} 92Q${x} 79 ${x + 9} 92" fill="none" ${line(INK, 5.5)}/>`).join('');
  return `<symbol id="lunar-${i + 1}" viewBox="0 0 200 200"><g class="lunar">
    <circle class="lu-halo" cx="100" cy="106" r="96" fill="${m.light}" opacity=".14"/>
    <circle cx="100" cy="106" r="80" fill="url(#g-lunar-${i + 1})" ${line(m.edge, 4.5)}/>
    ${crater(48, 128, 14, m)}${crater(154, 122, 12, m)}${crater(120, 166, 15, m)}${crater(76, 158, 9, m)}${crater(154, 78, 7, m)}
    <path d="M36 78Q48 48 78 38" fill="none" ${line('#fff', 7)} opacity=".8"/>
    ${m.top}
    <ellipse cx="52" cy="104" rx="10" ry="6" fill="${m.cheek}" opacity=".65"/><ellipse cx="148" cy="104" rx="10" ry="6" fill="${m.cheek}" opacity=".65"/>
    <g class="lu-idle">${eyes}<path d="M88 104Q100 114 112 104" fill="none" ${line(INK, 4.5)}/></g>
    <g class="lu-oops">${shut}<path d="M92 108Q100 102 108 108" fill="none" ${line(INK, 4.5)}/>
      <g class="lu-wave"><path d="M178 118Q194 104 192 84" fill="none" ${line(m.edge, 13)}/><path d="M178 118Q194 104 192 84" fill="none" ${line(m.mid, 7)}/><circle cx="192" cy="78" r="11" fill="${m.mid}" ${line(m.edge, 4)}/></g></g>
    <g class="lu-joy">${joy}<path d="M84 102Q100 124 116 102Z" fill="#8E2350" ${line(INK, 4)}/></g>
  </g></symbol>`;
}

// Blocks that grow like the places of a number: the Large numbers planet
function planet() {
  const tower = (x, top, w, color, edge) => `<rect x="${x}" y="${top}" width="${w}" height="${72 - top}" rx="6" fill="${color}" ${line(edge, 3.5)}/><rect x="${x + 4.5}" y="${top + 5}" width="5" height="${Math.max(6, 50 - top)}" rx="2.5" fill="#fff" opacity=".6"/>`;
  return `<symbol id="planet-numbers" viewBox="0 0 200 200"><g class="planet">
    <circle cx="100" cy="112" r="84" fill="#FFE9B8" opacity=".12"/>
    <g transform="rotate(-3 100 60)">${tower(52, 46, 20, '#8EDBE0', '#2F6A74')}${tower(74, 32, 20, '#8CCB3F', '#3D6A22')}${tower(96, 16, 21, '#FFC94A', '#8A4E1C')}${tower(119, -2, 22, '#FF7A5C', '#8C2F20')}</g>
    <circle cx="100" cy="114" r="68" fill="url(#g-planet-numbers)"/>
    <g clip-path="url(#c-planet-numbers)"><path d="M20 128Q60 108 104 126T190 120V200H20Z" fill="#B9507F" opacity=".55"/><path d="M20 156Q64 140 110 154T190 150V200H20Z" fill="#8E2F66" opacity=".55"/>
      <path d="M176 74Q176 176 60 186L120 204H204V70Z" fill="#0F3236" opacity=".2"/></g>
    <circle cx="100" cy="114" r="68" fill="none" ${line('#6A2149', 4.5)}/>
    <path d="M46 98Q52 72 76 60" fill="none" ${line('#fff', 7)} opacity=".65"/>
    <circle cx="78" cy="112" r="8" fill="${INK}"/><circle cx="81" cy="109" r="2.8" fill="#fff"/><circle cx="122" cy="112" r="8" fill="${INK}"/><circle cx="125" cy="109" r="2.8" fill="#fff"/>
    <path d="M84 126Q100 144 116 126Z" fill="#7B1E3C" ${line(INK, 4)}/><ellipse cx="63" cy="126" rx="9" ry="5.5" fill="#FFC1AE" opacity=".7"/><ellipse cx="137" cy="126" rx="9" ry="5.5" fill="#FFC1AE" opacity=".7"/>
    <path d="M22 142C-6 160 34 178 100 172S206 122 176 104" fill="none" ${line('#0F3236', 4)} opacity=".55" stroke-dasharray="1 11"/>
    <circle cx="26" cy="140" r="12" fill="url(#g-lunar-1)" ${line('#8A5F2E', 3.5)}/><circle cx="180" cy="104" r="9" fill="url(#g-lunar-2)" ${line('#2F6A5C', 3.5)}/>
  </g></symbol>`;
}

const gradients = MOONS.map((m, i) => `<radialGradient id="g-lunar-${i + 1}" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="${m.light}"/><stop offset=".5" stop-color="${m.mid}"/><stop offset="1" stop-color="${m.dark}"/></radialGradient>`).join('\n')
  + '<radialGradient id="g-planet-numbers" cx=".34" cy=".26" r=".9"><stop offset="0" stop-color="#FFC9B8"/><stop offset=".45" stop-color="#F0769A"/><stop offset="1" stop-color="#A93C7C"/></radialGradient><clipPath id="c-planet-numbers"><circle cx="100" cy="114" r="68"/></clipPath>';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><style>.lu-oops,.lu-joy,.is-empty .lu-idle,.is-found .lu-idle{display:none}
.is-empty .lu-oops,.is-found .lu-joy{display:inline}.lu-wave{transform-origin:178px 118px}
[data-motion=full] .is-empty .lu-wave{animation:lu-wave .5s ease-in-out 4 alternate}@keyframes lu-wave{to{transform:rotate(-24deg)}}</style>
<defs>${gradients}</defs>
${MOONS.map(moon).join('\n')}
${planet()}
</svg>
`;
writeFileSync(new URL('../lesson-sprites.svg', import.meta.url), svg);
console.log('lesson-sprites.svg', svg.length, 'bytes');
