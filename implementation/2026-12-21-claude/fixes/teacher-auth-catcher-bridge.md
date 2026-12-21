# Teacher login + Next student: Little Letter Catcher and Sentence Bridge (2026-12-21, game-developer)

Owner request (Dan, project timeline): "have a teacher's id and pw set up" and "include a reset button for the next student".
Developer change only. No reviewer has verified it, and no review verdict was changed. Nothing was published, installed or sent anywhere.

## Inputs (SHA-256)
- `studio/shared/teacher-auth.js` b3b6c86d4dfcb74434af6b45f6ab39b5876fff6bb1683a4f8c2e1ce60f59cf0f. Copied byte-identical into both dists. Not edited.
- `studio/shared/tests/teacher-auth.test.cjs` passes.
- `studio/POLICY.md`, `.claude/agents/game-developer.md`, `games/little-letter-catcher/status.md` (SP-C-05 context).

## Output fingerprints (from `implementation/2026-12-21-claude/checks-auth-catcher-bridge.json`)
- little-letter-catcher dist aggregate: 2d4d39404643bbfa334472f89deebab30112c23c741b9c3d6c5751b69e404835 (app.js 017b71a4…, index.html 3d7993aa…)
- sentence-bridge dist aggregate: f6604b8f5bfa2af99556920b33fa0350b28e27cb7c9d2e6e629bd117019bd8b2 (app.js 181722eb…, index.html 4f7133e5…)
- moons-game-corner dist aggregate: e24c62067f4b59c0cf3342a35f4ecbdb65de4810f5648472f6ce4bf9371eb79f
- Hub copies `games/moons-game-corner/.sites-checkout/dist/letter-catcher/` and `.../sentence-bridge/` match the standalone dists exactly (`diff -rq` shows no differences for either).

## What changed
### Little Letter Catcher (`games/little-letter-catcher/.sites-checkout/dist/`)
- `index.html` loads `teacher-auth.js` right after `speech-safety.js`. The speech guard is still the first script.
- The only way into the teacher area is the ⚙ Teacher button. It now calls `StudioTeacherAuth.requireTeacher(cb,{lang:'en',legacyPin})`. If `teacher-auth.js` is missing, the area does not open and a "Teacher area unavailable" message appears.
- Moving from the old PIN:
  - If an old `cfg.pin` exists, `legacyPin` compares the typed PIN with it.
  - When the old PIN is right, the teacher creates the new ID and password.
  - After any successful unlock, `dropLegacyPin()` deletes `pin` from `catcher-settings` and from every saved setup in `catcher-presets`. It does this only when the new login is actually saved in localStorage. If the browser refused to save the login, the PIN is kept so the teacher is not locked out after a reload.
  - All other settings, word lists, saved setups and media are left untouched.
- The "Change teacher PIN" field and the `pin` default are gone.
  - Save setup removes `pin` from the copy it saves.
  - Load setup and Reset defaults keep a not-yet-migrated PIN (`keepLegacyPin`), and never take a PIN from a saved setup.
- New "Classroom" section at the top of the settings:
  - **Lock teacher area** calls `lock()`, closes the modal and returns focus to the Teacher button.
  - **Next student** opens an in-page confirmation (not `window.confirm`) that lists what is cleared and what is kept.
  - Confirming calls `StudioTeacherAuth.nextStudent(['catcher-tutorial'])` and resets the in-memory game: it ends the session, stops audio, and resets score, lives, words, attempts, streak, word order, basket position, mode, the tutorial-seen flag, explorer title and character. It then shows the welcome screen.
  - The status message says what really happened. If the key could not be deleted, it names that key and says the progress may come back after a reload.

**Student keys cleared:** `catcher-tutorial` (sessionStorage; checked in localStorage as well).
- Code review found no other student storage. The only other keys are `catcher-settings` and `catcher-presets`, which are teacher data.
- Score, words, lives and the explorer and character choices exist only in memory.

**Kept:** `catcher-settings`, `catcher-presets`, media inside them, and `studio-teacher-auth-v1`.

### Sentence Bridge (`games/sentence-bridge/.sites-checkout/dist/`)
- `index.html` loads `teacher-auth.js` before `engine.js` and `app.js`. This game has no speech guard.
- Everything adult-only is inside `<dialog id="settings">`: settings, translation review (`pendingReviews`), the sentence bank editor, export with or without progress, import and restore, and progress deletion. The only thing that opens that dialog is `settings()`.
  - `settings()` now has exactly one caller, the gate callback in `openTeacher()`. A regression test asserts this.
  - Previously `$('teacher').onclick=settings` opened it directly.
- New "수업 도구" (classroom tools) section above the settings form:
  - **선생님 화면 잠그기** (Lock teacher area) locks the teacher login and closes the dialog.
  - **다음 학생** (Next student) shows an in-page confirmation with three choices:
    - **이 칸만 지우기** (clear this slot only) removes the selected explorer slot's profile.
    - **모든 칸 지우기** (clear all slots) removes every profile and every shuffled deck, and resets `lastProfile`. This is the clear-all option, which is useful when a shared device moves to a new class.
    - **취소** (cancel).
- Both clear choices also throw away the current in-memory practice session. That includes free-text answers still waiting for review.
- Progress shares the single key `moon-sentence-bridge-v1` with teacher config and the custom bank. So the profile is removed from inside the saved state, never by deleting the whole key. Success is confirmed by reading the saved copy back.
  - `nextStudent(keys)` from the shared module is not used here, because there is no key that holds only student data.
