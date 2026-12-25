# Design addendum: Unit 2 Lessons 4 and 5 (acute and obtuse angles, estimating angles)

Written 2026-12-25 by the main conversation. Extends design-slingshot.md and design-angles-1-3.md, which still apply, together with the accepted accessibility changes there (tap selects and the lever sends; clock-face descriptions; labels, not colour; still before the answer). The per-question plan comes from reviews/learning-effectiveness.md, "4. Next build". All 200 marked answers agree with `tools/check-naming-estimating-answers.py`, which measures the pictures and works out the rest; the ten "about" answers with set squares were read by hand.

Unchanged: Dan's question text, choices, answers and explanations; ten questions a flight, 4/4/2; review list; hints; resume; no timer; less motion; three languages; the last three questions are a boss.

## Lesson 4, 예각과 둔각: the space doors
Naming an angle is the skill, so most answers are words. To keep it from being only four moons, the words work a **space door**.

| Questions | Scene |
|---|---|
| 001 to 014 (name the angle), 053 to 066 (clock hands), 093 to 100 (two angles joined) | **Space door.** An alien waits behind a shut door with a big hinge. Four word buttons in the file's order. She picks a word and pulls the lever. Right: the door swings open to exactly the angle in the question, sweeping past a dashed square corner that stands at 90°, so she sees that it stops before it, on it or beyond it; the alien hops out. Wrong once: the door rattles and stays shut, the usual tip shows, no angle is shown. Second miss: the door opens to the angle beside the square corner, its name shown, and she lets the alien out. The clock questions keep Dan's clock picture in the question; for joined angles the door opens in two sweeps, one for each part |
| 015 to 028 (find it in four pictures) | Munchers, as in Lesson 1; afterwards a square corner is laid on each |
| 029 to 040 (pick the acute or obtuse one) | Slingshot with four cards. The chosen angle is fired. Afterwards the part of the rim below 90° is marked "예각", beyond it "둔각", and 90° itself is a line, so 90° visibly belongs to neither. The marks never show before the second miss or the hit |
| 041 to 052 (count them) | Four moons. Afterwards the six angles are drawn and hop into three groups: acute, right, obtuse, with counts |
| 067 to 080 (true or false) | Four moons. Afterwards a small picture that proves the right sentence, where one can be drawn plainly; otherwise only the explanation |
| 081 to 092 (count angles in a picture) | Four moons with Dan's picture. Afterwards each counted angle lights up in turn with its number |

Boss: Hugsby. For the doors he sits on the door handle and is tickled away.

## Lesson 5, 각도 어림하기: shooting by eye
| Questions | Scene |
|---|---|
| 001 to 016 (estimate from the picture) | Slingshot with four cards, on a **protractor without numbers or ticks**; only the 90° mark is there, as a set square would give. The angle of the picture is drawn at the sling. Her estimate is fired. After the hit or the second miss the numbers and ticks appear |
| 017 to 028 (estimate and measured, the difference) | The arm starts at the smaller of the two angles, both labelled; she sets the difference and it opens by her number. Hidden tower, as in "how much more" |
| 029 to 040 (set squares) | Four moons. Afterwards the set square concerned, or the angle beside it |
| 041 to 054 (who came closest) | Four moons with the children's names. Afterwards the measured angle and four flags on a protractor rim, each with its distance; the nearest glows |
| 055 to 068 (which picture is about ...) | Four pictures to tap, plain, as in Lesson 3. Afterwards the protractor on the right one |
| 069 to 080 (sensible range) | Four moons. Afterwards the range is shaded on a protractor with the angle in it |
| 081 to 090 (work back) | Hidden tower, number set by her. Afterwards the steps on the rim: first estimate, measured, second estimate |
| 091 to 100 (built from set-square angles) | Hidden tower. Afterwards the equal wedges fill in and the last bit is added or taken off |

Boss: Captain Grumpy.

"About" questions say "가장 알맞게" or "쯤": a miss there is worded kindly ("조금 멀어요") and never says that another estimate is impossible.

## Import
The importer reads angles and rays from the pictures and refuses a question whose measured answer differs from the marked one. For estimates the nearest choice must win clearly. If a picture cannot be read with certainty, four moons with the original picture.
