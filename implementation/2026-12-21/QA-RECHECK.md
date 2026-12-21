FAIL

# Independent QA recheck: implemented improvements

Date: 2026-12-21. Reviewer: QA Tester specialist. **Automated regression scope: PASS. Full release QA: incomplete**, so the studio release gate cannot yet be marked PASS. This report does not mean the fixes failed: all final automated scripts passed and no remaining functional defect was confirmed in this scope. Browser/device results belong to the coordinator's separate evidence, not this worker.

## Final executed evidence

- `python3 implementation/2026-12-21/qa/run-all.py`: **30/30 current check/test scripts passed**. It runs every `check-*.cjs`, `check-*.mjs` and `tests/*.test.cjs` from each of the five current checkouts. Exact commands, elapsed times, complete outputs and test-file hashes are in `qa/results.json`. No package installation, push, deploy, browser/preview or production-code change was performed by this reviewer.
- Syntax checking: **53/53 shipped external JavaScript/module files** passed `node --check`; file-level results in `qa/syntax-results.json`. Garden and Story Builder's actual inline code is also executed in their current VM tests; this is not a separate inline browser parse certification.
- `node implementation/2026-12-21/qa/check-rendered-assets.cjs`: **PASS**. The actual Garden compound renderer generated58 image paths from29 current questions; every referenced file exists and has WebP headers. The actual MathQuest art functions rendered all8 environments and8 companion/player sprites, and all image hrefs resolve to existing WebP assets. This guards dynamic filenames that a literal HTML scan misses.
- `python3 implementation/2026-12-21/qa/scan-distribution.py`: **PASS**. No missing static HTML/CSS local asset references across the five distributions. Full standalone/bundled parity: Letter Catcher18 files; Sentence Bridge6 files. External URLs and arbitrary JavaScript-generated requests are not established by this static scan.
- `node implementation/2026-12-21/check-speech-safety.cjs`: **PASS**, executed independently by this reviewer. A remote preferred voice cannot send text through the guarded speech entry; unavailable local language produces a text notice/error callback rather than a remote default. Native browser API writability, actual on-device voice availability and OS behavior remain browser/device checks.

The 30 scripts contain many assertions and nested tests; they are not30 browser sessions or30 independent child trials. The passed counts must not be combined with earlier audit assertion totals as separate learning evidence.

## Per-game regression coverage

| Game/surface | Current automated evidence | Finding disposition |
|---|---|---|
| Little Letter Catcher and homepage bundle |2 scripts: eight-round lifecycle, hanging audio recovery, stale-callback isolation, denied session storage read/write, duplicate completion, optional untimed semantic letter buttons, pause/replay, real full-distribution parity | Original duplicate/older-bundle/storage-start issues closed for this automated scope. Actual touch/motor/nonvisual usability and pronunciation listening not verified. |
| Little Word Garden |7 scripts: six existing content/practice checks plus actual-script concept-filter,5/10 session length, assistance/first-attempt recap and focus regressions; rendered compound asset regression | Concept separation and focus/recap behavior supported by tests. Existing quantifier/helping-verb banks and continuous practice retained. Full screen-reader and small-screen play not verified. |
| Silly Story Builder |1 executable suite loads shipped helpers/stories/inline renderer and handlers: honest/useful articles, overrides, partial drafts, reload/context recovery, word-role/revision activity, denied storage and all60 built-in story requirements | Article regression and draft/revision improvements pass. Open English pronunciation remains bounded by rules/teacher override; free input is not grammar mastery certification. |
| Sentence Bridge and homepage bundle |3 scripts: original game/Korean checks plus tri-state grading, teacher acceptance/rejection updating current counts once, unresolved placement/promotion, anonymous legacy migration, content-only export, deletion, denied-save feedback, targeted contrast/hints and input-error announcements | Pending answers no longer counted as known wrong in tested paths. Finite local matcher still correctly relies on teacher review for unlisted translations. Native Korean IME and real teacher workflow not verified. |
| MathQuest |13 scripts: original12 plus full actual-wrapper improvements suite for independent evidence, hinted/legacy cases, preserved gradual progression, active-control shortcut guards, continue route and chart/geometry alternatives; rendered art regression | Hinted Secure evidence defect closed in tested paths. Text alternatives are source/VM-tested; all rendered charts and actual assistive navigation are not certified. |
| Piano Parade |2 scripts with18 named tests, including pause/blur/hidden/settings during holds, fair re-press resume, no duplicate onset, native Space guard, named live targets, differentiated metrics and reduced-motion practice | Held-note penalty and Space interception closed in automated scope. Real timing/audio/multitouch and assistive key activation remain browser/device checks. Song bank retained. |
| Mystery Rescue |2 scripts: original260-item/46-question lesson/rotation/alias checks plus focused task validity, honest help/first-try/legacy recap, synonym messaging and debounced input/page-exit flush source checks | Clue-linked tasks and original mixed review coexist. The new app UI was not exercised by this reviewer; persistence debounce tests include source assertions rather than a real browser timing trial. |
| Homepage | No missing static card assets; current game distributions match maintained standalone copies; small thumbnail references exist | Bundle mismatch closed at exact source snapshot. Card layout/navigation/thumbnail appearance must use coordinator browser evidence. |

