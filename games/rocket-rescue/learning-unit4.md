# Learning design: Unit 4, moving figures (design-dock.md)

Learning-designer, 2026-12-26. **REVISE before coding.** The Star Dock idea is sound: the move in the question is the move on screen. But the draft shows the answer after a first miss (LU4-01), and it turns and flips figures in a way that does not land on Dan's pictures (LU4-03).

This is a review of a written design. Nothing was played and no child was watched. Counts come from scripts over all 500 questions, using the functions of `tools/check-unit4-answers.py`. The answers were not checked again. The Korean and English tips are new text and need a check by content-writer.

| Input | SHA-256 |
|---|---|
| design-dock.md | de339139b3bbf1f7ac59091f8da25e558f88392495933ef3bbf2e7ed9184b312 |
| learning-unit3.md | 04b3f1928a30e63b3abe53453ae53b94bfb8a4338ff4fe0cd8e9ed11a2d28b6f |
| tools/check-unit4-answers.py | 954fc5dbebe6e58f7ec0228ad8f72180c078ed11c6978076491ff0d4557cc112 |
| /tmp/data/rocket-rescue-grade-4-1.json | 99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e |
| brief.md | d01b8d04f97b5473a224e5432be435a2ae0da00128d0ba617d6c45f842166315 |
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |

Player: one 3rd grader working in the Grade 4-1 book. She needs left, right, up, down, 90° and 180°, and division with a remainder (Lesson 5).

Curriculum codes in Dan's file: 4수03-05 (Lesson 1) and 4수03-04 (Lessons 2 to 5). **Unverified:** a web search on 2026-12-26 gave no official text that could be read.

## 1. Goals and misconceptions

Evidence for every goal: 8 of her last 10 level 2 or 3 questions of the lesson right on the first try, without a hint. Section 3 says which skills count.

| Lesson | The player will be able to… | What Dan's wrong choices stand for (number of wrong choices) |
|---|---|---|
| 1 Moving a point | give the direction and the number of spaces of a move on a grid, and put a point where a given move takes it | One direction reversed (83); one space off, often from counting the starting point as 1 (93); the whole move reversed (38); opposite moves added (13); only one of the two parts multiplied (10); one repeat too many or too few (20); right number, wrong axis (16); the two numbers swapped (5) |
| 2 Sliding | say how far and which way a figure slid by following one corner, and say that its shape stays the same | Counts the gap instead of a corner (39); slides the wrong way, in one or both directions (73); treats a slide as a flip or turn (36 pictures); adds when it should subtract, or the reverse (24); stops after one round (10) |
| 3 Flipping | pick or name the result of a flip, and say which sides swap | Turns instead of flips (83 pictures); swaps the wrong pair of sides (32 pictures, 10 moves); does not flip at all (24 pictures); odd and even numbers of flips mixed up (5); on cards, also reverses the order of the digits |
| 4 Turning | pick or name the result of turning by 90° steps, clockwise or counterclockwise | Flips instead of turns (66 pictures); turns the wrong way (20 pictures, 8 moves); turns by the wrong amount (38 pictures, 18 moves); does not turn at all (29 pictures); on cards, turns the digits but keeps their order |
| 5 Patterns | name the move that makes a pattern, and use where the first shape returns to find a missing or far-off shape | Flip taken for a turn, or the reverse (28); repeats the shape on the left (22); remainder 0 taken as "the 1st shape" (10); forgets to count the first shape (7) |

## 2. The way for each skill

**Can the choices be beaten without the skill?** "Middle choice" means the choice that shares most directions and numbers with the other three. A tie counts as a share. Guessing gives 25%.

**Can every answer be entered? Yes, all 500.**
- **M (122):** every answer has a direction and a whole number from 1 to 40. No answer or choice is "back at the start" or 0. The checker allows for such an answer, but none exists. The ten answers of "Finding the missing move" (L1-081 to 090) leave one line empty.
- **P (28):** every answer lies on the 11 × 8 grid.
- **N (66):** whole numbers from 2 to 1,571.
- **D (159):** four different pictures, and exactly one fits.

