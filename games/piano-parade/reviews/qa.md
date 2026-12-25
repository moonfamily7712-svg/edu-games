FAIL

# QA: Piano Parade with the band
Reviewer: qa-tester (independent of the developer). Date: 2026-12-25. Scope: frozen build, before release.

Build: `games/moons-game-corner/.sites-checkout/dist/piano-band/`. Homepage dist aggregate SHA-256 `2ad07e087b5a49382f5ad7d0089d5509cbd4fb975c0c41111c8ff7442dfe8f60` (384 files), recomputed before and after testing: unchanged. Git HEAD at the start `240aea193699c108b0493547c31f174d5a04f2bf`.

| Input | SHA-256 |
|---|---|
| brief.md | bb6225b96eba4d25846f480fa419206cd2941117b9d8c3c6b8624662cb243632 |
| design.md | 3c56fb809dcd17c68d0e328e1d4631ee1e1fb364ae7b53f4d9f3e35f1533a396 |
| song-list.md | ec37b6211e90f486cbe074b7f0c29cf8eb27c6d3797b648ba6953f3b8e57d208 |
| CHATGPT_HANDOFF.md | 5a81e0406599e8bba24968c6c62535845b96c1a3a426a0d8f33200612543247a |
| status.md | 7a6ce9fe014a680557ccee03329b0b3cdf9f440e31762b5c5e0af5acfd581507 |

## Verdict
FAIL: eight Major defects reproduced, and required coverage is untested. No Blocker defect and no page error found.

## Findings
Paths are inside `dist/piano-band/`. All findings are open. Suggested owner is the game developer unless stated.

| ID | Severity | Where | Steps | Expected | Actual | Suggested fix |
|---|---|---|---|---|---|---|
| PB-QA-01 | Major | app.js:63 | Learn: play the last note, then pause (Escape, Settings, or switch tab or window) within 0.7 s. Stay paused over 0.7 s, then Continue | The song finishes | It never finishes: no note is waiting and no key does anything. Only leaving or restarting helps. After an earlier phrase, playback is late or shifted | Store "phrase complete" as game state and act on it in `tick`, not in a one-off timer |
| PB-QA-02 | Major | app.js:63, 66 | Learn, "play each phrase back" off. Play Twinkle correctly, one key every 0.25 s | All 24 notes are played | "Finished" after 12 of 24. Each press before the phrase timer fires starts another timer, and each timer skips a phrase. With default settings and Skip pressed at once, 10 of 24 | Allow one timer per phrase and check the phrase number when it fires |
| PB-QA-03 | Major | app.js:88 (drawing), 61, 48 (judging) | Set Sound delay to 300 ms. Press exactly when each drawn note reaches the line | Presses count | 0 of 8 counted, 8 extras. Judging moves by the delay but the falling notes do not | Draw the notes and arrows at song time minus the delay |
| PB-QA-04 | Major | engine.js:14-18 | Press every right key once, in order, always 0.25 s late. Or touch one key twice, 70 ms apart | "Right key first try" measures the key | 0.25 s late: key star lost on all 270 song levels (Mary, Easy, 0.3 s late: 0 of 30, 30 extras). 0.18 s late, inside the window: lost on 20 levels, because a late press is given to the next repeat of that key. A double tap spoils the next, different note | Judge key and timing separately. Give a late right key to its own note. Ignore a same-key bounce under about 120 ms when no such note is waiting. Learning Designer to confirm |
| PB-QA-05 | Major | app.js:29-34, 72, 119 | On a slow connection, start a song and open Settings, or press Pause, while it says "Getting the band ready" | The song waits | It starts behind the Settings window (3 notes missed in the test); Pause is ignored | Remember a pause request while loading. Before starting, check that and whether Settings is open |
| PB-QA-06 | Major | audio.js:12-14, app.js:32 | One recording never arrives | Play starts without it | Still "Getting the band ready…" after 20 s with dead keys. Contradicts "The game works the same if sound is off or cannot start" | Time-limit loading (about 5 s), then start |
| PB-QA-07 | Major | teacher.js:19-22, app.js:75-79 | Pause a song, Settings, Next student, Yes, Done, Continue to the end | The new student starts clean | The previous student's 97% was saved as the new student's best | Return to the song list on Next student, as the language switch does |
| PB-QA-08 | Major | app.js:10 | Piano open in one tab. Homepage Next student in another. Change the speed in the piano tab | Scores stay cleared | All cleared scores come back: `save()` writes its in-memory `best` over storage | Listen for `storage` and `pageshow` and reload `best`. Write `best` only when a score changes |
| PB-QA-09 | Minor | app.js:72 | Pause, Continue, pause again during the countdown; repeat 20 times | The song does not move | It moved 5.0 s and 3 notes were missed: 0.25 s each time | Do not call `tick` when pausing from the countdown |
| PB-QA-10 | Minor | app.js:27 | Hold Enter on a focused piano key, or on a song's Play button | One press | 34 presses from one hold. On the song button, pause flickered 15 times and ended paused | Ignore repeated Enter keydowns on buttons |
| PB-QA-11 | Minor | app.js:32, 115 | Start with Sound off, pause, turn Sound on, Continue | Sound plays | Silent for the rest of the song: recordings load only when a song starts | Load the recordings when Sound is turned on |
| PB-QA-12 | Minor | audio.js:14, 18 | One recording returns 404 | A nearby recording is used | Notes that use it are silent for the whole song (middle C in the test). The next song retries correctly | Choose the nearest recording that loaded |
| PB-QA-13 | Minor | app.js:20, 79 | Finish with 100% right keys but off the beat, then 70% on the beat | Best stays 100% | "Best 100% right keys" drops to 70%, because the best is picked by total score | Keep the best accuracy separately |
| PB-QA-14 | Minor | app.js:79-80 | Play a song and press nothing | Kind, honest message; nothing saved | "The band loved that!" and a saved "Best 0% right keys" | Use a neutral message and do not save when no note was hit |
| PB-QA-15 | Minor | app.js:92, engine.js:4 | Press as soon as the arrow appears on a key | It counts | The arrow shows from 0.30 s but the window opens at 0.22 s, so the press is an extra and spoils that note | Use the same limit for both |
| PB-QA-16 | Minor | songs.js `fromTune` levels | Full speed: William Tell Intermediate and Hard, Can-Can Hard, Wedding March Hard | Playable by young children | The same key repeats every 104 to 107 ms. 11 Intermediate and 39 Hard levels have notes under 250 ms apart (Bumblebee Hard 109 ms) | Set a minimum gap per level; the game plays the rest. Learning Designer |
| PB-QA-17 | Polish | app.js:89 | Für Elise, Hard, 800×360 | Notes are separate | Notes overlap, because the shortest drawn note is taller than the gap | Shrink the minimum height to the gap |
| PB-QA-18 | Polish | app.js:20 | Saved best without an accuracy value | Ignored | The card shows "Best undefined% right keys". Only from damaged data | Check the value before showing it |
| PB-QA-19 | Minor (process) | games/piano-parade/ | Compare files | Contract files present and current | content.json, copy.md and learning-spec.md are missing. The brief.md hash in status.md (`1664ff24…`) is stale. Greensleeves, Arirang and The Entertainer are in the proposed 50 but not in the build, and no reason is recorded | Game Director: add or waive the files, fix the hash, record the decision on the three songs |

