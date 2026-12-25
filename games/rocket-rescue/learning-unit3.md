# Learning review: Unit 3 design (design-castle.md)

Reviewer: learning-designer, 2026-12-25. **REVISE before coding.** The castle idea and way A are sound. Way B, as the main way to answer, does not yet practise the skill.

This is a review of a written design. Nothing was played, no child was watched. Counts below come from scripts over all 600 questions. The Korean and English tips are new text and need a check by content-writer (and Dan, if he wishes).

| Input | SHA-256 |
|---|---|
| design-castle.md | 466ea31be93cc6d67ef951470eb8638b0a2ee8abe762371184022f2d01474671 |
| /tmp/data/rocket-rescue-grade-4-1.json | 99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e |
| brief.md | d01b8d04f97b5473a224e5432be435a2ae0da00128d0ba617d6c45f842166315 |
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |

Curriculum codes, as given in Dan's lesson file and not checked against the official source here: 4수01-04, 4수01-07, 4수01-08.

Goals. The player will be able to: (1) multiply a three-digit number by a two-digit number as tens plus ones; (2) divide by a two-digit number, correcting a trial quotient; (3) use a remainder correctly and check it.

## 1. Can she win without the skill?

**With four choices, yes.** The marked answer sits at the same size rank inside each skill:

- In 427 questions with number choices, a player who learns one place for each skill (for example "always the second smallest") is right 385 times, 90%.
- Three-digit × two-digit: the answer is the third smallest in 26 of 26. Finding the quotient (Lesson 5): the second smallest in 20 of 20.
- Quotient-and-remainder choices, all 90 (Lessons 3, 4 and 6, with "undoing", "cards" and "finding the mistake"): the answer is always the one that shares its quotient and its remainder with other choices. No dividing is needed.
- Comparing products: taking the one with the largest (or smallest) first number is right 7 times of 9.

Changing the order of the choices does not help. The choices may not be changed, so where a number can be typed, do not show them. The angle slingshot already does this.

**Way A, with changes, no.** A number she sets has no list to eliminate from. Trial and error can end the question but must not earn a star.

## 2. Required changes

| ID | Severity | Change |
|---|---|---|
| LU3-01 | Major | **Type the number (way N).** All 405 questions with `typed_answer` are answered with a number, not four castles: by the throw dials (way A) or on the number pad (way N). Way N uses the same lever and the same picture after the answer. Show the unit (권, cm, 원) beside the box. Accept with or without a comma. Four castles stay for 105 questions only (section 3) |
| LU3-02 | Major | **"Undoing" (Lessons 3 and 4) and "cards" (Lesson 6) go to way A with step 4**, 30 questions, castle hidden (LU3-04). "Finding the mistake" in Lesson 6, 12 questions, too: the castle opens with the wrong number of throws from the question already made and its ice left, and she changes the number |
| LU3-03 | Major | **Too many throws must not show the count.** If throws land one by one and the last bounces, she counts those that landed and has the answer. On a first miss, show one closed bar of the whole amount (throws × blocks, with its number) sticking out past the castle. **Too few:** one closed bar for what came down, the rest with its number, one throw beside it. Do not draw how many more fit |
| LU3-04 | Major | **Never show a number that she must work out first.** Two-step (Lesson 5), undoing and cards: castle in a cloud, with "?" for its blocks (cards: also for the throw). After a first miss say only "one more still fits" or "too many". No amounts, also in the spoken text. The same for the two-step products: do not show the product in the middle |
| LU3-05 | Major | **The spoken text gives the remainder away.** "After a throw what is left" contradicts step 4. When the right quotient leaves a remainder that is asked for, say "얼음이 조금 남았어요. / Some ice is left." with no number. The same in labels for screen readers |
| LU3-06 | Major | **Both dials in Lessons 3 to 6.** A ones dial alone tells her that the quotient has one digit, and she cannot make the most common mistake (210 ÷ 70 = 30). Both dials start empty; the lever wakes when a number is set. 0 in the ones is a real answer in Lessons 5 and 6 (quotients of 20 or 30) |
| LU3-07 | Major | **Count the steps separately** (section 4) |
| LU3-08 | Major | **Sharing is not grouping.** In "420 apples among 70 people" 70 is the number of people, so one throw is not one person's share. Add the line: "한 번 던질 때마다 한 사람에게 1개씩 나누어 줘요. / Each throw gives 1 to every person." Use it when the English question contains "shared equally" or "share them equally" |
| LU3-09 | Minor | **Multiplying builds or counts up; dividing takes away.** For products, show melted blocks adding up: 24,210, then 25,824. Do not count the castle down, and do not show its total before she answers |
| LU3-10 | Minor | Way A hides the choices, so "바르게 계산한 것은 어느 것인가요?" has nothing to choose from. Keep Dan's text and add a coach line: "몇 번 던지면 될까요? / How many throws does it take?" |

