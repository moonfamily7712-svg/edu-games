# Sentence Bridge improvements

Date: 2026-12-21. Implementation only; no publication, push, release PASS or independent review claimed. Inputs: AGENTS.md, studio/POLICY.md, Game Developer definition, and the existing learning/content/accessibility/privacy audit reports. Baseline standalone commit: fa4794e887300edcc172dd6fbc0d42976b2a8bd0. Updated dist fingerprints: sentence-bridge-hashes.json.

## Changes

- **Pending translation review (LA-02/LD-SB-01):** Advanced unmatched translations now have an explicit `needs-review` status. They do not add a wrong answer or denominator to aggregate accuracy. Placement recommendations wait for unresolved answers instead of assigning a lower level. Practice recommendations use at least four independently completed, evaluated answers, excluding explicit hint/word-bank button use. All-pending/zero-evaluated work cannot auto-advance.
- **Current-session teacher adjudication:** Teacher Settings lists pending English, submitted Korean and model answer. Accept/reject updates that exact result and aggregate counts once; a repeated click cannot double-count. If results are already displayed, the summary/recommendation is refreshed. An explicit checkbox can add an accepted variant to the local answer bank for future practice. This is a teacher workflow, not a secure authentication boundary; no account or remote service added. Pending raw answers live only in the current session, and the UI explains they disappear after the session/window closes.
- **Targeted content (CW-002/003):** Added eight authored sets of same-vocabulary subject/tense/negation/ability contrasts. A wrong authored choice gets its own explanation. Other choices prioritize related English vocabulary over unrelated rows. Gap alternatives prioritize corresponding chunks of related sentences before fallback chunks. Hints distinguish can/will/past/because/before and subject identity while preserving custom teacher hint strings. This is a meaningful improvement, not a claim that all 84 rows now have manually authored distractors or unique hints.
- **Anonymous slots (SP-01):** Replaced the free-text real-name prompt with a numbered explorer selector. Existing valid aggregate profiles are migrated to anonymous keys; the original named keys/lastName are removed on save. Levels, lengths and counts remain. A selected-slot deletion and all-progress deletion keep the teacher content bank intact.
- **Export/restore controls:** Default export contains only configuration/content, with no profiles/decks. A separately labelled action exports anonymous progress. Import is content-only unless the adult explicitly selects progress restoration; imported legacy names are anonymized. The progress-restore checkbox explains that it replaces current slot records.
- **Persistence honesty (DEV-005):** Settings no longer announce saved when browser persistence fails. They explicitly say the current-session changes applied but could not be saved, and direct the teacher to content export.
- **Accessibility (A11Y-05/07/08):** Each question/results heading receives a predictable focus target. Required-input errors use a persistent live region and focus the missing control. Secondary instructional text is darker; CSS source contrast of #4b6251 on #fffdf8 calculates 6.53:1. This is a source-pair calculation, not a full rendered audit.
- **Speech privacy (SP-03):** English read-aloud only uses voices the browser marks `localService===true`. If none is available, it explains that text practice remains available rather than choosing an unknown remote voice. No network answer judging added.
- Full six-file standalone distribution copied to the hub's dist/sentence-bridge directory and byte parity verified. Existing Site identities and both repositories' hosting files are unchanged.

## Tests actually run

From games/sentence-bridge/.sites-checkout:

1. `node --check dist/engine.js` and `node --check dist/app.js` — pass.
2. `node check-game.cjs` — pass; existing expected profile key intentionally changed from a real-name key to explorer-1.
3. `node check-korean-review.cjs` — pass; all 84 reviewed pairs, migrations and teacher-edited source behavior retained.
4. `node check-improvements.cjs` — pass. Exercises real app code in existing VM DOM harness: pending excluded, accept/reject/double-click counts, current accepted variant, placement pending, all-pending nonpromotion, real-name migration preserving aggregate progress, content-only export, quota-denied save feedback, deletion controls, authored choices, targeted hints and required-input live path.
5. Byte comparison of every standalone dist file to its hub counterpart — pass.

No browser, physical device, Korean IME, real speech voice, screen reader or measured load timing was run by this worker. The lightweight harness does not prove those behaviors. No claim of complete Korean semantic matching is made: unlisted valid translations still need the explicit human review, which is now fairly represented. Parent owns further integration/review.

## Files and handoff

Standalone modified dist/app.js, engine.js, bank.json, index.html, style.css, check-game.cjs; added check-improvements.cjs. Synced six dist files into homepage bundle. No global font/asset edits or other games touched. Current checkouts intentionally uncommitted for owner review. All original audit reports remain historical and unchanged.