## Issues caught during integration and resolved

1. An early run caught Catcher bundle missing the newly added `speech-safety.js`. Coordinator completed full synchronization; the final parity check passes.
2. Source inspection after PNG conversion caught **two real dynamic-path regressions**: Garden compound `image.src` still concatenated `.png`, and MathQuest environment SVG href still concatenated `.png`. Coordinator changed both to `.webp`, plus the stale Garden test expectation. The new actual-renderer asset regression now covers these cases. This was fixed before the final30/30 run.

These are closed integration findings, not unresolved production bugs. The first preliminary run's28/30 result was superseded only after concrete repairs; final results are recorded in `qa/results.json`. Original audit reports remain historical and unchanged.

## Exact reviewed distribution fingerprints

The repository commits identify the imported baseline only. Changes remain local/uncommitted; **current distribution hashes**, not those old commit IDs alone, identify the tested build. `qa/current-fingerprints.json` contains every dist file's SHA-256 and the deterministic aggregate.

| Repository | Imported baseline commit | Current distribution SHA-256 |
|---|---|---|
| little-letter-catcher | 83de5689d3871cb68a8a458eb2997eabfb9a039e | 743fee37f0517b6bf70e9b423c95211e4ae08b81711a519eb1fec0fed124359d |
| little-word-garden | a96dc670dd8d28f1b5b12c5609d1ab335d041da6 | c80da0c3626f56ad81c8404adb0155cb6d349618420d1ec925a2e11b88d80801 |
| moons-game-corner | 5ee225592367771965e24b379232dca08f9be78d | fba723f8fa4a0509a45db6b7ea8ebf2972448fab3177abfeea979f03eda9daf6 |
| sentence-bridge | fa4794e887300edcc172dd6fbc0d42976b2a8bd0 | 8fb6d06d534fab3665e75fe0e0d5eded0819f73afe37a6b91944ac1390e6cdd5 |
| silly-story-builder | 1f637619c6a2e8d0bafd5a0e824e17d0b9c6b0a6 | 7651bea5f0e9820b553ede61c1b7ebc8bc4d121e6806a63a5320d0ef22863ba6 |

Any later source/asset change requires affected checks and fingerprints to be regenerated; this report must not silently follow a new build.

## Required evidence still missing

- Full journeys at four relevant screen sizes, both orientations, actual Android/iPhone/tablet touch/multitouch and main browser engines.
- Real operating-system screen-reader play, keyboard-only full completion, actual zoom/reflow and contrast verification of the rendered states.
- Real speech/recorded pronunciation listening, user gesture/audio policy tests and runtime network/hosting behavior.
- Long sessions including10-minute stability, rapid tapping/resize/background/reload while using these current exact builds.
- Teacher/child playtest of difficulty, readability, enjoyment and independent changed-item transfer. No real learning gains are asserted.

No owner exception or publishing approval was supplied. Recommendation: accept the local code improvements as an implemented/tested batch, complete coordinator browser smoke and outstanding specialist/device review, then owner playtests the concrete build before any publication. No new confirmed code defect remains open in this QA worker's automated/source scope.
