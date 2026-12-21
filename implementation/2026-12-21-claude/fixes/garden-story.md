# Fix record: Little Word Garden resume and Silly Story Builder drafts (Game Developer, Claude, 2026-12-21)

Role: Game Developer. Scope: only `games/little-word-garden/.sites-checkout/` and `games/silly-story-builder/.sites-checkout/`. No installs, no network, no publishing. I did not edit any review file. Findings stay open in `reviews/*.md` until each reviewer re-checks and marks them Verified or Reopened against the new fingerprints below. Only the Game Director owns status.md.

## Inputs
- `studio/POLICY.md`, `.claude/agents/game-developer.md`
- `implementation/2026-12-21-claude/reviews/qa.md` (QA-C-01..07)
- `implementation/2026-12-21-claude/reviews/accessibility.md` (A11Y-C-14..20)
- `implementation/2026-12-21-claude/reviews/safety-privacy.md` (SP-C-01, SP-C-03, SP-C-03c; SP-C-02 and SP-C-03b deliberately not changed)
- Repro scripts: `implementation/2026-12-21-claude/qa/garden-repro.cjs`, `implementation/2026-12-21-claude/safety/story-crosstab-clear.cjs`

## Fingerprints (SHA-256)

| File | Before | After |
|---|---|---|
| little-word-garden/.sites-checkout/dist/assets/session-resume.js | 156f950c1db0cb64f17251e0730426ca3a86dc84fc6986a1b6b0bfcdcb17231a | b9c255dce54f29ecf1fecc8eba7232557b7211c78111ff3c004bd27212f64383 |
| little-word-garden/.sites-checkout/dist/assets/continuous-practice.js | 63a3b91ef8a42dccc40b34394bbd907c7ddb55ad50b08649c396a5a21f00858b | c8ab12b4329ee29964c663ecfa683a30952d532a22b76727ff108263034b6d7b |
| little-word-garden/.sites-checkout/dist/index.html | 8cc5b4d4bf67cc6b9d120a5dc539b5d61afd51ccc0cc18078781e755250d81c3 | bf0e2e1ef9dc2ab0887f94c5572022482c35449995cd0fd7535995f94d92f4d7 |
| little-word-garden/.sites-checkout/check-session-resume.cjs (test adapter added) | bcd51480f42b1956848523e810bf499954008d40cff760a6a0c8c0ec4d20df14 | fba69380cb921c9e022612c190b70605870c5e21d150a0598cf13ef9473afae6 |
| little-word-garden/.sites-checkout/check-resume-review-fixes.cjs (new) | none | 7bc71e9442c85c9c361fbfa430f3ae2e65f0117a0b436f2d5f7db39ce5370dff |
| silly-story-builder/.sites-checkout/dist/index.html | 5411ecd5ff3de2380dd1020ef931d0bda1499e18dceb7b24d0836f032e398e2d | 809e67d40be031f33252aed21f33969452c3ff19ba3e626dfdae475d625185b8 |
| silly-story-builder/.sites-checkout/dist/narrator.js | 2206702864e3338344afb72875224f89a3d8352473cc730ea18d2cffe63e1e44 | 5cdb95928c4bd630c11adf675fda6c676fc464e153ccd37da8632fa9c01c6286 |
| silly-story-builder/.sites-checkout/dist/speech.js | 7af684c6acdb8125193f5be97baf207c8a66b6ce3e43bde26af8fcb4e0564057 | 081f5983ba32c922a677cfc54deaabe6412e90c154d8bedb5eb0790d1eb3c767 |
| silly-story-builder/.sites-checkout/dist/story-tools.js | 55fe701028c170f9048bc748697563057dbdc00f3d24f59d315f98abf89f6db1 | 59176d3cd33924abf1e57fceec8718f600c84ba63827619bea19de43465611f1 |
| silly-story-builder/.sites-checkout/tests/improvements.test.cjs (harness: `clearTimeout`, window listeners) | (pre-change hash not recorded) | c3622a1485f204ee5ca0c3760828a1eb36526d6b85ce7c609c22ff846fe9df51 |
| silly-story-builder/.sites-checkout/tests/review-fixes.test.cjs (new) | none | 9450ecad636b2a18dbccc662d9bf64733acf901095236fc2018fcf711f701a07 |

