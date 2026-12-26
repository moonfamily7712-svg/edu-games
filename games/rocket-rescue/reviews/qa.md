FAIL

# QA review 13: Unit 4 Lesson 5 (Star Dock, patterns); recheck of QA-62 to QA-71
Reviewer: qa-tester. Date: 2026-12-26 (machine clock). Scope: frozen copy in /tmp/frozen-u45, design-dock.md (last section wins), learning-unit4.md sections 2 to 6 and 9. Earlier reviews are kept below, unchanged.
Build fingerprint: `4cb80dd129edb4008d560fe67120a40ccaabae605d8b31bb1dbb0bd4098ff0bd` (worked out again from the files after testing: MATCH).
Inputs (SHA-256): design-dock.md `bb49c086c331e67f4c452186fe258e4843d573901698e40a29c44492bfcbf7bf`; learning-unit4.md `848d2dbfcb601ae8ccdd2323ecfff9b123fda5ec126ad3a41d2b3c42b973de50`; build/lessons/4-1-U4.json `6fdb0fa443c6b3d4e48b37232f02ac890b9f8d1243bbc30cd2c5b6a44f61b147`; build/content.json `74d7fe3c15269bf221d30c25b3a050ca5d8fb6418e115a8e4447042c4ac36632`; build/content.ko.json `3fcad9920a4d994bdfcc27953d447467cc8ee6154e08fea1db9bef539a222fad`; dist-preview/rocket-rescue.html `87e34ecf0560037b754a3e0ef08171accecc4eaf847dc7a89ef92de918051402`; Dan's file `99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e`.

**Lesson 5 has no Blocker and no Major finding.** It has two Minor and two Polish findings (QA-79 to QA-82). All 100 answers, rows, gaps, groups and counts are right, and the answer is never given early. QA-62 to QA-71 are fixed. The verdict is FAIL only because this build still has the two Major findings QA-72 and QA-73 in Lessons 3 and 4, which are being mended elsewhere.

## Checks
Headless Chromium only; phones are emulated by screen size. The developer suites were not rerun. Scripts are in `/tmp/qa-u45`. Moves, rows, repeats and counts were worked out from Dan's words and SVG pictures, not from the game's data. Most runs used a sped-up clock.

| Check | Result |
|---|---|
| `data.mjs`: words, choices, answers, explanations against Dan's file; each row, each repeat, each far number and each count followed step by step | Equal; one right choice each, the marked one. Only one kind of move fits each row with a gap. No figure has a symmetry |
| `tips.mjs`: the tip for Dan's 300 wrong choices and for every number from 1 to 999 | Tests, order and "Seen" numbers as in section 4. They fit, except QA-80 |
| `all.mjs`: all 100, Korean at 390x844 and English at 1280x800: right, wrong then right, wrong twice. Figures measured block by block; text, labels, live message, voice after a miss | Before and after a miss only what section 5 allows. At the end: rows, filled gap, wagons of four plus the last lights ("number 69": 17 wagons, light 69 under light 1), all 9 to 36 figures of a count and their rings true. Choices do not differ in their markup. Live message and screen say the same. Records, review list and focus right. The small example fits its sentence in all 12 |
| `show5.mjs`: every frame of the show and of the first miss, all 100 | Turns go the named way by the named amount, flips fold as often as they should, sums and counts agree with what is seen, no alien leaves the picture. 2.9 s at most |
| `flick.mjs`, `flickw.mjs`, `win.py`: 16 shows at normal speed, 390x844 and 1280x800, method of the last review | At most about 16,100 px² flicker within 341x256 (limit 21,824). The parade and the lights stay below the limit. The method is rough |
| `edge.mjs`: empty, 0, 007, letters, four digits, the same answer again | No try lost, the reason is named; a number is cut at three digits |
| `hands.mjs`, `burst.mjs`, 7 kinds at normal speed: bursts of 3 to 5 taps; reload in mid-show and at the end; three languages after a miss | One try each. Four or five taps over about half a second after a right answer open the next question (known, not a finding). Question, tries, order, tip and the new entry are kept |
| `misc.mjs`, `misc2.mjs`: hint once and twice, "Picture in words", less motion | A hint costs the star, not a place on the review list. The worked example never holds the answer. Less motion: end picture at once, nothing moves |
| `flight.mjs`: Lesson 5 with keys only from the map, preview file, normal speed, two misses (English 1280x800, Korean 390x844) | 8 stars, 10 aliens, Hugsby, three locks and the ending right, both missed skills under "Practise next", 41 seconds |
| `sizes.mjs`, `vis.mjs`, `shots.mjs`, `big.mjs`: 7 kinds before, after a miss, at the end: 320x568, 390x844, 844x390, 1280x800, in one language, Both, with 200% text; also 360x640, 568x320 and other small screens | No sideways scroll, no cut words. Targets 44 px (Next 43 px at 844x390, 40 px at 320 px wide; the number box stands in a larger one). Tiles 55 px at 320 px, 46 px in a row of six. See QA-79 |
| `a11y.mjs`, `re.mjs`: names, roles, states, focus at six sizes | All named; shapes and answers are radio buttons with state; figures are described by their own rows, without comparing. Focus never covered. See QA-81 |
| `plan.mjs`: 200 first, second and third flights of each lesson without a miss, by the rules of the game | Boss questions as in section 6 of `learning-unit4.md`; the opening question was right in both real first flights of Lesson 5 (not checked for Lessons 1 to 4). "Next shape" never before "How the pattern was made", "Predicting" never before "Shapes that repeat" |
| `hid.mjs`, `mash.mjs`: hidden tab, phone turned in the show and at the end; 4 minutes of random taps and keys (13,250); storage blocked | Right; no error, no dead end |
| `old2.mjs`, `old3.mjs`: whole flight of all five lessons of Unit 4 and of U1 L3, U2 L4, U3 L5; the map at five sizes | 10 stars each, no error, no overlaps |

## Earlier findings
| ID | State | Evidence |
|---|---|---|
| QA-62 | CLOSED | "Start over" and "Picture in words" wholly free in 17 questions of the five lessons at 844x390 (Both and English), 640x400, 568x320 |
| QA-63 | CLOSED | Entry kept through three languages: 12 kinds of Lessons 1 and 2, 7 kinds of Lesson 5 |
| QA-64 | CLOSED | 360x640: before the answer 66 px of the grid under the panel (169 before), 4 to 16 px in the others; after a miss the grid and her flight are in view |
| QA-65 | CLOSED | One line left out in all move questions with two directions: tip V19. The ten answers that equal the gap get V7, which is right |
| QA-66 | CLOSED | 844x390, Both, L2-030: tip and message in view |
| QA-67 | CLOSED | All four unit names 25 px at 200%, 18.7 px at 150%, at five sizes |
| QA-68 | CLOSED | All 130 Korean texts of Units 3 and 4 with "…" between numbers: no bare sign left |
| QA-69 | CLOSED | All 34 pad questions of Lesson 5: "답은 ②예요", "답은 ③이에요" |
| QA-70 | CLOSED | L2-083: the 5 stands beside the ship |
| QA-71 | CLOSED | Question 8 is the planned skill in 600 of 600 flights of each of the five lessons |
| QA-72 to QA-78 | Not rechecked, being mended elsewhere | In Lesson 5: only **QA-74** is here too (all 90 questions with choices: pick, then Enter, nothing happens; a number key by mouse, then Enter: not sent). QA-72, 73, 75, 76, 77 and 78 are not in Lesson 5 |

## New findings
Owner for all: game-developer. Wording of QA-80 also learning-designer.

| ID | Severity | Steps | Expected | Actual | Fix |
|---|---|---|---|---|---|
| QA-79 | Minor | Phone held upright with text at 150% or 200%, right answer in "How the pattern was made" (L5-003) or "Describing patterns" (L5-071), 34 questions (`big.mjs`, `big2.png`) | The whole row can be seen (WCAG 1.4.4) | The box with the answer lies on the picture. At 390x844 the lights 1 to 5 are half covered in L5-003 and wholly in L5-071; at 320x568 and 360x640 also part of the figures, up to 24 px. Scrolling does not help. At 130% it fits | Measured (L5-071, 390x844, 200%): the picture is 310 px high (`dock.css` line 290, `[data-big=yes]` minimum height) in a row of 209 px (`dock-pattern.css`, finished row `var(--dp) + 30px`). Drop that minimum for finished pattern questions, or let the row be at least 310 px |
| QA-80 | Minor | L5-057 (number 16) or L5-083 (number 32): press Hint, or pick the 2nd or 3rd shape. All 10 questions without a remainder | A tip that helps when nothing is left over, a mistake that section 1 names | "Take away full groups, then count on." After 16 there is nothing to count on, so the tip ends nowhere. P8 is right but comes only for the 1st shape. Section 4 asks for it this way | P9 with an ending for both cases, which gives nothing away: "One group ends just before the 1st shape comes back. How many full groups fit? Where does the last one end?" Korean by the learning-designer |
| QA-81 | Polish | "Counting matching shapes", for example L5-092, at the end, open "Picture in words" | Words for the 15 figures shown | "A row of 5 shapes. ... With a ring: 1, 3, 5, 7, 9, 11, 13, 15." Rings on shapes that the row does not have | At the end say "A row of 15 shapes. The first five:" and then the rings |
| QA-82 | Polish | Korean, 390 px wide, all 34 questions with a gap, for example L5-041 | "?에" on one line | The line ends with "?" and the next starts with "에 알맞은", so it reads as if the first sentence were a question | Keep "?" and the word after it together, as `i18n.js` does for other signs |

## Not tested
- A real phone or tablet, Safari, Firefox, a real screen reader, sound by ear, a child. iPhone coverage is not claimed. These stay open for release, or Dan accepts them by name.
- Korean wording by a Korean speaker. 10 minutes without a break (4 minutes of random input, 41 seconds a flight). Slow network, forced colours.
- Flicker with a certified tool. Other lessons of Units 1 to 3.

Next: game-developer (QA-79 to QA-82 together with QA-72 to QA-78), then a recheck on a new fingerprint.

---

FAIL

# QA review 12: Unit 4 Lessons 3 and 4 (Star Dock, flips and turns); recheck of QA-60 and QA-61
Reviewer: qa-tester. Date: 2026-12-26 (machine clock). Scope: frozen copy in /tmp/frozen-u434, design-dock.md (last section wins), learning-unit4.md sections 2 to 6 and 9. Earlier reviews are kept below, unchanged.
Build fingerprint: `c6ae77baa321f9b46bf8bcb7bbbf578bc9cb48c5bce1bfff2115b7cb288512bd` (worked out again from the files after testing: MATCH).
Inputs (SHA-256): design-dock.md `bb49c086c331e67f4c452186fe258e4843d573901698e40a29c44492bfcbf7bf`; learning-unit4.md `848d2dbfcb601ae8ccdd2323ecfff9b123fda5ec126ad3a41d2b3c42b973de50`; build/lessons/4-1-U4.json `34a6187de5f3a9cd1deb4bda34f3f560447ebb763c823a863ffb086cbdf7bb59`; build/content.json `66246d855ebdc340c28c8a6775861ba6af5dc1759a73b9a05fbdca0a50354531`; build/content.ko.json `6fd6951c8bddc4ac2ab440040ca5ecc60bd6fbf985f0553ae2d13f0c12289251`; dist-preview/rocket-rescue.html `05235bc900486a60471f33904953a5ef52cfdb5999bfb6cdb4c40a76d3461cce`; Dan's file `99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e`.

Two Major findings: a tip that calls her wrong pad "the same as before the flip" when the question asks for the figure before (QA-72), and too much flicker when a ship flips or turns many times (QA-73). Two Minor, three Polish. All 200 answers, pictures and moves are right, and the answer is never given early. QA-60 and QA-61 are fixed.

## Checks
Headless Chromium only; phones are emulated by screen size. The developer suites were not rerun. Scripts are in `/tmp/qa-u434`. Flips, turns, number cards and clock answers were worked out from Dan's words and SVG pictures, not from the game's data. Most runs used a sped-up clock.

