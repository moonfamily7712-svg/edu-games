# Little Letter Catcher

Stage: LOCAL_IMPROVEMENTS_IMPLEMENTED_AWAITING_PLAYTEST
Updated: 2026-12-21
Current assignment: owner/teacher local playtest, then remaining specialist/device checks.
Authorization: owner explicitly instructed “Make the improvements.” This authorizes local changes, not publishing, paid services or external player-data transmission.
Source checkout: .sites-checkout/
Imported baseline commit: 83de5689d3871cb68a8a458eb2997eabfb9a039e (baseline only; current changes are local/uncommitted)
Current distribution SHA-256: 743fee37f0517b6bf70e9b423c95211e4ae08b81711a519eb1fec0fed124359d
Exact per-file tested manifest: ../../implementation/2026-12-21/qa/current-fingerprints.json
Implementation summary: ../../implementation/2026-12-21/IMPLEMENTED-IMPROVEMENTS.md
Individual notes: ../../implementation/2026-12-21/letter-catcher.md

## Implemented dispositions and evidence

QA-001 / DEV-001: maintained route and duplicate/round guards; QA-003 / DEV-002: denied tutorial storage; SP-01B: fictional title; untimed accessible spelling.

2 current Catcher scripts pass; exact standalone/bundle parity and local-browser untimed completion verified.

Overall automated scope: 30/30 current scripts and 53/53 external JS syntax checks pass, plus rendered-asset/speech/parity checks. Independent full QA remains incomplete; accessibility/privacy clearance and full learning effectiveness remain incomplete. See ../../implementation/2026-12-21/QA-RECHECK.md, ACCESS-PRIVACY-RECHECK.md and LEARNING-RECHECK.md. Changed hashes supersede old audit fingerprints only for this tested local build; old audit findings remain historical.

## Changed checkout paths

Git status at handoff (M modified, D replaced/moved originals, ?? new paths; original PNG artwork retained under art-originals outside dist):

