# Moon’s Game Corner

Stage: LOCAL_IMPROVEMENTS_IMPLEMENTED_AWAITING_PLAYTEST
Updated: 2026-12-21
Current assignment: owner/teacher local playtest, then remaining specialist/device checks.
Authorization: owner explicitly instructed “Make the improvements.” This authorizes local changes, not publishing, paid services or external player-data transmission.
Source checkout: .sites-checkout/
Imported baseline commit: 5ee225592367771965e24b379232dca08f9be78d (baseline only; current changes are local/uncommitted)
Current distribution SHA-256: fba723f8fa4a0509a45db6b7ea8ebf2972448fab3177abfeea979f03eda9daf6
Exact per-file tested manifest: ../../implementation/2026-12-21/qa/current-fingerprints.json
Implementation summary: ../../implementation/2026-12-21/IMPLEMENTED-IMPROVEMENTS.md
Individual notes: ../../implementation/2026-12-21/mathquest.md, piano.md, mystery-rescue.md

## Implemented dispositions and evidence

QA-001/DEV-001: maintained Catcher bundle; QA-002/A11Y-03: fair Piano holds and native Space; LD-MQ-01/LA-01: independent MathQuest evidence; Mystery clue alignment/assistance recap; thumbnail/font/speech changes.

13 MathQuest, 2 Piano and 2 Mystery scripts pass; bundle and art tests pass. Local-browser Piano Space, Catcher route and Mystery clue focus verified.

Overall automated scope: 30/30 current scripts and 53/53 external JS syntax checks pass, plus rendered-asset/speech/parity checks. Independent full QA remains incomplete; accessibility/privacy clearance and full learning effectiveness remain incomplete. See ../../implementation/2026-12-21/QA-RECHECK.md, ACCESS-PRIVACY-RECHECK.md and LEARNING-RECHECK.md. Changed hashes supersede old audit fingerprints only for this tested local build; old audit findings remain historical.

## Changed checkout paths

Git status at handoff (M modified, D replaced/moved originals, ?? new paths; original PNG artwork retained under art-originals outside dist):

