# Design addendum: Unit 4, moving figures (Star Dock)

Written 2026-12-26 by the main conversation, for all five lessons of Unit 4. State: ACCEPTED for building Lessons 1 and 2, after both reviews of 2026-12-26. **The section "Decisions after the reviews" at the end wins over everything above it.** All 500 marked answers agree with `tools/check-unit4-answers.py`, which works them out from the words and from the pictures.

Unchanged, as in Units 1 to 3: Dan's question text, choices, answers and explanations; ten questions a flight, 4/4/2; review list; hints; resume; rescues and merging; no timer, luck, shop or streak; less motion; three languages; the last three questions are a boss.

## The idea
The aliens' little block ships drift around Captain Grumpy's **Star Dock**. A ship can only dock where the pad has exactly its shape. She says what the move does **before** it happens. Then the ship really makes the move she chose, and everyone sees whether it fits.

- Slide, flip and turn are the engine of every ship. The move in the question is the move on screen.
- A wrong choice is played truthfully too: the ship makes its real move and hangs over the pad she picked, with the corners that do not fit outlined. That is the tracing-paper check from her book.
- She never gets a "flip" or "turn" button to try before answering, because then the button would do the thinking.

Own art only: rounded blocks with a hull pattern that has no direction of its own (a cockpit or a stripe would give the turn away). It is not a falling-blocks game: nothing falls, stacks, clears or hurries.

## How she answers
| Way | For | How |
|---|---|---|
| **P. Tap the point** | Lesson 1: where the point lands, where it started | An alien with a jetpack stands on ㉠. She taps a grid point. Dan's four points are marked ① to ④; only these can be chosen |
| **M. Move panel** | Every answer that is a move: "3 left, 1 up", "28 cm up" | Four arrows and the number pad from Castle Smash. One line for a move in one direction, two lines (across, then up or down) for a move in two. The alien or the ship then flies exactly what she entered, on the grid when the question has a picture |
| **N. Number pad** | Distances along the lines, the gap question, number cards, counting shapes | As in Unit 3 |
| **D. Dock** | "Which one is it now?", before and after, next and missing shape | Dan's four pictures as four pads, large enough to compare. The ship makes the move and docks, or does not fit |
| **E. Engine choice** | "Which flip / turn was it?", "How is the shape moved each time?" | Dan's four moves as buttons. The ship makes the move she picked, beside figure B |
| **B. Four choices** | Statements, arrows, matching turns, clock, "same as the 2nd shape" | Dan's four choices as buttons, with a small picture after the answer |

Why the panel instead of picking: Dan's four choices for a move are often one pair of numbers in four directions, so the numbers are given away and only the direction is left to find.

## Drawing moves truthfully
- One grid space is one step. The figure keeps its size and shape in every frame of a slide and a turn.
- A flip is drawn as a fold over the side it is flipped to: narrower, a line, then wider as the mirror picture. To the right folds over the right side, up over the top side.
- A turn goes the way it is named, clockwise or counterclockwise, around the middle of its 4 × 4 field, with a small clock arrow. Several turns are played one after another, up to four; more are shown as "9 turns = 4 + 4 + 1".
- Sliding: a dotted line joins one corner before and after, because counting the gap instead of the corner is the mistake in Dan's choices.
- Number cards use the seven-stroke digits of Dan's pictures.
- Patterns are a row of dock lights. The tile she picks goes into the gap and the move runs along the whole row.

## Miss and hint
Two tries, as everywhere. After the first miss the picture of her own move stays, with a tip that names what to look at (which side swapped, which corner). After the second the right move is played and Dan's explanation is shown. Nothing says which other choice is right after the first miss.

## Boss
Lessons 1, 3 and 5: Hugsby, who has parked his snack boat across three pads. Lessons 2 and 4: Captain Grumpy's gate with three locks; each lock is one of the last three questions and opens when its ship docks.

## Access and calm
- Tap, mouse and keys alike; nothing has to be dragged. Points, pads and arrows are at least 44 px, also at 320 px wide, where the grid may scroll inside its own box only if it cannot be made to fit.
- Every figure has words for a screen reader: rows of its field from top to bottom, such as "row 1: columns 2 and 3". The words describe the figure, never the relation between figures.
- Colour is never alone: start and end figure differ in edge and label.
- One move takes 1 second or less, a whole show 3 seconds or less, any key or tap ends it and does nothing else. No spinning of the whole screen, no flash. Less motion: before and after side by side with an arrow.

## Build order
1. Lessons 1 and 2: ways P, M, N, D, B.
2. Lessons 3 and 4: flips, turns, number cards, way E.
3. Lesson 5: patterns.
Each step goes into the playable link when its tests pass.

