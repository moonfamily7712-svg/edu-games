// Reads the pictures and words of the angle lessons into exact numbers, so that the game can draw them itself.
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

// The degrees between neighbouring lines from one corner, from the right, with the degrees written in the picture as a check
export function readLines(svg) {
  const rays = paths(svg).flatMap(p => segments(lineOf(p))), turns = rays.map(heading).sort((a, b) => a - b), parts = turns.slice(1).map((a, i) => a - turns[i]);
  const half = v => Math.round(v * 2) / 2, written = [...svg.matchAll(/<text x="([\d.]+)" y="[\d.]+"[^>]*>(\d+)°<\/text>/g)].map(m => [Number(m[1]), Number(m[2])]).sort((a, b) => b[0] - a[0]).map(m => m[1]);
  const fine = rays.length > 2 && rays.every(r => r[0] === rays[0][0] && r[1] === rays[0][1]) && turns.every(v => near(v, half(v))) && parts.every((v, i) => Math.abs(v - written[i]) < .2) && written.length === parts.length;
  return fine ? { from: half(turns[0]), parts: written } : null;
}
// Where the hands of a clock point, in degrees anticlockwise from the right: { hour, minute }. The hour hand is the shorter, thicker one
export function readHands(svg) {
  const hands = paths(svg).map(p => ({ s: segments(lineOf(p)), w: Number((p.match(/stroke-width="([\d.]+)"/) || [])[1]) }));
  if (hands.length !== 2 || hands.some(v => v.s.length !== 1 || v.s[0][0] !== 75 || v.s[0][1] !== 75)) return null;
  const [hour, minute] = hands.sort((a, b) => b.w - a.w).map(v => v.s[0]), long = v => Math.hypot(v[2] - v[0], v[3] - v[1]);
  return long(hour) < long(minute) ? { hour: heading(hour), minute: heading(minute) } : null;
}
const apart = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

// The space door of a question that asks for the name of an angle: acute, right, obtuse. null when it is not one
export function doorFor(q, images) {
  const ko = q.question.ko, n = numbers(ko), names = ['예각', '직각', '둔각', '예각도 직각도 둔각도 아니에요'];
  if (!q.choices.ko.every(c => names.includes(c))) return null;
  if (q.skill.en === 'Sorting by degrees' && /^크기가 \d+°인 각은 무엇인가요\?$/.test(ko)) return { kind: 'size', size: n[0] };
  if (q.skill.en === 'What kind is the sum?' && /°인 각과 \d+°인 각을 겹치지 않게 이어 붙였어요/.test(ko) && n.length === 2) return { kind: 'join', size: n[0] + n[1], parts: n };
  if (q.skill.en === 'Angles on a clock' && q.image && /작은 쪽의 각/.test(ko)) {
    const [hour, minute = 0] = n, hands = readHands(images[q.image.ko]), other = readHands(images[q.image.en]);
    if (!hands || !other) return null;
    const size = apart(hour * 30 + minute / 2, minute * 6), shown = apart(hands.hour, hands.minute);
    // both the time in the words and the hands in the picture
    const fits = v => apart(v.hour, 90 - hour * 30 - minute / 2 + 720) < .5 && apart(v.minute, 90 - minute * 6 + 360) < .5;
    return fits(hands) && fits(other) && Math.abs(size - shown) < .5 ? { kind: 'clock', size, clock: [hour, minute] } : null;
  }
  return null;
}

const GOALS = [[/가장 큰 각은/, 'max'], [/가장 작은 각은/, 'min'], [/두 번째로 큰 각은/, 'second'], [/직각보다 큰 각은/, 'over'], [/직각보다 작은 각은/, 'under'], [/큰 각부터 차례대로/, 'order'], [/크기가 (\d+)°인 각을 바르게 그린/, 'size'],
  [/^둔각은 어느 것/, 'over'], [/^예각은 어느 것/, 'under'], [/^약 (\d+)°인 각은 어느 것/, 'size']];
// The four angles of a question, ready to draw, or null
export function anglesFor(q, images) {
  if (!q.image || q.image.ko !== q.image.en) return null;
  const items = readFour(images[q.image.ko]), goal = GOALS.find(([words]) => words.test(q.question.ko));
  if (!items || !goal) return null;
  const size = goal[1] === 'size' ? Number(q.question.ko.match(goal[0])[1]) : 0;
  // "about": only when one picture is exactly that angle and every other one is far from it
  if (/^약/.test(q.question.ko)) {
    const off = items.map(v => Math.abs((v.b[0] - v.a[0] + 360) % 360 - size)).sort((a, b) => a - b);
    if (off[0] || off[1] < 15) return null;
  }
  return { goal: goal[1], ...(size ? { size } : {}), ...(/^[예둔]각은/.test(q.question.ko) ? { named: true } : {}), items };
}

const SENTENCES = {
  '예각은 직각보다 작아요': 'acuteSmaller', '둔각은 직각보다 커요': 'obtuseBigger', '둔각은 180°보다 작아요': 'obtuseBelow180', '89°는 예각이에요': 'acute89', '91°는 둔각이에요': 'obtuse91',
  '직각은 90°예요': 'right90', '어떤 둔각도 어떤 예각보다 커요': 'anyObtuse', '100°는 예각이에요': 'acute100', '90°는 둔각이에요': 'obtuse90', '90°는 예각이에요': 'acute90',
  '변이 길면 둔각이에요': 'longObtuse', '둔각은 90°보다 작아요': 'obtuseBelow90', '예각을 돌리면 둔각이 돼요': 'turnedObtuse', '180°는 둔각이에요': 'obtuse180'
};
// The set-square questions, read by hand: what the answer is asked about
const A = [30, 60, 90], B = [45, 45, 90];
const SETS = [[/^모양이 다른 두 직각 삼각자에 모두/, { type: 'sets', sets: [A, B], mark: 90 }], [/^세 각이 30°, 60°, 90°인 .*가장 작은 각/, { type: 'sets', sets: [A], mark: 30 }], [/^두 각의 크기가 같은 직각 삼각자/, { type: 'sets', sets: [B], mark: 45 }],
  [/^삼각자의 (45|60|30)°보다 조금/, m => [Number(m[1])]], [/^직각보다 조금|^직각의 반쯤/, () => [90]], [/^(30|45)°와 (45|60)°의/, m => [Number(m[1]), Number(m[2])]], [/^180°보다 조금/, () => [180]]];