```text
 M dist/index.html
 M dist/letter-catcher/app.js
 M dist/letter-catcher/index.html
 M dist/letter-catcher/style.css
 M dist/mathquest/adventure.js
 D dist/mathquest/assets/painted/characters.png
 D dist/mathquest/assets/painted/worlds-a.png
 D dist/mathquest/assets/painted/worlds-b.png
 M dist/mathquest/expansion.js
 M dist/mathquest/index.html
 M dist/mathquest/levels.js
 M dist/mathquest/overworld.js
 M dist/mathquest/painted-art.js
 M dist/mathquest/style.css
 M dist/mystery-rescue/app.js
 M dist/mystery-rescue/data.js
 M dist/mystery-rescue/engine.mjs
 M dist/mystery-rescue/index.html
 M dist/piano/app.js
 M dist/piano/engine.js
 M dist/piano/index.html
 M dist/piano/style.css
 M dist/sentence-bridge/app.js
 M dist/sentence-bridge/bank.json
 M dist/sentence-bridge/engine.js
 M dist/sentence-bridge/index.html
 M dist/sentence-bridge/style.css
 M tests/piano-controls.test.cjs
?? art-originals/README.md
?? art-originals/mathquest/assets/painted/characters.png
?? art-originals/mathquest/assets/painted/worlds-a.png
?? art-originals/mathquest/assets/painted/worlds-b.png
?? check-rescue-improvements.mjs
?? dist/letter-catcher/audio-credits.html
?? dist/letter-catcher/audio-player.js
?? dist/letter-catcher/audio/short-a.mp3
?? dist/letter-catcher/audio/short-a.ogg
?? dist/letter-catcher/audio/short-e.mp3
?? dist/letter-catcher/audio/short-e.ogg
?? dist/letter-catcher/audio/short-i.mp3
?? dist/letter-catcher/audio/short-i.ogg
?? dist/letter-catcher/audio/short-o.mp3
?? dist/letter-catcher/audio/short-o.ogg
?? dist/letter-catcher/audio/short-u.mp3
?? dist/letter-catcher/audio/short-u.ogg
?? dist/letter-catcher/speech-safety.js
?? dist/letter-catcher/word-list-notes.html
?? dist/letter-catcher/word-lists.js
?? dist/mathquest/assets/painted/characters.webp
?? dist/mathquest/assets/painted/home-thumbnail.webp
?? dist/mathquest/assets/painted/worlds-a.webp
?? dist/mathquest/assets/painted/worlds-b.webp
?? dist/mathquest/speech-safety.js
?? dist/mystery-rescue/speech-safety.js
?? tests/mathquest-improvements.test.cjs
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

# Moon’s Game Corner

Stage: REVIEW_COMPLETE_WITH_FINDINGS
Retrieved: 2026-12-21
Project ID: appgprj_6b1a97dd2358819190443308829ba9d4
Source checkout: .sites-checkout/
Source Git commit: 5ee225592367771965e24b379232dca08f9be78d
Reported latest Site version: 22
Live URL: https://moons-game-corner.leveljasmine3.chatgpt.site

Source pulled successfully; tracked checkout clean. Existing gameplay and publication unchanged. No studio reviews performed; prior approvals and uncommitted work from other conversations are not established by this import.

Next action: Game Director reads the existing source/docs and the owner's requested change, then scopes the needed specialists. Preserve the existing Site identity and repository. Use .sites-checkout as the actual code directory; record new decisions here.

## Review-only audit — 2026-12-21
Owner request: check each existing game for possible improvements using the specialist agents.
Scope: source/content/test review; production changes, pushes and publication are excluded.
Current assignment: specialist reviews coordinated by the main assistant; Game Director owns this status.
Frozen source commit: 5ee225592367771965e24b379232dca08f9be78d
Aggregate tracked-file SHA-256 fingerprint: 20d8ee30ddd435e0d6d8c33d3663be0a8c798ab5eec5357ea973b5e2f658309d
Input manifest: ../../audit/2026-12-21/fingerprints.json
Audit scope and variants: ../../audit/2026-12-21/scope.md
Anticipated reports: ../../audit/2026-12-21/{engineering,qa,accessibility,safety-privacy,learning-design,game-design,content,art-audio,learning-effectiveness}.md
Review verdicts: NOT RUN / pending; no PASS inferred from previous implementation notes.
Release approval: NOT GIVEN by this audit. No prior approval is inferred.
Next handoff: specialists report supported findings, then Learning Analyst and Director compile recommendations. No fixes are initiated by this review.
This repository audit includes the homepage, Mystery Rescue, MathQuest, Piano Parade, bundled Letter Catcher and bundled Sentence Bridge.

## Audit completed — 2026-12-21
Consolidated report: ../../audit/2026-12-21/GAME-IMPROVEMENT-REVIEW.md
Ten specialist role agents contributed; coordinating assistant added limited browser smoke observations.
All issues: OPEN. No implementation, approval, accepted exception, push or publication occurred.
Next step: owner prioritizes fixes; then assign a concrete implementation batch and recheck new fingerprints. Full physical-device, screen-reader, child-learning and long-session coverage remains unverified.

## Claude pass 2026-12-21
Recorded by: Game Director (Claude). Earlier sections above are kept unchanged.
Scope: MathQuest described-mathematics fixes, plus the bundled Letter Catcher (re-synced) and Sentence Bridge (unchanged).
Stage: FIXING complete for this batch. Fixes are implemented locally. Every review is STALE and waiting for re-review. **NOT release-ready.** No owner approval, accepted exception, publication, spending or outside data transfer happened in this pass.
Pass summary: ../../implementation/2026-12-21-claude/CLAUDE-PASS-SUMMARY.md
Fix records: ../../implementation/2026-12-21-claude/fixes/mathquest.md (MathQuest) and ../../implementation/2026-12-21-claude/fixes/letter-catcher.md (bundled Catcher)
Reviews this batch answered (now stale): ../../implementation/2026-12-21-claude/reviews/accessibility.md (A11Y-C-01..13, FAIL at review time). The bundled Catcher also answered qa.md and safety-privacy.md; see games/little-letter-catcher/status.md.

### Current fingerprints (SHA-256, computed by the Director on 2026-12-21; they match checks-final.json)
| File | SHA-256 |
|---|---|
| .sites-checkout/dist/mathquest/accessibility.js (changed) | 8105d75646ca8d248ee82a031f9c1e7a8c58ffc0abe0911d4cb009303a4394c5 |
| .sites-checkout/dist/mathquest/expansion.js (changed) | 36a31d10da63cd6a2339459553a0888d1898742489b5f98b3c1aad56399c49ec |
| .sites-checkout/dist/mathquest/progression.js (changed) | 486718bd6a2ccd0ba3bb24e3072db73836bd219478edf48b0db12cccc3c6c117 |
| .sites-checkout/dist/mathquest/adventure.js (changed) | 9652d9267bb85651aa50ea1e7578b6ab4f77c8880e007e3f6f75e34a0fef9e0d |
| .sites-checkout/dist/mathquest/style.css (changed) | 2f4774f53a2a334a46597fac852c3ca071d28b01e5d77a25bd6e010ba7c7f444 |
| .sites-checkout/dist/mathquest/index.html (changed) | 35fa646b15e811f01d749d71120aa500a0fa309e7398dd448cde37f0e26023b3 |
| .sites-checkout/dist/letter-catcher/app.js (re-synced) | b5a25ccdc9bd206b05cad47fa338b76d88091344701656d09d9e9617443c30af |
| .sites-checkout/dist/letter-catcher/audio-player.js (re-synced) | 178aacae7397daab5e5f139f7a2c1502b2d9dd0fa2258bdb6fc5c74eb55b3492 |
| .sites-checkout/dist/sentence-bridge/app.js (unchanged) | 477ed6200c2caec235f23f275c43c2ff3e30701d96a498e70363677a2bf34a21 |
| .sites-checkout/dist/index.html (hub, unchanged this pass) | ffdbda91e4cba017660f6ad1e558d5964646697c731ff23bc911c84ba75d4012 |
| .sites-checkout/tests/mathquest-described-fixes.test.cjs (new) | 2a19aee49ec16000797b9e1b1bcf1c413a47799bc8b262a07da30a995c9d4dc9 |
| .sites-checkout/tests/mathquest-described.test.cjs (one assertion inverted) | 0809afec89af194999ee8ab4599e26c884071380a0406e210126098f19f3f729 |
| Dist aggregate (studio/check_games.py, 330 files) | fbcfd078703c30c779bf975d9f0630647da3fbb0696ca6184d69d6c74935095c |
Bundle parity, re-checked by the Director with `diff -rq`: dist/letter-catcher is identical to the standalone little-letter-catcher dist, and dist/sentence-bridge is identical to the standalone sentence-bridge dist. Checks: 94/94 PASS (implementation/2026-12-21-claude/checks-final.json).

### Findings fixed (developer-fixed. Reviewers have not verified them. They stay open until Accessibility, QA or Learning Analyst marks them Verified)
- A11Y-C-01 (Major): a route switch no longer erases hint or worked-help evidence. Help is sticky per encounter (`hintPending`).
- A11Y-C-02: the expired retry limit is kept.
- A11Y-C-03: the hint text and slider value are kept.
- A11Y-C-04 (Major): fixed under a conservative policy. Route is saved per question. Described-route answers are reported separately and excluded from "Secure". Older saves load as legacy diagram evidence. **Needs educator / Learning Analyst confirmation.**
- A11Y-C-05 (Major): the clock target marker appears only after a recorded hint or once solved. **This is a gameplay change; the Learning Analyst should review it.**
- A11Y-C-06 (Major) / C-07: one persistent `#mqAccessLive` region with short announcements.
- A11Y-C-08: focus and scroll are preserved after lab redraws.
- A11Y-C-09: the representation select is disabled after a question locks.
- A11Y-C-10: bilingual names for the beam, the draw slider and the SVGs (partial; see open items).
- A11Y-C-11 (Major): focus, border and muted contrast.
- A11Y-C-12: described prompt wording, and `role=group` instead of a region.
- A11Y-C-13 (Polish): MITIGATED, not fully fixed.
- DEV-MQ-01 (Major, pre-existing): a broken style.css line 1 (a leftover Google Fonts import) dropped every `:root` colour. Primary buttons were nearly invisible.
- DEV-MQ-02 (Major, pre-existing): the active mode-bar button was invisible.
- DEV-MQ-03 (pre-existing): 360px horizontal overflow.
- Bundled Letter Catcher: the fixes in games/little-letter-catcher/status.md (SP-C-04 Blocker, QA-C-08..16, SP-C-06/07) were re-synced byte-identically.
Each item's details and evidence are in fixes/mathquest.md under its ID.

