"""Independently solves Unit 1 questions of a grade 4-1 lesson file and compares with the marked answers.

Usage: python3 -I check-unit1-answers.py lessons.json
Every question is worked out from its Korean text. Anything the solvers cannot read is listed, never assumed right.
"""
import collections, itertools, json, re, sys

DIGIT = {c: i for i, c in enumerate('영일이삼사오육칠팔구')}
SMALL, BIG = {'십': 10, '백': 100, '천': 1000}, {'만': 10**4, '억': 10**8, '조': 10**12}
UNIT = r'(?:원|개|장|권|명|배|주|상자|km|m|대|그루|마리|번|병|점|kg|g|톤|자루)?'
PLACES = ['일', '십', '백', '천', '만', '십만', '백만', '천만', '억', '십억', '백억', '천억', '조', '십조', '백조', '천조']


def num(s):
    """'5억 80만', '구천팔십만' or '12345원' as an int, else None."""
    s = re.sub(UNIT + r'$', '', s.strip()).replace(' ', '').replace(',', '')
    if not s or not re.fullmatch(r'[0-9영일이삼사오육칠팔구십백천만억조]+', s):
        return None
    total = group = digit = 0
    seen = False
    for t in re.findall(r'\d+|\D', s):
        if t.isdigit(): digit, seen = int(t), True
        elif t in DIGIT: digit, seen = DIGIT[t], True
        elif t in SMALL: group += (digit if seen else 1) * SMALL[t]; digit, seen = 0, False
        else:
            group += digit
            total += (group or 1) * BIG[t]; group, digit, seen = 0, 0, False
    return total + group + digit


N = r'(\d[\d만억조천백십 ]*\d*|[일이삼사오육칠팔구십백천만억조][일이삼사오육칠팔구십백천만억조 ]*)'


def place(name): return PLACES.index(name.strip().replace('일의', '일'))
def digit_at(n, p): return n // 10**p % 10
def arrow(q): return [x.strip() for x in q.split('\n')[-1].split('→')]


