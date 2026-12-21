# Claude continuation pass — 2026-12-21

Started from `Games_Claude_Handoff.zip` (imported unchanged into the repo, commit "Import Games Claude handoff snapshot"). Nothing was published, deployed, purchased, or sent to any outside service.

## Baseline
`python3 studio/check_games.py --output implementation/claude-start-checks.json` → **90/90 PASS** (33 regression, 55 syntax, 2 integration), matching the handoff. Bundled Letter Catcher and Sentence Bridge were byte-identical to their standalone dists.

## Independent reviews (separate specialist agents, code + Node VM repros)
| Review | Report | Verdict at review time |
|---|---|---|
| QA (Garden resume, Catcher phonics/library) | reviews/qa.md | FAIL: 6 Major, 9 Minor, 1 Polish |
| Accessibility (MathQuest described tasks; Garden/Story UI) | reviews/accessibility.md | FAIL: 5 Major (2 were false "Secure" mastery claims) |
| Safety & privacy (Story privacy, Catcher mic/media, network scan) | reviews/safety-privacy.md | FAIL: 1 Blocker (old word recorder left mic on after settings closed and auto-saved) |

Network scan: no third-party scripts, fonts, analytics, beacons or sockets in any dist; only same-origin `bank.json` fetches.

## Fixes (Game Developer agents; details per finding ID in fixes/*.md)
- **Letter Catcher** (fixes/letter-catcher.md): Blocker SP-C-04 fixed (one shared recorder; mic stops on stop/timeout/close/redraw/late permission; preview → "I checked it" → save). Double-tap guard, media validation on load/preset/upload, DOM-built images, setups deep-copied and older setups keep current library, delete-all also strips saved setups, split-vowel word recordings work in all sets, MIME normalisation, grouping exception table (going, doing, being, does, away, eye), unplayable patterns refused. New `check-review-fixes.cjs`. Hub copy re-synced byte-identical.
- **MathQuest** (fixes/mathquest.md): switching representation no longer wipes hint/retry state; hints recorded so helped answers never count as independent; described-route answers stored per question and reported separately from "Secure"; clock answer marker only after a recorded hint; single persistent live region with short announcements; focus/scroll fixes; bilingual names; contrast fixes. Also fixed a pre-existing broken CSS line (leftover Google Fonts import) that discarded the whole `:root` colour block — buttons had near-invisible text — and 360px overflow. Older saves load as legacy evidence. New `mathquest-described-fixes.test.cjs`.
- **Word Garden** (fixes/garden-story.md): paused practice question always rebuilt; helped answers stay helped across reopen; no silent overwrite after teacher Save; remember-off deletes the preference; strict validation with rollback; in-page accessible confirm dialog replaces `confirm()` (child no longer locked out where dialogs are blocked); focus fixes. New `check-resume-review-fixes.cjs`.
- **Story Builder** (fixes/garden-story.md): Clear all drafts can no longer be undone by another tab or back/forward-cache page (clear counter + storage/pageshow reload; saves only current draft); "made-up names"; honest single-draft clear wording; persistent status line; dialog stays open; voice list rebuilt only on change. New `tests/review-fixes.test.cjs`.
- **Coordinator browser sweep fixes:** Story sidebar overflowed by 22px at 200% zoom (683px) → `.layout>*{min-width:0}`. Garden "Remember this game" checkbox was 13×13px → 24×24px.

## Final checks
`python3 studio/check_games.py --output implementation/2026-12-21-claude/checks-final.json` → **94/94 PASS** (4 new regression suites). `diff -rq` standalone vs hub: Letter Catcher and Sentence Bridge identical.

## Browser testing done (headless Chromium via Playwright, local HTTP servers)
Script/results: browser/sweep.cjs, sweep.json, split.cjs, split-results.txt, plus the developers' smoke scripts in fixes/.
- All 8 routes (hub, MathQuest, Piano, Mystery Rescue, hub Letter Catcher, hub Sentence Bridge, Garden, Story) × phone 360×740 touch, landscape 740×360, tablet 768×1024, desktop 1366×768, 200%-zoom equivalent 683×384: no page errors, no console errors, no external requests, no horizontal overflow (after the Story fix), every focused element among the first ~25 Tab stops has a visible focus style, no focus target under 24px except an inline text link in the Catcher header (inline-link exception).
- Storage denied (localStorage/sessionStorage throw): all 8 routes load and first buttons work without errors.
- Speech synthesis absent: all 8 routes load without errors.
- Developers additionally ran: Catcher fake-microphone flow on standalone and hub routes; Garden resume/confirm and sandboxed-iframe (blocked `confirm()`); Story two-tab clear; MathQuest at 360 and 1280 widths.

## Not tested (blocks release readiness; do not treat as passed)
Real Android/iPhone/iPad hardware; Firefox and Safari/WebKit (including their recording MIME types); real screen readers (NVDA, VoiceOver, TalkBack) in English and Korean; real multitouch; real microphone indicators; true browser zoom (only viewport-equivalent); hosting/server logs; speech network behaviour of "on-device" voices; teacher pronunciation check; child playtests.

## Owner decisions needed (recorded, not decided)
1. **SP-C-05 / SP-C-02:** whoever opens Teacher first in Letter Catcher creates the PIN; Story teacher settings have no adult gate at all, and expose avatar upload (may offer "Take photo"). Options: add a parent-gate challenge, remove uploads/mic, or accept in writing.
2. **SP-C-03b:** Story drafts reappear for the next child on a shared device and never expire — add "Continue / Start new" or a teacher toggle?
3. **A11Y-C-04 / C-05 evidence policy:** described-route answers are now kept out of "Secure"; the clock marker now only shows after a hint. Educator/Learning Analyst should confirm (the described protractor task is easier than the visual one).
4. **SP-C-10:** CC-BY-SA vowel audio vs the CC0/CC-BY allowlist — still open (NEEDS LEGAL REVIEW / owner policy).

## Next steps
1. Re-run the three reviews against the new fingerprints (all earlier verdicts are stale) and close findings with evidence.
2. Real-device + Firefox/Safari + screen-reader pass using the checklist above.
3. Learning Analyst on the evidence-policy changes; teacher pronunciation check of grouping and recordings.
4. Owner decisions 1–4, then owner playtest and explicit release approval for an exact build.
