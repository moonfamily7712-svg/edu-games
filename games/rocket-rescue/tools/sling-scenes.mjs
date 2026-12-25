// Turns a "measuring angles" question into exact numbers for the sling, read from its picture or its text.
// The same for the later angle lessons.
// Returns null unless everything agrees: the lines in the picture, the words of the question, the explanation and the marked answer.
const CENTRE = [230, 215], RED = '#d43d16';

// Directions of the red lines, in degrees anticlockwise from the right-hand 0. null when a line does not start at the centre
// or does not point exactly at a whole number of fives.
export function readRays(svg) {
  const paths = [...svg.matchAll(/<path [^>]*>/g)].map(m => m[0]).filter(p => p.includes(`stroke="${RED}"`));
  const dot = svg.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="4" fill="#d43d16"\/>/);
  if (paths.length !== 1 || !dot || Number(dot[1]) !== CENTRE[0] || Number(dot[2]) !== CENTRE[1]) return null;
  const d = paths[0].match(/ d="([^"]*)"/)[1], lines = [...d.matchAll(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g)].map(m => m.slice(1).map(Number));
  if (lines.map(([a, b, c, e]) => `M${a} ${b}L${c} ${e}`).join('') !== d) return null; // something else is drawn too
  const rays = lines.map(([x1, y1, x2, y2]) => {
    if (x1 !== CENTRE[0] || y1 !== CENTRE[1]) return null;
    const angle = Math.atan2(CENTRE[1] - y2, x2 - CENTRE[0]) * 180 / Math.PI, near = Math.round(angle / 5) * 5;
    return Math.abs(angle - near) < 0.1 && near >= 0 && near <= 180 ? near : null;
  });
  return rays.includes(null) || new Set(rays).size !== rays.length ? null : rays.sort((a, b) => a - b);
}

// The picture must be the textbook protractor: inner row from 0 on the right, outer row from 0 on the left
export function isProtractor(svg) {
  const numbers = [...svg.matchAll(/<text [^>]*x="([\d.]+)" y="([\d.]+)"[^>]*>(\d+)<\/text>/g)].map(m => {
    const x = Number(m[1]) - CENTRE[0], y = CENTRE[1] - (Number(m[2]) - 4);
    return { v: Number(m[3]), angle: Math.atan2(y, x) * 180 / Math.PI, r: Math.hypot(x, y) };
  });
  return numbers.length === 38 && numbers.every(n => {
    const inner = Math.abs(n.angle - n.v) < 4, outer = Math.abs(180 - n.angle - n.v) < 4;
    return n.r < 149 ? inner : outer;
  });
}

