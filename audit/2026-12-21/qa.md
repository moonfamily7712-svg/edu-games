FAIL

# QA review of existing educational games

Date: 2026-12-21 (Asia/Seoul). Role: QA Tester. Scope: review only; no production changes or publication. This is a source/Node regression audit, not a complete browser/device release test. FAIL reflects the confirmed defects below and missing required manual/device coverage; it does not mean every game is broken.

## Reviewed inputs and evidence

The exact five Git commits and per-file SHA-256 hashes are recorded in `audit/2026-12-21/fingerprints.json`; inventory and missing specifications are recorded in `scope.md`. All games are the retrieved existing builds, not the older standalone `imports/MathQuest.html`. No completed learning/design specification was available, so expectations below come from shipped behavior, existing tests/documentation and the studio contract. Content-semantic judgments are left to Content Writer/Learning Designer.

Executed evidence:

- `python3 audit/2026-12-21/tests/qa/run-existing.py`: **24 of 24 existing Node scripts passed**. Each command, working repository, exit code, elapsed duration and full stdout/stderr is saved in `tests/qa/existing-results.json`. Tests were inspected for dependencies and effects first; they use built-in Node APIs, local source reads, pure models and VM fake-DOM harnesses. No dependencies were installed and no network/deploy commands were run.
- `node audit/2026-12-21/tests/qa/reproduce-catcher-duplicate.cjs`: confirmed duplicate completion in homepage-bundled Letter Catcher by executing its shipped app in the existing VM harness. It records two completed `cat` entries from one answer; score remains 3. This is executable app-code evidence, not a browser double-tap recording.
- `node audit/2026-12-21/tests/qa/reproduce-piano-pause.cjs`: confirmed pausing during Canon's first held note changes it from unfinished/not-missed to done/missed and resets streak 1→0. Uses the shipped app and its existing control-test VM harness.
- `node audit/2026-12-21/tests/developer/reproduce-storage-denied.cjs`: Developer's independent exact-handler reproduction confirms both Letter Catcher start handlers throw when `sessionStorage.getItem` raises SecurityError. This evidence was supplied by the Developer, not a separate QA browser run.
- Static HTML `src`/`href` existence scan found **no missing local references** across all retrieved dist HTML files; output is `tests/qa/static-missing-references.json` (`[]`). This scan excludes external URLs and runtime-generated/JavaScript/CSS requests, and does not prove all assets load.
- Director's `variant-comparison.json`: standalone and bundled Sentence Bridge are byte-identical across six files; all three common Letter Catcher files differ and the bundled version lacks standalone word/audio assets.

## Game-by-game result

