# Fixes: Rocket Rescue first build
Status: FIXED after the first review round, waiting for rechecks. Closing an issue is the reviewer's decision.
Inputs: hashes are in `build/FINGERPRINT.json`. Fingerprint: see the same file.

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