## Decisions after the reviews (2026-12-26)

**1. She works the answer out herself (Dan, 2026-12-26).** Dan's file says the choices must be shown when `typed_answer` is null and that grid pictures are used as given. Dan was asked, with the recommendation that she enters moves herself and that the game draws the figures, and answered "Do what you think is best". So that recommendation holds for Unit 4, and Units 2 and 3 stay as they are:
- Ways and panel lines are the table in section 2 of `learning-unit4.md` (P 28, M 122, N 66, D 159, E 45, B 80).
- Way P: any grid point can be chosen. A marker is moved with four arrow buttons of at least 44 px or the arrow keys; a tap on the grid moves it to the nearest point. The lever sends. Dan's points ① to ④ appear only with the explanation.
- The game draws grids, figures and pads itself, exactly to the cells and points read from Dan's pictures. The importer stops when they differ.
- Beside the explanation Dan's four choices are listed with the right one marked. Question text, choices, answers and explanations stay unchanged.

**2. The first miss shows only her own answer** (LU4-01, D2). For a direction or a move she chose, the ship may fly that move. For a pad, the words "does not fit" and the tip; the asked move is not drawn or described. The asked move plays after a right answer or the second miss.

**3. Flips and turns** (LU4-03): the ship turns or flips in the air, then slides onto the pad. Shapes are compared, not places. The words are "looks like the start", never "is back at the start".

**4. From `learning-unit4.md`:** the tips and tests of section 4 in that order, tries and stars of section 3, pictures of section 5, opening and boss skills of section 6, LU4-07 to LU4-16. Skills whose choices give the answer away do not count as evidence.

**5. From the accessibility design review:**
- D1 (points): the grid always fits the width and never scrolls sideways. The marker has its own arrow buttons, so small spaces between points do no harm; its place is said in words ("column 9 from the left, row 4 from the top"). A slip costs no try, because only the lever sends.
- D3 (panel): each line is a named group; arrows are toggle buttons with a word beside the sign, 48 px, 8 px apart; order direction, number, second direction, second number, lever; digits go only to the focused line; the move so far is one visible sentence; a missing part is named by the lever and costs no try; the unit stands beside each box.
- D2: see 2. Picture, visible text and live message always tell the same amount.
- D4 (pads): the whole pad is the button. Below 480 px the start figure on top and pads two by two, all at one scale, cells at least 20 px. Labels are HTML and grow with the text size. The page scrolls downwards only; nothing sticky covers a focused button.
- D5 (words for figures): one fixed format for every figure, by its own box: "3 rows. Row 1: 2, 3. Row 2: 1, 2." Points: "column 9 from the left, row 4 from the top". Never "same as", "mirrored", "turned", "top part" or a distance before the answer. The same text is on screen behind a "Figure in words" button, closed at first.
- D6 (digit cards): "Number card 203", then the strokes of each digit; the flipped or turned number only after the answer.
- D7 (motion): everything stands still while she thinks. One figure moves at a time, nothing else turns. At most four moves are played, more are grouped: "9 = 4 + 4 + 1", flips "7 = 6 + 1". The end picture stays until Next.
  - Changed 2026-12-26 (QA-73): a full group (2 flips, 4 turns) is one calm step. The ship stays, the group lights up in the counter with "looks like the start", and only what is left over is really moved: 7 flips = 6 + 1 shows one flip, 9 turns = 4 + 4 + 1 one turn. When nothing is left over, the first group is played as an example and the others light up: 6 flips = 2 + 2 + 2 shows two flips. Up to 2 flips or 4 turns are played one by one. On the way a ship has pale thin edges and no dots. Flicker (more than 3 flashes a second) stays below 21,824 px² in every show; `tests/developer/dock-flash.mjs` measures it.
- D8 (less motion): still pictures of each step, up to four, with the named arrow between them; no fold or fade longer than 0.2 s.
- D9: after a miss focus stays on the lever and her choice stays; after a hit or the second miss it goes to Next. One message: result, tip, tries left.
- D10: grid lines that must be counted in our own drawing at least 3 to 1; block edges 2 px dark; start solid with "A" or "Start", end dashed with "B"; works in forced colours.
- D11: long choices in one column below 480 px, at least 56 px high, growing, never cut.
- D12 (patterns): five tiles stay in one row at 320 px, 52 px tiles, no sideways scrolling.
- D13 to D17 (nice): clock arrow and word for each turn; ㉠, ①, °, → and cm spoken as words; "2 blocks stick out" only after the second miss; boss locks say "Lock 2 of 3 open".
