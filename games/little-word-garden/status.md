# Little Word Garden

Stage: LOCAL_IMPROVEMENTS_IMPLEMENTED_AWAITING_PLAYTEST
Updated: 2026-12-21
Current assignment: owner/teacher local playtest, then remaining specialist/device checks.
Authorization: owner explicitly instructed “Make the improvements.” This authorizes local changes, not publishing, paid services or external player-data transmission.
Source checkout: .sites-checkout/
Imported baseline commit: a96dc670dd8d28f1b5b12c5609d1ab335d041da6 (baseline only; current changes are local/uncommitted)
Current distribution SHA-256: c80da0c3626f56ad81c8404adb0155cb6d349618420d1ec925a2e11b88d80801
Exact per-file tested manifest: ../../implementation/2026-12-21/qa/current-fingerprints.json
Implementation summary: ../../implementation/2026-12-21/IMPLEMENTED-IMPROVEMENTS.md
Individual notes: ../../implementation/2026-12-21/garden.md

## Implemented dispositions and evidence

LD-WG-01: concept filters inside Tricky words; LD-WG-02: honest supported/independent practice recap; source focus fixes and lighter artwork.

7 current Garden scripts pass; actual rendered compound image paths pass. New screen-reader/device play remains unverified.

Overall automated scope: 30/30 current scripts and 53/53 external JS syntax checks pass, plus rendered-asset/speech/parity checks. Independent full QA remains incomplete; accessibility/privacy clearance and full learning effectiveness remain incomplete. See ../../implementation/2026-12-21/QA-RECHECK.md, ACCESS-PRIVACY-RECHECK.md and LEARNING-RECHECK.md. Changed hashes supersede old audit fingerprints only for this tested local build; old audit findings remain historical.

## Changed checkout paths

Git status at handoff (M modified, D replaced/moved originals, ?? new paths; original PNG artwork retained under art-originals outside dist):

```text
 M PICTURE-COMPOUNDS.md
 M check-picture-compounds.cjs
 D dist/assets/compound-parts-0.png
 D dist/assets/compound-parts-1.png
 D dist/assets/compound-parts-2.png
 D dist/assets/compound-parts-3.png
 D dist/assets/compound-parts-4.png
 D dist/assets/compound-word-shelf.png
 M dist/assets/compound-words.js
 M dist/assets/continuous-practice.js
 M dist/assets/skill-options.js
 D dist/assets/uniform-garden.png
 M dist/assets/uniform-icons.css
 D dist/assets/uniform-icons.png
 D dist/assets/uniform-kitchen.png
 D dist/assets/uniform-library.png
 D dist/assets/uniform-moon.png
 D dist/assets/uniform-potting.png
 M dist/index.html
?? art-originals/README.md
?? art-originals/assets/compound-parts-0.png
?? art-originals/assets/compound-parts-1.png
?? art-originals/assets/compound-parts-2.png
?? art-originals/assets/compound-parts-3.png
?? art-originals/assets/compound-parts-4.png
?? art-originals/assets/compound-word-shelf.png
?? art-originals/assets/uniform-garden.png
?? art-originals/assets/uniform-icons.png
?? art-originals/assets/uniform-kitchen.png
?? art-originals/assets/uniform-library.png
?? art-originals/assets/uniform-moon.png
?? art-originals/assets/uniform-potting.png
?? check-learning-support.cjs
?? dist/assets/compound-parts-0.webp
?? dist/assets/compound-parts-1.webp
?? dist/assets/compound-parts-2.webp
?? dist/assets/compound-parts-3.webp
?? dist/assets/compound-parts-4.webp
?? dist/assets/compound-word-shelf.webp
?? dist/assets/uniform-garden.webp
?? dist/assets/uniform-icons.webp
?? dist/assets/uniform-kitchen.webp
?? dist/assets/uniform-library.webp
?? dist/assets/uniform-moon.webp
?? dist/assets/uniform-potting.webp
?? dist/speech-safety.js
```

## Remaining conditions / no approval inferred