### Open findings and owner decisions needed (nothing decided)
- A11Y-C-04 / C-05 evidence policy (owner decision 3 in the summary):
  - Should described-route answers count toward Secure, possibly for transformation tasks only?
  - Should the clock marker be gated behind a hint?
  - The described protractor task is easier than the visual one (it gives exact 1° counts, while the visual has 10° ticks). The Learning Designer must decide on this difficulty gap.
- A11Y-C-10 residual: the Bar height, Forest bar and balance-stone labels are still English only.
- A11Y-C-12 residual: `speakQuestion()` and the hints still mention the protractor.
- A11Y-C-13: only mitigated.
- The beam and draw `<output>` elements may be read twice.
- The route-seen flag is not kept in the lab checkpoint.
- The MathQuest palette now renders as designed (DEV-MQ-01). QA and Accessibility must re-screenshot.
- Bundled Catcher owner decisions: SP-C-05 (first-run PIN gate) and SP-C-10 (CC BY-SA vowel audio, NEEDS LEGAL REVIEW). See games/little-letter-catcher/status.md.
- SP-C-08 (Polish, OPEN): Sentence Bridge lacks the shared speech guard. Any fix must keep both copies synchronized.
- SP-C-09 (Minor, OPEN): hosting and logs of the hub origin were not reviewed.

