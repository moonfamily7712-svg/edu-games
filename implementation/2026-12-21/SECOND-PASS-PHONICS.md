# Letter Catcher: second-pass phonics improvements

Date: 2026-12-21. Role: Game Developer with the recorded Learning Designer findings. User authorized continued local improvements. No source push, publication, network media download, paid service, generated pronunciation or purported educator certification occurred.

## Changes

- Removed synthetic consonant syllables such as buh/kuh/duh/tuh. When no checked phoneme recording exists, the game explicitly uses letter names and whole-word support; it does not present those as isolated consonant sounds.
- Preserved bundled short-vowel recordings for CVC/short-vowel practice. Unsupported or failed sound clips fall back to safe spelling support. Other word groups do not receive misleading short-vowel sounds automatically.
- Added an adult sound library in Teacher settings. Teachers select a written unit (such as sh, ai, igh or a_e), upload a supported local audio file or record a maximum ten-second clip, preview it, attest they checked its pronunciation, and save it. Word-specific recordings are the default, so ea in bread need not share the model for ea in sea. A general-pattern override remains available for teacher choice.
- Checked word-specific sound recordings take precedence over general ones. Contiguous digraph/vowel-team and selected split-vowel-group mappings associate a clip with all the relevant written letters. Live collecting plays a recorded grouped unit only when its letters are complete; the final supported breakdown uses grouped units. Unrecorded spelling patterns use letter names, not invented phonemes.
- Recordings require a supported data:audio MIME type, teacher-reviewed flag, size bound, up to80records and a bounded total library. Remote media URLs and unreviewed entries are rejected. The teacher can delete one sound or all uploaded media. Sound selections are preserved in local saved setups without sharing mutable recording maps between presets.
- Microphone tracks stop on stop, timeout, modal close or settings replacement. Pending permission completion checks whether the editor is still active; failed playback/storage keeps gameplay usable and reports the limitation honestly.
- Fixed an integration omission: Catcher HTML originally has no explicit head tag, so the earlier head-string insertion had not actually loaded the speech privacy guard. The guard is now explicitly loaded before audio-player.js in both distributions. No automatic remote voice fallback is allowed when a local voice is unavailable.

The student controls remain unchanged: guided/free falling modes, all26eligible falling letters with target bias, untimed spelling, word lists and PC/touch controls are preserved. No real-name prompt was reintroduced. Teacher controls describe sound/word support rather than implementation jargon in the child flow.

## Verification

From the standalone checkout:

- node check-rounds.cjs — PASS: eight rounds, hung speech/audio recovery, isolated callbacks, alphabet waves and duplicate checks.
- node check-improvements.cjs — PASS: denied session storage, untimed mode lifecycle, fictional titles and exact full-distribution parity.
- node check-phonics.cjs — PASS: actual audio module vowel clips; all consonants use names without schwa; contextual sh and a_e recordings; correct grouped indices; invalid/unreviewed media rejected; failed clips and absent local voice recover; and actual teacher upload→unchecked rejection→checked save→delete handler lifecycle.
- node --check dist/app.js and node --check dist/audio-player.js — PASS.

The maintained standalone and homepage distributions contain the same18files, byte-identical after synchronization. Changed source/test hashes are in SECOND-PASS-PHONICS-HASHES.json. Earlier implementation/audit fingerprints remain historical; they are not a current release verdict.

## Limits and next owner

These are source/app-VM checks, not actual microphone, browser audio, physical-device or educator pronunciation tests. The library enables teachers to provide and attest models; it does not automatically verify phonetic quality or make a new complete consonant recording set. Written pattern segmentation is conservative support, not a universal English pronunciation parser. Word-specific recordings should be used for irregular words and accent-dependent variants. Existing bundled vowel audio licensing remains the prior CC-BY-SA-versus-studio-allowlist policy question; this pass did not silently resolve or remove it.

Next: coordinating QA reruns the integrated suite and records new hashes; adult/educator checks real recordings and Android/iOS playback before any release approval.

## Independent QA follow-up resolved

- Single-sound and delete-all media actions now explicitly report when removal applies only to the current tab and persisted deletion could not be confirmed. A denied/quota save cannot claim the old saved recording is gone; it may return on reload.
- Upload completion and the pending-clip setter now check cancellation, whether the modal remains open, and an editor-generation token. Delayed uploads from a closed or replaced teacher editor cannot populate or change the new editor.
- Actual-handler VM regressions cover denied writes for both deletion controls and delayed FileReader completion after close/reopen, with no new editor mutation or accidental save. All three Catcher scripts and app syntax checks pass after these fixes; the full18file distribution was resynchronized byte-identically.