- Complete teacher-reviewed consonant/grapheme audio and resolve existing audio-license allowlist/provenance questions before full clearance.
- Complete equivalent nonvisual MathQuest transformation/measurement tasks; test actual screen-reader, keyboard, zoom/reflow and touch/multitouch on relevant real devices.
- Verify audio availability/pronunciation, long-session behavior, hosting/runtime network/log privacy evidence and teacher/child difficulty/transfer evidence. No measured learning gain is claimed.
- Keep supportive practice and existing teacher customization. Arbitrary custom content still needs teacher judgment.
- No safety-risk acceptance, release approval, remote push, publication or deployment was made. Live URLs still show their previously published versions.

Next handoff: owner/teacher playtests; specialists finish remaining conditions and recheck any changed fingerprints. Do not deploy without actual owner approval. Both assistants must use these latest files or explicitly transfer them; no automatic cross-service synchronization is implied.

## Historical import and review-only audit record

The following is retained verbatim as history. Earlier clean-source, OPEN and no-implementation statements describe the earlier audit date/stage, not the current implemented local build.

# Little Word Garden

Stage: REVIEW_COMPLETE_WITH_FINDINGS
Retrieved: 2026-12-21
Project ID: appgprj_6b19df0536308191b3c2aea7877d8e47
Source checkout: .sites-checkout/
Source Git commit: a96dc670dd8d28f1b5b12c5609d1ab335d041da6
Reported latest Site version: 28
Live URL: https://little-word-garden-moon-k7p.leveljasmine3.chatgpt.site

Source pulled successfully; tracked checkout clean. Existing gameplay and publication unchanged. No studio reviews performed; prior approvals and uncommitted work from other conversations are not established by this import.

Next action: Game Director reads the existing source/docs and the owner's requested change, then scopes the needed specialists. Preserve the existing Site identity and repository. Use .sites-checkout as the actual code directory; record new decisions here.

## Review-only audit — 2026-12-21
Owner request: check each existing game for possible improvements using the specialist agents.
Scope: source/content/test review; production changes, pushes and publication are excluded.
Current assignment: specialist reviews coordinated by the main assistant; Game Director owns this status.
Frozen source commit: a96dc670dd8d28f1b5b12c5609d1ab335d041da6
Aggregate tracked-file SHA-256 fingerprint: f0d506bd0e149d25f0334d9225b6f0344051428eeb29c854a919b769030377a6
Input manifest: ../../audit/2026-12-21/fingerprints.json
Audit scope and variants: ../../audit/2026-12-21/scope.md
Anticipated reports: ../../audit/2026-12-21/{engineering,qa,accessibility,safety-privacy,learning-design,game-design,content,art-audio,learning-effectiveness}.md
Review verdicts: NOT RUN / pending; no PASS inferred from previous implementation notes.
Release approval: NOT GIVEN by this audit. No prior approval is inferred.
Next handoff: specialists report supported findings, then Learning Analyst and Director compile recommendations. No fixes are initiated by this review.

## Audit completed — 2026-12-21
Consolidated report: ../../audit/2026-12-21/GAME-IMPROVEMENT-REVIEW.md
Ten specialist role agents contributed; coordinating assistant added limited browser smoke observations.
All issues: OPEN. No implementation, approval, accepted exception, push or publication occurred.
Next step: owner prioritizes fixes; then assign a concrete implementation batch and recheck new fingerprints. Full physical-device, screen-reader, child-learning and long-session coverage remains unverified.

## Claude pass 2026-12-21
Recorded by: Game Director (Claude). Earlier sections above are kept unchanged.
Stage: FIXING complete for this batch. Fixes are implemented locally. Every review is STALE and waiting for re-review. **NOT release-ready.** No owner approval, accepted exception, publication, spending or outside data transfer happened in this pass.
Pass summary: ../../implementation/2026-12-21-claude/CLAUDE-PASS-SUMMARY.md
Fix record (per finding, with evidence): ../../implementation/2026-12-21-claude/fixes/garden-story.md (section "Little Word Garden")
Reviews this batch answered (now stale): ../../implementation/2026-12-21-claude/reviews/qa.md (QA-C-01..07), ../../implementation/2026-12-21-claude/reviews/accessibility.md (A11Y-C-14..17)

