"""Checks the marked answers of Unit 2, Lessons 1 (comparing angles) and 3 (drawing angles).

Pictures are measured from their own lines, so the marked answer is never trusted.
Usage: python3 -I check-comparing-drawing-answers.py lessons.json
"""
import json, math, re, sys

NUM = r'(-?[\d.]+)'
SEG = re.compile(f'M{NUM} {NUM}L{NUM} {NUM}')
STEPS = ['한 변을 그어요', '밑금과 변을 맞추어요', '눈금에 점을 찍어요', '점과 꼭짓점을 이어요']
TRUE = {'두 변이 많이 벌어질수록 큰 각이에요', '변을 길게 그려도 각의 크기는 같아요', '변이 짧아도 큰 각일 수 있어요',
        '각을 돌려 놓아도 크기는 같아요', '꼭짓점과 한 변을 맞추어 비교해요'}
FALSE = {'종이를 크게 할수록 각이 커져요', '각을 뒤집으면 크기가 달라져요', '변을 짧게 지우면 각이 작아져요',
         '변이 길수록 큰 각이에요', '두 변의 길이가 다르면 비교할 수 없어요'}


def heading(x1, y1, x2, y2):
    return math.degrees(math.atan2(y1 - y2, x2 - x1)) % 360


def gap(a, b):
    d = abs(a - b) % 360
    return min(d, 360 - d)


def four_angles(svg):
    """Size of the angle in each quarter of the picture, keyed by its printed label."""
    out = {}
    for path in re.findall(r'<path [^>]*>', svg):
        s = [tuple(map(float, m)) for m in SEG.findall(path)]
        if 'stroke-width="2.5"' in path and len(s) == 2 and s[0][:2] == s[1][:2]:
            x, y = s[0][:2]
            out['①②③④'[(x > 220) + 2 * (y > 160)]] = gap(heading(*s[0]), heading(*s[1]))
    return out if len(out) == 4 else None


def fans(svg):
    """Number of pieces in the left and right fans."""
    rays = [tuple(map(float, m)) for p in re.findall(r'<path [^>]*>', svg) for m in SEG.findall(p)]
    return [sum(r[0] == cx for r in rays) - 1 for cx in sorted({r[0] for r in rays})]


def dots(svg):
    """Angle of each labelled dot, measured from the red side."""
    side = [m for p in re.findall(r'<path [^>]*>', svg) if '#d43d16' in p for m in SEG.findall(p)]
    base = heading(*map(float, side[0]))
    found = re.findall(r'<circle cx="([\d.]+)" cy="([\d.]+)" r="5"[^>]*/><text[^>]*>(.)<', svg)
    return {k: gap(base, heading(230, 215, float(x), float(y))) for x, y, k in found}


def right_choices(x, svg):
    """Indexes of every choice that is true, or None if this kind of question is not handled."""
    q, c, n = x['question']['ko'], x['choices']['ko'], int(x['id'][-3:])
    nums = [int(v) for v in re.findall(r'\d+', q)]
    pick = lambda good: [i for i, k in enumerate(c) if good(k)]
    if x['lesson'].endswith('L1'):
        if '시각' in q:
            size = {k: gap(int(k[:-1]) * 30, 0) for k in c}
            best = (max if '가장 큰' in q else min)(size.values())
            return pick(lambda k: size[k] == best)
        if '말한 것' in q and '조각' not in q:
            if not set(c) <= TRUE | FALSE: return None
            return pick(lambda k: k in (FALSE if '잘못' in q else TRUE))
        if 'cm' in q:
            a, b = nums[1], nums[3]
            return pick(lambda k: k == ('가가 더 큰 각이에요' if a > b else '나가 더 큰 각이에요' if b > a else '두 각의 크기는 같아요'))
        if '부채' in q:
            a, b = fans(svg)
            want = '두 각의 크기는 같아요' if a == b else f"{'가가' if a > b else '나가'} 조각 {abs(a - b)}개만큼 더 커요"
            return pick(lambda k: k == want)
        if '이루어진 각' in q:
            small = len(SEG.findall(svg)) - 1
            return pick(lambda k: k == f'{nums[0] - nums[1] + 1}개') if small == nums[0] else []
        size = four_angles(svg)
        if not size: return None
        order = sorted(size, key=size.get, reverse=True)
        if min(size[a] - size[b] for a, b in zip(order, order[1:])) < 4 and '직각' not in q: print('  close sizes', n, size)
        if '차례대로' in q: return pick(lambda k: k == ', '.join(order))
        if '두 번째' in q: return pick(lambda k: k == order[1])
        if '직각보다 큰' in q: return pick(lambda k: size[k] > 90.5)
        if '직각보다 작은' in q: return pick(lambda k: size[k] < 89.5)
        if '가장 큰' in q: return pick(lambda k: k == order[0])
        if '가장 작은' in q: return pick(lambda k: k == order[-1])
        return None
    if '점을 어디에' in q:
        size = dots(svg); return pick(lambda k: abs(size[k] - nums[0]) < 0.6)
    if '바르게 그린' in q:
        size = four_angles(svg); return pick(lambda k: abs(size[k] - nums[0]) < 0.6)
    if '바로 다음' in q:
        now = next(i for i, s in enumerate(STEPS) if s in q)
        return pick(lambda k: STEPS[now + 1] in k)
    want = (180 - nums[0] if '반대쪽' in q else nums[0] - nums[1] if '벌려야' in q or '남은' in q
            else nums[0] + nums[1] if '합한' in q else None)
    return None if want is None else pick(lambda k: k == f'{want}°')


d = json.load(open(sys.argv[1]))
ok = 0
for x in (q for q in d['questions'] if q['lesson'] in ('4-1-U2-L1', '4-1-U2-L3')):
    svg = d['images'][x['image']['ko']] if x['image'] else ''
    en = d['images'][x['image']['en']] if x['image'] else ''
    if SEG.findall(svg) != SEG.findall(en): print('  Korean and English pictures differ', x['id'])
    got = right_choices(x, svg)
    if got == [x['answer']]: ok += 1
    else: print('CHECK', x['id'], x['question']['ko'], x['choices']['ko'], 'marked', x['answer'], 'found', got)
print(ok, 'of 200 agree')
