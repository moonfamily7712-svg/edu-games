# Design addendum: Unit 4, moving figures (Star Dock)

Written 2026-12-26 by the main conversation, for all five lessons of Unit 4. State: DRAFT, waiting for the learning designer (`learning-unit4.md`) and the accessibility design review. All 500 marked answers agree with `tools/check-unit4-answers.py`, which works them out from the words and from the pictures.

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