- The existing "선택한 익명 칸의 진도 지우기" (delete the selected slot's progress) and "모든 익명 진도 지우기" (delete all progress) buttons now use the same functions.
  - Before this change they reported success even when saving failed.
  - They still act immediately, as before.

**Cleared (slot):** `state.profiles[<selected explorer-N>]` and the in-memory `session`, `profile` and `q`.

**Cleared (all):** `state.profiles`, `state.decks`, `lastProfile` set back to `explorer-1`, and the session.

**Kept:** `config`, `custom` (the sentence bank and any added alternatives), `bankRevision`, `privacyRevision`, and the teacher login.

## Tests
- New `games/little-letter-catcher/.sites-checkout/check-teacher-auth.cjs`. It drives the real app code plus `teacher-auth.js` in the check-rounds VM harness, with a fake dialog DOM and real WebCrypto PBKDF2. It checks:
  - **First use:** the adult check comes first. Cancel and a wrong answer keep the area closed. A new login opens it, and the password is never stored in plain text. Lock closes the area. A wrong password is refused and the right one reopens it.
  - **Old PIN:** a wrong PIN changes nothing. The right PIN leads to creating a login, after which the PIN is removed from settings and saved setups, while group, custom words, goal, media and setups are kept. After that, only the new login is offered.
  - **Next student:** nothing is cleared before confirming, and Cancel keeps everything. Confirming clears `catcher-tutorial` and resets the game state and welcome screen, and settings, setups and login are byte-identical afterwards. A deletion failure is reported and names the key.
- New `games/sentence-bridge/.sites-checkout/check-teacher-auth.cjs`, in the same style on the check-game harness. It checks:
  - **Gate:** adult check (Korean), mismatched passwords refused, login creation, lock, wrong and right password.
  - **Single entry point:** `settings()` has one caller.
  - **Next student:** confirm and cancel, slot only (other slots, config, decks and login kept), all slots, and honest failure for both Next student and the old delete button.
- Changed existing tests (the gate is tested separately, so these only unlock first):
  - `sentence-bridge/check-game.cjs`: the harness now also loads `teacher-auth.js` and provides sessionStorage, WebCrypto, TextEncoder and btoa. It creates a login before its Teacher click.
  - `check-improvements.cjs`: also creates a login before its Teacher click.
  - Their assertions are unchanged.
- `python3 studio/check_games.py --output implementation/2026-12-21-claude/checks-auth-catcher-bridge.json`: **117/117 PASS**.
- Headless browser test, `implementation/2026-12-21-claude/browser/teacher-auth-smoke.cjs`:
  - Setup: Playwright with system Chrome 158 in headless mode. The hub dist was served on 127.0.0.1:8791. It ran at 360×640 (touch context) and 1366×768.
  - Results are in `teacher-auth-smoke.json`, and the 360 px screenshot is `teacher-auth-360-legacy.png`.
  - Letter Catcher: the old PIN was accepted, a login created and the PIN removed. Next student cleared the key and showed "Ready…". Lock worked, and the login worked again with the Enter key.
  - Sentence Bridge in a new tab: the same login was required. A wrong password was refused. The ID matched in a different letter case and settings opened. Next student cleared explorer-1 and kept the config. Lock worked.
  - No page errors. No requests left 127.0.0.1. The only failed request was the existing favicon.ico 404, which the script ignores.

## Limitations and notes
- **Shared login on the hub:** `studio-teacher-auth-v1` is per origin, so on Moon's Game Corner one teacher login covers every game served there. "Forgot password" removes it for all of them. Standalone hosts each have their own login. Being unlocked is per tab: a new tab asks again.
- **Classroom lock, not security:** anyone who clears the site data removes the login. The Korean adult check is a digit multiplication such as `14 × 6`, which older Sentence Bridge learners can solve.
- **SP-C-05 (Catcher, first opener creates the PIN):** this change puts an adult check in front of first-time setup. The finding stays OPEN until Safety re-reviews it and the owner decides.
- **Next student does not lock automatically.** The status text tells the teacher to lock before handing the device over.
- **20-minute idle expiry:** the expiry only applies when the area is next opened. A teacher area already open stays open.
- **Not tested:** real phones and tablets, Firefox and Safari, screen readers, and the pure-JS hashing fallback in a real browser. The module's own test covers that fallback.

## Changes needed in studio/shared/teacher-auth.js (reported, not made)
1. **`setupScreen`:** when the browser does not save the login (`!r.persisted`), the `saveFail` text is written and then `close(true)` runs straight away, so the teacher never sees it. It should stay visible or be returned to the caller.
2. **No public way to ask whether the login was saved:** Letter Catcher reads `localStorage[StudioTeacherAuth._keys.auth]` before deleting the old PIN. The module should expose `isPersisted()`.
3. **Optional:** an `onExpire` hook or a way to check `isUnlocked()`, so games can close an open teacher area after the idle timeout.
4. **Optional:** a harder Korean adult check (for example, numbers written in words), and a per-game key option if the owner does not want one login shared across the whole hub.

## Next handoff
- **qa-tester, accessibility-reviewer and safety-privacy-reviewer** review the fingerprints above. Specifically: focus order and screen-reader announcements in the `sta-dialog`, the in-page confirmation, SP-C-05 re-review, and the shared hub login.
- **Game Director** records this in both status.md files.
- **Owner** decides whether one login per hub is wanted.
