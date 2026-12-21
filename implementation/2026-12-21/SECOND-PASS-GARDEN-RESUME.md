# Garden saved-game recovery and privacy loader

Date: 2026-12-21. Implemented locally under the owner's request to continue making improvements. No publication, source push, new dependency, camera/microphone feature or external data sink.

## Implemented

- Added optional **Remember this game on this device**, **Resume saved game**, **Start fresh** (the existing adventure/practice starts) and confirmed **Clear saved progress** controls in the student mode menu. Remembering is off until selected. Starting fresh explicitly confirms replacement when a remembered checkpoint exists. Teacher banks, settings and images use their existing separate storage keys and are not cleared.
- Checkpoints cover the current Garden room, selected vocabulary, seals/key, spelling boxes, locked/given letters, attempts and extra-help flag. The current continuous-practice question, chosen skill mix, remaining queue, question count, first-attempt/help results, used hints and disabled wrong alternatives are retained. Completed-but-uncollected questions resume without counting the result twice. The last 20 vocabulary draws retain enough context for the current practice nonrepeat behavior.
- Stored vocabulary/question IDs are mapped back to the current trusted lesson. Exact current vocabulary/bank/options/support signatures invalidate checkpoints after relevant teacher edits. The schema validates flags, ranges, source choices, spelling locks, success/attempt evidence, skill selections and practice counts before restoring. No stored HTML or executable content is rendered. Corrupt/stale checkpoints are not applied or silently overwritten.
- Writes are debounced to 300 ms and flush on page exit/backgrounding. The active lesson signature is cached while its source arrays/options are unchanged and recomputed explicitly on restore. Optional storage failure leaves the game playable and offers in-tab checkpoint recovery, with an honest warning that this is not persistent.
- Failed deletion keeps the saved checkpoint/retry control visible and explicitly says deletion could not be confirmed. Both Clear and turning remembering off preserve that warning even after menu refresh. Reloading after a denied remove retains the old checkpoint; the UI does not claim it was deleted.
- The retained default wording in one existential-There example now correctly explains the **frog beside the pond**, instead of referring to a bird in a tree.
- Corrected a real integration gap: the legacy Garden document had no explicit `<head>` tag, so the earlier automated insertion had missed its speech guard. `speech-safety.js` now loads **exactly once as the first actual script**, before any game scripts. The shared guard remains unchanged.

## Files

- `dist/assets/session-resume.js`: checkpoint UI, schema validation, trusted-source reconstruction and safe storage lifecycle.
- `dist/index.html`: controls, source ordering, restored-session narrator suppression, focused content correction.
- `check-session-resume.cjs`: actual full-app VM regression.

SHA-256 values are in `implementation/2026-12-21/garden-resume-hashes.json`. This adds to the earlier Garden improvements; it does not overwrite the original audit conclusions.

## Verification

The new full-app regression passes: opt-in only; spelling refresh retaining word/attempts/help; current grammar alternatives and hints; exact randomized compound choices; completed-but-uncollected answers without duplicate evidence; room/seal/key visual reconstruction; stale lesson and corrupt choice rejection before state application; denied read/write in-memory recovery; Clear and stop-remember denied-remove handlers; reload after deletion failure; teacher-settings preservation; and first-script guard ordering.

The complete current Garden check run is recorded in `garden-resume-results.json`. Those are executable app/source VM tests, not actual mobile, screen-reader or browser storage-policy tests. The parent owns any subsequent browser checks and final integrated suite.

## Limits and next owner

Remembering applies only to this device/browser origin. It is an optional checkpoint, not a child account, cross-device synchronization or a mastery certificate. A blocked browser storage write cannot survive closing the tab; a failed delete requires retry or browser site-data controls. Relevant teacher changes intentionally require a fresh game rather than guessing how to migrate partially solved material. Narrative/discovery modal position, audio playback and transient animations resume at the underlying room/question rather than at an exact spoken/animation frame. Manual changes to browser storage are not authenticated learning records.

No complete accessibility conformance, hardware/device coverage or child learning gains are claimed. Parent/QA should refresh the final source fingerprint and review the new controls with keyboard and assistive technology before release clearance.
