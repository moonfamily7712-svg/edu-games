PASS

# Learning effectiveness: Piano Parade with the band
Reviewer: learning-analyst. Recheck: 2026-12-25. Build: commit ab2c953, before release.

Homepage dist aggregate SHA-256 `b1b93793626c23f95ebc11abbc7606103de34f6954383d1c20dc915dd05d7cb4` (427 files), recomputed and matching after testing.

Scope: PB-LA-01 to PB-LA-06, the skill-free methods, and whether the documents match the build. Nothing else was reviewed again.

| Input | SHA-256 |
|---|---|
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |
| brief.md | bb6225b96eba4d25846f480fa419206cd2941117b9d8c3c6b8624662cb243632 |
| learning-spec.md | 3ae58e4515eb9c48c7742df3fa2cde647040129b98163af708f31473bf500815 |
| design.md | 2867a4bbce25392baebea064512ba72c50a53ab35ee3b39d45f8984ccaea47b3 |
| status.md | 722cc3b322dce7fbf1f4693132a02729262f85c49deeb7801440f29a36876afc |
| piano-band/engine.js | 2ed28b258e18166426a0b5de4431e171ae1839897756d582a9c57df8636f6a6c |
| piano-band/songs.js | d1bbd4aa5013b3413f45c685496cf34cbd0d593855f1d7e9f1f7d9058340398d |
| piano-band/tunes.js | 2ac6161eafffd76af50f2c8eeead2b20fc27aa82637a946d8204d6465e7b9980 |
| piano-band/app.js | 815270c59b97601416269b4c921fc72ecc6ae3ce00ed16cb2c0cd096392f5f5c |
| piano-band/text.js | 90eb9d2e1ba38bddda15db0d2ece99fbd56fdf50e13c923722d4d63865c28af1 |

## Verdict
PASS for learning design. All six findings are closed, no skill-free method tried earned a star, and there are no new Blocker, Major or Minor findings. This is not evidence that children learn from or enjoy the game: no child has played it.

## Status of each finding
Severities are unchanged. Browser checks used Chromium with sound off and showed no page errors.

| ID | Severity | Status | Evidence on this build |
|---|---|---|---|
| PB-LA-01 | Major | CLOSED | Learn, Twinkle, Easy, sweeping keys: 2 of 24. The screen says "You played all of Twinkle, Twinkle. Next, try it slowly with the band." No harder level is offered. The slow button opened Play at 70%, and stayed at 50% when the speed was already 50%. The Korean version works the same way. Play with 0 of 16 offers no harder level; Play with the key star does |
| PB-LA-02 | Minor | CLOSED | Touching one note in four again after 0.2 s kept the key star in all 516 runs, including all 86 Easy songs at full speed. In the browser: 16 of 16, 4 extra presses, both stars |
| PB-LA-03 | Minor | CLOSED | The key outline on Mary stayed on until 0.46 s after the note, matching the 0.45 s window. The falling note itself still goes earlier |
| PB-LA-04 | Minor | CLOSED | Cards show a picture and a word. Easy William Tell is "Fast notes", Gymnopédie "Slow notes". At 50% speed William Tell becomes "Steady notes" |
| PB-LA-05 | Minor | CLOSED | learning-spec.md and design.md both say not to compare mouse and touch scores |
| PB-LA-06 | Minor | CLOSED | design.md now gives the late window, repeated touches and the extra-press limit, and they match engine.js |

## Skill-free methods, rerun
The engine was stepped at 60 frames a second on all 86 songs, 3 levels, at 50% and 100% speed: 516 runs per method.

| Method in Play | Key stars | Beat stars | Best first-try share |
|---|---|---|---|
| All keys, or all white keys, on each note, each pulse, or every 0.1 to 1 s (12 variants) | 0 | 0 | 48% |
| All keys 0.2 or 0.4 s late, aimed at the late window | 0 | 0 | 40% |
| Sweeping or random mashing, 0.03 to 0.4 s apart, or one fast sweep per note (13 variants) | 0 | 0 | 42% |
| Random key on each note | 0 | 0 | 36% |
| Most common key, on each note, pulse, or every 0.1 to 0.5 s (8 variants) | 0 | 0 | 69% |
| Two most common keys in turn (2 variants) | 0 | 0 | 46% |
| Last right key and a random key in turn, aimed at the repeat rule (3 variants) | 0 | 0 | 29% |

Learn, 258 song levels: sweeping up, down, or commonest key first earned 0 key stars (best 71%).

### Presses that do need the right keys

| Method in Play | Key stars of 516 | Beat stars of 516 |
|---|---|---|
| One mouse press per chord | 516 | 516 |
| Right keys, always 0.13, 0.2, 0.3 or 0.44 s late | 516 each | 0 |
| Right key plus the white key above it | 0 | 516 |
| Right key pressed twice, 0.2 s apart | 512 | 507 |
| Right key pressed twice, 0.35 s apart | 503 | 512 |
| Playing one note behind the song throughout | 19 | 2 |