| Check | Result |
|---|---|
| `data.mjs`: words, choices, answers, explanations of all 200 against Dan's file; blocks and digit strokes read from his pictures and moved | Equal; one right choice each, the marked one |
| `tips.mjs`: the tip for Dan's 600 wrong choices and for every number from 1 to 9,999 (clock 1 to 12); groups and stills | Tests as in section 4. Tips fit, except QA-72 and QA-76. All groups add up (9 = 4 + 4 + 1, 7 = 4 + 3, flips 7 = 6 + 1); every still is the right figure |
| `all.mjs`: all 200, Korean at 390x844 and English at 1280x800: right, wrong then right, wrong twice. Text, labels, values, live message, read-aloud after a miss; figures measured block by block | Start figure, pads, own wrong move, stills and end picture true; the ship stands on the right pad. Nothing early. Pads do not differ in their markup. Live message and screen say the same. Records, review list and focus right |
| `show.mjs`: every frame of the show in all 200, and of all 69 own wrong moves | Turns go the named way by the named amount and never mirror. Flips fold over the named side and never rotate. 2.9 s at most |
| `edge.mjs`: empty, 0, 007, 13, 99, letters, five digits, a pasted long number; all 12 entries in all 6 clock questions; the same answer again | No try lost; the reason is named. 0 and 13 to 99 are refused on the clock |
| `hands.mjs`, 16 kinds at normal speed: bursts of 3 to 5 taps on Fly; reload in mid-show and at the end; three languages after a miss | One try each. Five taps 0.25 s apart after a right answer open the next question (known, not a finding). Question, tries, order and tip kept. The new pick is lost at a language change: QA-63, here too |
| `misc.mjs`: hint once and twice, "Picture in words", less motion | A hint costs the star, not a place on the review list. The worked example never holds the answer; L3-029 gives the tip again. Words of the figures right. Less motion: end picture at once, numbered stills |
| `flight.mjs`: both lessons with keys only from the map, preview file, normal speed, two misses each (Lesson 3 English 1280x800, Lesson 4 Korean 390x844) | 8 stars, 10 aliens, three locks, both bosses and endings right, both missed skills under "Practise next" |
| `sizes.mjs`, `vis.mjs`, `shots.mjs`: 16 kinds before, after a miss, at the end: 320x568, 390x844, 844x390, 1280x800, in one language, Both, with 200% text; 360x640 | No sideways scroll at rest, no cut words, targets 44 px (number box and Next in landscape 43 px or in a larger box). Over 120 screens looked at. See QA-75 |
| `a11y.mjs`, `contrast.mjs`: names, roles, states, focus, text contrast | All named; pads and choices are radio buttons with state. Pads are described by their own rows, without comparing. Text on plain backgrounds has 4.5 to 1 or more. See QA-75 |
| `flick.mjs`, `win.py`, `slow.mjs`: frames at normal speed, and slowed down | QA-73 |
| `hid.mjs`, `mash.mjs`: hidden tab, phone turned in the show and at the end; 4 minutes of random taps and keys (30,496); storage blocked | Right; no error, no dead end. The page was wider than the screen in 1 of about 500 samples; cause not found |
| `old.mjs`: whole flights U1 L3, U2 L4, U3 L2 and L5, U4 L1 and L2; the map at five sizes | 10 stars each, no error, no overlaps |

## Earlier findings
| ID | State | Evidence |
|---|---|---|
| QA-60 | CLOSED | L1-068, L3-086, L4-084, L4-095: 0 and Check gives "Write the number first.", no try used; after a reload the same question is there |
| QA-61 | CLOSED | L1-015, L2-013, L1-029: click an arrow, type, Enter: the ship flies. Marker: arrow keys, then Enter sends. Number questions of Lessons 3 and 4: type, Enter sends. For picked answers see QA-74 |
| QA-62 to QA-71 | Not rechecked, being worked on | Seen here too: QA-62 and QA-66 (as QA-75), QA-63, QA-69 (L4-069: "답은 ④이에요"). QA-71 also here: by the rules, in 200 first flights without a miss, question 8 of Lesson 4 was never "Finding the figure before the turn" but always "Turning several times"; in Lesson 3 it was "Flipping several times" in 90, otherwise "Flipping digits" |

## New findings
Owner for all: game-developer. Wording of QA-72 and QA-76 also learning-designer.

| ID | Severity | Steps | Expected | Actual | Fix |
|---|---|---|---|---|---|
| QA-72 | Major | L3-056: "A figure was flipped to the right and became the figure shown on the far left. What did it look like before?" Pick ④, the copy of "Now", Fly. Also L4-069 with ③. One such pad in each of 16 of the 25 "before" questions (6 flips, 10 turns), and a likely mistake | A tip that says she picked the figure as it is now | "It looks the same as before the flip. What does a flip swap?" The question asks for the figure before the flip, so this says that she is right, directly under "Not yet". In Korean: "뒤집기 전과 모양이 똑같아요." Section 4 gives F1 and T1 to these kinds too, but they are only true for "Which one is it now?" | Two new tips for `unflip` and `unturn` when the pad equals the figure "Now": "This is how it looks now. What did it look like before?" / "지금 도형과 똑같아요. 움직이기 전에는 어떤 모양이었을까요?" Test: F1 and T1 never in a "before" question |
| QA-73 | Major | Normal motion, right answer: L3-041 or L3-047 (6 flips), L3-042 (4 flips), L4-041, L4-046 (9 and 8 turns) | No more than 3 flashes in a second, or on a small area only (WCAG 2.3.1: 21,824 px² within 341x256) | With the count of `tests/accessibility/flash.mjs`: 39,000 to 51,000 px² at 390x844 (five questions), 44,000 to 66,000 at 1280x800 (two). One flip or turn stays at about 10,000 and less, a slide at 14,000. Slowed down to about 1,000 frames without compression, which also counts thin edges that a 60 Hz screen skips, L3-047 has 42,000, but a single flip (L3-001) 29,000 too. The dark edges, blue blocks and white dots cross the white sheet up to three times a second. The method is rough, so the accessibility reviewer should confirm. There is a second flaw: "6" is shown by only two folds, so what she counts does not match | Fewer fast moves: show a full group as one calm step (the ship stays, the group lights up, "looks like the start"), then only the rest at normal speed, for example 7 = 6 + 1 as one real flip. For 4 flips or turns play two slowly and light up the rest. Or no dots and thin pale edges while it moves. Then measure again |
| QA-74 | Minor | Computer, any of the 170 questions with pads or choices: press 2 (or click a pad, or use the arrow keys), then Enter (`edge.mjs`) | It is sent, as with numbers and moves since QA-61 | Nothing happens and nothing is said; the focus is on the pad. She has to go to Fly with Tab or the mouse. Unit 1 does the same. Also: click 5 on the number pad, then Enter: "55" | Enter on a pad or choice that is already picked sends it; Space goes on picking. After a click on a number key put the focus on the number box |
| QA-75 | Minor | 844x390, Both: L3-092, L4-034, L4-056. Tab to "Start over" and "Picture in words"; then one miss | Question, tip and focus can be seen | Before the answer the last 38 px of the question lie under the four choices, after a miss 38 px of the tip in L3-092. The focus is wholly covered on "Start over" (L3-092, L4-034) and "Picture in words" (L3-092) (WCAG 2.4.11). The small signs on the choices shrink to specks on the edge. In one language it fits | With QA-62 and QA-66: let the four choices scroll with the page in this layout. Signs at least 20 px, or none here |
| QA-76 | Polish | L3-081 (503 − 203), write 310. The same in 11 of the 17 sum and difference questions | A fitting tip | "Look at your carrying and borrowing too." There is none. As in QA-52 and QA-55 | Say the second sentence only where something is carried or borrowed |
| QA-77 | Polish | Clock, one miss, for example L4-096 (hand at 8, clockwise) | An arrow for the direction only | It always starts at 12 and ends near 10 (counterclockwise near 2), beside a hand at 8. It can be read as a move from 12 to 10. It never points at the answer | A short arrow of about 45°, starting at the hand |
| QA-78 | Polish | Phone, four steps, for example L3-042 or L4-042 | The row of stills in one line, or a clear break | The last still stands alone in a second line and its arrow is left behind in the first | Keep arrow and still together, or make five stills fit |

## As a player
- **Good:** this is the best part of the Star Dock. Seeing the page fold over or the clock arrow grow makes the answer clear in two seconds. The 180° card trick is fun. The stills "Start, 1, 2, 3" explain a lot.
- **Dull:** 113 of 200 questions are "pick one of four pads". After a wrong pad nothing moves, there is only text. The ship could try the pad and shake its head, which says no more than the words do.
- **Slow:** no. The show can be skipped, and a flight by quick keys took 34 to 40 seconds.
- **Confusing:** the tip of QA-72, and "6" with two folds (QA-73). "When ④ makes this move, it does not become the figure Now" is hard to read; "Flip ④ to the right: it does not become Now" would be clearer.

## Untested coverage and limitations
Release blockers unless tested or accepted by the owner in writing: **Safari/WebKit and Firefox**; **real phones and tablets, real touch**; **ten minutes at normal speed** (four were run).
Also untested: a real screen reader, sound by ear, slow or missing files, forced colours, browser zoom, two tabs, opening this save in the older build, contrast of the drawings and over colour gradients by measurement, a Korean teacher's reading, a child. The flicker was counted in 13 questions, not in all. In Units 1 to 3 only four flights.

## Next
Developer: QA-72 and QA-73 first. Accessibility reviewer: QA-73 and QA-75. Then a short recheck of `tips.mjs`, `flick.mjs`, `edge.mjs` and `a11y.mjs` on a new fingerprint. Owner: the three blockers above.

---

FAIL

# QA review 11: Unit 4 Lessons 1 and 2 (Star Dock); recheck of A11Y-B43 to B47, QA-58, QA-59
Reviewer: qa-tester. Date: 2026-12-26 (machine clock, about 04:40 to 05:30). Scope: frozen copy in /tmp/frozen-u4, design-dock.md (last section wins), learning-unit4.md sections 2 to 6 and 9. Earlier reviews are kept below, unchanged.
Build fingerprint: `a643ea990493fe6266107c3c1954f384fffec292d6d74f7e796fd0648302e5bf` (MATCH before and after testing).
Inputs (SHA-256): design-dock.md `bb49c086c331e67f4c452186fe258e4843d573901698e40a29c44492bfcbf7bf`; learning-unit4.md `848d2dbfcb601ae8ccdd2323ecfff9b123fda5ec126ad3a41d2b3c42b973de50`; build/lessons/4-1-U4.json `5e6e28a222b0a1f2b6cf11957c71c124900dcc666919513484d55d389954ef53`; build/content.json `e43780848805afafe5189155993126642e2dbfc705a5fab910881385ba3683b2`; build/content.ko.json `ded9eed9e4f356240aa935181e99c34f6efaff0120afac5cf643b7df67f99cb5`; dist-preview/rocket-rescue.html `098938640d5c858250b6cb9dcbc6fe9c8a58bd74fd56196d8ee0d3687ef3806a`; Dan's file `99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e`.

Two Major findings: a flight is lost after the answer 0 (QA-60), and Enter takes her answer away on a computer (QA-61). Seven Minor, three Polish. The maths, the pictures and the marked answers are right in all 200, and the answer was never given away early.

## Checks
Headless Chromium only; phones are emulated by screen size. The developer suites were not rerun. Scripts are in `/tmp/qa-u4`. The expected answers and figures were worked out from Dan's words and SVG pictures, not from the game's own data. Most runs used a sped-up clock.

| Check | Result |
|---|---|
| `data.mjs`, `tips.mjs`: words, choices, answers and explanations of all 200 against Dan's file; points and blocks read from his pictures; the tip for 248,636 wrong entries | Equal, no wrong answer. The tips for Dan's 600 wrong choices fit the mistake. One tip does not fit an entry he does not list: QA-65 |
| `all.mjs`: all 200, Korean at 390x844 and English at 1280x800, each right at once, wrong then right, and wrong twice. Text, labels, values, live messages before and after the miss; read-aloud after the miss | Answer never early in text, labels or voice. The picture before the answer equals Dan's, block by block. ① to ④ stand in the right places at the end. Pads do not differ in their markup. Four choices, right one marked; focus on Next; record and review list right |
| `edge.mjs`, `e2.mjs`: nothing set, 0, 007, three digits, letters, a pasted 30-digit number, -4, 99, off the grid, edge of the grid, the start point, the same answer again; 108 taps on grid points | No try lost and the missing part is named, except 0 in the number questions (QA-60). All taps hit |
| Same: bursts of 2 to 6 taps on Fly at normal speed, wrong and right, six ways | One try each. Six taps 0.25 s apart after a right answer open the next question (known, not a finding) |
| `resume.mjs`: 12 kinds: reload before sending, in mid-show and at the end; language change after a miss; tap on Pause in the show; hidden tab | Question, tries, tip and picture kept; hidden tab stops the show. A tap on Pause in the show ends the show first, as designed. Typed answer lost at a language change: QA-63 |
| `flight.mjs`: a whole flight of each lesson with keys only from the map, in the preview file at normal speed, two misses each: Lesson 1 English 1280x800, Lesson 2 Korean 390x844 | 8 stars, 10 aliens, three locks, both bosses and endings right. A missed skill comes back in the same flight and stands under "Practise next" |
| `sizes.mjs`, `vis.mjs`, `shots.mjs`: 16 kinds before, after a miss, at the end, at 320x568, 390x844, 844x390, 1280x800, in one language, Both, and with 200% text | No sideways scroll, no cut words, targets at least 44 px. About 130 screens looked at. See QA-64, QA-66 |
| `a11y.mjs`, `contrast.mjs`: names, roles, states, focus, text contrast | All controls named; arrows say pressed, pads and sentences are radio buttons. The text on plain backgrounds has 4.5 to 1 or more. See QA-62 |
| `old.mjs`: whole flights U1 L1, L7; U2 L1, L2, L8; U3 L1, L4, L6 | 10 stars each, no error |
| Map with four units, five sizes | Nothing overlaps, all reachable. See QA-67 |
| `mash.mjs`: 4 minutes of random taps and keys at normal speed (16,480); storage blocked | No error, no dead end |

## Earlier findings
| ID | State | Evidence |
|---|---|---|
| A11Y-B43 | Fixed in Unit 3 | 844x390, three languages, six questions: "Start over" stands 19 px above the buttons. The same fault is in the Star Dock: QA-62 |
| A11Y-B44 | Fix confirmed | Five sizes, both languages: 12 px or more free beside the word |
| A11Y-B45 | Fix confirmed | 320, 360, 390, 412 px, all four units, "×9": no overlap (1 px free at 320 and 360) |
| A11Y-B46 | **Half fixed** | "□" has its spoken name. "…" has not: QA-68 |
| A11Y-B47 | Fix confirmed | 48 questions: no unnamed figure |
| QA-58, QA-59 | CLOSED | L6-059, 064, 068: "576 ÷ 14 = 41 … 2". Empty Throw, then 1, Tab, 5, and 15 without Tab: "15번" |

## New findings
Owner for all: game-developer.