## 3. The right way for each skill

A = throw dials. A4 = dials, then the remainder. N = number pad. B = four castles.

| Lesson | Skill (`skill.en`) | Draft | Use |
|---|---|---|---|
| 1 | Hundreds × tens; Three-digit × tens; Using 10 times; Multiplication in real life; Finding a missing number; Cost and change; The greatest number that fits; Two-step multiplication | B | **N** |
| 1, 2 | Estimating a product | B | B |
| 1 | Equal products | B | B |
| 2 | Three-digit × two-digit; Multiplication in real life; Finding the mistake; Cost and change; Undoing a wrong operation; Finding a missing digit | B | **N** |
| 2 | Splitting into tens and ones | B | B for "Which one?" (8), **N** for the box (6) |
| 2, 4, 5 | Comparing products; Comparing quotients | B | B |
| 3, 4, 5, 6 | Dividing exactly (by tens); Finding the quotient; Sharing and grouping problems; Two-step problems | A | A |
| 3, 4, 6 | Quotient and remainder | A4 | A4 |
| 3, 6 | Finding the remainder | A4 | A4 |
| 3, 4, 6 | Thinking about the remainder: "left over" | A4 | A4. Also in Lesson 4 (4 questions); the draft lists only 3 and 6 |
| 3, 4, 6 | Thinking about the remainder: "full boxes", "buses" | B | **N.** What to do with the rest is the skill, so do not let the dials decide it |
| 3, 4, 6 | Checking a division | B | B |
| 3 | Possible remainders | B | **N** for "greatest" (4), B for "cannot be" (4) |
| 3, 4, 6 | Finding the number that was divided | B | **N** |
| 3, 4 | Undoing a wrong operation | B | **A4**, castle hidden |
| 4 | Estimating the quotient | B | **N** |
| 5 | How many digits in the quotient | B | B |
| 5 | Steps in the division; Finding the divisor; Spacing things equally | B | **N** |
| 5 | Multiplication and division (25 × □ = 350) | B | **A**: □ is the number of throws |
| 6 | Finding the mistake | B | **A4**, starts from the wrong throws |
| 6 | Making a division with cards | B | **A4**, castle and throw hidden |

"Thinking about the remainder" is one skill in the data with three kinds. Tell them apart by the English question: "left over", "full boxes", "buses".

Way B keeps weak evidence. In the adult record, list B results separately from A and N results. For mastery use only A and N: 8 of the last 10 at level 2 or 3, first throw, no hint.

## 4. Trial quotients, misses and stars

**Is it right to show what is left after a first miss? Yes,** for a plain division with a trial that is too small. It is what the book does: the rest is still as big as the divisor, so one more fits. She still has to change the quotient and find the new rest. It does make the second try helped, so it cannot count as independent.

**Do steps count as misses?** One shared pair of tries is too hard for A4: a corrected quotient would leave no try for the subtraction, which is another skill.

