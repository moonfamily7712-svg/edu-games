// Makes lessons/<unit>.json from a lesson file.
// Usage: node tools/import-lessons.mjs <lesson file> --unit 4-1-U1 [--lessons 2,3]
// Without --lessons it takes the lessons that are ready (READY below), or the whole unit. The others are only listed, as coming soon.
// Question text, choices, answers and ids are copied unchanged. Only a nudge, a reveal and a picture description are added.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { revealFor } from './lesson-reveals.mjs';
import { sceneFor } from './sling-scenes.mjs';
import { crystalFor } from './crystal-scenes.mjs';
import { castleFor, isCastle } from './castle-scenes.mjs';
import { dockFor, isDock } from './dock-scenes.mjs';
import { anglesFor, doorFor, drawingFor, describeAngles, describeClock, strongerFans } from './angle-scenes.mjs';

// Units that are being built lesson by lesson: the lesson numbers whose questions are in the game
const READY = { '4-1-U2': [1, 2, 3, 4, 5, 6, 7, 8], '4-1-U3': [1, 2, 3, 4, 5, 6], '4-1-U4': [1, 2, 3, 4, 5] };

// Written for the adult panel, not taken from the lesson plan. ask: the question to ask after playing, where the words in the plan
// only make sense in front of a picture. paper: something to do away from the screen. opening: the skill of the very first question.
// gate: the skill of the first of the last three questions, taken when it has come up as rarely in the flight as the other skills of its level.
// after: { skill: another } the skill never opens a flight, and waits until she has met the other one.
// boss: who waits for the last three questions, when it is not the boss of the planet: hungry (Hugsby wants star fruit) or hugsby.
const EXTRAS = {
  '4-1-U2-L1': { ask: { ko: '변을 더 길게 그리면 각이 커질까? 왜?', en: 'If you draw the sides longer, does the angle get bigger? Why?' }, boss: 'hungry' },
  '4-1-U2-L2': {
    ask: { ko: '재기 전에 직각보다 클지 작을지 먼저 말하면 무엇이 좋을까?', en: 'Why does it help to say “bigger or smaller than a right angle” before you measure?' },
    paper: {
      ko: '게임에서는 각도기가 이미 맞추어져 있어서 눈금 읽기만 연습해요. 종이에 각을 두 개 그려 주고, 진짜 각도기를 직접 맞추어 재어 보게 해 주세요.',
      en: 'In the game the protractor is already in place, so this practises reading it. Draw two angles on paper and let your child line up a real protractor and measure them.'
    },
    opening: 'Reading from 0 on the right'
  },
  '4-1-U2-L3': { ask: { ko: '그린 각이 맞는지 확인하는 방법을 두 가지 말해 볼까?', en: 'Can you name two ways to check the angle you drew?' } },
  '4-1-U2-L4': { ask: { ko: '예각 두 개를 이어 붙이면 언제나 둔각이 될까? 왜?', en: 'If you join two acute angles, is the new angle always obtuse? Why?' }, boss: 'hugsby' },
  '4-1-U2-L5': {
    ask: { ko: '재기 전에 어림할 때 무엇과 비교하면 도움이 될까?', en: 'When you estimate an angle, what helps to compare it with?' },
    paper: {
      ko: '집에서 각을 세 개 찾아 먼저 몇 도쯤인지 어림하고, 진짜 각도기로 재어 얼마나 가까운지 함께 봐 주세요.',
      en: 'Find three angles at home. Let your child estimate each one first, then measure it with a real protractor and see how close it was.'
    }
  },
  '4-1-U2-L6': {
    paper: {
      ko: '색종이에 각을 두 개 그려 오려 주세요. 이어 붙여 보고 겹쳐도 보면서, 더하는 식과 빼는 식을 함께 써 봐 주세요.',
      en: 'Cut two angles out of paper. Put them side by side, then lay one on the other, and write the sum and the difference together.'
    }
  },
  '4-1-U2-L7': {
    paper: {
      ko: '종이에 모양과 크기가 다른 삼각형을 세 개 그려 오려 주세요. 세 꼭짓점을 잘라 한 점에 모아 보고, 늘 곧은 선이 되는지 함께 확인해 봐 주세요.',
      en: 'Cut out three paper triangles of different shapes and sizes. Tear off the corners, bring them together at one point and see whether they always make a straight line.'
    }
  },
  '4-1-U2-L8': {
    ask: { ko: '사각형의 네 각의 합이 왜 360°일까? 삼각형으로 설명해 볼까?', en: 'Why do the four angles of a quadrilateral add up to 360°? Can you explain it with triangles?' },
    paper: {
      ko: '종이로 사각형을 두 개 오려 주세요. 하나는 네 꼭짓점을 잘라 한 점에 모으고, 다른 하나는 마주 보는 꼭짓점을 이어 삼각형 두 개로 잘라 봐 주세요.',
      en: 'Cut out two paper quadrilaterals. Tear the corners off one and join them around a point. Cut the other from corner to corner into two triangles.'
    }
  },
  '4-1-U3-L1': {
    paper: {
      ko: '종이에 324 × 30을 써 주세요. 먼저 324 × 3을 구하고, 왜 0을 하나 붙이면 되는지 말해 보게 해 주세요.',
      en: 'Write 324 × 30 on paper. Let your child work out 324 × 3 first, then say why one 0 goes on the end.'
    },
    boss: 'hugsby'
  },
  '4-1-U3-L2': {
    ask: { ko: '계산하기 전에 어림해 보면 무엇이 좋을까?', en: 'Why does it help to estimate before you multiply?' },
    paper: {
      ko: '종이에 214 × 32를 세로로 쓰게 해 주세요. 게임은 답만 받으니, 몇을 곱한 줄과 몇십을 곱한 줄을 함께 살펴봐 주세요.',
      en: 'Let your child write 214 × 32 in columns on paper. The game only takes the answer, so look at the two rows together: the ones, then the tens.'
    }
  },
  '4-1-U3-L3': {
    paper: {
      ko: '종이에 265 ÷ 40을 세로로 쓰게 해 주세요. 게임은 몫과 나머지만 받으니, 곱한 수를 어디에 쓰고 어떻게 빼는지 함께 살펴봐 주세요.',
      en: 'Let your child write 265 ÷ 40 as a long division on paper. The game only takes the quotient and the remainder, so look together at where the product goes and how it is taken away.'
    },
    boss: 'hugsby'
  },
  '4-1-U3-L4': {
    paper: {
      ko: '종이에 258 ÷ 43을 세로로 쓰게 해 주세요. 처음 어림한 몫을 연필로 쓰고, 맞지 않으면 지우고 고치는 과정을 함께 봐 주세요.',
      en: 'Let your child write 258 ÷ 43 as a long division on paper. Look at how the first guess for the quotient is written in pencil, tested, and changed if it does not fit.'
    }
  },
  '4-1-U3-L5': {
    paper: {
      ko: '종이에 432 ÷ 18을 세로로 쓰게 해 주세요. 게임은 몫만 받으니, 십의 자리 몫 2가 왜 20을 뜻하는지 말해 보게 하고, 남은 수를 어디에 쓰는지 함께 살펴봐 주세요.',
      en: 'Let your child write 432 ÷ 18 as a long division on paper. The game only takes the quotient, so ask why the 2 in the tens place means 20, and look together at where the number that is left goes.'
    },
    boss: 'hugsby'
  },
  '4-1-U3-L6': {
    paper: {
      ko: '종이에 500 ÷ 23을 세로로 쓰게 해 주세요. 다 풀면 23에 몫을 곱하고 나머지를 더해서 500이 되는지 스스로 확인하게 해 주세요.',
      en: 'Let your child write 500 ÷ 23 as a long division on paper. Then let your child check it: 23 times the quotient, plus the remainder, should be 500.'
    }
  },
  '4-1-U4-L1': {
    ask: { ko: '점을 옮기는 방법을 말로 알려 줄 때 꼭 말해야 하는 두 가지는 무엇일까? 왜 둘 다 필요할까?', en: 'Which two things must you say to tell someone how to move a point? Why do you need both?' },
    paper: {
      ko: '모눈종이의 점 위에 바둑돌을 놓고, 아이가 말하는 대로만 움직여 주세요. “세 칸 가”처럼 방향이 빠지면 일부러 다른 쪽으로 가 보세요. 처음 자리를 1로 세지 않는지도 봐 주세요.',
      en: 'Put a small counter on a point of grid paper and move it only the way your child tells you. If the direction is missing, move the wrong way on purpose. Also watch that your child does not count the starting point as 1.'
    },
    opening: 'Finding where the point lands',
    gate: 'Finding the starting point',
    boss: 'hugsby'
  },
  '4-1-U4-L2': {
    ask: { ko: '도형을 얼마나 밀었는지 알아볼 때, 왜 같은 꼭짓점끼리 비교해야 할까?', en: 'When you find out how far a figure slid, why must you compare the same corner?' },
    paper: {
      ko: '모눈종이에 맞는 조각을 오리고 한 꼭짓점에 스티커를 붙여 주세요. 조각을 밀고, 스티커가 몇 칸 갔는지와 두 자리 사이의 빈칸이 몇 칸인지 따로 세어 보게 해 주세요.',
      en: 'Cut out a piece that fits the grid paper and put a sticker on one corner. Slide the piece. Let your child count how far the sticker went, then count the empty spaces in between, and compare the two numbers.'
    },
    opening: 'Finding the figure after a slide',
    gate: 'How far a corner moves'
  },
  '4-1-U4-L3': {
    ask: { ko: '오른쪽으로 뒤집은 것과 왼쪽으로 뒤집은 것은 왜 모양이 같을까?', en: 'Why does a flip to the right look the same as a flip to the left?' },
    paper: {
      ko: '투명 종이에 모양을 따라 그리게 해 주세요. 뒤집기 전에 어떤 모양이 될지 먼저 말하게 하고, 책장을 넘기듯 오른쪽으로, 다시 처음부터 위쪽으로 넘겨 확인해 봐 주세요. 어느 쪽과 어느 쪽이 바뀌었는지도 말해 보게 해 주세요.',
      en: 'Let your child trace a figure on tracing paper. Before each flip, let your child say what it will look like. Then turn the paper over like a page: to the right, and from the start again, up. Ask which two sides swapped.'
    },
    opening: 'Finding the flipped figure',
    gate: 'Flipping several times',
    boss: 'hugsby'
  },
  '4-1-U4-L4': {
    ask: { ko: '시계 방향으로 90° 돌린 것과 시계 반대 방향으로 270° 돌린 것은 왜 모양이 같을까?', en: 'Why does a 90° turn clockwise look the same as a 270° turn counterclockwise?' },
    paper: {
      ko: '투명 종이에 모양을 따라 그리고 위쪽에 점을 하나 찍게 해 주세요. 연필 끝으로 가운데를 누르고 종이를 90°씩 돌리면서, 점이 어디로 가는지 멈출 때마다 말해 보게 해 주세요.',
      en: 'Let your child trace a figure on tracing paper and put a dot at the top. Hold the middle down with the tip of a pencil and turn the paper 90° at a time. At each stop, ask where the dot is now.'
    },
    opening: 'Finding the turned figure',
    gate: 'Finding the figure before the turn'
  },
  '4-1-U4-L5': {
    ask: { ko: '90°씩 돌려 만든 무늬에서 30번째 모양을 다 그리지 않고 어떻게 알 수 있을까?', en: 'In a pattern of 90° turns, how can you find the 30th shape without drawing them all?' },
    paper: {
      ko: '색종이로 튀어나온 데가 있는 모양을 하나 오려 주세요. 아이가 그 모양을 밀거나 뒤집거나 돌리면서 한 줄로 따라 그려 무늬를 만들게 해 주세요. 어떻게 움직였는지 말하게 하고, 첫째 모양이 몇째에 다시 나오는지 함께 찾아봐 주세요.',
      en: 'Cut a paper shape with a part that sticks out. Let your child make a pattern by tracing it in a row, with one kind of move each time: slide, flip or turn. Ask which move it was, and look together for the place where the first shape comes back.'
    },
    opening: 'How the pattern was made',
    gate: 'Finding the missing shape',
    after: { 'Finding the next shape': 'How the pattern was made', 'Predicting a shape far along': 'Shapes that repeat' },
    boss: 'hugsby'
  }
};

