"""Checks the marked answers of Unit 2, Lesson 2 (measuring angles) by measuring the red lines in each picture.

Usage: python3 -I check-measuring-answers.py lessons.json
"""
import json, math, re, sys


def rays(svg):
    """Angles (from the right-hand 0, in degrees) of the red lines through the protractor's centre."""
    out = []
    for path in re.findall(r'<path [^>]*>', svg):
        if '#d43d16' not in path: continue
        for x1, y1, x2, y2 in re.findall(r'M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)', path):
            a = [(float(x1), float(y1)), (float(x2), float(y2))]
            far = max(a, key=lambda p: math.hypot(p[0] - 230, p[1] - 215))
            out.append(round(math.degrees(math.atan2(215 - far[1], far[0] - 230)), 1) % 360)
        for x1, y1, x2, y2, x3, y3 in re.findall(r'M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)', path):
            out.append(round(math.degrees(math.atan2(215 - float(y3), float(x3) - 230)), 1) % 360)
    return sorted(set(out))


d = json.load(open(sys.argv[1]))
ok, bad, by_hand = 0, [], []
for x in (q for q in d['questions'] if q['lesson'] == '4-1-U2-L2'):
    q, c, s = x['question']['ko'], x['choices']['ko'], x['skill']['en']
    nums = [int(n) for n in re.findall(r'(\d+)°', q)]
    if s in ('Reading from 0 on the right', 'Reading from 0 on the left', 'Measuring without starting at 0', 'Who read it correctly'):
        r = rays(d['images'][x['image']['ko']])
        want = r[-1] - r[0] if len(r) == 2 else None
    elif s == 'Three rays on a protractor':
        r = rays(d['images'][x['image']['ko']])
        want = r[2] - r[1] if len(r) == 3 else None
    elif s == 'Fixing a wrong reading': want = 180 - nums[0]
    elif s == 'Difference of two angles': want = abs(nums[1] - nums[0])
    else:
        by_hand.append((x['id'][-3:], q, c, c[x['answer']])); continue
    said = dict(re.findall(r'(\S+): (\d+)°', q))
    right = [i for i, k in enumerate(c) if want is not None and abs(int(said.get(k, k.rstrip('°'))) - want) < 0.5]
    if right == [x['answer']]: ok += 1
    else: bad.append((x['id'], s, want, c, x['answer']))
print(f'agree {ok}, disagree {len(bad)}, read by hand {len(by_hand)}')
for b in bad: print('  DISAGREE', b)
for b in by_hand: print('  ', *b)
