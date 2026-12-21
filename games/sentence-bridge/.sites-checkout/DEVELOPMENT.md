# Sentence Bridge

Buildless Korean-led English-to-Korean translation game. The standalone source repository is authoritative; Moon’s Game Corner includes a static copy under `/sentence-bridge/` so the new game shares the existing homepage audience. Future updates should synchronize that directory after testing. No existing games or progress keys were changed.

## Instructional decisions

Reviewed the user's saved **Orton-Gillingham Teacher Manual — M.A. Rooney Foundation**: PDF page 16 (systematic/cumulative instruction, gradual release, individualized assessment), pages 277–279 (logical sequence, entry point determined from current skills, review and phonics/morphology progression), and its contents pages 3–8. Its phonics approach informs gradual support and review; this translation activity is an original adaptation, not an OG assessment or translation curriculum from the manual. No manual sentences, illustrations, worksheets, or scoring tables are reproduced.

84 original English–Korean pairs: eight each for lengths 3–10, four each for 11–15. Short vocabulary and simple clauses precede expanded noun phrases, time/place, tense, and connected clauses. Length is counted by whitespace-separated English words; punctuation is not a word. Teacher default range: 3–10, configurable through 15. Each practice set has six questions, optionally one shorter review. At least 80% first-attempt correctness recommends the next stage. A nine-item informal placement check uses three items in each response format and requires success in earlier formats before recommending advanced. It recommends an entry point, not a standardized proficiency score.

Advanced uses typing with optional clickable word chips. Exact curated alternative translations are supported; Unicode, spacing, and basic punctuation are normalized. Unrecognized answers are flagged for teacher review, not described as definitely incorrect. There is no machine semantic grading or external API. New valid translations can be added to `alternatives` in Teacher settings.

## Validation

Run `node check-game.cjs`. It exercises the full 84-item bank, choices, gap generation, accepted alternatives, placement, progression, complete lessons in each format, review states, profiles, and teacher settings. All source syntax is checked with `node --check`. Browser automation was unavailable in this session; visual browser/device QA remains unverified.

Local data uses `moon-sentence-bridge-v1`. Named profiles, settings, and shuffled decks are stored only in the current browser/origin. Backups export all stored state; import currently stages settings and question bank only and explicitly preserves existing learner records.

## Korean review — 2026-12-16

All 84 English/Korean pairs and accepted alternatives were reviewed for grammatical form, natural Korean phrasing, tense, number, time, place, and clause relationships. Revised 62 model translations. Removed four invalid `행복한다` accepted forms caused by applying an action-verb ending to an adjective. Rebuilt Korean chunks from the revised models. Replaced one awkward English preference prompt (`She likes warm milk today.`) with the equally long `She wants warm milk today.` and translated the intended desire naturally. The remaining 83 English prompts and all sentence word counts are unchanged.

`bank-v1.json` is a migration baseline, not an active question bank. `BridgeEngine.migrateBank` upgrades unchanged saved default rows while retaining teacher-edited sentences, extra accepted expressions, and custom hints. Learner progress is untouched. Known old defaults also migrate when loaded from settings/backup. Tests: `node check-korean-review.cjs` and `node check-game.cjs`.
