// Unit 4 (moving figures): reads each question out of its words, in both languages, and out of its picture, and works the answer out again.
// Throws when a question cannot be read, when the two languages or their two pictures differ, or when the marked answer is another one: then nothing is written.
// All five lessons. New kinds of questions go into READ here and into build/js/dock-rules.js.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context = vm.createContext({ console });
for (const file of ['strings', 'core', 'dock-rules']) vm.runInContext(readFileSync(new URL(`../build/js/${file}.js`, import.meta.url), 'utf8'), context, { filename: file });
const D = vm.runInContext('RR.dock', context), plain = v => JSON.parse(JSON.stringify(v)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const legs = (text, lang) => plain(D.legs(text, lang)), numbers = text => plain(D.numbers(text));

/* ---------- the owner's pictures ---------- */
const whole = (n, what) => { if (Math.abs(n - Math.round(n)) > 1e-6) throw new Error(`${what} is not on the grid`); return Math.round(n); };
const steady = (list, what) => { const step = list[1] - list[0]; if (!(step > 0) || list.some((v, i) => i && Math.abs(v - list[i - 1] - step) > 1e-6)) throw new Error(`${what}: uneven grid`); return step; };
// the first grid after a place in the drawing: where it begins, how big a space is, how many spaces across and down
function gridOf(d) {
  const lines = [...d.matchAll(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g)].map(m => m.slice(1).map(Number));
  const xs = lines.filter(l => l[0] === l[2]).map(l => l[0]).sort((a, b) => a - b), ys = lines.filter(l => l[1] === l[3]).map(l => l[1]).sort((a, b) => a - b), step = steady(xs, 'across');
  if (Math.abs(steady(ys, 'down') - step) > 1e-6 || xs.length + ys.length !== lines.length) throw new Error('the spaces of the grid are not square');
  return { x: xs[0], y: ys[0], step, size: [xs.length - 1, ys.length - 1] };
}
const GRIDS = /<path d="((?:M[\d.]+ [\d.]+L[\d.]+ [\d.]+)+)" stroke="#b8bcc8" stroke-width="1"/g;
const FIGURE = /<path d="((?:M[\d.]+ [\d.]+h[\d.]+v[\d.]+h-[\d.]+z)+)" fill="#(8fb2ff|ffd27a)"/g;
// Points on one grid: { ㉠: [across, down], ... }
export function readPoints(svg) {
  const grids = [...svg.matchAll(GRIDS)];
  if (grids.length !== 1) throw new Error('one grid expected');
  const g = gridOf(grids[0][1]), out = {};
  if (!same(g.size, plain(D.GRID))) throw new Error(`the grid is ${g.size.join(' by ')}`);
  for (const [, x, y, name] of svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"[^>]*\/><text[^>]*>([^<]*)<\/text>/g)) out[name] = [whole((x - g.x) / g.step, name), whole((y - g.y) / g.step, name)];
  if (Object.keys(out).length !== (svg.match(/<circle/g) || []).length) throw new Error('a point without a name');
  return out;
}
const cellsOf = (d, g) => [...d.matchAll(/M([\d.]+) ([\d.]+)h([\d.]+)v([\d.]+)/g)].map(([, x, y, w, ht]) => {
  if (Number(w) !== g.step || Number(ht) !== g.step) throw new Error('a block is not one space big');
  const cell = [whole((x - g.x) / g.step, 'a block'), whole((y - g.y) / g.step, 'a block')];
  if (cell.some((v, i) => v < 0 || v >= g.size[i])) throw new Error('a block lies outside its grid');
  return cell;
}).sort((p, q) => p[1] - q[1] || p[0] - q[0]);
// Figures: one grid with several, or a grid for each. { size, list: [cells, ...] } in the order they are drawn. The first is the blue one
export function readFigures(svg) {
  const grids = [...svg.matchAll(GRIDS)].map(m => gridOf(m[1])), found = [...svg.matchAll(FIGURE)];
  if (!found.length || (grids.length !== 1 && grids.length !== found.length)) throw new Error('grids and figures do not go together');
  if (found[0][2] !== '8fb2ff' || found.slice(1).some(f => f[2] !== 'ffd27a')) throw new Error('the first figure is not the blue one');
  if ((svg.match(/v-?[\d.]+h-/g) || []).length !== found.reduce((n, f) => n + f[1].split('z').length - 1, 0)) throw new Error('a figure could not be read');
  return { size: grids[0].size, same: grids.every(g => same(g.size, grids[0].size)), list: found.map((f, i) => cellsOf(f[1], grids[grids.length === 1 ? 0 : i])) };
}

/* Patterns: a row of grids numbered from 1, each with a figure or a question mark, and below it perhaps four pads whose name stands before their grid.
   { row: [cells or null, ...], pads: null or [cells of ①, ②, ③, ④] } */
export function readRow(svg) {
  const row = [], pads = {}, parts = [...svg.matchAll(/<path d="([^"]*)"[^>]*>|<text[^>]*>([^<]*)<\/text>/g)];
  let at = null, name = null, now = null, numbered = 0;
  const done = () => { if (at && now === null) throw new Error('an empty grid'); };
  for (const [whole0, d, words] of parts) {
    if (d !== undefined && /stroke="#b8bcc8" stroke-width="1"/.test(whole0)) {
      done();
      at = gridOf(d); now = null;
      if (!same(at.size, [D.FIELD, D.FIELD])) throw new Error('a grid is not 4 by 4');
    } else if (d !== undefined) {
      if (!at || now !== null || !/fill="#(8fb2ff|ffd27a)"/.test(whole0) || d.replace(/M[\d.]+ [\d.]+h[\d.]+v[\d.]+h-[\d.]+z/g, '')) throw new Error('a figure could not be read');
      now = cellsOf(d, at);
      if (name) { pads[name] = now; name = null; } else row.push(now);
    } else if (/^[①-④]$/.test(words)) { if (name) throw new Error('a pad without a figure'); name = words; }
    else if (words === '?') { if (!at || now !== null || name) throw new Error('a question mark in the wrong place'); now = false; row.push(null); }
    else if (Number(words) === ++numbered && row.length === numbered) continue;
    else throw new Error(`unknown words in the picture: ${words}`);
  }
  done();
  const four = ['①', '②', '③', '④'].map(r => pads[r]).filter(Boolean);
  if (numbered !== row.length || ![0, 4].includes(four.length) || name) throw new Error('the row could not be read');
  return { row, pads: four.length ? four : null };
}

// Digits: the numbers of a card or a row of digits, read stroke by stroke. A digit stands 46 to the right of the one before
export function readDigits(svg) {
  const paths = [...svg.matchAll(/<path d="([^"]*)" stroke="#1b1b22" stroke-width="6(?:\.0)?"/g)];
  if (paths.length !== 1 || (svg.match(/<path/g) || []).length !== 1) throw new Error('one row of digits expected');
  const PLACE = { '30 20 52 20': 'A', '26 24 26 46': 'B', '56 24 56 46': 'C', '30 50 52 50': 'D', '26 54 26 76': 'E', '56 54 56 76': 'F', '30 80 52 80': 'G' }, digits = [];
  const lines = [...paths[0][1].matchAll(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g)].map(m => m.slice(1).map(Number));
  if (lines.length !== (paths[0][1].match(/M/g) || []).length) throw new Error('a stroke could not be read');
  for (const [x, y, u, v] of lines) {
    const at = Math.floor((x - 24) / 46), name = PLACE[[x - 46 * at, y, u - 46 * at, v].join(' ')];
    if (!name) throw new Error('an unknown stroke');
    (digits[at] ||= new Set()).add(name);
  }
  return Array.from(digits, strokes => {
    const found = Object.entries(plain(D.DIGITS)).find(([, v]) => strokes && v === [...strokes].sort().join(''));
    if (!found) throw new Error('strokes that make no digit');
    return Number(found[0]);
  });
}

/* ---------- the words ----------
   Each rule: [the English question, the Korean question, how to read it]. # is a number, @ a direction */
const pattern = text => new RegExp('^' + text.replace(/[.?()]/g, '\\$&').replace(/#/g, '\\d+').replace(/%/g, '(?:(?:up|down)(?: and (?:left|right))?|left|right|(?:왼쪽|오른쪽) (?:위|아래)|왼쪽|오른쪽|위쪽|아래쪽)').replace(/~/g, '(?:clockwise|counterclockwise|시계 방향|시계 반대 방향)').replace(/을\/를/g, '[을를]').replace(/@/g, '(?:left|right|up|down|왼쪽|오른쪽|위쪽|아래쪽)') + '$');
const points = x => { const p = x.points(), pts = ['①', '②', '③', '④'].map(r => p[r]); return x.legs.length === 2 && Object.keys(p).length === 5 && pts.every(Boolean) ? { a: p['㉠'], pts, by: plain(D.add(...x.legs)) } : null; };
const two = x => { const p = x.points(); return Object.keys(p).length === 2 && p['㉠'] && p['㉡'] ? { a: p['㉠'], b: p['㉡'] } : null; };
const pair = x => { const f = x.figures(); return f.list.length === 2 ? { a: f.list[0], b: f.list[1], size: f.size } : null; };
// the sentences about slides: is it true, and what is it about (for the tips)
const SENTENCES = {
  'The farther it slides, the smaller it gets': [false, 'size'], 'Sliding makes the figure bigger': [false, 'size'], 'Sliding does not change the size': [true, 'size'], 'Sliding changes the number of sides': [false, 'sides'],
  'Sliding left swaps its left and right sides': [false, 'facing'], 'Sliding up swaps its top and bottom': [false, 'facing'], 'Sliding does not change the position': [false, 'place'], 'Sliding changes the position': [true, 'place'],
  'Sliding does not change the shape': [true, 'shape'], 'The shape is the same whichever way it slides': [true, 'shape'], 'Sliding back the same distance returns it to the start': [true, 'back'], 'To describe a slide you need a direction and a distance': [true, 'tell']
};
const KOREAN = {
  '멀리 밀수록 도형이 작아져요': 'The farther it slides, the smaller it gets', '밀면 도형이 커져요': 'Sliding makes the figure bigger', '밀어도 크기는 변하지 않아요': 'Sliding does not change the size',
  '왼쪽으로 밀면 왼쪽과 오른쪽이 서로 바뀌어요': 'Sliding left swaps its left and right sides', '위쪽으로 밀면 위와 아래가 서로 바뀌어요': 'Sliding up swaps its top and bottom', '밀어도 위치는 바뀌지 않아요': 'Sliding does not change the position',
  '밀면 위치가 바뀌어요': 'Sliding changes the position', '밀어도 모양은 변하지 않아요': 'Sliding does not change the shape', '밀기를 설명할 때는 방향과 거리가 필요해요': 'To describe a slide you need a direction and a distance',
  '어느 방향으로 밀어도 모양은 같아요': 'The shape is the same whichever way it slides', '반대 방향으로 같은 거리를 밀면 처음 자리로 와요': 'Sliding back the same distance returns it to the start', '밀면 변의 수가 달라져요': 'Sliding changes the number of sides'
};
const sentences = want => ({ choices }) => (choices.en.every((s, i) => SENTENCES[s] && KOREAN[choices.ko[i]] === s) ? { want, list: choices.en.map(s => SENTENCES[s]) } : null);
// Flips and turns. x.act: the move of the question, the same in both languages; x.acts: the moves of the choices
const pads = x => { const f = x.figures(); return x.act && f.list.length === 5 && f.same && same(f.size, [D.FIELD, D.FIELD]) ? { a: f.list[0], pads: f.list.slice(1), by: x.act } : null; };
const which = x => { const f = x.figures(); return x.acts && f.list.length === 2 && f.same && same(f.size, [D.FIELD, D.FIELD]) ? { a: f.list[0], b: f.list[1], list: x.acts } : null; };
// four digits, in the order of the choices; the picture shows the same four in another order
const digitRow = x => { const shown = x.digits(), list = x.choices.en.map(Number); return x.act && shown.length === 4 && same([...shown].sort(), [...list].sort()) && same(x.choices.ko, x.choices.en) ? { list, by: x.act } : null; };
const card = ask => x => { const list = x.digits(); return x.act && list.length === 3 ? { n: Number(list.join('')), by: x.act, ask } : null; };
const TOWARD = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] }, KO_TOWARD = { 오른쪽: [1, 0], 왼쪽: [-1, 0], 위쪽: [0, -1], 위: [0, -1], 아래쪽: [0, 1], 아래: [0, 1] };
const toward = (text, lang) => { const list = (lang === 'ko' ? text.trim().split(' ').map(w => KO_TOWARD[w]) : text.trim().split(' and ').map(w => TOWARD[w])); return list.length < 3 && list.every(Boolean) ? plain(D.add(...list)) : null; };
const arrow = x => {
  const at = toward(x.text.match(/points (.*?)\./)[1], 'en'), ko = toward(x.ko.match(/^(.*?)[을를] 가리키는/)[1], 'ko'), list = x.choices.en.map((s, i) => { const v = toward(s, 'en'); return v && same(v, toward(x.choices.ko[i], 'ko')) ? v : null; });
  return x.act && at && same(at, ko) && list.every(Boolean) ? { at, by: x.act, list } : null;
};
// what the choices of "What a flip does" stand for: [English, Korean, mark]
const FACTS = [
  ['left and right', '왼쪽과 오른쪽', 'h'], ['top and bottom', '위쪽과 아래쪽', 'v'], ['its size', '크기', 'size'], ['the number of sides', '변의 수', 'sides'],
  ['flipping to the left', '왼쪽으로 뒤집기', 'left'], ['flipping to the right', '오른쪽으로 뒤집기', 'right'], ['flipping up', '위쪽으로 뒤집기', 'up'], ['flipping down', '아래쪽으로 뒤집기', 'down'], ['sliding right', '오른쪽으로 밀기', 'slide'], ['sliding up', '위쪽으로 밀기', 'slide'],
  ['it looks like the start', '처음 도형과 같아요', 'same'], ['top and bottom are swapped', '위와 아래가 바뀌어요', 'v'], ['left and right are swapped', '왼쪽과 오른쪽이 바뀌어요', 'h'], ['it is twice as big', '크기가 2배가 돼요', 'big'],
  ['the way it faces', '놓인 모습', 'facing'], ['which side is top and bottom', '위와 아래의 방향', 'v'], ['which side is left and right', '왼쪽과 오른쪽의 방향', 'h'], ['the size of the figure', '도형의 크기', 'size']
];
const fact = ask => x => { const list = x.choices.en.map((s, i) => FACTS.find(f => f[0] === s && f[1] === x.choices.ko[i])?.[2]); return list.every(Boolean) && (ask === 'never' || (x.act && x.act.k === (ask === 'twice' ? 2 : 1))) ? { ask, way: ask === 'never' ? 'right' : x.act.way, list } : null; };
// Patterns. The move of a gap is worked out from the figures that are there: exactly one of the owner's moves goes through the whole row
const LINKS = [{ way: 'slide', k: 1 }, { way: 'right', k: 1 }, { way: 'down', k: 1 }, { way: 'cw', deg: 90, k: 1 }, { way: 'ccw', deg: 90, k: 1 }, { way: 'cw', deg: 180, k: 1 }];
const made = x => { const f = x.row(); return x.acts && !f.pads && !f.row.includes(null) ? { row: f.row, list: x.acts } : null; };
const gap = x => {
  const f = x.row(), places = f.row.map((cells, i) => i).filter(i => f.row[i] === null);
  if (places.length !== 1 || !f.pads) return null;
  const key = cells => String(plain(D.shape(cells))), fits = LINKS.filter(m => f.row.every((cells, i) => !i || !cells || !f.row[i - 1] || key(D.inField(f.row[i - 1], D.net(m))) === key(cells)));
  return fits.length === 1 ? { row: f.row, pads: f.pads, by: fits[0] } : null;
};
const like = x => { const f = x.row(), list = x.choices.en.map(s => Number(s.match(/^the (\d)(?:st|nd|rd|th) shape$/)?.[1])); return x.act && !f.pads ? { row: f.row, by: x.act, n: x.n.at(-1), list } : null; };
const tally = x => { const f = x.row(); return x.act && !f.pads ? { row: f.row, by: x.act, n: x.n.at(-3) } : null; }; // after the number come "the 1st one, counting the 1st"
const SAYINGS = {
  'Flipping changes the number of sides': ['sides', '뒤집으면 변의 수가 달라져요'], 'The shape gets smaller with each flip to the right': ['smaller', '오른쪽으로 뒤집을 때마다 모양이 작아져요'], 'Flipping or turning keeps the size the same': ['size', '뒤집거나 돌려도 모양의 크기는 같아요'],
  'In a sliding pattern every shape faces the same way': ['slideface', '밀어서 만든 무늬는 모든 모양의 방향이 같아요'], 'In a sliding pattern the direction changes every 2 shapes': ['slidetwo', '밀어서 만든 무늬는 2개마다 방향이 바뀌어요'], 'In a turning pattern every shape always faces the same way': ['turnface', '돌려서 만든 무늬는 모든 모양의 방향이 언제나 같아요'],
  'In a pattern of 90° turns the same shape returns every 3 shapes': ['three', '90°씩 돌려 만든 무늬는 3개마다 같은 모양이 나와요'], 'In a pattern of 90° turns the same shape returns every 4 shapes': ['four', '90°씩 돌려 만든 무늬는 4개마다 같은 모양이 나와요'], 'In a pattern of 180° turns the same shape returns every 2 shapes': ['half', '180°씩 돌려 만든 무늬는 2개마다 같은 모양이 나와요'],
  'When flipping right repeats, the same shape returns every 2 shapes': ['flips', '오른쪽으로 뒤집기를 되풀이하면 2개마다 같은 모양이 나와요'], 'To describe a pattern, name the shape and the move': ['tell', '무늬를 설명할 때는 모양과 움직인 방법을 말해요'], 'Regular patterns have no rule': ['norule', '무늬에는 규칙이 없어요']
};
const says = want => ({ choices }) => (choices.en.every((s, i) => SAYINGS[s]?.[1] === choices.ko[i]) ? { want, list: choices.en.map(s => SAYINGS[s][0]) } : null);
const NOTE = [' (The shape looks different after a flip, a 90° turn or a 180° turn.)', ' (모양은 뒤집거나 90°, 180° 돌리면 달라 보이는 모양이에요.)'];
const AGAIN = [['turning 90° ~', '~으로 90°만큼 돌리는'], ['flipping to the @', '@으로 뒤집는'], ['flipping @', '@으로 뒤집는']]; // how the move is named in both languages
const likes = kind => AGAIN.map(([e, k]) => [`The shape is moved by ${e} again and again. Which shape is number # the same as?`, `모양을 ${k} 것을 되풀이하여 만든 무늬예요. #번째 모양은 어느 모양과 같나요?`, kind, like]);
const GAP = ['This pattern repeats one kind of move. Which shape belongs at the question mark?', '한 가지 방법을 되풀이하여 만든 무늬예요. ?에 알맞은 모양은 어느 것인가요?'];
const READ = {
  'How the pattern was made': [['This pattern repeats one kind of move. How is the shape moved each time?', '한 가지 방법을 되풀이하여 만든 무늬예요. 모양을 어떻게 움직였나요?', 'made', made]],
  'Finding the next shape': [[...GAP, 'next', gap]], 'Finding the missing shape': [[...GAP, 'gap', gap]],
  'Shapes that repeat': likes('near'), 'Predicting a shape far along': likes('far'),
  'Describing patterns': [[`Which statement about patterns is true?${NOTE[0]}`, `무늬에 대한 설명으로 맞는 것은 어느 것인가요?${NOTE[1]}`, 'says', says(true)], [`Which statement about patterns is false?${NOTE[0]}`, `무늬에 대한 설명으로 틀린 것은 어느 것인가요?${NOTE[1]}`, 'says', says(false)]],
  'Counting matching shapes': AGAIN.map(([e, k]) => [`The shape is moved by ${e} again and again to make a row of # shapes. How many look the same as the 1st one, counting the 1st?`, `모양을 ${k} 것을 되풀이하여 모양 #개로 된 무늬를 만들어요. 첫째 모양과 같은 모양은 첫째를 포함하여 모두 몇 개인가요?`, 'tally', tally]),
  'Finding the flipped figure': [['The figure is flipped to the @. Which one is it now?', '도형을 @으로 뒤집었을 때의 도형은 어느 것인가요?', 'flip', pads], ['The figure is flipped @. Which one is it now?', '도형을 @으로 뒤집었을 때의 도형은 어느 것인가요?', 'flip', pads]],
  'What a flip does': [['What swaps when a figure is flipped to the right?', '도형을 오른쪽으로 뒤집으면 서로 바뀌는 것은 무엇인가요?', 'facts', fact('swap')], ['What swaps when a figure is flipped down?', '도형을 아래쪽으로 뒤집으면 서로 바뀌는 것은 무엇인가요?', 'facts', fact('swap')],
    ['Which gives the same result as flipping a figure to the right?', '도형을 오른쪽으로 뒤집은 것과 결과가 같은 것은 어느 것인가요?', 'facts', fact('like')], ['Which gives the same result as flipping a figure up?', '도형을 위쪽으로 뒤집은 것과 결과가 같은 것은 어느 것인가요?', 'facts', fact('like')],
    ['What happens if a figure is flipped to the right twice?', '도형을 오른쪽으로 2번 뒤집으면 어떻게 되나요?', 'facts', fact('twice')], ['What does a flip never change?', '도형을 뒤집어도 변하지 않는 것은 무엇인가요?', 'facts', fact('never')]],
  'Flipping arrows': [['An arrow points %. It is flipped to the @. Which way does it point now?', '%을/를 가리키는 화살표를 @으로 뒤집으면 어느 쪽을 가리키나요?', 'arrowflip', arrow], ['An arrow points %. It is flipped @. Which way does it point now?', '%을/를 가리키는 화살표를 @으로 뒤집으면 어느 쪽을 가리키나요?', 'arrowflip', arrow]],
  'Flipping several times': [['The figure is flipped to the @ # times. Which one is it now?', '도형을 @으로 #번 뒤집었을 때의 도형은 어느 것인가요?', 'flips', pads], ['The figure is flipped @ # times. Which one is it now?', '도형을 @으로 #번 뒤집었을 때의 도형은 어느 것인가요?', 'flips', pads]],
  'Finding the figure before the flip': [['A figure was flipped to the @ and became the figure shown on the far left. What did it look like before?', '어떤 도형을 @으로 뒤집었더니 그림 맨 왼쪽의 도형이 되었어요. 처음 도형은 어느 것인가요?', 'unflip', pads], ['A figure was flipped @ and became the figure shown on the far left. What did it look like before?', '어떤 도형을 @으로 뒤집었더니 그림 맨 왼쪽의 도형이 되었어요. 처음 도형은 어느 것인가요?', 'unflip', pads]],
  'Flipping digits': [['Which digit looks the same after it is flipped to the @?', '숫자를 @으로 뒤집었을 때 처음과 같은 숫자는 어느 것인가요?', 'digits', digitRow], ['Which digit looks the same after it is flipped @?', '숫자를 @으로 뒤집었을 때 처음과 같은 숫자는 어느 것인가요?', 'digits', digitRow]],
  'Flipping a number card': [['This number card is flipped @. What is the difference between the new number and the first one?', '디지털 숫자로 쓴 세 자리 수를 @으로 뒤집었어요. 만들어진 수와 처음 수의 차는 얼마인가요?', 'cardflip', card('diff')], ['This number card is flipped @. What number does it show?', '디지털 숫자로 쓴 세 자리 수를 @으로 뒤집었어요. 어떤 수가 되나요?', 'cardflip', card('new')]],
  'Which flip was it?': [['Figure A was moved and became figure B. Which move was it?', '가 도형을 움직여 나 도형이 되었어요. 움직인 방법으로 알맞은 것은 어느 것인가요?', 'flipped', which]],
  'Finding the turned figure': [['The figure is turned #° ~. Which one is it now?', '도형을 ~으로 #° 돌렸을 때의 도형은 어느 것인가요?', 'turn', pads]],
  'Turning arrows': [['An arrow points %. It is turned #° ~. Which way does it point now?', '%을/를 가리키는 화살표를 ~으로 #° 돌리면 어느 쪽을 가리키나요?', 'arrowturn', arrow]],
  'Turns that match': [['Which gives the same result as turning a figure #° ~?', '도형을 ~으로 #° 돌린 것과 결과가 같은 것은 어느 것인가요?', 'match', x => (x.act && x.acts ? { by: x.act, list: x.acts } : null)]],
  'Turning several times': [['The figure is turned #° ~, # times. Which one is it now?', '도형을 ~으로 #°씩 #번 돌렸을 때의 도형은 어느 것인가요?', 'turns', pads]],
  'Which turn was it?': [['How is figure A turned to become figure B?', '가 도형을 어떻게 돌리면 나 도형이 되나요?', 'turned', which]],
  'Finding the figure before the turn': [['A figure was turned #° ~ and became the figure shown on the far left. What did it look like before?', '어떤 도형을 ~으로 #° 돌렸더니 그림 맨 왼쪽의 도형이 되었어요. 처음 도형은 어느 것인가요?', 'unturn', pads]],
  'Turning a number card': ['new', 'diff', 'sum'].map(ask => [`This number card is turned #° ~. ${{ new: 'What number does it show?', diff: 'What is the difference between the new number and the first one?', sum: 'What is the sum of the new number and the first one?' }[ask]}`, `디지털 숫자로 쓴 수를 ~으로 #° 돌렸어요. ${{ new: '어떤 수가 되나요?', diff: '만들어진 수와 처음 수의 차는 얼마인가요?', sum: '만들어진 수와 처음 수의 합은 얼마인가요?' }[ask]}`, 'cardturn', card(ask)]),
  'Turns on a clock': [['A clock hand points at #. It turns #° ~. Which number does it point at?', '시계에서 숫자 #을/를 가리키는 바늘을 ~으로 #° 돌리면 어떤 숫자를 가리키나요?', 'clock', x => (x.act ? { from: x.n[0], by: x.act } : null)]],
  'Finding where the point lands': [['Point ㉠ moves # @, # @. Where does it land?', '점 ㉠을 @으로 #칸, @으로 #칸 이동한 점은 어느 것인가요?', 'land', points]],
  'Describing a move': [['How does point ㉠ move to reach point ㉡?', '점 ㉠은 어떻게 움직이면 점 ㉡의 자리로 가나요?', 'tell', two]],
  'Moving in one direction': [
    ['A point moved # cm @. How does it get back to where it started?', '점이 @으로 # cm 이동했어요. 처음 자리로 돌아가려면 어떻게 이동해야 하나요?', 'back', x => ({ by: x.legs[0], unit: 'cm' })],
    ['A point moves # spaces @, then # more the same way. How far has it moved in all?', '점이 @으로 #칸 이동한 뒤 같은 방향으로 #칸 더 이동했어요. 모두 어느 쪽으로 몇 칸 이동했나요?', 'more', x => ({ by: [x.legs[0], plain(D.times(x.legs[0].map(Math.sign), x.n[1]))] })]],
  'Finding the starting point': [['A point moved # @, # @ and landed on ㉠. Where did it start?', '어떤 점을 @으로 #칸, @으로 #칸 이동했더니 점 ㉠의 자리에 왔어요. 처음 점은 어느 것인가요?', 'start', points]],
  'Several moves': [['A point moves # @, # @ and # @. Which single description gives the same result?', '점이 @으로 #칸, @으로 #칸, @으로 #칸 이동했어요. 처음 자리에서 보면 어떻게 이동한 것과 같나요?', 'many', x => ({ by: x.legs })]],
  'How far along the lines': [['Each space is 1 cm. What is the shortest way from ㉠ to ㉡ along the grid lines, in cm?', '모눈 한 칸은 1 cm예요. 점 ㉠에서 점 ㉡까지 모눈의 선을 따라 가장 짧게 가면 몇 cm인가요?', 'lines', x => { const p = two(x); return p && { ...p, unit: 'cm' }; }]],
  'Finding the missing move': [['Point ㉠ has moved # @, # @. What move will take it to ㉡?', '점 ㉠을 @으로 #칸, @으로 #칸 이동했어요. 점 ㉡의 자리에 가려면 어떻게 더 이동해야 하나요?', 'rest', x => { const p = two(x); return p && { ...p, by: plain(D.add(...x.legs)) }; }]],
  'Repeating a move': [['The move “# @, # @” is repeated # times. How far is the point from where it started?', '점을 “@으로 #칸, @으로 #칸” 옮기는 것을 #번 되풀이했어요. 처음 자리에서 모두 어떻게 이동했나요?', 'times', x => ({ by: plain(D.add(...x.legs)), k: x.n[2] })]],
  'Finding the figure after a slide': [['The figure slides # cm @. Which one shows it after the slide?', '도형을 @으로 # cm 밀었을 때의 도형은 어느 것인가요?', 'pads', x => {
    const f = x.figures();
    return f.list.length === 5 && f.same && same(f.size, [D.FIELD, D.FIELD]) ? { a: f.list[0], pads: f.list.slice(1), by: x.legs[0], unit: 'cm' } : null;
  }]],
  'How far did it slide?': [['How does figure A slide to become figure B?', '가 도형을 어떻게 밀면 나 도형이 되나요?', 'slid', pair]],
  'What a slide does': [['Which statement about slides is true?', '밀기에 대해 바르게 말한 것은 어느 것인가요?', 'words', sentences(true)], ['Which statement about slides is false?', '밀기에 대해 잘못 말한 것은 어느 것인가요?', 'words', sentences(false)]],
  'Sliding twice': [['A figure slides # cm @ and then # cm @. Which single slide does the same?', '도형을 @으로 # cm 밀고 @으로 # cm 밀었어요. 한 번에 민다면 어떻게 밀어야 하나요?', 'twice', x => ({ by: x.legs, unit: 'cm' })]],
  'Sliding back': [['A figure slid # cm @ to where it is now. How do you put it back?', '어떤 도형을 @으로 # cm 밀었더니 지금 자리에 왔어요. 처음 자리로 되돌리는 방법은 어느 것인가요?', 'back', x => ({ by: x.legs[0], unit: 'cm', figure: true })]],
  'How far a corner moves': [['A rectangle # cm wide slides @. Now there is an? # cm gap between the old and new places. How far did it slide?', '가로가 # cm인 직사각형을 @으로 밀었더니 처음 직사각형과 민 직사각형 사이가 # cm 떨어졌어요. 직사각형을 몇 cm 밀었나요?', 'corner', x => ({ w: x.n[0], gap: x.n[1], by: plain(D.toward(x.text.match(/slides (\w+)/)[1])), unit: 'cm' })]],
  'Repeating slides': [['Slide a figure # cm @, then # cm @. Do this # times. Where is the figure compared with the start?', '도형을 @으로 # cm, @으로 # cm 미는 것을 #번 되풀이했어요. 도형은 처음 자리에서 어떻게 움직였나요?', 'round', x => ({ by: x.legs, k: x.n[2], unit: 'cm' })]],
  'Sliding across and then up or down': [['Figure A is slid twice to reach the place of figure B. Which description is correct?', '가 도형을 두 번 밀어 나 도형의 자리로 옮겼어요. 바르게 설명한 것은 어느 것인가요?', 'both', pair]]
};
for (const list of Object.values(READ)) for (const rule of list) { rule[0] = new RegExp(pattern(rule[0]).source.replace('an\\? ', 'an? ')); rule[1] = pattern(rule[1]); }

export const isDock = q => /-U4-L\d+$/.test(q.lesson);
export function dockFor(q, images) {
  const stop = why => { throw new Error(`${q.id}: ${why}. ${q.question.en}`); };
  const { en, ko } = q.question, list = READ[q.skill.en];
  if (!list) return stop(`no rule for the skill "${q.skill.en}"`);
  const rule = list.find(r => r[0].test(en) && r[1].test(ko));
  if (!rule) return stop('the words are not the expected ones');
  const ORDER = { 첫째: 1, 둘째: 2, 셋째: 3, 넷째: 4 };
  const told = text => numbers(text.replace(/첫째|둘째|셋째|넷째/g, w => ORDER[w]).replace(/(flipped .*|it is )\btwice\b/, (m, a) => a + '2'));
  if (!same(told(en), told(ko))) stop('the numbers differ between Korean and English');
  if (!same(legs(en, 'en'), legs(ko, 'ko'))) stop('the moves differ between Korean and English');
  if (/slides (left|right|up|down)/.test(en) && ko.match(/직사각형을 (\S+)쪽으로/)?.[1] !== { left: '왼', right: '오른', up: '위', down: '아래' }[en.match(/slides (\w+)/)[1]]) stop('the direction differs between Korean and English');
  if (q.choices.ko.some((c, i) => !same(legs(c, 'ko'), legs(q.choices.en[i], 'en')) || !same(told(c), told(q.choices.en[i])))) stop('the choices differ between Korean and English');
  // a flip or a turn, the same in both languages
  const move = (e, k) => { const [a, b] = [plain(D.act(e, 'en')), plain(D.act(k, 'ko'))]; if (!same(a, b)) stop('the flips and turns differ between Korean and English'); return a; };
  const act = move(en, ko), acts = q.choices.en.map((c, i) => move(c, q.choices.ko[i]));
  const read = name => { // both pictures must show the same
    if (!q.image) return stop('a picture is missing');
    let two;
    try { two = [q.image.en, q.image.ko].map(n => name(images[n])); } catch (e) { return stop(`the picture: ${e.message}`); }
    return same(two[0], two[1]) ? two[0] : stop('the two pictures differ');
  };
  let looked = false;
  const found = rule[3]({ text: en, ko, act, acts: acts.every(Boolean) ? acts : null, digits: () => { looked = true; return read(readDigits); }, n: numbers(en), legs: legs(en, 'en'), choices: q.choices, row: () => { looked = true; return read(readRow); }, points: () => { looked = true; return read(readPoints); }, figures: () => { looked = true; return read(readFigures); } });
  if (!found) return stop('the question could not be read');
  if (q.image && !looked) stop('a picture is not expected here');
  const dock = { kind: rule[2], ...found, unit: found.unit || (D.moves({ kind: rule[2] }) ? 'none' : 'step') }, wrong = D.problem({ ...q, dock });
  if (wrong) stop(wrong === 'answer' ? `the answer worked out again is ${JSON.stringify(D.answer(dock))}, the marked one is ${q.choices.ko[q.answer]}` : `the numbers do not fit (${wrong})`);
  // the owner's file names a number to write only for the ways that write one
  if (D.typed(dock) ? q.typed_answer !== D.answer(dock) : q.typed_answer !== null) stop(`typed_answer is ${q.typed_answer}`);
  return { dock, nudge: D.tip({ ...q, dock }) };
}
