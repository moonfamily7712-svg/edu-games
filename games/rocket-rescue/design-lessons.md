# Design addendum: lesson planets (Grade 4, semester 1)

Written 2026-12-25 by the main conversation, extending design.md for Dan's own lessons. design.md still rules everything not changed here.

## Owner facts
- For private use by Dan and Dan's daughter (3rd grade by age, currently learning from the Korean Grade 4-1 book). No public launch.
- She is on **Unit 1, Lesson 7 (큰 수의 크기 비교, Comparing large numbers)**. That lesson comes first; Lessons 1 to 6 are review. Units 2 to 6 follow later through the same importer.
- Dan's file: `rocket-rescue-grade-4-1.json`, 37 lessons of 100 bilingual multiple-choice questions, own field guide in its `readme`.
- Drawing a short set from the 100, the language switch in this game, and the game rules below are our proposals, not Dan's instructions.

## Answer check
All 700 Unit 1 questions checked against the marked answers: 664 by `tools/check-unit1-answers.py`, which solves them from the Korean text, and 36 read by hand (L1 061-070 and 081-090, L5 095-100, L6 091-100). No disagreement. English wording was not checked line by line. Units 2 to 6 are unchecked.

## Import
`tools/import-lessons.mjs <file> --unit 4-1-U1` writes `lessons/4-1-U1.json`: the unit, its lessons (title, goal, number), questions and only the pictures used. Ids, text and choice order unchanged, except a precomputed `reveal` (below). It validates: 4 distinct choices per language, answer 0-3, both languages present, pictures exist, SVG contains no script, event handler, foreignObject or external link. Lesson pictures are shown only through `<img>` with a data URI. `build/` and the preview carry this file; the validator runs on it at load with plain messages, and a bad lesson file must not stop the other planets working.

## Where it lives
- Star map: the first Elementary "coming later" planet becomes **Large numbers / 큰 수** (Grade 4-1, Unit 1), playable and visually the lead planet, since this is what she is learning.
- Tapping it opens a **unit screen**: seven small moons along a flight path, one per lesson, with number, title and best result so far. Lesson 7 is marked "Now learning" and is the default focus (`currentLesson` in content.json). Every lesson is open; nothing is locked.
- Bobbin and Slantara stay as they are, still marked as samples. The "Sample questions" label must not show on Dan's lessons.

## Puzzle type `moon-pick`: aim, launch, find the alien
Question on top (line breaks kept, picture at least 280 px wide). Below or beside it, **four moons, each carrying one choice**. An alien is hiding on the right moon, and only that moon is right.
1. Tap a moon to aim: the rocket turns to it and a dotted course appears. Tap another to change. Aiming says nothing about being right.
2. Pull the lever. The rocket really flies to that moon.
3. **Right:** the alien pops out and boards; the explanation and the reveal show. Next.
4. **Wrong, first time:** the moon is empty (a puff of dust, a small "nobody here" wave). The moon stays marked as visited (icon and text, not just colour) and cannot be aimed at again. A **strategy nudge** shows, which must not give away the answer. The rocket returns; choose again.
5. **Wrong, second time:** the explanation and reveal show, the right moon glows, and she launches there to collect the alien. Nobody is ever left behind.

Combo, hints, boss, lever guard, pause, read-aloud, reduced motion and "practice is not mastery" work as in design.md. Only a first launch counts as "first try".

### Reveals: the maths made visible
Computed from the question by the importer, and only when it can be parsed with certainty; otherwise the explanation text stands alone.
| Reveal | Used for | Shows |
|---|---|---|
| `altitude` | Greatest, smallest, comparing different forms, real life, in between | The four moons slide to their true order by height, highest number at the top (evenly spaced, labelled "order, not to scale"). For in-between, two rails mark the limits |
| `place-chart` | Comparing, the place that decides, reading and writing numbers | Numbers lined up from the ones place in a chart grouped by four digits (일, 만, 억, 조), first different place ringed. Lines up number of digits, the main mistake in the lesson plan |
| `digits` | Digits that fit in the box | 0 to 9, each marked fits or does not |
| `jumps` | Skip counting (L6) | Hops along a line with the jump size |

Nudges (first miss), by skill family, in both languages. Examples: greatest/smallest: "First count the digits. Same number of digits? Compare from the left." In between: "Check it against both ends." Different forms: "Write them all the same way first." Digits in the box: "Try 0, then 1, then 2." For comparing skills, the nudge also shows the place-chart of all choices **without** any ring or order. Use the lesson plan's `watch_for` and `common_errors` as the source of ideas.

## One flight
- 10 questions: 4 basic, 4 standard, 2 stretch, the file's own suggestion. The last three are the Hugsby boss, unchanged rules.
- Spread skills: no skill twice until every skill at that level has appeared, using her least-seen questions first. All 100 come up before any repeats.
- A question missed on its first launch adds that skill to a review list. The next question of that level uses another question of the same skill if possible, and the next flight of the lesson starts with up to two skills from the list. Two first-try successes on a skill remove it.
- After 4 first-try successes in the basic questions, the 4 standard ones stay as they are; the player may choose "More like this" or a new flight at the end. No other adaptation.
- Shuffle choice order each time, tracking the right one, never when choices are ①②③④.
- Summary: first-try stars, aliens rescued, and "Practise next" skill names in the player's language. Adult details: by skill, first-try right out of seen, across saved flights.
- Rescued aliens join the same moon base.

## Languages
- A visible switch on the star map and in Pause: **한국어 / English / 둘 다 (Both)**. It changes the whole game, not only the questions. The first visit follows the device language (Korean device: Korean; otherwise Both), then it is remembered.
- In "Both", the interface is Korean with the question, choices and explanation also shown in English in smaller type. Choices must still fit on their moons or labels at 360 px.
- Every `ui`, planet and feedback string gets a Korean version in natural, polite 해요 style, matching the textbook terms in Dan's file. Set `lang` on the page and on each piece of mixed text.
- Read-aloud uses an on-device voice of the shown language only.
- Korean numbers have no commas and English ones do, exactly as in the file. Never reformat them.

## Accessibility
Moons are a radio group (arrow keys, 1-4) with the full choice text as the name. Visited moons say so. Big numbers wrap only between groups, never mid-number on wide screens, and stay at least 16 px. Everything in the reveals also exists as text. Pictures get a text alternative saying what kind of picture it is without giving the answer; where a picture is essential (number line), describe ticks, end labels and the mark position by count, not the answer.
