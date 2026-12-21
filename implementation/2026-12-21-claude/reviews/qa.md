VERDICT: FAIL (0 blockers, 6 major, 9 minor, 1 polish)

# Independent QA: Garden resume and Letter Catcher phonics/sound library (Claude pass)

Date: 2026-12-21. Role: QA Tester (code review plus Node VM reproductions). Scope: the two unpublished second-pass changes only. No production file under `games/` was edited. No installs, no network.

The verdict covers only these two changes on the fingerprints below. It is not a release verdict for either game. No browser, device, microphone, or assistive-technology test was run (see Coverage).

## Inputs (SHA-256)

| File | SHA-256 |
|---|---|
| games/little-word-garden/.sites-checkout/dist/assets/session-resume.js | 156f950c1db0cb64f17251e0730426ca3a86dc84fc6986a1b6b0bfcdcb17231a |
| games/little-word-garden/.sites-checkout/dist/index.html | 8cc5b4d4bf67cc6b9d120a5dc539b5d61afd51ccc0cc18078781e755250d81c3 |
| games/little-word-garden/.sites-checkout/dist/assets/continuous-practice.js | 63a3b91ef8a42dccc40b34394bbd907c7ddb55ad50b08649c396a5a21f00858b |
| games/little-word-garden/.sites-checkout/dist/assets/skill-menu.js | be2c5ec18708cfaa488e4c89e4d37cc7c3d47225929872abe503d4b023b2ac1c |
| games/little-word-garden/.sites-checkout/check-session-resume.cjs | bcd51480f42b1956848523e810bf499954008d40cff760a6a0c8c0ec4d20df14 |
| games/little-word-garden/.sites-checkout/check-skill-options.cjs | 277c7a5b5606bd84ad8f82f3e61a8a7e699a7ffc0d0a34d4b19c72f98b3342ee |
| games/little-letter-catcher/.sites-checkout/dist/app.js | ac41f6c17767bf79b3d05153b356bfc6b999d9e1246fbc01ff93bd6f0b581950 |
| games/little-letter-catcher/.sites-checkout/dist/audio-player.js | 18e0b0aecd0838f44104f7e814b9950f982302efaaaddde33bdff0491dad69e3 |
| games/little-letter-catcher/.sites-checkout/dist/word-lists.js | a27cedf22a83d02c00b6eee2a20b1ea33c7cadc27fead5f39cc2b961647301ba |
| games/little-letter-catcher/.sites-checkout/check-phonics.cjs | b6fe949ad23a4f39fa4068899cea1a6a801004b3866d2dc9cb6934f1feff5dca |
| games/little-letter-catcher/.sites-checkout/check-rounds.cjs | 15d9aa439edf6d5460860f0bbf29ed5a80925f74ccfb541630e402ec4b1648f4 |
| implementation/2026-12-21/SECOND-PASS-GARDEN-RESUME.md | 1428902efea6bb7133e429a3dd9f7a197dd16cbbbee85eb7034194ac40a5da92 |
| implementation/2026-12-21/SECOND-PASS-PHONICS.md | f3f7181d76c6dfe741431e30abde4b3c99530c1a17bc8c05a65ed206cf6c1f19 |

I confirmed that the bundled hub copy `games/moons-game-corner/.sites-checkout/dist/letter-catcher/` matches the standalone Catcher dist byte for byte (`diff -rq`: no differences). The Catcher findings therefore apply to both routes.

## Reproduction scripts (re-runnable, read-only against the checkouts)

| Script | SHA-256 | Run |
|---|---|---|
| implementation/2026-12-21-claude/qa/garden-harness.cjs | 3302081bcefe86948dc719c21b4c4b9acaf56722e7777a89bdbc113774195242 | helper (same full-app VM as check-session-resume.cjs) |
| implementation/2026-12-21-claude/qa/garden-repro.cjs | e5298443809355100d60c5dd9f2b6045cb48993aef6a8576d3f8bfd14150d967 | `node implementation/2026-12-21-claude/qa/garden-repro.cjs` |
| implementation/2026-12-21-claude/qa/catcher-repro.cjs | e03fbbd36b46f04f39ea00f407a251601d8030c0fdd7781f17881c4e4f819861 | `node implementation/2026-12-21-claude/qa/catcher-repro.cjs` |

Each script prints `REPRODUCED <ID>` or `not reproduced <ID>` along with the observed values. All runs used Node v22.23.5. `garden-inline-readable.txt` and `catcher-app-readable.txt` in the same folder are reformatted copies of the code, kept only for reading. The shipped regressions `check-session-resume.cjs` and `check-phonics.cjs` both still pass on these fingerprints.

