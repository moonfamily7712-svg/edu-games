# Fixes: Rocket Rescue first build
Status: FIXED after the first review round, waiting for rechecks. Closing an issue is the reviewer's decision.
Inputs: hashes are in `build/FINGERPRINT.json`. Fingerprint: see the same file.


## 2026-12-26, QA-72 to QA-82 (Unit 4 Lessons 3 to 5)
Status: FIXED, waiting for recheck.

| ID | Change |
|---|---|
| QA-72 | New tip B1 for a pad that looks like "Now" in the questions for the figure before; F1 and T1 never appear there. The sentence after a miss names her own move |
| QA-73 | A full group (2 flips, 4 turns) rests and lights up in the counter; only what is left over is really moved. A ship on its way has thin pale edges and no dots. Measured frame by frame with `tests/developer/dock-flash.mjs` |
| QA-74 | Enter on an answer that is already picked sends it, in all units. After a mouse click on a number key the number box has the focus |
| QA-75 | Held sideways in Both the choices go along with the page; signs are 22 px or more |
| QA-76 | Carrying and borrowing are named only where there is some (tip C9 elsewhere) |
| QA-77 | The direction arrow of the clock is short and starts at the hand |
| QA-78 | An arrow and its picture stay together; five stills fit in one line from 360 px |
| QA-79 | Large text: a finished pattern row is no longer taller than its place |
| QA-80 | Tip P9 also helps when nothing is left over. The Korean has not been read by a Korean speaker |
| QA-81 | At the end of a count the words name the whole row |
| QA-82 | "?" stays with its ending |
| Found by the tests | A tip wraps at 320 px with 200% text in Korean, before it ran 12 px off the screen |

## 2026-12-26, Unit 4 Lesson 5 (patterns), QA-62 to QA-71
Status: BUILT and FIXED, waiting for review and recheck. Inputs: `design-dock.md`, `learning-unit4.md`, `reviews/qa.md` (review 11). Hashes: `build/FINGERPRINT.json`. Unit 4 is complete, nothing in it is "coming" any more.

### Findings
| ID | Change |
|---|---|
| QA-62 | `dock.css`: "Start over" and "Picture in words" keep the real height of the button panel (`--foot`) free below them. Measured at 844x390, 640x400, 568x320 |
| QA-63 | Her unsent entry (arrows, numbers, half a line, marker, picked pad or answer) stays in memory when the page is built again in another language. It is not saved |
| QA-64 | Phones 340 to 479 px wide and up to 700 px high: both lines of the panel stand beside each other, the boss strip is lower. After a miss the whole scene with her flight is in view, with as much of the tip above it as fits. Before the answer up to about 60 px of the grid are still under the panel in boss questions (169 before) |
| QA-65 | New tip V19, before V16 and V17: "Did it also go another way? Look at the whole move." Four of the owner's own wrong choices get it too, so V16 is seen 70 times, not 74 as in `learning-unit4.md` |
| QA-66 | Held sideways in Both, the four answers go along with the page. On the smallest phones (up to 719 px wide) the long sentences do so in one language too |
| QA-67 | `dock.css`: the name of the fourth unit grows with 200% text |
| QA-68 | `i18n.js`: pieces kept on one line go through `RR.marked`. Tested in the page |
| QA-69 | `i18n.js`: ② and ④ take 예요 |
| QA-70 | `dock-art.js`: the number of the last hop makes room for the ship. All ten questions of that kind measured |
| QA-71 | New lesson field `gate` for all five lessons. It only decides between skills that have come up equally often, so misses, the review list and "new questions first" are as before, and lessons without the field do not change at all. 40 first flights of each lesson simulated: right each time |
| As a player | After a wrong sentence, number or pad without a picture of its own the alien hops out, tilts its head and has a question mark. It is the same for every wrong answer. "How far a corner moves" shows a plain rectangle, the same for all ten, without numbers |

### Lesson 5
| Part | What was built | Test |
|---|---|---|
| Questions | 100: made 22, next 18, gap 16, near 12, sentences 12, far 10, count 10. Worked out again from words and pictures | dock.test, patterns check 1: a second reader |
| Row | Five dock lights with a figure in each tile. Tiles are 52 px or wider at 320 px, no sideways scroll | dock-play |
| Show | The picked tile drops into the gap, the move runs from light to light, lamps go on, the aliens of the flight parade. For number 69 wagons of four roll in with `4 + 4 + ... = 68`, then the last lights line up under the first four. For a count the whole row is laid out and rings are counted. 2.9 s or less, any key or tap ends it | dock-play |
| First miss | Her own move beside light 2; her own tile in the gap; light 5; rings among the first five; a sentence: the alien wonders. Nothing else | dock.test, patterns check 3; dock-play |
| Tips | P1 to P9, R1 to R3, S2, S3, S6. The "Seen" numbers of section 4 come out | dock.test, check 2 |
| Order | "How the pattern was made" opens, "Finding the missing shape" is the first boss question, Hugsby is the boss. "Finding the next shape" never comes first, "Predicting" waits for "Shapes that repeat" (`after`) | dock.test |

Decisions: a row of six needs smaller tiles at 320 px, about 46 px. The answers with a shape are two beside each other on phones, with a small picture of the shape. Held sideways the four pads stand in one row and are smaller (blocks of 13 px or more; 10 px at 568x320), because the row above them comes first; the whole pad is the button. On 568x320 the figures after "number 94" are small too.

Also made safe: a pad now finds its place after sorting. In the game the order was always right, because the choices ① to ④ come in counting order; only a saved flight with another order could have picked the wrong pad. The importer check for a wrong marked answer now covers all 500.

New `ui` strings: `dockV19`, `dockP1` to `dockR3`, `dockCoachGap` to `dockSceneRow`, in both content files. The new Korean text has not been read by a Korean speaker. Tested in Chromium only. Not tested: a real phone, Safari, Firefox, a screen reader, sound by ear, a child.

## 2026-12-26, Unit 4 Lessons 3 and 4 (Star Dock: flips and turns)
Status: BUILT, waiting for review. Built from `design-dock.md` and `learning-unit4.md`. Hashes: `build/FINGERPRINT.json`.

| Part | What was built | Test |
|---|---|---|
| Questions | 200 more, 16 new kinds. Each scene is worked out again from words and picture and must agree with the marked answer | dock.test, checks 1 and 5 |
| Ways | D 113, B 34, N 30, E 23 (one of four moves, new) | dock.test |
| Tips | F1 to F11, T1 to T12, C1 to C8, K1 to K3 in the order of section 4; the "Seen" numbers come out | dock.test, check 2 |
| First miss | Pads, cards, arrows: words and tip. A move (E): her own move is played and does not fit. Clock: only the arrow of the asked direction | dock.test, check 3; dock-play |
| Show | Flip or turn, stop, slide of at most one block onto the pad; 3 seconds or less, any key or tap ends it | dock.test, check 4; dock-play |
| Groups | 7 flips = 6 + 1, 9 turns = 4 + 4 + 1; never more than four parts | dock.test |
| Less motion | End picture at once and numbered still pictures | dock-play |
| Adult texts | Closing question, tracing paper, opening skill and boss for both lessons in `EXTRAS` of the importer | dock.test |

