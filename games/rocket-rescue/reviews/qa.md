FAIL

# QA: Rocket Rescue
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