| L | Skill (`skill.en`) | Level, count | Way | Lines | Do the choices give the answer away? | Why this way |
|---|---|---|---|---|---|---|
| 1 | Finding where the point lands | 1, 14 | **P**, any grid point | – | **Yes:** middle point 11.6 of 14 | She has to count the spaces herself |
| 1 | Describing a move | 1, 14 | M | 2 | **Partly:** all four show the right two numbers, 14 of 14 | Counting is half of the skill |
| 1 | Moving in one direction | 1, 12 | M | 1 | **Yes:** middle choice 12 of 12 | |
| 1 | Finding the starting point | 2, 14 | **P**, any grid point | – | **Yes:** middle point 12.5 of 14 | She has to go backward |
| 1 | Several moves | 2, 13 | M | 2 | **Yes:** 13 of 13, the choice whose two parts both appear in another choice | |
| 1 | How far along the lines | 2, 13 | N, cm | – | **Yes:** second smallest 13 of 13 | |
| 1 | Finding the missing move | 3, 10 | M | **2**, one may stay empty | **Yes:** middle choice 10 of 10 | One line would tell her that only one direction is left. Two let her enter the whole way from ㉠, a real mistake |
| 1 | Repeating a move | 3, 10 | M | 2 | **Yes:** 10 of 10, of the two choices with the same first number, the one with the larger second number | |
| 2 | Finding the figure after a slide | 1, 12 | D | – | No | Finding the same picture is the skill |
| 2 | How far did it slide? | 1, 16 | M | 1 | **Yes:** middle choice 16 of 16 | Lets her enter the gap |
| 2 | What a slide does | 1, 12 | B | – | No, but the same 12 sentences return | Words |
| 2 | Sliding twice | 2, 14 | M | 1 | **Yes:** middle choice 14 of 14 | |
| 2 | Sliding back | 2, 13 | M | 1 | **Partly:** the number is the same in all four, 13 of 13. The question gives it too | Only the direction is tested, in any way of answering |
| 2 | How far a corner moves | 2, 13 | N, cm | – | **Yes:** second largest 12 of 13 (not L2-075) | |
| 2 | Repeating slides | 3, 10 | M | 1 | **Yes:** middle choice 10 of 10 | |
| 2 | Sliding across and then up or down | 3, 10 | M | 2 | **Partly:** always one of two choices | |
| 3 | Finding the flipped figure | 1, 22 | D | – | No | The skill is to picture the result |
| 3 | What a flip does | 1, 6 | B | – | No | Words |
| 3 | Flipping arrows | 1, 12 | B | – | No: all four directions, or all four corners | Arrow pictures on the buttons |
| 3 | Flipping several times | 2, 14 | D | – | **Partly:** the starting picture is right 9 of 14 | |
| 3 | Finding the figure before the flip | 2, 12 | D | – | No | |
| 3 | Flipping digits | 2, 14 | D, digits as pads | – | **Partly:** the only 0, 3 or 8 is right 14 of 14, whichever flip is asked | Her digit can really flip |
| 3 | Flipping a number card | 3, 10 | N | – | **Partly:** smallest 6 of 10 | All seven differences are 300 or 3 |
| 3 | Which flip was it? | 3, 10 | E | – | **Yes, down to two:** the two "2 times" choices both change nothing and are never right, 10 of 10 | Weak evidence, see section 3 |
| 4 | Finding the turned figure | 1, 24 | D | – | No | |
| 4 | Turning arrows | 1, 8 | B | – | No | |
| 4 | Turns that match | 1, 8 | B | – | No. The same number of degrees is right in 4 of 8 | |
| 4 | Turning several times | 2, 14 | D | – | No: the starting picture is right 5 of 14 | |
| 4 | Which turn was it? | 2, 13 | E | – | **Down to three:** 360° is never right, 13 of 13 | |
| 4 | Finding the figure before the turn | 2, 13 | D | – | No | |
| 4 | Turning a number card | 3, 14 | N | – | No fixed place in order of size | `typed_answer` exists |
| 4 | Turns on a clock | 3, 6 | N, 1 to 12 | – | No fixed place, but the choices show steps of three numbers | "90° is 3 numbers" is the skill |
| 5 | How the pattern was made | 1, 22 | E | – | No | |
| 5 | Finding the next shape | 1, 18 | D | – | Not the choices, but **the question does:** the answer is a copy of shape 1 in 18 of 18 | Practice only, see section 3 |
| 5 | Finding the missing shape | 2, 16 | D | – | No: shape 1 is right 7 of 16 | The gap is in place 2, 3, 4 or 5 |
| 5 | Shapes that repeat | 2, 12 | B, the four dock lights | – | No. "The 4th" is right 7 of 12 | |
| 5 | Describing patterns | 2, 12 | B | – | No, but the same 12 sentences return | Words |
| 5 | Predicting a shape far along | 3, 10 | B, the four dock lights | – | No | |
| 5 | Counting matching shapes | 3, 10 | N, 개 | – | **Yes:** second smallest 10 of 10 | |

Totals: P 28, M 122 (75 with one line, 47 with two), N 66, D 159, E 45, B 80.

**The panel**
- Two lines: the first has only left and right, the second only up and down. One line: all four arrows.
- Nothing is chosen at the start. The lever wakes when one line has an arrow and a number and no line is half filled. Empty and 0 mean the same.
- The unit stands beside the number: cm when the question says cm, otherwise 칸 / spaces.
- The lines are fixed for each skill, never for each question. In "Finding the missing move" the coach line says: "필요한 줄만 채워요. / Fill only the lines you need."

**A coach line** goes under Dan's text wherever his choices are hidden: "방향과 수를 넣어요. / Enter the direction and the number." It is needed most in 16 questions whose English asks only "How far…?" although the answer needs a direction: L1-033, 035, 037 to 040, and 091 to 100.

**One question for Dan.** The guide in his file says: "When it is null the choices must be shown." `typed_answer` is null for all of P and M and for the clock: 156 questions. Hiding those choices needs his yes. Without it, use his four points and four buttons, and do not count these skills as evidence. In either case show his four choices, with the right one marked, beside the explanation.

## 3. Tries, steps and stars

| Topic | Rule |
|---|---|
| Tries | Two for every question. The panel is one answer: both lines are sent together |
| Steps | None. A number card with a sum or difference is one answer. Tip C1 catches the child who stops at the new number |
| First miss | Her entry stays and can be changed. Never say which line is wrong or right |
| Second miss | The right move plays, then Dan's explanation and his four choices |
| Star, combo | Only for a right first try without a hint |
| Right second try, or a hint used | No star. A miss goes to the review list; a hint alone does not |
| Hint button | Gives the skill's "anything else" tip from section 4, before any try. It never shows a picture of the move |
| Same direction, other words | E and B are marked by Dan's answer only. No other choice is also right |