Decisions: the hint before any try is F9 for a flipped figure and the figure before a flip, and F4 for several flips, because section 4 names none. In "before" questions the given figure is the yellow dock ("지금 도형", "Now") and the pads are ships. "Which flip was it?" does not count as evidence of the goal (section 3). The clock refuses numbers other than 1 to 12 without costing a try. The English tips F10, F11 and T7 say A and B, as the English questions do; `learning-unit4.md` has 가 and 나 there. The owner's worked example of Lesson 3 is also his question L3-029; there a second press of the hint gives the tip again and not the example, which would hold the answer.

Also changed for Lessons 1 and 2: the boss strip in `dock-art.js` became a part that both scenes use.

New `ui` strings: `dockCoachE` to `dockStepsSaid` and the 34 tips in both content files. Tested in Chromium only. Not tested: a real phone, Safari, a screen reader, sound by ear, a child. The new Korean text has not been read by a Korean speaker.

## 2026-12-26, Unit 4 Lessons 1 and 2 (Star Dock)
Status: BUILT, waiting for review. Inputs: `design-dock.md` ("Decisions after the reviews" first), `learning-unit4.md` sections 2 to 6 and 9. Fingerprint: see `build/FINGERPRINT.json`. Tests: new `dock.test.mjs`, `dock-play.mjs`.

| Part | What was built |
|---|---|
| Points (28) | A marker on any grid point, by tap, four buttons or arrow keys. It starts on ㉠, which counts as "not set". The owner's ① to ④ appear only at the end |
| Moves (122) | A panel with arrows and a number: two lines for skills with two directions, one for the others, the same for every question of a kind. A missing part is named and costs no try |
| Numbers (26), pads (12), sentences (12) | The number pad and four answers of the ice castle; pads are drawn in the scene at one scale |
| The show | The block ship or pod flies step by step with a count, docks with one soft light, the alien hops out and waves. 3 s or less by the clock of the game; any key or tap ends it |
| First miss | Only her own move is flown and named, then the ship goes back to its start. For a pad, a number and a sentence nothing is flown |
| Pictures | Drawn by the game from cells and points read out of the originals. The importer stops when words, picture and marked answer differ |
| Access | "Picture in words" with one form for every figure, the place of the marker in words, one live message, nothing moves while she thinks |
| Bosses | Lesson 1 Hugsby, Lesson 2 Captain Grumpy, each with three cages in a strip above the picture. One opens with each of the last three questions, also after the second miss |
| Map | Four lesson planets and the sample: three and two on phones, five in a row side by side |

Decisions: a hint alone gives no star but puts nothing on the review list. A move of 0 on a line means the same as an empty line. A move out of the grid stops at the edge and the report says so. For "where did it start" a miss flies from her point to ㉠ and names that move. The answer to a sentence question is written "정답: ... / Right answer: ...", because "답은 ...이에요" does not fit a sentence.

Found by the tests and mended before this build: a first frame with a negative time stopped the show of "how far a corner moves" after a miss; the single move of repeated slides was drawn too long (16 cm for 4 cm); numbers in the picture lay on each other in small scenes.

New optional question field: `dock`. No new saved field: misses are kept as whole numbers in the list that was there. The id of the tip is in the event list in memory only. Keeping it for adults (LU4-07) would be a new saved field and needs a privacy review first.

Also mended in the last round: the map rocket touched the name of Planet Bobbin and the sleeping planet after the map got a fourth lesson planet (A11Y-B16 check), so it stands higher and is smaller on small landscape phones; the number of a one-square step was hidden behind the docked ship or the alien, so numbers now keep clear of ship, alien and lines.

Known and left: at 390x844, when "Launch" was pressed with nothing set, the note above the buttons goes with her next tap and the picture settles by 20 px, once.

Not tested: a real phone, Safari, Firefox, a screen reader, sound by ear, a child, light changes measured frame by frame. The new Korean text has not been read by a Korean speaker.

## 2026-12-26, A11Y-B43 to B47 and S-14
Status: FIXED, waiting for recheck. Inputs: `reviews/accessibility.md`, `reviews/safety-privacy.md`. Fingerprint: see `build/FINGERPRINT.json`.
| ID | Change |
|---|---|
| A11Y-B43 | `lessons.css`: "Start over" keeps 120 px above and 200 px below when it gets the focus. Measured at 844x390 in Both, L6-069, L6-091, L6-098, L3-091: 19 px free above the button bar |
| A11Y-B44 | `castle.css`: side by side below 1180 px no icon on the red button and smaller "32 throws". At 1024x768, 1100x800, 720x450 and 568x320 the words stand 12 px or more inside the button, both languages |
| A11Y-B45 | `lessons.css`: up to 412 px one star beside the number. At 320 and 360 px 1 px free to the next button, at 390 px 10 px. The shared bar, so Units 1 and 2 too |
| A11Y-B46 | `i18n.js`: "□" and "…" in the page have the spoken name 빈칸 / blank and 나머지 / remainder |
| A11Y-B47 | `castle-figures.js`: a picture without a caption is a plain `div` |
| S-14 | `assets/LICENSES.md`: Unit 3 row corrected (600 questions, 410,355 bytes), `crystal-art.js`, `castle-art.js`, `castle-figures.js` and the Unit 4 files added |

## 2026-12-26, QA-58 and QA-59
Status: FIXED, waiting for recheck. Input: `reviews/qa.md`, review of Lessons 5 and 6. Fingerprint: see `build/FINGERPRINT.json`.
| ID | Change |
|---|---|
| QA-58 | `castle-figures.js`: where only the quotient is asked, the line under the written division names the remainder too, "576 ÷ 14 = 41 … 2", with only 41 marked. New check: every such line is true |
| QA-59 | After a Throw with nothing set the focus goes to the ones dial, where typing writes the whole number |

## 2026-12-26, QA-53 to QA-57
Status: FIXED, waiting for recheck. Input: `reviews/qa.md`, review of Lessons 3 and 4. Fingerprint: see `build/FINGERPRINT.json`.
| ID | Change |
|---|---|
| QA-53 | `castle-dials.js`: when the game itself put the focus on a dial, digits write the whole number, until she moves with Tab, an arrow key or a tap. New check in `divide-play.mjs` |
| QA-54 | `castle.css`: no icon on "확인하기" below 390 px |
| QA-55 | `castle-rules.js`: tips D8 and D30 speak of borrowing only where something is borrowed (new texts D8b, D30b) |
| QA-56 | `i18n.js`: a multiplication or division and "3 … 28" stay on one line, except with very large text |
| QA-57 | `castle-flight.js`: after a reload in the second step the tip shows only when she asks |
| Wording | After a hidden castle: "얼음이 한 번 더 던질 만큼 남았어요.", because two similar sentences stood together |

## 2026-12-26, Unit 3 Lessons 5 and 6 (two-digit quotients)
Status: BUILT, waiting for review. Unit 3 is complete. Inputs: `design-castle.md` (ways A, A4, N, B), `learning-unit3.md` sections 3 to 7, C1 to C14 in `reviews/accessibility.md`. Fingerprint: see `build/FINGERPRINT.json`. Tests: `castle.test.mjs`, new `long-play.mjs` with `long-checks.mjs`.

