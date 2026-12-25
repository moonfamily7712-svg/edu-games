# Design as built, 2026-12-24

One assistant did this in sequence (game design, music arranging, build, testing). No separate specialist agents ran after the Game Director's brief, and no independent review had been done then. Reviewed and changed on 2026-12-25; see `reviews/` and `status.md`.

## Play
- **Listen:** the game plays everything and the keys light up.
- **Learn:** no clock. The next note waits. After each phrase the game plays it back with the band (Skip is available, and a setting turns it off).
- **Play with the band:** the band never stops. The player's notes are the loud lead, with a quiet guide tune underneath (setting).
- **Easy, Intermediate, Hard:** Easy is the strong beats and Intermediate the beats. Hard is every note, and where a tune is too simple for that to feel different, a second note from the song's own chord is added under the strongest beats. Every song has at least 20% more notes at each step (tested). Notes are at least 0.2 s apart in Intermediate, and on the same key in Hard. The game plays the notes the player is not given. A mouse press or a single focused key plays a whole chord, because it can only press one key at a time.
- **Choosing a level:** the three buttons stay at the top of the song list, and each card shows its number of notes and its pace (rabbit, walker or snail).
- **Keyboard:** each song and level shows 8 to 11 white keys at the tune's real pitch. Notes outside that range are played by the game and never moved to another octave.

## Scoring
- In Play, a right key counts from 0.22 s early to 0.45 s late. It is "on the beat" within 0.12 s. The key stays outlined while a press still counts. These are starting guesses.
- A wrong key marks the notes still open (just missed, or next) as not found first try. Pressing every key in turn cannot reach the key goal on any song or level (tested).
- Touching the same key again: within 0.12 s it is ignored; within 0.4 s it is an extra press that does not spoil the next note.
- The beat goal also needs no more extra presses than notes.
- A mouse press plays the whole chord, so do not compare mouse and touch scores.
- Goals: right key first try on 8 of 10 notes; on the beat on 7 of 10. Nobody fails out.
- End screen: after Learn it says all of the song was played and offers "Play slowly with the band" (70% speed or less). A harder level is offered only after the key star in Play.
- Long notes ring while held but are not scored. The first version of the game scored them.

## Sound
27 recordings (746 KB) of piano, cello, violin and harp. Credits: `dist/piano-band/credits.html` and `samples/README.md`. A sound-delay setting covers wireless headphones.

## Accessibility decisions
Targets are marked by an outline and an arrow as well as colour; note names are on by default; a calm view steps notes on the beat and is on by default for people who ask for reduced motion; keyboard, touch and mouse all work; play works with sound off. No screen reader or real device has been tested.

## Saved data
Uses the existing `moon-piano-parade-v1` record. New scores are `best["band-<song>-<level>"]` and new settings are under `band`, so old scores and settings survive and the existing "Next student" buttons clear both.

## Languages (2026-12-24)
- English mode is all English and Korean mode is all Korean: titles, composers, buttons, instructions, messages, screen-reader labels and the credits page. Exceptions: the computer-key letters on the piano keys, initials in names, and the names and licence of the recordings.
- Korean mode names the notes 도 레 미.
- The switch is in Settings, For teachers, behind the teacher login. It is remembered on the device. "Next student" keeps it.
- All wording is in `text.js`. English text is the key, so a new English phrase needs a Korean line there; tests fail if one is missing.
- Songs use the names Korean students know (운명 교향곡, 왕벌의 비행), not literal translations. Written by the assistant; no Korean teacher has checked them.
- Only this game switches. The homepage and other games are unchanged.