Line numbers below refer to the actual files. These files have very long lines, so each reference also names the function or handler.

## Findings: Little Word Garden resume

### QA-C-01 (Major): Paused practice question lost on reload; reopening it records a helped answer as "independent"
- Where: `assets/session-resume.js:12` (`kind()` returns `null` once no dialog is open), `:63-73` (`restore()` rebuilds a question only when `dialog==='question'`). Also `assets/continuous-practice.js:23` (`resumePractice` re-shows a dialog without rebuilding it) and `index.html:66` (`openQuestion` resets `qAttempts=0; qUsedHint=false`).
- Steps: turn on Remember, then start Skill Practice (Tricky words, 5 questions). Choose a wrong answer and press Hint. Press ✕ on the question, which pauses and opens the mode menu, then press ✕ on the mode menu. The next debounced save stores `dialog:null` with `question.attempts=1, usedHint=true`. Reload and press Resume saved game.
- Expected: the same question reopens with its wrong choice disabled and the hint flag kept. The result can never be recorded as independent.
- Actual (script QA-C-01): after restore, `questionDialog.open=false` and there are 0 choices. "Resume practice in this tab" is visible and opens an empty question dialog with `qAttempts=0` and `qUsedHint=false`, so the child is stuck. If the child instead taps the Tricky-words object in the scene and answers, the result is `{"skill":3,"independent":true,"attempts":1,"hint":false}` (QA-C-01b). The same loss of the help flag also happens without any reload (QA-C-01c: pause, close the menu, tap the object, answer, `independent:true`, same question). Practice evidence then overstates independent success.
- Suggested fix: in practice mode, treat the current question as paused whenever `practiceSession` is active and not done. Make `kind()` return the practice skill's dialog type instead of `null`, and make `restore()` always rebuild the current practice item. Make `resumePractice` call the restore/rebuild path. In practice mode, either block the scene's challenge objects or route them to the current practice item, and keep `qAttempts`/`qUsedHint` when the same `roomQuestions` row is reopened. Add a regression for the pause, close-menu, reload sequence.

### QA-C-02 (Minor): Saving teacher settings silently overwrites the student's saved game
- Where: `index.html:93` (teacher `$('save').onclick` always calls `newAdventure()`), `assets/session-resume.js:78` (the `newAdventure` wrapper sets `started=true; save()`), and `:82` (`modeTeacher` saves and then sets `started=false`).
- Steps: turn on Remember, play to room 3 with a seal, then open Teacher settings from the mode menu and press Save without changing anything.
- Expected: either the checkpoint is kept, since the signature is unchanged and only appearance or voice changed, or the teacher is warned that saving starts a new game and replaces the saved one.
- Actual (QA-C-02): the checkpoint goes from `room=2, seals[1]=true` to `room=0, seals[1]=false`, with 0 confirm prompts. The design note says only *relevant* teacher changes require a fresh game.
- Suggested fix: do not auto-save after a teacher-initiated `newAdventure` while `started` is false. Alternatively, ask for confirmation before replacing an existing checkpoint, as `beginMode` does.

### QA-C-03 (Minor): Turning remembering off is not persisted when the preference write fails, and the UI reports normal state
- Where: `assets/session-resume.js:50` and `:84` (`localStorage.setItem(PREF,'false')` failure only sets `storageWorks=false`), and `:51` (a successful `removeItem` then resets `storageWorks=true`, which hides the failure).
- Steps: make `setItem` throw only for `little-word-garden-session-v1-enabled` (for example, storage is near quota, where `'true'`→`'false'` grows the value by one character). `removeItem` still works. Untick Remember, or press Clear saved progress, then reload.
- Expected: the opt-out persists, or the UI says it could not be saved.
- Actual (QA-C-03/03b): the stored preference stays `"true"` and the note reads the normal "Optionally keep…" text. After reload `rememberGarden.checked=true`, and the next game is saved automatically again without the user opting in.
- Suggested fix: persist opt-out with `localStorage.removeItem(PREF)`, since the default is off and removal cannot hit quota. Track the preference-write result separately and show an explicit warning if it fails.

### QA-C-04 (Polish): Restored practice item loses its practice labels
- Where: `assets/session-resume.js:65-73`, compared with `continuous-practice.js:10` (`showPracticeQuestion` sets `finishQuestion`/`claim` text to "Next question" and creates `practiceProgress*`).
- Actual (QA-C-04/04b): before reload the button reads "Next question" and the status reads "Question 1 of 5 · Tricky words". After restore, the label is not set, so in the browser the HTML default "Collect this seal" or "🗝️ Take the key" appears, and no progress status element exists. The VM shows `undefined` because the harness has no default text.
- Suggested fix: after restoring a practice item, apply the same label and progress code as `showPracticeQuestion`. Factor it into a shared helper.

