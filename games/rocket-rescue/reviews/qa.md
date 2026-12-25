FAIL

# QA recheck 2: lessons and languages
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