| Part | What was built |
|---|---|
| Two-digit quotients (63 with throws, 60 with throws and what is left) | One basket flies for each ten throws, then the ones. After the answer: one wide slice for each ten throws, thin ones for the ones, and the written division beside it, each row with the pattern of its slices. 0 in the ones is a real answer (2 for 20 gets tip D2) |
| Quotient only, with something left (10) | The number left is said after the answer: "This question asks only for the quotient" |
| Two steps (10) | The number of blocks is in a cloud. A miss says only "one more throw still fits" or "too many". The number in all is not shown or spoken before the end |
| Cards (10) | Clouds hide the castle and what one throw melts. They stay in the second step and look the same whether ice is left or not: in L6-098 nothing is left. After the answer the cards move into the two numbers, then the written division |
| Finding the mistake (12) | The castle opens with the wrong throws of the question and its ice left, and the dials stand on that number |
| Spacing (10) | Road: first two and last two trees with their numbers, a broken middle, a tree at both ends. Lake: a closed ring. The number of gaps is written |
| Four answers (28) | How many digits (ten throws tried first), comparing quotients, checking |
| Written (49) | Steps in the division, the divisor, buses, full boxes, the number divided |
| Tips | D1 to D38 as written in the learning spec, worked out from the numbers. D28 to D38 are new in the game |
| Bosses | Lesson 5 Hugsby, Lesson 6 Captain Grumpy on three floors |
| Marked answers | The importer works out all 600 and stops at a wrong one. The 400 questions of Lessons 1 to 4 are the same |

Decisions: in "finding the mistake", sending the number that stands there without touching it is refused and costs no try; choosing it on purpose is a miss with tip D36. In "25 × □ = 350" a line says that □ is the number of throws. The closer look is left out for the cards, because its two bars would show the hidden numbers. The hint in "finding the mistake" is D36. The marks for full boxes, buses and checking show the pattern of the tens and of the ones.

Found by the tests and mended before this build: with 200% text the written division was wider than its frame; in "how many digits" a mark stood 2 px past its bar.

New optional question fields: `castle` kinds `only`, `two`, `fix`, `cards`, `digits`, `step`, `divisor`, `road`, `lake`, and `per: "box"`. No new saved fields: Lessons 5 and 6 use those of Lessons 3 and 4. Older saves open as before.

Known: choices of three digits (150 for 15, remainder 107) cannot be set on the dials, so they are only checked as tips. At 320 px and with 200% text, and at 844x390 in Both, long questions (cards) do not fit one screen with the dials; the page scrolls. After a miss in a hidden castle the Korean words "한 번 더 던질 수 있어요. 한 번 더 할 수 있어요." stand side by side, the first about the ice, the second about the tries. Longest show (26 throws): 3.0 s by the clock of the game.

Flicker: the area that turns at one time was at most 10,134 px of the 21,824 allowed (1280x800, the captain with six baskets).

Not tested: a real phone, Safari, Firefox, a screen reader, sound by ear, a child. The new Korean text has not been read by a Korean speaker. Of the older browser suites only a sample was run.

## 2026-12-26, QA-43 to QA-52, and Unit 3 Lessons 3 and 4 (dividing)
Status: FIXED and BUILT, waiting for recheck and review. Inputs: `reviews/qa.md` (newest review), `design-castle.md` (ways A and A4), `learning-unit3.md` sections 3 to 7, C1 to C14 in `reviews/accessibility.md`. Fingerprint: see `build/FINGERPRINT.json`. Tests: `castle.test.mjs`, `castle-play.mjs`, new `divide-play.mjs`.

| ID | Change |
|---|---|
| QA-43 | `engine.js`, `castle-flight.js`: Backspace and Enter work from the first question on, also when nothing has the focus |
| QA-44 | One-digit questions say "Write only the digit that goes in the box" from the start. A right number written out whole (60 for 6, 229 for 9) gets the new tip M30 |
| QA-45 | 320x568: the scene is lower while a tip or the welcome line shows, and the page moves the last 4 to 6 px by itself, so Throw is seen whole in all questions of `castle-size.mjs` |
| QA-46 | 844x390: number, hint and Throw share one row. The question is no longer under the bar. With "welcome back" in Both the last 7 to 12 px of that line are still under it |
| QA-47 | A held Enter or space never presses Next |
| QA-48 | Backspace behind a comma and Delete before one take the digit beside it |
| QA-49, QA-50 | `castle-rules.js`, `speak`: "A 곱하기 B는 C이고, D보다 작아요"; the ending after a box follows the word 빈칸 |
| QA-51 | With large text the unit on the board gives way to the number |
| QA-52 | Tip M8 (carrying) only if something is carried in that question |

| Lessons 3 and 4 | What was built |
|---|---|
| Two dials (114 questions) | Tens and ones, both empty at first, + and - of 48 px or more, end stops, never carrying over. "Type it" opens one pad for the same number. Arrow and digit keys work on each dial |
| The castle | Shows its number of blocks, and one throw shows its number. In "undoing" a cloud with "?" hides it, and after a miss no amount is said |
| Too few, too many | One closed bar and the ice that is left beside one throw; or one bar that sticks out, with the whole amount. Never single throws |
| What is left | A second step with the same dials, two tries of its own. The ice that is left has "?" and no number on screen, in the page or in speech. A closer look shows it beside one throw |
| Written (54) and four answers (32) | Boxes, buses, greatest remainder, the number divided, estimates; checking, "cannot be a remainder", comparing quotients |
| The throw | Up to six one by one, seven to nine by threes, tens in a basket |
| Bosses | Lesson 3 Hugsby, Lesson 4 Captain Grumpy on three floors |
| Marked answers | The importer works out all 400 and stops at a wrong one. The 200 questions of Lessons 1 and 2 are the same, byte for byte |

Decisions: in Lessons 3 and 4 a hint costs the star, with the words "You used a hint"; the question goes on the review list as in other lessons. Where only the remainder is asked, one corrected quotient is help: no star, not on the list. 0 throws and an unfinished number are refused and cost no try. The closer look always shows in the second step, so its presence tells nothing. After too few throws the castle freezes whole again when she changes her number. Twelve of the owner's wrong choices have a remainder of three digits (117); it cannot be set on the dials.

Found by the tests and mended: a reload or a language change in the second step stopped the game; reading aloud did nothing with the dials; the words after a second wrong remainder were missing; typing after a 0 on the tens dial was refused; with 200% text the ice that is left was cut off the picture.

New saved fields, both counts or her own numbers only: in an unfinished flight a list of wrong remainders beside the wrong numbers of throws (it is there from the moment the quotient is settled); in a lesson `steps`: per question how often it was begun, and how often the quotient and the remainder were right at once. Older saves open as before.

Known: at 320x568 the page still scrolls, and with 200% text the question, tip and dials do not fit one screen on any phone. Flicker: single spots turn light and dark often when something passes; the area that turns at one time was at most 8,379 px of the 21,824 allowed (1280x800, the captain). `castle-leak.mjs` reports four finds in Lesson 1; they are colour codes such as `#2B7F80`, not numbers she can see.

