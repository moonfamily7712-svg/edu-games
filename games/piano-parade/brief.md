# Brief: Piano Parade redesign

Status: PROPOSED 2026-12-23. Nothing built.

Inputs and SHA-256 (first 12): POLICY.md `a1584bef8740`, CLAUDE_HANDOFF.md `17d9db7222ee`, current `dist/piano/` app.js `eb7a3d92e781`, engine.js `ad5b56d8f164`, songs.js `570077af00a7`. Also the owner's words (in status.md) and the coordinator's findings.

## Subject and audience
Early music: finding keys and keeping a beat. Assumed audience: kindergarten and early elementary English learners, about ages 5–8. The handoff says this for the whole studio.

## Reading level and prerequisites
No reading or music needed to play. Songs are chosen by picture and sound preview. The chosen classical songs are harder than nursery tunes, so Easy levels matter.

## One-sentence game idea and core mechanic
A band plays a song you know, notes fall toward a piano, and you press each key as its note lands to play the tune.

**Why rebuild:** the current game has no backing music, stops the clock at every note, squeezes tunes into one octave, and has some wrong melodies. Pressing every key blindly can score 100%.

## 1–3 observable goals
1. **Find the key:** press the shown key first try for at least 8 of 10 notes.
2. **Keep the beat:** at a chosen speed with the band playing, start at least 7 of 10 notes within the timing window.

Extra presses count against goal 1. Thresholds are starting guesses for the Learning Designer.

## Session length and platforms
5–10 minutes: two or three songs of 45–90 seconds. Phone, tablet, computer; touch, mouse, keyboard.

## Must-haves and excluded scope
**Three choices per song, equally prominent, none preselected:**
- **Listen:** the full song plays while the notes fall.
- **Learn:** no clock. Notes wait. After each phrase, the game plays it back in rhythm with the band, so the tune is still heard.
- **Play with the band:** bass, chords and light drums never stop for a missed note. No failing out. Pause and retry any time.

**The song must stay recognizable:**
- The player's notes are the loud lead. A quiet guide melody plays underneath, on by default, and can be turned off. Otherwise a beginner who misses many notes hears only chords and loses the tune.
- Slower speeds slow band and notes together.
- Each song keeps its real tune shape. The keyboard shows the range that song needs.

**Access:** playable muted, using falling notes, a beat pulse and key highlights. Never color alone. Reduced motion. Songs too wide for a phone held upright need a design answer first; black keys are already only 29px wide.

**Keep:** teacher login, Next student, all input types, fair pause, held notes, note names, settings, and saved scores. New scores are stored separately because the scoring differs.

**First three songs (owner's choice):** Canon, Für Elise, Flight of the Bumblebee. The owner checks by ear that each is recognizable before more are made.

**Song levels:** each song has Easy, Intermediate and Hard note sets over the same complete arrangement. The game always plays the notes the child is not given, so the piece sounds whole at every level.
- **Canon:** Easy is the slow two-beat notes; Hard adds the running tune.
- **Für Elise:** Easy is the first note of each group and the landing notes; Hard is the whole right hand.
- **Flight of the Bumblebee:** the game plays the fast chromatic run. Easy is one key on each strong beat, Intermediate two per beat, and Hard short bursts of the real run with rests between. Slower speeds are available.

**Growing to about 50 songs (owner's target):** traditional and classical only. After the first three pass, add batches of about ten, simplest tunes first. The proposed list is in song-list.md: 32 tunes from the current catalogue, rearranged, plus 18 new ones. The 17 practice pieces are dropped. Each batch gets a score check and an owner listening check.

**Sound:** recordings of real instruments (piano, cello, violin, harp), not synthesized tones; owner request. Trim them to fit the 2 MB asset target. Credits are in samples/README.md.

**Music rights:** public-domain tunes, our own arrangements, instrument recordings licensed CC0 or CC BY. No existing song recordings or modern pop songs; those need licences.

**Look:** original, not a copy of Guitar Hero.

**Excluded:** song upload, microphone, online scores, multiplayer, sheet-music lessons, two-hand parts.

## Done criteria
- With titles hidden, the owner recognizes each of the first three songs, then each later batch,, in Listen and in a Play run with many misses.
- Every melody is checked against a named public-domain score.
- Blind key cycling cannot meet goal 1.
- Band and notes stay together at every speed and after pausing, on a real phone and tablet.
- All songs can be finished muted, by touch or keyboard alone, and in Learn.
- Existing settings and scores survive.
- All studio reviews pass on one build, then the owner playtests and approves.

## Assumptions and decisions
- **Catalogue:** the handoff said keep all 60 selections; the owner now asks for about 50 traditional and classical songs. Proposal: keep the shell, build separately, leave the old game live, and replace it only when the owner accepts the new catalogue.
- Of the 60, 17 are original practice pieces, not known songs.
- Wireless headphones delay sound; timing needs an adjustment setting.
- Melody errors are not yet checked against scores.

## Handoff
Outputs: brief.md, song-list.md, status.md. Blocker: owner go-ahead. Next: Learning Designer, then Game Designer. First build: Canon, Für Elise and Flight of the Bumblebee with all three choices.
