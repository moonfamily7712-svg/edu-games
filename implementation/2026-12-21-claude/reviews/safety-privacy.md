# Safety and Privacy Review: Story Builder privacy pass, Letter Catcher sound library and microphone, whole-distribution network scan

VERDICT: FAIL (1 blocker)

| Item | Verdict |
|---|---|
| 1. Silly Story Builder privacy changes | FAIL (0 blockers, 2 Major) |
| 2. Little Letter Catcher sound library and microphone | FAIL (1 Blocker, 2 Major) |
| 3. Whole-distribution network and bundle scan | PASS for game code only. Hosting, logs and real-browser traffic were not tested. |
| Open policy question: CC-BY-SA 3.0 vowel audio vs the CC0/CC-BY/self-made allowlist | NEEDS LEGAL REVIEW / OWNER POLICY DECISION. Still open. I did not resolve it. |

- Reviewer role: Safety and Privacy Reviewer (Claude). This is an independent review of the current local source. I am not a lawyer.
- Date: 2026-12-21.
- Method: static code reading, plus VM probes that drive the shipped handlers. No browser, device, microphone or network trace. No production files were edited.
- Scope: local source under `games/*/.sites-checkout/dist`. Live hosted sites and hosting logs are out of scope and remain unreviewed.
- Jurisdiction assumption: players may be under 13 and may be in the US, UK or EU.

## Legal/policy sources (accessed 2026-12-21)
- FTC COPPA Rule amendments, 90 FR 16918 (published 2025-04-22). Compliance date is 2026-04-22, so it is already in force. "Personal information" (16 CFR 312.2) includes a photo, video or audio file containing a child's image or voice, and persistent identifiers. Sources: https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule and https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm
- UK ICO Age Appropriate Design Code. Relevant standards: 7 (default settings), 8 (data minimisation) and 10 (geolocation). I cited these from the published code and did not re-fetch them this session. Re-verify before release.
- Studio policy `studio/POLICY.md`, "Product contract": "No accounts, player names, chat, uploads, camera, microphone ... by default. No free-text player input by default. Local nonidentifying progress is optional and resettable."

## Input fingerprints (SHA-256)
```
5411ecd5ff3de2380dd1020ef931d0bda1499e18dceb7b24d0836f032e398e2d  games/silly-story-builder/.sites-checkout/dist/index.html
7af684c6acdb8125193f5be97baf207c8a66b6ce3e43bde26af8fcb4e0564057  games/silly-story-builder/.sites-checkout/dist/speech.js
6946cfe7bd977bed8b686d3bc4f69c92c2e60caff34d0d0b451542314b915b57  games/silly-story-builder/.sites-checkout/dist/speech-safety.js (identical in all 6 copies)
2206702864e3338344afb72875224f89a3d8352473cc730ea18d2cffe63e1e44  games/silly-story-builder/.sites-checkout/dist/narrator.js
55fe701028c170f9048bc748697563057dbdc00f3d24f59d315f98abf89f6db1  games/silly-story-builder/.sites-checkout/dist/story-tools.js
a14a2a1dde85069f47ee736bd3e64fbb032118eb045db26c32c03301e7afdad5  games/silly-story-builder/.sites-checkout/tests/improvements.test.cjs
ac41f6c17767bf79b3d05153b356bfc6b999d9e1246fbc01ff93bd6f0b581950  games/little-letter-catcher/.sites-checkout/dist/app.js
18e0b0aecd0838f44104f7e814b9950f982302efaaaddde33bdff0491dad69e3  games/little-letter-catcher/.sites-checkout/dist/audio-player.js
9084c4ad7ceb7cfdb08f05c1f1157007f54c9b6d8dfc543465ec55c5de635e35  games/little-letter-catcher/.sites-checkout/dist/index.html
ee225a1b6541664336119727c84a85590c0e0c6f8b93f3584acfae442a12b4b4  games/little-letter-catcher/.sites-checkout/dist/audio-credits.html
ffdbda91e4cba017660f6ad1e558d5964646697c731ff23bc911c84ba75d4012  games/moons-game-corner/.sites-checkout/dist/index.html
477ed6200c2caec235f23f275c43c2ff3e30701d96a498e70363677a2bf34a21  games/sentence-bridge/.sites-checkout/dist/app.js
a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47  studio/POLICY.md
74c8be10c8ab2419febae3d7eee2c875552a2e8a91e81bdc4738a5ec836fb69d  implementation/2026-12-21/SECOND-PASS-STORY-PRIVACY.md
f3f7181d76c6dfe741431e30abde4b3c99530c1a17bc8c05a65ed206cf6c1f19  implementation/2026-12-21/SECOND-PASS-PHONICS.md
```
The bundled copies `moons-game-corner/dist/letter-catcher` (18 files) and `moons-game-corner/dist/sentence-bridge` (6 files) are byte-identical to their standalone dists (see `safety/network-scan.json`, `bundle_parity`). Every Letter Catcher finding therefore applies to both routes, at the same line numbers.