Note: the "before" hash of session-resume.js is 156f950c1db0cb64f17251e0730426ca3a86dc84fc6986a1b6b0bfcdcb17231a, which matches the QA and accessibility review inputs. The Story index.html and speech.js "before" hashes match the accessibility review inputs.

Evidence scripts I added (in this folder):
- `garden-harness.cjs` (5d56fd3b…) and `garden-repro-dialog.cjs` (an unchanged copy of QA's `garden-repro.cjs`, e5298443…). The adapter answers the new in-page confirmation dialog with `h.c.confirm()`, the same way QA's script answered `window.confirm`.
- `garden-story-browser-smoke.cjs` (d1790fa8…): headless Chrome through the locally installed Playwright 1.63.0, served from 127.0.0.1 only. Results are in `garden-story-browser-results.json`.

## Little Word Garden

### QA-C-01 (Major): paused practice item lost; helped answer recorded as independent. FIXED
- Change:
  - `session-resume.js` `kind()`: while a Skill Practice session is active and not finished, it returns the current item's screen (`question`/`spelling`), even after the menu is closed.
  - New `normalize()`: older checkpoints written by the previous build with `dialog:null` during practice are treated as that item, so existing checkpoints stay compatible and reopen with their saved help.
  - `restore()` therefore always rebuilds the current practice item.
  - `continuous-practice.js`: new `resumeCurrentPractice()`. "Resume practice in this tab" uses it, and so does every garden challenge object (`chest`, `syllableItem`, `posItem`, `blankItem`, `tenseItem`, `compoundItem`) while practice is active. Scene objects can no longer start a different flow during practice.
  - `openQuestion` wrapper: an unanswered question that is reopened with the same type, room, text and answer keeps `qAttempts`, `qUsedHint`, its wrong (disabled) choices and the visible hint. This applies in adventure mode too.
- Evidence:
  - `check-resume-review-fixes.cjs` covers: pause, close menu, reload; restored attempts, hint and disabled wrong choice; Resume practice; scene object then answer gives `{independent:false,attempts:2,hint:true}`; the in-tab variant; adventure reopen; spelling practice; a legacy `dialog:null` checkpoint.
  - QA repro via adapter: QA-C-01, 01b and 01c are not reproduced.
  - Browser (Chrome, 360 px and 1366 px): restored item `{"attempts":1,"hint":true,"wrongDisabled":true,"label":"Next question"}`; result `independent:false`.

### QA-C-02 (Minor): teacher Save silently overwrote the saved game. FIXED
- Change: `newAdventure` wrapper. When the call comes from Teacher Save and remembering is on and the existing checkpoint still matches the lesson, the checkpoint is kept and the teacher-started game does not autosave over it. A relevant change (words, banks, skills, saved letter-help) makes the checkpoint stale, and the new game is then saved normally.
- Evidence: regression (unchanged Save keeps room 2 and seal; a changed letter-help setting starts a new saved game). Repro QA-C-02 is not reproduced.
- Limitation: after an unchanged teacher Save, the new adventure on screen is not remembered until a mode is chosen from the menu. The kept checkpoint is offered through Resume saved game.

### QA-C-03 / 03b (Minor): opt-out not persisted when the preference write fails. FIXED
- Change: `forgetPreference()` removes `little-word-garden-session-v1-enabled` with `removeItem`. It writes `'false'` only when `removeItem` does not exist. Existing stored `'false'` values still read as off. If removal throws while `'true'` is still stored, the note says remembering may turn on again next visit.
- Evidence: regression (setItem quota failure: preference key removed, reload stays off, no autosave; removeItem failure: warning shown). Browser: after Clear, both keys are `null`.

### QA-C-04 (Polish): restored practice labels. FIXED
- Change: new shared `applyPracticeLabels()`, used by a fresh draw, an in-tab resume and restore.
- Evidence: regression and browser (`Next question`, `Question 1 of 5 · Tricky words`, and the spelling `claim` label).

### QA-C-05 (Minor): half-applied checkpoint; failure note overwritten. FIXED
- Change:
  - `validate()` requires a practice question's `question.type === skill`, and a practice item's screen must match its skill.
  - `restore()` snapshots game state and rolls it back if any later check throws.
  - The failed checkpoint is marked (`failedCheckpoint`), so Resume is hidden for it, and `refresh()` shows "could not be restored safely" after the menu opens (the inner menu is called without the saving wrapper).
  - Starting fresh replaces it without a question.
- Evidence: regression QA-C-05 (rejected before any mutation) and QA-C-05b (a forced late failure is rolled back, the note persists, Resume is hidden). Repro: `validate accepted=false`, state unchanged.

### QA-C-07 (Minor): unsaved letter-help toggle invalidated the checkpoint. FIXED
- Change: the signature uses `activeSupport`, which is committed only on a successful Teacher Save. Closing Teacher settings without saving restores the checkbox to the active value. Live play therefore no longer reads the draft value either.
- Evidence: regression and repro (`restore` returns true).

### A11Y-C-14 (Minor): focus lost after Clear. FIXED
- Change: after a successful clear, focus moves to `#rememberGarden`. After a failed clear, it returns to the still-visible Clear button.
- Evidence: regression and browser (`focus:"rememberGarden"`).

### A11Y-C-15 (Major): resume paths depended on `window.confirm()`. FIXED
- Change:
  - New in-page `<dialog id="gardenConfirm">` (`aria-labelledby`/`aria-describedby`, labelled native buttons) in `index.html`. It is used for Start fresh, Clear and Stop remembering.
  - Cancel is focused first, Escape cancels, and focus returns to the opener or moves to a sensible target.
  - `window.confirm` is used only if `<dialog>` is unsupported, and it fails open.
- Evidence:
  - Regression: `window.confirm` returning false has no effect; Cancel/Yes/Escape behave as above.
  - Browser: in an iframe with `sandbox="allow-scripts allow-same-origin"` (no `allow-modals`) the saved game can still be replaced.
  - In that cross-origin sandboxed frame, Chrome logs "Blocked autofocusing … cross-origin subframe" and a focus-without-user-activation notice. Initial focus inside a cross-origin embed is therefore not guaranteed. This should go to the site embed owner.

### A11Y-C-16 (Minor): misleading "Resume saved game" text. FIXED
- Change: the confirmation is asked only when a resumable checkpoint exists. A stale or failed checkpoint is replaced without asking.
- Evidence: regression.

### A11Y-C-17 (Polish): status note rewritten on every save. FIXED
- Change: `refresh()` writes the note only when the text differs.
- Evidence: regression (0 writes across 5 saves).

## Silly Story Builder

### SP-C-01 (Major): clear-all undone by another tab or a bfcache page. FIXED
- Change (`index.html`, `story-tools.js`):
  - The draft store now carries a `generation` (incremented by Clear all) and a per-draft `cleared` counter (incremented by Clear this draft). `readDrafts` validates both, and old payloads read as 0.
  - `saveDraft()` re-reads storage first. If this tab is behind a clear, it drops its stale words and does not write. Otherwise it merges only the current draft into the stored object, so it never writes a stale copy of other drafts.
  - `render()` runs the same check first.
  - A `storage` listener and a `pageshow` listener (only when `persisted`) reload drafts and clear the on-screen words, with a status note "Saved drafts were cleared in another window or tab…".
  - If storage is denied, behaviour is unchanged and stays in memory only.
- Evidence:
  - `story-crosstab-clear.cjs` now prints `false / false / undefined`.
  - `tests/review-fixes.test.cjs` covers render, input, storage event, pageshow, per-draft clear, merge and legacy payload.
  - Browser (two real tabs in Chrome): the stale tab is cleared by the real storage event, and typing afterwards does not restore the old draft.
- Not done: the reviewer's optional "Close other tabs first" text. The confirmation now says the clear applies "in every open tab of this game".

### SP-C-03 (Minor): "add your own names". FIXED
- Change: `narrator.js` now reads "add made-up names". I searched all child-facing copy. The only remaining real-name text is the "rather than your real name" warning. "Upload your own avatar" is teacher-facing and belongs to SP-C-02, which awaits the owner.
- Evidence: string regression in `review-fixes.test.cjs`.

### SP-C-03c (Polish): ambiguous Clear-this-draft failure. FIXED
- Change: on failure the message reads "Cleared in this tab only. Deleting the saved copy could not be confirmed, so it may come back when the page reloads." On success: "This draft was cleared."
- Evidence: regression with denied storage.

### A11Y-C-18 (Minor): clear result only in a hidden, short-lived toast. FIXED
- Change:
  - Clear all writes its result to the always-rendered `#draftPrivacyStatus` (`role=status`) in the open dialog, and mirrors it to the in-game draft notice.
  - `toast()` now shows the element before setting its text, 50 ms later, and stays for 8 s instead of 2.6 s.
- Evidence: regression and browser.
- Limitation: no screen reader was used.

### A11Y-C-19 (Minor): dialog closed and discarded unsaved edits; stale failure message. FIXED
- Change: Clear all keeps Teacher settings open, so unsaved fields remain. The status says "Unsaved changes in this window are still here; choose Save to keep them." `#draftPrivacyStatus` is emptied whenever settings open.
- Evidence: regression (unsaved title kept; a stale failure is removed on reopen) and browser.

### A11Y-C-20 (Polish): voice list rebuilt on every voiceschanged; double announcement. FIXED
- Change:
  - `speech.js` keeps a signature of the on-device voice set. `voiceschanged` rebuilds the list only when that set changes, and it defers the rebuild while `#voiceChoice` has focus, then refreshes once on blur. The "Use Preview voice…" hint is no longer overwritten by repeated events.
  - `#voiceChoice` no longer has `aria-describedby="voiceStatus"`. The status keeps `role=status`, so each message is announced once.
- Evidence: regression with a mocked `speechSynthesis`.
- Limitation: not tested against real Chrome or Android voice loading.

### Not changed, by instruction (owner decision pending)
- SP-C-02 (adult gate / avatar upload) and SP-C-03b (auto-restore on shared devices): untouched.

## Test runs (Node v22.23.5)
- Garden: all 9 `check-*.cjs` pass, including the new `check-resume-review-fixes.cjs`. I confirmed the new file fails on the original `session-resume.js`/`continuous-practice.js`.
- Story: `tests/improvements.test.cjs` and the new `tests/review-fixes.test.cjs` pass. The new test fails on the original files.
- QA `garden-repro.cjs`, run unmodified: QA-C-01, 01b, 01c, 02, 04, 04b, 05 and 07 are not reproduced. QA-C-03 and 03b print REPRODUCED only because that script never answers the new in-page dialog, so the opt-out is never confirmed. Through `fixes/garden-repro-dialog.cjs` (same steps, dialog answered) every ID is not reproduced.
- Safety `story-crosstab-clear.cjs`: after clear `false`; stale tab `false`; reload `undefined`.
- `python3 studio/check_games.py --output implementation/2026-12-21-claude/checks-after-garden-story.json`: TOTAL 94, PASS 94, FAIL 0. This includes the new regressions and results from other agents' concurrent work in other games.
- Headless Chrome (`garden-story-browser-smoke.cjs`): 29/29 PASS at 360×640 (touch) and 1366×768. No page errors, no console errors on the game pages, and no request outside 127.0.0.1.

## Remaining limitations and next steps
- Not tested: Firefox, WebKit/Safari, real Android or iOS devices, a real screen reader (NVDA, VoiceOver, TalkBack), 200% zoom, and voice loading on real devices. These remain required coverage.
- Visual styling of `#gardenConfirm` relies on the game's existing `dialog`, `.actions` and `.primary` CSS. I have not reviewed it with screenshots.
- In cross-origin embeds, Chrome blocks programmatic focus without user activation. This affects the Garden's existing startup focus (pre-existing) and should be checked by the site embed owner.
- Next owners: QA re-runs both repro scripts on the new fingerprints; Accessibility re-checks A11Y-C-14..20; Safety/Privacy re-checks SP-C-01/03/03c. The owner still needs to decide SP-C-02 and SP-C-03b. The Game Director should record these handoffs in each game's status.md.
