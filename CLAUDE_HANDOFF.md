# Games project: Claude continuation handoff

Prepared 2026-12-21. Start from this package's current source, not the old agent-only ZIP or the live websites. Extensive improvements have already been implemented locally. **Nothing from these improvement passes has been pushed or published.**

## Start here

1. Extract Games_Claude_Handoff.zip into a new folder, including hidden .claude/ and .sites-checkout/ directories. Do not blindly overwrite newer work in an existing Claude checkout.
2. Open the extracted project root in Claude Code.
3. Read AGENTS.md, CLAUDE.md, studio/POLICY.md and the role files in .claude/agents/. These are the same 10 roles used in ChatGPT. The main conversation coordinates specialists; runtime tool limitations must be reported honestly.
4. Read this handoff, games/*/status.md, implementation/2026-12-21/IMPLEMENTED-IMPROVEMENTS.md, all SECOND-PASS reports, and implementation/claude-handoff-checks.json. Per-game status notes and early reports may predate the second pass; use the current source and newest check manifest to resolve that chronology.
5. Run `python3 studio/check_games.py --output implementation/claude-start-checks.json` before changes. Python 3 and a recent Node.js are needed; the current game builds and regression tests need no package installation. Tests use built-in Node APIs and local VM/model harnesses. This is not a substitute for real browser testing.

## Source map

| Surface | Current source |
|---|---|
| Homepage | games/moons-game-corner/.sites-checkout/dist/index.html |
| MathQuest | games/moons-game-corner/.sites-checkout/dist/mathquest/ |
| Piano Parade | games/moons-game-corner/.sites-checkout/dist/piano/ |
| Mystery Rescue | games/moons-game-corner/.sites-checkout/dist/mystery-rescue/ |
| Little Word Garden | games/little-word-garden/.sites-checkout/dist/ |
| Silly Story Builder | games/silly-story-builder/.sites-checkout/dist/ |
| Little Letter Catcher | games/little-letter-catcher/.sites-checkout/dist/ |
| Sentence Bridge | games/sentence-bridge/.sites-checkout/dist/ |

The homepage also bundles Letter Catcher at dist/letter-catcher/ and Sentence Bridge at dist/sentence-bridge/. Keep each complete bundled directory byte-identical to its maintained standalone dist. Copy all dependent modules/assets, not only app.js. Homepage Garden/Story links still point to their existing hosted sites; those live sites do not contain these unpublished changes.

For a normal local Claude Code preview, serve the hub's dist at the origin root, e.g. `python3 -m http.server 8000 --directory games/moons-game-corner/.sites-checkout/dist`. Preview Garden and Story from their own dist directories on separate ports (8001/8002). Use HTTP, not file://. Within ChatGPT managed infrastructure, use its supported Sites preview instead of assuming a local server is reachable.

## Fresh snapshot checks

The full shared checker was run on this handoff snapshot: **33/33 regression scripts, 55/55 external JavaScript syntax checks and 2/2 integration checks passed**. Results and distribution hashes are in implementation/claude-handoff-checks.json. These are local code/model/VM checks, not full real-device, assistive-technology or child-learning certification.

## Already implemented: preserve and verify

- **Letter Catcher:** maintained full build now bundled correctly; storage-denied tutorial fallback and duplicate/session guards; untimed semantic letter buttons; fictional explorer titles; local teacher media/delete controls. Second pass removes buh/kuh pseudo-phonemes, adds checked local recordings for letter groups and word-specific patterns, preserves short-vowel recordings and honest letter-name/whole-word fallback. Split-vowel grouping has explicit delete/extreme/cake regressions. Failed deletion persistence is not reported as confirmed deletion; cancelled/delayed uploads cannot alter a replacement editor.
- **Piano:** pause/blur/settings suspend held notes fairly; resume waits for re-press without double-scoring. Focused-button Space works, live cues name notes/chords, calm practice is available, and onset/hold/rhythm results are distinct. Preserve all60 selections including Canon and keyboard/touch chords.
- **Story Builder:** supported sound-aware a/an rules plus teacher overrides; per-adventure/level draft recovery; optional word-role/revision reflection; better contrast/focus. Teacher can clear all saved drafts while keeping settings, with honest failure feedback. Fictional-name prompts and on-device-only voice selection remain. All60 story/level combinations retain required sentences/prompts.
- **MathQuest:** hint/worked-help-aware independent Secure evidence and honest historical-save handling; preserved gradual progression; continue-mission path; keyboard/focus fixes; chart tables and known/unknown geometry descriptions. Second-pass accessibility.js adds diagram/described alternatives for angles, tiles, clock/mosaic reasoning, preserved controls/state and representation-labelled response counts. Text-scale reasoning is not claimed to measure visual protractor alignment.
- **Sentence Bridge:** correct/incorrect/needs-review advanced grading; unresolved answers excluded from negative accuracy/progression; teacher adjudication updates the current result once. Anonymous slots, content-only versus explicit progress exports, deletion controls, save-failure feedback, targeted contrasts/hints, focus/live errors and local-only speech.
- **Word Garden:** existing Tricky words category keeps quantifiers/helping verbs; separate concept filters and Foundations/All presets;5/10 question single/mixed practice; honest first-try/helped recap; focus fixes and precise There explanations. Second-pass optional resume validates schema/current lesson signatures, maps trusted question IDs, preserves attempts/hints/collected state, rejects stale/corrupt checkpoints, and supports start fresh/clear. Failed deletion keeps retry and honest messaging.
- **Mystery Rescue:** focused reveal tasks use the current mystery's clues/category; mixed classroom review remains selectable. Assisted/independent/legacy recaps, synonym feedback, text-clue alternative, focus and debounced typing saves with exit flush.
- **Shared:** no Google Fonts runtime imports; actual speech-safety guard loading order tested in six entrypoints, including two implicit-head HTML pages missed by the original injection. Large PNG art converted at identical dimensions;15 assets fell31,724,157→4,723,522bytes,85.1% smaller. Homepage uses54,624byte thumbnail. These are byte measures, not phone speed benchmarks.

## What Claude should do next

1. Verify the exact packaged snapshot using the newest check JSON and then rerun the common checker. Earlier audit negative-reproduction scripts intentionally exercise old bugs and may extract functions whose dependencies changed; use the shipped current regression suites for acceptance. Do not overwrite the old audit evidence.
2. Review the new resume, audio recording/upload/delete, and described-math code independently. Check that assistance, pending review and alternate representations cannot become misleading independent-mastery claims.
3. Browser-test complete journeys: keyboard-only focus/shortcuts, 200% zoom/reflow, narrow portrait and landscape, mouse/touch/multitouch, pause/hidden-tab/refresh, denied storage and unavailable local voices. Test all actual homepage routes, not only standalone copies. Test real Android/iPhone/tablet and a real screen reader when available. Record untested coverage instead of inventing passes.
4. Have a teacher check pronunciation/accents and word-to-grapheme mappings. No complete educator-approved consonant recording set was fabricated. Test actual local recordings and optional grouping on device. Custom grammar, a/an and open Korean translation still require bounded rules/teacher review.
5. Validate described mathematics with an educator and assistive-tech users. Do not call scale/landmark reasoning identical to visual alignment skill. Preserve unknown values and equivalent controls.
6. Reconcile asset provenance and the existing credited CC-BY-SA vowel audio against the studio's stricter CC0/CC-BY/self-made allowlist. Do not declare an open license illegal or silently accept a policy exception. Verify hosting/network/log behavior before making whole-site privacy or legal claims.
7. Run short supervised teacher/child playtests for difficulty, enjoyment and changed-item learning transfer; no real learning gains have been established. See implementation/2026-12-21/playtest-plan.md if present, otherwise audit/2026-12-21/playtest-plan.md.
8. Fix concrete problems, rerun affected tests, update fingerprints, issue dispositions and status.md. Publish only after the owner's explicit approval for the reviewed build. Do not spend money or send player data to external services without approval.

## Preserve these user preferences

Kindergarten/early elementary English learners; MathQuest is bilingual Korean/English grade4-1. Mouse, keyboard and touchscreen support. Student-selectable one-skill versus mixed practice. Keep much/many, be/helping verbs and bored/boring contrasts in existing Tricky words, not a new category. Keep teacher-editable banks, levels, voice/avatar/background options, quieter/reduced-motion modes and homepage Home controls. Preserve the piano catalog and Canon. Improve the current projects rather than replacing them wholesale.

## Packaging and state

This export includes current runnable source/assets, tests, the shared10-role setup, audit/implementation evidence and exact exported-file hashes in HANDOFF-MANIFEST.json. It intentionally excludes .git history/credentials, node_modules, local environment files, old ZIPs, the obsolete standalone MathQuest import, and large original PNG authoring copies. Optimized runtime artwork is included. Original authoring images remain in the ChatGPT workspace/source materials; omitted originals are listed in HANDOFF-OMITTED-ART.json. Their omission does not grant new asset rights.

.openai/hosting.json retains each existing Site identity to prevent accidentally creating duplicate sites. Those IDs are not deployment credentials. Claude does not automatically have ChatGPT Sites access or the other assistant's chats. Baseline commit IDs are recorded separately; exported checkouts have no .git directory. If you already maintain Git repositories, compare/merge these files deliberately before using your usual branch workflow.