const kind = q => (/^예각/.test(q.question.ko) || /크고 작은 예각/.test(q.question.ko) ? 'acute' : 'obtuse');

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
    case 'Counting angles in a list': return n.length === 6 && /^[예둔]각은 모두 몇 개/.test(ko) ? { type: 'sort', want: kind(q), sizes: n } : null;
    case 'True statements': {
      const key = SENTENCES[q.choices.ko[q.answer]];
      return key && /설명은 어느 것/.test(ko) ? { type: 'proof', key } : null;
    }
    case 'Counting acute and obtuse angles in a figure': {
      const seen = svg && readLines(svg), english = svg && readLines(images[q.image.en]);
      return seen && JSON.stringify(seen) === JSON.stringify(english) && /크고 작은 [예둔]각/.test(ko) ? { type: 'lines', want: kind(q), ...seen } : null;
    }
    case 'Angles of set squares': {
      const [words, found] = SETS.find(([re]) => re.test(ko)) || [];
      if (!words) return null;
      return typeof found === 'function' ? { type: 'beside', size: numbers(q.choices.ko[q.answer])[0], near: found(ko.match(words)) } : found;
    }
    case 'Making angles with set squares': { // one corner of each set square, side by side or one on the other
      if (!/^두 직각 삼각자\(30°, 60°, 90°와 45°, 45°, 90°\)를 한 개씩 써서 이어 붙이거나 겹쳐서 만들 수 (있|없)는 각도는/.test(ko)) return null;
      if (/만들 수 없는/.test(ko)) return { type: 'cannot' };
      const m = q.explanation.ko.match(/^(\d+) ([+-]) (\d+) = \d+[으]?로 만들 수 있어요/);
      return m ? { type: 'combine', parts: [Number(m[1]), Number(m[3])], op: m[2] } : null;
    }
    case 'The closest estimate': {
      const said = lang => { const all = Object.fromEntries([...q.question[lang].matchAll(/([가-힣]+|[A-Z][a-z]+): (\d+)°/g)].map(m => [m[1], Number(m[2])])); return q.choices[lang].map(c => all[c] ?? null); };
      const a = said('ko');
      return n.length === 5 && !a.includes(null) && a.join() === said('en').join() ? { type: 'closest', size: n[0], said: a } : null;
    }
    case 'Choosing a sensible range': {
      const ranges = q.choices.ko.map(numbers);
      return n.length === 1 && ranges.every(v => v.length === 2) ? { type: 'range', size: n[0], ranges } : null;
    }
    default: return null;
  }
}

// What the pictures that stay show, in words. It never says the answer
export function describeAngles(reveal) {
  if (reveal?.type === 'lines') {
    const list = reveal.parts.map(v => `${v}°`).join(', ');
    return { ko: `한 꼭짓점에서 선 ${reveal.parts.length + 1}개가 나와요. 이웃한 두 선 사이의 각은 오른쪽부터 차례대로 ${list}예요.`, en: `${reveal.parts.length + 1} lines start at one corner. The angles between neighbouring lines, from the right, are ${list}.` };
  }
  if (reveal?.type === 'fans') {
    const [a, b] = reveal.pieces, say = v => `${v} piece${v === 1 ? '' : 's'}`;
    return { ko: `가 부채는 조각이 ${a}개예요. 나 부채는 조각이 ${b}개예요.`, en: `Fan A has ${say(a)}. Fan B has ${say(b)}.` };
  }
  if (reveal?.type === 'count') {
    return { ko: `한 꼭짓점에서 선 ${reveal.small + 1}개가 나와요. 크기가 같은 작은 각 ${reveal.small}개가 나란히 붙어 있어요.`, en: `${reveal.small + 1} lines start at one corner. ${reveal.small} equal small angles stand side by side.` };
  }
  return null;
}
// A clock by where its hands point, never how far apart they are
export function describeClock(clock) {
  if (!clock) return null;
  const [hour, minute] = clock, next = hour % 12 + 1, long = minute / 5 || 12;
  return minute ? { ko: `시계 그림. 긴바늘은 ${long}을 가리켜요. 짧은바늘은 ${hour}과 ${next} 사이의 한가운데를 가리켜요.`.replace(/([2459])과/, '$1와'), en: `A clock. The long hand points to ${long}. The short hand points halfway between ${hour} and ${next}.` }
    : { ko: `시계 그림. 긴바늘은 12를 가리켜요. 짧은바늘은 ${hour}${'013678'.includes(String(hour).at(-1)) ? '을' : '를'} 가리켜요.`, en: `A clock. The long hand points to 12. The short hand points to ${hour}.` };
}
// The thin lines between the pieces of a fan would be under 1 px on a phone
export const strongerFans = svg => svg.replaceAll('stroke-width="1.2"', 'stroke-width="1.8"').replaceAll('stroke-width="2.5"', 'stroke-width="3.2"');