| Game/surface | Evidence executed/reviewed | Result for this audit | Recommended next QA work |
|---|---|---|---|
| Little Word Garden | Six Node scripts pass: full 30-puzzle adventure, all five gates, filtered/continuous/mixed practice, quantifier/helping-verb migration, compounds, feedback audio and reduced-motion hooks | No new functional defect confirmed in these checks; release QA incomplete | Real mobile scrolling/reflow and keyboard dialogs; rapid input/resize; audio mute/reduced-motion; teacher filters with small/empty banks; independent versus assisted completion |
| Silly Story Builder | Source review; no shipped executable test suite found; HTML references present | Untested required behavior prevents PASS | Add meaningful end-to-end checks for all 60 built-in story/level combinations, valid word counts, required slots, custom stories, switching levels/adventures, article handling and speech cancellation; perform real keyboard/touch play |
| Little Letter Catcher (standalone) | `check-rounds.cjs` passes: eight rounds with hanging audio, bounded recovery, session isolation, wave spacing and duplicate guards | FAIL: storage-denied start defect QA-003; physical play coverage missing | Retain this regression suite and cover storage denial, pause/blur during audio, narrow screens and full guided/free sessions on actual touch hardware |
| Little Letter Catcher (homepage route) | Source comparison and duplicate-completion reproduction | FAIL: QA-001 and QA-003; homepage sends players to this older build | Reconcile the route with the tested standalone behavior, then run the same regression suite against the deployed-route source plus browser play |
| Sentence Bridge (both copies) | Two Node scripts pass: 84 pairs, word lengths 3–15, choices/gaps, accepted variants, placement/promotions, full lessons, backup migration and retained edits | No new runtime defect confirmed; release QA incomplete | Browser-test Korean input/IME, focus after question/result changes, teacher import/export and declined storage; expand semantic review of Korean alternatives and generated distractors |
| MathQuest | Twelve Node scripts pass, including independent recomputation of 19,200 generated answers, authored answers, 28 story gates, place value, progression, checkpoints, movement and audio wrappers | Strongest existing regression coverage; no new arithmetic error confirmed here; release QA incomplete | Browser/device end-to-end routes and real lesson difficulty playtest; test actual rendered geometry/graphs, all language modes, restoration after reload, sound-off and prolonged play. Do not equate model checks with visible-chart correctness |
| Piano Parade | Two Node files pass (10 named Node tests), 60-song data validation and perfect model playthroughs in both modes | FAIL: QA-002; results accuracy also needs clearer semantics | Add pause/blur/settings/visibility tests mid-hold/chord, multi-touch/pointer-cancel tests, practice/rhythm real-input play, and separate hit accuracy from successful holds |
| Mystery Rescue | `check-rescue.mjs` passes: 260 words, 46 questions, rotations, category edits, accepted answers, zoom stages and import validation | No new runtime defect confirmed; release QA incomplete | End-to-end choice/spelling/zoom/clues modes, backup/resume/edited lesson reconciliation, user-facing feedback and long teacher-edit sessions; verify pause/navigation/back behavior in browser |
| Moon’s Game Corner homepage | Source link/asset-reference audit and variant comparison | FAIL: routes Letter Catcher to stale behavior (QA-001); other route destinations exist in source | Verify every actual card route, Home return and mobile/keyboard navigation; add a drift check so bundled games cannot silently lag the standalone version |

The passed script count is 24, not 24 browser runs. Several scripts contain many assertions, and the two piano scripts contain 10 named Node tests. The 19,200-answer audit and other mathematical suites overlap; their totals should not be added as independent examples.

## Confirmed findings

### QA-001 — Major — Homepage Letter Catcher is an older variant with duplicate completion

- **Variant/source:** `games/moons-game-corner/.sites-checkout/dist/index.html:6` links to `/letter-catcher/`; bundled `dist/letter-catcher/app.js:25` has no initial `busy || !running` return in `checkWord()`. Standalone `games/little-letter-catcher/.sites-checkout/dist/app.js:54` includes that guard and its regression check passes.
- **Reproduction:** Run `node audit/2026-12-21/tests/qa/reproduce-catcher-duplicate.cjs`. In the shipped bundled app, set free mode, populate `cat`, then call the Check handler twice before asynchronous feedback completes. This represents rapid repeated checking; real-device double-tap reproduction remains to be recorded.
- **Expected:** One accepted word, one completed entry, one next-round transition.
- **Actual:** `completed` becomes `["cat", "cat"]` for one word, score remains 3; concurrent completion routines can reach word-goal logic with inflated completed counts. The older variant also lacks standalone round/audio callback isolation and lane/wave fixes; those absences are source-confirmed but their full real-browser symptoms were not re-reproduced here.
- **Impact:** Session completion and the progress summary can overstate learning; returning through the homepage discards fixes the standalone game already has.
- **Recommendation/owner:** Developer + Game Director: establish a single authoritative Letter Catcher implementation or controlled synchronization, update the routed bundle, and apply standalone regression coverage to the actual homepage route. Preserve each origin's saved settings through migration; changing only the card URL would move players to different browser-local storage.

### QA-002 — Major — Piano pause penalizes a correctly held note