### Untested coverage (blocks readiness; not passed)
- Real screen readers (NVDA, VoiceOver, TalkBack), in English and Korean.
- An axe-core scan of the battle and lab screens in both representations.
- Real touch devices: Android, iPhone and iPad.
- Firefox and Safari/WebKit.
- True 200–400% zoom.
- Keyboard-only run on real hardware.
- 10-minute stability.
- Child playtest and educator review.
Done in this pass, in Chrome only: headless Chrome at 360×740 and 1280×800 (mathquest-browser-check.cjs). Coordinator sweep of the hub, MathQuest, Piano, Mystery Rescue, bundled Catcher and bundled Sentence Bridge at 5 viewports, plus denied-storage and no-speech runs: no errors, no external requests, no overflow.

### Exact next assignment
1. Concurrently, against the fingerprints above: **accessibility-reviewer** re-checks A11Y-C-01..13 and DEV-MQ-01..03 visually, and runs axe plus keyboard-only. **qa-tester** runs a regression and visual pass of MathQuest after the palette change, plus the bundled-Catcher re-verification (see the Catcher status). **safety-privacy-reviewer** re-reviews the bundled Catcher (SP-C-04/06/07).
2. **learning-analyst** plus an educator: decide the A11Y-C-04/C-05 evidence policy and the described-route difficulty gap. Record the decision in reviews/learning-effectiveness.md.
3. **game-developer** (after the reviews): the C-10 and C-12 residuals, and optionally SP-C-08, keeping the bundles in sync.
4. **Owner:** decide SP-C-05 and SP-C-10 (bundled Catcher). Then the real-device, browser and screen-reader pass, then owner playtest and explicit release approval for an exact build.