## Evidence scripts (this review)
- `implementation/2026-12-21-claude/safety/story-crosstab-clear.cjs` reproduces SP-C-01 using the shipped Story VM harness.
- `implementation/2026-12-21-claude/safety/catcher-mic-close.cjs` reproduces SP-C-04 using the shipped Catcher harness, extended with fake media APIs.
- `implementation/2026-12-21-claude/safety/network-scan.py` produces `network-scan.json`: API and URL scan, script order and bundle parity.
- I re-ran `games/silly-story-builder/.sites-checkout/tests/improvements.test.cjs` and it passed. The shipped tests are correct for what they cover. The findings below are about cases those tests do not cover.

---

## Item 1: Silly Story Builder. FAIL

### What is confirmed correct
- **Storage.** All storage is localStorage in this browser. There are no cookies, IndexedDB, service worker or sessionStorage. The keys are:
  - `silly-story-drafts-v1`: child free-text words, revisions and reflection.
  - `silly-config`: teacher settings, including the custom story text, narrator name and an uploaded avatar data URL.
  - `silly-reading-level`.
  - `silly-story-rotation-levels-v2`: story indices only.
- **Validation.** `readDrafts` validates context keys and the schema, and clamps each word to 60 characters (`story-tools.js:17`).
- **Clear-all failure path.** "Clear all saved story drafts" (`index.html:85`) reports failure honestly when storage is denied: "No deletion is confirmed". A successful clear rewrites the draft key to empty. Teacher settings are kept, as documented. The current empty draft is recreated by `render()→saveDraft()`, which is the documented behaviour.
- **Speech guard.** `speech-safety.js` is the first script in `<head>` (`index.html:1`). It replaces `getVoices` with a `localService===true` filter. It wraps `speak` so that every utterance gets an on-device voice, or the utterance is refused with a notice. `speech.js:16,47` filters again. No path calls `SpeechSynthesis.prototype.speak` directly. No remote voice fallback is reachable in code.
- **No network or third parties.** No network APIs, third-party scripts, analytics or external fonts. A broken leftover fragment `500;600;700&family=Nunito...` at the top of `<style>` (`index.html:1-2`) is inert CSS and makes no request.
- **Fictional-name prompts.** The child name prompt says "A made-up character name" and "Use a fictional name, rather than your real name." The draft notice repeats "Use made-up character names."

### SP-C-01: Major. "Clear all saved story drafts" is undone by any other open tab or a back-forward-cached page
- **File:** `games/silly-story-builder/.sites-checkout/dist/index.html:77` (`saveDraft` writes the whole in-memory `drafts` object) and `:85` (clear-all). No `storage` event listener exists anywhere in the dist.
- **Expected:** after the teacher confirms "Clear all saved story drafts", the saved story words and revisions are gone for every adventure and level, as the UI states.
- **Actual:** a second tab, or a bfcache-restored page, still holds the old `drafts` object in memory. Its next input or render calls `saveDraft()`, which rewrites every old context, including child-typed words, back into storage. A fresh reload then restores them.
- **Repro:** run `node implementation/2026-12-21-claude/safety/story-crosstab-clear.cjs`. Output:
  - `after clear in tab A, contains name: false`
  - `after any render/input in stale tab B, contains name: true`
  - `fresh reload restores name in school:beginner: RealChildName`