- **Source:** `games/moons-game-corner/.sites-checkout/dist/piano/app.js:38` calls `releaseAll()` before setting `paused=true`; `up()` at line 20 calls `PianoEngine.release`; `engine.js:6` marks an early release missed/done and clears the streak. Window blur/visibility changes and opening settings also call pause (app lines 49–50).
- **Reproduction:** Run `node audit/2026-12-21/tests/qa/reproduce-piano-pause.cjs`. Start Canon, press its first mapped key and pause while the long note is still held.
- **Expected:** Pause freezes musical progress and required hold duration without a mistake or lost streak. Resume should explain/re-establish the hold fairly.
- **Actual:** A hit note becomes `done:true, miss:true`, and streak changes 1→0. The player loses the available hold bonus for using Pause. Exact VM before/after is printed by the script.
- **Related reporting issue:** `app.js:36` computes accuracy as `hits/total`, while a prematurely released held note still increments hits (`engine.js:5`). A session may show 100% notes caught despite failed hold durations. This may be acceptable as hit-only accuracy if labelled clearly, but it is not hold-success accuracy.
- **Recommendation/owner:** Developer: separate input/audio teardown from scoring release, preserve remaining hold progress across pause and add regression tests for manual pause, blur, hidden tabs and settings during holds/chords. Designer/Analyst: distinguish key hits, rhythm accuracy and successful holds in summaries.

### QA-003 — Major — Letter Catcher cannot start the default tutorial when session storage is denied

- **Source:** Standalone `games/little-letter-catcher/.sites-checkout/dist/app.js:59–60`; homepage bundle `games/moons-game-corner/.sites-checkout/dist/letter-catcher/app.js:29–30`.
- **Reproduction/evidence:** Developer script `tests/developer/reproduce-storage-denied.cjs` executes each exact shipped `[data-mode]` handler with default tutorial enabled and a `sessionStorage.getItem` that throws `SecurityError`.
- **Expected:** Storage failure disables persistence, while a child can still start, view/skip tutorial and play in memory.
- **Actual:** The unguarded `sessionStorage.getItem` throws before either tutorial or start executes; tutorial buttons also call unguarded `setItem`. Local storage reads elsewhere are guarded, so protection is inconsistent.
- **Impact:** Embedded/sandboxed or browser-policy-restricted play can fail at the Start button. No claim is made that all private/incognito browser modes deny storage.
- **Recommendation/owner:** Developer: safe storage adapter with an in-memory tutorial flag and guarded reads/writes. Add denied-read and denied-write cases to startup tests for both variants.

### QA-004 — Major release-coverage gap — Existing Node tests cannot establish the promised device/input experience

- **Evidence:** Existing harnesses supply simplified element methods, timers, speech/audio, canvas and events. They deliberately skip actual CSS layout, browser focus behavior, real audio permissions, operating-system screen readers, genuine pointer gesture routing and browser storage policy. No existing Silly Story Builder regression script was found in the retrieved repository.
- **Expected:** Four screen sizes, phone/tablet portrait and landscape, keyboard/mouse/touch, relevant browser engines, sound-off/on, pause/background/reload/rapid-input and 10-minute stability have recorded evidence on the exact build.
- **Actual:** This QA worker performed no browser, physical hardware or 10-minute play session. The coordinating assistant may add separate browser evidence; it must not be presented as these Node scripts' coverage.
- **Recommendation/owner:** QA + Developer: add a compact end-to-end suite tied to user journeys, then perform keyboard-only, real touch-device and long-session checks. Treat untested required coverage as unverified, not as evidence of a specific bug. It prevents release sign-off under the studio policy unless the owner explicitly accepts the exact limitation.

## Priority and handoff

1. Reconcile the homepage Letter Catcher with the tested standalone behavior (QA-001), including retained saved settings/route behavior.
2. Make Piano pause/blur/settings safe for held notes (QA-002).
3. Make both Catcher variants playable with denied session storage (QA-003).
4. Expand actual browser/input coverage and add Silly Story Builder regression journeys (QA-004).
5. Merge Content, Accessibility, Privacy, Learning Design/Analyst, and Art/Audio findings; do not infer mastery or safety from these regression passes.

No fixes were made. Next owner: Game Director consolidates these IDs with other reviews and presents a ranked improvement plan. All findings remain OPEN. No owner exception or release approval was given.