// Where the labelled dots stand on the rim, in degrees from the right-hand 0: { '①': 50, ... }. null unless all four are certain
export function readDots(svg) {
  const found = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="5"[^>]*\/><text[^>]*>([①②③④])<\/text>/g)].map(([, x, y, name]) => {
    const dx = Number(x) - CENTRE[0], dy = CENTRE[1] - Number(y), angle = Math.atan2(dy, dx) * 180 / Math.PI, near = Math.round(angle / 5) * 5;
    return Math.abs(angle - near) < 0.1 && Math.hypot(dx, dy) > 170 && near > 0 && near < 180 ? [name, near] : null;
  });
  const dots = found.includes(null) ? {} : Object.fromEntries(found);
  return found.length === 4 && '①②③④'.split('').every(k => k in dots) && new Set(Object.values(dots)).size === 4 ? dots : null;
}
// The red side of a question about marking a dot lies on one of the two 0s: 0 or 180. null when it does not
function redSide(svg) {
  const red = [...svg.matchAll(/<path [^>]*>/g)].map(m => m[0]).filter(p => p.includes(`stroke="${RED}"`));
  const line = red.length === 1 && red[0].match(/ d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"/);
  if (!line || Number(line[1]) !== CENTRE[0] || Number(line[2]) !== CENTRE[1] || Number(line[4]) !== CENTRE[1]) return null;
  return Number(line[3]) > CENTRE[0] ? 0 : 180;
}

// The two lines of an angle to estimate, in degrees from the right: they start at one corner and point at whole degrees
function readAngle(svg) {
  const lines = [...svg.matchAll(/<path [^>]*>/g)].map(m => m[0]).filter(p => p.includes('stroke-width="2.5"')).flatMap(p => [...p.matchAll(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g)].map(m => m.slice(1).map(Number)));
  if (lines.length !== 2 || lines[0][0] !== lines[1][0] || lines[0][1] !== lines[1][1]) return null;
  const turns = lines.map(([x, y, x2, y2]) => Math.atan2(y - y2, x2 - x) * 180 / Math.PI), whole = turns.map(v => Math.round(v) + 0);
  return turns.every((v, i) => Math.abs(v - whole[i]) < .2 && whole[i] >= 0 && whole[i] < 180) && whole[0] < whole[1] ? whole : null;
}

// Angles side by side: { rays: whole degrees from the right, at: the place of ㉠ }. Every printed number must be the one that is drawn
export function readSplit(svg) {
  const lines = [...svg.matchAll(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g)].map(m => m.slice(1).map(Number)), corner = lines[0];
  if (![3, 4].includes(lines.length) || lines.some(l => l[0] !== corner[0] || l[1] !== corner[1])) return null;
  const turn = (x, y) => Math.atan2(corner[1] - y, x - corner[0]) * 180 / Math.PI;
  const turns = lines.map(l => turn(l[2], l[3])).sort((a, b) => a - b), rays = turns.map(v => Math.round(v) + 0);
  if (rays[0] !== 0 || ![90, 180].includes(rays.at(-1)) || turns.some((v, i) => Math.abs(v - rays[i]) > .1)) return null;
  const names = rays.slice(1).map(() => null);
  for (const [, x, y, text] of svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)<\/text>/g)) {
    const v = turn(Number(x), Number(y) - 5), i = rays.findIndex((r, k) => k && v < r) - 1; // the text stands on its line, 5 below its middle
    if (i < 0 || names[i]) return null;
    names[i] = text;
  }
  const at = names.indexOf('㉠');
  return at >= 0 && names.every((n, i) => i === at || n === `${rays[i + 1] - rays[i]}°`) ? { rays, at } : null;
}

const THINGS = [[/^책 표지를 /, 'book'], [/^상자 뚜껑을 /, 'lid'], [/^가위를 /, 'scissors'], [/^사다리를 /, 'ladder']];
const degrees = text => [...text.matchAll(/(\d+)°/g)].map(m => Number(m[1]));
const numbersIn = text => [...text.matchAll(/\d+/g)].map(m => Number(m[0]));