Not tested: a real phone, Safari, Firefox, a screen reader, sound by ear, a child. The new Korean text has not been read by a Korean speaker. Of the older browser suites only a sample was run.

## 2026-12-26, Unit 3 Lessons 1 and 2, the ice castle
Status: BUILT, waiting for review. Built from `design-castle.md`, `learning-unit3.md` and the design review (C1 to C14) in `reviews/accessibility.md`. Fingerprint: see `build/FINGERPRINT.json`. Tests: `castle.test.mjs`, `castle-play.mjs`. Lessons 3 to 6 say "coming soon".
| Part | What was built |
|---|---|
| Written answers (155) | Number box and pad, keys of 48 px or more, commas set themselves, six digits at most. After a miss her number stays and the next digit starts a new one |
| Four answers (45) | The owner's four choices, for estimating, equal products, comparing and "which one" |
| The throw | Tens fly in baskets and melt first, then the ones; the board counts the melted ice. At most seven hits, 0.35 s apart, 3 s in all. Any key or tap ends the show and does nothing else. With less motion the last picture stands at once |
| Misses | The fruit bounces off and the ice stays. Tips M1 to M29 as written in the learning spec, never "too big" or "too small". Where two mistakes fit her number, the general tip |
| After the answer | Bars for tens and ones, the wrong and right way for "find the mistake", estimate beside exact value, steps for change, bags and undo |
| Bosses | Lesson 1: Hugsby looks over the wall. Lesson 2: Captain Grumpy on a castle of three floors, one floor for each alien |
| Marked answers | The importer works out all 200 from the words and stops at a wrong one |
| Map | A third lesson planet. On wide screens the planets are a little smaller and the rocket flies above Planet Murmble; on phones Planet Bobbin lies below the three |

Decisions: the second miss ends the question, shows the answer and melts the ice (C5); no star, and the skill goes on the review list. Only plain products are counted in tens and ones; elsewhere the castle melts in one throw, because its blocks would stand for nothing in the question. Story questions show only "?" on the board, and tip M5 is not used for them. The game's own numbers have commas in both languages; the owner's Korean text is unchanged. The caption under a picture is left out where the owner's explanation already has every number. The adult record lists picked and written answers apart.

Found by the tests and mended before this build: a question with a miss could not be opened again after a reload or a language change; the bar made the page 2 px too wide on phones; with 200% text the unit did not fit beside the number; on wide screens the map cut off the last planet.

Flicker: a fruit or alien passing makes single spots turn light and dark often. The area that turns at one time stayed under the 21,824 px of WCAG 2.3.1, counted over the whole scene (highest 15,579 at 1280x800 with the captain). The number varies between runs with the speed of the machine.

New optional question field: `castle` (`way`, `kind`, numbers, `unit`, `story`). In an unfinished flight the missed numbers are saved in the place of missed angles; no other new saved data. The lesson files of Units 1 and 2 are the same, byte for byte. In `play.mjs` one expectation follows the new page description.

Known: at 320x568 the Throw button is partly below the edge after a miss or with the "welcome back" line, and at 844x390 in Both a long question goes under the button bar; the page scrolls. In Lesson 2 "always the second smallest" would win about 2.2 of 10 stars, all in four-answer questions.

Not tested: a real phone, Safari, a screen reader, sound by ear, a child. The new Korean text has not been read by a Korean speaker. Of the older browser suites only a sample was run.

## 2026-12-26, A11Y-B35 to B41 and S-12
Status: FIXED, waiting for recheck. Input: `reviews/accessibility.md`, `reviews/safety-privacy.md`. Fingerprint: see `build/FINGERPRINT.json`.
| ID | Change |
|---|---|
| B35 | `sling.css`: scroll margins for the angle cards with large text; tried at 1280x800, 1024x768, 390x844 and 320x568 with 200% text |
| B36 | `sling-angle.js`: the sky does not fade over a label |
| B37 | Importer `clearerSizes`: clock numbers 13 to 18 units, sizes between lines 13 to 20, each placed clear of both lines or just past their ends. 26 pictures; nothing else in the lesson file changed |
| B38 | `doors.css`: two columns at 340 px and below |
| B39 | `merge-room.js`: the light ring turns 120 degrees instead of 420 |
| B40 | Closing the show early still says the new alien's name |
| B41 | In English speech the signs are "angle A" and "angle B" |
| S-12 | `core.js`: the count of resets is also kept while saving is off, so a second tab cannot bring cleared progress back |
| B42 | OPEN, polish: the moon base panel over the buildings with very large text |

## 2026-12-26, QA-40 to QA-42
Status: FIXED, waiting for recheck. Input: `reviews/qa.md`, review 7. Fingerprint: see `build/FINGERPRINT.json`.
| ID | Change |
|---|---|
| QA-40 | `crystal-art.js`: the signs are placed first and stay inside, a little smaller if need be. In the few thin corners without room (at most ten questions at 320 px, none at 1280 px) a line joins the sign to its corner. Signs and sizes inside a figure always stand nearest to their own corner. `crystals-play.mjs` checks all figures at five screen sizes |
| QA-41 | `sling-angle.js`: labels keep clear of the whole foot of the sling |
| QA-42 | A sign keeps its ending in tips; with very large text on a narrow phone the tick stands above the words, so no word breaks; caption reworded as proposed |

## 2026-12-25, Unit 2 Lessons 7 and 8
Status: BUILT, waiting for review. Built from `design-angles-6-8.md`. Fingerprint: see `build/FINGERPRINT.json`. Tests: `crystals.test.mjs`, `crystals-play.mjs`. Unit 2 is complete: nothing in it says "coming soon".
| Part | What was built |
|---|---|
| Star shards | After the answer the corners break off the figure and slide together: three to a straight line, four to a full turn. Each shard has its true angle and its number. The browser test measures them on the screen: one point, one radius, each starts where the last one ends |
| Figures in the question (88) | Drawn by the game from the corners of the original picture, with right-angle signs and the longer side. Read aloud as "a triangle, written at its corners ..." |
| Missing angle (146 shots) | The tower is in the clouds and no scale shows until the hit or the second miss. Then the angle, and for triangles and outside angles the others beside it, up to the straight line |
| Sum of the angles, sum of ㉠ and ㉡ in Lesson 8 (54 questions with "can" and "cannot") | Moons. Small and big triangle, one cut off, a quadrilateral as two triangles each have their own drawing |
| Can or cannot | The four sets as four small pictures: fits, too little (a gap), too much (laid over) |
| Tips after a miss | Own tip for each planned mistake (stopped at the known sum, 180 for 360, one corner or the right angle left out, inside for outside, not shared out, the bigger one and others). No tip holds a number. 13 wrong choices fit no such mistake and get the general nudge |
| Marked answers | The importer works out all 200 again and stops at a wrong one, and at a picture whose number is not the angle drawn |

Decisions: the whole picture of the corners coming together stands in the answer card; at the sling the shards of a triangle fill the straight line, but a full turn does not fit on a half-circle, so for quadrilaterals it is only in the card. As in Lesson 6, on a phone the drawing after a shot comes at the end, not after the second miss. Two unknown corners in Lesson 8 make more than 180 degrees, so those ten questions have moons. Where only a sum is known, an arc shows the sum and no made-up single sizes are printed.

