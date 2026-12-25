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