| ID | Severity | Steps | Expected | Actual | Fix |
|---|---|---|---|---|---|
| QA-60 | Major | L1-068 (or any of the 26 number questions). Type 0, Check. Then go on, right or wrong, as far as you like. Press Back or reload, and open the lesson again (`zero.mjs`) | The same question with one try used | The whole flight is gone and starts at question 1. Seen after reaching question 6. With 5 instead of 0 it is kept. Also, 0 costs a try, while in the move panel it does not | `dock-rules.js`, `fits`: for N allow only what the control can send. Best: treat 0 as nothing written ("Write the number first."), as in the panel. Keep `whole(v, 0, 999)` in `fits`, so flights already saved with 0 open. Test: every value the lever accepts must survive `packFlight` and `unpackFlight` |
| QA-61 | Major | Computer, any of the 122 move questions: click "left", type 3, press Enter (`e2.mjs`) | The ship flies, as with Enter elsewhere | The arrow is released again and "Your move: ?" stands there, without a word why. The focus is still on the arrow. No try is lost, but this is the natural way to answer. Same with the marker: arrow keys to the point, then Enter moves it one step further in the direction of the focused button | When a digit is typed while an arrow has the focus, move the focus to the number box, where Enter sends. For the marker: after an arrow key, let Enter send. Space can go on working the button |
| QA-62 | Minor | 844x390, Both, "Welcome back". Tab to "Start over" in L2-030: wholly under the sentences. In all move questions about 32 of 44 px are covered; at 568x320 all of it. Tab to "Picture in words" in L1-082: wholly covered (`a11y.mjs`, `so.mjs`) | Focus can be seen (WCAG 2.4.11) | Covered. The mended margin (120 px above, 200 below) is larger than the room between bar and panel here | `scroll-margin-bottom` from the real height of the panel (`--foot`), and a small one above, for both buttons |
| QA-63 | Minor | After a miss, enter the new answer, change the language in Pause (`resume.mjs`, 12 kinds) | Her entry stays | It is gone. After a miss the old wrong move stands there again; the marker goes back too. The lever then says "You just tried that", so no try is lost | Keep the unsent value in memory when the screen is built again |
| QA-64 | Minor | Phone 360x640, L1-082 or L2-092, also L1-016 (`vis.mjs`, `small.png`) | The grid can be seen while she counts, and her flight after a miss | Up to 169 px of the grid lie under the panel in the boss questions, 90 px in L1-016. After a miss in L2-092 only a strip of about 50 px is left, and her flight is hidden. Scrolling helps, but then the question is gone. At 390x844 it fits, except 43 px in Both | On low phones: both lines of the panel beside each other or a lower pad, and a lower boss strip. After a miss scroll the scene, not the tip, to the top |
| QA-65 | Minor | L1-015 (3 left, 1 down). Enter only "3 left". 19 questions in this form; in 10 more ("Several moves") the tip is about working out the number again | A tip about the direction she forgot | "Do not count the starting point. The first space ends at the next point." Her count was right. This is a likely mistake, though not among Dan's choices | Before V16 and V17: one line empty or 0 and the answer needs both, tip V18, or a new one: "Did it also go another way?" Must not say which line |
| QA-66 | Minor | 844x390, Both, sentences (L2-030), one miss | Message and tip in view | Up to 84 px of the tip lie under the sentences; before that 41 px of the question. In one language it fits | In this layout let the four sentences scroll with the page instead of sticking to the bottom |
| QA-67 | Minor | Map at 320x568 and 390x844 with 200% text | All labels grow (WCAG 1.4.4) | "Grade 4-1, Unit 4" stays at 10.4 and 12.7 px; Units 1 to 3 have 25 px | Use the same size rule for the fourth planet |
| QA-68 | Minor | Unit 3, screen reader on L3-041: "71 ÷ 30 = 2 … 11" | "2 remainder 11", as A11Y-B46 asks | The "…" is still a bare sign. In `i18n.js` the piece that is kept on one line is written as plain text and does not go through `RR.marked`. Found in 19 of 44 questions looked at | Fill `span.keep` with `RR.marked(piece, lang)`. Test on the built page, not on the function |
| QA-69 | Polish | Korean, any answer ② or ④ (23 questions), e.g. L2-001 | "답은 ②예요", as in Dan's text | "답은 ②이에요." directly above Dan's "답은 ②예요." | In `castleRight`: ② and ④ take 예요, ① and ③ 이에요. The voice says "2번이에요", which is right |
| QA-70 | Polish | L2-083, at the end | Five hops numbered 1 to 5 | The 5 is partly behind the ship | Put the number of the last hop in the middle of its hop |
| QA-71 | Polish | 40 first flights of Lesson 2 without a miss, by the rules of the game (`fin.mjs`) | Question 8, the first of the boss, is "How far a corner moves" (learning-unit4.md section 6; design-dock.md, decision 4) | It was "Sliding twice" in all 40. In Lesson 1 it is right, and both lessons use both level 3 skills | Plan that skill for question 8, or write down that it was left out |

## As a player
- **Good:** seeing your own ship fly wrong is the best part. It shows the mistake without telling the answer. The three locks give the last questions a goal. The shows are short and can be skipped.
- **Dull:** the twelve sentence questions. A still ship and four grey sentences, and nothing happens after a miss. After a miss the ship could shake its head or make the plain slide of the sentence she picked, if that gives nothing away.
- **Slow:** a move in two directions needs six presses (arrow, number, arrow, number, Fly, Next). Fine for ten questions, if Enter works (QA-61).
- **Confusing:** "How far a corner moves" speaks of a rectangle, but the picture shows an L-shaped ship until the first miss. A plain rectangle without numbers would give nothing away. In "Finding the figure after a slide" the ship hides one block in the start figure; it is still easy to read.

## Untested coverage and limitations
Release blockers unless tested or accepted by the owner in writing: **Safari/WebKit and Firefox**; **real phones and tablets, real touch**; **ten minutes at normal speed** (four were run).
Also untested: a real screen reader, sound by ear, slow or missing files, forced colours, browser zoom, turning the phone in mid-question, two tabs, opening a Unit 4 save in the older build, contrast of the drawings and over colour gradients by measurement, a Korean teacher's reading, a child. In Units 1 to 3 only the eight flights and the rechecks above.

## Next
Developer: QA-60 and QA-61 first, then the Minor ones. Accessibility reviewer: QA-62, QA-67, QA-68. Then a short recheck of `zero.mjs`, `e2.mjs`, `so.mjs`, `vis.mjs` and `b46b.mjs` on a new fingerprint. Owner: the three blockers above.

---

FAIL

# QA review 10: Unit 3 Lessons 5 and 6 (two-digit quotients); closing QA-53 to QA-57
Reviewer: qa-tester. Date: 2026-12-26 (machine clock, 00:29 to 00:51). Scope: frozen copy in /tmp/frozen56, design-castle.md, learning-unit3.md sections 3 to 7, C1 to C14, the two newest sections of fixes.md. Earlier reviews are kept below, unchanged.
Build fingerprint: `d66ef64a3a976d196b4a601a5df77dff758520ee99259181497f48f120f59f6a` (MATCH before and after testing).
Inputs (SHA-256): design-castle.md `63c0835c273e704244a4b84495cd89b08b0952a2ce9f35ed0d4a9774b8b66f9d`; learning-unit3.md `04b3f1928a30e63b3abe53453ae53b94bfb8a4338ff4fe0cd8e9ed11a2d28b6f`; build/lessons/4-1-U3.json `31971af962a6c6982010e257872753a46f8d2937a32d0fe7b8dff132c36f0a1d`; build/content.json `75850a172cb49d31e0f18d5067346b2fbeae2b495dafdc74c235c52b02f15f3d`; build/content.ko.json `65e4af697164de553e7ab949d59dc993216f2481f7ec6388f9d0ca916e06e866`; dist-preview/rocket-rescue.html `0c0a5f6c7fb48db5bdc33106251b170715b51800f1a5dc72532960d70d82036c`; Dan's file `99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e`.

One Major finding (QA-58): a wrong equation after ten questions. One Minor (QA-59). No Blocker in what was tested. QA-53 to QA-57 are closed. The coverage that could not be run here stays open (see below).

## Checks
Headless Chromium only; phones and touch are emulated. The developer suites were not rerun. Expected numbers were worked out from each question, not by the game. Most runs used a sped-up clock.

| Check | Result |
|---|---|
| `long-tips.mjs`: text, choices, answers, explanations of all 200 against Dan's file; the goals worked out again, also from the cards; the tip for 71,978 numbers (throws 1 to 99, rest 0 to 99, written 0 to 1,100, every wrong choice) | Equal. Every tip that names a mistake appears only where that mistake was made. No card is 0, so "small digits first" is always true |
| `long-pics.mjs`: all 200, Korean at 390x844 and English at 1280x800. Page text, labels, values and live regions at the start, after a miss, during the throws, in the second step | Castle, divisor of the cards, quotient, melted amount and rest never early. In L6-015 the ice left after 28 throws is 29, which is also the quotient: chance, not a leak. Marked answer taken in all |
| Same: pictures after the answer | Slices, their width, rest, bars, sums right. The equations of L6-059 to L6-068 are not: QA-58. 0 in the ones (20, 30) right, also in the written division |
| Roads and lakes, by eye and in the page | Tree at both ends, closed ring, numbers, gaps right |
| `long-hands.mjs` 1 to 3, `long-taps.mjs`, `long-last.mjs`: finding the mistake with keys, pad, both mixed, delete, sending untouched, going back to the wrong number; 5 held; Enter held 2 s; bursts of four to six taps at normal speed; turning the phone in step 2 | One throw for each burst, no step skipped, no try lost; except QA-59. Six taps over 0.8 s on the same spot pass the answer and open the next question; up to five do not. Not a finding |
| `long-hands.mjs` 5: Back, reload, language at the start, after a miss, in mid-throw, in step 2, after a wrong rest, at the end (L6-069, L6-092, L6-098, L5-091, L5-081) | Step, number, tries kept; clouds still "?" |
| `long-hands.mjs` 6: flights begun in the build before (L2-063, L3-092, L4-014), opened here; back to the old build with a Lesson 6 flight in the save | Same question and tip, no error, nothing lost |
| `long-unit.mjs`: from the map, whole flights of both lessons with two misses and a hint; a second flight; the preview file opened from disk (English, Lesson 5) | Stars 7, ten aliens, bosses one alien or floor each time, review list holds the two misses and the hint, is empty after a clean second flight, adult record right. The preview file sends nothing outside |
| Read-aloud in Korean (7 questions, each stage); spoken messages after misses, Korean and English (5) | Nothing early, signs as words |
| `long-last.mjs`: one merge after a castle flight; storage blocked | Two babies become one of stage 2; plays without error |
| `long-size.mjs`: 14 questions at each stage at 320x568, 360x640, 390x844 Both, 768x1024, 844x390 Both, 1280x800 with less motion, 320x568 and 390x844 Both with 200% text | No sideways scroll, no cut words, no plates over each other. At 320x568 with "welcome back", Throw starts 6 to 51 px below the edge in L5-082, L6-037, L6-073, L6-096, L6-098; the page scrolls (known in fixes.md). About 35 screens looked at |

## Earlier findings
| ID | State | Evidence |
|---|---|---|
| QA-53 | CLOSED | Quotient, Enter, remainder, Enter typed without moving: 10 of 10 right (L3-014, L4-020, eight of Lesson 6); also with Backspace and after a wrong rest. The same change brings QA-59 |
| QA-54 | CLOSED | 360x640: word 249 to 333 px inside button 228 to 354, no icon |
| QA-55 | CLOSED | L3-014, 38: no word about borrowing. In Lessons 5 and 6 borrowing is named only where there is some |
| QA-56 | CLOSED | All questions and explanations of Lessons 3 to 6 at 360 and 390 px: no operation and no "…" broken over two lines |
| QA-57 | CLOSED | L3-014, hint, 5, Throw, reload: no tip; the first press on Hint shows the tip, not the example |

## New findings
Owner for both: game-developer.

| ID | Severity | Steps | Expected | Actual | Fix |
|---|---|---|---|---|---|
| QA-58 | Major | Lesson 6, any of the ten "Finding the quotient" questions, L6-059 to L6-068. L6-068 (576 ÷ 14): 41, Throw. Look at the last line of the picture (`long-last.mjs`, `/tmp/qa/l/only.png`) | A true equation, as in her book | "576 ÷ 14 = 41", directly under a written division that leaves 2. 14 × 41 is 574. The lesson teaches division with a remainder, and every other question writes "…" | `castle-figures.js`, `DRAW.only`: "576 ÷ 14 = 41 … 2" with only 41 marked (the rest without the yellow box). Add to the tests: an equation with ÷ and without "…" must have remainder 0 |
| QA-59 | Minor | Computer, L5-001 (645 ÷ 43). Press Throw with nothing set: the focus goes to the tens dial. Type 1, Tab to the ones dial, type 5 (`long-taps.mjs`) | 15 | The 1 goes to the ones dial although the tens dial has the focus ring; the 5 then replaces it: "5번". The number is on the screen, but Enter would cost a try. The same after clicking Throw empty in the second step | When she leaves the dial that the game focused, with Tab or a tap, and only one digit was typed there, move that digit to the dial it was typed on. Or simpler: after an empty Throw put the focus on the ones dial, as in the second step |

## Untested coverage and limitations
Release blockers unless tested or accepted by the owner in writing: **Safari/WebKit and Firefox**; **real phones and tablets**; **ten minutes at normal speed**.
Also untested: a real screen reader, sound by ear, slow or missing files, forced colours, English read-aloud, two tabs in Lessons 5 and 6, a child, a Korean teacher's reading. Lesson 6 in the preview file. The bars were measured in all 200; not every picture was looked at.