### QA-C-05 (Minor): A checkpoint that passes `validate()` but fails in `restore()` is half-applied, and its failure message is overwritten
- Where: `assets/session-resume.js:60-62` (state is mutated before the choice check at `:68` can throw), `:75` (the catch sets `note`, then calls `openModeMenu()`), and `:80` (the wrapper's `menu(); refresh()` replaces the note).
- Steps (QA-C-05): take a saved practice checkpoint and edit it so it stays schema-valid, with `skill=4` and `skills=[3,4]` while the open question is type 3. `validate()` does not check that `question.type` equals the practice skill. Reload and press Resume.
- Actual: `validate` accepts the checkpoint and `restore` returns `false`, but the state has changed from `{"playMode":"adventure","practice":false}` to `{"playMode":"practice","practice":true,"practiceSkill":4}`. The note shows "A game is saved on this device. Resume it…" and Resume stays visible, so the child can retry in a loop. This contradicts the claim that corrupt checkpoints are "not applied".
- Suggested fix: in `validate()`, require `s.question.type===s.skill` for practice question dialogs. Build the restored state in local variables and commit only after every check passes, or snapshot and roll back in the catch. Set the failure note after `openModeMenu()` (or pass it in) so `refresh()` cannot overwrite it, and hide Resume for that checkpoint.

### QA-C-07 (Minor): An unsaved toggle of the teacher "Give some letters" checkbox invalidates the checkpoint
- Where: `assets/session-resume.js:11` (the signature reads the live `$('support').checked`). The backup-import review path also sets this checkbox before Save (`index.html`, `importFile` handler).
- Steps (QA-C-07): with a saved game, open Teacher settings, toggle "Give some letters in longer words", close without saving, and press Resume.
- Actual: `restore()` returns `false` with "The saved game does not match this lesson." The progress is lost unless the teacher toggles the checkbox back.
- Suggested fix: sign the saved/active support value instead of the draft checkbox, or revert the checkbox when the teacher dialog closes without saving. Note that live gameplay also reads the draft checkbox, which is an existing issue.

### Checked and not reproduced (Garden)
- Question and vocabulary ID collisions in the default banks: none found (QA-C-06 prints `{}`).
- Double-counted evidence when a completed but uncollected answer is resumed: not reproduced. The shipped test covers it and I confirmed by reading the code.
- Debounce and exit: `later()` runs in the capture phase, before the handler, and saves 300 ms after the state change. `pagehide`, `beforeunload` and `visibilitychange` flush immediately. Clear or stop-remember during a pending timer is safe because `save()` returns early when `!enabled`. No race reproduced.
- Denied `removeItem` messaging: honest, as the shipped test claims.
- Harness fidelity note (not a product bug): `skill-menu.js:10` queues `openModeMenu` with `queueMicrotask`. A browser runs it after that script, using the original function. The VM harness runs all microtasks after every script, using the wrapped versions. Browser startup ordering is therefore not exercised by the VM tests.

## Findings: Little Letter Catcher phonics and sound library

### QA-C-11 (Major): A double tap on "Record sound" leaves an orphaned live microphone stream
- Where: `app.js:171`, the `#recordSound` handler. `recorder?.state` is checked only before `await getUserMedia`. A second tap while the permission prompt is open starts a second request, and `stream`, `recorder` and `timer` are overwritten.
- Steps (QA-C-11): tap Record twice before permission resolves, resolve both, press Stop, close settings, and wait 11 s.
- Actual: 2 `getUserMedia` calls. The track stopped flags are `[false,true]` and the recorder states are `["recording","inactive"]`. The first microphone track and recorder are never stopped (no timer, no close handler) until the page unloads. This contradicts "Microphone tracks stop on stop, timeout, modal close".
- Suggested fix: set a `starting` flag (and disable the button) before `await`. Ignore taps while it is set, or, if a stream arrives while another is active, stop the new stream's tracks immediately. Keep each recorder, stream and timer in its own closure.

### QA-C-12 (Major): The word-pronunciation recorder keeps the microphone on after settings close, then auto-saves the clip
- Where: `app.js:183`, the `#recordAudio` handler (the older word-audio recorder, not covered by `stopSoundCapture`).
- Steps (QA-C-12): in Teacher settings choose word "cat", press "Record pronunciation", then close settings so play can resume.
- Actual: after close, `track stopped=false` and `recorder=recording`. Recording continues until the 10 s timer. The clip is then saved to `cfg.media.cat.audio` and persisted to `catcher-settings` with no preview or review step. In a classroom that 10 s can capture children's voices, which the policy prohibits by default and the UI warns against. The same double-tap orphan as QA-C-11 also applies here, because `stream`/`recorder` are module-level.
- Suggested fix: route this recorder through the same lifecycle as the sound library. Stop it on modal close or settings re-render (`stopSoundCapture`), discard the clip if the editor closed, and require preview plus an explicit save instead of auto-saving in `onstop`.

### QA-C-09 (Major): Word-specific split-vowel recordings play only when the word set is exactly that long-vowel list
- Where: `audio-player.js:21-22`. `parts()` infers `a_e`…`u_e` only when `group` matches `/^long-([aeiou])-e$/`. `app.js:34` (`soundOptions`) passes `cfg.group`.
- Steps (QA-C-09): save a reviewed word-specific `cake:a_e` recording, then blend "cake" under each selectable word set.
- Actual: the recording plays for `long-a-e` only. It does not play for `long-all` ("Long vowels · All groups"), `sight-nouns` (which contains "cake"), `sight-plus-nouns`, `everything` or `custom`. The UI says checked word-specific recordings take precedence, but in those sets the teacher's recording is silently unused.
- Suggested fix: when a word-specific `word:X_e` recording exists, apply that split for the word regardless of group. Also infer the split for `long-all` by testing membership in the constituent `long-*-e` lists, not by the group id.

### QA-C-15 (Major): Loading an older saved setup deletes the current sound library without warning
- Where: `app.js:180`, the `#loadPreset` handler: `cfg={...defaults,...p,pin:cfg.pin}; cfg.soundMedia=soundMap(cfg.soundMedia); persist()`.
- Steps (QA-C-15): settings hold a reviewed `ship:sh` recording, and a preset saved before the sound library existed has no `soundMedia` key. Load that preset.
- Actual: the sound library goes from `"ship:sh"` to empty and the persisted `soundMedia` is `{}`, with 0 confirmations. The teacher's checked recordings are gone for good, because older presets always lack the key. Word media (`media`) is lost the same way when an old preset lacks it.
- Suggested fix: when a preset has no `soundMedia` (or `media`) key, keep the current library. Only replace it when the preset explicitly contains one, and ask for confirmation before replacing a non-empty library.

### QA-C-13 (Major): Word media from storage or presets is never validated: remote URLs, unescaped markup, and any file type
- Where: `app.js:5` (`cfg` loaded as is; only `soundMedia` passes through `soundMap` at `:8`), `app.js:35` (`wordAudio` → `CatcherAudio.clip(cfg.media[w].audio)` → `new Audio(url)`), `app.js:50` (`picture()` puts `` `<img src="${media}"…>` `` into `innerHTML` unescaped), `app.js:180` (loadPreset), and `app.js:181-183` (`upload('#wordAudio')` checks only size ≤ 4 MB, not type).
- Actual (QA-C-13): a stored `media.cat.audio='https://example.invalid/track.mp3'` is passed to `new Audio()`, which would make a network request from the child's device. A stored picture value `x" onerror="…` becomes `<img src="x" onerror="…" class="avatar" alt="cat">` in the play screen, which is a stored-markup injection path. A 3 MB `text/html` file uploaded as a word recording is saved (`data:text/html;base64…`) and reported as "dog audio saved.". These require local storage or preset tampering, or the same-origin hub sharing storage, except the upload case. Still, they contradict "Remote media URLs … are rejected" for the Catcher's media as a whole.
- Suggested fix: validate `cfg.media` on load, on preset load and on upload. Audio must pass `CatcherAudio.validAudio`; pictures must match a strict `data:image/(png|jpeg|webp);base64,` pattern with a size cap; drop anything else. Build the `<img>` with `createElement` and `.src` (or escape the value) instead of template `innerHTML`.

### QA-C-08 (Minor): Greedy written-pattern grouping crosses morpheme or syllable boundaries in shipped words
- Where: `audio-player.js:15` (`units` list), `:25` (first match left to right).
- Actual (QA-C-08): `going` [sight-grade1] is split as `g·oi·ng`, and `does` [sight-grade2] as `d·oe·s`. With a teacher's *general* `oi` recording (a scope the UI offers), the blend of "going" plays the coin vowel (QA-C-08b). The same rule would group `ng` in custom words such as "danger"/"orange" and `ph`/`sh`/`th` across compounds (shepherd, mishap, anthill). Default word-specific scope limits the impact.
- Suggested fix: add a small exception table for shipped words (going, doing, does …), or make general recordings apply only to words in the list for which the teacher chose general scope. Display the segmentation in the editor so the teacher can confirm it.

### QA-C-10 (Minor): The sound library saves patterns that can never play, and reports success
- Where: `audio-player.js:17` (`validKey` accepts any 1–4 letters), `app.js:168` (`#saveSound`).
- Actual (QA-C-10): `car:ar`, `knee:kn`, `catch:tch` and `bird:ir` are each saved with "Checked sound saved for …", yet `parts()` never produces those units, so they are never played.
- Suggested fix: accept a word-specific key only if `parts(word, group)` (after the QA-C-09 fix) contains that unit, and accept general keys only from the supported unit list. Otherwise say the pattern is not used by the player. Alternatively, add the common r-controlled and consonant patterns to `units` deliberately, with tests.

### QA-C-14 (Minor): Saved setups share the live `media` object, and Reset does not clear word media
- Where: `app.js:180` (`presets[n]={...cfg,…}` is a shallow copy; only `soundMedia` is re-mapped) and `app.js:4-5` (`cfg={...defaults,…}` aliases `defaults.media` when storage has none; `saveMedia` at `:183` mutates it).
- Actual (QA-C-14): preset "Class A", saved before a cat recording was made, now contains it both in memory and in persisted `catcher-presets`. After Reset, `cfg.media.cat` is still present and `defaults.media` has been mutated (QA-C-14b).
- Suggested fix: deep-copy `media` and `listEdits` into presets, and clone `defaults` (for example, `structuredClone(defaults)`) whenever `cfg` is built.

### QA-C-16 (Minor, real-browser confirmation needed): Strict MIME patterns may reject valid recordings and uploads
- Where: `audio-player.js:16` (`validAudio`), and the `app.js:168` file-type regex.
- Fact (QA-C-16): `validAudio('data:audio/ogg; codecs=opus;base64,…')` is `false`, and `true` without the space. The upload type regex rejects `audio/x-m4a` and `audio/wave`.
- Not verified here: whether Firefox's `MediaRecorder.mimeType` (and therefore the Blob or data URL) includes that space, and which `File.type` values each OS reports for .m4a and .wav. If Firefox does include it, every Firefox recording would fail with "Choose a supported sound recording smaller than 500 KB." That should be confirmed in a real Firefox before release.
- Suggested fix: normalise the MIME type (strip parameters and whitespace) before matching, or build the data URL from a normalised type. Accept `audio/x-m4a`, `audio/aac` and `audio/wave` if they play on target devices.

### Checked and not reproduced (Catcher)
- Split-vowel indices inside the long lists (cake, delete, extreme, huge, athlete, white, phone): correct.
- Word-specific over general precedence for contiguous groups: correct (`recording()` tries `word:key` first).
- Unreviewed or invalid `soundMedia`, the 80-record cap and the 2.2 M-char total cap: enforced on load, save and preset.
- Microphone stop for a single recording on Stop, on timeout and on modal close (sound library only): correct.
- Delayed FileReader after close or re-render: isolated.
- Denied-write delete messaging: honest.

## Coverage matrix

| Area | Status |
|---|---|
| Node VM full-app harness (Garden), actual-handler harness (Catcher) | Run; Node v22.23.5 |
| Chromium / Firefox / WebKit | NOT TESTED: no browser run in this pass |
| Viewports 360×640, 768×1024, 1366×768, 1920×1080; orientation | NOT TESTED |
| Mouse / touch / keyboard-only | NOT TESTED in a browser; only VM `onclick` calls |
| Real microphone, MediaRecorder MIME types, audio playback | NOT TESTED (mocked) |
| Real storage quota / private mode / denied storage | Mocked only |
| Muted vs sound | Not exercised beyond code reading |
| 10-minute stability, memory, frame rate | NOT TESTED |
| Real Android / iPhone / tablet, screen reader | NOT TESTED |

All NOT TESTED rows are required coverage and block release readiness. Do not hide them under a PASS.

## Next owner
Game Developer fixes, in severity order: QA-C-01, -11, -12, -09, -15, -13, then the minors. Each fix needs a regression added to `check-session-resume.cjs` or `check-phonics.cjs`. QA re-runs both repro scripts on the new fingerprints and marks each ID Verified or Reopened. Real-browser checks follow (Chromium, Firefox for QA-C-16, WebKit).
