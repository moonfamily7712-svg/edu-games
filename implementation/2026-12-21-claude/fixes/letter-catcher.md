# Little Letter Catcher: fixes for QA-C-08..16 and SP-C-04, SP-C-06, SP-C-07

- Role: Game Developer (Claude). Date: 2026-12-21. No installs, no network, nothing published.
- Findings came from `implementation/2026-12-21-claude/reviews/qa.md` and `implementation/2026-12-21-claude/reviews/safety-privacy.md`. I have not edited those reviews. Verification and closure belong to QA and the Safety reviewer.
- Edited source:
  - `games/little-letter-catcher/.sites-checkout/dist/app.js`
  - `games/little-letter-catcher/.sites-checkout/dist/audio-player.js`
  - `index.html` is unchanged.
- New regression: `games/little-letter-catcher/.sites-checkout/check-review-fixes.cjs`. `studio/check_games.py` discovers it automatically through the `check-*.cjs` glob.
- The hub copy `games/moons-game-corner/.sites-checkout/dist/letter-catcher/` was replaced with the whole standalone dist. `diff -rq` reports no differences. `check-improvements.cjs` also asserts byte parity.
- No other game's files were touched.

## Fingerprints (SHA-256)

| File | Before | After |
|---|---|---|
| dist/app.js (both routes) | ac41f6c17767bf79b3d05153b356bfc6b999d9e1246fbc01ff93bd6f0b581950 | b5a25ccdc9bd206b05cad47fa338b76d88091344701656d09d9e9617443c30af |
| dist/audio-player.js (both routes) | 18e0b0aecd0838f44104f7e814b9950f982302efaaaddde33bdff0491dad69e3 | 178aacae7397daab5e5f139f7a2c1502b2d9dd0fa2258bdb6fc5c74eb55b3492 |
| check-review-fixes.cjs (new) | — | d3a04282b4a34e072284efdcb8ab390cb9ecfce4c54cfefc96201ef0da4943e8 |
| Catcher dist aggregate (check_games.py) | — | 23c7d0f7034feb5ede834c66eb82e18ff5e5147ea1c9c9853e7c2394eef93557 |

All earlier QA and safety reviews of the Catcher are stale against these fingerprints.

## Per finding

### SP-C-04 (Blocker) / QA-C-12 (Major): word "Record pronunciation" recorder
- **Change (app.js):**
  - New shared `createRecorder()` factory, used by both `#recordSound` and `#recordAudio`. Each recording keeps its stream and recorder in its own closure. Only one permission request can be pending, and the button is disabled while it waits.
  - Tracks stop on Stop, at the 10 s limit, and through `stopAllCapture()`.
  - `stopAllCapture()` runs on modal close. It is wired both through `modal.onclose` and through each editor's `close` listener, and it also runs at the start of every `settings()` re-render (Load, Reset, Save setup).
  - After `getUserMedia` resolves, the recorder checks the editor generation (`wordEditorEpoch` / `soundEditorEpoch`) and that the modal is still open. If either check fails, it stops the new tracks at once. `onstop` and `FileReader.onload` make the same check.
  - The word recorder now goes through a new `initWordMedia()` and never auto-saves. The flow is: clip ready, then "Preview word" plays the draft, then the adult ticks the new `#audioReviewed` checkbox ("…contains no child’s voice or identifying speech"), then clicks the new "Save checked pronunciation" button (`#saveAudio`).
  - The draft is tied to the word that was selected when it was made. Changing `#mediaWord` discards it.
  - Word audio passes `CatcherAudio.validAudio(data, 5.6M chars)` on upload, record and save (`wordAudioOK`), and on load (`mediaMap`).
