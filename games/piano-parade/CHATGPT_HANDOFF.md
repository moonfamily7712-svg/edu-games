# Piano game handoff for ChatGPT, updated 2026-12-25

Paste this to ChatGPT with the repository `moonfamily7712-svg/edu-games` connected (or the zip uploaded): **"Read games/piano-parade/CHATGPT_HANDOFF.md, AGENTS.md and studio/POLICY.md, then continue the piano game from the next steps."**

Start from the newest `main`. **Claude has not published anything to the live sites.** The steps for publishing are in `PUBLISHING.md` at the top of the repository.

## What the owner asked for
- "similar to guitar hero", with falling notes and background music "so that the music sounds like the original song".
- "Traditional and classical music, such as canon and fur elise"; "about 50 songs if possible"; third song Flight of the Bumblebee.
- After hearing computer-made tones: "make it sounds more like a piano". The game now uses recorded instruments. The owner has not yet said whether the new sound is right.
- "Can you do all of the songs from the original list in the game as well": all 60 are in, plus Flight of the Bumblebee.
- "Can you also include different levels. Intermediate and hard mods": every song has Easy, Intermediate and Hard. `fromTune` in `songs.js` makes the levels. The harmony notes added for Hard follow a rule and need a listening check.

- "Yes" to 13 famous folk, jazz and tango songs, then "All 22" for classical ones: 29 were added and 6 left out. On 2026-12-25 the owner chose "Take out all four": We Wish You a Merry Christmas, Lavender's Blue, Take Me Out to the Ball Game and St. Louis Blues. **86 songs remain.** `song-list.md` gives the reasons, rights and note sources.
- "make Korean translations of the songs that can be switched in teacher mode" and "all English in English mode, and all Korean in Korean mode": done. The switch is in Settings, For teachers, after the login.

## Where things are
| What | Where |
|---|---|
| New game | `games/moons-game-corner/.sites-checkout/dist/piano-band/` |
| Tunes and chords (83 songs, plain text) | `tunes.js` in that folder |
| Canon, Für Elise, Bumblebee, and the code that adds the band and levels | `songs.js` |
| All English and Korean wording, song titles and composers | `text.js` |
| Rules and scoring (no page or sound code) | `engine.js` |
| Sound, screen, computer keys | `audio.js`, `app.js`, `keys.js` |
| First piano game (58 songs), no longer linked from the homepage. Keep it so old links work | `dist/piano/` |
| Brief, learning spec, design, status | `games/piano-parade/` |
| Independent reviews and the tests they used | `games/piano-parade/reviews/`, `tests/` |
| Plan for a supervised child playtest | `games/piano-parade/playtest-plan.md` |
| Automatic tests | `.sites-checkout/tests/piano-band.test.cjs` |
| Browser test (needs Playwright) | `games/piano-parade/tests/browser.cjs` |
| One-file preview builder | `games/piano-parade/tools/build-preview.py` |

`teacher-auth.js` and `student-reset.js` are shared copies. Keep them byte-identical; tests check this.

## Run it
```
python3 studio/check_games.py --output implementation/chatgpt-piano-checks.json
python3 -m http.server 8000 --directory games/moons-game-corner/.sites-checkout/dist
```
Then open http://localhost:8000/piano-band/. The expected check result is **148/148 PASS**.

## To correct a tune
Edit its line in `tunes.js`. `C` is middle C, `C'` is an octave up, `C,` is an octave down, `:2` is two beats and `|` ends a bar. Give one chord per bar, or `C/G` to change halfway. The game refuses to load a song whose bars do not add up or whose chord count is wrong.

## Known limits
1. **Most tunes have not been checked against a printed score.** The first 61 were written from memory. `song-list.md` lists which newer ones came from written music. Least certain of the new ones: Rhapsody in Blue, Winter, Toreador Song, The Swan, Hallelujah Chorus, Pomp and Circumstance, Wedding March. Least certain of the first 61: Bingo, Here We Go Round the Mulberry Bush, Triumphal March, Habanera. The practice tunes' chords were chosen by a rule, not by a musician.
2. The assistant could not listen to the result. The owner's ear is the test.
3. Tested in Chromium, Firefox and WebKitGTK (Safari's engine family), and with the Orca screen reader in Firefox (`tests/engines/`). Not tested: real Android phones, iPhone or iPad, Safari itself, VoiceOver, TalkBack, NVDA, wireless headphones.
4. Independent quality, accessibility, safety and learning reviews ran on 2026-12-25. Every Blocker and Major code defect they named was fixed. None gives a full pass, because the coverage in item 3 is missing. `status.md` has the table.
5. Songs run about 15 to 57 seconds, shorter than the 45 to 90 seconds in the brief.
6. On a phone held upright, Hard level keys can be about 31px wide and black keys 24px. Sideways is better.
7. Ages 5 to 8 is an assumption.
8. The Korean was written by the assistant and needs a Korean reader. A new English phrase needs a Korean line in `text.js`; tests fail without it.

## Next steps
1. Get the owner's reaction to the sound and to the tunes, song by song. Fix what they name.
2. Check every tune against a public-domain score, the least certain first, and record the source.
3. Play on a real Android phone and an iPhone or iPad.
4. Run a small supervised playtest with children, using `playtest-plan.md`.
5. Ask before publishing. The homepage card already opens this game (owner said yes on 2026-12-25).

Before switching back to Claude, commit to a branch, open a pull request and update `games/piano-parade/status.md`.