def solve(x):
    """Returns the set of choice positions that are right, or None if the question cannot be read."""
    q, c, s = x['question']['ko'], x['choices']['ko'], x['skill']['en']
    v = [num(i) for i in c]
    pick = lambda n: {i for i, k in enumerate(v) if k == n}
    m = lambda p: re.search(p, q)
    if s in ('Finding the greatest number', 'Comparing different forms'): return pick(max(v)) if '큰' in q else pick(min(v))
    if s == 'Finding the smallest number': return pick(min(v))
    if s == 'The place that decides':
        a, b = map(int, re.match(r'(\d+)\D+(\d+)', q).groups())
        p = max(i for i in range(16) if digit_at(a, i) != digit_at(b, i))
        return {i for i, k in enumerate(c) if k == PLACES[p] + '의 자리'}
    if s == 'Correct comparisons':
        return {i for i, k in enumerate(c) if (lambda a, o, b: (int(a) < int(b)) if o == '<' else (int(a) > int(b)))(*k.split())}
    if s == 'Comparing in real life':
        d = {a.strip(): num(b) for a, b in (p.split(':') for p in q.split('\n')[-1].split(','))}
        if None in d.values(): return None
        best = (min if re.search('적은|작은|낮은|가까운|짧은', q) else max)(d.values())
        return {i for i, k in enumerate(c) if d.get(k) == best}
    if s == 'Numbers in between':
        a, b = map(int, re.findall(r'\d+', q)[:2]); return {i for i, k in enumerate(v) if a < k < b}
    if s == 'Digits that fit in the box':
        a, o, b = q.split('\n')[-1].split(); f = lambda t, d: int(t.replace('□', str(d)))
        ok = [d for d in range(10) if (f(a, d) < f(b, d) if o == '<' else f(a, d) > f(b, d))]
        return pick(len(ok))
    if s == 'Making a number to fit' or s == 'Digit cards':
        cards = re.search(r'카드 ([\d, ]+)', q)[1].replace(' ', '').strip(',').split(',')
        ns = [int(''.join(p)) for p in itertools.permutations(cards) if p[0] != '0']
        if s == 'Making a number to fit':
            a, b = map(int, m(r'(\d+)보다 크고 (\d+)보다 작은').groups()); ns = [n for n in ns if a < n < b]
        return pick(max(ns) if '가장 큰' in q else min(ns))
    if s == 'Reading numbers': return pick(int(re.match(r'\d+', q)[0]))
    if s == 'Writing numbers': return pick(num(q.split('\n')[-1]))
    if s == 'Finding a digit':
        a, p = re.match(r'(\d+)에서 (\S+)의 자리', q).groups(); return pick(digit_at(int(a), place(p)))
    if s == 'Value of a digit':
        a, d = re.match(r'(\d+)에서 숫자 (\d)', q).groups()
        return None if a.count(d) != 1 else pick(int(d) * 10**(len(a) - 1 - a.index(d)))
    if s == 'Finding a number by value':
        d, val = m(r'숫자 (\d)[이가] ' + N + r'[을를]').groups(); val = num(val)
        return {i for i, k in enumerate(v) if k // (val // int(d)) % 10 == int(d)}
    if s in ('Building a number', 'More than ten of a unit', 'Using Korean number units'):
        ps = re.findall(r'([\d만억조]+)[이가] (\d+)개', q); return pick(sum(num(a) * int(b) for a, b in ps)) if ps else None
    if s == 'Counting zeros': return pick(str(num(m(r'‘(.+?)’')[1])).count('0'))
    if s == 'How many times as much':
        a = re.findall(r'(\S+)의 자리 숫자', q); return pick(10**(place(a[0]) - place(a[1])))
    if s == 'Counting money':
        ps = re.findall(r'([\d만]+)원짜리(?: \S+)? (\d+)[장개]', q); return pick(sum(num(a) * int(b) for a, b in ps)) if ps else None
    if s == 'Counting large amounts':
        a = m(r'([\d만억]+)원짜리 \S+ (\d+)장'); return pick(num(a[1]) * int(a[2])) if a else None
    if s == 'Ten times relations':
        a = m(r'(\S+)[은는] (\S+)의 몇 배'); return pick(num(a[1]) // num(a[2])) if a else None
    if s.startswith('Naming with'): return pick(int(re.match(r'\d+', q)[0]))
    if s == 'Changing units':
        a = m(r'(\S+)[은는] (\S+?)[이가] 몇 개'); return pick(num(a[1]) // num(a[2])) if a else None
    if s == 'Number riddles':
        d = {place(p): int(k) for p, k in re.findall(r'(\S+)의 자리 숫자는 (\d)', q)}
        r = m(r'일의 자리 숫자는 만의 자리 숫자의 (\d)배'); r2 = m(r'일의 자리 숫자는 만의 자리 숫자보다 (\d)만큼 더 (\S)')
        if r: d[0] = d[4] * int(r[1])
        elif r2: d[0] = d[4] + int(r2[1]) * (1 if r2[2] == '큰' or r2[2] == '커' else -1)
        return pick(sum(k * 10**p for p, k in d.items())) if len(d) == 5 else None
    if s in ('Finding the next number', 'Finding a missing number', 'Skip counting backward', 'Counting on to 10,000', 'Multiplying by 10 each time'):
        a = [num(k) if k != '□' else None for k in arrow(q)]; i = a.index(None)
        if s.startswith('Multiplying'): return pick(a[i - 1] * 10 if i else a[1] // 10)
        st = next(a[j + 1] - a[j] for j in range(len(a) - 1) if None not in (a[j], a[j + 1]))
        assert all(a[j + 1] - a[j] == st for j in range(len(a) - 1) if None not in (a[j], a[j + 1]))
        return pick(a[i - 1] + st if i else a[1] - st)
    if s == 'Finding the size of the jump':
        a = [num(k) for k in arrow(q)]; return pick(abs(a[1] - a[0]))
    if s == 'Several jumps':
        a = m(N + r'에서 ' + N + r'씩 (\d+)번'); st = num(a[2]) * int(a[3])
        return pick(num(a[1]) - st if '거꾸로' in q else num(a[1]) + st)
    if s == 'Finding the starting number':
        a = m(r'어떤 수에서 ' + N + r'씩 (\d+)번'); e = m(r'더니 ' + N + r'[이가]')
        st = num(a[1]) * int(a[2]); return pick(num(e[1]) + st if '거꾸로' in q else num(e[1]) - st)
    if s == 'Making up 10,000 won':
        ps = re.findall(r'(\d+)원짜리 \S+ (\d+)[장개]', q); return pick(10000 - sum(int(a) * int(b) for a, b in ps)) if ps else None
    if s == 'Making an amount with bills':
        a = m(N + r' ?원을.*?' + N + r' ?원짜리'); return pick(num(a[1]) // num(a[2])) if a else None
    if s == 'Distance to 10,000':
        a = m(r'10000은 (\d+)보다'); b = m(r'(\d+)보다 얼마만큼 더'); a = a or b
        return pick(10000 - int(a[1])) if a else None
    if s == 'Making 10,000 from groups':
        a = m(r'(\d+)[은는] (\d+)[이가] 몇 개'); return pick(int(a[1]) // int(a[2])) if a else None
    if s == 'Groups that make tens of thousands':
        a = m(r'(\d+)[이가] (\d+)개인'); return pick(int(a[1]) * int(a[2])) if a else None
    if s == 'Packing boxes':
        a = m(r'(\d+)[개장권자루]+씩.*?지금 (\d+)\S+ 있.*?(\d+)[개장권자루]+를? ?.*?모으려면'); return pick(int(a[3]) // int(a[1]) - int(a[2])) if a else None
    if s == 'How long it takes to save':
        a = m(r'지금 (\d+)원.*?(\d+)원씩.*?(\d+)원이'); return pick(-(-(int(a[3]) - int(a[1])) // int(a[2]))) if a else None
    if s == 'Saving problems':
        a = m(N + r' ?원이 있.*?' + N + r' ?원씩.*?(\d+)개월'); return pick(num(a[1]) + num(a[2]) * int(a[3])) if a else None
    return None


d = json.load(open(sys.argv[1])); ok = 0; bad = []; unread = collections.defaultdict(list)
for x in d['questions']:
    if not x['lesson'].startswith('4-1-U1-'): continue
    try: r = solve(x)
    except Exception as e: r = None
    if r is None: unread[x['lesson'][-2:] + ' ' + x['skill']['en']].append(x['id'])
    elif r == {x['answer']}: ok += 1
    else: bad.append((x['id'], x['skill']['en'], r, x['answer'], x['question']['ko'], x['choices']['ko']))
print(f'agree {ok}, disagree {len(bad)}, not solved {sum(map(len, unread.values()))}')
for b in bad: print('  DISAGREE', b)
for k, v in unread.items(): print('  not solved', k, len(v), v[:3])
