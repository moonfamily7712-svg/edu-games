# MathQuest integration · V0.2

Recovered source: MathQuest.html (15,589 bytes), preserved byte-for-byte at dist/mathquest/original/MathQuest.html. The original generator and state key mq-v1 remain available. Teacher settings can select the original pools or the updated generated pools; no previous data is deleted.

Recovered design: six worlds, 28 lessons, three difficulties, teacher-selectable English/Korean/bilingual, story progression/free exploration, keyboard and tap movement, multiple companions, turn-based guardian battles, adjustable wrong-answer handling, village building/decorating, combined built-in and teacher questions, browser-local progress, responsive desktop/tablet/mobile layout.

Implemented extension: walkable region scenes; three-lock gates; guardian victories recorded; six-crystal restoration; wood/stone/crystal crafting and inventory; safe removal/replacement of village items; comprehensive learning record and review queue; 84 pools of 100 deduplicated generated items; original generator mode; editable teacher questions with enable/disable, JSON bank export/import, full backup/restore, named settings versions, voice and narrator controls; interactive protractor, bar creation, transformation tiles and coordinate grids; Game Corner card and Home link.

Validation: node tests/mathquest.test.cjs covers all 8,400 generated questions, geometric constraints, numeric/pair answer handling, duplicate prevention, no-repeat rotation, penalties, reward locking, sequential progression, village economy, crafting, validation. Browser QA covers map, region, incorrect/correct answers, settings, Korean language, and interactive angle drawing.

Preservation: baseline SHA-256 manifest confirmed 270 existing files unchanged; only dist/index.html changes outside the new MathQuest subtree. No access changes.

## Open curriculum requirements

Source plan: 디딤돌 초등수학 기본+응용 4-1, Korean Grade 4 semester 1. Uploaded/discontinuous textbook pages were not recovered from available saved files. Missing pages, especially Units 4–6, have not been reconstructed or verified. Lesson titles from the original prototype are retained; generated questions are original activities, not claims to reproduce missing pages.

The requested 100 individually authored questions and at least 10 substantive task types per lesson/difficulty remain open. Current 8,400 items are generated, not independently authored. Some lessons have fewer task types; difficulty calibration and textbook alignment require further editorial review.

## V0.3 · The Kingdom That Forgot Tomorrow

Integrated the approved 32-scene Dan Harmon story-circle adventure. All 28 math scenes map in order to the six worlds/28 lessons. English original prose and Korean translations, read-aloud, illustrated scene reader, interactive prologue/epilogue choices, correct-answer gates, animated consequence panels, six story crystal milestones, completed-scene journal, per-scene question-count teacher setting, optional automatic narration, story-mode toggle, and restart preserving village/practice state.

Story state is stored under the existing mq-v1 state and included in full backups. Mid-question checkpoints preserve question identity, answer acceptance, energy, transformations, correct-answer count, and per-scene reward guards. Re-reading completed scenes does not duplicate rewards. Free practice remains independent. Legacy snapshots without story data receive defaults without losing progress.

Validation: node tests/mathquest-story.test.cjs tests all scene mappings, translations, progression prerequisites, prologue choices, single and multi-question gates, save/resume before/after accepted answers, practice isolation, preserved village, and a complete playthrough to all six crystals. Existing math tests still pass. Browser QA confirms Korean reader, opening interactions, first math gate, accepted-answer reload/resume, consequence screen, and next scene unlock. All preexisting non-MathQuest assets and homepage unchanged.

The prior authored-question-bank and missing-textbook-page limitations remain open and unchanged.
