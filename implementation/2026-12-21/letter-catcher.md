# Little Letter Catcher implementation

Date: 2026-12-21. Scope: standalone maintained distribution and its homepage bundle. Source baseline83de5689d3871cb68a8a458eb2997eabfb9a039e; bundle baseline lives in homepage commit5ee225592367771965e24b379232dca08f9be78d. New file hashes are in letter-catcher-files.json. No push, commit, publication, installed dependency or child data transmission.

## Changes

- QA-001/DEV-001: copied the complete maintained standalone distribution (including word lists, bounded audio module, phoneme assets and attribution pages) into the existing /letter-catcher/ bundle. Existing homepage origin/storage keys remain in place; no navigation-origin change or silent local-settings migration. The maintained busy/round/session guards now protect the homepage route, including duplicate submissions and old audio callbacks.
- QA-003/DEV-002: guarded both sessionStorage reads and writes for tutorial state, with a memory fallback. Starting and skipping tutorials no longer depend on storage permission.
- A11Y/learning support: added a student-selectable Untimed spelling mode with all26 semantic letter buttons, full target/selected-letter/count instructions in a live region, keyboard/native button and touch activation, and optional existing next-letter hint. No canvas timing, drag, missed-letter penalty, life loss or time cap is required. Existing guided/free falling-letter modes, complete-alphabet target bias, simultaneous separated waves, teacher lists and whole-word speech remain.
- Untimed sessions use the teacher's word goal even if a timed session was selected; replay retains the mode. Keep practising remains open-ended. Input and screen replacement have explicit focus destinations; the live spelling instruction updates without replacing letter buttons.
- SP-01B: replaced the transient student free-name input with fictional explorer titles. Title selection is not persisted as personal learner data.
- Teacher customization preserved: added adult-only/local-media explanations and a deliberate delete-all-uploaded-media control. It clears uploaded word audio, narrator and character images on this game origin after user confirmation. Existing teacher PIN, word lists and presets remain.
- Phonics labels now distinguish recorded short vowels from browser-voice consonant approximations. No invented pure-consonant recordings or audio-quality claim. Whole-word and letter-name support remain. Reduced-motion preference stops decorative home animation.

## Validation performed

From games/little-letter-catcher/.sites-checkout:

- node check-rounds.cjs: PASS. Existing eight guided rounds including stuck speech/audio, bounded recovery, replay and stale callbacks, separated alphabet waves, free mode, duplicate completion and goal end.
- node check-improvements.cjs: PASS. Actual app in VM with denied tutorial reads/writes, memory fallback, anonymous title markup,26 button choices, untimed start, wrong choice without life loss, no time end, no falling tiles, pause guards, duplicate checks, goal completion, replay and complete byte-for-byte standalone/bundle parity.
- node --check dist/app.js: PASS.

The new harness deliberately builds on the established VM harness; it is not browser, physical-touch, real speech, screen-reader or WCAG conformance evidence. Main coordinator owns browser QA and cross-game integration. Current distribution hashes may change if the coordinator subsequently applies shared font cleanup; then regenerate this fingerprint and keep both distributions identical.

## Remaining limits

- Pure consonant/grapheme recordings still require actual educator-reviewed audio assets; a new pronunciation engine was not fabricated. Current sound labels are honest about approximations.
- Existing short-vowel audio's CC-BY-SA provenance is retained with its credits; studio allowlist reconciliation remains the owner's privacy/license review item rather than removing legal attribution or claiming it illegal.
- Untimed spelling is scaffolded practice; completing it does not itself establish independent phonics or transfer mastery. Real-device and real-learner validation still required.
- Any prior reviews are stale for changed files; no release PASS or approval is inferred.

Next owner: coordinator browser/integration checks; QA/accessibility/privacy re-review exact updated fingerprints. All changes remain local for owner review.