| What happens | Rule |
|---|---|
| Each step | Two tries of its own: quotient, then remainder. After the second miss in a step, show that step and go on |
| Star, combo | Only if every step is right on the first throw without a hint |
| Quotient asked for, first throw wrong, second right | Counts as a miss, no star, goes to the review list, as in the other lessons. Words: "몫을 고쳤어요! / You fixed the quotient!" |
| Only the remainder asked for, quotient corrected once | Counts as **helped**, like a hint: no star, not a miss, not on the review list if the remainder is right |
| Same, but the quotient had to be shown | Goes to the review list |
| Remainder wrong once | Miss. The quotient stays |
| Record | Keep `quotientFirst` and `remainderFirst` apart, on the device, with question id, skill, tries, hint. No personal data |

For "Finding the mistake" in Lesson 6 the first throw is the one she sends, not the one already made.

## 5. Tips after a first miss

How to use the table:
- `x` is her number, `y` the answer. Division: `D ÷ d = q` rest `r`. Product: `a × b`; `b10` and `b1` are the tens and ones digits of `b`.
- Work the numbers out from the question. Do not compare with the position of a choice.
- Take the first row that fits. **If two rows with different tips fit the same number, use the skill's "anything else" tip.** Do not guess at a mistake.
- "Seen in" = wrong choices that this row explains. Typed numbers outside the choices follow the same rules.
- A tip never says too big or too small, except in way A, where the throw itself shows it.

