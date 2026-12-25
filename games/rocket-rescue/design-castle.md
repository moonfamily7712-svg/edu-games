# Design addendum: Unit 3, multiplying and dividing (Castle Smash)

Written 2026-12-26 by the main conversation, for all six lessons of Unit 3. State: ACCEPTED for building after both design reviews. The changes of `learning-unit3.md` (LU3-01 to LU3-10, the way for each skill in its section 3, the rules for steps and stars in section 4, the tips in section 5, the pictures in section 6) and of the design review of 2026-12-26 on top of `reviews/accessibility.md` (C1 to C14) are part of this design. **Where they differ from an older sentence here, they win.** All 600 marked answers agree with `tools/check-unit3-answers.py`.

Unchanged, as in Units 1 and 2: Dan's question text, choices, answers and explanations; ten questions a flight, 4/4/2; review list; hints; resume; rescues and merging; no timer, luck, shop or streak; less motion; three languages; the last three questions are a boss.

## The idea
Captain Grumpy has shut the aliens in **ice castles**. The slingshot from the angles unit throws star fruit at them. Every throw at one castle melts the same number of ice blocks. So:
- multiplying is "this many throws, this many blocks each: how many blocks was the castle?"
- dividing is "this many blocks, this many go with each throw: how many throws, and how many blocks are left?"

She does not aim. The number is the shot. The picture follows the written method in her book, the tens first, then the ones: for 807 × 32 the melted ice counts up to 24,210 with 30 throws and to 25,824 with 2 more.

Own art only: rounded blue-white ice blocks, flags with stars, the existing sling, star fruit, aliens and bosses. Nothing breaks on a person or an alien: ice melts into sparkles and the alien slides down.

## How she answers
Four choices give the answer away: in 385 of 427 number questions the right one always has the same place in order of size. So, as with the sling in the angles unit, she makes the number herself wherever the answer is a number.

| Way | For | How |
|---|---|---|
| **N. Number pad** | Products and all other number answers | A large box with the unit of the question beside it and a pad 0 to 9, delete; the keyboard types too. Commas are set by the game as she types. Lever: 던지기 / Throw |
| **A. Throws** | Quotients | Two dials, tens and ones, in Lessons 3 to 6. Both start empty |
| **A4. Throws, then what is left** | Quotient and remainder, and remainder alone | A, then the same dials for the remainder |
| **B. Four castles** | The 105 questions whose choices are words, expressions or estimates | Dan's four choices as buttons |

The way for each skill is the table in `learning-unit3.md`, section 3. Dan's question stands above unchanged. Where his choices are not shown, a line under the question says what to do (C1).

**A miss in way N or B:** the fruit bounces off. The tip fits the mistake, and nothing says too big or too small.

**A miss in way A:**
- *Too few throws:* one closed bar of what came down and the ice that is left, with its number, beside one throw. She sees that another throw fits. Her book corrects a trial quotient this way.
- *Too many throws:* one bar of the whole amount, sticking out past the castle. Throws are not shown one by one, because she could count them.
- *A number she has to work out first is hidden* ("?" in a cloud): undoing, two-step, cards. There a miss says only "one more still fits" or "too many".

**Tries.** Two for each step. In A4 the quotient and the remainder each have two; after the second miss that step is shown and she goes on. A star only when every step is right the first time without a hint. The other cases are in `learning-unit3.md`, section 4.

**The leftover ice** has no number, on screen or in speech, until she has answered the remainder.

## Drawing big numbers truthfully
- The castle is a wall whose height is to scale with its number of blocks. It never claims to show single blocks when there are more than 100; then rows stand for blocks and the number is written.
- Slices are to scale. A remainder too thin to see is drawn at least 4 px high, with its number.
- Numbers use commas, as Dan writes them.

## Boss
Lessons 1, 3 and 5: Hugsby. Lessons 2, 4 and 6: Captain Grumpy's big castle with three floors; each of the last three questions melts one.

## Access and calm
- Everything works with keys, touch and mouse; dials are spin buttons with typing; targets 44 px or larger; 320 px wide and 200% text.
- The spoken text says the castle's number, blocks for each throw, and after a throw what is left. It never gives the asked number before the answer.
- After a right answer up to six throws land one by one, seven to nine in groups of three, and tens as one basket for each ten. At most three hits a second, no flash, no shaking. The show takes 3 seconds or less and any key or tap ends it and does nothing else. Less motion: the end picture at once. The picture stays as long as she likes.
- Colour is never alone: slices have edges and numbers, "too few / too many" is in words.

## Build order
1. Lessons 1 and 2: ways N and B, the pictures for products.
2. Lessons 3 and 4: ways A and A4.
3. Lessons 5 and 6: hidden castles, cards, spacing.
Each step goes into the playable link when its tests pass. Lessons not built yet say "coming soon", as before.

## Decisions by the main conversation
- Typing instead of picking keeps Dan's choices in the data and in the tips; only the screen changes. It is the same decision as for the angles.
- "Finding the mistake" in Lesson 6 starts from the wrong number of throws that the question names.
- Products count up. The castle of a product question has no height that hints at its number before the answer.