**What counts as evidence of the goal**
- **Counts:** all P, M and N skills, all D skills except "Finding the next shape", and "Which turn was it?".
- **Listed apart, does not count:** all B skills, "Finding the next shape" (always shape 1) and "Which flip was it?" (one of two).
- "How the pattern was made" is level 1, so it is outside the 8 of 10.
- In Lesson 5 this leaves "Finding the missing shape" and "Counting matching shapes", 26 questions. That is enough, but it takes several flights.
- All 22 questions in "Shapes that repeat" and "Predicting a shape far along" use 90° turns. Dividing by 4 answers them without looking at the shapes.

Expected first-try success in practice is 70 to 85%. This is a target, not a measurement. Record on the device only: question id, skill, way, tries, hint, and the id of the tip shown. No personal data.

## 4. Tips after a first miss

How to use the tables:
- `h` is her answer and `y` the right one, as moves (across, down). `a`, `b` and `k` are numbers in the question.
- Go from top to bottom inside a skill and take the first test that fits. Use the same tests for entries that are not among Dan's choices.
- For pictures, compare the shape only, moved to the same corner. `same`, `left-right`, `up-down`, `90`, `180` and `270` (clockwise) say which move turns the starting figure into the pad she picked. All wrong pads are one of these, and no starting figure has a symmetry, so the test never fits twice.
- "Seen" is the number of Dan's wrong choices that the test explains.

### Points and moves (P, M)
| ID | Skill | Test | Seen | 한국어 | English |
|---|---|---|---|---|---|
| V1 | Missing move | `h` = the whole way from ㉠ to ㉡ | 0, likely when typed | 점은 이미 움직였어요. 지금 있는 자리부터 생각해요. | The point has already moved. Start from where it is now. |
| V2 | Several moves | across number = the two across numbers added | 13 | 왼쪽과 오른쪽은 서로 반대예요. 손가락으로 차례대로 가 봐요. | Left and right are opposites. Follow the moves with your finger. |
| V3 | Repeating a move | one line multiplied, the other as in the question | 10 | 한 번 움직일 때 두 방향으로 가요. 두 방향 모두 되풀이했나요? | Each move goes two ways. Did you repeat both? |
| V4 | Repeating a move | both lines × (k − 1) or × (k + 1) | 20 | 몇 번 되풀이하는지 다시 읽어요. 한 번씩 세어 봐요. | Read again how many times it repeats. Count each time. |
| V5 | Repeating a move | `h` = the move once | 0, likely when typed | 한 번만 움직인 자리예요. 되풀이하면 어디로 갈까요? | That is one move only. Where do the repeats take it? |
| V6 | Moving in one direction, "in all" | number = `abs(a − b)` | 4 | 같은 방향으로 더 갔어요. 처음 자리에서 멀어질까요, 가까워질까요? | It went on the same way. Does it get farther from the start or closer? |
| V7 | How far did it slide?; Sliding across | number = the empty spaces between the figures, in any line | 26 | 빈칸만 세지 말고 같은 꼭짓점을 찾아요. 그 꼭짓점이 간 칸을 세어요. | Do not count only the gap. Pick one corner and count how far it went. |
| V8 | Sliding twice | number = `a + b` or `abs(a − b)`, and it is not the number of `y` | 14 | 두 번 민 방향을 비교해요. 같은 방향인가요, 반대 방향인가요? | Compare the two directions. Are they the same or opposite? |
| V9 | Repeating slides | number = `(a + b) × k` | 10 | 두 번 미는 방향이 서로 반대예요. 한 차례가 끝나면 어디에 있을까요? | The two slides go opposite ways. Where is it after one round? |
| V10 | Repeating slides | number = `abs(a − b)`, and it is not the number of `y` | 10 | 한 차례만 움직인 거리예요. 모두 몇 차례인지 봐요. | That is one round only. Look at how many rounds there are. |
| V11 | Sliding back; "get back"; Starting point | `h` = the move in the question | 21 | 이미 간 방향으로 또 갔어요. 온 길을 거꾸로 가요. | That goes on the same way. Go back along the path. |
| V12 | Starting point | one direction as in the question, the other turned back | 9 | 온 길을 거꾸로 가요. 화살표를 하나씩 살펴봐요. | Go back along the path. Check each arrow. |
| V13 | Landing point; Describing; Several moves; Sliding across; every other M | one or both directions reversed | 164 | 시작한 곳에 손가락을 놓고 움직여 봐요. 화살표가 간 방향과 같나요? | Put a finger at the start and move it. Do the arrows go the same way? |
| V14 | Landing point; Starting point; Describing; Sliding across | the two numbers swapped | 5 | 옆으로 가는 수와 위아래로 가는 수를 확인해요. 서로 바뀌지 않았나요? | Check the number across and the number up or down. Did they change places? |
| V15 | Missing move; Moving in one direction; Sliding back | right number, wrong axis | 42 | 어느 쪽이 아직 맞지 않는지 봐요. 옆인가요, 위아래인가요? | See which way does not match yet. Is it across, or up and down? |
| V16 | P and M with a grid | one line off by 1 | 74 | 시작하는 점은 세지 않아요. 한 칸 움직인 자리가 첫째예요. | Do not count the starting point. The first space ends at the next point. |
| V17 | M without a grid | one line off by 1 | 28 | 방향을 정하고 수를 다시 계산해요. 선을 그려서 확인해도 좋아요. | Choose the direction and work out the number again. You can draw a line to check. |
| V18 | P and M, anything else, and the hint | | – | 시작한 곳부터 한 방향씩 가 봐요. 방향과 수를 모두 확인해요. | Go one direction at a time from the start. Check the direction and the number. |

