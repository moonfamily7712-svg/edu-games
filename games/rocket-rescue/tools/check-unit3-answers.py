"""Works out the 600 answers of Unit 3 (multiplying and dividing) from the words of each question and compares them with the marked ones.
Independent of the game and of the explanations. Exactly one choice may be right. Usage: python3 -I check-unit3-answers.py <lesson file>"""
import itertools
import json
import re
import sys


def ints(text):
    return [int(n.replace(',', '')) for n in re.findall(r'\d[\d,]*\d|\d', text)]


def nearest(n, step):
    return (n + step // 2) // step * step


def value(expression):
    """ "536 × 64" or "344 ÷ 43" (whole quotient) """
    a, b = ints(expression)
    return a * b if '×' in expression else a // b


def is_number(want):
    return lambda choice: ints(choice) == [want]


def is_division(a, b):
    return lambda choice: ints(choice) == list(divmod(a, b))


def checks(a, b, q, r):
    def good(choice):
        left, right = choice.split('=')
        return ints(right) == [a] and re.fullmatch(r'\d+ × \d+ [+-] \d+', left.strip().replace(',', '')) and \
            ints(left)[0] == b and ints(left)[1] == q and ints(left)[2] == r and '+' in left
    return good


def boxed(line, digit):
    """the line with the box filled in, true or not; "□0 < 14,810" as well"""
    left, sign, right = re.fullmatch(r'(.*?) (=|<) (.*)', line.replace('□', str(digit))).groups()
    def work(side):
        total = 0
        for part in side.split(' + '):
            n = ints(part)
            total += n[0] * n[1] if '×' in part else n[0] // n[1] if '÷' in part and n[0] % n[1] == 0 else -1 if '÷' in part else n[0]
        return total
    return work(left) == work(right) if sign == '=' else work(left) < work(right)


def solve(text, choices):
    """a test that tells of each choice whether it is right"""
    n, has = ints(text), lambda *words: all(w in text for w in words)
    if has('goes in the box') or has('fits in the box'):
        line = text.split('\n')[1]
        fits = lambda c: boxed(line, ints(c)[0])
        if has('greatest digit'):
            best = max(d for d in range(1, 10) if boxed(line, d))
            return is_number(best)
        return fits
    if has('Which has the same product'):
        return lambda c: value(c) == n[0] * n[1]
    if has('quotient is the') or has('product is the'):
        pick = max if 'greatest' in text else min
        listed = [value(e) for e in text.split('\n')[1].split(' / ')]
        assert len(set(listed)) == 4 and sorted(listed) == sorted(value(c) for c in choices)
        return lambda c: value(c) == pick(listed)
    if has('-digit quotient?'):
        digits = 2 if 'two-digit' in text else 1
        return lambda c: len(str(value(c))) == digits
    if has('Estimate', '×'):
        want = nearest(n[0], 100) * nearest(n[1], 10)
        assert min(choices, key=lambda c: abs(ints(c)[0] - n[0] * n[1])) == next(c for c in choices if ints(c) == [want])
        return is_number(want)
    if has('Estimate', '÷'):
        a, b, a2, near, b2, tens = n
        assert (a, b) == (a2, b2) and tens == nearest(b, 10) and near % tens == 0 and abs(near - a) <= 10, text
        return is_number(near // tens)
    if has('worked out', 'like this'):
        return is_number(n[0] * n[1])
    if has('one more product'):
        a, b, _, part = n
        return lambda c: ints(c) in ([a, b - part], [b - part, a]) if part < b else False
    if has('Which equation checks'):
        a, b, q, r = n
        assert divmod(a, b) == (q, r)
        return checks(a, b, q, r)
    if has('greatest possible remainder'):
        return is_number(n[0] - 1)
    if has('cannot be the remainder'):
        return lambda c: ints(c)[0] >= n[0]
    if has('should have been'):
        by, by2, given = n
        assert by == by2
        number = given + by if 'was subtracted' in text else given - by
        return is_number(number * by) if 'been multiplied' in text else is_division(number, by)
    if has('That is wrong. Which is correct'):
        assert divmod(n[0], n[1]) != (n[2], n[3])
        return is_division(n[0], n[1])
    if has('Use the cards'):
        cards = n[:5]
        small = 'smallest three-digit' in text
        three = [p for p in itertools.permutations(range(5), 3) if cards[p[0]]]
        number = lambda p: int(''.join(str(cards[i]) for i in p))
        top = (min if small else max)(three, key=number)
        two = [p for p in itertools.permutations([i for i in range(5) if i not in top], 2) if cards[p[0]]]
        under = (max if small else min)(two, key=number)
        return is_division(number(top), number(under))
    if has('Which is correct for'):
        return is_division(n[0], n[1])
    if has('smallest whole number that gives'):
        return is_number(n[0] * n[1])
    if has('greatest whole number that gives'):
        return is_number(n[0] * n[1] + n[1] - 1)
    if has('A number divided by', 'gives'):
        return is_number(n[0] * n[1] + n[2])
    if has('change is there'):
        return is_number(n[2] - n[0] * n[1])
    if has('Each bag has', 'each box has'):
        return is_number(n[0] * n[1] * n[2])
    if has('people share them equally'):
        assert n[0] * n[1] % n[2] == 0
        return is_number(n[0] * n[1] // n[2])
    if has('along one side of a straight'):
        assert n[1] % n[0] == 0
        return is_number(n[1] // n[0] + 1)
    if has('around a round lake'):
        assert n[1] % n[0] == 0
        return is_number(n[1] // n[0])
    if has('are left over') or has('What is the remainder'):
        return is_number(n[0] % n[1])
    if has('full boxes'):
        return is_number(n[0] // n[1])
    if has('buses'):
        return is_number(-(-n[0] // n[1]))
    if has('pages a day'):
        assert n[1] % n[0] == 0
        return is_number(n[1] // n[0])
    if has('shared equally among') or has('is cut into'):
        assert n[0] % n[1] == 0
        return is_number(n[0] // n[1])
    if has('Take', 'What is left'):
        a, b, b2, tens, part, a2 = n
        assert (a, b) == (a2, b2) and b * tens == part
        return is_number(a - part)
    if has('Ignore the remainder'):
        return is_number(n[0] // n[1])
    if has('What is the quotient'):
        assert n[0] % n[1] == 0
        return is_number(n[0] // n[1])
    if re.search(r'What is [\d,]+ × [\d,]+\?', text):
        if len(n) == 5:
            assert n[0] * n[1] == n[2]
        return is_number(n[-2] * n[-1])
    if '×' not in text and '÷' not in text and len(n) == 2:  # each box holds, every day, strings, trains
        return is_number(n[0] * n[1])
    raise ValueError('no rule for: ' + text)


def main():
    data = json.load(open(sys.argv[1], encoding='utf8'))
    bad, seen = [], 0
    for q in data['questions']:
        if not q['lesson'].startswith('4-1-U3'):
            continue
        seen += 1
        text, choices = q['question']['en'], q['choices']['en']
        try:
            good = solve(text, choices)
            right = [i for i, c in enumerate(choices) if good(c)]
        except Exception as e:  # a question whose own numbers do not hold together is reported, not skipped
            bad.append(f"{q['id']}: {type(e).__name__} {e} | {text}")
            continue
        if right != [q['answer']]:
            bad.append(f"{q['id']}: marked {choices[q['answer']]}, found {[choices[i] for i in right]} | {text}")
        ko, en = [set(ints(q['question'][l])) for l in ('ko', 'en')]  # both languages ask about the same numbers
        if ko != en:
            bad.append(f"{q['id']}: numbers differ: {ko} / {en}")
        if [ints(c) for c in q['choices']['ko']] != [ints(c) for c in choices]:
            bad.append(f"{q['id']}: choices differ {q['choices']}")
    print('\n'.join(bad))
    print(f'{seen - len({b.split(":")[0] for b in bad})}/{seen} agree')
    sys.exit(1 if bad else 0)


main()