Also changed, in older lessons too: a comma no longer starts a line after a sum, "÷" is read aloud as a word, and the page description names the new topics. Questions, choices and pictures of Lessons 1 to 6 are unchanged. In `sling.test.mjs` and `play.mjs` three expectations follow the finished unit and the new description.

New optional fields: `crystal`; scene kind `corner` (`whole`, `way`, `by`, `other`, `said`); `reveal` types `shards` and `fits`. No new saved data.

Not tested: a real phone, Safari, a screen reader, sound by ear, a child. The new Korean text has not been read by a Korean speaker.

## 2026-12-25, QA-33 to QA-39, and Unit 2 Lesson 6
Status: FIXED and BUILT, waiting for review. Input: `reviews/qa.md` and `design-angles-6-8.md`. Fingerprint: see `build/FINGERPRINT.json`. Tests: `sums.test.mjs`, `sums-play.mjs`; the QA scripts `naming-mist.mjs` and `naming-look.mjs` were run again.
| ID | Change |
|---|---|
| QA-33 | `sling-rules.js`, `sling-angle.js`: the thin mist is gone. Clouds stay shut until the hit or the second miss, in every lesson. Until then the tower is not drawn at all, and neither the page nor a screen reader says which side the shot passed. In "how much more" and "difference" questions the clouds used to stay shut after the second miss too; now they open there as everywhere |
| QA-34 | With the mist went the hidden numbers: after a hit all are there |
| QA-35 | `angle-figures.js`: the drawing takes its size from its labels, so none leaves the card or meets the caption |
| QA-36 | The Korean sentence is the one QA proposed |
| QA-37 | "90" and "acute" moved clear of the line and the side |
| QA-38 | Dashed lines end below the numbers, in Lessons 3 and 5 as well as 6 |
| QA-39 | `door-pick.js`: door labels grow with large text and do not touch, all 36 doors. `i18n.js`: a size keeps its ending ("130°예요") |

| Lesson 6 | What was built |
|---|---|
| Sums and differences (001 to 028, 061 to 080) | The tower is in the clouds and no scale shows. After the hit the two angles lie side by side, or one is taken off the other. The picture before the lever is the same for every answer |
| Missing angle ㉠ (029 to 060) | On a straight line, in a right angle, three on a line. The known sizes stand in the angles, the sling fires from the edge of ㉠ |
| Biggest and smallest; book, box lid, scissors, ladder | As the sums; after the answer a drawing of the four angles, or of the thing with what was opened or closed |
| Two set squares (081 to 090) | Moons. Afterwards the two set squares, or the list of every angle they can make |
| Overlap (091 to 100) | Afterwards both angles with the shared part |
| Tips after a miss | The planned mistakes have their own tip (added instead of taken away, the known angle, one of two left out, 180 for 90 and others). No tip holds a number. In 12 questions the mistake would be past 180° and cannot be fired |
| Marked answers | The importer works out all 100 again and stops at a wrong one |

Also changed: a short sum in an explanation stays on one line. ㉠ is read aloud as "기역" or "the marked angle", and a minus as a word. In the moon questions at the end the captain now speaks his own lines; he had Hugsby's, in Lessons 3 and 5 too.

Decisions: on a phone the drawing after a slingshot answer comes at the end, not already after the second miss, so that the last shot can still be aimed without scrolling. For whole numbers the number pad is open from the start where it fits above the lever; at 320x568 and with 200% text it is a button. Lessons 1 to 5: questions and pictures are unchanged. Lessons 7 and 8 can use the scene parts (`bare`, `list`, `thing`, `fill`), the tips and the drawings.

New optional scene fields: `bare`, `list`, `thing`; new kinds `fill` and `overlap`; new `reveal` types `combine` and `cannot`. No new saved data.

Not tested: a real phone, Safari, a screen reader, sound by ear, a child. The new Korean text has not been read by a Korean speaker.

## 2026-12-25, Unit 2 Lessons 4 and 5
Status: BUILT, waiting for review. Built from `design-angles-4-5.md`. Fingerprint: see `build/FINGERPRINT.json`. Tests: `naming.test.mjs`, `naming-play.mjs`.
| Part | What was built |
|---|---|
| Space door | New puzzle `door-pick.js`, 36 questions. Shut and still, the same picture for every question, until the lever. Then it turns by exactly the angle of the question and waits a moment at the dashed right angle. Two sweeps for joined angles. Hugsby sits on the handle |
| Slingshot | Five new kinds: four angles to fire (acute or obtuse), estimate, difference, work back, equal parts and a bit. For the first and the third the tower stays in the clouds after a first miss and nothing is said about the side it lies on, because either would show the answer |
| Estimating | No numbers or marks on the protractor, on the page or for screen readers, until the hit or the second miss. Then one row, counted from the first side |
| Munchers and drawings | As in Lessons 1 and 3. Afterwards each angle is named |
| After an answer in words | `angle-figures.js`: three groups, sentences, lines, set squares, nearest estimate, range |
| Marked answers | The importer works out all 200 again, from the picture or the text, and stops at a wrong one |

Decisions: the design says "a small picture where one can be drawn plainly" for the true or false sentences; all 14 have one. "Missed again ... the right angle" would be ambiguous in English where right angles are the topic, so Lessons 4 and 5 say "shows the answer". A label that finds no place lower down on a phone may stand at the top of the sky, and the sky then fades out over 10 pixels instead of 46. Lessons 1 to 3: questions, pictures and play are unchanged.

New optional lesson fields: `door`; `scene.est`; `angles.named`; seven kinds of `reveal`. No new saved data.

Not tested: a real phone, Safari, a screen reader, sound by ear, a child. The new Korean text has not been read by a Korean speaker.

## 2026-12-25, after QA recheck 5 (merge room and album)
Input: reviews/qa.md, recheck 5, on build `3d28a965`. New fingerprint: see `build/FINGERPRINT.json`. Tests: `evolve.test.mjs`, `evolve-play.mjs`, `angles-play.mjs`, each named by issue ID.
| ID | Change |
|---|---|
| QA-26 | `core.js`, new `tabs.js`: before every save, every new screen and every merge the stored copy is read. If another tab saved since, its data is taken over and only what this tab did since is added. Rescues, records and merges are never below the stored ones. No revision number is needed: the stored text itself shows that it changed. `resets` counts resets (saved only after the first one), so old progress stays cleared; a flight open in the other tab is then not kept, as after a reset in its own tab. `engine.js` listens for `storage` and for the page becoming visible and draws map, lesson list, base, album and room again without moving focus. Saving off in one tab holds in all. The language of an open tab does not change by itself |
| QA-24 | `lesson-flight.js`: the button is worked out again when the picture has loaded |
| QA-27 | `merge-room.js`: a held Enter or space does nothing in the window |
| QA-28 | `evolve.css`: in English on the narrowest cards the arrow on "Merge!" is left out |
| QA-29 | `merge-room.js`: leaving the room puts a held alien back |
| QA-30 | The families she freed are saved with an unfinished flight (`who`, digits 1 to 4). Flights begun before this build use the old way |
| QA-31 | The window scrolls to the picture when the show starts |
| QA-32 | A tap on the card ends the small show. Presses on "Merge!" still merge at once, so many in a row stay quick |

