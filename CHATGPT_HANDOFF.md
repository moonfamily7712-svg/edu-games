# Games project: handoff back to ChatGPT (from Claude, updated 2026-12-25)

Start from the newest `main` of the repository `moonfamily7712-svg/edu-games`. It includes PRs 1–8, plus the pull request that added this update (homepage piano link). It replaces every earlier zip and any older copy ChatGPT still holds. **Claude has not published or deployed anything.** The live sites should still show their older versions; nobody has checked them since.

To continue in ChatGPT, connect the repository (or upload the zip) and say: **"Read CHATGPT_HANDOFF.md, AGENTS.md and studio/POLICY.md, then continue from there. Do not publish until I say so."**

## Start here
1. Read `AGENTS.md`, `studio/POLICY.md`, and this file. Then read `implementation/2026-12-21-claude/CLAUDE-PASS-SUMMARY.md` and `implementation/2026-12-21-claude/TEACHER-LOGIN-AND-NEXT-STUDENT.md`.
2. Run `python3 studio/check_games.py --output implementation/chatgpt-start-checks.json`. The expected result is **132/132 PASS**. Claude's last run is in `implementation/2026-12-25-homepage-switch-checks.json`. Python 3 and Node.js are needed, with no packages to install.
3. Preview over HTTP, not `file://`:
   - Homepage and its games: `python3 -m http.server 8000 --directory games/moons-game-corner/.sites-checkout/dist`
   - Garden: `python3 -m http.server 8001 --directory games/little-word-garden/.sites-checkout/dist`
   - Story Builder: `python3 -m http.server 8002 --directory games/silly-story-builder/.sites-checkout/dist`

## Newest changes (2026-12-24 and 25)
- **New piano game** in the homepage build at `dist/piano-band/`: falling notes with a band, recorded instruments, 90 songs, three levels, and a Korean mode in teacher settings. Read `games/piano-parade/CHATGPT_HANDOFF.md` before changing it.
- **The homepage piano card now opens the new game** (owner approved). The first game stays at `dist/piano/`, so old links work. Both share one saved record, so do not delete the folder or rename the storage key.
- **Letter Catcher says letter names by default.** "Cat" plays "C, A, T" and then the word. Settings saved before this change move over once. The five approved short-vowel recordings stay in the build but are off; the switch is in Teacher settings, Catch audio. The standalone game and the homepage copy are identical, and `check-letter-names.cjs` tests the change.

## How to publish (only after the owner says so)
Merging on GitHub does not change the live sites. They are ChatGPT Sites, and Claude has no access to them. The owner publishes from their own ChatGPT account.

There are five separate Sites. Each `games/<slug>/.sites-checkout/.openai/hosting.json` holds that Site's existing `project_id`. Keep these files unchanged so that ChatGPT updates the existing Site and does not create a second one.

| Site | Source folder | What it serves |
|---|---|---|
| moons-game-corner.leveljasmine3.chatgpt.site | `games/moons-game-corner/` | Homepage, piano, MathQuest, Mystery Rescue, and the homepage copies of Letter Catcher and Sentence Bridge |
| little-word-garden-moon-k7p.leveljasmine3.chatgpt.site | `games/little-word-garden/` | Word Garden (the homepage links here) |
| silly-story-builder-moon.leveljasmine3.chatgpt.site | `games/silly-story-builder/` | Story Builder (the homepage links here) |
| little-letter-catcher.leveljasmine3.chatgpt.site | `games/little-letter-catcher/` | Standalone Letter Catcher |
| sentence-bridge-moon.leveljasmine3.chatgpt.site | `games/sentence-bridge/` | Standalone Sentence Bridge |

For each Site:
1. Open the chat where the Site was made, or choose Sites in the ChatGPT sidebar and select edit.
2. Give ChatGPT the newest repository files. Tell it to replace the Site's old source with that game's `.sites-checkout/` folder and to keep the existing Site.
3. Ask it to save a version first, without deploying. Check the preview.
4. Publish only after the owner approves that preview. Then open the live address on a phone and check it.

The homepage Site has the piano change. Publishing it does not update Word Garden or Story Builder, which also have unpublished fixes. Steps 1, 3 and 4 follow OpenAI's help page "Creating and using ChatGPT Sites" as read on 2026-12-25. That page does not say how to bring in a repository or zip, so step 2 is untested.

The independent reviews and real-device checks below have not been done. Under `studio/POLICY.md`, the owner must either have them done or explicitly accept the gap before release.

## What changed in the Claude pass of 2026-12-21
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

## Not in the repository
Twenty-four original art files (about 33 MB) were left out of the export. `HANDOFF-OMITTED-ART.json` lists them. The games use smaller copies that are included. The originals should still be in the ChatGPT workspace; keep them there.

## Owner decisions still open
- **When to publish,** and whether to accept the missing reviews first.
- **Piano:** which tunes sound wrong, and whether ages 5 to 8 is right. The Korean wording needs a Korean reader.
- **Separate student/teacher accounts:** plan only, in `implementation/2026-12-21-claude/STUDENT-ACCOUNTS-PLAN.md`. It needs a server, a privacy review and owner approval.
- **One login per homepage site:** the homepage games share one teacher login, and "Forgot password" resets it for all of them. Confirm that this is wanted.
- **Hosting/server logs** have not been reviewed. Make no whole-site "collects no data" claim until they are.

## Rules that still apply
Do not publish, spend money, or send player data anywhere without the owner's explicit approval. Only the Game Director writes `status.md`. Keep each game's decisions in `games/<slug>/status.md`.