Observation, not a defect against the brief: pressing the whole keyboard on every note earns the beat star on 257 of 270 levels (never the key star). Learning Analyst to judge.

## What passed
- All 90 songs × 3 levels played through the real page and key events with a virtual clock: every note reachable, full marks, no page errors (159 minutes of song time).
- All 270 finish in Learn when the player waits for each phrase. All 90 Easy songs end by themselves with no input.
- Perfect play scores 100% at all four speeds; no play scores 0.
- 10 s of random mashing: no star, no stuck keys. A held home-row key counts once.
- Band and notes within 0.01 s after three pauses. Hidden tab pauses and goes silent in all three modes.
- Rotating and resizing mid-song: 360×800, 800×360, 768×1024, 1024×768, 1440×900.
- Reload keeps settings and scores. Blocked storage: play, teacher login, Korean switch and an honest "NOT cleared" message all work.
- One 56 s song with sound in real time: 403 voices started, 403 released.

## Music data
Every bar adds up and every player note is on the keyboard and inside the song. I compared the well-known tunes with memory by reading the note text and saw no clear wrong melody. That is not a score check. 26 bars have a chord that shares under 30% of the tune (Habanera, St. Louis Blues, Blue Danube, Symphony No. 5 and others; `data.cjs` lists them). Many are normal, so use them as an ear-check list. 79 of 90 songs are under the brief's 45 seconds.

## Checks and evidence
Tests assert the expected behaviour, so they should turn to PASS when fixed.
- `node games/piano-parade/tests/qa/data.cjs`: fails on PB-QA-04 only.
- `node games/piano-parade/tests/qa/browser-qa.cjs [screenshot folder]`: Chromium 159.0.8154.112, headless, own localhost port. Use `ONLY=PB-QA-05` for one finding. Checks were run in groups, not as one full run.
- PB-QA-16, 17 and 19 have no failing test: 16 is an INFO line in `data.cjs`, 17 is visible in the rotation screenshot, 19 is a file comparison.
- The developer's 132 and 20 checks were not rerun.

## Untested coverage (blocks release unless the owner accepts it)
- Firefox and WebKit/Safari: not installed.
- Real phones, tablets, iPhone or iPad. Touch and rotation were emulated.
- Real sound output, wireless headphones, instrument balance, and whether tunes are recognizable by ear.
- Tunes against printed scores.
- A real 10-minute session with sound in real time. Long play was fast-forwarded with sound off; the longest real-time run was one 56 s song.
- Screen readers, non-QWERTY keyboards, stylus.
- Real tab switching (the hidden state was simulated), phone calls or other audio interruptions, and Back-button page restore for PB-QA-08.
- Children playing.
- Korean wording by a Korean reader.

## Recheck history
None yet. Next: developer fixes PB-QA-01 to 08, then QA retests on the new fingerprint.
