REVISE

# Learning effectiveness: Piano Parade with the band
Reviewer: learning-analyst. Date: 2026-12-25. Scope: frozen build, commit 78844fd, before release.

Build: homepage dist aggregate SHA-256 `8ac4175fcd4c5a67dcd9ff9822215cc3691215e67021d72d0c2b3aa15017c84c` (427 files), recomputed and matching after testing.

| Input | SHA-256 |
|---|---|
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |
| brief.md | bb6225b96eba4d25846f480fa419206cd2941117b9d8c3c6b8624662cb243632 |
| learning-spec.md | f48fbe5d6212a22e48ea09adaec20674cb7f67fb60697faea8826253b37d51bb |
| design.md | 3c56fb809dcd17c68d0e328e1d4631ee1e1fb364ae7b53f4d9f3e35f1533a396 |
| status.md | 7a6ce9fe014a680557ccee03329b0b3cdf9f440e31762b5c5e0af5acfd581507 |
| song-list.md | fd92d807f283ec1d24b20279f1252fdc16d7b2b97c323c9ea699ae8410caf57a |
| piano-band/engine.js | fdc1d5aa7aa988563bc76b6f4b2bf938d8c362f6a098efce64bafa4d7f63a0e7 |
| piano-band/songs.js | b731a415c128df6dd05d206d952bce0897eb629b98466491c7cba9f0b58ded2d |
| piano-band/tunes.js | 2ac6161eafffd76af50f2c8eeead2b20fc27aa82637a946d8204d6465e7b9980 |
| piano-band/app.js | a3caee02e09baabaa076e742064b54b8e58b7e8e2baebb41c2469b68415a6344 |

The first-round qa.md was read in part and the other two reviews were searched for scoring and Learn issues. Their recheck was still running. There is no content.json; tunes.js and songs.js were used.

## Verdict
REVISE for one Major, PB-LA-01. No Blocker: no skill-free method tried earned a star. Whether children learn from or enjoy the game is unknown, because no child has played it.

## Checks and evidence

### Skill-free wins (Node, engine.js)
The engine was stepped at 60 frames a second, as app.js does. Each method ran on all 86 songs, 3 levels, at 50% and 100% speed: 516 runs.

| Method in Play | Key stars | Beat stars | Best first-try share |
|---|---|---|---|
| All keys on each note, each pulse, or every 0.1 to 1 s (11 variants) | 0 | 0 | 65% |
| Sweeping or random mashing, 0.03 to 0.4 s apart (10 variants) | 0 | 0 | 39% |
| Random key on each note | 0 | 0 | 31% |
| Most common key, on each note, pulse, or every 0.1 to 0.5 s (6 variants) | 0 | 0 | 69% |

Learn, 258 song levels: sweeping up, down, or commonest key first earned 0 key stars (best 70%). It always finishes, because Learn waits for every note. See PB-LA-01.

### Presses that do need the right key

| Method in Play | Key stars of 516 | Beat stars of 516 |
|---|---|---|
| Mouse or focused key, one press per chord | 516 | 516 |
| Right keys, always 0.13 or 0.2 s late | 516 | 0 |
| Right keys, always 0.3 s late | 453 | 0 |
| Right keys, always 0.44 s late | 423 | 0 |
| Right key plus the key beside it | 0 | 515 |
| Right key pressed twice, 0.2 s apart | 0 | 508 |

A mouse press must still land on a right key, so whole chords are not a skill-free win.

### Browser (Chromium, sound off)
- Learn, Twinkle, Easy, sweeping the home row: 2 of 24 right first try. The end screen said "The band loved that!" and "You learned Twinkle, Twinkle." Buttons: Try Intermediate, Start again, Songs.
- Play, Hot Cross Buns, Easy, three presses during the song: 0 of 16. Buttons: the same three, with Try Intermediate first.
- Play, Mary, Easy: the key marker was on 0.21 s after the note and off, with "Keep going!", by 0.31 s. A press at 0.39 s still counted.
- No page errors.

## Do the claims match what is measured?
- **Goal 1, find the key:** it shows that a child can match a marked, falling, usually named note to a key in time. It does not show knowledge of note names, reading music, or playing from memory. learning-spec.md says this, and the on-screen "Right key first try" is fair. "You learned" is not (PB-LA-01).
- **Goal 2, keep the beat:** it shows presses near the beat on the right key. Steady timing on wrong keys earns nothing. The marker lights 0.22 s before the note, so a quick reaction could also land on time. It is not proof of an inner beat.
- **0.45 s late window:** sensible. It lets a slow but correct child show goal 1 without earning goal 2. The limit is fast songs, where a very late press can meet the next note of the same key.
- **0.12 s beat window:** plausible but untested for ages 5 to 8. It is the same in seconds at every speed.

## Levels

