# Design addendum: Unit 2 Lessons 6, 7 and 8 (sums and differences, triangles, quadrilaterals)

Written 2026-12-25 by the main conversation. Extends design-slingshot.md, design-angles-1-3.md and design-angles-4-5.md, which still apply with their accepted accessibility changes. The per-question plan and the six "Rules for these shots" in reviews/learning-effectiveness.md, "4. Next build", are accepted. All 300 marked answers agree with `tools/check-angle-sums-answers.py`, which measures the pictures.

Unchanged: Dan's question text, choices, answers and explanations; ten questions a flight, 4/4/2; review list; hints; resume; no timer; less motion; three languages; the last three questions are a boss. The boss is Captain Grumpy in all three lessons; a question on moons also knocks down one storey.

## Decision on hidden towers (QA-33)
After one miss the clouds stay shut. They open only on a hit or after the second miss. This holds in every lesson and replaces "After a miss the cloud thins" in design-slingshot.md. The tip helps with the thinking, never with the place. On a hit every number and tick is back.

## In every calculation shot (Lessons 6 to 8)
- The protractor shows no numbers or ticks before the hit or the second miss, because the answer is to be worked out. Her own set number stands on the sling.
- Steps of 1 degree in a whole skill if any answer needs it; typing is offered there first.
- A miss draws her arm, faint, with her number, and says nothing about too wide or too narrow where the scene would then give the answer away.
- Each planned error has its own tip: subtracting from 90 on a straight line; adding instead of taking away; stopping after adding two angles; using 180 for a quadrilateral.

## Lesson 6, 각도의 합과 차
| Questions | Scene |
|---|---|
| 001 to 014 sums, 015 to 028 differences | Hidden tower. Afterwards two coloured wedges join, or one is lifted off the other, with their numbers |
| 029 to 040 straight line, 041 to 050 right angle, 051 to 060 three angles on a line | Dan's drawing becomes the scene: the known angles are coloured wedges with their numbers, drawn at the sling. The arm starts at the side of the unknown angle and opens by her number. Right: it closes the gap exactly, to the straight line or the square corner. A miss leaves a gap or runs over |
| 061 to 070 biggest and smallest (sum or difference) | Hidden tower. Afterwards the four angles in a row, the two that count lit, then joined or taken off |
| 071 to 080 everyday angles | Hidden tower. Afterwards a simple drawing of the thing (book, box lid, scissors, ladder) opening and closing by those angles |
| 081 to 090 set squares | Four moons. Afterwards the two set squares side by side or laid over each other, making the angle, or for "cannot be made" a short list of what can |
| 091 to 100 overlapping angles | Hidden tower. Afterwards both angles, with the shared part lit |

## Lessons 7 and 8, 삼각형과 사각형: the star shards
The triangle or quadrilateral is a flat **star crystal**. After the answer (or the second miss) its corners break off gently and slide together at the sling: three corners make a straight line, four make a full turn. That is the proof in her book, and it is the reward picture in both lessons. With less motion they fade over.

| Questions | Scene |
|---|---|
| L7-001 to 014, 041 to 050, 071 to 080, 081 to 090; L8-001 to 014, 041 to 050, 081 to 090 | Dan's figure stays in the question as a crystal, numbers printed as he has them. Hidden tower. She sets the unknown angle. After: shards; for a lengthened side, the inside and outside angle on the straight line |
| L7-015 to 028, 061 to 070, 091 to 100; L8-015 to 028, 071 to 080, 091 to 100 | No picture. Hidden tower. After: a crystal with those angles is drawn, then shards |
| L7-029 to 040, 051 to 060; L8-029 to 040, 051 to 060, 061 to 070 | Four moons. After: shards; for "can or cannot be", the corners laid together show a gap or an overlap |

A crystal drawn by the game has exactly the angles in the question. The word "crystal" is only decoration: labels say 삼각형, 사각형.

## Import
The importer measures corners and rays, compares the printed numbers with the drawing, and refuses a question whose measured answer differs from the marked one.