V13 never says which arrow is wrong. V11 comes before V13. For "Missing move" a reversed answer gets V13, and one space off gets V16.

### Numbers (N)
| ID | Skill | Test | Seen | 한국어 | English |
|---|---|---|---|---|---|
| N1 | How far along the lines | `h` = only the way across, or only the way up or down | 5 | 한 방향으로 간 거리예요. ㉡까지 선을 따라 끝까지 가요. | That is the way in one direction. Follow the lines all the way to ㉡. |
| N2 | How far along the lines | off by 1 | 21 | 점이 아니라 칸을 세어요. 시작점은 세지 않아요. | Count the spaces, not the points. Do not count the start. |
| N3 | How far along the lines, else and hint | | 13 | 선을 따라 손가락으로 가 봐요. 옆으로 간 칸과 위아래로 간 칸을 모두 세어요. | Follow the lines with your finger. Count the spaces across and the spaces up or down. |
| N4 | How far a corner moves | `h` = the gap | 13 | 그 수는 사이의 빈 곳이에요. 왼쪽 변은 어디에서 어디로 갔나요? | That is the empty part between them. Where did the left side go? |
| N5 | How far a corner moves | `h` = the width | 12 | 그 수는 직사각형의 가로예요. 왼쪽 변은 어디에서 어디로 갔나요? | That is the width of the rectangle. Where did the left side go? |
| N6 | How far a corner moves, else and hint | includes one part counted twice (13) | 14 | 두 직사각형을 그려 봐요. 같은 변끼리 이어서 거리를 구해요. | Draw both rectangles. Join the same side in each and find the distance. |
| C1 | Number cards, sum or difference | `h` = the new number | 12 | 새로 만든 수를 구했어요. 문제에서 무엇을 묻는지 다시 읽어요. | You found the new number. Read again what the question asks. |
| C2 | Number cards, sum or difference | the sum for a difference, or the difference for a sum | 17 | 새로 만든 수는 맞게 구했어요. 합인지 차인지 다시 읽어요. | Your new number is right. Read again: is it the sum or the difference? |
| C3 | Number cards, sum or difference | off by 10 | 22 | 새로 만든 수를 다시 확인해요. 받아올림과 받아내림도 살펴봐요. | Check your new number. Look at your carrying and borrowing too. |
| C4 | Number cards, "What number" | `h` = the first number | 7 | 처음 카드의 수예요. 숫자마다 어떻게 보일지 그려 봐요. | That is the first card. Draw how each digit will look. |
| C5 | Flipping a card | the digits in reverse order, flipped or not | 6 | 위나 아래로 뒤집으면 무엇이 바뀌나요? 숫자의 순서도 바뀔까요? | What swaps in a flip up or down? Does the order of the digits change too? |
| C6 | Turning a card | right digits, order kept | 3 | 카드를 통째로 돌려요. 맨 앞 숫자는 어디로 갈까요? | The whole card turns. Where does the first digit go? |
| C7 | Turning a card | order reversed, digits not turned | 3 | 숫자의 순서만 바꾸었어요. 숫자 하나하나도 돌려 봐요. | You changed only the order. Turn each digit too. |
| C8 | Number cards, else and hint | | 2 | 종이에 숫자를 따라 그리고 움직여 봐요. 새로 만든 수를 먼저 써요. | Copy the digits on paper and move it. Write the new number first. |
| K1 | Clock | `h` = the starting number | 6 | 바늘이 움직이기 전의 자리예요. 이제 바늘을 돌려 봐요. | That is where the hand starts. Now turn it. |
| K2 | Clock | the same turn the other way | 4 | 시곗바늘이 도는 방향을 떠올려요. 문제의 방향과 같은지 봐요. | Think of the way clock hands move. Is the question going that way? |
| K3 | Clock, else and hint | includes the wrong amount (8) | 8 | 한 바퀴를 똑같이 네 부분으로 나누어요. 한 부분에 숫자가 몇 칸 있나요? | Cut a full turn into four equal parts. How many numbers does one part pass? |
| R1 | Counting matching shapes | `h` = the quotient, and there is a remainder | 7 | 줄의 끝에 남는 모양도 있어요. 그중에 첫째와 같은 모양이 있나요? | Some shapes are left at the end of the row. Does one of them match the 1st? |
| R2 | Counting matching shapes | `h` = the shapes that do not match | 4 | 첫째와 다른 모양의 수예요. 문제에서 묻는 모양을 세어요. | That counts the shapes that are different. Count the ones the question asks for. |
| R3 | Counting matching shapes, else and hint | | 19 | 첫째 모양이 몇째에 다시 나오나요? 그만큼씩 건너뛰며 세어요. | Where does the first shape come back? Count in jumps of that size. |

N4 and N5 follow the left side, whichever way the rectangle slid. Test C2 before C3.