### Multiplying (Lessons 1 and 2)
| ID | Skill | Rule | Mistake | 한국어 | English |
|---|---|---|---|---|---|
| M1 | Hundreds × tens; Three-digit × tens; real life; two-step | `x*10 == y` or `x*100 == y`; for typed numbers also `x == y*10` | Zeros lost or added; 30 taken as 3. Seen in every one of these in Lesson 1 | 0을 빼고 먼저 곱해요. 그다음 빼 둔 0을 모두 세어 붙여 봐요. | Multiply without the zeros first. Then count all the zeros you left out and put them back. |
| M2 | Using 10 times | `x == known product` | No 10 times | 곱하는 수가 10배가 되었어요. 그럼 곱도 어떻게 될까요? | The number you multiply by is 10 times as big. So what happens to the product? |
| M3 | Using 10 times | `x == known product + 10` | Adds 10 instead of 10 times | 10을 더하는 것과 10배를 하는 것은 달라요. | Adding 10 and making it 10 times as big are not the same. |
| M4 | Using 10 times | `x == known product * 100` | One zero too many | 몇 배가 되었는지 다시 보고, 0을 몇 개 붙일지 정해요. | Look again at how many times as big it is. Then decide how many zeros to add. |
| M5 | Three-digit × two-digit; Finding the mistake (2) | `x == a*b10 + a*b1` | Tens digit used as ones. One wrong choice in all 35 | 십의 자리 숫자는 몇 묶음일까요, 몇십 묶음일까요? | Does the tens digit mean that many groups, or that many tens of groups? |
| M6 | Finding the mistake (2) | `x == 10*(a*b10 + a*b1)` | Puts a 0 on the whole sum | 0은 두 줄 가운데 한 줄에만 필요해요. 어느 줄일까요? | Only one of the two rows needs the 0. Which row? |
| M7 | All products except two-step | `abs(x-y) == a` (a = size of one group) or `10*a` | One group, or ten groups, too many or too few | 몇 묶음인지 다시 세어 봐요. 몇십 묶음과 몇 묶음으로 나누어 곱해요. | Count the groups again. Split them into tens and ones, then multiply each part. |
| M8 | All products | `abs(x-y)` is 10, 100 or 1,000 | Carrying slip | 받아올림한 수를 빠뜨리지 않았는지 자리마다 살펴봐요. | Check each place. Did you add every number you carried? |
| M9 | Splitting, "Which one?" | Choice is `a × b10` | Leaves off the 0 of the tens | 십의 자리 숫자가 나타내는 수를 그대로 써 봐요. | Write the full value of the tens digit. |
| M10 | Splitting, "Which one?" | Choice is `a × b` | Takes the whole number again | 이미 곱한 부분이 있어요. 남은 부분만 찾아요. | One part is already multiplied. Find only the part that is left. |
| M11 | Splitting, anything else | | | 곱하는 수를 몇십과 몇으로 갈라 봐요. | Split the number you multiply by into tens and ones. |
| M12 | Estimating a product | `x*10 == y` or `x == y*10` | Zeros | 두 수를 어림한 다음, 0의 개수를 다시 세어 봐요. | Round both numbers. Then count the zeros again. |
| M13 | Estimating, anything else | | Rounded to the wrong hundred or ten | 앞의 수는 어느 몇백에, 뒤의 수는 어느 몇십에 더 가까울까요? | Which hundred is the first number closer to? Which ten is the second closer to? |
| M14 | Equal products | One factor is a tenth, the other is the same | Counts only the digits | 숫자의 곱도 같고 0의 개수도 같아야 해요. | The product of the digits must match, and so must the number of zeros. |
| M15 | Equal products, anything else | | Only one factor matches | 0을 뺀 숫자끼리 곱해서 비교해 봐요. | Leave out the zeros, multiply the digits, and compare. |
| M16 | Finding a missing number | `x*10 == y` or `x == y*10` | Zeros | 구한 수를 상자에 넣고 곱해 봐요. 0의 개수가 맞나요? | Put your number in the box and multiply. Is the number of zeros right? |
| M17 | Missing number, anything else; Finding a missing digit, anything else | | Not checked | 구한 수를 상자에 넣고 끝까지 곱해서 확인해요. | Put your number in the box and multiply it out to check. |
| M18 | Missing digit, box in the ones place | Any miss | Tries at random | 곱의 일의 자리를 봐요. 상자에 어떤 숫자가 들어가야 그 숫자가 나올까요? | Look at the ones digit of the product. Which digit in the box can make it? |
| M19 | The greatest number that fits | Any miss | Does not test the next one | 고른 숫자와 바로 다음 숫자를 둘 다 넣어 봐요. | Try your digit and the next one after it. |
| M20 | Cost and change | `x == cost` | Stops at the cost | 물건값을 구했어요. 거스름돈은 어떻게 구할까요? | You found the cost. How do you get the change? |
| M21 | Cost and change | `abs(x-y) == price` | One item too many or too few | 산 물건의 개수를 다시 보고 물건값을 구해요. | Check how many things were bought. Then find the cost. |
| M22 | Cost and change, anything else | | Borrowing slip | 받아내림을 조심해서, 낸 돈에서 물건값을 빼요. | Take the cost away from the money paid. Be careful when you borrow. |
| M23 | Two-step multiplication | `x == things in a bag * boxes` | Skips the bags | 상자 한 개에 봉지가 여러 개 있어요. 상자 한 개에 든 것부터 구해요. | Each box has several bags. First find how many are in one box. |
| M24 | Two-step, anything else (after M1) | | One box off, or a step missing | 상자 한 개에 몇 개인지 구하고, 그다음 상자 수를 곱해요. | Find how many are in one box. Then multiply by the number of boxes. |
| M25 | Undoing (2) | `x == wrong result * m` | Uses the wrong result as the number | 그 수는 잘못 계산한 결과예요. 처음 수부터 찾아요. | That number came from the mistake. Find the first number. |
| M26 | Undoing (2, 3, 4) | Undone in the wrong direction (first number taken as result + m after adding, or − m after subtracting) | Same operation twice | 더했으면 빼고, 뺐으면 더해서 처음 수로 돌아가요. | If it was added, take it away. If it was taken away, add it back. |
| M27 | Comparing products | Picked the pair with the largest first number (smallest, if the smallest is asked) and it is wrong | Looks at one factor | 앞의 수만 보지 말고 두 수를 모두 어림해서 곱해 봐요. | Do not look only at the first number. Round both numbers and multiply. |
| M28 | Comparing products, anything else | | | 네 곱을 어림한 다음, 비슷한 것끼리 정확히 계산해요. | Estimate all four products. Then work out the close ones exactly. |
| M29 | Any product, anything else | | | 몇십을 곱한 것과 몇을 곱한 것을 따로 구해서 더해요. | Multiply by the tens and by the ones. Then add the two. |