- **Evidence:**
  - `check-review-fixes.cjs` covers: close during recording (track stopped, nothing saved, nothing persisted); a late permission grant after close (track stopped, no recorder created); a re-render during recording (track stopped); Stop does not auto-save; an unchecked clip is refused; a checked save stores the clip under the word chosen at record time; the 10 s limit stops the track.
  - The test fails against the old app.js (`CATCHER_APP_SOURCE=<old app.js>` fails at "mic track stops when settings close").
  - `node implementation/2026-12-21-claude/safety/catcher-mic-close.cjs` now prints, for `#recordAudio`: track live `[false]` after modal close; saved word audio after close `null`; permission resolved after close, track live `[false]`.
  - Real headless Chrome with a fake microphone, using `implementation/2026-12-21-claude/fixes/catcher-browser-smoke.cjs`. Both the standalone route and the hub `letter-catcher/` route, at 360×640 and 1366×768:
    - Escape during recording sets track `readyState` to `ended`, and `media` stays `{}`.
    - The save flow shows "ready", then the unchecked save is refused, then "hat audio saved."
    - All tracks end once settings close.
- **Not done:** the browser's own microphone indicator on Chrome/Android and Safari/iOS is not verified (no devices). SP-C-05, the first-run PIN gate, is out of my assignment and still open.

### QA-C-11 (Major): double tap on "Record sound"
- **Change (app.js):** `#recordSound` uses the same `createRecorder()`. A `starting` flag and a disabled button ignore repeat taps while permission is pending. A per-recording closure means no stream is overwritten.
- **Evidence:**
  - `check-review-fixes.cjs` runs this for both recorders: a double tap makes 1 `getUserMedia` call, the button is disabled while pending, and after Stop, close and 11 s every track is stopped.
  - In Chrome, a synchronous double `click()` gave `gumCalls: 1`.
  - The QA repro (see the note on scripts below) reports `getUserMedia calls=1; [true]`.

### QA-C-15 (Major), QA-C-14 (Minor), SP-C-06 (Major): setups, Reset, delete-all
- **Change (app.js):**
  - New `clone()` and `fresh()` helpers. `cfg` is now built from `fresh()` (a deep copy of `defaults`), so nothing aliases `defaults.media` any more.
  - Save setup stores `sanitizeMedia(clone(cfg))`. This deep-copies `media`, `soundMedia` and `listEdits`.
  - Load setup:
    - If the setup lacks a `media`, `soundMedia`, `characterImage` or `narratorImage` key (an older setup), the current value is kept.
    - If the setup has the key and its value differs from a non-empty current value, a `confirm()` asks first. OK replaces. Cancel keeps the current images and recordings and still loads the other settings.
    - The `#saved` line reports the result, including "this tab only" when storage fails.
  - Reset uses `fresh()` and now asks for confirmation, because it removes images and recordings from the current settings. Saved setups are unchanged.
  - "Delete uploaded images and recordings":
    - the confirm text now says it includes copies inside every saved setup;
    - it clears `media`, `soundMedia`, `characterImage` and `narratorImage` in `cfg` and in every preset;
    - it says "deleted, including copies in saved setups", or "removed for this tab only … could not be confirmed" when the write fails.
- **Evidence:** `check-review-fixes.cjs`:
  - an old setup keeps `ship:sh` and `cat` audio, with 0 confirms;
  - a new setup with a different library asks 1 confirm; Cancel keeps `ship:sh` and loads `group`; OK replaces it with `rain:ai`;
  - a setup saved before a recording does not contain it, in memory or persisted; `listEdits` is deep-copied;
  - after Reset, `cfg.media` is empty, `defaults.media` is empty and not aliased;
  - after clear-all, neither `catcher-settings` nor `catcher-presets` contains `data:`;
  - the denied-write wording is checked.

### QA-C-13 (Major) / SP-C-07 (Minor): media validation and DOM-built images
- **Change (app.js):**
  - `validImage()` accepts only `^data:image/(png|jpeg|webp|gif);base64,…`, up to 2 M chars. `mediaMap()` and `sanitizeMedia()` run on load, on every preset load and on preset save. They drop remote URLs, markup, SVG and non-audio values from `media`, and drop invalid `characterImage`/`narratorImage`.
  - `wordAudio()` re-checks before playing.
  - Images are built with `document.createElement('img')` and `.src`/`.alt` properties through `avatar()`/`showImage()`. This covers the word picture, the narrator avatar and the character preview, both in the settings HTML and on upload. No template or concatenated `<img src>` remains.
  - Uploads:
    - audio needs `CatcherAudio.audioType(f.type)`, so text/html and other types are refused with a message;
    - images need `image/*`, and the canvas output must pass `validImage`;
    - stale FileReader or Image callbacks from a closed or replaced editor are ignored;
    - the `#mediaWord` option text is escaped.
