#!/usr/bin/env python3
"""python3 numbers.py SOURCE.json BUILT.json : Unit 1 built text equals the source; Korean and English choices name the same number (independent parsers)."""
import json, re, sys
S, B = (json.load(open(p, encoding='utf-8')) for p in sys.argv[1:3])
src = {q['id']: q for q in S['questions'] if q['id'].startswith('4-1-U1-')}; built = {q['id']: q for q in B['questions']}
K = ('question', 'choices', 'answer', 'explanation', 'level', 'skill', 'lesson')
print('questions', len(src), 'built', len(built), 'different from source', sum(any(q[k] != built[i][k] for k in K) for i, q in src.items()))
D = {'천': 1000, '백': 100, '십': 10}; U = {'만': 10**4, '억': 10**8, '조': 10**12, '경': 10**16}; N = {c: i + 1 for i, c in enumerate('일이삼사오육칠팔구')}
def ko(s):
    m = re.fullmatch(r'([0-9천백십만억조경일이삼사오육칠팔구]+?)(원|개|명|장|배|번|대|권|주)?', s.replace(',', '').replace(' ', ''))
    if not m: return None
    total = part = 0; n = None
    for t in re.findall(r'\d+|.', m[1]):
        if t.isdigit(): n = int(t)
        elif t in N: n = N[t]
        elif t in D: part += (1 if n is None else n) * D[t]; n = None
        else: total += ((part + (n or 0)) or 1) * U[t]; part = 0; n = None
    return total + part + (n or 0)
W = {w: i for i, w in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split())}
W.update({w: (i + 2) * 10 for i, w in enumerate('twenty thirty forty fifty sixty seventy eighty ninety'.split())}); C = {'thousand': 10**3, 'million': 10**6, 'billion': 10**9, 'trillion': 10**12, 'quadrillion': 10**15}
def en(s):
    total = part = 0; found = False
    for t in re.findall(r'\d+|[a-z]+', s.lower().replace(',', '').replace('-', ' ')):
        if t.isdigit(): part += int(t); found = True
        elif t in W: part += W[t]; found = True
        elif t == 'hundred': part = (part or 1) * 100
        elif t in C: total += (part or 1) * C[t]; part = 0
    return total + part if found else None
PLACE = dict(zip('일의,십의,백의,천의,만의,십만의,백만의,천만의,억의'.split(','), 'ones,tens,hundreds,thousands,ten thousands,hundred thousands,millions,ten millions,hundred millions'.split(',')))
LET = {'가': 'A', '나': 'B', '다': 'C', '라': 'D'}; nums = lambda s: sorted(map(int, re.findall(r'\d+', s.replace(',', ''))))
def words(a, b):
    p = a.split(' ')
    if a.endswith('자리'): return PLACE.get(p[0], '?') + ' place' == b
    if p[0] in LET: return b.endswith(' ' + LET[p[0]])
    small = {'ten': 10, 'one hundred': 100, 'one thousand': 1000}  # "1000이 10개인 수" / "ten 1,000s"
    for w, n in small.items():
        if b.startswith(w + ' '): return nums(a) == sorted([n, *nums(b)])
    return nums(a) == nums(b)
same = 0; bad = []
for i, q in src.items():
    for a, b in zip(q['choices']['ko'], q['choices']['en']):
        x, y = ko(a), en(b)
        ok = re.sub('[ ,]', '', a) == re.sub('[ ,]', '', b) or (x == y if x is not None and y is not None else words(a, b))
        same += ok; bad += [] if ok else [(i, a, b)]
print('choices that agree', same, 'to look at', len(bad)); [print(*r, sep=' | ') for r in bad]