In Lesson 1 there are no ones to multiply by. There, "anything else" (and M7) uses M1's text.

### Dividing (Lessons 3 to 6)
| ID | Skill | Rule | Mistake | 한국어 | English |
|---|---|---|---|---|---|
| D1 | Every quotient; Estimating the quotient | `x == q*10` | 0 kept in the quotient. In every Lesson 3 to 5 set of plain quotients | 몫에 나누는 수를 곱해 봐요. 나누려는 수와 비슷한가요? | Multiply your quotient by the number you divide by. Is it close to the number you started with? |
| D2 | Every quotient | `x*10 == q` | Ones place left empty (20 written as 2) | 일의 자리에 몫이 없으면 그 자리에 무엇을 써야 할까요? | If nothing goes in the ones place of the quotient, what do you write there? |
| D3 | Way A, too few | `x < q` | Trial too small. `q−1` with `r+d` in all 48 "Quotient and remainder" questions | 남은 얼음과 한 번에 녹는 얼음을 비교해 봐요. 더 던질 수 있어요. | Compare the ice that is left with one throw. You can throw again. |
| D4 | Way A, too many | `x > q` | Trial too big | 얼음이 모자라요. 몫을 줄여 봐요. | There is not enough ice. Make the quotient smaller. |
| D5 | Remainder step; "left over" | `x == q` | Gives the quotient | 그 수는 던진 횟수예요. 남은 얼음은 몇 개일까요? | That is how many throws you made. How many blocks are left? |
| D6 | Remainder step; "left over" | `x >= d` | Stops too early | 나머지는 나누는 수보다 작아야 해요. | The remainder must be smaller than the number you divide by. |
| D7 | Remainder step; "left over" | `x == d - r` | How many are missing for one more | 그 수는 한 번 더 던지려면 모자라는 수예요. 지금 남은 수를 구해요. | That is how many you still need for one more throw. Find how many are left now. |
| D8 | Remainder step, anything else (`±1`, `±10`) | | Subtraction slip | 녹은 얼음의 수를 구하고, 처음 수에서 빼요. 받아내림도 살펴봐요. | Find how many blocks melted. Take that away from the number you started with. Check your borrowing. |
| D9 | Checking a division | Has "−" | Takes the rest away | 남은 것을 다시 돌려놓으려면 더할까요, 뺄까요? | To put the leftover back, do you add or take away? |
| D10 | Checking | Quotient and remainder swapped | Mixes up their jobs | 나누는 수에 곱하는 것은 몫일까요, 나머지일까요? | Which one do you multiply by the divisor: the quotient or the remainder? |
| D11 | Checking | Quotient + 1 | Uses another quotient | 나눗셈식의 몫을 다시 찾아 봐요. | Look for the quotient in the division again. |
| D12 | Possible remainders | Any miss | `r = d` or bigger allowed; or too small a rest taken as the greatest | 남은 것이 나누는 수만큼 있으면 한 묶음을 더 만들 수 있어요. | If what is left is as big as the divisor, you can make one more group. |
| D13 | Full boxes | `x == r` | Gives what is left over | 그 수는 남은 개수예요. 가득 찬 상자를 세어요. | That is how many are left over. Count the full boxes. |
| D14 | Full boxes | `x == q+1` | Counts the box that is not full | 마지막 상자도 가득 찼나요? | Is the last box full too? |
| D15 | Buses | `x == q` | Forgets the people left | 버스에 못 탄 사람이 있나요? | Is anyone left without a seat? |
| D16 | Buses | `x == r` | Gives the people left | 그 수는 남은 사람 수예요. 필요한 버스를 세어요. | That is how many people are left. Count the buses you need. |
| D17 | Boxes, buses, anything else | | | 몫과 나머지를 구하고, 문제에서 무엇을 묻는지 다시 읽어요. | Find the quotient and the remainder. Then read again what is asked. |
| D18 | Number divided, "smallest" | Any miss | Adds or takes 1, or gives the greatest | 가장 작은 수가 되려면 나머지가 얼마여야 할까요? | To make the number as small as possible, what must the remainder be? |
| D19 | Number divided, "greatest" | `x == d*(q+1)` | One more group | 그 수를 나누어 봐요. 몫이 그대로인가요? | Divide your number to check. Is the quotient still the same? |
| D20 | Number divided, "greatest", anything else | | Rest 0, or one below the greatest | 이 나눗셈에서 가장 큰 나머지는 얼마일까요? | What is the greatest remainder this division can have? |
| D21 | Number divided, rest given | `x == d*q` | Forgets the rest | 남아 있던 것도 다시 더해요. | Add back what was left over too. |
| D22 | Number divided, rest given | `x == d*r + q` | Swapped | See D10 | See D10 |
| D23 | Number divided, rest given, anything else | | One group too many | 나누는 수와 몫을 곱한 다음, 나머지를 더해요. | Multiply the divisor by the quotient. Then add the remainder. |
| D24 | Undoing (3, 4), any quotient miss not caught by M26 | | Divides the wrong number, or trial off | 처음 수를 바르게 찾았나요? 찾은 수로 나누어 봐요. | Did you find the first number? Divide that number. |
| D25 | Estimating the quotient, anything else | | Trial off | 어림한 두 수로 나누어 봐요. 0을 빼고 생각하면 쉬워요. | Divide the two rounded numbers. It is easier if you leave out the zeros. |
| D26 | Comparing quotients | Picked the largest number to be divided (smallest, if the smallest is asked) and it is wrong | Looks at one number | 나누는 수도 함께 봐요. 몇 번 들어가는지 어림해요. | Look at the divisor too. Estimate how many times it goes in. |
| D27 | Comparing quotients, anything else | | | 네 몫을 어림한 다음, 비슷한 것끼리 정확히 계산해요. | Estimate all four quotients. Then work out the close ones exactly. |
| D28 | How many digits | Any miss | Looks at the size of the first number | 나누는 수의 10배와 나누려는 수를 비교해 봐요. | Compare 10 times the divisor with the number being divided. |
| D29 | Steps in the division | `x == floor(y/10)` | Ones digit not brought down | 일의 자리 숫자도 내려 썼나요? | Did you bring down the ones digit too? |
| D30 | Steps, anything else | `±10` | Subtraction slip | 자리를 맞추어 빼고, 받아내림을 살펴봐요. | Line up the places, take away, and check your borrowing. |
| D31 | Multiplication and division; Finding the divisor | Any miss (way N) | Not checked | 곱셈과 나눗셈은 서로 거꾸로예요. 구한 수를 상자에 넣고 확인해요. | Multiplication and division undo each other. Put your number in the box and check. |
| D32 | Spacing, road | `x == y-1` | Counts gaps | 그 수는 사이의 수예요. 길의 처음과 끝을 생각해 봐요. | That is the number of gaps. Think about the start and the end of the road. |
| D33 | Spacing, lake | `x == y+1` | Adds a start that a ring does not have | 둥근 길에는 처음과 끝이 따로 있을까요? | Does a round path have a separate start and end? |
| D34 | Spacing, anything else | | | 사이의 수를 먼저 구하고, 작은 그림으로 확인해요. | Find the number of gaps first. Then check with a small drawing. |
| D35 | Sharing and Two-step (5), castle hidden, after "too many" or "one more fits" | | Total wrong | 모두 몇 개인지 먼저 구했나요? | Did you find how many there are in all first? |
| D36 | Finding the mistake (6) | Quotient kept as in the question | Fixes only the rest | 남은 수와 나누는 수를 비교해 봐요. | Compare what is left with the number you divide by. |
| D37 | Finding the mistake (6), remainder step | `x ==` the wrong remainder in the question | Fixes only the quotient | 몫이 바뀌면 남는 수도 바뀌어요. 다시 빼 봐요. | When the quotient changes, what is left changes too. Subtract again. |
| D38 | Cards (6) | Any quotient miss | Cards in the wrong places | 가장 큰 수는 큰 숫자부터, 가장 작은 수는 작은 숫자부터 높은 자리에 놓아요. | For the greatest number, put big digits first. For the smallest, put small digits first. |

