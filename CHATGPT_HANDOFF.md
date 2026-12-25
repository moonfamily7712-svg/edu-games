# Games project: handoff back to ChatGPT (from Claude, updated 2026-12-25)

Start from the newest `main` of the repository `moonfamily7712-svg/edu-games`. It includes PRs 1–10, plus the pull request that added this update (more browser and screen reader tests). It replaces every earlier zip and any older copy ChatGPT still holds. **Claude has not published or deployed anything.** The live sites should still show their older versions; nobody has checked them since.

To continue in ChatGPT, connect the repository (or upload the zip) and say: **"Read CHATGPT_HANDOFF.md, AGENTS.md and studio/POLICY.md, then continue from there. Do not publish until I say so."**

## Start here
1. Read `AGENTS.md`, `studio/POLICY.md`, and this file. Then read `implementation/2026-12-21-claude/CLAUDE-PASS-SUMMARY.md` and `implementation/2026-12-21-claude/TEACHER-LOGIN-AND-NEXT-STUDENT.md`.
2. Run `python3 studio/check_games.py --output implementation/chatgpt-start-checks.json`. The expected result is **148/148 PASS**. Claude's last run is in `implementation/2026-12-25-engines-and-screen-reader-checks.json`. Python 3 and Node.js are needed, with no packages to install.
3. Preview over HTTP, not `file://`:
   - Homepage and all seven games: `python3 -m http.server 8000 --directory games/moons-game-corner/.sites-checkout/dist`

## Newest changes (2026-12-24 and 25)
- **New piano game** in the homepage build at `dist/piano-band/`: falling notes with a band, recorded instruments, 86 songs, three levels, and a Korean mode in teacher settings. Read `games/piano-parade/CHATGPT_HANDOFF.md` before changing it.
- **Piano reviews and fixes.** Independent quality, accessibility, safety and learning reviews ran on 2026-12-25, and the defects they named were fixed. Reports: `games/piano-parade/reviews/`. Four songs were removed at the owner's choice.
- **One site for everything.** Word Garden and Story Builder are now copied into the homepage build, like Letter Catcher and Sentence Bridge. All Home links go to `/`. Change a standalone game first, then copy its whole `dist` into the bundle.
- **"Next student" now also locks the teacher area** in every game that has it. The homepage button clears student work in all seven games and keeps teacher settings.
- **The homepage piano card now opens the new game** (owner approved). The first game stays at `dist/piano/`, so old links work. Both share one saved record, so do not delete the folder or rename the storage key.
- **Letter Catcher says letter names by default.** "Cat" plays "C, A, T" and then the word. Settings saved before this change move over once. The five approved short-vowel recordings stay in the build but are off; the switch is in Teacher settings, Catch audio. The standalone game and the homepage copy are identical, and `check-letter-names.cjs` tests the change.

## How to publish (only after the owner says so)
On 2026-12-25 the owner chose "Move to Cloudflare Pages". OpenAI's ChatGPT Sites terms, section 2.5(d), do not allow public sites made mainly for children under 13. **Do not publish these games on ChatGPT Sites again.** Follow `PUBLISHING.md`. It also says what to do with the five old Sites. Their `.openai/hosting.json` files are kept only as a record.

The independent reviews cover the piano game, plus privacy for the whole site. The piano game was also tested in Firefox, Safari's engine family and the Orca screen reader. Real devices, Safari itself, other screen readers and children are untested. Under `studio/POLICY.md`, the owner must either have that done or explicitly accept the gap before release.

## What changed in the Claude pass of 2026-12-21
- **Independent reviews** of the Garden resume, Letter Catcher phonics, MathQuest described tasks and Story Builder privacy changes. The reports are in `implementation/2026-12-21-claude/reviews/`, and each finding ID is fixed in `fixes/*.md`. The one Blocker was fixed: the old word recorder had kept the microphone on after teacher settings closed.
- **MathQuest:** hints are no longer lost when the learner switches representation. Described-route answers are tracked separately and **do not count toward "Secure"** (owner confirmed: "that's fine"). The clock marker appears only after a recorded hint. A broken CSS line that hid button text was fixed.
- **Garden:** a paused practice question is rebuilt correctly, helped answers stay marked as helped, and the browser pop-ups are replaced by an in-page confirm dialog.
- **Story Builder:** "Clear all drafts" can no longer be undone by another tab, and the narrator now asks for "made-up names".
- **Teacher ID and password** (owner request) in every game, using the shared `studio/shared/teacher-auth.js`. Every game has a byte-identical copy, and a test enforces this. Only a salted PBKDF2 hash is stored on the device. First-time setup and a forgotten password require an adult check, and repeated wrong passwords trigger a waiting period. The Letter Catcher PIN migrates once.
- **"Next student"** in each teacher area, plus a homepage button that resets all the homepage games at once (seven since 2026-12-25). It clears only student progress and keeps teacher settings.
- **Short-vowel audio** in Letter Catcher is replaced with AI-generated sounds (Seed Audio via Higgsfield; the owner approved about 14.4 credits). The owner approved all five by ear. Provenance is in `games/little-letter-catcher/assets/LICENSES.md`. This resolves the CC BY-SA conflict (SP-C-10).
- The bundled `dist/letter-catcher/` and `dist/sentence-bridge/` folders in the homepage are byte-identical to their standalone builds, and `studio/shared/tests/sync.test.cjs` enforces this. When you change a standalone game, copy the whole dist into the bundle.

## What to test next (not yet done)
1. **Re-run the QA and accessibility reviews** of the six older games against the current fingerprints. Their earlier verdicts are stale. The piano game was reviewed on 2026-12-25.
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

## Not in the repository
Twenty-four original art files (about 33 MB) were left out of the export. `HANDOFF-OMITTED-ART.json` lists them. The games use smaller copies that are included. The originals should still be in the ChatGPT workspace; keep them there.

## Owner decisions still open
- **When to publish,** whether to accept the untested coverage first, and the drafted privacy notice for parents and teachers (it needs a contact email).
- **Piano:** which tunes sound wrong, and whether ages 5 to 8 is right. The Korean wording needs a Korean reader.
- **Separate student/teacher accounts:** plan only, in `implementation/2026-12-21-claude/STUDENT-ACCOUNTS-PLAN.md`. It needs a server, a privacy review and owner approval.
- **One login per homepage site:** all seven games now share one teacher login, and "Forgot password" resets it for all of them. Confirm that this is wanted.
- **Hosting/server logs** have not been reviewed. Make no whole-site "collects no data" claim until they are.

## Rules that still apply
Do not publish, spend money, or send player data anywhere without the owner's explicit approval. Only the Game Director writes `status.md`. Keep each game's decisions in `games/<slug>/status.md`.
