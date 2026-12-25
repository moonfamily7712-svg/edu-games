# Little Word Garden: linked escape rooms

Date: 2026-12-25. Owner decisions, from the project thread. Audience: about 5 years old.

| Owner said | What was built |
|---|---|
| Agree: make the puzzles connect | Each solved word puzzle gives a clue puzzle. Its answer is the next hiding place. The syllable answer is the secret knock for the word chest. First letters of the answers open the gate. |
| Disagree: "make guessing stop working", because it is for 5-year-olds | Multiple choice, hints and unlimited tries are unchanged. |
| Agree: give the child something to find. Also "a little more 3d so the student actually has to search the room" | Each room is a 3D scene to look around by dragging, arrows or keyboard, with 10 or 11 places to search. |
| Disagree: make it shorter | Still five rooms and up to six skills in each. |
| Disagree: separate the syllable and spelling words. Wants progression, because "the first room might be more difficult than the 5th" | Both still use the same word. Words and questions are sorted from easy to hard across the rooms. |
| Agree: give the story a payoff | Someone locked the gates. Pip the detective works out who, gate by gate (see below). |
| Korean/English option for instructions and buttons | Language button in the header and the first menu. |

## Rules
- Chain in a room: first clue puzzle, syllables, spelling, compound words, parts of speech, tricky words, verb tense, gate. Skills the teacher turned off are skipped.
- Words: 1, 1, 2, 3, 4 syllables with the full list, shortest first. Questions: sorted by word count plus grammar step; room 1 takes the easiest 15%, then up to 35%, 55%, 78% and 100%.
- Gate words by room: 2, 2, 3, 3, 4, with 0, 1, 1, 2, 3 extra letters.
- Wrong places give a gentle message, then a glow once the clue is solved (or the riddle has been read).
- Hiding places and the mystery friend come from the adventure's words, so Resume needs no new saved data.
- English stays English: the words, sentences, answer choices, clue definitions and the English explanations. In Korean, a Korean line comes before the English explanation. Teacher options stay in English.
- With "Use illustrated room backgrounds" off, the earlier flat board and flow are used. Skill Practice is unchanged.

## Files (in .sites-checkout/dist/assets)
escape-scenes.js (places, sentences, mystery), escape-rooms.js and .css (rooms and chain), garden-language.js (Korean), mystery-art.js (drawings), floor-*.webp, room-props.webp and .js (made from this game's existing art by tools/build-room-depth.py). No new library, network request or paid art. One new stored key: the language choice.

## Not verified
A child playing it, real phones and tablets, a screen reader, Korean read-aloud voices, and Korean wording by a teacher. Independent QA, accessibility, safety and learning reviews have not been run on this build; earlier verdicts are stale.

## Clue puzzles (owner request, 2026-12-25)

The owner asked for clues that are "actual puzzles not just pictures of where the student should look next". Code: `dist/assets/clue-puzzles.js`.

| Puzzle | What the child does | Room 1 to room 5 |
| --- | --- | --- |
| Jigsaw | Swap pieces to rebuild the picture of the place. A green edge means a piece fits. | 4, 4, 6, 6, 9 pieces |
| No twin | Find the one picture without a twin. | 2, 3, 4, 4, 5 pairs |
| Arrow map | Start at Pip, follow the arrows, tap where they stop. | 2, 3, 4, 5, 6 arrows |
| Secret code | Match signs to letters to spell the place in English. | Not in room 1, then words up to 5, 6, 7 and 9 letters |
| Riddle | Hear "What am I?" and find the answer in the room. A hint shows three pictures. | Same style in every room |

- A room uses every type before one repeats, and never the same type twice in a row.
- The first clue opens after Pip's welcome. Closing it is fine: the 🧩 Clue button opens it again.
- The hiding place opens only after its clue puzzle is solved. A riddle is solved by finding the place.
- No timer, no lost points and no limit on tries. After a wrong map answer, one more step of the path is numbered each time.
- A solved clue is not saved. After Resume the child solves that one clue again.

## Compound words are written (owner request, 2026-12-25)

The owner asked for the player to "write out the word for compound words instead of giving multiple choice answers". Code: `dist/assets/compound-writing.js`. The other question types keep their choices.

- One box for each letter, in two colored groups that match the two pictures. Letters come from the on-screen letters or a real keyboard.
- "Hear the two words" says both picture names. It is free, like "Hear the word" in the word chest.
- Right letters stay after each try. The hint gives the first letter of each part and counts as help in Skill Practice.
- After three tries that miss, light letters show the rest to copy, so a child can always finish. No timer and no limit on tries.
- Letters found so far are kept in the saved game. Games saved with the old three choices still open.

## Pip the detective (owner request, 2026-12-25)

The owner asked "to have Pip figure out who locked the garden as he escapes". Data: `mysteryFriends` and `mysteryTraits` in `escape-scenes.js`. Drawings: `mystery-art.js`.

- Six friends: Puppy, Cat, Owl, Rabbit, Duck and Fox. Each has fur or feathers, a red striped or blue dotted scarf, boots or bare paws, and an apple or a cookie. Scarf patterns mean color is never the only sign.
- Gates 1 to 3: Pip finds a clue and says what it means. The child crosses out the friends who do not fit. 4, 3 and then 2 friends are left.
- Gate 4: a party hat and a balloon show that somebody is planning a surprise.
- Gate 5: the last clue leaves one friend. The child names the friend, who explains the surprise party.
- A wrong tap says why that friend stays. No timer, no lost points, unlimited tries.
- The notebook shows Pip's clues and the crossed-out friends in every room. Tapping a friend reads out what that friend wears and holds.
- The friend and the order of clues come from the adventure's words, so Resume needs no new saved data. Closing Pip's clue early does not lock the gate again.

### Misleading clues (owner request, 2026-12-25)

The owner asked for "1 or 2 clues to throw the player off track". There are two in each adventure.

- After gate 2 Pip finds something that belongs to an innocent friend, such as Cat's ball of yarn, and wonders if it was Cat. Gate 3's true clue clears that friend, and Pip says it was a trick clue.
- At gate 4 the second one lies beside the party hat and points at the other friend who is left. The last clue clears that friend. In the ending the friend says they only helped with the balloons.
- Trait clues are always true. A misleading clue only adds a "?" to a friend, so it never makes the child cross out the right one.
- The notebook marks an open one with "?" and a cleared one with "✕". Pip warns in the first room that some clues can trick us.
