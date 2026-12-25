// Reads the questions about triangles and quadrilaterals (Unit 2, Lessons 7 and 8) into exact numbers.
// Pictures are measured corner by corner and side by side; every printed size must be the one that is drawn. The marked answer is never trusted:
// it is worked out again from the measured or the written angles, and the import stops when it differs.
// Returns null when a question is not of this kind, so that nothing is guessed.
const SHAPE = '#cfe0ff', INK = '#1b1b22', LESSON = /^4-1-U2-L[78]$/;
const total = list => list.reduce((a, b) => a + b, 0), degrees = text => [...text.matchAll(/(\d+)°/g)].map(m => Number(m[1]));
const heading = (a, b) => (Math.atan2(a[1] - b[1], b[0] - a[0]) * 180 / Math.PI + 360) % 360;

// { crystal: the figure as in crystal-rules.js, angles: whole degrees of its corners }, or null
export function readFigure(svg) {
  const shape = [...svg.matchAll(/<polygon points="([^"]*)" fill="([^"]*)"/g)].filter(m => m[2] === SHAPE);
  if (shape.length !== 1) return null;
  const points = shape[0][1].split(' ').map(p => p.split(',').map(Number)), n = points.length;
  if (![3, 4].includes(n) || !points.flat().every(Number.isFinite)) return null;
  const seen = points.map((p, i) => (heading(p, points[(i + n - 1) % n]) - heading(p, points[(i + 1) % n]) + 360) % 360), angles = seen.map(Math.round);
  if (seen.some((v, i) => Math.abs(v - angles[i]) > .1) || total(angles) !== (n - 2) * 180) return null;
  const nearest = (x, y) => { const d = points.map(p => Math.hypot(p[0] - x, p[1] - y)); return d.indexOf(Math.min(...d)); };
  // a side that goes on: it starts at a corner and has the direction of the side that ends there
  const lines = [...svg.matchAll(new RegExp(`<path d="M([\\d.]+) ([\\d.]+)L([\\d.]+) ([\\d.]+)" stroke="${INK}"`, 'g'))].map(m => m.slice(1).map(Number));
  let out;
  if (lines.length) {
    const [x, y, x2, y2] = lines[0], at = nearest(x, y), before = points[(at + n - 1) % n];
    if (lines.length > 1 || points[at][0] !== x || points[at][1] !== y || Math.abs(heading(before, points[at]) - heading([x, y], [x2, y2])) > .1) return null;
    out = [at, x2, y2];
  }
  const square = [...svg.matchAll(/<polyline points="([^"]*)"/g)].map(m => m[1].split(' ')[1].split(',').map(Number)).map(([x, y]) => nearest(x, y)).sort();
  if (new Set(square).size !== square.length || square.some(i => angles[i] !== 90)) return null;
  const marks = points.map(() => null);
  let outside = 0;
  for (const [, x, y, text] of svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)<\/text>/g)) {
    const i = nearest(Number(x), Number(y) - 5);
    if (out && text === '㉠') { if (i !== out[0]) return null; outside++; continue; }
    if (marks[i] || square.includes(i) || !/^(\d+°|㉠|㉡)$/.test(text)) return null;
    if (text.endsWith('°') && parseInt(text, 10) !== angles[i]) return null; // printed and drawn sizes differ
    marks[i] = text;
  }
  if (out && (outside !== 1 || marks[out[0]])) return null;
  return { crystal: { points, marks, ...(square.length ? { square } : {}), ...(out ? { out } : {}) }, angles };
}

// Several corners of which the question only gives the sum: some sizes that make it up
function share(sum, count) {
  if (count === 1) return [sum];
  const first = Math.round(sum * (count === 2 ? .46 : .37) / 5) * 5;
  return [first, ...share(sum - first, count - 1)];
}
const from = (start, count) => Array.from({ length: count }, (_, i) => start + i);

