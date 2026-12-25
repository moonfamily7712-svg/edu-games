# Copy: Rocket Rescue (sample)

Status: COMPLETE for art and accessibility design review, 2026-12-25. Sample content; not reviewed by a teacher or tried with children.

Inputs and SHA-256:
- brief.md `d01b8d04f97b5473a224e5432be435a2ae0da00128d0ba617d6c45f842166315`
- learning-spec.md `287c5a30cf1be5eae0071f9839686db27f6fb2fd4e655d00ddf8fecc2620883d`
- design.md `2be9984e83e115e408e7dc094de262b7cc4d4d26be313435fb03d939f7200e14`
- studio/POLICY.md `a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47`

Output: content.json `8d1c9b360a7ee05cbd6990bb7fcb6a4b902ce558df86ff66d9e207c3901b8503`

All player text lives in `content.json`. This file only explains it.

## How to replace the sample puzzles
You need a plain text editor, not a word processor. Save a spare copy of `content.json` first.

1. **Find a puzzle.** Scroll to `"puzzles"`, near the end. Each puzzle is one line. `p1-a-06` means planet 1, set a, puzzle 6.
2. **Change only the numbers inside `"params"`.** Keep every quote, comma and bracket. Do not type the answer; the game works it out.
   - **Planet 1:** `"distance"` is the total to make. `"cells"` are the numbers to choose from. In `{"distance": 14, "cells": [8, 4, 3, 9, 5]}` a student can load 9 and 5.
   - **Planet 2, slope only:** `"b"` is the start height. `"moon"` is the point to reach, across first, then up.
   - **Planet 2, slope and start:** `"gate"` and `"moon"` are the two points. The gate is on the left.
3. **Stay inside the step's limits** in the table below. Each planet's `"rules"` hold the same limits.
4. **Save and open the game.** If something does not fit, the game names the puzzle and says what to change. Fix it and reopen.
5. **When all the puzzles are yours,** change `"isSample": true` to `false` to remove the "Sample questions" label, and give `"contentVersion"` a new name. Leave `"triedWithStudents": false` until students have really tried them; adults see a note about it.

| Planet, step | Puzzles per set | Limits |
|---|---|---|
| 1, step 1 | 1 | Distance 3–5; 3 cells of 1–4 |
| 1, step 2 | 1 | Distance 6–9; 4 cells of 1–8 |
| 1, step 3 | 1 | Distance 10; 5 cells of 1–9; at least two ways to make 10 |
| 1, step 4 | 2 | Distance 11–19; one 10 and three cells of 1–9 |
| 1, steps 5 and 6 | 2, then 3 | Distance 11–20; 5 cells of 2–9; quickest answer uses 2 or 3 cells |
| 2, step 1 | 1 | b is 0; slope 2 or 3; moon 1–3 across |
| 2, step 2 | 1 | b 1–4; slope 2 or 3; moon 2–3 across |
| 2, step 3 | 3 | b −6 to 6; moon 2–9 across; include a negative and a fraction slope |
| 2, step 4 | 1 | Gate at 0 across; slope ±2 or ±3; moon 2–5 across |
| 2, step 5 | 1 | Gate 1–3 across, moon 4–6 across; slope ±2 or ±3; b −8 to 8 |
| 2, step 6 | 3 | Gate 1–4 across, moon at least 2 further; b −8 to 8; include a negative, a fraction and a whole-number slope |

- **Planet 1:** all the cells together must make more than the distance (at most 20 in steps 1–2, 30 after). From step 2, no single cell may equal the distance.
- **Planet 2:** heights stay from −10 to 10, and b is a whole number. From step 2, b is not 0 and is not the same as the slope. Steps 3 and 6 allow slopes 2, 3, 1/2, 1/3 and 2/3, positive or negative.
- **For clearer feedback:** on Planet 1, leave a gap of at least 2 between the distance and both the biggest cell and the full total. On Planet 2, avoid a gate at 1 across with whole-number slopes. Otherwise two mistakes can look the same, and the game shows only the gap.
- **To add a set,** copy ten lines, change the set letter in both `"id"` and `"set"`, then change the numbers. Keep at least two sets per planet. New topics need a new puzzle type, not just new numbers.

You can also send a list of questions in any form and ask an assistant to put them in this format.