Known limits: two tabs that save in the very same instant can still miss each other's last step. If saving is off, nothing tells another open tab about a reset; it hears of it when the tab that was reset is still open and saving is switched on again.

## 2026-12-25, after the reviews of Unit 2 Lessons 1 and 3
| ID | Change |
|---|---|
| A11Y-B28 | `moon-pick.js`: arrow keys scroll the chosen moon into view |
| A11Y-B29 | `i18n.js`: ①–④ are read as numbers and the signs between them as "then". Test over all 200 explanations and choices, both languages |
| A11Y-B30, B34 | `sling.css`: the number's focus ring stays inside its own box, in ink; protractor numbers keep their letter spacing |
| A11Y-B31, B32 | `lessons.css`: with large text the answer tag stands above the words, the counting picture fits its card |
| A11Y-B33 | `angle-art.js`: star fruit has its seeds |
| QA-23 | Room for the four cards is measured from the window. On a phone held sideways Hugsby waits in the corner beside them |
| QA-24 | Phones: a "Four moons" button with a down arrow while a picture hides every choice. It scrolls to them and goes away |
| QA-25 | A slingshot question reopened after two misses scrolls to where the miss left it |

## Accessibility design requirements
| ID | What was built |
|---|---|
| D01, D04 | Prompt with coordinates, stepper values and equation stay as HTML text, also in the boss. Text list of the latest three flights; newest equation and gaps visible |
| D02, D03 | "Your path is 2 1/3 above the moon." One helper, `RR.spoken`, writes spoken maths; true minus sign on screen |
| D05 | Grid unit 16–30 px, one column when steppers do not fit, axis numerals move to the free side, zoom not blocked |
| D06 | Bars stick only from 480 px high, never in one column; scroll padding follows their heights |
| D07, D08, D09 | `aria-disabled` lever with visible reason; cells keep focus and name; stepper groups with limits announced; fixed b is text |
| D10 | One status region; a miss gives one message; a hit moves focus to Next instead |
| D11, D12 | One switch for all letter and number keys; tap does all that drag does |
| D13, D14 | Picture prompt, picture demo, picture worked example, icons on buttons, equal text; read-aloud only with a local English voice |
| D15, D16 | Native dialogs with focus return; heading focus and page titles; two-colour focus ring, system colours in forced-colors |
| D17, D18, D19 | Less motion applies at once; coming planets are plain list items; numbered dashed ghosts, outlined path |

## Other issues
| ID | Change |
|---|---|
| D-01 | Whole-number check needs gate and moon. A test tries every stepper setting on all 20 gate puzzles: one line each |
| Tag decision | `one_point_only` applies only when no other tag matches, so `sign_error` and `rise_run_swap` keep their feedback in step 4 |

## Strings added to content.json (`ui`)
`gapPathAbove`, `gapPathBelow`, `targetMoon`, `targetGate`, `stepNow`, `stepMax`, `stepMin`, `startFixed`, `cellIn`, `cellOut`, `flightLog`, `bossGo`, `baseNext`, `baseFull`, `adultRepeat`. No existing text or puzzle changed.

## Differences from the design, for review
- Ghost tags show the launch number (1, 2, 3, 4...) so they match the flight list; dash styles still repeat every three.
- On wide screens in Planet 2, Hugsby has his own column beside the grid, not a strip above it. In landscape phones that strip is left out for space; the lamps and boss lines stay.
- On landscape phones the lever comes before the result text in Planet 2, so it stays on screen.
- The title lettering sits on the sky with a thick solid outline instead of a panel.
- Cells can be dragged in any direction by touch. A swipe that starts on a cell does not scroll the page; swipes anywhere else do.
- Repeated check puzzles are left out of the adult count and the adult note says so.

## Review round 1 (reviewed build 98281025cf7b..., all fixed in the build named in `build/FINGERPRINT.json`)
Tests: `logic` is `tests/developer/logic.test.mjs`; `play` is `tests/developer/play.mjs`, where check names start with the issue ID.

| ID | Change | Test |
|---|---|---|
| QA-01, QA-04, QA-05 | `validator.js` rewritten. It checks the type of every field the game uses: text, ids, switches, support names, rule limits, boss size (3 or none), puzzles and worked examples. Each puzzle type now has `validateRules` and `validateExample`. A bad file is never blamed on the connection | logic: fuzz deletes or retypes every node of content.json; each file is refused in plain words or every puzzle still computes. Also named cases |
| S-02 | `RR.esc` escapes file text and values at every place that builds HTML or SVG from a string (gap labels, cell numbers, worked examples, maths text), whatever the validator says. Everything else uses text nodes | logic, play |
| S-01 | Saving off keeps only `{"v":1,"settings":{"save":false}}`. The note says the choice is remembered | play |
| S-04 | New `triedWithStudents` flag, separate from `isSample`. Missing or false keeps the "not been tried with students yet" line. Text split into `adultSample` and `adultUntested` | play |
| S-05 | Page description names only sums to 20 and y = mx + b | play |
| QA-02, QA-03 | Tall moon base laid out again: buildings higher, aliens either side of the "40" plot and in rows on the left, Hugsby alone at lower right. Up to 11 aliens are drawn beside him, 14 without him; the count in words is exact. Hugsby is smaller on phones held sideways, where he covered the "20" plot | play: 6 sizes, 9 rescue counts, with and without Hugsby |
| QA-06 | Saved values must be the right kind; counts must be whole numbers of 0 or more | play |
| QA-07 | Gap labels pick the least crowded spot level with their own bar, with a short pointer to it | play: wrong launches at 3 sizes |
| QA-08 | Boss miss on a phone held sideways: report sits beside Hugsby and is shorter: no gap squares (still on the track) and no written Hugsby line (still announced, and he giggles), so cells and lever stay on screen | play |
| QA-09 | Hop numbers are drawn above the moon and rocket, and slide along the arc to avoid them | reviewer's `overlap.mjs` |
| QA-10 | "Loading the puzzles..." shows until the map opens | play |
| A11Y-B01 | Letting go over a cell's own place counts as a tap, however far the finger slipped inside it. Touch slips up or down no longer turn into a scroll | play: 7 slips by mouse and by touch |
| A11Y-B02, B03 | Read-aloud button in the demo, stopped at each new step; focus moves before Next step is hidden | play |
| A11Y-B04, B07 | Equation described once after a hit; no double stops; the coach number is not read out | logic, play |
| A11Y-B05 | Drawing panels and cell numbers keep their own colours in forced-colours mode | play |
| A11Y-B06 | Layout runs again when the text size changes | play |

Not changed: S-03, the name. That is the owner's decision.

New `ui` strings: `loading`, `adultUntested`, `errOdd`, `errNeed`, `errWant*`, `errValue*`, `errId`, `errWhole`, `errPoint`, `errExtra`, `errAlike`, `errExample`, `errBoss`. Changed: `adultSample`, `setSaveNote`. No puzzle changed.

Stricter than before, for anyone writing puzzles: at most three equal cells in a puzzle (each button needs its own name), and no `gate` on a slope-only puzzle.

