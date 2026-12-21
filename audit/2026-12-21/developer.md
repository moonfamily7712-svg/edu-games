# Developer implementation review

Review date: 2026-12-21. Scope: existing-source audit only, seven games and the homepage. No production files changed, commits pushed, packages installed, or deployments attempted.

This is not a release PASS. Confirmed implementation defects remain. Browser/device behavior has not been tested by this reviewer; the main conversation owns browser checks. QA owns the existing test run; this report does not claim those results as independent developer tests. Missing approved learning/design specs limit requirements verification but do not prevent review of the existing implementation.

## Reviewed versions and evidence

The exact per-file SHA-256 hashes and repository fingerprints are in `audit/2026-12-21/fingerprints.json`. This report applies only to those versions:

| Repository | Git commit |
|---|---|
| Moon's Game Corner, MathQuest, Piano Parade, Mystery Rescue and bundled games | `5ee225592367771965e24b379232dca08f9be78d` |
| Little Word Garden | `a96dc670dd8d28f1b5b12c5609d1ab335d041da6` |
| Silly Story Builder | `1f637619c6a2e8d0bafd5a0e824e17d0b9c6b0a6` |
| Little Letter Catcher standalone | `83de5689d3871cb68a8a458eb2997eabfb9a039e` |
| Sentence Bridge standalone | `fa4794e887300edcc172dd6fbc0d42976b2a8bd0` |

Paths below are relative to `games/`. Parent directory `.sites-checkout` is the actual repository root. Source conclusions are labelled separately from improvement opportunities.

## Priority findings

### DEV-001 — Major: homepage delivers a stale Little Letter Catcher variant

**Confirmed source/configuration drift.** Homepage `moons-game-corner/.sites-checkout/dist/index.html:6` sends players to local `/letter-catcher/`, not the standalone project. Hub `dist/letter-catcher/app.js:15` synthesizes vowel sounds with the same `a:'ah'` and `o:'ah'` strings; the standalone instead loads recorded short-vowel clips through `little-letter-catcher/.sites-checkout/dist/audio-player.js:12-17`. Hub `app.js:19,24-25` hard-codes three slots/letters; standalone `app.js:16-27,37,53-54` uses the selected editable word lists and variable collection limits. The hub contains none of the standalone `audio-player.js`, `word-lists.js`, or recorded vowel files. Audio rendering of any individual TTS voice was not measured here.

**Reproduction:** compare those entry points and script lists, then enter Letter Catcher from the homepage versus opening the standalone Site. Expected: the intended latest phonics, lists and controls are the same. Actual source: materially different implementations. The old hub code also lacks the standalone round/session guards and separated falling-letter wave logic, although an indefinite audio freeze is **not proven**: hub speech and uploaded-audio calls already have 5/8-second fallback timers (`app.js:13-14`).

**Improvement:** choose one authoritative build. Point the card at the maintained standalone game, or automate copying the entire validated standalone distribution into the hub. Do not manually update just `app.js`, which would omit its dependencies. Add a deployment check comparing the required files and smoke-testing the homepage route. Owner: Developer + Director. Closure: canonical route selected, required files match, keyboard/touch/audio and multi-round checks rerun against the actual route.

### DEV-002 — Major: blocked session storage prevents Letter Catcher starting

**Confirmed in exact-handler VM reproduction, not real browser reproduction.** Both standalone `little-letter-catcher/.sites-checkout/dist/app.js:59-60` and bundled `moons-game-corner/.sites-checkout/dist/letter-catcher/app.js:29-30` read/write `sessionStorage` without exception handling. Default `tutorial:true` sends mode selection through the unguarded `getItem`, despite protected localStorage initialization elsewhere.

**Reproduction command:** `node audit/2026-12-21/tests/developer/reproduce-storage-denied.cjs`. It extracts and executes the shipped mode handler with `sessionStorage.getItem` throwing `SecurityError`; both variants throw before invoking either tutorial or start. Expected: storage is optional and a fresh in-memory tutorial still works. Actual: mode entry stops.

