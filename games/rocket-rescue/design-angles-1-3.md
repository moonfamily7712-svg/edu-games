# Design addendum: Unit 2 Lessons 1 and 3 (comparing angles, drawing angles)

Written 2026-12-25 by the main conversation. Extends design-slingshot.md and design-lessons.md, which still apply. Built in small steps, as Dan chose: these two lessons first, then 4 and 5, 6, 7 and 8. The per-question plan comes from reviews/learning-effectiveness.md, "4. Next build". All 200 marked answers agree with `tools/check-comparing-drawing-answers.py`, which measures the pictures.

Unchanged everywhere: Dan's question text, choices, answers and explanations; ten questions a flight, 4/4/2; review list; hints; resume; no timer; less motion; three languages; the boss for the last three questions.

## Lesson 1, 각의 크기 비교하기: the Munchers
There are no degrees in this lesson, so the slingshot does not fit. The skill is judging how wide an angle opens, whatever the length of its sides.

**001 to 024, 041 to 060 (four pictures).** Each of the four angles in the picture becomes the open mouth of a round, hungry space alien, a **Muncher (냠냠이)**. The angle's two sides are the mouth's two lips, drawn from the exact numbers in the file: same opening, same turn, same side lengths. The body sits behind the corner and never covers or lengthens a side. All four bodies are the same size, so the body gives nothing away. She taps the Muncher that answers the question.
- Right: a star fruit flies in, the mouth closes on it, crunch, happy wobble.
- Wrong once: that Muncher shakes its head kindly, stays available but marked as tried, and the usual tip shows. No sizes are shown.
- Second miss, or after a right answer: the four angles slide onto one shared corner and one shared side, so the widest is plain to see. Sides keep their own lengths. For "right angle" questions, a square corner is laid on each instead.
- The Munchers stay in the order ①②③④ (top left, top right, bottom left, bottom right) with their labels showing, whatever order the file lists the choices in.

**081 to 090 (put in order).** The four Munchers are shown as the picture; the four written orders are the usual moons. Afterwards they line up from widest to narrowest and eat in turn.

**025 to 032 (fans) and 091 to 100 (counting angles).** Four moons with Dan's picture. Afterwards: the fans' equal pieces light up one by one; for counting, each angle asked about lights up in turn with a count.

**033 to 040 (true or false sentences), 061 to 070 (clocks), 071 to 080 (side length against opening).** Four moons with text. Clock faces appear only afterwards, with the smaller angle shaded. For 071 to 080, both angles are drawn afterwards on one corner.

Boss: Hugsby, as in Unit 1, wanting to be fed. No new boss.

## Lesson 3, 각 그리기: the slingshot
| Questions | Scene |
|---|---|
| 001 to 024, where to put the dot | The protractor with the red side on its 0 and four dots ①②③④ on the rim, at the exact places in the file. She picks a dot by tapping it or its button. The sling fires at that dot and draws the second side. Wrong once: her line stays, faint, but her angle is not named, because naming it would give away the other row. Second miss: her angle and the right one are both named, with the correct row coloured |
| 025 to 040, which angle is drawn correctly | Four pictures she can tap, in the order ①②③④, plain, not Munchers. Afterwards a protractor is laid on the right one |
| 041 to 050, what comes next | Four moons. Afterwards the four steps of drawing play in order |
| 051 to 065, drew it on the other row | Hidden tower, number set by her, arm from 0 |
| 066 to 080, how much wider | The arm starts at the angle already drawn, labelled. She sets how many more degrees; it opens by her number. The tower is hidden until the hit, and the text form says so |
| 081 to 090, joined angles | Hidden tower. Afterwards the two wedges join, both labelled |
| 091 to 100, angle inside an angle | Hidden tower. Afterwards the inner wedge lifts out and hers remains |

Boss: Captain Grumpy, as in Lesson 2.

## Accessibility
- Every tappable Muncher, picture and dot is a real button with a visible label, at least 44 px on phones. The dots on the rim may be closer than that, so each also has a full-size button below the protractor.
- Text form of a Muncher: how it lies and how long its sides look, and an everyday word for the opening that never names the answer or degrees. If the pictures cannot be told apart in words without giving the answer, say so honestly to the player and in the reviews.
- Labels, not colour, tell the four apart. Less motion: mouths close and angles overlap by fading.
- At 200% text and at 320 px wide, question, pictures and buttons all stay reachable, and nothing covers an angle or protractor numbers.

## Import
The importer reads the angles, side lengths, dots and starting sides from the pictures and refuses any question whose measured answer differs from the marked one. If a picture cannot be read with certainty, fall back to four moons with the original picture.

## Changes accepted from the design review
The accessibility design review (top of reviews/accessibility.md, A11Y-D01 to A11Y-D09) is accepted in full, and where it differs from the text above, the review wins. In short:
- Text form of the Munchers, pictures and angles says where each side points on a clock face and whether it is long or short. No opening words.
- A tap selects; the lever sends.
- Dots: no tower drawn before the hit, a red side in `#FF8274`, four full-size buttons as the real controls, rim radius at least 132 px at 320 wide and 150 px at 360.
- Munchers: one scale, still before the answer, two columns of cards at least 140 px wide, sides at least 3 px, never shrunk by text size.
- "How much more" control is named "Degrees more"; totals past 180 degrees are explained.
- Fans stack under 480 px. Overlapped sides are numbered at their ends. States are said in words.