### Pictures and moves (D, E, B)
| ID | Skill | Test | Seen | 한국어 | English |
|---|---|---|---|---|---|
| S1 | Figure after a slide | any wrong pad, and hint | 36 | 종이를 돌리거나 뒤집지 않고 밀기만 해요. 튀어나온 부분은 어느 쪽에 있나요? | Only slide it, without turning or flipping. Which side is the part that sticks out on? |
| S2 | Statements, "false" | any | 36 | 이 문장은 맞는 말이에요. 문제에서 찾는 것은 틀린 말이에요. | This sentence is true. The question asks for a false one. |
| S3 | Statements, "true" | the sentence is about size or sides | 15 | 조각을 움직이면 조각의 크기나 변이 달라질까요? 종이로 해 봐요. | Does moving a piece change its size or its sides? Try it with paper. |
| S4 | Statements about slides, "true" | the sentence is about left and right, or top and bottom | 5 | 조각을 종이에서 떼지 않고 밀어 봐요. 방향이 바뀌었나요? | Slide the piece without lifting it. Does it face another way? |
| S5 | Statements about slides, "true" | the sentence is about position | 4 | 조각을 밀기 전과 민 다음을 비교해요. 같은 자리에 있나요? | Compare before and after the slide. Is it in the same place? |
| S6 | Statements about patterns, "true", anything else; hint for statements | | 12 | 그 문장대로 모양을 네 번쯤 그려 봐요. 문장과 맞나요? | Draw the shape a few times. Does it do what the sentence says? |
| F1 | Flipped figure; Before the flip | `same` | 20 | 뒤집기 전과 모양이 똑같아요. 뒤집으면 무엇이 바뀌나요? | It looks the same as before the flip. What does a flip swap? |
| F2 | Flipped figure; Before the flip | the other flip | 21 | 다른 두 쪽이 바뀌었어요. 뒤집는 방향을 다시 봐요. | The other two sides are swapped. Look again at the way it flips. |
| F3 | Flipped figure; Before the flip; Several flips | `90`, `180` or `270` | 83 | 이 모양은 돌린 모양이에요. 종이를 책장처럼 넘겨 봐요. | This one was turned. Flip the paper over like a page. |
| F4 | Several flips | even count and the asked flip, or odd count and `same` | 9 | 한 번 뒤집은 모양과 두 번 뒤집은 모양을 생각해요. 그다음은 어떻게 될까요? | Think of one flip, then two flips. What happens after that? |
| F5 | Several flips | any other flip | 11 | 뒤집는 방향을 다시 봐요. 어느 쪽과 어느 쪽이 바뀌나요? | Look again at the way it flips. Which sides swap? |
| F6 | Flipping digits | any wrong pad, and hint | 42 | 숫자의 가운데에 선을 그어 봐요. 선의 양쪽 모양이 딱 맞나요? | Draw a line through the middle of the digit. Do the two halves match? |
| F7 | Flipping arrows | the arrow has not changed, and it should | 10 | 화살표가 뒤집기 전과 같아요. 화살촉은 어느 쪽으로 가나요? | The arrow is as it was before. Which side does its tip go to? |
| F8 | Flipping arrows, else and hint | | 26 | 이 뒤집기에서 서로 바뀌는 두 쪽을 말해 봐요. 다른 쪽은 그대로예요. | Say which two sides this flip swaps. The others stay. |
| F9 | What a flip does | any, and hint | 18 | 종이에 도형을 그리고 뒤집어 봐요. 바뀐 것과 그대로인 것을 찾아요. | Draw a figure on paper and flip it. Find what changed and what stayed. |
| F10 | Which flip? | a "2 times" choice | 20 | 같은 쪽으로 두 번 뒤집으면 어떤 모양이 될까요? 가와 비교해요. | What do two flips the same way look like? Compare with 가. |
| F11 | Which flip? | the other flip, and hint | 10 | 가와 나에서 튀어나온 부분을 찾아요. 어느 쪽에서 어느 쪽으로 갔나요? | Find the part that sticks out in 가 and 나. Which side did it go to? |
| T1 | All turned pictures | `same` | 29 | 돌리기 전과 모양이 똑같아요. 위쪽 부분은 어디로 가나요? | It looks the same as before the turn. Where does the top part go? |
| T2 | All turned pictures | a flip | 66 | 이 모양은 뒤집은 모양이에요. 종이를 책상에서 떼지 말고 돌려요. | This one was flipped. Keep the paper on the table and turn it. |
| T3 | Turned figure; Several turns; Which turn? | `h` and `y` are the same turn in opposite directions | 21 | 시곗바늘처럼 손을 돌려 봐요. 문제의 그림도 그쪽으로 돌았나요? | Move your hand like a clock hand. Did the figure go that way? |
| T4 | Before the turn | the figure turned again in the asked direction | 7 | 이미 돌린 도형을 또 돌렸어요. 처음으로 가려면 어떻게 돌릴까요? | That turns it once more. How do you get back to the start? |
| T5 | Several turns | `90`, `180` or `270`, anything else | 17 | 한 번 돌릴 때마다 위쪽 부분을 따라가요. 언제 처음 모양이 되나요? | Follow the top part at each turn. When does it look like the start again? |
| T6 | Turned pictures, else; Which turn, else; hint | | 39 | 위쪽 부분을 손가락으로 짚어요. 90°씩 돌리며 따라가요. | Put a finger on the top part. Follow it one 90° turn at a time. |
| T7 | Which turn? | 360° | 13 | 한 바퀴를 다 돌면 어떤 모양이 될까요? 가와 비교해요. | What does a full turn look like? Compare it with 가. |
| T8 | Turning arrows | the arrow has not changed | 8 | 화살표가 돌기 전과 같아요. 화살촉을 돌려 봐요. | The arrow is as it was before. Now turn its tip. |
| T9 | Turning arrows | the same turn the other way | 6 | 시곗바늘이 도는 방향을 떠올려요. 문제의 방향과 같은지 봐요. | Think of the way clock hands move. Is the question going that way? |
| T10 | Turning arrows, else and hint | | 10 | 90°씩 끊어서 돌려 봐요. 화살촉이 멈춘 곳을 하나씩 말해요. | Turn it 90° at a time. Say where the tip stops each time. |
| T11 | Turns that match | the same number of degrees | 4 | 방향이 반대인데 같은 만큼 돌면 같은 곳에서 멈출까요? 손으로 해 봐요. | Do two equal turns in opposite directions stop at the same place? Try it with your hand. |
| T12 | Turns that match, else and hint | | 20 | 두 바늘이 12에서 서로 반대로 돌아요. 같은 곳에서 만나려면 얼마나 돌까요? | Two hands start at 12 and turn opposite ways. How far must each turn to meet? |
| P1 | How the pattern was made | "sliding" | 8 | 밀면 모양이 그대로예요. 첫째와 둘째 모양을 비교해요. | A slide keeps the shape as it is. Compare the 1st and 2nd shapes. |
| P2 | How the pattern was made | the opposite 90° turn | 4 | 시곗바늘처럼 손을 돌려 봐요. 첫째에서 둘째로 갈 때도 그쪽인가요? | Move your hand like a clock hand. Does the 1st shape go that way to the 2nd? |
| P3 | How the pattern was made | a flip for a turn, or a turn for a flip | 28 | 첫째 모양을 종이에 따라 그려요. 종이를 돌려서 맞나요, 넘겨야 맞나요? | Trace the 1st shape. Does it fit the 2nd when you turn the paper, or when you flip it? |
| P4 | How the pattern was made, else and hint | | 26 | 첫째와 둘째 모양에서 같은 부분을 찾아요. 그 부분이 어디로 갔나요? | Find the same part in the 1st and 2nd shapes. Where did it go? |
| P5 | Next and missing shape | the same as the shape on the left | 22 | 바로 왼쪽 모양과 똑같아요. 이 무늬에서는 모양이 그대로 있나요? | It is the same as the shape on its left. Does the shape stay the same in this pattern? |
| P6 | Missing shape | the same as the shape on the right | 4 | 바로 오른쪽 모양과 똑같아요. 왼쪽과 오른쪽을 모두 살펴봐요. | It is the same as the shape on its right. Check both sides. |
| P7 | Next and missing shape, else and hint | | 76 | 이웃한 두 모양을 보고 움직임을 말해요. 그 움직임을 빈칸까지 이어 가요. | Look at two neighbors and name the move. Carry that move on to the gap. |
| P8 | Shapes that repeat; Predicting | the number divides evenly, and she picked the 1st | 10 | 남는 모양이 없어요. 한 묶음은 어떤 모양으로 끝나나요? | No shapes are left over. Which shape ends each group? |
| P9 | Shapes that repeat; Predicting, else and hint | | 56 | 첫째 모양이 다시 나오기 바로 전까지가 한 묶음이에요. 꽉 찬 묶음은 몇 개인가요? 마지막 묶음은 몇째에서 끝나나요? | One group ends just before the 1st shape comes back. How many full groups fit? Where does the last one end? (changed 2026-12-26, QA-80: it must also help when nothing is left over) |

