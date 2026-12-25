# Little Word Garden: linked escape rooms

Date: 2026-12-25. Owner decisions, from the project thread. Audience: about 5 years old.

| Owner said | What was built |
|---|---|
| Agree: make the puzzles connect | Each solved puzzle gives a picture clue to the next hiding place. The syllable answer is the secret knock for the word chest. First letters of the answers open the gate. |
| Disagree: "make guessing stop working", because it is for 5-year-olds | Multiple choice, hints and unlimited tries are unchanged. |
| Agree: give the child something to find. Also "a little more 3d so the student actually has to search the room" | Each room is a 3D scene to look around by dragging, arrows or keyboard, with 10 or 11 places to search. |
| Disagree: make it shorter | Still five rooms and up to six skills in each. |
| Disagree: separate the syllable and spelling words. Wants progression, because "the first room might be more difficult than the 5th" | Both still use the same word. Words and questions are sorted from easy to hard across the rooms. |
| Agree: give the story a payoff | Someone locked the gates. One clue after each of rooms 1 to 4; the child names the friend at the last gate. |
| Korean/English option for instructions and buttons | Language button in the header and the first menu. |

## Rules
- Chain in a room: picture clue, syllables, spelling, compound words, parts of speech, tricky words, verb tense, gate. Skills the teacher turned off are skipped.
- Words: 1, 1, 2, 3, 4 syllables with the full list, shortest first. Questions: sorted by word count plus grammar step; room 1 takes the easiest 15%, then up to 35%, 55%, 78% and 100%.
- Gate words by room: 2, 2, 3, 3, 4, with 0, 1, 1, 2, 3 extra letters.
- Clue pictures show the whole place in rooms 1 to 3 and a close-up in rooms 4 and 5. Wrong places bring the full picture back, then a glow.
- Hiding places and the mystery friend come from the adventure's words, so Resume needs no new saved data.
- English stays English: the words, sentences, answer choices, clue definitions and the English explanations. In Korean, a Korean line comes before the English explanation. Teacher options stay in English.
- With "Use illustrated room backgrounds" off, the earlier flat board and flow are used. Skill Practice is unchanged.

## Files (in .sites-checkout/dist/assets)
escape-scenes.js (places, sentences, mystery), escape-rooms.js and .css (rooms and chain), garden-language.js (Korean), mystery-art.js (drawings), floor-*.webp, room-props.webp and .js (made from this game's existing art by tools/build-room-depth.py). No new library, network request or paid art. One new stored key: the language choice.

## Not verified
A child playing it, real phones and tablets, a screen reader, Korean read-aloud voices, and Korean wording by a teacher. Independent QA, accessibility, safety and learning reviews have not been run on this build; earlier verdicts are stale.
