"""Works out the 500 answers of Unit 4 (moving figures) from the words and the pictures of each question and compares them with the marked ones.
Independent of the game and of the explanations. Exactly one choice may be right. Usage: python3 -I check-unit4-answers.py <lesson file>"""
import json
import re
import sys

STEP = {'left': (-1, 0), 'right': (1, 0), 'up': (0, -1), 'down': (0, 1)}
WAYS = ['up', 'right', 'down', 'left']
# the seven strokes of a digit: top, upper left, upper right, middle, lower left, lower right, bottom
DIGITS = {'0': 'ABCEFG', '1': 'CF', '2': 'ACDEG', '3': 'ACDFG', '4': 'BCDF', '5': 'ABDFG', '6': 'ABDEFG', '7': 'ACF', '8': 'ABCDEFG', '9': 'ABCDFG'}
RINGS = {'①': 0, '②': 1, '③': 2, '④': 3}


def moves(text):
    """ "3 right, 1 up" or "3 cm up" as one vector """
    x = y = 0
    found = re.findall(r'(\d+) (?:cm |spaces? )?(left|right|up|down)', text)
    assert found, text
    for n, way in found:
        x, y = x + int(n) * STEP[way][0], y + int(n) * STEP[way][1]
    return x, y


def points(svg):
    """each named point in grid steps"""
    lines = sorted({float(m) for m in re.findall(r'M([\d.]+) ', svg)})
    size = lines[1] - lines[0]
    out = {}
    for x, y, name in re.findall(r'<circle cx="([\d.]+)" cy="([\d.]+)"[^>]*/><text[^>]*>(.)</text>', svg):
        out[name] = ((float(x) - lines[0]) / size, (float(y) - lines[0]) / size)
    return out


def figures(svg):
    """the figures in the order they are drawn: a set of cells, in whole steps of the picture"""
    out = []
    for d in re.findall(r'<path d="([^"]*)" fill="#(?:8fb2ff|ffd27a)"', svg):
        cells = re.findall(r'M([\d.]+) ([\d.]+)h([\d.]+)', d)
        size = float(cells[0][2])
        out.append(frozenset((round(float(x) / size, 3), round(float(y) / size, 3)) for x, y, _ in cells))
    return out


def home(cells):
    x0, y0 = min(x for x, _ in cells), min(y for _, y in cells)
    return frozenset((round(x - x0), round(y - y0)) for x, y in cells)


def flip(cells, way):
    return home({(-x, y) if way in ('left', 'right', 'left or right') else (x, -y) for x, y in cells})