Corrected 2026-12-26 (QA-72, QA-76):
- F1 and T1 are not used in "Before the flip" and "Before the turn". There the picture in the question is the figure after the move, and a pad that looks like it gets **B1**: "지금 도형과 똑같아요. 움직이기 전에는 어떤 모양이었을까요?" / "This is how it looks now. What did it look like before?" Seen: B1 16 (6 flips, 10 turns), F1 14, T1 19.
- C3 is used only where something is carried or borrowed. Everywhere else "off by 10" gets **C9**: "새로 만든 수를 다시 확인해요. 숫자를 하나씩 살펴봐요." / "Check your new number. Look at each digit once more." Seen: C3 9, C9 13.

In a sliding pattern P5 would be wrong, because there the shape on the left is right. No question asks for the next or missing shape of a sliding pattern. The importer should check this.

## 5. What the picture shows

**Rules for every picture and every spoken text**
1. Before the answer: only what the question and Dan's picture show.
2. After a first miss: **her own answer, played truthfully, and nothing about the right one.** Never play the asked move to its end, and never outline "corners that do not fit" against the right figure. Both show the answer.
3. Every picture of a figure can be reached by one move. So a wrong pad has a true move of its own, and the game can show that one.

| Skill | Before | After a first miss | After a right answer or a second miss | Never reveal, also not in words |
|---|---|---|---|---|
| Landing point; Starting point | The grid with ㉠ only. Not the points ① to ④ (LU4-02) | The alien flies to her point, across and then up or down. For the starting point: the asked move is played from **her** point and does not end at ㉠ | The path with each space counted. Then Dan's picture with ① to ④ | The four points; how far her point is from the right one |
| Describing; How far along the lines | Grid, ㉠ and ㉡ | Describing: her move, flown from ㉠. Along the lines: only the tip, no path | The path, across and then up or down, with numbers | The number of spaces between ㉠ and ㉡ |
| Missing move | Dan's picture | The first move as a dotted path from ㉠, then her move from its end | The same with the right move | That only one direction is left. Where the point is now, before the first miss |
| Moves without a picture (one direction, several, sliding twice, back, repeating) | The alien or ship at a start mark, no arrows | Each move of the question as its own arrow, all starting from one line, with the numbers in the question; her answer below | The moves joined end to end, and the single move beside them. Repeats as equal hops, to scale | The end point of the joined moves; the gain of one round; "farther" or "closer" to the answer |
| How far did it slide?; Sliding across | 가 and 나 on the grid | Her move from 가. The ship stops where it really stops. One corner has a dot | A dotted line from one corner of 가 to the same corner of 나, with its number | The number of empty spaces; which corner matches |
| How far a corner moves | Words only | Two rectangles with the width and the gap from the question. The same side is thick in both | The arrow from side to side, with its number | The sum. Do not draw this before the first try, because it does the thinking |
| Figure after a slide; Flipped; Turned; Several times | The start figure and four pads | The move that **really** makes her pad, with its name: "이 모양은 위쪽으로 뒤집은 모양이에요. / This one is the figure flipped up." For `same`: "움직이기 전 모양 / before the move" | The asked move, then the ship slides onto the pad (rule below) | The figure after the asked move; "swapped" or "turned" in the names of the pads |
| Before the flip; Before the turn | The given figure and four pads | The asked move, played on **her** pad. It does not become the given figure | The same with the right pad | The way back |
| Flipping digits | Four digit pads | Her digit flips and lies beside itself | The right digit flips and looks the same | "Matches" or "symmetrical" |
| Number cards | The card | The card as it is and her tip. Do not flip or turn it | The card moves, the new number is written, then the sum or difference | The new number, also in the tip |
| Clock | A clock face with the hand on the number in the question | A small arrow for the direction on the face, no stopping point | The hand turns, stopping at each 90° | How many numbers 90° is |
| Which flip?; Which turn? | 가 and 나 | Her move, played on 가. It ends beside 나 and does not fit | The right move. "5번 = 2번 + 2번 + 1번 / 5 = 2 + 2 + 1" | What swapped, or where the top went |
| Arrows; Turns that match; What a flip does | The buttons. Straight and slanted arrows as pictures | Her tip only | The arrow or two ships move. For matching turns: two hands from 12 that meet | A marked axis |
| Statements | The sentences | Her tip only | A small example of the right sentence | – |
| How the pattern was made | The row of lights | Her move, played from light 1. It does not fit light 2 | The right move runs along the row | The name of the move; the number of shapes in a group |
| Next shape; Missing shape | The row with a gap | Her tile in the gap, with no mark | The move runs along the whole row and through the gap | The name of the move; an outline of what does not fit |
| Shapes that repeat; Predicting | Dan's four shapes | Light 5 is added, so she sees where the first shape returns | Groups of four, then the ones left over | The asked light; the number in a group in words |
| Counting | Dan's five shapes | A ring around those of the five that match the 1st | All matching lights ringed, with the count | The count, or the total of the ringed lights in words |