| At full speed | Easy | Intermediate | Hard |
|---|---|---|---|
| Notes per song, median | 26 | 44 | 59 |
| Typical gap between notes, median song | 1.20 s | 0.56 s | 0.42 s |
| Songs with a typical gap under 0.5 s | 3 | 32 | 51 |
| Shortest gap in any song | 0.42 s | 0.10 s | 0.09 s |
| White keys shown | 8 | 8 to 9 | 8 to 11 |

Within a song the steps are sensible. Easy suits the age range on paper. Many Hard parts at full speed look out of reach for most 5 to 8 year olds; that is a judgement, not a measurement. Across songs "Easy" varies widely: William Tell has 0.42 s gaps and Gymnopédie 2.37 s.

## Simulated learners, not child evidence
Five runs per song and level. The error rates and timing spreads are my guesses, so these show how scoring reacts, not how children will do.

| Profile (wrong keys, skipped notes, average lateness, spread) | Easy 100%: key / beat stars | Easy 50% | Hard 100% |
|---|---|---|---|
| Struggling (20%, 15%, 0.12 s, 0.20 s) | 3% / 0% | 3% / 0% | 0% / 0% |
| Typical (8%, 5%, 0.05 s, 0.11 s) | 72% / 16% | 74% / 15% | 23% / 3% |
| Advanced (3%, 1%, 0.01 s, 0.06 s) | 99% / 100% | 99% / 99% | 97% / 81% |

- **Struggling:** finishes, sees few stars, and is offered a harder level (PB-LA-01).
- **Typical:** often earns the key star on Easy and rarely the beat star. Slowing down did not help the beat star, because the window stays 0.12 s and the simulated spread stays the same.
- **Advanced:** has room to grow through Hard.

## Findings
Severity follows evidence and impact, highest first. Paths are inside `dist/piano-band/`. All are open. Owner: game developer unless stated.

| ID | Severity | Steps | Expected | Actual | Smallest fix |
|---|---|---|---|---|---|
| PB-LA-01 | Major | Finish Learn by sweeping keys, or Play with 0 right | The end screen claims only what was shown and offers a sensible next step | Learn says "You learned" the song at 2 of 24. Both modes offer a harder level whatever the result. Learn has no button to Play, and Play starts at 100%, although learning-spec.md puts slow Play next | In `finish()` and `overlay()` (app.js): say "You played all of {title}"; show the harder button only when the key star is earned in Play; after Learn, show "Play slowly with the band" instead, starting at 70%. Add the Korean lines |
| PB-LA-02 | Minor | Press every right key on time, and touch one in four again 0.2 s later | Finding each key first try is credited | 0 key stars on all 86 Easy songs. Each repeat marks the next note as not found first try | In `press()` (engine.js), count a repeat of the key just played within 0.4 s as an extra without marking the next note. In a scratch copy this gave 86 of 86, and every skill-free Play method above still earned nothing |
| PB-LA-03 | Minor | In Play, wait 0.3 s after a note | The key stays marked while a press still counts | The marker and falling note go at 0.22 s; presses count until 0.45 s | In `draw()` (app.js), keep the key outline on missed notes until `E.LATE` |
| PB-LA-04 | Minor | Compare Easy William Tell with Easy Gymnopédie | A child or teacher can pick a manageable song | Cards show seconds and note count, but no pace | Add a slow, medium or fast picture and word to each card from its typical note gap |
| PB-LA-05 | Minor | Play a Hard chord song by mouse | The score reads as what the child did | One press is reported as two or more right keys, while touch needs each key | Note the difference in learning-spec.md; do not compare mouse and touch scores. Owner: Learning Designer |
| PB-LA-06 | Minor | Read design.md, Scoring | It matches the build | It omits the 0.45 s window, repeated touches and the limit on extra presses | Update design.md. Owner: Game Designer |

## Ideas for later, not needed for release
- After the key star, offer a round with note names or markers off, to test knowing over following.
- Adjust the 0.12 s window only if the playtest shows steady children missing the star.
- Local events, in memory only: song and level, note index, first-try result, early or late in 0.1 s steps, mode, speed, input type, and coarse play time. No identifiers and nothing sent.

## Learning and fun, kept separate
- **Learning:** the repeated action is the skill, and Listen, Learn and Play are well ordered in the spec. Learn has no clock, so it can prepare key finding but gives no timing practice beyond hearing each phrase. Transfer to Play is unmeasured.
- **Fun:** familiar songs, no failing out and a band that never stops are promising. Enjoyment is unknown.

## Untested coverage and limitations
- No child, teacher or real device was involved, and no playtest data was supplied. Item difficulty and common mistakes cannot be reported.
- Runs used exact computer timing. Device sound delay could affect the beat star.
- Tune accuracy, sound quality and Korean wording were not reviewed.
- Test scripts were temporary and are not saved in the repo; the tables give their settings.

## Recheck history and conclusion
First review. Recheck PB-LA-01 on the new build, and rerun the skill-free table if engine.js changes. Next: Game Director routes fixes, then the owner decides on a playtest using playtest-plan.md.