## Lessons and languages (built from `design-lessons.md`)
| Part | What was built | Test |
|---|---|---|
| Lesson file | `tools/import-lessons.mjs` writes `lessons/4-1-U1.json`. Question, choices, answer and explanation are copied unchanged. In the 40 number-line pictures only the label size changed (16 to 24 units), because labels were about 10 px on a phone | lessons.test: import again, compare every word, 9 kinds of damage, unsafe pictures |
| Explanations | 650 of 700 questions have a moving explanation: 428 place charts, 126 hops, 86 orders of size, 10 digit rows. All of Lesson 7 has one. The other 50 show the written explanation only | lessons.test works each one out again from the English text with separate code |
| Moon pick | Aim, launch, dust puff on an empty moon, tip, second try, collecting flight, boss for the last three | lessons-play: Lesson 7 in three languages, one flight of each other lesson |
| Question choice | All 100 before any repeat; missed skill comes next at its level; review list | lessons.test: 20 random runs of 10 flights for each lesson, with and without misses |
| Languages | Korean, English, Both, everywhere, also for the sample planets | lessons.test: no missing Korean text; lessons-play: no wrong-language text on any screen of three full flights |
| Layout | Six sizes; tiles when text is short, moon and wide card when long | lessons-play: 14 question types at 6 sizes, and all 700 at 360 px |

Decisions taken where the design left room:
- "New before repeated" is stronger than "spread the skills". Near the tenth flight a skill can come twice because only that one is left.
- A review skill is used at the level it belongs to, so it is not always the first question.
- "More like this" repeats the line-up of skills with new questions.
- A hint keeps the star. The adult record counts only first launches without a hint as right.
- On phones there is no room for a place chart beside the moons after a miss, so the moon labels themselves line up as the chart.
- In Both, the reveal shows the Korean digits large and the English commas small. The interface, tips and buttons are Korean only, as designed.
- Planet Quillow (coming later, no content) gave its place to Large numbers. The "Sample questions" label moved from the top of the map to the two sample planets.
- Changing language in Settings on a finished sample puzzle takes effect at the next puzzle; everywhere else at once.
- S-05: the page description now also names large numbers. Language buttons are 44 px like all other targets.

Not tested: a real phone or tablet, a screen reader, the Korean device voice, a child. The Korean interface text has not been read by a second Korean speaker.

## Lesson review round (reviewed build 4a751db5bdb6...; fixes in the build named in `build/FINGERPRINT.json`)
Test names: `lessons.test` is `tests/developer/lessons.test.mjs`; `lessons-play` checks carry the issue ID in their name.

| ID | Change | Test |
|---|---|---|
| LE-01 | Greatest, smallest, real-life and different-form questions: after the answer the moons keep their digits in place columns, the first place where the answer differs from its nearest rival is ringed on both, and one computed line says why ("2525004와 2525001: 일의 자리에서 4 > 1"; with different lengths, the digit counts). Particles are worked out. The line also shows on wide layouts and on questions with worded choices | lessons.test: the line is worked out again by separate code for every such question, ko and en. lessons-play: columns and ring at 7 sizes |
| LE-02, LE-06 | "For adults" is on the lesson screen too. Per skill: right alone, right with a hint, missed, for all flights and for the latest. One question to ask, per lesson (`ask`, written by the importer; Lesson 2 has none) | lessons-play, lessons.test |
| LE-05 | Different-form questions: the tip comes first, the digits with the second hint, the example after that | lessons-play |
| QA-11 | Phones held sideways (540 px wide or more): two columns, and Next or the lever stays at the bottom of the left one | lessons-play: all of Lesson 7, pick, both misses and done, at 6 sizes in ko, en and both |
| QA-12 | After a miss the page scrolls so the tip and every remaining moon are above the bar | lessons-play: all of Lesson 7 at 360x640, ko and both |
| QA-13 | Owner's decision: resume. The flight is saved at every question, hint and launch, and opens at the same question with stars, tries and moon order. "Start over" is beside the welcome-back note and in pause. Nothing is kept when saving is off | lessons-play, lessons.test (also damaged saves) |
| QA-14 | A comma stays with the number before it | lessons-play: 700 questions at 4 sizes |
| QA-15 | In Both, the Korean number comes first in the order picture, with the English one small below it | lessons-play, with LE-01 |
| QA-16 | A lesson file error is named in the language now chosen | lessons-play |
| A11Y-B08 to B16 | B08 digits sized from their own panel. B09 comparisons, minus and particles read out correctly. B10 no break inside heard numbers. B11 focus is never lost. B12 Korean words inside English carry `lang="ko"`, also in spoken messages. B13 200% text. B14 44 px targets. B15 Both reads the English lines when only an English voice exists. B16 map rocket clear of planets at 7 sizes; left-out hops are said | lessons-play and lessons.test; reviewer's `lesson-*.mjs` |
| S-06 | The lesson adult note says the questions have not been tried with students. The English no longer says hinted launches are left out: they are counted apart, in the panel and in the note | lessons-play |
| S-07 | `assets/LICENSES.md` lists `lesson-sprites.svg`, its source, and the 40 lesson pictures from the owner's file. Their author and terms are still for the owner to confirm | read |
| S-08 | Reset says what will be cleared, lesson records included | lessons-play |
| S-09 | Lesson pictures pass an allow-list of drawing elements and attributes; anything else is refused | lessons.test |

Found while testing and fixed: the bar behind Next dimmed the whole page at 200% text on a computer; the "Nobody here" label covered a line of the moon above on phones held sideways (only with some moon orders).

Saved data: a question's entry was `[seen, right]` and is now `[seen, right alone, right with a hint]`. Old entries load; right answers count as right alone and older misses that cannot be told apart from hinted ones are kept as "unknown" and shown on their own line ("from before hints were counted"). New fields: `last` (latest flight) and `now` (unfinished flight).

Decisions: leaving with the back button also keeps the flight. On short screens the small comma form is hidden after the answer, because the digits are already in columns. With large text on a phone, long numbers stand in rows of four digits.

New `ui` strings: `decidePlace`, `decideLength`, `lessonResume`, `resumeNote`, `startOver`, `jumpGap`, `adultTotal`, `adultLatest`, `adultEarlier`, `adultNone`, `adultAsk`. Changed: `resetAsk`, `resetNo`, `adultSkillTitle`, `adultSkillNote`. Removed: `adultSkill`. No question, choice, answer or explanation changed.

