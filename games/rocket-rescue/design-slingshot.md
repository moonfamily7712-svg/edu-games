# Design addendum: the angle slingshot (Grade 4-1, Unit 2)

Written 2026-12-25 by the main conversation. Extends design.md and design-lessons.md, which still apply.

## Why
Dan, 2026-12-25: "for the angles lesson, perhaps we could make some sort of Angry Birds type game, where the player has to figure out the correct angle to shoot evil aliens or something like that". We keep the genre (sling, towers, toppling) with our own characters, art, names, levels and controls. Nothing from Angry Birds: no birds, pigs, their colours, sounds, level shapes or three-star level cards.

First lesson: **Unit 2, Lesson 2, 각의 크기 재기 (Measuring angles)**. All 100 marked answers checked: 88 by `tools/check-measuring-answers.py`, which measures the pictures, 12 read by hand; no disagreement. Then the other seven lessons.

## The idea
The grumpy space pirates (심술 해적단) have locked aliens in wobbly towers. A sling stands at the centre of a big protractor. **There is no gravity in space, so a shot flies straight along its angle.** Work out the angle, set it, pull back and let go. Core verb: still launch; the angle is the aim.

## Rule that makes it maths
The sling arm **does not move while she chooses a number**. If it did, she could point it at the tower by eye and never read the protractor. The arm swings to her angle only after she lets go, then fires. The number she set is shown on the sling.

## One shot
1. The scene: protractor drawn as in the textbook (two rows, outer and inner, 10s labelled, ticks every 5), sling at the centre, one side of the angle as a solid line on 0, and the other side as a line running out to the pirate tower.
2. She sets the angle: − and + (5° per press, hold to repeat; 1° steps when a lesson has answers that are not multiples of 5), or types it on a number pad that opens from the number. No slider that shows direction.
3. She fires by dragging the sling pouch back and releasing, or by the lever button, or L. The pull is for feel only: pull length and direction never change the shot.
4. The arm swings from the 0 side to her angle, sweeping a coloured wedge with the number counting up, then fires.
   - **Right:** the tower is hit and topples block by block, the pirate floats off in a bubble waving a tiny white flag, and the caged alien is freed and joins the moon base.
   - **Wrong, first time:** the shot flies along her angle, passes the tower and puffs on a rock or into space. Her wedge and line stay, faint, labelled with her number, beside the tower. The pirate giggles. A tip shows, not the answer. If she read the other row (180 − answer), the shot goes to the mirror side and the tip says so: "직각보다 클까요, 작을까요?"
   - **Wrong, second time:** the explanation shows and the right angle glows on the protractor with its row coloured. She sets it and frees the alien. Nobody is left behind.
5. Misses state how far off in words only after the second miss or a hit ("10° 더 벌어졌어요" would give the answer away on the first).

## How each kind of question becomes a shot
| Skill | Scene |
|---|---|
| Reading from 0 on the right or left | As above. The base side sits on the right or left 0 |
| Measuring without starting at 0, three rays | The first side is not on 0. The arm starts from that side and opens by her number |
| Who read it correctly | Four shot buttons, one per child, each with that child's reading. The chosen reading is fired |
| Fixing a wrong reading, difference of two angles | No picture in the question, so the tower hides in a cloud. The shot clears it. After a miss the cloud thins but the protractor numbers near the tower stay hidden until the second miss |
| How to use a protractor (12 questions without an angle to set) | Existing four-moon puzzle |

Draw the scene from exact numbers the importer reads from the picture (ray angles and which 0) and check it against the marked answer. If it cannot be read with certainty, use the four-moon puzzle with the original picture. Dan's question text and explanation are shown unchanged.

## Boss
The last three questions: the pirates' captain, **Captain Grumpy (심술 선장)**, on a taller fort with three cages. Each hit knocks one storey down and frees one alien; misses never rebuild it. At the end the captain pouts, then asks to come along, and is given the job of sweeping the moon base. No weapons, skulls, injury or fear: pirates are round, pouty and silly, and always float away safely.

## Unchanged
Ten questions a flight, 4/4/2, no repeats before 100, review list, first-try stars, combo, hints, resume, adult record, languages, sound, less motion (the arm appears at its angle, the shot is a line that fades in, the tower fades to rubble), and no timer.

## Accessibility
- The number control is a labelled spin button with buttons and typing; the sling pull is optional.
- The scene has a text form giving what a sighted child sees, not the answer: "한 변은 오른쪽 0에 맞았어요. 다른 변은 안쪽 눈금 120, 바깥쪽 눈금 60을 지나요."
- The two rows differ by position, colour and label. Protractor numbers at least 12 px at 360 px wide; the protractor fills the width on phones. Lines are at least 3 px and never cover the numbers she must read.
- Tower, pirate and effects never cover protractor numbers.

## Map
A second Grade 4-1 planet, **각도 / Angles**, next to Large numbers. Its unit screen lists all eight lessons. Lesson 2 opens with the sling; the others are marked "coming soon" until built.
