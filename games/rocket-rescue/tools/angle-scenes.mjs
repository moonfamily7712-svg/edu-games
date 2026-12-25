// Reads the pictures and words of "comparing angles" and "drawing angles" into exact numbers, so that the game can draw them itself.
// Everything is measured from the lines of the picture. A reader returns null when it is not certain; the original picture is kept then.
// When it is certain but leads to another answer than the marked one, the import stops.
const LABELS = '①②③④';
const segments = d => [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)/g)].map(m => m.slice(1).map(Number));
const paths = svg => [...svg.matchAll(/<path [^>]*>/g)].map(m => m[0]);
const lineOf = tag => (tag.match(/ d="([^"]*)"/) || ['', ''])[1];
export const heading = ([x1, y1, x2, y2]) => (Math.atan2(y1 - y2, x2 - x1) * 180 / Math.PI + 360) % 360;
const near = (v, to) => Math.abs(v - to) < .15;

// The four angles of a picture in quarters, in the order ①②③④: { a: [direction, length], b: [direction, length] }
export function readFour(svg) {
  if (!/viewBox="0 0 440 320"/.test(svg)) return null;
  const labels = [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)" font-size="20">([①②③④])<\/text>/g)].map(m => [Number(m[1]), Number(m[2]), m[3]]);
  if (labels.length !== 4 || labels.some(([x, y, name], i) => name !== LABELS[i] || (x > 220) + 2 * (y > 160) !== i)) return null;
  const out = [null, null, null, null];
  for (const tag of paths(svg).filter(p => p.includes('stroke-width="2.5"'))) {
    const d = lineOf(tag), s = segments(d);
    if (s.length !== 2 || s.map(([a, b, c, e]) => `M${a} ${b}L${c} ${e}`).join('') !== d || s[0][0] !== s[1][0] || s[0][1] !== s[1][1]) return null;
    const place = (s[0][0] > 220) + 2 * (s[0][1] > 160);
    if (out[place] || s.some(([, , x, y]) => (x > 220) + 2 * (y > 160) !== place)) return null;
    const sides = s.map(v => [heading(v), Math.hypot(v[2] - v[0], v[3] - v[1])]).map(([a, l]) => (near(a, Math.round(a)) && near(l, Math.round(l)) ? [Math.round(a) % 360, Math.round(l)] : null));
    if (sides.includes(null)) return null;
    const turn = (sides[1][0] - sides[0][0] + 360) % 360;
    if (!turn || turn === 180) return null;
    out[place] = turn < 180 ? { a: sides[0], b: sides[1] } : { a: sides[1], b: sides[0] };
  }
  return out.includes(null) ? null : out;
}

// The number of pieces in the left and in the right fan
export function readFans(svg) {
  const rays = paths(svg).flatMap(p => segments(lineOf(p))), corners = [...new Set(rays.map(r => r[0]))].sort((a, b) => a - b);
  if (corners.length !== 2) return null;
  const fans = corners.map(x => rays.filter(r => r[0] === x).map(heading).sort((a, b) => a - b));
  const gaps = fans.flatMap(f => f.slice(1).map((a, i) => a - f[i]));
  return gaps.every(v => Math.abs(v - gaps[0]) < .3) ? fans.map(f => f.length - 1) : null; // equal pieces, or it is not that picture
}
// The number of small angles joined at one corner
export function readJoined(svg) {
  const rays = paths(svg).flatMap(p => segments(lineOf(p))), turns = rays.map(heading).sort((a, b) => a - b), gaps = turns.slice(1).map((a, i) => a - turns[i]);
  return rays.length > 2 && rays.every(r => r[0] === rays[0][0] && r[1] === rays[0][1]) && gaps.every(v => Math.abs(v - gaps[0]) < .3) ? gaps.length : null;
}

const GOALS = [[/가장 큰 각은/, 'max'], [/가장 작은 각은/, 'min'], [/두 번째로 큰 각은/, 'second'], [/직각보다 큰 각은/, 'over'], [/직각보다 작은 각은/, 'under'], [/큰 각부터 차례대로/, 'order'], [/크기가 (\d+)°인 각을 바르게 그린/, 'size']];
// The four angles of a question, ready to draw, or null
export function anglesFor(q, images) {
  if (!q.image || q.image.ko !== q.image.en) return null;
  const items = readFour(images[q.image.ko]), goal = GOALS.find(([words]) => words.test(q.question.ko));
  if (!items || !goal) return null;
  return { goal: goal[1], ...(goal[1] === 'size' ? { size: Number(q.question.ko.match(goal[0])[1]) } : {}), items };
}

const STEPS = ['한 변을 그어요', '밑금과 변을 맞추어요', '눈금에 점을 찍어요', '점과 꼭짓점을 이어요'];
const numbers = text => [...text.matchAll(/\d+/g)].map(m => Number(m[0]));
// The drawing for after the answer, or null
export function drawingFor(q, images) {
  const ko = q.question.ko, n = numbers(ko), svg = q.image && images[q.image.ko];
  switch (q.skill.en) {
    case 'Counting equal pieces': {
      const pieces = svg && readFans(svg), english = svg && readFans(images[q.image.en]);
      return pieces && pieces.join() === english.join() ? { type: 'fans', pieces } : null;
    }
    case 'Angles made by clock hands': {
      const hours = q.choices.ko.map(c => (/^\d+시$/.test(c) ? parseInt(c, 10) : null));
      return hours.includes(null) || !/작은 쪽의 각이 가장 (큰|작은)/.test(ko) ? null : { type: 'clocks', hours, goal: /가장 큰/.test(ko) ? 'max' : 'min' };
    }
    case 'Side length and angle': return n.length === 4 && /^가는 변의 길이가 \d+ cm.*조각 \d+개.*나는 변의 길이가 \d+ cm.*조각 \d+개/.test(ko) ? { type: 'pair', a: [n[0], n[1]], b: [n[2], n[3]] } : null;
    case 'Counting angles in a figure': return n.length === 2 && svg && readJoined(svg) === n[0] ? { type: 'count', small: n[0], group: n[1] } : null;
    case 'Steps for drawing': {
      const now = STEPS.findIndex(s => ko.includes(s));
      return now >= 0 && now < 3 ? { type: 'steps', size: n[0], next: now + 1 } : null;
    }
    default: return null;
  }
}

// What the pictures that stay show, in words. It never says the answer
export function describeAngles(reveal) {
  if (reveal?.type === 'fans') {
    const [a, b] = reveal.pieces, say = v => `${v} piece${v === 1 ? '' : 's'}`;
    return { ko: `가 부채는 조각이 ${a}개예요. 나 부채는 조각이 ${b}개예요.`, en: `Fan A has ${say(a)}. Fan B has ${say(b)}.` };
  }
  if (reveal?.type === 'count') {
    return { ko: `한 꼭짓점에서 선 ${reveal.small + 1}개가 나와요. 크기가 같은 작은 각 ${reveal.small}개가 나란히 붙어 있어요.`, en: `${reveal.small + 1} lines start at one corner. ${reveal.small} equal small angles stand side by side.` };
  }
  return null;
}
// The thin lines between the pieces of a fan would be under 1 px on a phone
export const strongerFans = svg => svg.replaceAll('stroke-width="1.2"', 'stroke-width="1.8"').replaceAll('stroke-width="2.5"', 'stroke-width="3.2"');
