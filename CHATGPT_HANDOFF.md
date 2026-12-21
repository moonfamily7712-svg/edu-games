# Games project: handoff back to ChatGPT (from Claude, 2026-12-21)

Start from this package. It is the repository `moonfamily7712-svg/edu-games` at `main` after PRs 2–4, and it replaces the earlier `Games_Claude_Handoff.zip`. **Nothing has been published or deployed.** The live sites do not contain any of these changes.

## Start here
1. Read `AGENTS.md`, `studio/POLICY.md`, and this file. Then read `implementation/2026-12-21-claude/CLAUDE-PASS-SUMMARY.md` and `implementation/2026-12-21-claude/TEACHER-LOGIN-AND-NEXT-STUDENT.md`.
2. Run `python3 studio/check_games.py --output implementation/chatgpt-start-checks.json`. The expected result is **119/119 PASS**: 42 regression, 73 syntax, 4 integration/shared. Claude's last run is in `implementation/claude-final-checks.json`. Python 3 and Node.js are needed, with no packages to install.
3. Preview over HTTP, not `file://`:
   - Homepage and its games: `python3 -m http.server 8000 --directory games/moons-game-corner/.sites-checkout/dist`
   - Garden: `python3 -m http.server 8001 --directory games/little-word-garden/.sites-checkout/dist`
   - Story Builder: `python3 -m http.server 8002 --directory games/silly-story-builder/.sites-checkout/dist`

## What changed in the Claude pass
- **Independent reviews** of the Garden resume, Letter Catcher phonics, MathQuest described tasks and Story Builder privacy changes. The reports are in `implementation/2026-12-21-claude/reviews/`, and each finding ID is fixed in `fixes/*.md`. The one Blocker was fixed: the old word recorder had kept the microphone on after teacher settings closed.
- **MathQuest:** hints are no longer lost when the learner switches representation. Described-route answers are tracked separately and **do not count toward "Secure"** (owner confirmed: "that's fine"). The clock marker appears only after a recorded hint. A broken CSS line that hid button text was fixed.
- **Garden:** a paused practice question is rebuilt correctly, helped answers stay marked as helped, and the browser pop-ups are replaced by an in-page confirm dialog.
- **Story Builder:** "Clear all drafts" can no longer be undone by another tab, and the narrator now asks for "made-up names".
- **Teacher ID and password** (owner request) in every game, using the shared `studio/shared/teacher-auth.js`. Every game has a byte-identical copy, and a test enforces this. Only a salted PBKDF2 hash is stored on the device. First-time setup and a forgotten password require an adult check, and repeated wrong passwords trigger a waiting period. The Letter Catcher PIN migrates once.
- **"Next student"** in each teacher area, plus a homepage button that resets all 5 homepage games at once. It clears only student progress and keeps teacher settings.
- **Short-vowel audio** in Letter Catcher is replaced with AI-generated sounds (Seed Audio via Higgsfield; the owner approved about 14.4 credits). The owner approved all five by ear. Provenance is in `games/little-letter-catcher/assets/LICENSES.md`. This resolves the CC BY-SA conflict (SP-C-10).
- The bundled `dist/letter-catcher/` and `dist/sentence-bridge/` folders in the homepage are byte-identical to their standalone builds, and `studio/shared/tests/sync.test.cjs` enforces this. When you change a standalone game, copy the whole dist into the bundle.

## What to test next (not yet done)
1. **Re-run the QA, accessibility and safety/privacy reviews** against the current fingerprints. Every earlier verdict is stale.
2. **Real devices:** Android phone, iPhone/iPad, tablet; Safari and Firefox (including the Letter Catcher recording formats); touch and multitouch; true 200% browser zoom.
3. **Screen readers:** NVDA, VoiceOver and TalkBack, in English and Korean (MathQuest, Sentence Bridge). Cover the login dialog, the Next student confirmation, the MathQuest described routes, and the Garden confirm dialog.
4. **Teacher flows:**
   - Create a login on a fresh device; wrong password ×5 → wait.
   - Lock, reload, new tab; "Forgot password".
   - Letter Catcher PIN migration.
   - Next student in each game and on the homepage.
   - Blocked storage.
5. **Learning:** Learning Analyst/educator review of the described-route evidence policy and the new clock-marker rule; short supervised teacher/child playtests.

Claude's browser evidence: headless Chromium only, covering 8 routes × 5 viewports, blocked storage, and no speech synthesis (`implementation/2026-12-21-claude/browser/`).

## Owner decisions still open
- **Separate student/teacher accounts:** plan only, in `implementation/2026-12-21-claude/STUDENT-ACCOUNTS-PLAN.md`. It needs a server, a privacy review and owner approval.
- **One login per homepage site:** the homepage games share one teacher login, and "Forgot password" resets it for all of them. Confirm that this is wanted.
- **Hosting/server logs** have not been reviewed. Make no whole-site "collects no data" claim until they are.

## Rules that still apply
Do not publish, spend money, or send player data anywhere without the owner's explicit approval. Only the Game Director writes `status.md`. Keep each game's decisions in `games/<slug>/status.md`.