export function sceneFor(q, images) {
  const skill = q.skill.en, ko = q.question.ko, why = q.explanation.ko, choices = q.choices.ko.map(c => (/^\d+°$/.test(c) ? parseInt(c, 10) : null));
  if (q.image && q.image.ko !== q.image.en) return null;
  const svg = q.image ? images[q.image.ko] : null, rays = svg && isProtractor(svg) ? readRays(svg) : null;
  const done = (scene, answer, list = choices, step = 5) => {
    const agrees = (scene.to - scene.from) * scene.dir === answer && list[q.answer] === answer && !(answer % step) && (q.typed_answer === null || q.typed_answer === answer);
    if (!agrees) throw new Error(`${q.id}: the picture says ${answer}, the marked answer is ${q.choices.ko[q.answer]}`);
    return { ...scene, step };
  };

  if (skill === 'Reading from 0 on the right' && rays?.length === 2 && rays[0] === 0 && /오른쪽 0.*안쪽/.test(why)) {
    return done({ kind: 'zero', from: 0, to: rays[1], dir: 1, rays }, rays[1]);
  }
  if (skill === 'Reading from 0 on the left' && rays?.length === 2 && rays[1] === 180 && /왼쪽 0.*바깥쪽/.test(why)) {
    return done({ kind: 'zero', from: 180, to: rays[0], dir: -1, rays }, 180 - rays[0]);
  }
  if (skill === 'Who read it correctly' && rays?.length === 2 && (rays[0] === 0) !== (rays[1] === 180)) {
    const said = Object.fromEntries([...ko.matchAll(/([가-힣]+): (\d+)°/g)].map(m => [m[1], Number(m[2])]));
    const readings = q.choices.ko.map(name => said[name] ?? null), right = rays[0] === 0;
    if (readings.includes(null)) return null;
    return done({ kind: 'who', from: right ? 0 : 180, to: right ? rays[1] : rays[0], dir: right ? 1 : -1, rays, readings }, right ? rays[1] : 180 - rays[0], readings);
  }
  if (skill === 'Measuring without starting at 0' && rays?.length === 2 && rays[0] > 0 && rays[1] < 180) {
    if (!/^안쪽/.test(why) || numbersIn(why).slice(0, 2).join() !== rays.join()) return null;
    return done({ kind: 'between', from: rays[0], to: rays[1], dir: 1, rays }, rays[1] - rays[0]);
  }
  if (skill === 'Three rays on a protractor' && rays?.length === 3 && rays[0] === 0 && /오른쪽 0/.test(ko)) {
    if (!/^안쪽/.test(why) || numbersIn(why).slice(0, 2).join() !== rays.slice(1).join()) return null;
    return done({ kind: 'three', from: rays[1], to: rays[2], dir: 1, rays }, rays[2] - rays[1]);
  }
  // No picture: the tower waits in the clouds
  if (skill === 'Fixing a wrong reading' && !svg) {
    const [wrong, ...rest] = degrees(ko), answer = 180 - wrong;
    if (rest.length || !/반대쪽 눈금/.test(ko) || /직각보다 작은/.test(ko) !== answer < 90) return null;
    return done({ kind: 'fix', from: 0, to: answer, dir: 1, rays: [0], hidden: true }, answer);
  }
  if (skill === 'Difference of two angles' && !svg) {
    const [a, b, ...rest] = degrees(ko);
    if (rest.length || !(b > a) || !/같은 줄/.test(ko)) return null;
    return done({ kind: 'gap', from: a, to: b, dir: 1, rays: [a], hidden: true }, b - a);
  }
  /* Lesson 3, drawing angles */
  if (/^Marking the dot/.test(skill) && svg && isProtractor(svg)) {
    const dots = readDots(svg), from = redSide(svg), wanted = degrees(ko), right = from === 0;
    if (!dots || from === null || wanted.length !== 1 || !(right ? /안쪽 눈금/ : /바깥쪽 눈금/).test(why)) return null;
    const readings = q.choices.ko.map(name => (name in dots ? (right ? dots[name] : 180 - dots[name]) : null));
    if (readings.includes(null)) return null;
    return done({ kind: 'dot', from, to: right ? wanted[0] : 180 - wanted[0], dir: right ? 1 : -1, rays: [from], hidden: true, readings }, wanted[0], readings);
  }
  /* Lesson 5, estimating: the picture is drawn again at the sling, without a number on the protractor */
  if (skill === 'Estimating from a picture' && svg) {
    const lines = readAngle(svg);
    if (!lines || lines[0] > 90 || choices.includes(null)) return null;
    const size = lines[1] - lines[0], off = choices.map(c => Math.abs(c - size)).sort((a, b) => a - b);
    if (off[0] || off[1] < 15) return null; // one estimate must be plainly the best
    return done({ kind: 'guess', from: lines[0], to: lines[1], dir: 1, rays: lines, readings: choices }, size, choices);
  }
  /* Lesson 6: the picture itself becomes the scene. Whole skills go in steps of 1 when any of their answers needs it */
  const SPLIT = { 'Angles on a straight line': [180, 3, 5], 'What is left of a right angle': [90, 3, 1], 'Three angles on a straight line': [180, 4, 5] }[skill];
  if (SPLIT && svg) {
    const split = readSplit(svg), [whole, count, step] = SPLIT;
    if (!split || split.rays.at(-1) !== whole || split.rays.length !== count || !/㉠은 몇 도/.test(ko)) return null;
    const { rays: turns, at } = split, from = turns[at], to = turns[at + 1];
    return done({ kind: 'fill', from, to, dir: 1, rays: turns, bare: true, parts: turns.slice(1).map((v, i) => v - turns[i]).filter((v, i) => i !== at) }, to - from, choices, step);
  }
  if (svg) return null;
  // two angles put together, or one taken off the other. Afterwards they do just that on the protractor
  const two = (a, b, add, more = {}, step = 5) => done({ kind: add ? 'join' : 'inside', from: 0, to: add ? a + b : a - b, dir: 1, rays: [0], hidden: true, bare: true, parts: [a, b], ...more }, add ? a + b : a - b, choices, step);
  const sum = ko.match(/^(\d+)° ([+-]) (\d+)°는 몇 도인가요\?$/);
  if (sum && { 'Adding angles': '+', 'Subtracting angles': '-' }[skill] === sum[2]) return two(Number(sum[1]), Number(sum[3]), sum[2] === '+', {}, 1);
  if (skill === 'Biggest and smallest') {
    const m = ko.match(/^가장 큰 각도와 가장 작은 각도의 (합|차)[은는] 몇 도인가요\?\n([\d°, ]+)$/), list = m && degrees(m[2]);
    return list?.length === 4 ? two(Math.max(...list), Math.min(...list), m[1] === '합', { list }) : null;
  }
  if (skill === 'Angles in real life') {
    const thing = THINGS.find(([words]) => words.test(ko)), m = ko.match(/ (\d+)°만큼 벌렸다가 (\d+)°만큼 (오므렸|더 벌렸)어요\. 지금 벌어진 각은/);
    return thing && m ? two(Number(m[1]), Number(m[2]), m[3] !== '오므렸', { thing: thing[1] }) : null;
  }
  if (skill === 'Overlapping angles') {
    const [a, b, whole, ...rest] = degrees(ko);
    if (rest.length || !/일부가 겹치게 놓았더니 전체 각이 \d+°가 되었어요\. 겹쳐진 부분의 각은/.test(ko)) return null;
    return done({ kind: 'overlap', from: 0, to: a + b - whole, dir: 1, rays: [0], hidden: true, bare: true, parts: [a, b, whole] }, a + b - whole);
  }
  /* Lesson 4: the only acute one, or the only obtuse one, of four */
  if (skill === 'Choosing acute or obtuse' && !choices.includes(null) && /^다음 중 [예둔]각은 어느 것/.test(ko)) {
    const fits = choices.filter(v => (ko.includes('예각') ? v < 90 : v > 90 && v < 180));
    return fits.length === 1 ? done({ kind: 'pick', from: 0, to: fits[0], dir: 1, rays: [0], hidden: true, readings: choices }, fits[0], choices, 1) : null;
  }
  if (skill === 'Drawing with the wrong row') {
    const [meant, ...rest] = numbersIn(ko);
    if (rest.length !== 1 || rest[0] !== meant || !/반대쪽 줄/.test(ko)) return null;
    return done({ kind: 'fix', from: 0, to: 180 - meant, dir: 1, rays: [0], hidden: true }, 180 - meant);
  }
  if (skill === 'Working back to the measured angle') {
    const [first, small, big, ...rest] = degrees(ko);
    if (rest.length || !/어림하여 잰 각도보다 \d+° 작았어요.*잰 각도보다 \d+° 크게 어림/.test(ko)) return null;
    const measured = first + small;
    return done({ kind: 'back', from: 0, to: measured + big, dir: 1, rays: [0], hidden: true, parts: [first, measured] }, measured + big);
  }
  if (skill === 'Estimating by splitting') {
    const m = ko.match(/^어떤 각은 삼각자의 (\d+)°인 각 (\d)개를 이어 붙인 것보다 (\d+)°만큼 더 (커|작아) 보여요/);
    if (!m) return null;
    const [one, times, extra] = [Number(m[1]), Number(m[2]), Number(m[3]) * (m[4] === '커' ? 1 : -1)], size = one * times + extra;
    return done({ kind: 'build', from: 0, to: size, dir: 1, rays: [0], hidden: true, parts: [one, times, extra] }, size);
  }
  const [a, b, ...more] = degrees(ko);
  if (more.length || !b) return null;
  if (skill === 'How much more to open' && a > b && /°인 각을 그려야 하는데 .*더 벌려야/.test(ko)) {
    return done({ kind: 'more', from: b, to: a, dir: 1, rays: [0, b], hidden: true }, a - b);
  }
  if (skill === 'Difference from the measured angle' && a !== b && /각도를 \d+°로 어림했어요\. 각도기로 재니 \d+°였어요\. 어림한 각도와 잰 각도의 차/.test(ko)) {
    const from = Math.min(a, b), to = Math.max(a, b);
    return done({ kind: 'off', from, to, dir: 1, rays: [0, from], hidden: true, est: a }, to - from);
  }
  if (skill === 'Drawing one angle next to another' && a + b < 180 && /바깥쪽에 .*합한 전체 각/.test(ko)) {
    return done({ kind: 'join', from: 0, to: a + b, dir: 1, rays: [0], hidden: true, parts: [a, b] }, a + b);
  }
  if (skill === 'Drawing one angle inside another' && a > b && /안쪽에 .*남은 부분/.test(ko)) {
    return done({ kind: 'inside', from: 0, to: a - b, dir: 1, rays: [0], hidden: true, parts: [a, b] }, a - b);
  }
  return null; // four moons, with the picture if there is one
}