```text
 M dist/app.js
 M dist/index.html
 M dist/style.css
?? check-improvements.cjs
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

# Little Letter Catcher

Stage: REVIEW_COMPLETE_WITH_FINDINGS
Retrieved: 2026-12-21
Project ID: appgprj_6b1bc670321081918fea2d6ad62c6fc0
Source checkout: .sites-checkout/
Source Git commit: 83de5689d3871cb68a8a458eb2997eabfb9a039e
Reported latest Site version: 8
Live URL: https://little-letter-catcher.leveljasmine3.chatgpt.site

Source pulled successfully; tracked checkout clean. Existing gameplay and publication unchanged. No studio reviews performed; prior approvals and uncommitted work from other conversations are not established by this import.

Next action: Game Director reads the existing source/docs and the owner's requested change, then scopes the needed specialists. Preserve the existing Site identity and repository. Use .sites-checkout as the actual code directory; record new decisions here.

## Review-only audit — 2026-12-21
Owner request: check each existing game for possible improvements using the specialist agents.
Scope: source/content/test review; production changes, pushes and publication are excluded.
Current assignment: specialist reviews coordinated by the main assistant; Game Director owns this status.
Frozen source commit: 83de5689d3871cb68a8a458eb2997eabfb9a039e
Aggregate tracked-file SHA-256 fingerprint: 311e1eea0f999b84c94a6a75eed8c8f649c49e12250242e7f68c2540b8261a72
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
Fix record (per finding, with evidence): ../../implementation/2026-12-21-claude/fixes/letter-catcher.md
Reviews this batch answered (now stale): ../../implementation/2026-12-21-claude/reviews/qa.md (FAIL at review time), ../../implementation/2026-12-21-claude/reviews/safety-privacy.md (FAIL, 1 Blocker at review time)

### Current fingerprints (SHA-256, computed by the Director on 2026-12-21; they match checks-final.json)
| File | SHA-256 |
|---|---|
| .sites-checkout/dist/app.js (changed) | b5a25ccdc9bd206b05cad47fa338b76d88091344701656d09d9e9617443c30af |
| .sites-checkout/dist/audio-player.js (changed) | 178aacae7397daab5e5f139f7a2c1502b2d9dd0fa2258bdb6fc5c74eb55b3492 |
| .sites-checkout/dist/index.html (unchanged) | 9084c4ad7ceb7cfdb08f05c1f1157007f54c9b6d8dfc543465ec55c5de635e35 |
| .sites-checkout/check-review-fixes.cjs (new regression) | d3a04282b4a34e072284efdcb8ab390cb9ecfce4c54cfefc96201ef0da4943e8 |
| Dist aggregate (studio/check_games.py, 18 files) | 23c7d0f7034feb5ede834c66eb82e18ff5e5147ea1c9c9853e7c2394eef93557 |
Hub copy `games/moons-game-corner/.sites-checkout/dist/letter-catcher/` is byte-identical (`diff -rq` is clean, re-checked by the Director). Checks: `implementation/2026-12-21-claude/checks-final.json` shows 94/94 PASS.

### Findings fixed (developer-fixed. Reviewers have not verified them. All stay open until QA or Safety marks them Verified)
- SP-C-04 (Blocker) / QA-C-12 (Major): word recorder now uses a shared recorder. The mic stops on Stop, timeout, close, redraw and late permission. The flow is preview, then "I checked it", then save. No auto-save.
- QA-C-11 (Major): a double tap on Record sound makes only one getUserMedia call.
- QA-C-15 (Major), QA-C-14 (Minor), SP-C-06 (Major): setups are deep-copied. Older setups keep the current library, and a confirm appears before replacing it. Reset asks first. Delete-all also strips media from saved setups.
- QA-C-13 (Major) / SP-C-07 (Minor): media is validated on load, preset load and upload. Images are DOM-built, not innerHTML.
- QA-C-09 (Major): split-vowel word recordings play in every word set.
- QA-C-16 (Minor): MIME normalisation. Chrome only; see open items.
- QA-C-08 (Minor): grouping exception table (going, doing, being, does, away, eye). QA's repro heuristic still prints REPRODUCED for `going`. The developer says this is a false positive, and QA must confirm.
- QA-C-10 (Minor): patterns the game cannot play are refused, with an explanation.
Each item's details and evidence are in fixes/letter-catcher.md under its ID.

### Open findings and owner decisions needed (nothing decided)
- SP-C-05 (Major, OPEN): whoever opens Teacher first creates the PIN, so on a fresh device a child can reach the microphone and uploads. Owner decision needed: add a parent-gate challenge, remove mic/upload tools, or accept the exact risk in writing. Only the owner may accept it.
- SP-C-10 (NEEDS LEGAL REVIEW / OWNER POLICY): the bundled short-vowel audio is CC BY-SA 3.0, which conflicts with the CC0/CC-BY/self-made allowlist. This blocks release.
- SP-C-09 (Minor, OPEN, all games): hosting and logs were not reviewed. Make no "collects no data" claim yet.
- QA-C-16 residual: Firefox and Safari MediaRecorder/File.type values are unchecked. An empty `File.type` upload is still rejected (possible extension fallback).
- QA-C-08 residual: irregular spellings (shoe, their, said, four, laugh) and teacher custom words rely on word-specific recordings. A teacher pronunciation check is needed.
- Tooling: the QA repro `qa/catcher-repro.cjs` QA-C-11 line must tolerate the single getUserMedia request (`pending[1]?.(...)`).

### Untested coverage (blocks readiness; not passed)
Real Android, iPhone and iPad hardware. Firefox and Safari/WebKit, including their recording MIME types. Real microphone indicators and permission prompts. Real multitouch. Screen readers (NVDA, VoiceOver, TalkBack). True browser zoom. Hosting logs. Speech network behaviour. Teacher pronunciation check. Child playtest.
Done in this pass, in Chrome only: headless Chromium smoke with a fake mic on the standalone and hub routes at 360×640 and 1366×768. The coordinator ran a sweep at 5 viewports, plus denied-storage and no-speech runs, all on Chrome (implementation/2026-12-21-claude/browser/).

### Exact next assignment
1. Concurrently, against the fingerprints above: **qa-tester** re-verifies QA-C-08..16 with the repros (`implementation/2026-12-21-claude/qa/catcher-repro.cjs`, with the QA-C-11 line made tolerant), then runs Firefox and WebKit MIME checks. **safety-privacy-reviewer** re-reviews SP-C-04, SP-C-06 and SP-C-07 (`safety/catcher-mic-close.cjs`). **accessibility-reviewer** checks the new review checkbox and the save-pronunciation controls.
2. **Owner:** decide SP-C-05 and SP-C-10 in this file.
3. **learning-analyst** plus a teacher: pronunciation check of the grouping table and recordings.
4. Real-device, browser and screen-reader pass. Then owner playtest and explicit release approval for an exact build.

## Teacher login and Next student — 2026-12-21 (coordinator note, Game Director role, sequential)
- Owner request 2026-12-21: teacher ID/password and a "Next student" reset. Implemented with the shared `teacher-auth.js` (byte-identical copy). Details, keys cleared/kept and limits: `implementation/2026-12-21-claude/TEACHER-LOGIN-AND-NEXT-STUDENT.md`. Checks 119/119 (`implementation/2026-12-21-claude/checks-auth-all.json`).
- Owner decision recorded (quote: "3. that's fine."): described-route MathQuest answers stay out of "Secure".
- Open: CC-BY-SA vowel audio (owner asked about AI-generated replacement; awaiting choice of AI tool with paid credits vs teacher self-recording). Separate student/teacher accounts: plan only (`STUDENT-ACCOUNTS-PLAN.md`), needs owner approval and privacy review.
- Stage: not release-ready. QA, accessibility and safety re-reviews needed against current fingerprints; real-device, Firefox/Safari and screen-reader testing still untested. No approvals recorded.

## Short-vowel audio replaced — 2026-12-21 (coordinator note)
- Owner approved AI-generated vowel sounds ("Yes spend 12 credits"). CC BY-SA files replaced with AI-generated takes; provenance in `assets/LICENSES.md`, credits page rewritten. SP-C-10 resolved by replacement, pending a teacher's by-ear confirmation of each sound. Hub copy re-synced. Checks 119/119.

## Letter names by default — 2026-12-25 (coordinator note, Game Director role)
- Owner decision 2026-12-25 (quote: "No I meant use the letter names instead"). Every letter now says its name by default, short vowels included, while catching and in the finished-word review. The whole word is still spoken afterwards.
- Older saved settings and setups move over once when loaded. Kept as they are: effects-only, any choice of sounds made after this change, and settings that hold teacher-recorded sounds.
- The five approved short-vowel recordings stay in the build and can be turned on in Teacher settings → Catch audio.
- Checks 132/132 (`implementation/2026-12-25-letter-names-checks.json`), including the new `check-letter-names.cjs`. Hub copy synced. Reviews against earlier fingerprints are stale. Not listened to on a real device. Not published.

## Piano review fixes — 2026-12-25 (coordinator note, Game Director role)
- Next student now locks the teacher login and closes the teacher area (PB-SP-11). Home link is `/`.
- Checks 148/148 (`implementation/2026-12-25-piano-review-fixes-checks.json`). Earlier review verdicts for this game are stale. Not published.