## Key map
| Where in content.json | What it holds |
|---|---|
| `ui`: title to settings, `rescueCount`, `combo*` | Title, star map, shared buttons, combo |
| `ui`: `promptFuel`, `bin*`, `tank*`, `cell*`, `gapShort`, `gapOver`, `hitFuel`, `countOn`, `demoFuel*` | Planet 1 play and demo |
| `ui`: `step*`, `rise` to `gate`, `promptG2`, `promptG3`, `gapAbove` to `explainG3`, `tutorialLine*` | Planet 2 play, tutorial, worked explanation after a hit |
| `ui`: `boss*`, `summary*`, `base*` | Hugsby the octopus, summary, moon base |
| `ui`: `adult*`, `set*`, `reset*`, `pauseTitle` to `restartNote` | Adult details, pause, settings |
| `ui`: `describe*` | Screen-reader and read-aloud text; the audio script. No recordings are needed |
| `ui`: `err*`, `kind*`, `loadError` | Puzzle file and loading messages |
| `planets[].goals` | Hint 1, worked example (hint 2), next-time tip |
| `planets[].feedback` | Text for each mistake tag; `other` is empty on purpose |

Placeholders such as `{gap}` are filled by the game; keep them when editing. `errGrid` and `gapAt` fill `{target}` from `moon` or `gate`.

## Copy choices
- **Tone:** warm, short and never scolding. A miss says what happened, then what to try. Hugsby wants company and is never a threat.
- **Planet 1:** every line shown on its play screens has at most seven words, and none is needed to play. The silent demo shows it all: two cells move to the tank, the lever drops, the rocket makes two hops and lands. Hint 2 shows the 5 splitting into 2 and 3, the 2 joining the 8, then 10 and 3 landing on 13. `describeFuel` is longer because it stands in for the picture.
- **Names:** Bobbin, Slantara, Quillow, Murmble, Zanfer and Hugsby were made up for this game. No name search was done. The "coming" planets promise no topic.
- **Website line, if ever needed:** "Set your rocket with maths, pull the lever and bring the aliens home." Not for publishing without Dan's approval.

## Reading level
Method: Flesch-Kincaid grade, 0.39 × (words ÷ sentences) + 11.8 × (syllables ÷ words) − 15.59. Syllables were estimated by counting vowel groups, dropping a final silent e. Equations, points and placeholders each counted as one word.

| Text | Words, sentences, syllables | Result |
|---|---|---|
| Planet 1 lines, hints and feedback | 150, 42, 179 | −0.1 |
| Planet 2 lines, hints and feedback | 283, 50, 314 | −0.3 |

These show only that sentences and words are short. The formula is unreliable on fragments this small and ignores maths words such as slope, rise and run. They are not grade levels. **A teacher review is still needed** for both planets.

## Checks run
A temporary script, not kept in the project, tested all 70 puzzles against limits typed separately from the learning spec. No errors.
- **Planet 1 (30):** every group of cells was tried. All puzzles are solvable, with the right cell count and limits. From step 2, each wrong group matches at most one mistake tag. In the three step 1 puzzles, one wrong group each matches two tags, so only the gap shows.
- **Planet 2 (40):** every stepper setting was tried. Each puzzle has exactly one line that works, and all points are on the grid. Typical mistakes can be set on the steppers and match one tag, except in step 4 (below).
- No puzzle repeats within a planet. No check puzzle uses a worked example or transfer-check question.

## Handoff
Outputs: content.json, copy.md. Blockers: none.
- **Game designer, decision needed:** in step 4, a wrong slope with the correct b always passes the gate, so `sign_error` and `rise_run_swap` also match `one_point_only` and become `other`. Suggested fix: use `one_point_only` only when no other tag matches.
- **Developer:** `rules` adds named fields for limits the design describes in words: `tenCells` (exact number of 10s, allowed outside `cellValue`), `singleCellAllowed`, `minCorrectGroups`, `smallestGroup`; and for lines `b`, `bZeroAllowed`, `mEqualsBAllowed`, `slopes` as [rise, run], `moonX`, `moonY`, `gateX`, `minGateToMoon`, `slopeMix` (minimum of each kind per set). `null` means no gate. If the file cannot be read at all, its error text cannot be either, so build in a copy of the `load*` and `err*` strings and `tryAgain`.
- **Next owner:** art-audio-director.
