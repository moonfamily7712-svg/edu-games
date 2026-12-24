# Design as built, 2026-12-24

One assistant did this in sequence (game design, music arranging, build, testing). No separate specialist agents ran after the Game Director's brief, and no independent review has been done.

## Play
- **Listen:** the game plays everything and the keys light up.
- **Learn:** no clock. The next note waits. After each phrase the game plays it back with the band (Skip is available, and a setting turns it off).
- **Play with the band:** the band never stops. The player's notes are the loud lead, with a quiet guide tune underneath (setting).
- **Easy, Intermediate, Hard:** Easy is the strong beats and Intermediate the beats. Hard is every note, and where a tune is too simple for that to feel different, a second note from the song's own chord is added under the strongest beats. Every song has at least 20% more notes at each step (tested). The game plays the notes the player is not given. A mouse press or a single focused key plays a whole chord, because it can only press one key at a time.
- **Choosing a level:** the three buttons stay at the top of the song list, each card shows its number of notes, and the end screen offers the next level.
- **Keyboard:** each song and level shows 8 to 11 white keys at the tune's real pitch. Notes outside that range are played by the game and never moved to another octave.

## Scoring
- A note counts when its key is pressed within 0.22 s, and "on the beat" within 0.12 s. These are starting guesses.
- An extra press marks the next waiting note as not found first try. Pressing every key in turn cannot reach the key goal on any song or level (tested).
- Goals: right key first try on 8 of 10 notes; on the beat on 7 of 10. Nobody fails out.
- Long notes ring while held but are not scored. The first version of the game scored them.

## Sound
27 recordings (746 KB) of piano, cello, violin and harp. Credits: `dist/piano-band/credits.html` and `samples/README.md`. A sound-delay setting covers wireless headphones.

## Accessibility decisions
Targets are marked by an outline and an arrow as well as colour; note names are on by default; a calm view steps notes on the beat and is on by default for people who ask for reduced motion; keyboard, touch and mouse all work; play works with sound off. No screen reader or real device has been tested.

## Saved data
Uses the existing `moon-piano-parade-v1` record. New scores are `best["band-<song>-<level>"]` and new settings are under `band`, so old scores and settings survive and the existing "Next student" buttons clear both.