// The figure for a question about the sum itself. Some angles for "any" triangle or quadrilateral
const ANY = { 3: [50, 60, 70], 4: [80, 105, 75, 100] };
const HALVES = [[55, 80, 45], [50, 75, 55]]; // the two triangles on both sides of a diagonal
function sums(ko, n, list) {
  const name = n === 3 ? '삼각형' : '사각형', full = (n - 2) * 180, one = extra => ({ type: 'shards', ...extra });
  if (list.length === 0) {
    if (ko === `${name}의 ${n === 3 ? '세' : '네'} 각의 크기의 합은 몇 도인가요?` || /한 점에 (겹치지 않게 )?모았어요/.test(ko)) return one({ sets: [{ angles: ANY[n] }] });
    if (/^아주 작은 삼각형의 세 각의 크기의 합/.test(ko)) return one({ look: 'small', sets: [{ angles: ANY[3] }] });
    if (/^운동장만큼 큰 삼각형의 세 각의 크기의 합/.test(ko)) return one({ look: 'big', sets: [{ angles: ANY[3] }] });
    if (/변의 길이를 모두 2배로 늘렸어요\. 세 각의 크기의 합/.test(ko)) return one({ look: 'double', sets: [{ angles: ANY[3] }] });
    if (/^종이 삼각형을 곧게 한 번 잘라 삼각형 두 개를 만들었어요\. 그중 한 삼각형의 세 각의 합/.test(ko)) return one({ look: 'cut', sets: [{ angles: [65, 50, 65] }] });
    if (/마주 보는 꼭짓점을 이으면 삼각형 2개가 돼요/.test(ko)) return one({ look: 'halves', sets: HALVES.map(angles => ({ angles })) });
    if (/^변의 길이가 모두 다른 사각형의 네 각의 크기의 합/.test(ko)) return one({ sets: [{ angles: [70, 95, 120, 75] }] });
    if (/^직사각형의 네 각의 크기의 합/.test(ko)) return one({ sets: [{ angles: [90, 90, 90, 90] }] });
    if (/각의 크기가 모두 같은 (삼각형|사각형)의 한 각은/.test(ko)) return one({ sets: [{ angles: Array(n).fill(full / n), ask: [0] }] });
    if (/^(삼각형|사각형)의 한 각이 직각이에요\. 나머지/.test(ko)) return one({ sets: [{ angles: [90, ...share(full - 90, n - 1)], ask: from(1, n - 1) }] });
    return null;
  }
  const known = ko.match(/^(?:삼각형|사각형)의 (한|두|세) 각(?:의 크기의 합)?이 \d+°예요\. 나머지 (한|두|세) 각/), count = known && known.slice(1).map(w => '한두세'.indexOf(w) + 1);
  if (list.length !== 1 || !count || count[0] + count[1] !== n) return null;
  return one({ sets: [{ angles: [...share(list[0], count[0]), ...share(full - list[0], count[1])], ...(count[0] > 1 ? { join: from(0, count[0]) } : {}), ask: from(count[0], count[1]) }] });
}

