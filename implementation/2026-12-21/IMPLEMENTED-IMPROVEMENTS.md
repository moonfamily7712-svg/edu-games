# Implemented game improvements

Date: 2026-12-21. The owner’s instruction **“Make the improvements”** authorized this local implementation batch. The changes cover all seven games and the homepage. They remain local/uncommitted for review; nothing was pushed or published. Owner playtest and release approval are still required.

## What changed

| Game | Implemented improvements |
|---|---|
| Little Letter Catcher | Homepage now contains the complete maintained build, including its round/duplicate guards, word lists and audio assets. Tutorial startup works when session storage is denied. A new untimed spelling mode uses keyboard/touch letter buttons without falling letters, lives or time pressure. Fictional explorer titles replace names; teacher media tools have local-only notices and deletion controls. |
| Piano Parade | Pausing, switching tabs or opening settings no longer grades held notes as mistakes. Resume fairly waits for held notes/chords to be re-established without scoring twice. Space activates a focused key normally. Named note/chord cues, optional calm practice and separate onset/hold/rhythm feedback were added. All 60 selections, including Canon, remain. |
| Silly Story Builder | Common sound-based a/an cases such as honest/useful are corrected, with teacher overrides for uncommon words. Drafts survive refresh and adventure/level switches. Optional Word Detective and revision encourage reflection while preserving Surprise me and creative writing. Instructional contrast/focus improved; all 60 story/level combinations retain their required length and prompts. |
| MathQuest | Secure now requires new independent first-response evidence; hints, worked help and retries cannot manufacture it. Historical progress is retained without inventing old independence. Added saved-mission continuation, safer keyboard/focus behavior, chart tables and clearer known/unknown geometry descriptions. Existing gradual progression remains. |
| Sentence Bridge | Unlisted advanced translations await teacher review outside incorrect/accuracy totals. Accept/reject can update the current session exactly once. Anonymous explorer slots, content-only versus deliberate progress exports, deletion controls and honest save-failure feedback improve privacy/reliability. Added targeted contrasts/hints and focus/live-error improvements. |
| Little Word Garden | Concept filters inside the existing Tricky words category separate basic grammar from merely short text. Foundations/All presets preserve advanced content, quantifiers and helping verbs. Optional 5-question practice, independent/helped recap and keyboard-focus fixes supplement existing single/mixed continuous practice. |
| Mystery Rescue | New focused reveal tasks practise the current mystery’s clues/category; mixed classroom review remains available. First-try/helped/legacy discoveries are reported honestly. Accepted synonyms explain the target spelling. Text-clue alternatives, focus and debounced draft saves improve access and recovery. |
| Homepage/shared assets | Letter Catcher and Sentence Bridge bundled copies match their maintained distributions. External Google Font requests were removed. Read-aloud uses browser-marked on-device voices, with a text fallback when no matching voice exists. Large artwork uses lighter WebP derivatives; original PNGs remain outside deployed dist. |

## Verification

Independent QA reports **30/30 current test scripts** and **53/53 external JavaScript syntax checks** passing. Additional checks verify generated Garden/MathQuest image paths, byte-identical bundles and the speech guard. Integration caught two old dynamically generated PNG paths; they were corrected before the final passing run.

The coordinator’s local Chrome checks confirmed: homepage Untimed spelling completed a word; Piano C activated by Space for 100 points without pausing; a natural unlisted Korean translation received pending review without lowering accuracy; Mystery’s next new task used its actual vehicle clue. These are limited desktop observations, not full-device certification.

Fifteen large PNG assets fell from **31,724,157 to 4,723,522 bytes (85.1% smaller)** at unchanged atlas dimensions. Garden’s whole dist is about **5.29 MB**, down from about 23.8 MB. The homepage MathQuest thumbnail is **54,624 bytes**. These are file measurements, not measured phone startup times.

## Remaining work and release state

The main code defects and targeted learning-reporting issues have passing regressions. Important limits remain: educator-reviewed pure consonant/grapheme recordings; complete equivalent nonvisual MathQuest measurement/shape tasks; arbitrary custom grammar/translation/article judgment; asset provenance, the existing CC-BY-SA audio versus studio allowlist, and actual hosting/network privacy evidence. Browser-marked local speech cannot establish OS-wide privacy or universal voice availability.

Real Android/iPhone/tablet, multi-touch, screen-reader, full keyboard journeys, zoom/reflow and long-session checks remain. Teacher/child playtests are needed to judge difficulty, enjoyment and changed-item transfer; no learning gains were measured. Original review failures were not silently converted to full release PASS. No safety-risk exception or publishing approval is recorded.

Next: owner/teacher playtests the concrete local build; specialists address remaining evidence/design gaps and recheck any subsequent changes before publication.

## Handoff evidence

- [Independent QA and exact distribution fingerprints](QA-RECHECK.md), with per-file hashes in [current-fingerprints.json](qa/current-fingerprints.json).
- [Accessibility/privacy recheck](ACCESS-PRIVACY-RECHECK.md), [learning recheck](LEARNING-RECHECK.md), and [local browser observations](browser-checks.md).
- Individual implementation notes: [Catcher](letter-catcher.md), [Piano](piano.md), [Story Builder](story-builder.md), [MathQuest](mathquest.md), [Bridge](sentence-bridge.md), [Garden](garden.md), [Mystery Rescue](mystery-rescue.md).