const at = path => new URL('../' + path, import.meta.url);

function loadChecker() {
  const context = vm.createContext({ console });
  for (const file of ['strings', 'core', 'validator', 'sling-rules', 'angle-rules', 'crystal-rules', 'castle-rules', 'dock-rules', 'lessons']) {
    vm.runInContext(readFileSync(at(`build/js/${file}.js`), 'utf8'), context, { filename: file });
  }
  return vm.runInContext('RR', context);
}

// The question that ends a lesson plan, for the adult: the words in quotation marks. Some plans have none.
export function closingQuestion(closing) {
  const quoted = text => text.match(/“([^”]+)”/)?.[1];
  const ko = quoted(closing.ko), en = quoted(closing.en);
  return ko && en ? { ko, en } : null;
}

// Describes a number line by its ticks and labels, so the picture is not needed. It never says the answer.
export function describePicture(svg, skill) {
  const line = svg.match(/<path d="([^"]*)" stroke="#1b1b22"/), mark = svg.match(/<path d="M([\d.]+) [\d.]+l/);
  const labels = [...svg.matchAll(/<text x="([\d.]+)"[^>]*>([^<]*)<\/text>/g)].map(m => ({ x: Number(m[1]), text: m[2] }));
  if (line && mark) {
    const ticks = [...line[1].matchAll(/M([\d.]+) [\d.]+L([\d.]+) /g)].filter(m => m[1] === m[2]).map(m => Number(m[1])).sort((a, b) => a - b);
    const index = ticks.indexOf(Number(mark[1])), name = labels.find(l => l.x === Number(mark[1]))?.text;
    const first = labels.find(l => l.x === ticks[0])?.text, last = labels.find(l => l.x === ticks.at(-1))?.text;
    if (index > 0 && first && last && name) {
      return {
        ko: `수직선 그림. 왼쪽 끝은 ${first}, 오른쪽 끝은 ${last}이고, 같은 간격이 ${ticks.length - 1}칸 있어요. ${name}은 왼쪽 끝에서 ${index}칸 간 곳에 있어요.`,
        en: `Number line. The left end is ${first}, the right end is ${last}, with ${ticks.length - 1} equal spaces. ${name} is ${index} spaces from the left end.`
      };
    }
  }
  return { ko: `문제에 나온 그림: ${skill.ko}`, en: `Picture for the question: ${skill.en}` };
}