## Next
Developer: QA-58, QA-59. Then a short recheck of `long-last.mjs` and `long-taps.mjs` on a new fingerprint. Owner: the three blockers above.

---

FAIL

# QA review 9: Unit 3 Lessons 3 and 4 (dividing, ways A and A4); closing QA-43 to QA-52
Reviewer: qa-tester. Date: 2026-12-25 (machine clock). Scope: frozen copy in /tmp/frozen, design-castle.md, learning-unit3.md sections 3 to 7, C1 to C14, newest section of fixes.md. Earlier reviews are kept below, unchanged.
Build fingerprint: `187df3262969e16e8789c01721074857fc900f8ab6f5bd992b7d63cef0fde270` (MATCH before and after testing).
Inputs (SHA-256): design-castle.md `63c0835c273e704244a4b84495cd89b08b0952a2ce9f35ed0d4a9774b8b66f9d`; learning-unit3.md `04b3f1928a30e63b3abe53453ae53b94bfb8a4338ff4fe0cd8e9ed11a2d28b6f`; build/lessons/4-1-U3.json `83c80d11f3fe836fd0f98742079271854bc9b9b62bb9d911948a1792d014f567`; build/content.json `61afd95ae82314043d4028057946bd0c09c5bca225faa2a987646095add9a6de`; build/content.ko.json `24d23f583ba96f75f280a9e533b375de8d2d91b3cf5f8010511ffa3ad52fa7a8`; dist-preview/rocket-rescue.html `04c1ee43978967b12f965924d54110602a0ab7fd37b795253365d37527e6a57f`; Dan's file `99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e`.

One Major finding is open (QA-53). No Blocker. The required coverage that could not be run here also stays open (see below). QA-43 to QA-52 are closed.

## Checks
Headless Chromium only; phones and touch are emulated. The developer suites were not rerun. Expected numbers were worked out from the numbers of each question, not by the game. Most runs used a sped-up clock.

| Check | Result |
|---|---|
| `divide-tips.mjs`: text, choices, answers, explanations of all 200 against Dan's file; the tip for every number: 1 to 99 throws, 0 to 99 left, 0 to 1,100 written (77,205 numbers) | Equal. Each tip that names a mistake appears only where that mistake was made. One remark, QA-55 |
| `divide-pics.mjs`: all 200, Korean at 390x844 and English at 1280x800. Everything written in the page, labels, values and live messages, also during the throws, until the remainder is answered | Remainder, melted amount and hidden first number never early. Where such a number is also in the question, or small enough to be a count of throws, a search proves nothing. Marked answer accepted in all 200 |
| Same: pictures after the answer | Number of slices, width of slices, rest and bars, limit line, sums and every written equation right in all 200 |
| The closer look in the second step, measured | See "Judged" |
| `divide-hands.mjs`: + and digit keys mixed, pad and dials for one number, third digit, delete, held digit, held Enter, two to four quick taps on Throw in each step at normal speed, 0 as the rest | One throw for each burst, no step skipped, no try lost; except QA-53 |
| `divide-mid.mjs`: arrow or browser Back, reload, language change: after a wrong quotient, in mid-throw, after a wrong rest, in the last throw (L3-092, castle hidden) | Step, number, tries and tip kept, castle still "?". In mid-throw the first tap on the arrow only ends the show, as designed; the second one leaves |
| Same: flights of Lessons 1 and 2 begun in the build before, then opened here, and back again; two tabs on one question | Same question, number and tip. No error. Two tabs count the question twice, nothing is lost |
| `divide-rules.mjs`: ten cases of the helped rule | As in learning-unit3.md, section 4: one corrected quotient where only the rest is asked gives no star and no review; a hint, a second miss or a wrong rest goes to the review list |
| Same: whole flights of both lessons with slips, bosses, summary, adult record | Hugsby and the captain lose one alien or floor each time, list right, quotient and remainder counted apart, picked answers marked as less certain |
| Same: read-aloud, Korean, six questions at each stage | Nothing early, no signs, natural |
| `divide-size.mjs`: seven or eight questions at each stage at 320x568, 360x640, 390x844 Both, 844x390 Korean and Both, 1280x800 with less motion, 320x568 and 390x844 with 200% text | No sideways scroll, nothing over another. QA-54, QA-56. About 40 screens looked at |

## Earlier findings
All with `divide-closed.mjs`.

| ID | State | Evidence |
|---|---|---|
| QA-43 | CLOSED | L1-001, no focus: 4001, Backspace, Enter throws 400. Backspace works with focus on Hint |
| QA-44 | CLOSED | The task line says it from the start; 70 and 229 get the tip about one digit |
| QA-45 | CLOSED | 320x568, L1-098, L2-063, L2-086 before and after a miss, L1-088 before: Throw fully in view |
| QA-46 | CLOSED | 844x390 Both, the same four questions: question card clear of the bar of buttons |
| QA-47 | CLOSED | Enter and space held for over two seconds, normal speed and less motion: stays on the answer |
| QA-48 | CLOSED | 123,456: Backspace behind the comma gives 12,345, Delete before the next one 1,245 |
| QA-49, QA-50 | CLOSED | "빈칸은 9예요"; "211 곱하기 70은 14,770이고, 14,810보다 작아요" |
| QA-51 | CLOSED | 360x640, 200% text: the board says "7,360", the alien is seen |
| QA-52 | CLOSED | 3900, 5000: tip about the zeros. 182: "that is the wrong result, find the first number" |

## New findings
Owner for all: game-developer. Wording of QA-55 also learning-designer.

| ID | Severity | Steps | Expected | Actual | Fix |
|---|---|---|---|---|---|
| QA-53 | Major | Computer, L3-014 (437 ÷ 80). Type 5, Enter. The second step begins; type 37, Enter (`divide-keys.mjs`, `divide-hands.mjs` a) | 37 left, right, star | The focus was put on the ones dial, so 3 and then 7 both go there. The number is 7, counted as a miss: star lost, question on the review list. 9 of 9 tried; 54 of the 67 remainders have two digits. In the first step, and with the pad open, typing 37 gives 37 | Digits typed on a dial that the game itself focused write the whole number, as the pad does. Simplest: with focus on the ones dial, a second digit moves the first to the tens (as C3 lets each dial take digits, keep that only after she has moved to a dial herself). Add 5, Enter, 37, Enter to the suite |
| QA-54 | Minor | 360x640 Korean, any A4 question, second step | "확인하기" inside its button | The word ends on the right edge and lies on the dashed border (words 269 to 354 px, button 228 to 354) (`divide-check.mjs`) | Leave out the sling icon on this button below 390 px, as at 320 |
| QA-55 | Polish | Second step, L3-014, write 38 | A fitting tip | "Check your borrowing", but 437 − 400 has none. So in 43 of the 67 questions; the same fault as QA-52 | Say the last sentence only where something is borrowed |
| QA-56 | Polish | 360 and 390 px, Korean: end of L3-091, L3-084, and other undoing questions | Expressions whole | Dan's explanation breaks as "268 ÷ / 80", "70 × / 2 + 69", "= 5 / … 25" | Keep each operation, and "…" with its remainder, on one line |
| QA-57 | Polish | L3-014, press Hint in the first step, 5, Throw, reload in the second step | Tip only if asked for in this step | The tip about subtracting shows unasked, and the first press on Hint opens the worked example at once. The star was already lost | Keep in which step the hint was asked |

**Judged.** The bar "ice left ?" in the second step is exactly to scale, so with a ruler it gives the remainder. By eye, without marks, it gives a rough size, not the number, and two tries are not enough to search. For a small divisor (18, 20) a careful child can come within one or two. I would leave it: it shows that the rest is less than one throw. The learning-analyst should confirm. The width is also in the page's code, which no player sees or hears.
At 320x568 with "welcome back", Throw is 2 to 7 px below the edge in L3-070, L3-091 and L4-091; still readable and pressable, not a finding. With 200% text the page scrolls a long way, as fixes.md says.

## Untested coverage and limitations
Release blockers unless tested or accepted by the owner in writing: **Safari/WebKit and Firefox**; **real phones and tablets**; **ten minutes at normal speed**.
Also untested: a real screen reader, sounds, slow or missing files, blocked storage, forced colours, turning the phone, 768x1024, the preview file opened from disk, English read-aloud, a child, a Korean teacher's reading. The two steps in mid-throw were tried on one question only. Not every picture was looked at by eye; all 200 were measured.

## Next
Developer: QA-53, then QA-54 and the polish. Then a recheck on a new fingerprint. Learning-analyst: the closer look. Owner: the three blockers above.

---

FAIL

# QA review 8: Unit 3 Lessons 1 and 2 (multiplying, ice castles); closing QA-40 to QA-42
Reviewer: qa-tester. Date: 2026-12-25 (machine clock). Scope: frozen build, design-castle.md, learning-unit3.md sections 3 to 7, C1 to C14. Earlier reviews are kept below, unchanged.
Build fingerprint: `bf9e51d24c86dc46a3f9eb2aa82a0983b89ff71666e6bb75f74a8175d3cfdb93` (MATCH before and after testing).
Inputs (SHA-256): design-castle.md `63c0835c273e704244a4b84495cd89b08b0952a2ce9f35ed0d4a9774b8b66f9d`; learning-unit3.md `04b3f1928a30e63b3abe53453ae53b94bfb8a4338ff4fe0cd8e9ed11a2d28b6f`; build/lessons/4-1-U3.json `57c2b0a71a12300a4f62623aaa99131183da2aa639b79e7b257dc1cd551256f0`; build/content.json `317b1ce4e0461e82afbdf0e8fc1d5df1279a62e4fbc816b7de67f436fbca5653`; build/content.ko.json `b19e74f8ba0d75b0ac1da8c0dd890f0546fb74d4f1c91cd9dbe406f61e346fa8`; dist-preview/rocket-rescue.html `769d3d028f10cf417e07e466ab1745db27f206d9afc9f88a1269daaabf3bcff5`; Dan's file `99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e`.

No Blocker or Major finding is open. The FAIL stands only for required coverage that could not be run here (see below). QA-40 to QA-42 are closed.

## Checks
Headless Chromium only; phones and touch are emulated. castle-play.mjs was not rerun. Expected values come from Dan's file. Most runs used a sped-up clock.

| Check | Result |
|---|---|
| Dan's data | Text, choices, answers, explanations and levels of all 200 are equal to his file. All marked answers agree with his `typed_answer` |
| `castle-data.mjs`: pictures after the answer, all 200, Korean and English | Every written sum true, bars and pieces to scale, limit line in the right place, answer shown |
| `castle-leak.mjs`: all 200 at 390x844 (Lesson 1 Korean, Lesson 2 English): page text, attributes, live messages before the lever and after one miss; hint and read-aloud on every third or so | Answer and explanation never early (four hits were colour codes). For one-digit answers and answers printed in the question a number search proves nothing; those rest on the look at the code and screens. Marked answer accepted in all 200 |
| `castle-type.mjs`: leading zeros, seven digits, delete, held digit, held Enter, letters, spaces, comma, Korean composition, text put in at once, digits with focus on Hint, Throw or body, open dialog, Enter on a key of the pad | Pass except QA-43, 44, 48. A dialog takes no digits; the same number again is refused without using a try |
| Same: three quick taps on a key, on Throw, on Next | Three digits, one throw, one step on |
| `castle-mid.mjs flight`: whole Lesson 2, Korean, 390x844, misses at 2, 4 and 9, second miss at 2 and 9 | Reload after a miss and on a finished question, the arrow back and in again: same question, number and tip kept. Floors 3, 2, 1. 7 stars, 10 rescues, three skills to practise, written and picked answers listed apart, 4 pairs offered for merging, a waiting skill comes first in the next flight |
| `castle-size.mjs`: map, unit, nine questions (ask, miss, answer) at 320x568, 390x844 and 844x390 Both, 768x1024, 1280x800 with less motion, 360x640 and 320x568 with 200% text | Nothing cut, no sideways scroll, no script error. Positions: QA-45, 46. 360x640 was run with 200% text only |
| `castle-mid.mjs preview` | Opened from disk: 11 questions played, no error, no network request; holds all scripts and styles of the build word for word |
| `castle-mid.mjs old`: one question of each of the 144 lesson skills of Units 1 and 2, 390x844 Korean and 1280x800 English | All open and take Dan's answer |

## Earlier findings
| ID | State | Evidence |
|---|---|---|
| QA-40 | CLOSED | `crystals-signs.mjs`: signs outside 20 to 10 at 320 px, none at 1280x800; those left have a line to their corner (seen in L7-002, L8-069). L7-007 and L7-045 clear |
| QA-41 | CLOSED | L6-032 with 130° at 1280x800: label whole, beside the foot |
| QA-42 | CLOSED | 200% text at 320x568: L6-044 "㉠은" and L7-082 "무너졌어요!" stay together. The reworded caption was not looked at |

## New findings
Owner for all: game-developer. Wording of QA-44 also learning-designer.