- **Evidence:** `check-review-fixes.cjs`:
  - stored https audio, an `onerror` picture, an https character image, a `javascript:` narrator image, and SVG in a preset are all dropped;
  - `wordAudio('cat')` makes no remote `Audio` request;
  - `picture('cat')` falls back to text 🐱;
  - a valid PNG renders as an `IMG` element with the correct `src`/`alt`;
  - text/html audio and image uploads are rejected;
  - a static check confirms no interpolated `<img src>`.
  - In Chrome, seeded tampered storage gave `xss:null`, the picture fell back to the emoji, and there were no external requests.

### QA-C-09 (Major): split-vowel recordings in any word set
- **Change:**
  - In `audio-player.js`, `parts(word, group, options)` picks the split vowel from the `long-X-e` group, or from `options.splitVowel`, or from a checked, valid word-specific `word:X_e` recording (`splitRecorded`).
  - The bounded final-VCe rule still applies, so "change" is never guessed.
  - `progress` and `blend` pass the options through.
  - In `app.js`, `soundOptions()` adds `splitVowel` from `splitVowelFor(word)`, which checks membership in the constituent `long-X-e` lists for combined groups such as `long-all`.
- **Evidence:**
  - `check-review-fixes.cjs`: `cake:a_e` plays in long-a-e, long-all, sight-nouns, sight-plus-nouns, everything and custom. `bike` in long-all gets `i_e` with no recording. Sight-nouns with no recording does not guess `a_e`.
  - The QA repro shows `true` for all six sets.

### QA-C-16 (Minor): MIME normalisation
- **Change (audio-player.js):**
  - `audioType()` strips parameters and whitespace and lower-cases the type. Accepted types: webm, ogg, mpeg, mp3, mp4, wav, x-wav, wave, x-m4a and aac.
  - `validAudio()` allows `; codecs=…` parameters with spaces and checks only the base type.
  - `cleanAudio()` removes whitespace and lower-cases the data-URL header before a clip is stored.
  - The sound-library and word-audio file inputs use `audioType()`. Their `accept` lists now include `audio/x-m4a`, `audio/aac`, `audio/wave`, `.m4a` and `.wav`.
- **Evidence:** `check-review-fixes.cjs`:
  - `validAudio('data:audio/ogg; codecs=opus;base64,…')` is true; `audio/x-evil` is rejected;
  - `audioType` accepts `audio/x-m4a`, `audio/wave`, `audio/aac` and `Audio/Ogg; codecs=opus`, and rejects text/html;
  - an m4a upload is saved to the sound library.
  - Chrome recordings saved as `data:audio/webm;codecs=opus;base64,…`.
- **Not done:**
  - Firefox and Safari `MediaRecorder.mimeType` and OS-reported `File.type` values were not checked (no browsers or devices other than Chrome).
  - A file with an empty `File.type` (some OS / .m4a combinations) is still rejected. An extension fallback is a possible follow-up.
  - Whether every accepted type plays on every target device is unverified.

### QA-C-08 (Minor): grouping exceptions
- **Change (audio-player.js):** a `wordUnits` exception table, found by scanning every shipped list's greedy segmentation:
  - `going` → g·o·i·ng
  - `doing` → d·o·i·ng
  - `being` → b·e·i·ng
  - `does` → d·o·e·s
  - `away` → a·w·ay (the greedy split gave aw·ay across a+way)
  - `eye` → e·y·e (irregular; ey·e would apply a "key" recording)
  - `goes` keeps g·oe·s on purpose, because the team-oe list teaches that.
- **Evidence:** `check-review-fixes.cjs` checks those segmentations, checks that `goes` and `coin` are unchanged, and checks that a general `oi` recording is not played while blending "going".
- **Note:** QA's repro still prints `REPRODUCED QA-C-08` for `going -> g·o·i·ng`. Its heuristic flags any `ng` unit, and here `ng` is the correct group, so this is not a defect. QA-C-08b, the general oi recording being played, is now "not reproduced".
- **Not done:**
  - Irregular team spellings that do not cross a boundary keep their written group and rely on word-specific recordings, as the UI advises: shoe (oe), their (ei), said (ai), four/your/could (ou), laugh (au).
  - Teacher custom words (danger, orange, shepherd…) are not covered by the table. The save-time message (QA-C-10) now shows the teacher the game's grouping.