// Number-line labels are 16 units in a 500 unit drawing: about 10 px on a phone. Draw them half as big again,
// and start long ones at the edge of the drawing so that they are not cut off.
const biggerLabels = svg => svg
  .replaceAll('font-size="16"', 'font-size="24"')
  .replaceAll('font-size="17"', 'font-size="26"')
  .replace(/<text x="50" y="92">(?=[^<]{8,}<)/g, '<text x="4" y="92" text-anchor="start">')
  .replace(/<text x="450" y="92">(?=[^<]{8,}<)/g, '<text x="496" y="92" text-anchor="end">');

// The clocks and the lines from one corner have labels of 13 units: about 8 to 11 px on a phone. The numbers of a clock are drawn larger;
// the sizes between the lines too, each as far from the corner as it needs to stand clear of both lines
const clearerSizes = svg => {
  if (!svg.includes('font-size="13"')) return svg;
  if (svg.includes('<circle')) return svg.replaceAll('font-size="13"', 'font-size="18"').replace(/(<text x="[\d.]+" y=")([\d.]+)(" font-size="18")/g, (_, a, y, b) => a + (Number(y) + 1.5).toFixed(1) + b);
  const spokes = [...svg.matchAll(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g)].map(m => m.slice(1).map(Number)), [cx, cy] = spokes[0], px = 20, rad = Math.PI / 180;
  const ways = spokes.map(([x, y, u, v]) => Math.atan2(y - v, u - x) / rad).sort((a, b) => a - b), box = [0, 0, 320, 180];
  let k = 0;
  const out = svg.replace(/<text x="[\d.]+" y="[\d.]+" font-size="13">([^<]*)</g, (_, text) => {
    const from = ways[k], to = ways[++k], mid = (from + to) / 2, w = text.length * px * .56, ht = px * .74;
    const half = Math.abs(Math.sin(mid * rad)) * w / 2 + Math.abs(Math.cos(mid * rad)) * ht / 2 + 3, room = half / Math.sin(Math.min(90, (to - from) / 2) * rad);
    const past = Math.hypot(spokes[0][2] - cx, spokes[0][3] - cy) + Math.abs(Math.cos(mid * rad)) * w / 2 + Math.abs(Math.sin(mid * rad)) * ht / 2 + 4, r = Math.max(82, Math.min(room, past)); // no room between them: just past their ends
    const x = cx + Math.cos(mid * rad) * r, y = cy - Math.sin(mid * rad) * r;
    box[0] = Math.min(box[0], x - w / 2 - 4); box[1] = Math.min(box[1], y - ht / 2 - 4); box[2] = Math.max(box[2], x + w / 2 + 4);
    return `<text x="${x.toFixed(1)}" y="${(y + px * .36).toFixed(1)}" font-size="${px}">${text}<`;
  });
  const [l, t, right, bottom] = box.map(Math.round);
  return out.replace('viewBox="0 0 320 180" width="320" height="180"', `viewBox="${l} ${t} ${right - l} ${bottom - t}" width="${right - l}" height="${bottom - t}"`).replace('<rect width="320" height="180"', `<rect x="${l}" y="${t}" width="${right - l}" height="${bottom - t}"`);
};