### Where a rule of the design is wrong or misleading
1. **Turning around the middle of the 4 × 4 field does not give Dan's picture.** His figures are 2 or 3 cells wide and are always put in the middle of the field again, rounded to the upper left. For the 111 questions with a start and a picked figure, the right pad is where the fold or turn lands in only 47. In 64 it is one cell higher, further left, or both (for example L3-001 and L4-001). A child would see a right answer that "does not fit". **Rule:** first the flip or turn, a stop, then a short plain slide onto the pad. Say: "모양이 맞는지만 봐요. 자리는 밀어서 맞춰요. / Look only at the shape. A slide fixes the place." Compare shapes, never cells of the field.
2. **Folding over the side moves the ship to the next field.** That is right mathematically, and her book draws it so. But flipping right and flipping left then end in different places, while Dan's answers say "the same result" (L3-025, L3-026). Six flips to the right travel six fields away, while the answer says the figure is "brought back" (L3-041 and others). **Rule:** the view travels with the ship. After the flips, both ships slide onto one field to be compared. Our own words say "처음과 **모양이** 같아요 / looks like the start", never "is back at the start". For slides, "back at the start" is right, because there the place counts.
3. **"A wrong choice is played truthfully too: the ship makes its real move."** With pictures there are two real moves. Playing the asked move shows the answer. Play the move that makes her pad.
4. **Figures that stay in one place do not suit slides.** In "Finding the figure after a slide" the distance (3 to 9 cm) cannot be seen in Dan's pictures, because each figure has its own field. Slide the ship the right number of small steps, and then onto the pad.
5. **"One grid space is one step" does not hold for cm questions without a grid.** Answers go up to 40 cm. Use a line to scale with numbers.
6. **Three missing-move points leave Dan's grid** (L1-086 and L1-088 by one column on the right, L1-090 by two on the left). Add those columns when the dotted path is shown. An entered move that leaves the grid ends at the edge with an arrow and the words "그림 밖으로 나갔어요. / It went out of the picture."
7. **A turned 1 stands on the left of its place.** That is right. Do not move it back while the card is turning.

### Words for screen readers
- A figure is described by **its own box**, not by the columns of the 4 × 4 field: "너비 3칸, 높이 2칸. 1행: 찬 칸, 찬 칸, 빈칸. / 3 wide, 2 high. Row 1: filled, filled, empty." Field columns differ between equal figures, so they would mislead.
- On a grid: "점 ㉠: 왼쪽에서 4번째 줄, 위에서 2번째 줄 / Point ㉠: 4th line from the left, 2nd from the top." Figures on a grid also get the line of their left side and top side. Never the difference between two of them.
- Digits on cards: the digit, and on request its strokes ("위, 오른쪽 위, 가운데… / top, upper right, middle…").
- Pads are called ① to ④ and are described in the same way. No pad is called "same", "flipped" or "turned" before she answers.
- After a first miss the spoken text is the same as the text on screen, with nothing added.

## 6. Order and boss

A flight has 4 questions of level 1, 4 of level 2 and 2 of level 3. The last three are the boss: one of level 2 and two of level 3. Every lesson has exactly two level 3 skills, so both are used.

