// Unit 4 (moving figures): reads each question out of its words, in both languages, and out of its picture, and works the answer out again.
// Throws when a question cannot be read, when the two languages or their two pictures differ, or when the marked answer is another one: then nothing is written.
// Lessons 1 and 2. New kinds of questions go into READ here and into build/js/dock-rules.js.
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

/* ---------- the words ----------
   Each rule: [the English question, the Korean question, how to read it]. # is a number, @ a direction */
const pattern = text => new RegExp('^' + text.replace(/[.?()]/g, '\\$&').replace(/#/g, '\\d+').replace(/@/g, '(?:left|right|up|down|왼쪽|오른쪽|위쪽|아래쪽)') + '$');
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
const READ = {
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
  if (!same(numbers(en), numbers(ko))) stop('the numbers differ between Korean and English');
  if (!same(legs(en, 'en'), legs(ko, 'ko'))) stop('the moves differ between Korean and English');
  if (/slides (left|right|up|down)/.test(en) && ko.match(/직사각형을 (\S+)쪽으로/)?.[1] !== { left: '왼', right: '오른', up: '위', down: '아래' }[en.match(/slides (\w+)/)[1]]) stop('the direction differs between Korean and English');
  if (q.choices.ko.some((c, i) => !same(legs(c, 'ko'), legs(q.choices.en[i], 'en')) || !same(numbers(c), numbers(q.choices.en[i])))) stop('the choices differ between Korean and English');
  const read = name => { // both pictures must show the same
    if (!q.image) return stop('a picture is missing');
    let two;
    try { two = [q.image.en, q.image.ko].map(n => name(images[n])); } catch (e) { return stop(`the picture: ${e.message}`); }
    return same(two[0], two[1]) ? two[0] : stop('the two pictures differ');
  };
  let looked = false;
  const found = rule[3]({ text: en, n: numbers(en), legs: legs(en, 'en'), choices: q.choices, points: () => { looked = true; return read(readPoints); }, figures: () => { looked = true; return read(readFigures); } });
  if (!found) return stop('the question could not be read');
  if (q.image && !looked) stop('a picture is not expected here');
  const dock = { kind: rule[2], ...found, unit: found.unit || 'step' }, wrong = D.problem({ ...q, dock });
  if (wrong) stop(wrong === 'answer' ? `the answer worked out again is ${JSON.stringify(D.answer(dock))}, the marked one is ${q.choices.ko[q.answer]}` : `the numbers do not fit (${wrong})`);
  // the owner's file names a number to write only for the ways that write one
  if (D.typed(dock) ? q.typed_answer !== D.answer(dock) : q.typed_answer !== null) stop(`typed_answer is ${q.typed_answer}`);
  return { dock, nudge: D.tip({ ...q, dock }) };
}