**Improvement:** use a small guarded storage adapter with an in-memory tutorial flag; protect tutorial writes as well as reads. Test denied getter, denied setter, and successful persistence, including clicking both tutorial actions. Owner: Developer. QA cross-reference: QA-003 if included in QA report.

### DEV-003 — Major: pausing Piano Parade penalizes a held note

**Confirmed source path; independently reproduced by QA using the actual app VM harness.** `moons-game-corner/.sites-checkout/dist/piano/app.js:38` calls `releaseAll()` while the game is still running. That calls `up()` (`app.js:20-21`), which invokes `PianoEngine.release()` (`engine.js:6`) and marks an unfinished long hold missed, resets streak, and removes the hold. The same pause path is used by settings, window blur and hidden tabs (`app.js:49-50`).

Expected: pausing freezes a long note without changing its grade or streak. Actual: the pause itself consumes the hold as an early release. QA's repeatable reproduction is `audit/2026-12-21/tests/qa/reproduce-piano-pause.cjs`; this developer did not rerun the QA-owned test.

**Improvement:** separate releasing physical/audio input from grading a player release. Suspend active holds on pause, retaining remaining duration or note state; allow re-press on resume without awarding the onset twice. Test pause button, Space, settings, blur/visibility and touch cancellation separately. Owner: Developer; QA rechecks. Merely assigning `paused=true` earlier is insufficient if `up()` still calls `release()`.

### DEV-004 — Major performance opportunity: artwork payloads exceed the studio budget

**Confirmed on-disk sizes; network transfer and loading times are unmeasured.** Little Word Garden's complete `dist/` is **23,797,729 bytes**. Four individual room PNGs are each 2.1–2.6 MB, before the other art. These are real distribution bytes, not a claim that all download on first paint. Its uniform icon sheet is referenced at `little-word-garden/.sites-checkout/dist/assets/uniform-icons.css:15`, and room art/settings live in `dist/index.html:162-177`. MathQuest painted environment atlases are **3,596,816** and **3,567,298 bytes** and its character atlas is **2,919,306 bytes**, referenced through `moons-game-corner/.sites-checkout/dist/mathquest/painted-art.js:4-12`. Homepage also references `worlds-b.png` just for a card illustration (`dist/index.html:6`), potentially making the game chooser pay a multi-megabyte art cost.

**Improvement:** create responsive WebP/AVIF derivatives at their actual display sizes, provide a tiny dedicated homepage thumbnail, and lazy-load rooms that are not visible. Preserve transparent PNG originals as authoring assets outside deployable `dist` if needed. Establish a total/initial asset budget and measure an ordinary phone before claiming the ~3-second load target. Add a static byte-budget check to catch regressions. Owner: Art & Audio Director + Developer. Size reduction is justified; a full rendering rewrite is not.

## Per-game improvements