| Lesson | First question ever (`opening`) | Boss, level 2 | Boss, level 3 | Boss, level 3 |
|---|---|---|---|---|
| 1 | Finding where the point lands | Finding the starting point | Finding the missing move | Repeating a move |
| 2 | Finding the figure after a slide | How far a corner moves | Repeating slides | Sliding across and then up or down |
| 3 | Finding the flipped figure | Flipping several times | Which flip was it? | Flipping a number card |
| 4 | Finding the turned figure | Finding the figure before the turn | Turns on a clock | Turning a number card |
| 5 | How the pattern was made | Finding the missing shape | Counting matching shapes | Predicting a shape far along |

- The second new skill in Lesson 2 should be "How far did it slide?", because it holds the main mistake of the lesson.
- In Lesson 5 "Finding the next shape" comes after "How the pattern was made", never first. Otherwise she may learn to copy shape 1.
- "Shapes that repeat" comes before "Predicting a shape far along".
- "Turns on a clock" has only 6 questions. As a boss question in every flight it repeats after six flights.

## 7. Changes to design-dock.md

| ID | Must / nice | Change |
|---|---|---|
| LU4-01 | must | **After a first miss show only her own answer.** Do not play the asked move to its end and do not outline the corners that do not fit. Pictures: the move that makes her pad, with its name. "Before" questions: the asked move on her pad. Gaps: her tile, no mark |
| LU4-02 | must | **P: any grid point can be chosen.** Dan's four points give the answer away in about 24 of 28. Show ① to ④ only with the explanation. She taps near a point and moves the marker with four arrow buttons of at least 44 px or the arrow keys. This is also needed because points on an 11-column grid are only about 27 px apart at 320 px |
| LU4-03 | must | **Flip or turn first, then slide onto the pad.** Shapes are compared, not places. The view follows the ship. Two flips "look like the start" (section 5) |
| LU4-04 | must | **Ask Dan before hiding choices with `typed_answer` null**: P, M and the clock, 156 questions (section 2). Until he agrees, build the version with his four choices |
| LU4-05 | must | Use the table in section 2 for ways and lines. New compared with the draft: clock N instead of B; missing move with two lines; digits as pads |
| LU4-06 | must | Panel: a line may stay empty; the lines are fixed for each skill; a coach line asks for direction and number |
| LU4-07 | must | Tips from section 4 with their tests in this order. The adult record keeps the id of the tip |
| LU4-08 | must | Screen reader words by the figure's own box, not by the columns of its field. No difference between two points or figures, no name of a move, before the answer |
| LU4-09 | must | "Finding the next shape", "Which flip was it?" and all B skills are listed apart and do not count as evidence |
| LU4-10 | must | No picture for "How far a corner moves" before the first try. No moving card and no stopping point on the clock after a first miss |
| LU4-11 | must | Moves that leave the grid: extra columns for L1-086, 088 and 090, and an edge arrow with words for her own entries |
| LU4-12 | must | Gate and boss: a lock opens when the question is finished, also after the second miss. Three of the boss skills have no ship (cards, clock, counting), so not every lock can be "a ship docks" |
| LU4-13 | nice | Boss and opening skills from section 6 |
| LU4-14 | nice | Show 7 flips as "2 + 2 + 2 + 1" and 9 turns as "4 + 4 + 1": the full groups quickly as one step, then the rest at normal speed. All within 3 seconds |
| LU4-15 | nice | After a right answer to "Which turn was it?", add that the other direction also works: "시계 방향 270° = 시계 반대 방향 90° / 270° clockwise = 90° counterclockwise" |
| LU4-16 | nice | "Paper" idea for adults in Lessons 3 and 4: trace a figure and flip or turn it, as in Dan's lesson plan |

## 8. Problems in the source questions
No marked answer is wrong. Nothing here changes Dan's text; these are for him to know.

| Questions | Problem |
|---|---|
| L5-023 to 040 | The gap is always in place 5, and every pattern returns after 2 or 4 shapes. The answer is a copy of shape 1 in all 18 |
| L1-086, 088, 090 | After the first move the point is outside the grid in the picture |
| L1-081 to 090 | The text says ㉠ "has moved", but the picture still shows ㉠ at its old place |
| L1-033, 035, 037 to 040, 091 to 100 | The English asks "How far…?", but the choices differ in direction too. The Korean asks for the move |
| L3-091 to 100 | Both "2 times" choices give the starting figure, so neither can be right |
| L4-055 to 067 | 360° is always a choice and never right |
| L3-025, 026, and the explanations of "Flipping several times" | "Same result" and "bring it back" are true for how the figure looks, not for its place |
| L3-067 to 080 | Wrong digits are never 0, 1, 3 or 8. The direction of the flip does not matter |
| L3-081 to 085, 087, 090 | The difference is always 300 or 3 |
| L5-057 to 068, 081 to 090 | Always 90° turns, so always groups of 4 |
| L2-001 to 012 | The distance is not needed and cannot be seen in the picture |

## 9. Checks for the developer
1. All 500: the way, the parsed move and the marked answer agree. Every M answer can be entered on the lines given.
2. Every wrong choice gets the tip of the first test that fits, and the numbers in the "Seen" columns come out again.
3. After a first miss, no picture, label or spoken text holds the right figure, move, number or point.
4. For all D questions: the asked move and then a slide of at most one cell each way lands exactly on the right pad.
5. No line of the screen reader text differs in form between the right pad and the others.

Not tested: how long a flight takes, how hard the questions feel, and whether the travelling view for several flips is clear to a child.

Next: main conversation decides on LU4-01 to LU4-16, asks Dan about LU4-04, then the accessibility design review of the changed design.