def turn(cells, degrees):
    """clockwise; y grows downwards"""
    for _ in range(degrees // 90 % 4):
        cells = {(-y, x) for x, y in cells}
    return home(cells)


def moved(cells, words):
    """the figure after the move in the words, "turning 90° clockwise" or "flipped up or down 5 times" """
    times = int((re.search(r'(\d+) times?', words) or [0, 1])[1])
    spin = re.search(r'(\d+)° (clockwise|counterclockwise)', words)
    if spin:
        return turn(cells, times * int(spin[1]) * (1 if spin[2] == 'clockwise' else -1))
    side = re.search(r'flip\w* (?:to the )?(left or right|up or down|left|right|up|down)', words)
    if side:
        for _ in range(times):
            cells = flip(cells, side[1])
        return home(cells)
    assert 'slid' in words, words
    return home(cells)


def back(words):
    if 'counterclockwise' in words:
        return words.replace('counterclockwise', 'clockwise')
    return words.replace('clockwise', 'counterclockwise')


def strokes(svg):
    """the digits of a card, each as the set of its strokes on a 1 by 2 field"""
    d = re.search(r'<path d="([^"]*)" stroke="#1b1b22"', svg)[1]
    lines = [tuple(map(float, m)) for m in re.findall(r'M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)', d)]
    out = {}
    for x1, y1, x2, y2 in lines:
        place = int((min(x1, x2) - 24) // 46)
        flat, y, x = y1 == y2, (y1 + y2) / 2, min(x1, x2) - 24 - 46 * place
        name = {20: 'A', 50: 'D', 80: 'G'}[int(y)] if flat else ('B' if y < 50 else 'E') if x < 15 else ('C' if y < 50 else 'F')
        out.setdefault(place, set()).add(name)
    return [out[k] for k in sorted(out)]


MIRROR = {'up': 'AGBECF', 'left': 'BCEF', 'turn': 'AGBFCE'}


def change(signs, how):
    pairs = MIRROR[how]
    swap = {a: b for p in zip(pairs[::2], pairs[1::2]) for a, b in (p, p[::-1])}
    return {swap.get(s, s) for s in signs}


def digit(signs):
    if set(signs) == {'B', 'E'}:  # a 1 that was turned stands on the left of its field
        return '1'
    return next((k for k, v in DIGITS.items() if set(v) == set(signs)), None)


def arrow(way, words):
    parts = way.split(' and ')
    spin = re.search(r'(\d+)° (clockwise|counterclockwise)', words)
    if spin:
        steps = int(spin[1]) // 90 * (1 if spin[2] == 'clockwise' else -1)
        return ' and '.join(WAYS[(WAYS.index(p) + steps) % 4] for p in parts)
    swaps = ('left', 'right') if re.search(r'to the (left|right)', words) else ('up', 'down')
    return ' and '.join(swaps[1 - swaps.index(p)] if p in swaps else p for p in parts)


TRUE_WORDS = {
    # slides
    'The farther it slides, the smaller it gets': False, 'Sliding does not change the shape': True, 'Sliding left swaps its left and right sides': False,
    'Sliding does not change the position': False, 'The shape is the same whichever way it slides': True, 'To describe a slide you need a direction and a distance': True,
    'Sliding makes the figure bigger': False, 'Sliding back the same distance returns it to the start': True, 'Sliding changes the number of sides': False,
    'Sliding does not change the size': True, 'Sliding changes the position': True, 'Sliding up swaps its top and bottom': False,
    # patterns, of a shape that looks different after every flip and turn
    'Flipping changes the number of sides': False, 'In a sliding pattern every shape faces the same way': True, 'In a sliding pattern the direction changes every 2 shapes': False,
    'In a pattern of 90° turns the same shape returns every 3 shapes': False, 'In a pattern of 90° turns the same shape returns every 4 shapes': True,
    'In a pattern of 180° turns the same shape returns every 2 shapes': True, 'Flipping or turning keeps the size the same': True,
    'When flipping right repeats, the same shape returns every 2 shapes': True, 'In a turning pattern every shape always faces the same way': False,
    'To describe a pattern, name the shape and the move': True, 'The shape gets smaller with each flip to the right': False, 'Regular patterns have no rule': False,
}
FLIP_WORDS = {
    'What swaps when a figure is flipped to the right?': 'left and right', 'What swaps when a figure is flipped down?': 'top and bottom',
    'Which gives the same result as flipping a figure to the right?': 'flipping to the left', 'Which gives the same result as flipping a figure up?': 'flipping down',
    'What happens if a figure is flipped to the right twice?': 'it looks like the start', 'What does a flip never change?': 'the size of the figure',
}


def solve(text, skill, svg):
    """a test that tells of each choice whether it is right"""
    n = [int(x) for x in re.findall(r'\d+', text)]
    if skill == 'Finding where the point lands':
        p, (x, y) = points(svg), moves(text)
        assert len(p) == 5
        return lambda c: p[c] == (p['㉠'][0] + x, p['㉠'][1] + y)
    if skill == 'Finding the starting point':
        p, (x, y) = points(svg), moves(text)
        assert len(p) == 5
        return lambda c: p[c] == (p['㉠'][0] - x, p['㉠'][1] - y)
    if skill == 'Describing a move':
        p = points(svg)
        return lambda c: moves(c) == (p['㉡'][0] - p['㉠'][0], p['㉡'][1] - p['㉠'][1])
    if skill == 'Finding the missing move':
        p, (x, y) = points(svg), moves(text)
        return lambda c: moves(c) == (p['㉡'][0] - p['㉠'][0] - x, p['㉡'][1] - p['㉠'][1] - y)
    if skill == 'How far along the lines':
        p = points(svg)
        way = sum(abs(a - b) for a, b in zip(p['㉠'], p['㉡'])) * n[0]
        return lambda c: re.fullmatch(r'(\d+) cm', c) and int(c[:-3]) == way
    if skill == 'Moving in one direction':
        if 'get back' in text:
            x, y = moves(text)
            return lambda c: moves(c) == (-x, -y)
        way = re.search(r'left|right|up|down', text)[0]
        want = tuple(sum(n) * s for s in STEP[way])
        return lambda c: moves(c) == want if re.search(r'left|right|up|down', c) else [int(v) for v in re.findall(r'\d+', c)] == [sum(n)]
    if skill in ('Several moves', 'Sliding twice'):
        want = moves(text)
        return lambda c: moves(c) == want
    if skill == 'Sliding back':
        x, y = moves(text)
        return lambda c: moves(c) == (-x, -y)
    if skill in ('Repeating a move', 'Repeating slides'):
        times = int(re.search(r'(\d+) times', text)[1])
        x, y = moves(text)
        return lambda c: (moves(c) if re.search(r'\d', c) else (0, 0)) == (x * times, y * times)
    if skill == 'How far a corner moves':
        return lambda c: int(c.split()[0]) == n[0] + n[1] and c.endswith(' cm')
    if skill in ('How far did it slide?', 'Sliding across and then up or down'):
        a, b = figures(svg)
        assert home(a) == home(b)
        shift = (round(min(x for x, _ in b) - min(x for x, _ in a)), round(min(y for _, y in b) - min(y for _, y in a)))
        return lambda c: moves(c) == shift
    if skill in ('What a slide does', 'Describing patterns'):
        want = 'is true?' in text
        assert want or 'is false?' in text
        return lambda c: TRUE_WORDS[c] == want
    if skill == 'What a flip does':
        return lambda c: c == FLIP_WORDS[text]
    if skill in ('Flipping arrows', 'Turning arrows'):
        want = arrow(re.search(r'points (.*?)\.', text)[1], text)
        return lambda c: set(c.split(' and ')) == set(want.split(' and '))
    if skill in ('Finding the figure after a slide', 'Finding the flipped figure', 'Flipping several times', 'Finding the turned figure', 'Turning several times'):
        start, *four = figures(svg)
        assert len(four) == 4
        want = moved(start, text)
        return lambda c: home(four[RINGS[c]]) == want
    if skill in ('Finding the figure before the flip', 'Finding the figure before the turn'):
        after, *four = figures(svg)
        assert len(four) == 4
        return lambda c: moved(four[RINGS[c]], text) == home(after)
    if skill in ('Which flip was it?', 'Which turn was it?'):
        a, b = figures(svg)
        return lambda c: moved(a, c if '°' in c or 'flip' in c else 'slid') == home(b)
    if skill == 'Flipping digits':
        shown = [digit(s) for s in strokes(svg)]
        how = 'left' if 'to the' in text else 'up'
        return lambda c: c in shown and digit(change(DIGITS[c], how)) == c
    if skill in ('Flipping a number card', 'Turning a number card'):
        card = strokes(svg)
        first = int(''.join(digit(s) for s in card))
        how = 'up' if 'flipped' in text else 'turn'
        assert how == 'up' or n[0] == 180
        new = [digit(change(s, how)) for s in card]
        assert None not in new, text
        new = int(''.join(new if how == 'up' else new[::-1]))
        want = new if 'What number' in text else abs(new - first) if 'difference' in text else new + first
        return lambda c: int(c.replace(',', '')) == want
    if skill == 'Turns that match':
        left = lambda words: sum(int(d) * (1 if w == 'clockwise' else -1) for d, w in re.findall(r'(\d+)° (clockwise|counterclockwise)', words)) % 360
        return lambda c: left(c) == left(text)
    if skill == 'Turns on a clock':
        hours = n[1] // 30 * (-1 if 'counterclockwise' in text else 1)
        return lambda c: int(c) % 12 == (n[0] + hours) % 12
    if skill == 'How the pattern was made':
        row = figures(svg)
        assert len(row) >= 4
        return lambda c: all(moved(a, c) == home(b) for a, b in zip(row, row[1:]))
    if skill in ('Finding the next shape', 'Finding the missing shape'):
        places = {float(x): int(k) for x, k in re.findall(r'<text x="([\d.]+)"[^>]*font-size="13">(\d+)</text>', svg)}
        hole = places[float(re.search(r'<text x="([\d.]+)"[^>]*>\?</text>', svg)[1])]
        every = figures(svg)
        row, four = [home(f) for f in every[:-4]], every[-4:]
        assert len(row) == len(places) - 1
        ways = ['sliding', 'flipping right', 'flipping down', 'turning 90° clockwise', 'turning 90° counterclockwise', 'turning 180° clockwise']
        def good(c):
            full = row[:hole - 1] + [home(four[RINGS[c]])] + row[hole - 1:]
            return any(all(moved(a, w) == b for a, b in zip(full, full[1:])) for w in ways)
        return good
    if skill in ('Shapes that repeat', 'Predicting a shape far along', 'Counting matching shapes'):
        row = [home(f) for f in figures(svg)]
        move = re.search(r'moved by (.*?) again and again', text)[1]
        assert all(moved(a, move) == b for a, b in zip(row, row[1:])), 'the row does not follow the move'
        far = int(re.findall(r'number (\d+)|row of (\d+)', text)[0][0] or re.findall(r'row of (\d+)', text)[0])
        line = [row[0]]
        while len(line) < far:
            line.append(moved(line[-1], move))
        if skill == 'Counting matching shapes':
            return lambda c: int(c) == line.count(row[0])
        return lambda c: line[int(re.search(r'\d+', c)[0]) - 1] == line[-1]
    raise ValueError(skill)


ORDINALS = {'2배': '두 배', '첫째': '1', '둘째': '2', '셋째': '3', '넷째': '4'}


def main(path):
    data = json.load(open(path, encoding='utf-8'))
    wrong, done, typed = [], 0, 0
    for q in data['questions']:
        if not q['id'].startswith('4-1-U4-'):
            continue
        text, choices = q['question']['en'], q['choices']['en']
        try:
            right = solve(text, q['skill']['en'], data['images'][q['image']['en']] if q['image'] else '')
            good = [i for i, c in enumerate(choices) if right(c)]
        except Exception as problem:  # a question this script cannot read is reported, never skipped
            good = repr(problem)
        done += 1
        if good != [q['answer']]:
            wrong.append((q['id'], text, choices, good, q['answer']))
        # the Korean picture shows the same figures, and the Korean choices hold the same numbers
        if q['image'] and figures(data['images'][q['image']['ko']]) != figures(data['images'][q['image']['en']]):
            wrong.append((q['id'], 'the two pictures differ'))
        for ko, en in zip(q['choices']['ko'], choices):
            for word, number in ORDINALS.items():
                ko = ko.replace(word, number)
            if re.findall(r'\d+', ko.replace(',', '')) != re.findall(r'\d+', en.replace(',', '')):
                wrong.append((q['id'], 'numbers differ', ko, en))
        if q.get('typed_answer') is not None:
            typed += 1
            if str(q['typed_answer']) not in choices[q['answer']].replace(',', ''):
                wrong.append((q['id'], 'typed answer', q['typed_answer']))
    for w in wrong:
        print(*w, sep=' | ')
    print(f'{done} questions, {len(wrong)} to look at, {typed} typed answers')
    return bool(wrong)


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))
