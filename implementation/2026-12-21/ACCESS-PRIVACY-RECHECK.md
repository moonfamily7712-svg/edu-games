FAIL — release clearance remains incomplete; targeted source fixes verified.

# Accessibility and privacy implementation recheck

Reviewer: independent post-change reviewer. Date: 2026-12-21. Scope: current seven games, homepage, both bundled/standalone implementations, shared speech guard and implementation handoffs. This is a static post-change review with one focused executable speech test; it is not a real screen-reader, browser-network, physical-device, legal or full WCAG certification. No production files were edited by this reviewer.

## Evidence and snapshot

Read AGENTS.md, studio/POLICY.md, the Accessibility Reviewer and Safety & Privacy Reviewer definitions, and the six game implementation handoffs in this folder. Source hashes are in `access-privacy-source-hashes.json`. They supersede the old audit hashes only for this review's exact snapshot; changed files need renewed checks. Prior audit findings are retained rather than silently relabelled PASS.

Executed `node implementation/2026-12-21/check-speech-safety.cjs`: PASS. It runs the actual deployed guard in a VM, checks local voice filtering, a remote preferred voice being replaced with an available same-language local voice, and unavailable-language read-aloud returning text/error rather than calling the native remote speech function. This does not test the browser/OS's accuracy in reporting localService or intercept native speech network traffic.

Static scan found zero Google Fonts references across deployed HTML/CSS/JS. Six deployed `speech-safety.js` copies share SHA-256 `6946cfe7bd977bed8b686d3bc4f69c92c2e60caff34d0d0b451542314b915b57`. They are loaded before the game scripts. Sentence Bridge separately filters `localService===true` and has no automatic remote fallback. Catcher's 18-file distribution and Bridge's six-file distribution are byte-identical to their maintained standalone counterparts at this snapshot.

## Verified implementation improvements

| Surface | Source checks |
|---|---|
| Shared read-aloud/privacy | Only browser-marked on-device voices reach native speak; missing language shows an accessible notice and signals the utterance error callback. No new remote answer service/analytics integration was introduced by these changes. External cosmetic font requests were removed. |
| Letter Catcher | Untimed spelling uses semantic letter buttons and live target/selection/count instructions instead of requiring canvas catching, drag or rapid response. Existing falling modes remain. Student identity is a fictional title selector, not a real-name field. Teacher local-media notices and deletion controls are present. |
| Piano | Named note/chord text complements the canvas/glow. Pause suspends holds without grading input teardown; resume waits for re-press. Native focused-button Space is protected. Overlay focus/inert handling and calm practice are present. Source regression results are attributed to Developer/QA, not claimed as this reviewer's independent browser proof. |
| Word Garden | Focus destinations are explicit after slot and question replacement; feedback is live. Concept filters are independent of sentence length. Practice recap distinguishes help/retries from first-attempt work. |
| Sentence Bridge | Pending advanced answers remain outside incorrect totals; teacher adjudication updates the current record once. Anonymous-slot migration deletes old named keys in saved state; exports separate content from deliberate anonymous progress backup. Required-input errors are live, result/question focus targets exist, and instructional text contrast was strengthened. |
| Story Builder | Common article cases have explicit sound-aware support; story/revision focus is deliberate and helper text darker. Local drafts preserve work; prompts request fictional names. Open-input creation remains locally stored creative text, so it must not be described as impossible for personal content to be typed. |
| Mystery Rescue | Focused clue-based reveal tasks and explicitly selectable mixed review coexist. A text-clue alternative remains available in zoom-only mode. First-try, helped and legacy-unknown results are separated rather than overstating mastery. Typing saves are debounced with page-exit flush. |
| Homepage/artwork | Maintained bundled routes now have parity. WebP conversion preserves atlas dimensions and keeps original authoring files outside dist. These improvements reduce shipped bytes but do not prove measured phone load times. |

## Remaining release conditions

1. **Accessibility equivalents:** MathQuest descriptions/tables improve access, but complete equivalent nonvisual interaction for every transformation/protractor/visual measurement exercise remains unverified/incomplete. Do not mark full accessibility PASS on source changes alone. Keep exact unknown values masked in future text alternatives.
2. **Actual assistive/device testing:** Main must verify native keyboard activation, focus order/restoration, inert overlays, live-announcement frequency, mobile reflow/zoom, real touch/multitouch, reduced motion and screen-reader journeys. A VM focus stub is not an operating-system screen reader.
3. **Read-aloud availability:** Restricting speech to local voices improves privacy but means devices without an installed matching voice use text. Under-reading-age learners may need adult guidance or separately reviewed bundled narration. Do not claim universal reading-free independent use. Browser localService metadata is an engineering signal, not certification of OS-wide privacy.
4. **Media/content and licenses:** Teacher-only uploads/recordings and creative text remain existing explicitly preserved features. They are local in the reviewed app paths; hosting logs and OS behavior are not established here. Catcher's credited CC-BY-SA audio remains outside the studio's stated CC0/CC-BY/self-made allowlist until the owner resolves that policy/licensing choice. This is not a finding that its open license is illegal. Complete missing original/generated asset provenance before release clearance.
5. **Hosting and network evidence:** No new sender was found in the reviewed implementation paths, but runtime request tracing, host IP/log retention, deployment headers and privacy notices remain outside this static check. A statement such as "nothing ever leaves the device" still needs infrastructure evidence. No legal compliance opinion or fresh legal release review is supplied.
6. **Owner review:** No publication, accepted safety risk, release approval or child-learning result is inferred. The actual owner playtest and approval gate remains separate from these local changes.

## Handoff

The targeted source fixes are ready for main-coordinator browser checks and QA's final integrated regression run. No newly introduced source-confirmed privacy or accessibility defect was found in this bounded recheck. That conclusion is limited by the tests above; it is not a whole-site PASS. Game Director should retain unresolved conditions and update the final fingerprint after any subsequent fixes.