export function importUnit(data, unitId, numbers = READY[unitId]) {
  const unit = data.units.find(u => u.id === unitId);
  if (!unit) throw new Error(`Unit ${unitId} is not in the file. It has: ${data.units.map(u => u.id).join(', ')}`);
  const lessons = unit.lessons.map(id => {
    const { number, title, plan } = data.lessons.find(l => l.id === id);
    const shown = plan.worked_examples[0], ask = closingQuestion(plan.closing);
    return { id, number, title, goal: plan.goal, example: { problem: shown.problem, solution: shown.solution }, ...(ask ? { ask } : {}), ...EXTRAS[id], ...(numbers && !numbers.includes(number) ? { coming: true } : {}) };
  });
  const open = new Set(lessons.filter(l => !l.coming).map(l => l.id));
  const images = {}, unknown = new Set();
  const questions = data.questions.filter(q => open.has(q.lesson)).map(q => {
    if (isCastle(q)) { // Unit 3: the numbers of the question are all the game needs. A wrong marked answer stops the import
      const { castle, nudge } = castleFor(q);
      return { id: q.id, lesson: q.lesson, level: q.level, skill: q.skill, question: q.question, choices: q.choices, answer: q.answer, explanation: q.explanation, image: null, nudge, castle };
    }
    if (isDock(q)) { // Unit 4: read out of the words and the picture; the game draws it itself, exact to its points and blocks
      const { dock, nudge } = dockFor(q, data.images);
      return { id: q.id, lesson: q.lesson, level: q.level, skill: q.skill, question: q.question, choices: q.choices, answer: q.answer, explanation: q.explanation, image: null, nudge, dock };
    }
    const { nudge, reveal, known } = revealFor(q);
    if (!known) unknown.add(q.skill.en);
    const out = {
      id: q.id, lesson: q.lesson, level: q.level, skill: q.skill, question: q.question,
      choices: q.choices, answer: q.answer, explanation: q.explanation, image: q.image, nudge
    };
    const crystal = crystalFor(q, data.images), drawing = reveal || crystal?.reveal || drawingFor(q, data.images);
    if (drawing) out.reveal = drawing;
    // Played with the sling: the game draws the protractor itself from exact numbers, so the picture is not carried along
    // The same for four angles to compare
    const scene = crystal ? crystal.scene : sceneFor(q, data.images), angles = scene ? null : anglesFor(q, data.images), door = scene || angles ? null : doorFor(q, data.images);
    if (door) out.door = door;
    if (crystal?.crystal) out.crystal = crystal.crystal;
    if (scene || angles) {
      Object.assign(out, scene ? { scene } : { angles });
      out.image = null;
    } else if (crystal) {
      out.image = null; // the figure is drawn by the game too
    } else if (q.image) {
      const fans = drawing?.type === 'fans';
      for (const name of Object.values(q.image)) images[name] = fans ? strongerFans(data.images[name]) : clearerSizes(biggerLabels(data.images[name]));
      out.alt = (door && describeClock(door.clock)) || describeAngles(drawing) || { ko: describePicture(data.images[q.image.ko], q.skill).ko, en: describePicture(data.images[q.image.en], q.skill).en };
    }
    return out;
  });
  const file = {
    format: 'rocket-rescue-lessons', formatVersion: 1, sourceVersion: data.readme.version,
    unit: { id: unit.id, name: unit.name }, lessons, questions, images
  };
  return { file, unknown: [...unknown] };
}

