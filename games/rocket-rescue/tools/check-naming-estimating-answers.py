"""Checks the marked answers of Unit 2, Lessons 4 (acute, right, obtuse) and 5 (estimating angles).

Pictures are measured from their own lines, so the marked answer is never trusted.
Usage: python3 -I check-naming-estimating-answers.py lessons.json
"""
import json, math, re, sys

NUM = r'(-?[\d.]+)'
SEG = re.compile(f'M{NUM} {NUM}L{NUM} {NUM}')
TRUE = {'예각은 직각보다 작아요', '둔각은 직각보다 커요', '둔각은 180°보다 작아요', '89°는 예각이에요', '91°는 둔각이에요', '직각은 90°예요', '어떤 둔각도 어떤 예각보다 커요'}
FALSE = {'100°는 예각이에요', '90°는 둔각이에요', '변이 길면 둔각이에요', '90°는 예각이에요', '둔각은 90°보다 작아요', '예각을 돌리면 둔각이 돼요', '180°는 둔각이에요'}
# Set-square questions whose answer comes from knowing the two set squares: read by hand
SETS = {29: '90°', 30: '30°', 31: '45°', 32: '40°', 33: '65°', 34: '95°', 35: '45°', 36: '25°', 37: '52°', 38: '37°', 39: '85°', 40: '170°'}


def heading(x1, y1, x2, y2):
    return math.degrees(math.atan2(y1 - y2, x2 - x1)) % 360


def gap(a, b):
    d = abs(a - b) % 360
    return min(d, 360 - d)


def kind(size):
    return '직각' if abs(size - 90) < 0.6 else '예각' if 0 < size < 90 else '둔각' if 90 < size < 179.4 else '예각도 직각도 둔각도 아니에요'


def sides(svg):
    """Each thick path's segments."""
    out = []
    for path in re.findall(r'<path [^>]*>', svg):
        if 'stroke-width="2.5"' in path:
            out.append([tuple(map(float, m)) for m in SEG.findall(path)])
    return out


def four_angles(svg):
    out = {}
    for s in sides(svg):
        if len(s) == 2 and s[0][:2] == s[1][:2]:
            x, y = s[0][:2]
            out['①②③④'[(x > 220) + 2 * (y > 160)]] = gap(heading(*s[0]), heading(*s[1]))
    return out


def rays(svg):
    return sorted({round(heading(*r), 1) for s in sides(svg) for r in s})


def right_choices(x, svg):
    q, c, n = x['question']['ko'], x['choices']['ko'], int(x['id'][-3:])
    nums = [int(v) for v in re.findall(r'(\d+)°', q)]
    pick = lambda good: [i for i, k in enumerate(c) if good(k)]
    if x['lesson'].endswith('L4'):
        if '설명' in q:
            return pick(lambda k: k in (FALSE if '잘못' in q else TRUE)) if set(c) <= TRUE | FALSE else None
        if '시에' in q or '분에' in q:
            hour, minute = int(re.search(r'(\d+)시', q)[1]), int((re.search(r'(\d+)분', q) or [0, 0])[1])
            return pick(lambda k: k == kind(gap(hour * 30 + minute / 2, minute * 6)))
        if '크고 작은' in q:
            r, want = rays(svg), '예각' if '예각' in q else '둔각'
            return pick(lambda k: k == f'{sum(kind(gap(a, b)) == want for i, a in enumerate(r) for b in r[i + 1:])}개')
        if '이어 붙였' in q: return pick(lambda k: k == kind(sum(nums)))
        if '모두 몇 개' in q:
            want = q[:2]
            return pick(lambda k: k == f'{sum(kind(v) == want for v in nums)}개')
        if '다음 중' in q: return pick(lambda k: kind(int(k[:-1])) == q[5:7])
        if '크기가' in q: return pick(lambda k: k == kind(nums[0]))
        size = four_angles(svg)
        return pick(lambda k: kind(size[k]) == q[:2]) if len(size) == 4 else None
    if '가깝게 어림한 사람' in q:
        said = {who: abs(int(v) - nums[0]) for who, v in re.findall(r'(\S+): (\d+)°', q)}
        return pick(lambda k: said[k] == min(said.values()))
    if '차는' in q: return pick(lambda k: k == f'{abs(nums[0] - nums[1])}°')
    if '범위' in q:
        ends = [[int(v) for v in re.findall(r'(\d+)°', k)] for k in c]
        return [i for i, (a, b) in enumerate(ends) if a < nums[0] < b]
    if '잰 각도보다' in q: return pick(lambda k: k == f'{sum(nums)}°')
    if '이어 붙인 것보다' in q:
        times, sign = int(re.search(r'각 (\d)개', q)[1]), 1 if '더 커' in q else -1
        return pick(lambda k: k == f'{nums[0] * times + sign * nums[1]}°')
    if n in SETS: return pick(lambda k: k == SETS[n])
    if q.startswith('약'):
        size = four_angles(svg)
        off = {k: abs(size[k] - nums[0]) for k in c}
        if min(off.values()) > 5 or sorted(off.values())[1] < 15: print('  not clear cut', n, size)
        return pick(lambda k: off[k] == min(off.values()))
    s = [r for p in sides(svg) for r in p]
    size = gap(heading(*s[0]), heading(*s[1])) if len(s) == 2 else None
    if size is None: return None
    off = [abs(int(k[:-1]) - size) for k in c]
    if min(off) > 5 or sorted(off)[1] - min(off) < 8: print('  not clear cut', n, size, c)
    return [i for i, v in enumerate(off) if v == min(off)]


d = json.load(open(sys.argv[1]))
ok = 0
for x in (q for q in d['questions'] if q['lesson'] in ('4-1-U2-L4', '4-1-U2-L5')):
    svg = d['images'][x['image']['ko']] if x['image'] else ''
    en = d['images'][x['image']['en']] if x['image'] else ''
    if SEG.findall(svg) != SEG.findall(en): print('  Korean and English pictures differ', x['id'])
    got = right_choices(x, svg)
    if got == [x['answer']]: ok += 1
    else: print('CHECK', x['id'], x['question']['ko'], x['choices']['ko'], 'marked', x['answer'], 'found', got)
print(ok, 'of 200 agree')