Not changed: LE-03, LE-04, LE-07 and S-03 (owner's decisions). At 320 px together with 200% text a few labels are still tight (beyond what WCAG AA asks).

Tested in Chromium only. Not tested: a real phone, Safari, a screen reader, the Korean device voice, a child. The new Korean text has not been read by a second Korean speaker.

# Angle slingshot: Unit 2, Lesson 2
Status: BUILT, waiting for review. Built from `design-slingshot.md` and the slingshot part of `art-spec.md`. Hashes: `build/FINGERPRINT.json`.

| Part | What was built | Test |
|---|---|---|
| Questions | 100 questions of Lesson 2. 88 pictures became scenes with exact degrees, each checked against the marked answer; 12 questions in words keep the moons | sling.test; the original file with 20 answers altered is refused 20 times |
| No hint before release | The arm stays on the first side while the number changes and however she pulls. A hidden tower's scene has one place and size for every answer | sling-play, sling.test |
| Ways to play | Pull and let go, buttons, arrow keys, typing, number pad; four children as cards | sling-play: five whole flights |
| Misses | First: tip, never the answer, with its own tip for the wrong row. Second: green line, right row, explanation; then only the right number fires | sling-play: seven kinds of question |
| Captain Grumpy | Castle of three floors for the last three questions; at the end he sweeps the moon base | sling-play |
| Map | Phone columns, label sizes and the parked rocket changed so that three planets fit in the first group | lessons-play A11Y-B16, play |

Found while testing and fixed: digits typed after a miss were added to the old number; bringing the pouch back to its place fired; the captain was drawn tiny because of a shared class name; English planet names covered each other on phones; hidden sprite originals were animating all the time.

Smaller screens: on 360x640 phones and phones held sideways the four readings stand only on the cards (screen readers still hear them in the question), and the line "You missed" is left to screen readers while the tip shows. In Both at 360x640, 12 of 88 questions need up to 32 px of scrolling after a miss; question, number and button stay in view.

Saved data: an unfinished flight's entry has a sixth field, the missed angles. Entries without it load. `hugsby` keeps one bit for each planet; the bit of the Angles planet is the captain.

Tests changed: `lessons.test` QA-13 expects the new field; `play` S-02 leaves the new ids `art` and `boss` alone; `play` S-05 expects the new page description.

One older check (planet 1, three misses, desktop) failed once while four browsers ran side by side and passed in every other run; the cause was not found.

Tested in Chromium only. Not tested: a real phone, Safari, a screen reader, sound by ear, a child. The new Korean text has not been read by a second Korean speaker.

## Slingshot review round (reviewed build 857160b25e80...; fixes in the build named in `build/FINGERPRINT.json`)
Status: FIXED, waiting for rechecks. Test names: `sling.test` is `tests/developer/sling.test.mjs`; `sling-play` checks carry the issue ID in their name.

| ID | Change | Test |
|---|---|---|
| QA-17 | The laugh looks for a free place near the pirate's head, clear of the protractor, labels, rocks and his face, and moves with the scene. With no free place it is left out. It goes away before the green label is drawn | sling-play, 4 sizes |
| QA-18 | The label of a shot into the sand stands beside its line below the protractor. On the smallest screens there is sometimes no room there; then it stands outside the rim on that side. All labels search further before giving up | sling-play, sling.test |
| QA-19, A11Y-B23 | Minus, plus and number shrink with the width they have. "Type it" goes on two lines | sling-play, 8 sizes, 3 languages |
| QA-20, A11Y-B24 | Names never break. Narrow cards drop the ball and put the name above the reading. "Missed" has its own line below. Large-text labels as proposed | sling-play, all 14 questions |
| QA-21 | A phone turned in mid-shot shows the whole scene scaled, also while paused; it is laid out again when the shot has landed | sling-play |
| QA-22 | On small phones the line "Missed again" is left to screen readers after the second miss, and the page scrolls so that the whole protractor stands above the buttons with the report still in view | sling-play |
| A11Y-B17 | Sizes and row names as proposed. With large text "Type it" stands under the number | sling-play |
| A11Y-B18 | The three lines of questions 081 to 090 are red (#FF8274) | sling-play |
| A11Y-B19 | Scene text and the first-miss message say which side the shot passed, never by how much | sling-play, sling.test |
| A11Y-B20 | A digit that would pass 180 starts a new number; the tip shows only for 181 to 199 and names the delete key | sling-play |
| A11Y-B21, B22 | The number is a `div` spin button; "Type it" is a button beside it. Focus moves to the number before the pad closes; a key press after a finger slid off counts | sling-play |
| A11Y-B25, B26 | As proposed | sling-play |
| A11Y-B27 | The texts speak of the solid line with the tick | read |
| LE-08 | Own coach line; after the answer the tower's line is labelled "나 160°" | sling-play |
| LE-09, LE-13 | Own tip for 5 or 10 off on the right row, for readings from 0 and "who". The wrong-row tip comes first and is used only for readings from 0, "who" and "fixing" | sling.test |
| LE-10, LE-14 | New questions for Lessons 1 and 2; a line about measuring on paper in the adult panel | sling.test, sling-play |
| LE-11 | 031, 039, 040: think of the right angle. 029, 030: the general tip | sling.test |
| LE-12 | Only until her first launch in the lesson, a flight opens with "Reading from 0 on the right" | sling.test, sling-play |
| S-10 | Row for `lessons/4-1-U2.json` in `assets/LICENSES.md`. The author is still for the owner to confirm | sling.test |

Where this differs from the proposals: B20's Korean tip says "지우기" (the name on the number pad), not "Backspace". B23 and B24 go by the width of the control, not of the screen.

Tests changed: `sling.test` expected the wrong-row tip in every kind of question (LE-13); `sling-play` expected a refused digit (A11Y-B20). QA's `sling-all.mjs` still expects the wrong-row tip for all kinds and needs the same change.

New `ui` strings: `slingCoachGap`, `slingNear`, `angleB`, `shotOver`, `shotUnder`, `nudgeRight`. Changed: `slingMatch`, `slingRange`, `slingMissTwice`. New optional lesson fields: `paper`, `opening`. No question, choice, answer or explanation changed. The saved data has no new fields.

Tested in Chromium only, with emulated phones. The new Korean text has not been read by a Korean speaker.

# Merge and evolve
Status: BUILT, waiting for review. Built from `design-evolve.md` and the "evolved aliens" part of `art-spec.md`. Hashes: `build/FINGERPRINT.json`.

| Part | What was built | Test |
|---|---|---|
| Counting | `rescues` stays the only number of aliens. `merges` holds merges per family and stage; everything else is worked out | evolve.test |
| Families | They come in turn over all rescues, and the flights now show them in that order, also the three the boss holds. Before, every flight began with family 1 and brought only one of family 4 | evolve-play: two whole flights, seen against base |
| Merge room | Cards per family; one button per pair, or drag; a press during the show ends it and works at once; a held key merges once | evolve-play: all stages by button, by drag, by keys; 20 merges in a row |
| New stage | Large, with name, burst and confetti; a double tap does not skip it | evolve-play |
| Album | 4 by 6, silhouettes, "more to go" for the next one | evolve-play, evolve.test |
| Ways in | Two buttons at the base; a panel at the end of a flight when a pair is ready | evolve-play |
| Saving | Old saves open with babies only; a count that cannot be true is dropped with the ones built on it, and those aliens are babies or the lower stage again; reset clears; saving off writes nothing | evolve.test |

Decisions: no second save field for real families, because the flight follows the count. A stage she has made before gets a show of 1.7 seconds on its card instead of the large one, so that many merges stay quick. The base still says how many she rescued, not how many stand there after merging. "One more!" on a card means one more of that stage.

Also changed: confetti was all red and now has its six colours (also at the end of every flight).

New `ui` strings: `mergeRoom` to `goMerge` in both content files.

Tested in Chromium only. Not tested: a real phone, Safari, a screen reader, sound by ear, a child. The new Korean text has not been read by a Korean speaker.