// One question per line keeps the file easy to look through and compare.
export function toText(file) {
  const line = (key, value) => `"${key}": ${JSON.stringify(value)}`;
  const list = rows => '[\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n]';
  const images = '{\n' + Object.entries(file.images).map(([k, v]) => line(k, v)).join(',\n') + '\n}';
  return `{\n${line('format', file.format)},\n${line('formatVersion', file.formatVersion)},\n${line('sourceVersion', file.sourceVersion)},\n${line('unit', file.unit)},\n"lessons": ${list(file.lessons)},\n"questions": ${list(file.questions)},\n"images": ${images}\n}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [source, flag, unitId, more, list] = process.argv.slice(2);
  const numbers = more === '--lessons' && /^\d+(,\d+)*$/.test(list || '') ? list.split(',').map(Number) : undefined;
  if (!source || flag !== '--unit' || !unitId || (more && !numbers)) {
    console.error('Usage: node tools/import-lessons.mjs <lesson file> --unit 4-1-U1 [--lessons 2,3]');
    process.exit(2);
  }
  const { file, unknown } = importUnit(JSON.parse(readFileSync(source, 'utf8')), unitId, numbers);
  const problems = loadChecker().validateLessons(file);
  if (problems.length) {
    console.error(`Nothing was written. ${problems.length} problem(s):\n` + problems.slice(0, 20).join('\n'));
    process.exit(1);
  }
  mkdirSync(at('lessons/'), { recursive: true });
  const text = toText(file);
  writeFileSync(at(`lessons/${unitId}.json`), text);
  const count = type => file.questions.filter(q => (q.reveal?.type || 'none') === type).length;
  console.log(`lessons/${unitId}.json: ${file.lessons.length} lessons, ${file.questions.length} questions, ${Object.keys(file.images).length} pictures, ${Buffer.byteLength(text)} bytes`);
  console.log(`reveals: ${['altitude', 'chart', 'digits', 'jumps', 'fans', 'clocks', 'pair', 'count', 'steps', 'sort', 'proof', 'lines', 'sets', 'beside', 'closest', 'range', 'combine', 'cannot', 'shards', 'fits', 'none'].map(t => `${t} ${count(t)}`).join(', ')}`);
  const scenes = file.questions.filter(q => q.scene).length;
  if (scenes) console.log(`sling scenes: ${scenes}, every one checked against the marked answer`);
  const four = file.questions.filter(q => q.angles).length;
  if (four) console.log(`four angles to compare: ${four}, measured and checked against the marked answer`);
  const crystals = file.questions.filter(q => q.crystal).length;
  if (crystals) console.log(`triangles and quadrilaterals: ${crystals}, measured and checked against the marked answer`);
  const castles = file.questions.filter(q => q.castle);
  if (castles.length) console.log(`ice castles: ${castles.length}, every answer worked out again: ${castles.filter(q => q.castle.way === 'N').length} with a number, ${castles.filter(q => q.castle.way === 'A').length} with throws, ${castles.filter(q => q.castle.way === 'A4').length} with throws and what is left, ${castles.filter(q => q.castle.way === 'B').length} with four choices`);
  const docks = file.questions.filter(q => q.dock), ways = {};
  docks.forEach(q => { ways[q.dock.kind] = (ways[q.dock.kind] || 0) + 1; });
  if (docks.length) console.log(`star dock: ${docks.length}, every answer worked out again from the words and the pictures: ${Object.entries(ways).map(([k, n]) => `${k} ${n}`).join(', ')}`);
  const doors = file.questions.filter(q => q.door).length;
  if (doors) console.log(`space doors: ${doors}, each opens to the marked answer`);
  if (unknown.length) console.log(`New skills with only a general nudge and no reveal: ${unknown.join('; ')}`);
}