// { crystal, reveal, scene } for a question of Lessons 7 and 8, each only when there is one, or null
export function crystalFor(q, images) {
  if (!LESSON.test(q.lesson)) return null;
  const ko = q.question.ko, n = q.lesson.endsWith('7') ? 3 : 4, whole = (n - 2) * 180, list = degrees(ko), skill = q.skill.en;
  const choices = q.choices.ko.map(c => (/^\d+°$/.test(c) ? parseInt(c, 10) : null));
  const agrees = (answer, out) => {
    if (choices.filter(c => c === answer).length !== 1 || choices[q.answer] !== answer || (q.typed_answer !== null && q.typed_answer !== undefined && q.typed_answer !== answer)) throw new Error(`${q.id}: worked out ${answer}°, the marked answer is ${q.choices.ko[q.answer]}`);
    return out;
  };
  const shot = (scene, answer, step) => ({ kind: 'corner', from: 0, to: answer, dir: 1, rays: [0], hidden: true, bare: true, whole, ...scene, step });
  const known = set => set.angles.filter((v, i) => !(set.ask || []).includes(i));

  if (q.image) {
    const seen = readFigure(images[q.image.ko]), english = readFigure(images[q.image.en]);
    if (!seen || seen.angles.length !== n || JSON.stringify(seen) !== JSON.stringify(english)) return null;
    const { crystal, angles } = seen, two = /^㉠과 ㉡의 크기의 합/.test(ko), ask = crystal.out ? [crystal.out[0]] : angles.map((v, i) => i).filter(i => ['㉠', '㉡'].includes(crystal.marks[i]));
    if (ask.length !== (two ? 2 : 1) || !(two || /㉠은 몇 도인가요\?$/.test(ko)) || !!crystal.out !== /^한 변을 길게 늘였어요/.test(ko)) return null;
    if (/^직각이 있는/.test(ko) && crystal.square?.length !== 1 || /^두 각이 직각인/.test(ko) && crystal.square?.length !== 2) return null;
    const set = { angles, ask }, left = total(ask.map(i => angles[i])), answer = crystal.out ? 180 - left : left;
    const reveal = { type: 'shards', sets: [set], ...(crystal.out ? { out: true } : {}) };
    // two unknown corners of a quadrilateral together are often more than the sling can open
    return agrees(answer, { crystal, reveal, ...(two && n === 4 ? {} : { scene: shot({ way: crystal.out ? 'out' : two ? 'pair' : 'left', parts: known(set) }, answer, crystal.square && !crystal.out ? 1 : 5) }) });
  }
  if (/^Angles that can make a/.test(skill) && /될 수 (있|없)는 것은 어느 것인가요\?$/.test(ko)) {
    const sets = q.choices.ko.map(degrees), can = !ko.includes('될 수 없는'), fits = sets.map((v, i) => (total(v) === whole === can ? i : -1)).filter(i => i >= 0);
    if (sets.some(v => v.length !== n)) return null;
    if (fits.length !== 1 || fits[0] !== q.answer) throw new Error(`${q.id}: worked out choice ${fits.map(i => i + 1)}, the marked answer is ${q.answer + 1}`);
    return { reveal: { type: 'fits', whole, sets } };
  }
  if (/^The sum of the (three|four) angles$/.test(skill)) {
    const reveal = sums(ko, n, list);
    if (!reveal) return null;
    const { angles, ask } = reveal.sets[0];
    return agrees(ask ? total(ask.map(i => angles[i])) : whole, { reveal });
  }
  const single = (parts, scene, step, set = {}) => { const left = whole - total(parts); return agrees(left, { reveal: { type: 'shards', sets: [{ angles: [...parts, left], ask: [n - 1], ...set }] }, scene: shot({ way: 'left', parts, ...scene }, left, step) }); };
  if (/^When (two|three) angles are known$/.test(skill) && list.length === n - 1 && /나머지 한 각은 몇 도인가요\?$/.test(ko)) return single(list, {}, 1);
  if (skill === 'Finding a measuring mistake' && n === 3 && list.length === 3 && /처음 두 각은 바르게 재었어요\. 마지막 각의 바른 각도는/.test(ko)) return single(list.slice(0, 2), { said: list[2] }, 5, { wrong: list[2] });
  if (skill === 'Triangles and quadrilaterals' && list.length === 5 && /^삼각형의 두 각은 \d+°, \d+°이고, 사각형의 세 각은 \d+°, \d+°, \d+°예요\. 삼각형과 사각형의 나머지 한 각의 합은/.test(ko)) {
    const parts = list.slice(0, 2), other = list.slice(2), a = 180 - total(parts), b = 360 - total(other);
    return agrees(a + b, { reveal: { type: 'shards', sets: [{ angles: [...parts, a], ask: [2] }, { angles: [...other, b], ask: [3] }] }, scene: { ...shot({ way: 'both', parts, other }, a + b, 5), whole: 180 } });
  }
  if (skill === 'Finding angles from clues') {
    const same = /나머지 두 각의 크기는 같아요\. 크기가 같은 한 각은/.test(ko), times = ko.match(/나머지 두 각 중 큰 각은 작은 각의 (\d)배예요\. 작은 각은/), more = ko.match(/나머지 두 각 중 한 각은 다른 각보다 (\d+)° 더 커요\. 작은 각은/);
    const parts = more ? list.slice(0, -1) : list, by = Number((times || more || [])[1]);
    if (parts.length !== n - 2 || !(same || times || more)) return null;
    const left = whole - total(parts), small = same ? left / 2 : times ? left / (1 + by) : (left - by) / 2;
    return agrees(small, { reveal: { type: 'shards', sets: [{ angles: [...parts, left - small, small], ask: [n - 1] }], ...(same ? {} : { share: true }) }, scene: shot({ way: same ? 'same' : times ? 'times' : 'more', parts, ...(same ? {} : { by }) }, small, n === 3 ? 1 : 5) });
  }
  return null;
}