### Current fingerprints (SHA-256, computed by the Director on 2026-12-21; they match checks-final.json)
| File | SHA-256 |
|---|---|
| .sites-checkout/dist/assets/session-resume.js (changed) | b9c255dce54f29ecf1fecc8eba7232557b7211c78111ff3c004bd27212f64383 |
| .sites-checkout/dist/assets/continuous-practice.js (changed) | c8ab12b4329ee29964c663ecfa683a30952d532a22b76727ff108263034b6d7b |
| .sites-checkout/dist/index.html (changed) | fd7a1fec522d56b62c703807acf02d77bef7750295a01c6f18e0e05acda7d1ef |
| .sites-checkout/check-resume-review-fixes.cjs (new regression) | 7bc71e9442c85c9c361fbfa430f3ae2e65f0117a0b436f2d5f7db39ce5370dff |
| .sites-checkout/check-session-resume.cjs (test adapter) | fba69380cb921c9e022612c190b70605870c5e21d150a0598cf13ef9473afae6 |
| Dist aggregate (studio/check_games.py, 32 files) | 9a32c2b88013521140e0d69d5c2e3cf2916a215da26cdb86b247a7baa7f28183 |
Note: the developer's fix record lists index.html as bf0e2e1e…. The coordinator's browser sweep then changed the "Remember this game" checkbox from 13×13px to 24×24px, which gives the current hash fd7a1fec…. Reviewers must use the hash above. Checks: implementation/2026-12-21-claude/checks-final.json shows 94/94 PASS.

### Findings fixed (developer-fixed. Reviewers have not verified them. They stay open until QA or Accessibility marks them Verified)
- QA-C-01 (Major): a paused practice item is always rebuilt, and a helped answer stays helped across reopen. Legacy `dialog:null` checkpoints load.
- QA-C-02 (Minor): an unchanged teacher Save no longer overwrites the saved game.
- QA-C-03 / 03b (Minor): remember-off removes the preference key. There is an honest warning if removal fails.
- QA-C-04 (Polish): practice labels are restored.
- QA-C-05 (Minor): stricter validation, rollback on late failure, and the failure note persists.
- QA-C-07 (Minor): an unsaved letter-help toggle no longer invalidates the checkpoint.
- A11Y-C-14 (Minor): focus after Clear.
- A11Y-C-15 (Major): an in-page `<dialog id="gardenConfirm">` replaces `window.confirm()`. Works in a sandboxed iframe.
- A11Y-C-16 (Minor): no misleading "Resume saved game" confirm.
- A11Y-C-17 (Polish): the status note is written only when it changes.
- Coordinator sweep fix (no review ID): the remember checkbox target is now 24×24px.

### Open findings and owner decisions needed
- No owner decision is pending that is specific to Garden. SP-C-09 (hosting and logs not reviewed) applies to every game.
- Known limitations (not findings yet; reviewers to classify):
  - After an unchanged teacher Save, the new on-screen adventure is not remembered until a mode is chosen.
  - `#gardenConfirm` styling has not been checked against screenshots.
  - Chrome blocks programmatic focus in cross-origin embeds, so the site embed owner needs to check this.
  - The VM harness does not exercise browser startup ordering (`queueMicrotask` in skill-menu.js).

### Untested coverage (blocks readiness; not passed)
Firefox and Safari/WebKit. Real Android and iOS devices. Real screen readers (NVDA, VoiceOver, TalkBack). True browser zoom (only a viewport equivalent was tested). Real storage quota and private mode (mocked only). 10-minute stability. Child playtest.
Done in this pass, in Chrome only: headless Chrome smoke at 360×640 touch and 1366×768 (29/29), plus a sandboxed iframe. Coordinator sweep at 5 viewports, plus denied-storage and no-speech runs.

