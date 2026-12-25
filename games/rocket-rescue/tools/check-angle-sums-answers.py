"""Checks the marked answers of Unit 2, Lessons 6 (adding and taking away), 7 (triangles) and 8 (quadrilaterals).

Pictures are measured from their own lines AND their printed numbers are compared with the drawing, so the marked answer is never trusted.
Usage: python3 -I check-angle-sums-answers.py lessons.json
"""
import json, math, re, sys

NUM = r'(-?[\d.]+)'
SEG = re.compile(f'M{NUM} {NUM}L{NUM} {NUM}')
CAN = {a + b for a in (30, 60, 90) for b in (45, 90)} | {abs(a - b) for a in (30, 60, 90) for b in (45, 90)} | {30, 45, 60, 90}
SUM = {'L7': 180, 'L8': 360}
notes = []


def heading(x1, y1, x2, y2):
    return math.degrees(math.atan2(y1 - y2, x2 - x1)) % 360


def gap(a, b):
    d = abs(a - b) % 360
    return min(d, 360 - d)


def labels(svg):
    return [(t, float(x), float(y) - 5) for x, y, t in re.findall(r'<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)<', svg)]


def picture(svg, ident):
    """Measured size of every labelled angle, keyed by its label. Printed numbers must match the drawing within 1.5 degrees."""
    out = {}
    corners = re.search(r'<polygon points="([^"]+)"', svg)
    if corners:
        p = [tuple(map(float, c.split(','))) for c in corners[1].split()]
        inside = [gap(heading(*v, *p[i - 1]), heading(*v, *p[(i + 1) % len(p)])) for i, v in enumerate(p)]
        if abs(sum(inside) - 180 * (len(p) - 2)) > 0.1: notes.append(f'{ident} is not a plain convex shape')
        line = [tuple(map(float, m)) for m in SEG.findall(svg)]
        for text, x, y in labels(svg):
            near = min(range(len(p)), key=lambda i: math.hypot(p[i][0] - x, p[i][1] - y))
            size = inside[near]
            if line and text == '㉠':  # the angle outside, beside the longer side
                near = min(range(len(p)), key=lambda i: math.hypot(p[i][0] - line[0][0], p[i][1] - line[0][1]))
                size = 180 - inside[near]
            out.setdefault(text, []).append(size)
    else:
        rays = [tuple(map(float, m)) for m in SEG.findall(svg)]
        x0, y0 = rays[0][:2]
        h = sorted(heading(*r) for r in rays)
        for text, x, y in labels(svg):
            at = heading(x0, y0, x, y + 0)
            low = max(v for v in h if v <= at); high = min(v for v in h if v > at)
            out.setdefault(text, []).append(high - low)
    for text, sizes in out.items():
        if text.endswith('°') and any(abs(int(text[:-1]) - s) > 1.5 for s in sizes): notes.append(f'{ident} prints {text} but draws {sizes}')
    return out


def right_choices(x, svg):
    q, c, lesson = x['question']['ko'], x['choices']['ko'], x['id'][7:9]
    nums = [int(v) for v in re.findall(r'(\d+)°', q)]
    if '직각' in q and '삼각자' not in q and not svg: nums += [90] * q.count('직각')
    pick = lambda good: [i for i, k in enumerate(c) if good(k)]
    degrees = lambda n: pick(lambda k: k == f'{n:g}°')
    if svg:
        size = picture(svg, x['id'])
        want = sum(size['㉠']) + (sum(size['㉡']) if '㉡' in q else 0)
        return pick(lambda k: abs(int(k[:-1]) - want) < 0.6)
    if lesson == 'L6':
        if '삼각자' in q:
            return pick(lambda k: (int(k[:-1]) in CAN) == ('없는' not in q))
        if '겹쳐진' in q: return degrees(nums[0] + nums[1] - nums[2])
        if '가장 큰' in q: return degrees(max(nums) + min(nums) if '합' in q else max(nums) - min(nums))
        if '오므렸' in q or ' - ' in q: return degrees(nums[0] - nums[1])
        if '더 벌렸' in q or ' + ' in q: return degrees(nums[0] + nums[1])
        return None
    full = SUM[lesson]
    if '될 수' in q:
        return pick(lambda k: (sum(map(int, re.findall(r'(\d+)°', k))) == full) == ('없는' not in q))
    if '재었어요' in q: return degrees(full - sum(nums[:-1]))
    if '나머지 한 각의 합' in q: return degrees(180 - sum(nums[:2]) + 360 - sum(nums[2:]))
    left = full - sum(nums)
    if '두 각의 크기는 같아요' in q: return degrees(left / 2)
    if '배예요' in q: return degrees(left / (1 + int(re.search(r'(\d)배예요', q)[1])))
    if '더 커요' in q: return degrees((full - sum(nums[:-1]) - nums[-1]) / 2)
    if '모두 같은' in q: return degrees(full / (3 if lesson == 'L7' else 4))
    if '나머지' in q: return degrees(left)
    if '세 각의 크기의 합은' in q or '네 각' in q or '모았어요' in q or '세 각의 합은' in q: return degrees(full)
    return None


d = json.load(open(sys.argv[1]))
ok = 0
for x in (q for q in d['questions'] if q['lesson'] in ('4-1-U2-L6', '4-1-U2-L7', '4-1-U2-L8')):
    svg = d['images'][x['image']['ko']] if x['image'] else ''
    en = d['images'][x['image']['en']] if x['image'] else ''
    if svg != en and SEG.findall(svg) != SEG.findall(en): print('  Korean and English pictures differ', x['id'])
    got = right_choices(x, svg)
    if got == [x['answer']]: ok += 1
    else: print('CHECK', x['id'], x['question']['ko'], x['choices']['ko'], 'marked', x['answer'], 'found', got)
print(*notes, sep='\n')
print(ok, 'of 300 agree')