- **Rule:** POLICY.md says local progress must be "resettable", and the deletion claims must be honest (the same honesty standard applied in SECOND-PASS-PHONICS). ICO Children's Code standard 8 (data minimisation).
- **Fix:**
  1. Add `window.addEventListener('storage', e => { if (e.key === 'silly-story-drafts-v1') drafts = StoryTools.readDrafts(draftStorage); ... })`, and reload `words` for the current context.
  2. In `saveDraft`, re-read storage and merge only the current context rather than writing the stale whole object. Alternatively, store a `clearedAt` epoch in the payload and refuse writes from an older epoch.
  3. Re-read storage on `pageshow` with `persisted`.
  4. Add "Close other tabs of this game first" to the confirmation text.
- **Acceptance:**
  - A regression in which two harness instances share one store shows that tab B cannot resurrect cleared contexts after its next input or render.
  - A real-browser two-tab check is recorded.

### SP-C-02: Major. Teacher settings, including the image upload, are not adult-gated; a child can reach photo upload or the camera picker
- **Files:**
  - `index.html:9`: the header button `#settings` "⚙ Teacher settings" is directly clickable.
  - `index.html:86`: it opens the dialog with no gate.
  - `index.html:9`: `<input type="file" id="npcUpload" accept="image/png,image/jpeg,image/webp">`.
  - `narrator.js:97-121`: the upload handler.
- **Expected:** uploads are off by default (POLICY.md). Any adult tool sits behind a parent or teacher gate that a young child cannot pass. Letter Catcher has at least a PIN.
- **Actual:** any child can open Teacher settings and use "Upload your own avatar". On phones and tablets the image file picker typically offers "Take photo", so a child can photograph themselves. The image is re-encoded through canvas, which strips EXIF and location data. It is stored in `silly-config` on the device and shown as the narrator.
  - Nothing is sent over the network, so this is not operator collection in the code I reviewed.
  - However, it is a child photo held by the app with no gate, and it breaks the studio default.
  - The same ungated dialog also lets a child clear all drafts, rewrite the custom story text (free text shown to other children), and rename the narrator (free text).