- Children who are steadily late now get full credit for finding keys, with no beat star. Before, some lost it.
- All 19 key stars for playing one note behind came where the typical gap is 0.43 s or less, so the press still falls in the late window. The player must still know the right keys in order. This is a limit of fast songs, not a skill-free win.

## Do the documents match?
- **design.md and learning-spec.md:** yes, on windows, repeats, stars, level spacing, key counts, pace labels and the step after Learn.
- **Polish, PB-LA-07 (open, does not block). Owner: Game Designer.** design.md says a wrong key marks "the next waiting note". The engine also marks notes that have just gone by and could still be played. learning-spec.md has this right. Use its wording.
- **playtest-plan.md:** was out of date on the build, spec and closed findings. Corrected in this recheck.

## Simulated learners, not child evidence
Rebuilt from the first review's guessed error rates, five runs per song. Key / beat stars.

| Profile | Easy 100% | Easy 50% | Hard 100% |
|---|---|---|---|
| Struggling | 3% / 0% | 3% / 0% | 0% / 0% |
| Typical | 73% / 14% | 74% / 14% | 78% / 4% |
| Advanced | 99% / 99% | 99% / 100% | 100% / 100% |

The typical learner's Hard key star rose from 23% to 78%. The likely cause is fairer credit for late presses and repeats, but the simulation was rewritten, so do not read it as an exact comparison. Struggling learners are now sent to Learn or a slower speed instead of a harder level. The beat star stays rare for typical learners. Only a playtest can show whether 0.12 s is right.

## Learning and fun, kept separate
- **Learning:** the repeated action is the skill, and Learn now leads into slow Play. The key star shows that a child can follow a marked key. It does not show knowledge of note names, reading music or playing from memory. Real learning gains are unknown.
- **Fun:** familiar songs, no failing out and a band that never stops are promising. Enjoyment is unknown.

## Ideas for later, not needed for release
- After the key star, offer a round with note names or markers off.
- Local events, in memory only: song and level, note index, first-try result, early or late in 0.1 s steps, mode, speed, input type and coarse play time. No identifiers and nothing sent.

## Untested coverage and limitations
- No child, teacher or real device was involved, and no playtest data was supplied. Item difficulty and common mistakes cannot be reported.
- Browser checks used Chromium only. Runs used exact computer timing, so device sound delay could affect the beat star.
- Tune accuracy, sound quality and Korean wording were not reviewed.
- Test scripts were temporary and are not saved in the repo.

## History
- **First review, commit 78844fd**, aggregate `8ac4175fcd4c5a67dcd9ff9822215cc3691215e67021d72d0c2b3aa15017c84c`: REVISE for PB-LA-01. No skill-free method earned a star. Its original findings:

| ID | Severity | Steps | Expected | Actual | Smallest fix |
|---|---|---|---|---|---|
| PB-LA-01 | Major | Finish Learn by sweeping keys, or Play with 0 right | The end screen claims only what was shown and offers a sensible next step | Learn says "You learned" the song at 2 of 24. Both modes offer a harder level whatever the result. Learn has no button to Play, and Play starts at 100%, although learning-spec.md puts slow Play next | In `finish()` and `overlay()` (app.js): say "You played all of {title}"; show the harder button only when the key star is earned in Play; after Learn, show "Play slowly with the band" instead, starting at 70%. Add the Korean lines |
| PB-LA-02 | Minor | Press every right key on time, and touch one in four again 0.2 s later | Finding each key first try is credited | 0 key stars on all 86 Easy songs. Each repeat marks the next note as not found first try | In `press()` (engine.js), count a repeat of the key just played within 0.4 s as an extra without marking the next note. In a scratch copy this gave 86 of 86, and every skill-free Play method above still earned nothing |
| PB-LA-03 | Minor | In Play, wait 0.3 s after a note | The key stays marked while a press still counts | The marker and falling note go at 0.22 s; presses count until 0.45 s | In `draw()` (app.js), keep the key outline on missed notes until `E.LATE` |
| PB-LA-04 | Minor | Compare Easy William Tell with Easy Gymnopédie | A child or teacher can pick a manageable song | Cards show seconds and note count, but no pace | Add a slow, medium or fast picture and word to each card from its typical note gap |
| PB-LA-05 | Minor | Play a Hard chord song by mouse | The score reads as what the child did | One press is reported as two or more right keys, while touch needs each key | Note the difference in learning-spec.md; do not compare mouse and touch scores. Owner: Learning Designer |
| PB-LA-06 | Minor | Read design.md, Scoring | It matches the build | It omits the 0.45 s window, repeated touches and the limit on extra presses | Update design.md. Owner: Game Designer |

- **This recheck, commit ab2c953:** PASS.

Next: Game Director records this. The owner decides on a playtest using playtest-plan.md. Any change to scoring, songs or the end screen makes this verdict out of date.
