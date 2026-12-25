"""python3 -I sling-data.py GAME_DIR SOURCE.json : own solver for the 88 sling questions, from the red lines and the NUMBERS PRINTED in each picture."""
import json, math, re, sys
g = sys.argv[1]; src = json.load(open(sys.argv[2])); built = json.load(open(g + '/build/lessons/4-1-U2.json')); B = {q['id']: q for q in built['questions']}
bad, n, kinds = [], 0, {}
def pic(svg):
    t = [(int(v), math.degrees(math.atan2(215 - (float(y) - 4), float(x) - 230)), math.hypot(float(x) - 230, 215 - float(y) + 4)) for x, y, v in re.findall(r'<text [^>]*?x="([\d.]+)" y="([\d.]+)"[^>]*>(\d+)</text>', svg)]
    R = sorted(r for _, _, r in t); mid = (R[0] + R[-1]) / 2; inner = [(v, a) for v, a, r in t if r < mid]; outer = [(v, a) for v, a, r in t if r >= mid]
    def read(row, a):  # interpolate between the printed numbers either side
        s = sorted((abs(((x - a + 180) % 360) - 180), v, x) for v, x in row)[:2]; (d1, v1, _), (d2, v2, _) = s
        return v1 if d1 + d2 == 0 else (v1 * d2 + v2 * d1) / (d1 + d2) if d1 + d2 < 14 else v1
    p = [x for x in re.findall(r'<path [^>]*>', svg) if '#d43d16' in x]; rays = []
    for x1, y1, x2, y2 in re.findall(r'M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)', ' '.join(p)): a = math.degrees(math.atan2(215 - float(y2), float(x2) - 230)); rays.append((read(inner, a), read(outer, a), a))
    return sorted(rays, key=lambda r: r[2])
for z in src['questions']:
    if z['lesson'] != '4-1-U2-L2': continue
    b = B.get(z['id']); 
    for k in ('question', 'choices', 'explanation', 'answer', 'level', 'skill'):
        if b[k] != z[k]: bad.append((z['id'], 'text differs', k))
    if 'scene' not in b: continue
    n += 1; s = b['scene']; kinds[s['kind']] = kinds.get(s['kind'], 0) + 1; ko = z['question']['ko']; nums = [int(v) for v in re.findall(r'(\d+)°', ko)]
    if z['image']:
        r = pic(src['images'][z['image']['ko']]); near = lambda v: round(v / 5) * 5
        right0 = any(abs(x[0]) < 3 for x in r); left0 = any(abs(x[1]) < 3 for x in r)
        if len(r) == 3: want = near(r[2][0]) - near(r[1][0])
        elif right0: want = near(r[1][0])
        elif left0: want = near(r[0][1])
        else: want = near(r[1][0]) - near(r[0][0])
        drawn = sorted(near(x[0]) for x in r)
        if sorted(s['rays']) != drawn: bad.append((z['id'], 'rays', s['rays'], drawn))
    elif s['kind'] == 'fix': want = 180 - nums[0]; assert ('작은' in ko) == (want < 90)
    else: want = nums[1] - nums[0]
    # the four choices, in both languages, as degrees
    for l in ('ko', 'en'):
        said = dict(re.findall(r'(\S+): (\d+)°', z['question'][l])); c = [int(said.get(x, x.rstrip('°'))) for x in z['choices'][l]]
        if [i for i, v in enumerate(c) if v == want] != [z['answer']]: bad.append((z['id'], l, 'marked', c, z['answer'], 'want', want))
    if z['typed_answer'] not in (None, want): bad.append((z['id'], 'typed', z['typed_answer'], want))
    if (s['to'] - s['from']) * s['dir'] != want: bad.append((z['id'], 'scene', s, want))
    for l in ('ko', 'en'):
        if want not in [int(v) for v in re.findall(r'\d+', z['explanation'][l])]: bad.append((z['id'], 'explanation lacks', want))
print(n, 'sling questions', kinds, 'problems', bad); sys.exit(bool(bad))