- **Owner approval:** no owner acceptance of uploads exists in `games/silly-story-builder/status.md` (lines 34-40: "No safety-risk acceptance").
- **Rules:** POLICY.md "No ... uploads, camera ... by default". COPPA 16 CFR 312.2 definition of personal information (photo containing a child's image). ICO standard 7 (high-privacy defaults).
- **Fix (choose one):**
  - (a) Remove the custom avatar upload and keep the built-in avatars.
  - (b) Put the whole Teacher settings dialog behind an adult gate. Use a reading-and-arithmetic or hold-and-confirm gate rather than a PIN that can be created on first run (see SP-C-05). Change the warning to "Do not upload photos of children or real people."
  - In either case, record an owner decision in status.md if upload is kept.
- **Acceptance:**
  - A child-path test shows the upload control is unreachable without passing the gate.
  - The owner decision is quoted in status.md.

### SP-C-03: Minor. Narrator intro invites "your own names"
- **File:** `narrator.js:31`, "Choose an adventure and add your own names, describing words, ...".
- **Expected:** prompts never invite real names (POLICY.md: no player names; the brief requires fictional-name prompts).
- **Actual:** a young child, or an adult reading the text aloud, can take "your own names" to mean the child's real name. This contradicts the fictional-name hint on the field.
- **Fix:** change it to "add made-up names, describing words, ...".
- **Acceptance:** a string test asserts that no child-facing copy contains "your own name", "your name" or "real name" except in the "rather than your real name" warning.

### SP-C-03b: Minor. Drafts auto-restore for the next child on a shared device, with no retention limit
- **File:** `index.html:78` (`restoreLastDraft`) and `:87` (called on load).
- **Expected:** on shared classroom devices, one child's free text is not shown to the next child by default (ICO standard 8 data minimisation).
- **Actual:** the last context's words reappear on every load, indefinitely. They are cleared only by the per-draft or teacher clear controls.
- **Fix:**
  - On load, offer "Continue the saved story" or "Start a new story" without showing the words first, or add a teacher toggle "Remember drafts on this device" defaulting to off on shared devices.
  - Optionally expire drafts after N days.
- **Acceptance:** a regression shows a fresh load does not display prior words until "Continue" is chosen, or when the toggle is off.

### SP-C-03c: Polish. The per-adventure "Clear this draft" failure message is ambiguous
- **File:** `index.html:82`.
- **Actual:** when storage writes fail, the draft is removed only from memory. The notice reads "Draft available for this visit only: browser storage is unavailable". It does not say that the saved copy could not be deleted and may return on reload.
- **Fix:** mirror the clear-all wording: "Cleared for this tab only; saved deletion could not be confirmed."

### Speech limitation (not a code defect; record only)
The guard trusts the browser-reported `SpeechSynthesisVoice.localService`. I could not verify on real devices that every voice reported as local actually synthesizes offline, for example Android TTS engines or OS voices that may fetch network synthesis. Read-aloud includes child-typed words. **Acceptance before any whole-site claim:** a network trace on Chrome/Android, Safari/iOS, Edge/Windows and Chrome/ChromeOS during read-aloud, recorded per device. Until then, say "uses voices the browser marks as on-device", not "never leaves the device".

---

## Item 2: Little Letter Catcher sound library and microphone. FAIL

### What is confirmed correct
- **Child-facing inputs.** There are no child free-text fields. "Your explorer title" is a `<select>` of fictional titles (`index.html`, `#playerName`).
- **New sound-library recorder (`#recordSound`, `app.js:170-172`):**
  - stops the tracks on stop, timeout, modal close and settings replacement;
  - discards a permission grant that arrives after the modal closed;
  - requires a review checkbox before saving.
  - Probe result: closing the modal stops the track immediately, and nothing is saved.
- **Sound validation.** Sound-library entries must be validated `data:audio/...;base64` values (`audio-player.js:16`, `validAudio`). Remote URLs and unreviewed entries are dropped on load (`app.js:5`, `soundMap`).
- **Deletion messages.** Single-sound delete and "Delete uploaded images and recordings" report "this tab only / could not be confirmed" when the save fails (`app.js:169`, `:178`).
- **No network.** No network APIs. Recordings and images exist only as data URLs in `catcher-settings` and `catcher-presets` in localStorage.
- **Speech guard.** `speech-safety.js` loads before `audio-player.js` in both routes.

### SP-C-04: Blocker. The older "Record pronunciation" recorder keeps the microphone live after the teacher area closes, and auto-saves the audio without review
- **File:** `games/little-letter-catcher/.sites-checkout/dist/app.js:183` (`$('#recordAudio').onclick`). The same line exists in `games/moons-game-corner/.sites-checkout/dist/letter-catcher/app.js:183`.
- **Expected:** consistent with the SECOND-PASS-PHONICS claim "Microphone tracks stop on stop, timeout, modal close or settings replacement":
  - every microphone capture stops when the adult modal closes;
  - a permission grant after closing is discarded;
  - nothing is saved without adult review.
- **Actual:** this second recorder has no close listener, no cancelled flag and no epoch.
  1. If the teacher closes settings while it is recording (Escape, Save, or switching back to play), the microphone stays live for up to 10 s while the child-facing game is on screen. `onstop` then calls `saveMedia('audio', ...)`, which persists the clip as that word's pronunciation. It plays back to children during gameplay, with no review checkbox and no `validAudio` check.
  2. If the permission prompt is answered after the modal closed, recording starts with no visible UI.
  3. Because `settings()` re-renders (Load preset, Reset, Save setup), the old recorder can save into whichever `#mediaWord` the new editor shows.
- **Risk:** a child's voice can be captured and stored (COPPA 312.2 lists "audio file containing a child's voice"). This breaks POLICY.md "no microphone by default", and the code contradicts the second-pass report's claim.
- **Repro:** run `node implementation/2026-12-21-claude/safety/catcher-mic-close.cjs`. Output:
  - `#recordAudio after modal close, track live: [ true ]`
  - `after 10 s ... saved word audio after close: {"audio":"data:audio/webm;base64,AAAA"}`
  - `#recordAudio permission resolved after close -> track live: [ true ]`
  - For comparison, `#recordSound` shows `[ false ]` and `null` at the same steps.
- **Fix:** route `#recordAudio` through the same lifecycle as `initSoundEditor`:
  - a shared `stopAllCapture()` registered on modal `close` and called from `settings()`;
  - a cancelled/epoch check after `getUserMedia` resolves and in `onstop` and `onload`;
  - a "pending clip, then preview, then I checked it, then save" step instead of auto-saving;
  - `CatcherAudio.validAudio` on `cfg.media[*].audio`, both at save time and on load.
  - Alternatively, remove `#recordAudio` and let teachers use the reviewed library for whole words.
- **Acceptance:**
  - A VM regression drives the actual `#recordAudio` handler. Close during recording leaves the track stopped and `cfg.media` unchanged. A late permission grant stops the track immediately.
  - A real-browser check confirms the browser's microphone indicator turns off on close, on Chrome/Android and Safari/iOS at minimum.

### SP-C-05: Major. The adult gate is a PIN that whoever opens Teacher first can create, so on a fresh device a child can reach the microphone and uploads
- **File:** `app.js:156`. When no PIN is set, it shows "Create your teacher PIN" and enters settings immediately.
- **Expected:** microphone and upload tools are reachable only by an adult (POLICY.md; ICO standard 7). A first-run gate must not be passable by a child.
- **Actual:** on a new device, or after browser data is cleared, a child who taps Teacher can type any 4 digits and reach "Record sound", "Record pronunciation" and the image uploads (`accept="image/*"`, which can offer the camera). The PIN is stored in plaintext in `catcher-settings`. That is acceptable against children but worth noting.
- **Owner approval:** none for microphone or upload in `games/little-letter-catcher/status.md:34-40`.
- **Fix:**
  - Put a parent-gate challenge before PIN creation, such as a multi-digit arithmetic problem written in words, or a press-and-hold with instructions to read.
  - Do not request microphone permission until the gate has passed in the current session.
  - The owner decides in writing whether teacher microphone and upload are an accepted exception to the "no microphone/uploads" default.
- **Acceptance:**
  - A test shows the Teacher button without a gate answer never renders `#recordSound`, `#recordAudio` or the file inputs.
  - The owner decision is quoted in status.md.

### SP-C-06: Major. "Delete uploaded images and recordings" leaves copies inside saved setups
- **File:** `app.js:178` (`#clearMedia` clears `cfg.media`, `cfg.soundMedia`, `cfg.characterImage` and `cfg.narratorImage` only) and `app.js:180` (`presets[n]={...cfg,...}` copies all of the media into `catcher-presets`).
- **Expected:** after the teacher confirms deletion of all uploaded images and recordings "from this game on this device", none remain on the device.
- **Actual:** every saved setup keeps its own copy of the images and recordings in `catcher-presets`. "Load" then restores them. The success message "Uploaded images and recordings deleted." is therefore not true whenever a setup was saved.
- **Repro (code reading):**
  1. Settings, record or upload a clip and save it.
  2. Save a setup named X.
  3. Click "Delete uploaded images and recordings".
  4. The `catcher-presets` value in localStorage still contains `data:audio`. Loading X restores the clip.
- **Fix:**
  - Strip `media`, `soundMedia`, `characterImage` and `narratorImage` from every preset during clear-all, or store media once and make presets reference it.
  - Update the confirmation text to state that saved setups are included.
- **Acceptance:** a VM regression saves a setup with media, runs `#clearMedia`, and asserts that no `data:` string remains in either storage key.

### SP-C-07: Minor. `cfg.media` pictures, word audio and character images are not validated on load and are injected into innerHTML
- **File:** `app.js:35` (`wordAudio` plays `cfg.media[w].audio`), `app.js:50` (`picture()` builds `<img src="${media}">` unescaped) and `app.js:63` (narrator image).
- **Actual:** only `soundMedia` is filtered. A tampered or legacy value could be a remote URL, which would trigger a network fetch, or could break out of the attribute. Today only the game's own data URLs can be written there, so the practical risk is low.
- **Fix:** on load, validate with `validAudio` and a matching `data:image/(png|jpeg|webp);base64` check, the way Story's `safeNarrator` does. Build the `<img>` with DOM APIs.
- **Acceptance:** a regression shows a stored `https://` value is dropped and no request is attempted.

---

## Item 3: Whole-distribution scan. PASS for game code (hosting not reviewed)

`safety/network-scan.py` covered every `.html`, `.js`, `.css`, `.json` and `.svg` file in all 5 dists, including the hub's bundled `mathquest`, `piano`, `mystery-rescue`, `letter-catcher`, `sentence-bridge` and `mathquest/original/MathQuest.html`.

- **Network APIs:** the only hits are Sentence Bridge `fetch('bank.json')` and `fetch('bank-v1.json')` (`app.js:39`, in both copies). These are relative, same-origin static content with no payload, which is justified. There were no hits for XMLHttpRequest, sendBeacon, WebSocket, EventSource, WebRTC, service workers, cookies, IndexedDB or geolocation. The only `getUserMedia` calls are the Letter Catcher calls in Item 2.
- **Third-party scripts, fonts and styles:** none. Every `<script>` and `<link>` is relative. No `@import`.
- **External URLs:** all are navigation anchors, not requests.
  - Home links go to the studio's own `moons-game-corner`, `little-word-garden-moon-k7p` and `silly-story-builder-moon` `.chatgpt.site` origins. These are first-party, but hosted by an outside provider whose logging I have not reviewed.
  - Letter Catcher `audio-credits.html` links to commons.wikimedia.org and creativecommons.org. `word-list-notes.html` links to readwritethink.org.
  - Both pages are opened only from inside the Teacher area. That area's gate is weak; see SP-C-05.
- **Speech guard:** present as the first script, exactly once, in all 6 entry points (Story, Garden, Catcher x2, MathQuest, Mystery Rescue). It is byte-identical everywhere (6946cfe7...). Sentence Bridge has no shared guard but filters `localService===true` inline (`app.js`, `readEnglish`). It speaks bank sentences, not child free text.
- **Bundle parity:** `letter-catcher` (18/18) and `sentence-bridge` (6/6) are byte-identical to their standalone dists.

### SP-C-08: Polish. Sentence Bridge lacks the shared speech guard (defense in depth)
- **Files:** `games/sentence-bridge/.sites-checkout/dist/index.html` and the bundled copy.
- **Fix:** load `speech-safety.js` first, as the other six entry points do, and add it to the checker's entry-point list. Keep both copies synchronized.

### SP-C-09: Minor. Hosting and infrastructure not reviewed
Static hosts may log IP addresses and user agents. I reviewed no hosting configuration or logs for the `.chatgpt.site` origins. **Requirement:** do not make a whole-site "collects no data" claim until hosting logging and retention are reviewed and the owner records them.

---

## Open policy item (status only, not resolved)
**SP-C-10: NEEDS LEGAL REVIEW / OWNER POLICY DECISION.**
- **Asset:** the bundled short-vowel audio (`dist/audio/short-[aeiou].{ogg,mp3}`, in both routes). It is credited as CC BY-SA 3.0 Unported (Denelson83 / Terfili, Wikimedia Commons) in `audio-credits.html`.
- **Conflict:** POLICY.md allows only self-made, CC0 or CC-BY assets.
- **Status:** OPEN, as recorded in CLAUDE_HANDOFF.md item 6 and SECOND-PASS-PHONICS. I did not declare the license unusable and did not accept an exception. The ShareAlike obligations for derived MP3 conversions, and whether they reach game code, need qualified advice or an owner policy decision.
- **Release:** blocked until resolved per the POLICY.md release gate.

## Untested coverage (not claimed)
- Real-browser and real-device microphone indicators.
- Permission prompts.
- Two-tab behaviour.
- bfcache.
- Network trace of speech synthesis on Android, iOS, Windows and ChromeOS.
- Hosting logs.
- Screen readers.

## Handoff
- **Owner of fixes:** Game Developer. Priority: SP-C-04, then SP-C-05, SP-C-06 and SP-C-01, then SP-C-02.
- **Owner decisions needed in status.md:**
  - teacher microphone and upload exceptions (Catcher and Story);
  - the CC-BY-SA vowel audio.
- **Re-review trigger:** re-review is required after fixes, against new fingerprints. Only the owner may accept any of these risks, in writing, in status.md.