| ID | Severity | Steps | Expected | Actual | Fix |
|---|---|---|---|---|---|
| QA-43 | Minor | Computer, L1-001, click nothing. Type 4001, press Backspace, then Enter | Backspace deletes, Enter throws, as digits already work | Digits go in, Backspace and Enter do nothing. The same Backspace with focus on Throw or Hint | In the game's key handler send Backspace to `control.erase()`; when focus is on no control, Enter throws |
| QA-44 | Minor | L1-088 (211 × □0 < 14,810), write 70. L2-094 (22□ × 49), write 229 | A tip for the likely slip: she found it but wrote the whole number | "Try your digit and the next one after it." / "Look at the ones digit of the product." A right idea costs the star and the tip does not say why | For `fit` with x = answer × 10 and `digit` with x = the whole number: "Write only the digit that goes in the box. / □ 안에 들어갈 숫자 하나만 써요." Best: say it in the task line, or do not count that throw |
| QA-45 | Minor | 320x568 Korean: miss L1-098 (38 of the 50 px of Throw below the edge); miss L2-063, L2-086, L1-088 (19 px); with "welcome back" 4 to 25 px | Throw fully in view when she needs it | After L1-098 only a 12 px strip shows. A swipe reaches it | On this size let the scene shrink to about 80 px while a tip or the welcome line is shown, or scroll to the bottom after a miss |
| QA-46 | Minor | 844x390, Both: open L1-098, L2-063, L2-086 or L1-088 | Whole question card in view | The question itself is readable; the line "write the answer, press Throw" is hidden under the bar (15 to 20 px), and the welcome card with "Start over" wholly. After a miss the page scrolls and the Korean question is above the edge | On short screens put the key pad in one row of ten, or hide the task line in Both once she has thrown |
| QA-47 | Minor | L1-001, write 4000, hold Enter. Normal speed: answer after 1.0 s, next question after 1.3 s. Less motion: next question after 0.44 s | A held key never leaves the answer | The explanation is skipped unseen | On Next ignore keydown Enter and Space with `e.repeat`, as merge-room.js does |
| QA-48 | Polish | Write 123456, put the cursor after the comma, press Backspace | The 3 goes | Nothing, however often: only the comma is removed and set again | When Backspace stands behind a comma, delete the digit before it |
| QA-49 | Polish | Read-aloud, Korean, after L2-094 to L2-100 | "빈칸은 9예요" | "빈칸는 9예요" | Mend the particle after □ is turned into 빈칸 |
| QA-50 | Polish | Read-aloud, Korean, after L1-088 to L1-093 | One verb in each sentence | "211 곱하기 70은 14,770은 14,810보다 작아요" | Speak it as "211 곱하기 70은 14,770이고, 14,810보다 작아요" |
| QA-51 | Polish | 360x640, English, 200% text, answer L1-098 | Alien seen going free | The board "7,360 sheets of colored paper" covers the whole scene | Number only on the board |
| QA-52 | Polish | L1-001 with 3,900 or 5,000; L2-086 with 182, the wrong result itself | Fitting tips | "Did you add every number you carried?", where nothing is carried; for 182 the general tip about tens and ones | M8 only where a carry happens, else M1; M25 also for x = wrong result |

Judged and left: full-width digits (１２３) are dropped without a word, rare; at 320x568 and 844x390 the page scrolls after the answer, which is fine.

