# Teacher login and "Next student" — 2026-12-21

Owner request (Dan, 2026-12-21 22:14 KST): "I think it would be best to have a teacher's id and pw set up" and "include a reset button for the next student, eventually I would like separate ids and pws for an account". Owner later confirmed described-route answers stay out of "Secure" ("3. that's fine").

## What was built
- `studio/shared/teacher-auth.js` — one shared module, copied byte-identical into every game (9 copies; `studio/shared/tests/sync.test.cjs` enforces this and the bundled-game sync).
  - Teacher ID + password (ID 3–40 chars, password ≥ 6). Only a salted PBKDF2-SHA-256 hash (120,000 iterations) is stored in this browser's localStorage key `studio-teacher-auth-v1`; pure-JS SHA-256 fallback where WebCrypto is unavailable. Nothing leaves the device.
  - First-time setup and "Forgot password?" require an adult check (two-digit × one-digit multiplication written in words in English; digits in Korean).
  - After 5 wrong tries: wait 30 s, doubling to a 5-minute maximum.
  - Unlock lasts for this tab and ends after 20 minutes without teacher activity, or at "Lock teacher area".
  - If the browser will not save the login, the teacher is told it lasts for this tab only (fixed after the developer reported the warning closed too fast). `isSaved()` added.
  - Accessible dialog: labelled fields, alert region for errors, Escape/Cancel, focus returned, 44 px controls, English and Korean strings.
- Gated teacher areas: Homepage (new Teacher panel), MathQuest, Mystery Rescue, Piano (clearing best scores only; play settings such as speed and sound stay open to every child as access needs), Letter Catcher (old PIN migrates once, then removed from settings and saved setups), Sentence Bridge (Korean), Word Garden (header and mode-menu entries), Story Builder (closes SP-C-02's missing gate: avatar upload, clear drafts, custom story).
- "Next student" with an in-page confirmation, honest failure messages, and teacher content kept:

| Game | Cleared | Kept |
|---|---|---|
| Homepage | All five homepage games below in one step | Everything teacher-made |
| MathQuest | gold, XP, completed missions, stats, story/overworld progress, question log, analytics/evidence, review, rewards | settings, language, question banks, named setups, topic choices, narrator/companions |
| Mystery Rescue | saved adventure/progress | lesson versions, words, pictures, challenges, settings, editor draft |
| Piano Parade | best scores/progress | speed, sound, note names, other play settings |
| Letter Catcher | `catcher-tutorial` (the only saved student item) + in-memory game | settings, presets, word lists, pictures, recordings |
| Sentence Bridge | current explorer slot (or all slots + question order) | settings, sentence bank |
| Word Garden | resume checkpoint + "remember" choice | categories/banks, pictures, voice, effects, rotation |
| Story Builder | all saved drafts (with the cross-tab clear counter) | teacher settings; addresses SP-C-03b |

Details and hashes: fixes/teacher-auth-catcher-bridge.md; browser/teacher-auth-hub/results.json; fixes/teacher-auth-browser-results.json (Garden/Story, 59/59 pass). Two developer runs (hub, Garden/Story) were cut off before writing their own reports; the coordinator verified their code with the full checker and its own browser check (below).

## Verification
- `python3 studio/check_games.py --output implementation/2026-12-21-claude/checks-auth-all.json` → **119/119 PASS** (adds shared module and sync tests plus per-game teacher tests).
- Coordinator browser check (browser/gate.cjs): every teacher entry on all 8 routes opens the login (adult check first on a fresh device); Piano's player settings intentionally stay open. Re-ran the 8-route × 5-viewport sweep (browser/sweep-after-auth.json): no errors, no external requests, no overflow.

## Limits (honest)
- This is a classroom lock, not account security. Anyone who clears the browser's site data removes the login (and teacher settings with it). A determined older child could solve the adult check.
- Logins are per website address: one login covers all homepage games; Garden and Story are separate sites with their own login.
- "Forgot password" removes the login for the whole site (keeps settings and progress).
- Not tested: real phones/tablets, Firefox/Safari, screen readers. Safety and accessibility re-review needed for SP-C-05 closure.

## Next: separate student and teacher accounts
See STUDENT-ACCOUNTS-PLAN.md. Requires owner approval and a privacy review before any build.