## Teacher login and Next student — 2026-12-21 (coordinator note, Game Director role, sequential)
- Owner request 2026-12-21: teacher ID/password and a "Next student" reset. Implemented with the shared `teacher-auth.js` (byte-identical copy). Details, keys cleared/kept and limits: `implementation/2026-12-21-claude/TEACHER-LOGIN-AND-NEXT-STUDENT.md`. Checks 119/119 (`implementation/2026-12-21-claude/checks-auth-all.json`).
- Owner decision recorded (quote: "3. that's fine."): described-route MathQuest answers stay out of "Secure".
- Open: CC-BY-SA vowel audio (owner asked about AI-generated replacement; awaiting choice of AI tool with paid credits vs teacher self-recording). Separate student/teacher accounts: plan only (`STUDENT-ACCOUNTS-PLAN.md`), needs owner approval and privacy review.
- Stage: not release-ready. QA, accessibility and safety re-reviews needed against current fingerprints; real-device, Firefox/Safari and screen-reader testing still untested. No approvals recorded.

## Homepage piano card — 2026-12-25 (coordinator note, Game Director role)
- Owner said "Yes" to switching the homepage to the new piano game. The card now opens `/piano-band/index.html` and says 90 songs with three levels. `/piano/` is kept for old links.
- Checks 132/132 (`implementation/2026-12-25-homepage-switch-checks.json`). Dist aggregate SHA-256: 2ad07e087b5a49382f5ad7d0089d5509cbd4fb975c0c41111c8ff7442dfe8f60
- Reviews against earlier fingerprints are stale. Not published; publishing still needs the owner's explicit approval. Steps are in the main `CHATGPT_HANDOFF.md`.

## Piano review fixes — 2026-12-25 (coordinator note, Game Director role)
- Owner decision: "Move to Cloudflare Pages" (see `PUBLISHING.md`). Word Garden and Story Builder are now bundled at `/word-garden/` and `/story-builder/`; Home links are `/`.
- The piano card says 86 songs. The homepage Next student clears seven games, and each game's Next student locks the teacher area.
- Dist aggregate SHA-256: a97a7372424c39608b53917082267d472c4a2fe50d04318752f591a17b252071. Piano and whole-site privacy reviews: `games/piano-parade/reviews/`.
- Checks 148/148 (`implementation/2026-12-25-piano-review-fixes-checks.json`). Earlier review verdicts for this game are stale. Not published.

## Private copy as a Claude artifact — 2026-12-25 (coordinator note, Game Director role)
- Owner, 2026-12-25: "I don't plan on publishing this for any fees at the moment. It is for private use at the time", then "Ok but you can create the website and host it here?" The public launch is on hold; the privacy notice and Cloudflare steps wait until the owner wants to go public.
- Private page, visible only to the owner's Claude account: https://claude.ai/artifact/XYDyzLhGJWfhG5PZVp83zL (version 1798189890-8c70). Not public and not shared.
- Built from `dist` with `python3 games/moons-game-corner/tools/build-private-site.py /new/folder`, then published from those files. `dist` is unchanged. After any game change, rebuild and republish the changed files.
- Checked in a copy of the Claude viewer at desktop and phone widths: all seven games open and return home, Mystery Rescue shows its pictures, and the piano plays with sound loaded.
- Does not work there: downloading backups, printing, and recording with the microphone. Questions such as "Delete this?" need a second press of the same button. Saved scores and settings stay in that browser and are separate from other copies of the site.