## Untested coverage and limitations
Release blockers unless tested or accepted by the owner in writing: **Safari/WebKit and Firefox**; **real phones and tablets, also with a real Korean keyboard**; **ten minutes at normal speed**.
Also untested: a language change while the fruit is in the air (the developer's suite has a language test); a merge done with the new rescues (only offered); 360x640 with normal text; the real system clipboard; screen reader, sounds, slow or missing files, blocked storage, forced colours, turning the phone, a child, a Korean teacher's reading. Of the answer pictures about 15 kinds were looked at by eye; all 200 were measured.

## Next
Developer: QA-43 to QA-47, then the polish. Accessibility, safety and learning reviews on this fingerprint. Owner: the three blockers above.

---

FAIL

# QA review 7: Unit 2 Lessons 6, 7 and 8 (sums, triangles, quadrilaterals); closing QA-33 to QA-39
Reviewer: qa-tester. Date: 2026-12-25. Scope: frozen build, design-angles-6-8.md. Earlier reviews are kept below, unchanged.
Build fingerprint: `cbf9f561b04bae2582968eb29afff739807b9be87d47ea313cac7cb44622dd2f` (MATCH before and after testing).
Inputs (SHA-256): design-angles-6-8.md `1d5558557f4d8564c5550317c3de562ac4935a78676e0c82e9e6f22563da3303`; build/lessons/4-1-U2.json `45b6a76888ddc8878412177f03ac7f9b3011c59870159fe7273a3dfe94e1c28f`; build/content.json `2e940809d2d9d11a6b5ad99400a07b97cffce383ad918cdc7808ec04705098c4`; build/content.ko.json `8cf6ab63927de9e98a9fd20756f5ea8094315493168fcbcb0b18309f37eb1c3a`; dist-preview/rocket-rescue.html `48d003004c311f08d1b6415593ecf0b6d7b8d75a5d4fc7db4e8b985f0fbf9ad1`; Dan's file /tmp/data/rocket-rescue-grade-4-1.json.

No Blocker or Major finding is open. The FAIL stands only for required coverage that could not be run here (see below). QA-33 to QA-39 are closed.

## Checks
Headless Chromium only; phones and touch are emulated. The developer suites were not rerun. Expected values come from Dan's file.

| Check | Result |
|---|---|
| `crystals-dan.mjs`: text, choices, answers, explanations, level of all 300 questions | Equal to Dan's file. His pictures were laid out on sheets and read by eye beside the marked answers |
| `crystals-all.mjs`: miss, second miss, marked answer. All 300 in Korean at 390x844; samples in Korean at 360x640 (115), English at 320x568 (39), both languages at 844x390 (33) and at 1280x800 with less motion (33), Korean at 320x568 with 200% text (25) | All marked answers accepted, no script error, no sideways scroll, no words cut or overlapping in the answer drawings |
| Same: answer on screen or in spoken text before the lever or after one miss | Not given. Tower, numbers and ticks away; clouds stand in the same place for every answer of a level. L6-054 says "75°" because Dan's picture prints 75° for another angle. The closing side in L6-029 to 060 is the known design point |
| Same: pictures after the answer | Every shard drawn at its own size and laid side by side to 180° or 360°; crystal outlines have the angles named; every written sum true; gaps and overlaps right in all 20 "can or cannot be" questions |
| Read by eye, sample of about 130 pictures | Wedges, overlaps, book, lid, scissors, ladder, set squares, outside angles, "2 or 3 times as big" and the list of what set squares can make are right |
| `crystals-tips.mjs`: the tip for every wrong choice of the sling questions | Read by kind of tip, with up to six cases of each: true and fitting the mistake |
| `crystals-play.mjs`: Back, reload, 5 language changes (23 questions); the same 150 and 1200 ms after the lever (4); three quick taps on the lever, two on Next (3 whole flights); keys only, focus, held Enter (23); phone turned in mid-shot, with and without less motion (7) | Pass |
| `crystals-more.mjs hint`, `preview` | Hints use another problem. The preview opened from disk plays 11 questions with no error and no network request; it holds the same scripts, styles and questions as the build |
| Korean wording, read by the tester | Natural and polite for this age, one remark in QA-42 |

## Earlier findings
| ID | State | Evidence |
|---|---|---|
| QA-33 | CLOSED | `crystals-closed.mjs`, 32 of the 116 hidden questions of Lessons 2 to 5: after one miss the clouds stay, no tower, no word about the side of the miss |
| QA-34 | CLOSED | Same 32, with L2-097, L3-085, L5-082: all numbers back after the hit |
| QA-35 | CLOSED | L5-034, 035, 039, 040 at 360x640: labels inside the card and apart |
| QA-36 | CLOSED | L4-079: "예각은 모두 직각보다 작고, 둔각은 모두 직각보다 커요." |
| QA-37 | CLOSED | L4-073 and L4-074: "90" and "Acute" are free |
| QA-38 | CLOSED | L5-082: dashed lines end below the numbers |
| QA-39 | CLOSED | 200% text at 320x568: door labels grown, "130°예요" stays together |

## New findings
Owner for all: game-developer.

| ID | Severity | Steps | Expected | Actual | Fix |
|---|---|---|---|---|---|
| QA-40 | Minor | Open L7-002 or L8-009 at 320x568, L7-014 or L7-074 at 360x640 (`crystals-signs.mjs`) | ㉠ inside its corner, as Dan draws it | ㉠ or ㉡ stands outside the figure: 20 signs at 320 px, 17 at 360 and 390 px, 11 at 844x390, none at 1280x800. Only the green corner shows that the inside is meant, while in L7-081 to 090 a ㉠ outside is really the outside angle. In L7-007 at 320 px ㉠ is inside but stands nearer to the 95° corner | Keep ㉠ and ㉡ inside (smaller sign, larger figure), or join sign and corner with a short line |
| QA-41 | Polish | 1280x800, L6-032: set 130° or type it as a wrong answer | Whole label of the missed shot | The sling's foot covers the "°" of "130°" | Count the foot among the things a label avoids |
| QA-42 | Polish | 200% text at 320x568: miss L6-044 with 32°; answer L7-082. Any size: L8-071 to 080 after the answer | No break inside a word | "㉠ / 은" and "무너졌어요 / !" break. The caption "두 나머지 각을 더해요" would read better as "나머지 두 각을 더해요" | Keep sign and ending together; reword |

## Untested coverage and limitations
Release blockers unless tested or accepted by the owner in writing: **Safari/WebKit and Firefox**; **real phones and tablets**; **ten minutes at normal speed**.
Also untested: a real screen reader, sounds, slow or missing files, blocked storage in these lessons, forced colours, a child, a Korean teacher's reading. Not every answer picture was looked at by eye. Shards, crystals and gaps were measured in all; in the Lesson 6 drawings (wedges, things, overlaps, set squares) only the written numbers and sums were checked by script, the shapes by eye on a sample. Most runs used a sped-up clock.

## Next
Developer: QA-40, then QA-41 and QA-42 when convenient. Accessibility and learning reviews on this fingerprint. Owner: the three blockers above.

---

FAIL

# QA review 6: Unit 2 Lessons 4 and 5 (space doors, estimating)
Reviewer: qa-tester. Date: 2026-12-25. Scope: frozen build, design-angles-4-5.md. Earlier reviews are kept below, unchanged.
Build fingerprint: `8f108f690ae4903536018771895eeb001bca3b20421a4a693333c18b2b41b534` (MATCH before and after testing).
Inputs (SHA-256): design-angles-4-5.md `baaefd1a8b845d54f667dbccc88d569a5a1649ea49859953ed6d802d99860ea3`; build/lessons/4-1-U2.json `fdf6c14f1ce033d7d0c5d0a4670f9521fa9f8f54f11913181999fe5f1f312dd9`; build/content.json `ef65e482afcc8f38dabb94a0b38c452a721902d5930b5e9f1a46f47d227ed719`; build/content.ko.json `b705dd919151d194749b9e1353dd94011a8fed5d41d39a6da23d76d484513196`; Dan's file /tmp/data/rocket-rescue-grade-4-1.json.

One Major finding is open (QA-33). The FAIL also covers required coverage that could not be run here.

## Checks
Headless Chromium only; phones and touch are emulated. The developer suites were not rerun. Expected answers and angles come from Dan's file, not from the game.

| Check | Result |
|---|---|
| Text, choices, answers, explanations, level of all 200 questions against Dan's file | Equal. His 26 clock and line pictures differ only in the text size of the labels (made larger) |
| `naming-all.mjs`: every question by touch, miss, second miss, marked answer. All 200 in Korean at 390x844 and in English at 320x568; samples in Both at 844x390 (77) and 360x640 (56), Korean at 1280x800 (36) and at 320x568 with 200% text (43) | All marked answers accepted. No sideways scroll or cut choice, no script error |
| Same script: answer in visible or spoken text before the lever, with a choice made, and after one miss | None in the text. The door stays shut and unlabelled. See QA-33 for the slingshot picture |
| Same script: pictures after the answer | Door angle right to 0.06° in all 36 door questions (name, clock, joined); six angles in the right groups; angles between lines equal those measured in Dan's pictures; distances and best estimate; range limits. Read by eye: square mark, set squares, back-working and set-square steps on a sample. See QA-34 to QA-38 |
| `naming-play.mjs resume`, 16 questions, one of each scene | After Back, reload and 5 language changes: same question, same tries, answer not shown early, no mixed language |
| `naming-play.mjs middle`, 6 questions, 150 and 1200 ms after the lever | Reload, Back and language change: miss kept, answer counted once |
| `naming-play.mjs double`, one flight of each lesson | Three quick taps on the lever count as one try, two on Next as one step |
| `naming-play.mjs keys`, 16 questions | Playable with keys only, ring seen, held Enter counts once, focus on Next after the answer |
| `naming-play.mjs turn`, 7 questions, with and without less motion | Ends right after turning the phone; no endless animation with less motion |
| Korean wording, read by the tester | Natural and polite in general; see QA-36 and QA-39 |

## New findings
Owner for all: game-developer.

| ID | Severity | Steps | Expected | Actual | Fix |
|---|---|---|---|---|---|
| QA-33 | **Major** | L5-081 to 100. Example L5-082 (answer 140°), any size: set 75°, fire (`naming-mist.mjs`) | After one miss nothing gives the answer | The tower comes out of the clouds exactly at the answer, in 20 of 20. The numbers within 20° are hidden, but the 5° ticks stay: from 110 count six ticks to 140. The hole in the numbers is also centred on the answer. She can skip the working back. It is the "cloud thins" rule of design-slingshot.md, so Lesson 2 questions such as L2-097 do it too | Keep the clouds shut until the second miss, as L4-029 to 040 and L5-017 to 028 do; or a written decision to accept it |
| QA-34 | Minor | Same questions: one miss, then the right number (L5-082: 75°, 140°) | All protractor numbers back, the answer marked | The numbers within 20° of the answer stay invisible, the answer's own number too. In 20 of 20; also L2-097 and L3-085. Fine on the first try or after two misses | Clear the mist on a hit (`cover` stays `thin`) |
| QA-35 | Minor | Answer L5-034, 035, 039 or 040, any size (`naming-look.mjs`) | Labels inside the card and clear of text | 034: "95°" sticks out over the left edge of the card (23 to 29 px beyond the drawing); 035 and 039: "90°" the same. 040: the "180°" label and the caption "점선은 180°..." are printed over each other | More room left and below in `beside()` |
| QA-36 | Minor | Answer L4-079 in Korean, read the caption | A true sentence | "직각보다 넓은 각은 모두 둔각이에요" is false: 180° is wider than a right angle and L4-072 teaches that it is not obtuse. The English is right | "예각은 모두 직각보다 작고, 둔각은 모두 직각보다 커요." |
| QA-37 | Minor | Answer L4-073 (89°), any size | "90" readable | The red line for 89° runs through the 9 of "90" and touches "예각". In English the side of the angle also touches the A of "Acute" in L4-074 | Move the "90" to the other side for 89°; move "Acute" right and down |
| QA-38 | Polish | Answer L5-082 or 089 | Rim numbers readable | The two dashed lines (estimate, measured) run through the inner and outer numbers beside them; the labels above do say the values | End the lines below the numbers |
| QA-39 | Polish | 200% text, 320 or 360 px wide, L4-005; L5-044 | Labels grow; no break inside a word | Door labels ("177°", "직각") stay about 10 px high; the caption has the name, the question the size. L5-044 breaks "130°" / "예요" | Larger labels when the text is big; keep the ending with the number |

## Untested coverage and limitations
Release blockers unless tested or accepted by the owner in writing: **Safari/WebKit and Firefox**; **real phones and tablets**; **ten minutes at normal speed**.
Also untested: a real screen reader, sounds, slow or missing files, blocked storage in these lessons, the single-file preview, forced colours, a child, a Korean teacher's reading. Not every question was looked at by eye; set squares, sentence pictures and the slingshot steps were checked on a sample.

## Next
Developer fixes QA-33 to QA-37; QA rechecks on a new fingerprint. QA-33 needs a word from the learning analyst if the rule is to stay.

---

FAIL

# QA recheck 5: merge room, alien album, evolved aliens; closing QA-23 to QA-25 and A11Y-B28 to B34
Reviewer: qa-tester. Date: 2026-12-25. Scope: frozen build, no deployment. Earlier reviews are kept below, unchanged.
Build fingerprint: `3d28a9652eb3c8634578ad49b5dff9e9b1e805fccf260c92b411028f7120c736` (MATCH before and after testing).
Inputs (SHA-256): design-evolve.md `e9bdf01480dd4fef076db02b4854aace6f4d45d469b2b0c5e32570e03085bbe7`; content.json `33d74aae946e57df41b235e397230b69e92a3c8b3a44b0ccbb64f9f1beb3dff1`; content.ko.json `6b2ca22eff434a3d32bbefd92dea17fb25a749eca749d06d8629cbe115ff73b3`; fixes.md `52257e50022b911ac70d112f5deee31ee49c9c2d214dc0939488fba567726437`; README.md `5c63264fb847a84c4c8fd9919e8da5f349b503f451039e9b5150696216c95468`; dist-preview/rocket-rescue.html `a95638c38122cdf858560bba24a3b07cf7fb9979ced469a297e5eddfe640422d`.

One Major finding is open (QA-26: two tabs), and QA-24 is only partly fixed. Within one tab no alien was lost or doubled in any test. The FAIL also covers required coverage that could not be run here.

## Checks
Headless Chromium only; phones and touch are emulated. Aliens were counted from the cards on screen (stage n = 2^(n-1) babies), not with the game's own counting. The developer suites were not rerun.

| Check | Result |
|---|---|
| `evolve-keep.mjs reload`: reload 0 to 2800 ms after the press, large and small show, 16 cases, normal speed | Merge counted once, 24 babies each time |
| `evolve-keep.mjs Back`: Back, album, Escape, X and a tap in the show | One merge, right count after a reload, no window left over |
| `evolve-keep.mjs reset`, `blocked`: progress reset (called in the page, not by the button), saving off, storage blocked, storage full | Cleared; saving off keeps only its own setting; merging goes on without errors |
| `evolve-keep.mjs old`: flights of 4-1-U1-L1 (3 done) and 4-1-U2-L2 (8 done) begun in the builds of 1f5f7a5 and 52f67ea, finished in this one | 21 rescues become 31 each time, record unchanged by the update, ten aliens in the summary, their families equal the ten that arrive at the base |
| `evolve-hands.mjs taps`: 40 taps 30 ms apart on one button | 160 babies before and after |
| `evolve-hands.mjs drags`: dropped outside the page, on another family, another stage, another button; right button | Nothing merges, the alien goes back |
| `evolve-hands.mjs touch`: swipe up begun on an alien, cancelled touch, two fingers | Page scrolls; put back; one or two whole merges only, never a lost alien |
| `evolve-hands.mjs hidden`: phone turned and tab changed in the show | Right end, picture whole |
| `evolve-look.mjs names`, 3 languages | Every button, card, family and album field has a full name; result announced once; Korean particles right in the sentences heard. "Both" shows both names |
| `evolve-look.mjs sizes`: base, room, new-alien window, album; 3 languages, 5 sizes from 320x568 to 1440x900, 100% and 200% text: 120 screens measured, 15 looked at | No sideways scroll, buttons at least 44 px. See QA-28 and QA-31 |
| `evolve-look.mjs preview`: single file from disk and in a closed frame without storage | Merge and album work; no network request; its evolve, merge-room, core, base, lesson-flight code, style and sprites equal the build |
| `evolve-look.mjs network` | No request, no cookie. Saved: only the known fields and `merges` as counts. No names, dates or times |

## Earlier findings
| ID | State | Evidence on this build |
|---|---|---|
| QA-23 | CLOSED | `angles-fit.mjs ko '844x390 740x360' L1-051 L1-001`: all four cards on screen. `angles-play.mjs grow`: stable |
| QA-24 | **OPEN, partly fixed** | Works for the order questions (081). Missing for most picture questions, see below |
| QA-25 | CLOSED | `evolve-closed.mjs QA-25`: 001, 041, 070, 087 opened again after two misses: lowest number 49 px or more above the buttons |
| A11Y-B28 | Fix confirmed | L1-084 and L1-026, 4 phone sizes and 1280x800 with 200% text, four arrow presses each: chosen moon 100% in view |
| A11Y-B29 | Fix confirmed | All questions, choices and explanations of Lessons 1 to 3, both languages: no ring number or bare sign left in the spoken text |
| A11Y-B30 to B33 | Fix confirmed | 320x568 with 200% text: "숫자로 쓰기" readable with focus on the number, "정답" above "7시", picture inside its card; star fruit has seeds, no stray text |
| A11Y-B34 | Fix confirmed | 320x568 with 0.12em letter spacing: numbers keep their normal spacing |

The accessibility reviewer still decides on closing the A11Y findings.

**QA-24, what is left.** 360x640, Korean or Both, L1-025, 028 or 032 (fans); in Both also L1-091 and 096 (counting). Open the question and do not scroll (`evolve-below.mjs`). Expected: "Four moons" button, because every moon is out of sight (the first is 34 to 166 px below the bar's edge). Actual: no button, also after 2 seconds; it comes only after she scrolls, when it is no longer needed. At 390x844 in Both the fans miss it by 1 px, which does not matter. Probable cause: `paintBelow` measures before the picture has loaded and nothing calls it again. Fix: call it on the picture's `load` event.

## New findings
Owner for all: game-developer.

| ID | Severity | Steps | Expected | Actual | Fix |
|---|---|---|---|---|---|
| QA-26 | **Major** | 16 rescues. Open the game in two tabs; tab 2 stands in the merge room. In tab 1 solve a question of 4-1-U2-L1. In tab 2 press "합체!" (`evolve-closed.mjs tabs`) | Both kept: 17 rescues, the lesson record, the merge | Tab 2 writes its old copy over everything: rescues 17 to 16, lesson record gone. With ten more rescues in tab 1 all ten are lost. Two merges in two tabs: only the last is kept (those aliens are two again, none lost). Any older saving moment (sound, visiting the base) has the same fault; merging adds one more. A game link opened again on a tablet leaves such an old tab behind | Read the saved data again before a change when it was written by another tab: listen for `storage`, and on becoming visible load anew and draw the screen again |
| QA-27 | Minor | Merge room, new stage, keyboard: hold Enter (`evolve-hands.mjs Enter`) | The large window stays until a new press | It is skipped and closed after 0.7 seconds, so the new alien is not seen. Only one merge, nothing lost | Ignore `keydown` with `repeat` in the window too |
| QA-28 | Minor | English, 320 px wide, merge room (100% and 200% text) | "Merge!" button inside its card | It sticks out 10 px on the right and touches the next card. Fine from 340 px and in Korean | Smaller picture or gap in the button at that width |
| QA-29 | Minor | Hold an alien over its twin with the mouse, press Back by keyboard, let go (`evolve-hands.mjs drags`) | Drag ends with the room | The pair merges unseen, on the base screen. No alien lost | End the drag in `destroy()` |
| QA-30 | Polish | From 0 rescues: 3 questions of 4-1-U1-L1, 6 of L2, then finish L1 (`evolve-keep.mjs interrupted`) | Summary shows the ten she freed: families 1232341234 | It shows 3412341234. The base is right; three of the ten differ from the ones she saw | Take the families from the flight, or accept |
| QA-31 | Polish | 320x568, 200% text, first merge of a stage | The new alien in view | English: 0% of its picture is in view at the end, 48% in Both; she can scroll up. At the base the buttons and the text cover most buildings at this size | Scroll to the picture when the show starts |
| QA-32 | Polish | Tap the aliens while the small show (known stage) runs | Ends early, as design-evolve.md says | Goes on for its 1.7 seconds; only a press on a button or another alien ends it. A quick double tap on "Merge!" with four or more makes two merges | Let a tap on the card end it, or change the design text |

## Untested coverage and limitations
Release blockers unless tested or accepted by the owner in writing: **Safari/WebKit and Firefox** (not installed); **real phones and tablets**; **ten minutes at normal speed**.
Also untested: a real screen reader, the sounds by ear, slow devices, forced colours in the new screens, an old build's flight with the sling half shot, the reset button itself, a child, a Korean speaker's reading of the new text.

## Next
Fix QA-26 first, then QA-24. Rerun `evolve-closed.mjs`, `evolve-below.mjs`, `evolve-keep.mjs` and `evolve-hands.mjs` on the new fingerprint. `evolve-keep.mjs old` needs the two old builds unpacked in `/tmp/qa/old/a/build` (1f5f7a5) and `/tmp/qa/old/b/build` (52f67ea).

---

# QA recheck 4: comparing angles and drawing angles (Unit 2, Lessons 1 and 3) (verdict at that time: FAIL)
Reviewer: qa-tester. Date: 2026-12-25. Scope: frozen build, no deployment. Earlier reviews are kept below, unchanged.
Build fingerprint: `40739fa92f197e2193128abb0f3a6a2d80b4e7b1cc11e9521ea286a36b91400e` (MATCH before and after testing).
Inputs (SHA-256): design-angles-1-3.md `1b9a551013d5f4c98aea8ba709ebbae12ca53531f51d55994f74e00878a6b1bd`; design-slingshot.md `5774fb5b4925653eb019a8a893473e46c017fec012019a4a52f14f6a229d2ab9`; content.json `4ec512e015e99b36812c49a695517693d58bf0ec26e513681dd1f801eb79f834`; content.ko.json `5e0abe75f82ad8a5ba58826fdb0e5fac3e8bf6c15503c908d2b79f1cdcf9fb8a`; lessons/4-1-U2.json `f6688683b527d5ebcc1294e9045558dab3ebf4988df4251c42b45cb59e99a438`; README.md `73c8e93fc7f906c998b60a155e391b06dedf4e28361d067dfa2cb462e040c804`; fixes.md `a3099c0480214ae7e11684fa55c5f2b6d4489e1f3be98d0132292b4ffe9cd80d`; source file `99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e`.

The FAIL is for required coverage that could not be run here (see the end). There is **no open Blocker or Major finding**: QA-23 to QA-25 are Minor. No wrong answer, wrong picture, leaked answer, lost record or repeated question was found.

## Checks on Lessons 1 and 3
Headless Chromium only. Phone sizes and touch are emulated. The game clock was sped up except where noted.

| Check | Result |
|---|---|
| Text, choices, marked answer and explanation of all 200 against Dan's file; the numbers of the 45 "add or take away" questions worked out again | All equal, all right |
| `angles-all.mjs`: all 200 played with two misses and then the marked answer, at 4 sizes (Korean 390x844, Both 360x640, Both 844x390, English 1280x800) | 800 of 800 pass, no page errors |
| Pictures: every side of the four-angle pictures measured on screen, and every dot on the rim, against Dan's drawings | Directions within 0.6 degrees, lengths within 2%, one scale for all four, right label on each, no side cut off by its card. Dots within 1.5 degrees |
| Before release: scene compared for a wrong and the right choice; page text and labels searched | Nothing differs, except that a moon's rocket turns to the chosen moon. No answer in text or labels. First tip never holds the answer; the right one is not marked before the second miss. Clouds stand in the same places for every hidden-tower question |
| After two misses and at the end | The marked answer is the one shown as right; the order under the overlapped angles equals Dan's explanation |
| `angles-play.mjs double`: a flight of each lesson on a phone with the lever tapped with nothing chosen, cards tapped twice, lever three times, Next twice | One launch each time, no question skipped, ten records, right review list |
| `angles-play.mjs resume`: 13 kinds of question: miss, Back, come in again, three language changes, second miss, reload, language change, answer with a language change in mid-launch | Same question and tried choices, revealed answer still there, counted once, no Korean left in English |
| `angles-play.mjs oldsave`: Lesson 2 flight begun in the build of commit 1f5f7a5, page then served from this build | Progress identical, goes on at question 4 with the miss still marked. Lessons 1 and 3 open as new and do not touch it |
| `angles-play.mjs review`: three flights of each lesson | Missed skill is listed, comes back, leaves after two right answers. 30 different questions in each |
| `angles-play.mjs keyboard`: a flight of each lesson with Tab, arrows, digits and Enter only | Works; focus goes to Next after every answer |
| `angles-play.mjs turn`: phone turned twice in mid-launch, 7 kinds, 3 results, normal speed | Right result, no broken scene, no sideways scroll (21 screenshots looked at) |
| `angles-fit.mjs`: 568x320, 320x568, 740x360, 844x390, 1024x768, 800x1280 | No sideways scroll. See QA-23 |

## QA-17 to QA-22
| ID | State | Evidence on this build |
|---|---|---|
| QA-17 | CLOSED | `sling-all.mjs`, 73 plays (44 questions in Korean 390x844, 29 in Both 360x640): nothing on a label or number. Question 061 looked at |
| QA-18 | CLOSED | Same runs; 087 after 150 looked at in both sizes: numbers free. At 360x640 the label stands outside the rim, as fixes.md says |
| QA-19 | CLOSED | `sling-sides.mjs`: 7 sizes, 3 languages, buttons whole and clear of the scene |
| QA-20 | CLOSED | `sling-names.mjs`: 10 settings, 14 questions: no broken name, no badge over a name |
| QA-21 | CLOSED | `sling-touch.mjs pause` passes; screenshot in one piece |
| QA-22 | CLOSED in play | `sling-behind.mjs both 360x640`: 74 questions after two real misses, no number behind the buttons. What is left is QA-25 |

`sling-all.mjs` expected the wrong-row tip in every question; the build now gives it only where a side is on a 0, as the rules in `sling-rules.js` say. The test was changed to match.

## New findings
Owner for all: game-developer. All Minor.

| ID | Steps | Expected | Actual | Fix |
|---|---|---|---|---|
| QA-23 | Phone held sideways, 844x390 or 740x360, Lesson 1, eighth question of a flight (the first with Hugsby) when it has four Munchers, for example 051. Or `angles-fit.mjs ko 844x390 L1-051` | All four Munchers on screen, as in the questions without Hugsby (cards 156x145) | Cards are 204x181, so ③ and ④ are cut by the bottom of the screen (47 px at 844x390, 36 at 740x360) and she must scroll. Hugsby is off the screen too. Each window size event makes it worse, up to a limit: at 1100x500 the page grows from 519 to 663 px (`angles-play.mjs grow`). The room for the cards is measured from a stage that the cards themselves have stretched. The 20 "right angle" and "second biggest" questions can come up there | Measure the free height from the window, not from `stage.clientHeight`, or shrink the cards before measuring |
| QA-24 | 360x640, Both: Lesson 1 fans (025 to 032), order (081 to 090) or counting (091 to 100). Picture: `angles-sizes.mjs both 360x640 L1-025 L1-081` | She sees that there are choices | The picture fills the screen. For the fans no choice is visible and the lower fan is partly behind the buttons; for the order only the tops of two moons show. After coming back to a flight, all four choices are out of sight in all 28 (Korean 390x844: 3 of 4 in the fans). Nothing says "scroll down". Swiping works, and after a miss the page scrolls by itself | Smaller pictures on short screens, or a small "choices below" arrow |
| QA-25 | 360x640, Both, Lesson 2 question 070: miss twice, press Back, go in again | Whole protractor above the buttons, as right after the miss | Page opens at the top; up to 76 px of the protractor is behind the buttons in 64 of the 74 questions tried. The answer is still in the label and text | Do the same scroll when a question opens again |

## Untested coverage and limitations
Release blockers unless tested or accepted by the owner in writing: **Safari/WebKit and Firefox** (not installed); **real phones and tablets** (no real iPhone, iPad or Android coverage is claimed); **ten minutes at normal speed**.
Also untested: sound and read-aloud voice, slow devices, blocked storage and the single-file preview for the new lessons, 200% text and screen readers (accessibility review), all 100 questions of a lesson in ten flights in a row (three were played), a child, a Korean speaker's reading of the new text.

## Next
Fix QA-23 first, then QA-24. Rerun `angles-fit.mjs` and `angles-play.mjs grow` on the new fingerprint.

---

# QA recheck 3: the angle slingshot (Unit 2, Lesson 2) (verdict at that time: FAIL)
Reviewer: qa-tester. Date: 2026-12-25. Scope: frozen build, no deployment. Earlier reviews are kept below, unchanged.
Build fingerprint: `857160b25e804232e8bcec27467de8a3c435f93031979fe06210f17cfb962e3d` (MATCH before and after testing).
Inputs (SHA-256): design-slingshot.md `5774fb5b4925653eb019a8a893473e46c017fec012019a4a52f14f6a229d2ab9`; design-lessons.md `29981ed07faa3d797e3b320edfd39b7862fa49aadf6c2de2c7c3869ecb353bbf`; content.json `3ad84ac3b977d15224a69f55fc0d80046ac87db2a5580e145ccf80b5a7bee39c`; content.ko.json `d528cd3bdc2aec6dfb97909c14743ccb43b10733def4e70f55989eebe0a3af40`; lessons/4-1-U1.json `2868fe34458b2c1e2f66e0e15bcd3c7f9fab56f34c3ec85caaee1ab66ea5cf4e`; lessons/4-1-U2.json `80fafd6dcee99416fae01b50221ead25d8998ce61ed9f58501b87efa46139dea`; README.md `95960bdd6155f225b0b7e00cf1ff5e6536e7472258b58efc5e82c49fe25ef58e`; fixes.md `13388be8eae0012956c7b738ad185c2b952657ab867868d1e3b5492ffbca2fe4`; source file `99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e`.

The FAIL is for required coverage that could not be run here (see the end). There is **no open Blocker or Major finding**: QA-17 to QA-22 are Minor. No wrong answer, score, record or repeated question was found.

## Earlier findings
| ID | State | Evidence on this build |
|---|---|---|
| QA-11 | CLOSED | `lessons.mjs play both 844x390 7` and `640x360 7`: Next and lever on screen in all 20 questions |
| QA-12 | CLOSED | `closed.mjs QA-12`, all 100 Lesson 7 questions, Both, 360x640: no remaining choice behind the bar after one miss |
| QA-13 | CLOSED | `closed.mjs QA-13`: same question, moon order and missed moon after a reload |
| QA-14 | CLOSED | `closed.mjs QA-14`: 118 questions with commas (a sample) at 3 sizes, no line starts with a comma |
| QA-15 | CLOSED | `closed.mjs QA-15` and screenshot: Korean digits first, English small below |
| QA-16 | CLOSED | `closed.mjs QA-16`: damaged file, switched to English, message in English |

## Checks on the slingshot
Headless Chromium only. Phone sizes and touch are emulated; touches went through the browser's own input events. The game clock was sped up except where noted.

| Check | Result |
|---|---|
| `sling-data.py`: answers worked out from the red lines and the numbers printed in each picture | 88 of 88 agree with the marked answer, typed answer, explanation, both languages' choices and the game's scene. Text of all 100 equals the source |
| `sling-all.mjs`: all 88 played with two misses and a hit at 5 sizes (Both 360x640, Korean 390x844, Both 844x390, English 800x1280, Both 1280x800) | 440 of 440 pass. First tip never contains the answer; wrong row gets its own tip; second miss shows the right angle and the right difference; then only the right number fires; the same number cannot be fired twice |
| No hint before release | In all 440, the scene (all drawing, except the number on the sling) is identical before and after choosing a wrong and the right number. Hidden towers: clouds, sling and size identical for every answer |
| `sling-touch.mjs touch`: pulls of 4 to 20 px, cancelled touch, pulled and brought back, second finger, release off screen, four directions | Only full pulls fire, once, with the number set. Direction changes nothing. Without a number it asks for one |
| `sling-touch.mjs mouse` | Right button ignored, release outside the window works, double click fires once, held Enter moves at most one question |
| `sling-touch.mjs pause`: paused and turned in mid-shot, 4 questions, 3 results each | Shot stays paused, goes on, lands correctly, scene fits the new size. See QA-21 |
| `sling-touch.mjs language`: 4 changes after a miss, one in mid-air; reload and Back in mid-air | Same question and missed angles; nothing lost or counted twice |
| `sling-touch.mjs less` | Works; no animation running in the scene |
| `sling-flights.mjs`: ten flights after a real, unfinished Unit 1 flight, at 360x640 and 1280x800, with reload | 100 different questions, captain, stars and aliens right; Unit 1 record unchanged |
| Developer `sling.test` | 8 of 8 |

## New findings
Owner for all: game-developer. All Minor. Pictures come from `sling-shot.mjs`.

| ID | Steps | Expected | Actual | Fix |
|---|---|---|---|---|
| QA-17 | 390x844, Korean, question 061: fire 150, then 10. Or `sling-shot.mjs ko 390x844 061` | Speech bubble covers no label or number | After the second miss "하하!" lies on the green "30°" and the red "10°" for about 0.9 s after the report appears. Green label touched in 14 of 88 questions at 390x844, 26 at 360x640, 10 at 844x390, 7 at 800x1280, 0 at 1280x800. After the first miss it also covers protractor numbers (for example 017: 20 to 40). It always goes away | Place the bubble with the same spot search as the labels, or above the pirate's head; hide it before the green label is drawn |
| QA-18 | 390x844, question 087: fire 150. Also 044, 052, 086, 088, 089, and 091 with 160 | Numbers never covered; label beside her line | When her line points below the protractor, her label sits on the 0 and 180 at the end of the scale, away from her line, and stays there until Next. Also at 360x640, 844x390 and 800x1280 | For shots that end in the sand, put the label by the line below the protractor, or outside the rim |
| QA-19 | Phone held sideways, 568x320, 640x360, 667x375 or 740x360, any question with − and + | Both buttons whole | − is cut off by the left screen edge and + lies over the scene: by 43 px, 28, 23 and 8 px in Korean and Both. In English 30, 15, 10 and 0. Of the 64 px button, 21 px are left at 568x320. Fine from 844x390. + and typing still work | Let the buttons and number shrink in short wide layouts (smaller basis, hide "숫자로 쓰기") |
| QA-20 | 1024x768 or 800x1280, Korean or Both, question 055; miss once | Names readable | Names break inside the word ("수/아", "Minj/un", "Seoy/eon") in all 14 "who" questions; at 390x844 Both in 4. The "빗나갔어요" badge covers the name of a missed child, in Both at 1024x768 and 800x1280 (8 questions) and at 360x640 and 844x390 (14) | Drop the ball picture or stack name over number when a card is narrow; no breaks inside names; put the badge below or outside the name |
| QA-21 | 390x844, question 001: set 120, press Fire, turn the phone in mid-shot | Scene stays in one piece | The protractor shrinks, the coloured wedge no longer fits it and the sling is out of sight until the shot lands. Then it is right. If paused, it stays so. The result is not affected | Lay out at once and redraw the shot from its angle, or scale the whole scene |
| QA-22 | 360x640, Both, question 069: fire 165, then 25 | The green line can be seen | The lower part of the protractor is behind the buttons and she must scroll (100 px in 069, 83 in 087, 63 in 042). 28 of 88 questions after the second miss; none after the first; none in Korean. fixes.md says 12 questions, up to 32 px. The answer is still in the label and text, and swiping works | Shorten the report after the second miss, or scroll to the scene |

For the owner or designer, not counted as a finding: after a miss, on a phone held sideways, a swipe up that starts on the sling scrolls nothing useful and fires, if a new number is set. That follows from "any pull direction fires".

## Untested coverage and limitations
Release blockers unless tested or accepted by the owner in writing: **Safari/WebKit and Firefox** (not installed); **real phones and tablets** (no real iPhone, iPad or Android coverage is claimed); **ten minutes at normal speed**.
Also untested: Korean read-aloud voice, audible sound, slow devices, screen readers, a child, a Korean speaker's reading of the new text. The single-file preview was not rerun for the slingshot.
The coverage counts in QA-17 and QA-18 use two chosen wrong numbers for each question; other numbers give other counts. The reported case, 091 with the bubble on the green label, was not reproduced with ten pairs of wrong numbers in Korean, English and Both; there the bubble covered numbers instead. It is the same fault.

## Next
Fix QA-17 to QA-20 first (the four she is most likely to see), then rerun `sling-all.mjs`, `sling-names.mjs` and `sling-sides.mjs` on the new fingerprint.

---

# Second review (verdict at that time: FAIL)

## QA recheck 2: lessons and languages
Reviewer: qa-tester. Date: 2026-12-25. Scope: frozen build, no deployment. The first review is kept below, unchanged.
Build fingerprint: `4a751db5bdb6d04ff4200dc38a08bba8dda933d6b601df286c33a9eb0b07a215` (MATCH before and after testing).
Inputs (SHA-256): design-lessons.md `29981ed07faa3d797e3b320edfd39b7862fa49aadf6c2de2c7c3869ecb353bbf`; design.md `2be9984e83e115e408e7dc094de262b7cc4d4d26be313435fb03d939f7200e14`; content.json `74dc767ebeeafa152de8816157b0de5da90a2d5b82b5fa24d098a6104676b966`; content.ko.json `1d0bb46c1e6c5f570442406a6b2851a8d7e715ca7e81edff0fcaa39bef6035e0`; lessons/4-1-U1.json `95992aeee247298403572d750ecd45ca053273229765c2ddf3694bccaecf4152`; README.md `a6e53d29c533ec7fc3babe0dff363bfbf0629796fa4252a656007510f7c93a0b`; fixes.md `73897d4008994791ed6fc26d687ff7665be394e1a003d1fca05282eb50e133d6`; source file rocket-rescue-grade-4-1.json `99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e`.

FAIL has two causes: Major finding QA-11 (phone held sideways), and required coverage that could not be run here. QA-01 to QA-10 are closed. No wrong answer, wrong score or repeated question was found.

## Earlier findings
| ID | State | Evidence on this build |
|---|---|---|
| QA-01, QA-04, QA-05 | CLOSED | `followup.mjs`, `adversarial.mjs content`: all 17 bad files refused; the ones aimed at these findings name the field |
| QA-02, QA-03 | CLOSED | `visual.mjs 390 844 base`: numerals 0% covered; at most 3% of one alien under the last figure. Developer check at 6 sizes passes |
| QA-06 | CLOSED | `followup.mjs`, `adversarial.mjs storage`: play opens, no error |
| QA-07 | CLOSED | Developer check: 225 wrong launches at 3 sizes, every label level with its bar. The reviewer's own script ran out of time |
| QA-08 | CLOSED | `visual.mjs 740 360 p1`: after a boss miss the lever is at y 302 to 352 of 360 |
| QA-09 | CLOSED | `overlap.mjs 360 640 p1`: 0 of 30 puzzles hide a number |
| QA-10 | CLOSED | "Loading the puzzles..." shows during a slow load |

## Lesson planet: checks and evidence
Headless Chromium only; phone sizes and touch are emulated; the game clock was sped up. The right moon was worked out from the text on screen and the original file, not from the game.

| Check | Result |
|---|---|
| `lessons.mjs play`: 29 whole flights by click or tap, with a miss on questions 2 and 9 and two misses on 5 | Pass. Lesson 7 in ko and both at 390x844, 360x640, 800x1280, 1280x800; Lessons 1 to 6 across the same sizes; nine sideways (844x390, 640x360), one of them in English. Next and lever are always on screen upright and on desktop. Question, choices, answer and explanation match the source. Second miss points to the source answer. Boss, summary (7 stars, 10 aliens) and saved record correct |
| `numbers.py`: all 700 questions | Built text equals the source. All 2,800 Korean and English choices agree |
| `lessons-abuse.mjs repeats10`: ten flights with a page load after five | 100 different questions, Lesson 7 (a miss on every one) and Lesson 3 |
| Reload in question 4, and with the rocket in the air | Nothing lost or counted twice in the record. The flight itself is not resumed: QA-13 |
| Language changed 4 times after a miss, and once in mid-air | Same question, moon order, visited moon and tip |
| Single file in a sandboxed iframe, storage blocked | Whole flight and a second start; no network request |
| Mashing 20 s; double lever; held Enter; double Next | No errors; one launch, one step |
| Turning the device mid-flight: 4 patterns, 3 kinds of launch | Rocket lands in the right place, game goes on; QA-11 when it ends sideways |
| Lesson file missing or damaged (7 ways) | Message on that planet only; other planets play |
| Altered saved record; missed skill returns next and in the next flight | Pass |
| Developer suites | logic 16/16, lessons 12/12. `play.mjs`: every check passes; it was run in pieces because of time limits. `lessons-play.mjs` was read, not rerun |

## New findings
Owner for all: game-developer.

| ID | Severity | Steps | Expected | Actual | Fix |
|---|---|---|---|---|---|
| QA-11 | Major | 844x390 touch, Both, Lesson 7; answer the first question. Or `lessons.mjs play both 844x390 7` | Next is on screen | Next is wholly below the screen (y 392 to 443 of 390) and nothing says to scroll. Across two flights each: in Both, Next is cut or hidden in 18 of 20 questions at 844x390 and 20 of 20 at 640x360; in Korean 7 of 20 at 844x390. English 4 of 10. After a miss the lever is cut or hidden too, most often at 640x360. Swiping up reaches both; upright phones are fine | In the sideways layout keep the button bar in view, as upright phones do, or put it above the report |
| QA-12 | Minor | 360x640, Both, Lesson 7; miss once, for example question 063 or 098 | The remaining moons can be seen | The game scrolls to the top, and at least one remaining choice is under the lever bar in 42 of 100 questions; in 098 sometimes all three. Korean only: 11 of 100, one choice each. 390x844: none. Swiping reaches them | After a miss scroll so the tip and moons show, or shorten the question once the chart is up |
| QA-13 | Minor | Answer 3 questions, reload | Go on, or a clear message | Back on the map; the lesson starts a new flight at 1/10. Records and rescued aliens are kept, but the stars and flight are lost. The design does not ask for resuming | Owner decision: save the flight in progress, or accept |
| QA-14 | Polish | 800x1280, Both, question 7-040 or similar | A comma stays with the word before it | A line starts with ", ". 32 of 700 questions at 800x1280, 7 at 360x640, 5 at 844x390 | Keep the comma inside the unbreakable piece |
| QA-15 | Polish | Both, any greatest/smallest question, right launch | Korean first, as everywhere else | In the order picture the English number stands before or above the Korean one ("403,720 403720") | Same order as on the moons |
| QA-16 | Polish | Damaged lesson file; change to English; open the planet | English message | The detail lines stay in the language used at loading | Translate when shown |

## Could a nine-year-old follow it?
Judged from screenshots, not from a child. Yes on an upright phone, tablet or computer. The first question says what to do in two short sentences, only one lever works, an empty moon is grey with a cross, and the tip never gives the answer. The place chart and the order picture fit what Lesson 7 teaches. Risks: QA-11; QA-12 on small phones; and in Both the tips and buttons are Korean only (as designed), so a child who reads mainly English should use English. Text amount in Both is high on small phones; Korean alone is calmer.

## Untested coverage and limitations
Release blockers unless tested or accepted by the owner in writing: **Safari/WebKit and Firefox** (not installed); **real phones and tablets** (no iPhone, iPad or Android coverage is claimed); **ten minutes at normal speed**.
Also untested: Korean read-aloud with a real voice, audible sound, slow devices, a child, and a Korean speaker's reading of the interface text.
The environment's proxy logged one refused connection to www.w3.org during a run. The pages' own request logs show no such request in the flights checked afterwards, and the address appears in the build only as the SVG namespace, so its origin is unexplained. Safety/privacy may wish to look.

## Next
Fix QA-11 and preferably QA-12 and QA-14, then retest sideways and small-phone flights on the new fingerprint. QA-13 needs the owner's decision.

---

# First review (verdict at that time: FAIL)

## QA: Rocket Rescue, build 98281025
Reviewer: qa-tester. Date: 2026-12-25. Scope: frozen build, no deployment.
Build fingerprint: `98281025cf7b4af4782d4c1bc5387e59d4f74dfb7a971a099393bc73bbf5da9b` (MATCH before and after testing).
Inputs (SHA-256): POLICY.md `a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47`; design.md `2be9984e83e115e408e7dc094de262b7cc4d4d26be313435fb03d939f7200e14`; learning-spec.md `287c5a30cf1be5eae0071f9839686db27f6fb2fd4e655d00ddf8fecc2620883d`; content.json `cb303fcee0a21e624dc7ac2d29a6dfeaf3e67f298bbebaaa135ebed5d0602e0b`; README.md `1b0a37ec70b1afce01efe28bc395167bffaf57791f519f9d5254eac94bfdd030`; fixes.md `de4e5eab05267b03bfbf3d136b47ac70f157e5c457fcbb52b620b10accae6db6`.

FAIL has two causes: Major finding QA-01, and required coverage that could not be run here. The maths, scoring and progression passed every check with the shipped sample content.

## Checks and evidence
Engine: headless Chromium only. Phone sizes and touch are emulated. Most scripts speed up the game clock (up to 40x).

| Check | Result |
|---|---|
| `tests/developer`: logic; play | 12/12; 15/15 |
| `answers.mjs p1`, `p2`: own solver against the game | All 70 puzzles agree over 69,114 settings. Every gate puzzle has one line. All sets played by clicking; both planets wrap to set a, and repeats do not count |
| `soak.mjs`: feedback tags recomputed from the spec | 68,929 wrong settings, 0 differences (using the recorded `one_point_only` decision) |
| `soak.mjs 50`: 48 puzzles, about 5 runs, 50 s at 25x | No errors; heap 2.5 to 3.3 MB, node count flat |
| `adversarial.mjs adapt` | All misses, P1 steps 1 2 1 3 4 3 4 5 5 6 6 6; P2 1 2 1 3 3 3 4 5 4 6 6 6 (two extras at most). Three clean solves skip one step 4 |
| `adversarial.mjs`, abuse | Pass: 1,787 random inputs in 20 s, repeated lever, double-click Next, held Enter, resize and pause mid-flight, leaving mid-flight, reload, reset, 404 then retry, markup in a name |
| `adversarial.mjs storage` | Blocked and full storage, broken JSON: pass. Hand-altered values: QA-06 |
| `adversarial.mjs content:` | 15 of 17 bad files rejected; 2 accepted: QA-01, QA-04 |
| `visual.mjs`: 360x640, 390x844, 740x360, 768x1024, 1024x768, 1440x900 | Start, miss, boss, boss miss, boss hit, summary and base captured; a sample of each size inspected by eye. Base measured at 0, 7, 14, 29 and 40 rescues. No sideways scroll on the base |

The first resize run failed because a QA selector matched a hidden sprite. It was corrected and rerun: pass. The storage and content checks still fail, on the findings below.

## Findings
Owner for all: game-developer.

| ID | Severity | Steps | Expected | Actual | Fix |
|---|---|---|---|---|---|
| QA-01 | Major | In content.json delete `planets[0].steps[0].support`; load; press Play on Planet Bobbin. Run `followup.mjs` | The validator names the problem before the title screen | File accepted; the play screen is empty with no controls. `TypeError: Cannot read properties of undefined (reading 'length')`. Needs a page reload. Shipped content is unaffected, but the owner is about to replace it | Validate `support` (array of known names) or default to `[]` |
| QA-02 | Minor | Rescue at least 3 aliens; open Moon base at 360x640, 390x844 or 768x1024 | The "40" plot is readable | An alien covers 59 to 72% of the numeral. Clear at 1024x768 and 1440x900 | Move the front alien row or the plot in the tall layout |
| QA-03 | Minor | Beat a boss with 14 or more rescues; open the base at the same three sizes | Hugsby stands beside the aliens | Hugsby's box fully overlaps one alien and at least 30% of six others at 390x844. Clear in wide layouts | Leave out the alien spots under Hugsby |
| QA-04 | Minor | Set `planets[0].goals[0].example.params` to `{}`, or its cells to `[99, 5]`; load; open Hint twice | The example is checked | `{}` throws and leaves an empty hint dialog that can be closed. `[99, 5]` shows "99 + 5" for "Reach 13" | Run the example through basic checks |
| QA-05 | Minor | Set `planets[0].goals` to `[null]`, or `steps[0].rules` to `{}`; load | A message naming the field | "The puzzles did not load. Check your connection and try again." | Guard nulls and check rule fields; do not blame the connection |
| QA-06 | Minor | Save `{"v":1,"setsPlayed":{"p1":-1}}` under `rocketRescue.v1`; load; press Play on Planet Bobbin | Bad values ignored | Play does nothing (`reading 'isBoss'`) until progress is reset. Only reachable by altered storage | Accept only whole numbers of 0 or more |
| QA-07 | Minor | Planet 2, puzzle p2-a-08 (gate (4, 1), moon (6, 5)); launch rise 1, run 3, b 2 | Each gap label points to its own bar | "1 below" sits on empty grid beside the gate, its pointer touching nothing. With this one launch: 2 of 20 gate puzzles at 360x640, 5 of 20 at 1024x768. The text report is correct | Draw a leader from the label to the bar |
| QA-08 | Minor | 740x360, Planet 1 boss; load only the largest cell; launch | Cells and lever visible for the retry | Lever at y 396 to 446, below the 360 px screen, and the cells are cut off. Scrolling reaches them | Shorten the report or put the lever first, as in Planet 2 |
| QA-09 | Polish | 360x640, p1-a set, first boss puzzle; load every cell; launch | Every hop number shows (design) | The moon hides the "6" and the rocket hides the "2". On correct launches a number is hidden in 4 of 30 puzzles (1024x768 also 4). The sum is shown below | Draw the numbers above the moon and rocket |
| QA-10 | Polish | Delay content.json by 2.5 s | A loading message | No text until loading ends | Add a short loading line |

## Untested coverage and limitations
Release blockers unless tested or accepted by the owner in writing:
- **Safari/WebKit and Firefox:** not installed.
- **Real phones and tablets:** none used. No real iPhone, iPad or Android coverage is claimed.
- **Ten minutes at normal speed:** not run, because scripts were limited to about a minute.

Also untested: audible sound quality, read-aloud with a real voice, idle for several minutes, slow devices, and children's enjoyment, difficulty or session length. Hidden-tab pause was covered only by the developer test. Accessibility and privacy have separate reviews.

## Recheck history and conclusion
First completed QA run. Fix QA-01, then retest on the new fingerprint; QA-02 to QA-05 should go in the same pass because the owner will replace the content and see the base.