Order in way A: D1, D2, then D3 or D4. For hidden castles say the "one more fits" or "too many" words first, then D35, D24 or D38 (M26 where it fits). For sharing problems D35 is only for the two-step ones, where a total has to be found.

The remainder rule for D7 needs `d - r != q`; otherwise two rows fit and D8 is used. D6 comes before D8 but D5 comes before D6 only when `q < d`; otherwise use D8.

## 6. Pictures after the answer

| Picture | Verdict | Do this |
|---|---|---|
| Castle comes down for a **product** | Misleading: looks like taking away | Count melted blocks up (LU3-09) |
| "One big basket marked × 10" for the tens | Misleading for 30 throws | One basket for each ten: three baskets for 30 |
| Equal slices for **sharing** | Misleading without words | Add the line in LU3-08 |
| Slices for quotients above about 12 | Unreadable at 320 px; cards go up to 63 | One wide slice for each ten throws, thin ones for the ones |
| Remainder at least 4 px | Can look as big as a slice | Keep it always visibly smaller than one slice; write both numbers |
| Boxes for strings, pages, jumps and trains | Misleading | Plain bar with the unit from the question |
| Road and lake with every tree | Too small above about 12 | First two and last two, the middle broken with "…", number of gaps written. Road: a tree at both ends. Lake: closed ring |
| Estimate line | Good | Show the exact product or quotient beside it, marked "정확한 값 / exact". An estimate is not the answer to the division |
| Comparing quotients | Good for whole quotients | Write the remainder where there is one; make the bar as long as the whole quotient |
| Cards, then slices | Slices unnecessary | Cards move into the two places, then the written division |
| Undoing | Castle unnecessary for Lesson 2 | Two arrows: back to the first number, then the right operation |
| Missing number, change, two-step | Extra castle unnecessary | Keep only the number in the box, the bar, or the two steps |
| Rows × 10, area split in two, "6 means 60", the rest growing to one more slice, slices put back for checking, ten throws tried first | Good | Keep. These show the reason, not only the result |

One picture for each question, and the written step under it matching Dan's explanation. She can keep it on the screen as long as she likes: the 3 seconds are for the movement only.

## 7. Checks for the developer

1. For all 600 questions: the way chosen, the parsed numbers, and the answer worked out from them agree with the marked answer.
2. Every wrong choice of an A, A4 or N question, sent as her number, gives a tip from section 5, and no tip contains a digit from the answer other than "0", "10" and "1".
3. No text, label or picture contains the asked number, or a hidden middle number, before the answer or the second miss.
4. "Always the second smallest", "always the shared pair" and random numbers earn no more than about 2 stars of 10 in simulated flights that have at most two B questions. Report A/N and B stars separately.
5. A4: quotient wrong once, right, remainder wrong once, right: finishes with no star, on the review list, both facts recorded.

Next: main conversation updates design-castle.md, then the accessibility design review of the changed design.