### Exact next assignment
1. Concurrently, against the fingerprints above: **qa-tester** re-runs `implementation/2026-12-21-claude/qa/garden-repro.cjs`, using the dialog-answering adapter `fixes/garden-repro-dialog.cjs` for QA-C-03/03b, and marks QA-C-01..07 Verified or Reopened. **accessibility-reviewer** re-checks A11Y-C-14..17 and the confirm dialog's appearance and focus. **safety-privacy-reviewer** confirms that resume storage holds no new identifiers.
2. **learning-analyst**: confirm that helped/independent evidence is right after a resume.
3. Real-device, browser and screen-reader pass. Then owner playtest and explicit release approval for an exact build.

## Teacher login and Next student — 2026-12-21 (coordinator note, Game Director role, sequential)
- Owner request 2026-12-21: teacher ID/password and a "Next student" reset. Implemented with the shared `teacher-auth.js` (byte-identical copy). Details, keys cleared/kept and limits: `implementation/2026-12-21-claude/TEACHER-LOGIN-AND-NEXT-STUDENT.md`. Checks 119/119 (`implementation/2026-12-21-claude/checks-auth-all.json`).
- Owner decision recorded (quote: "3. that's fine."): described-route MathQuest answers stay out of "Secure".
- Open: CC-BY-SA vowel audio (owner asked about AI-generated replacement; awaiting choice of AI tool with paid credits vs teacher self-recording). Separate student/teacher accounts: plan only (`STUDENT-ACCOUNTS-PLAN.md`), needs owner approval and privacy review.
- Stage: not release-ready. QA, accessibility and safety re-reviews needed against current fingerprints; real-device, Firefox/Safari and screen-reader testing still untested. No approvals recorded.

## Piano review fixes — 2026-12-25 (coordinator note, Game Director role)
- Now also bundled in the homepage site at `/word-garden/`. Home link is `/`. The homepage Next student clears this game's student work.
- Checks 148/148 (`implementation/2026-12-25-piano-review-fixes-checks.json`). Earlier review verdicts for this game are stale. Not published.
- An open garden tab now forgets its game when the homepage Next student is used (PB-SP-13).

## Linked escape rooms — 2026-12-25 (coordinator note, Game Director role)
- Owner decisions and the resulting rules: `escape-design.md`.
- Stage: BUILT_AWAITING_OWNER_PLAYTEST. Developer checks only; independent reviews not run, earlier verdicts stale. Not released.
- Checks and fingerprints: `../../implementation/2026-12-25-word-garden-escape-checks.json`. New check: `.sites-checkout/check-escape-rooms.cjs`.
- Next: owner playtest, then the review roles against the frozen build.

## Clue puzzles — 2026-12-25 (coordinator note, Game Director role)
- Owner asked for clues that are real puzzles. Five types, rules and difficulty: `escape-design.md`.
- Stage: BUILT_AWAITING_OWNER_PLAYTEST. Developer checks only; independent reviews not run. Not released.
- Checks and fingerprints: `../../implementation/2026-12-25-word-garden-clue-puzzles-checks.json`.

## Written compound words — 2026-12-25 (coordinator note, Game Director role)
- Owner asked for compound words to be written, not chosen. Rules: `escape-design.md`. New check: `.sites-checkout/check-compound-writing.cjs`.
- Stage: BUILT_AWAITING_OWNER_PLAYTEST. Developer checks only; independent reviews not run. Not released.
- Checks and fingerprints: `../../implementation/2026-12-25-word-garden-compound-writing-checks.json`.

## Pip the detective — 2026-12-25 (coordinator note, Game Director role)
- Owner asked for Pip to work out who locked the garden during the escape. Rules: `escape-design.md`.
- Stage: BUILT_AWAITING_OWNER_PLAYTEST. Developer checks only; independent reviews not run. Not released.
- Checks and fingerprints: `../../implementation/2026-12-25-word-garden-detective-checks.json`.

## Misleading clues — 2026-12-25 (coordinator note, Game Director role)
- Owner asked for one or two misleading clues in Pip's case. Rules: `escape-design.md`.
- Stage: BUILT_AWAITING_OWNER_PLAYTEST. Developer checks only; independent reviews not run. Not released.
- Checks and fingerprints: `../../implementation/2026-12-25-word-garden-trick-clues-checks.json`.