| Game | Useful existing engineering | Highest-value next improvement |
|---|---|---|
| Little Word Garden | Guarded persistence; nonrepeat content decks; input validation and continuous-practice extension | Compress artwork (DEV-004). Add a versioned, nonidentifying session snapshot if resume after refresh is wanted. Current adventure/room/seals are runtime state (`dist/index.html:32-35`); saved teacher banks and deck rotation are not the same as saved adventure progress. Label this as a feature improvement, not a promised behavior already failing. |
| Silly Story Builder | Escaped story rendering; protected settings/rotation storage; shuffled decks avoid immediate repeat | Preserve a local in-progress draft or confirm before changing theme/level. `dist/index.html:40,69-70` clears `words` and rerenders when switching; only configuration/rotation is persisted (`:26,46,67,69,71`). A child who changes adventure or reloads loses their draft. This is a recoverability opportunity; no approved requirement currently promises draft recovery. Retain read-aloud controls and existing level/content separation. |
| Little Letter Catcher | Standalone has explicit session/round isolation, capped audio phases and separate word-list module | Resolve homepage drift (DEV-001), fix optional-storage startup (DEV-002), then test the actual deployed entry point. Keep the existing bounded-audio safeguards. |
| Sentence Bridge | A pure engine, validated bank/migration, alternative-answer support and escaped rendering | Make settings save transactional and honest under storage failure. `dist/app.js:6` returns false on save failure, but the settings submit handler in `:27` ignores it and writes “저장했어요. 다음 연습부터 적용돼요.” (“Saved; applies next practice”) anyway. This can report successful saving after localStorage quota/denial. The persistent save notice may still show a warning, making feedback contradictory rather than wholly silent. Return “applied for this session; export backup” when persistence fails and retain prior persistent state semantics. Add a quota-denied test. |
| MathQuest | Pure engines and many existing regression tests; reviewed-content refresh and gradual progression | Contain the growing chain of global function overrides before adding features. `dist/mathquest/index.html:1` loads 20 scripts in strict order; `save/start/answer/restoreBackup` and renderers are successively wrapped across adventure, story, expansion, learning, overworld, audit and progression modules. This is a maintainability risk, not proof that a specific wrapper currently fails. First add an explicit module map/integration contract and a full-load smoke test, then move only frequently changed paths behind stable interfaces; preserve progress schema/checkpoints. Also compress painted art (DEV-004). |
| Piano Parade | Pure timing/scoring engine; hardware/touch mapping; pause on hidden tab; guarded settings storage | Correct pause/hold grading (DEV-003). Separately measure completed-hold accuracy rather than reporting only key-onset hits: `engine.js:5-7` increments `hits` at onset, while an early hold release sets `miss` without decrementing hits; `app.js:36` uses `hits/total` as “notes caught”. This is a metric-definition issue: distinguish onset accuracy and hold completion instead of implying sustained notes were perfect. |
| Mystery Rescue | Local draft/backup workflow, schema checks and rollback when persistence fails | Debounce persistence during typing and separate large artwork/settings from lightweight progress. `dist/mystery-rescue/app.js:14` serializes the entire database, and answer `input`/onscreen-key handlers in `:44` call it for each character. Teacher images and multiple lesson versions can enlarge that database, making synchronous localStorage work proportional to all lesson art per keystroke. This is a code-grounded performance risk; latency was not measured. Batch writes after a short idle period and flush on pagehide/round completion, preserving rollback/error behavior. |
| Homepage | Simple static navigation; semantic linked cards and reduced-motion transition handling | Fix the Letter Catcher destination, add current-source version/asset-route checks, and replace the multi-megabyte MathQuest card atlas with a thumbnail. Bundled Sentence Bridge's six files match standalone at this snapshot; keep that parity automated instead of allowing another stale copy. |

## Additional confirmed Sentence Bridge save-feedback issue

**DEV-005 — Minor/Major depending on teacher reliance:** settings assign validated changes in memory, call `save()`, then display success without checking the returned boolean (`sentence-bridge/.sites-checkout/dist/app.js:6,27`; identical bundled source). Expected: a persistence failure does not claim the settings were saved. This is source-confirmed control flow, not exercised in a browser by this reviewer. Proposed regression: mock setItem throwing a quota error, submit valid settings, assert that the session applies changes but no persistent-save success is announced. Owner: Developer. It should be fixed alongside the cross-game optional-storage adapter, without replacing each game's content schema.

## Limits and handoff

- No games were rewritten or fixed. Existing-source findings must be reproduced again against any changed commit.
- No browser install, preview server, device, real speech/audio, network trace, screen-reader, accessibility conformance or 10-minute soak was run by this reviewer. Main/QA reports supply their own coverage.
- File size is exact; initial network payload and phone timing remain to be measured.
- No claim of improved child learning is made; Learning Analyst owns that assessment.
- Next owners: Director prioritizes DEV-001/002/003, then Developer + QA fix and recheck; Art & Audio Director handles asset derivatives with Developer; privacy/accessibility reviewers retain their independent findings.