### QA-C-10 (Minor): only playable patterns can be saved
- **Change:**
  - In `audio-player.js`, new `playable(key)`: a general key must be a single letter, a supported unit or `X_e`. A word-specific key must occur in `parts(word)` (with the split vowel hinted for `X_e`).
  - In `app.js`, `#saveSound` refuses unplayable keys and explains, for example: "The game does not play “ar” as one sound in “car”. It groups this word as c · a · r. Choose one of those patterns."
  - Previously saved unplayable keys are still loaded, for compatibility. They are harmless and simply unused.
- **Evidence:**
  - `check-review-fixes.cjs`: car:ar, knee:kn, catch:tch, bird:ir, going:oi, general `ar` and change:a_e are refused with the explanation. ship:sh, cake:a_e and general `ai` are saved.
  - The QA repro shows `saved=false` with the message for all four cases.

## Compatibility preserved
- Older `catcher-settings` still load with the same keys. Only invalid media values are dropped, and valid data URLs are untouched; word audio up to 5.6 M chars is kept, matching the previous 4 MB upload cap.
- Older presets without media keys no longer erase the library.
- Student controls, untimed mode, tutorial, rounds and the honest-fallback phonics wording are unchanged. All existing Catcher checks pass unmodified.
- New behaviour a teacher will notice:
  - word pronunciation uploads and recordings need the review checkbox and "Save checked pronunciation";
  - Reset now asks for confirmation;
  - patterns the player cannot use are refused.

## Test runs (Node v22.23.5, 2026-12-21)
- `node check-improvements.cjs`, `check-phonics.cjs`, `check-rounds.cjs`, `check-review-fixes.cjs` (in `games/little-letter-catcher/.sites-checkout`): all PASS.
- `node implementation/2026-12-21-claude/safety/catcher-mic-close.cjs`: both recorders show track `[false]` after close, nothing saved, and late grants stopped.
- `node implementation/2026-12-21-claude/qa/catcher-repro.cjs` (QA-owned, not edited) now throws `TypeError: pending[1] is not a function` in its QA-C-11 block. The script assumes a second `getUserMedia` request, and the fix removes that request.
  - I ran a temporary copy with the single change `pending[1](mk())` → `pending[1]?.(mk())` (stored in /tmp only).
  - Every ID prints "not reproduced" except the QA-C-08 heuristic explained above.
  - QA should make that line tolerant when re-verifying.
- `python3 studio/check_games.py --output implementation/2026-12-21-claude/checks-after-catcher.json`: TOTAL 93, PASS 92, FAIL 1.
  - The single failure is `games/silly-story-builder/.sites-checkout/tests/improvements.test.cjs` (`ReferenceError: clearTimeout is not defined` in Story's inline `toast()`).
  - Story's `dist/index.html` was modified at 12:56:14 UTC, while this run was in progress, by another concurrent workstream. I did not touch any Story file. Re-run once that work is finished.
- Headless Chrome via the local Playwright (`/usr/bin/google-chrome`, fake media device, 127.0.0.1 static server), standalone and hub routes, 360×640 and 1366×768:
  - no page errors;
  - only one console error, a 404 for the browser's automatic `/favicon.ico` request on the first page of each server (not app code);
  - no external requests.
  - This is a smoke test, not a device or assistive-technology test.

## Still open / next owners
- **QA:** re-verify QA-C-08..16 on the new fingerprints (make the repro's QA-C-11 line tolerant). Firefox and WebKit MIME checks for QA-C-16. Real-device microphone indicator.
- **Safety and Privacy:** re-review SP-C-04, SP-C-06 and SP-C-07. SP-C-05 (first-run adult gate) remains open and was not in this assignment.
- **Owner:** the decision on whether teacher microphone and upload tools are an accepted exception is still needed in `games/little-letter-catcher/status.md`.
- **Game Director:** record these fixes and the stale reviews in `status.md` (I did not edit it).
