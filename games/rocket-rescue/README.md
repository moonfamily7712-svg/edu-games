# Rocket Rescue
A maths rescue game. **Large numbers (큰 수)** holds the family's own lessons: Grade 4-1, Unit 1, seven lessons of 100 questions. **Angles (각도)** is Unit 2, complete: eight lessons of 100 questions. Lesson 1, comparing angles: feed the Muncher whose mouth fits the question, or find the right moon. Lesson 2, measuring angles: a slingshot in a big protractor. Lesson 3, drawing angles: pick the dot or set the angle for the slingshot. Lesson 4, acute, right and obtuse angles: the name of the angle opens a space door. Lesson 5, estimating: the slingshot with a protractor that has no numbers until the shot has landed. Lesson 6, sums and differences: work the angle out and fire it. The tower is in the clouds, or behind an angle marked ㉠; two set squares go with the moons. Lesson 7, triangles, and Lesson 8, quadrilaterals: find the missing angle. After the answer the corners of the figure break off as star shards and slide together, three to a straight line, four to a full turn. **Multiply and divide (곱셈과 나눗셈)** is Unit 3. It is complete: Lessons 1 and 2, multiplying by a two-digit number; Lessons 3 and 4, dividing by tens and with a one-digit quotient; Lessons 5 and 6, a two-digit quotient, without and with a remainder. Star fruit melts an ice castle and frees the alien. In Lessons 1 and 2 she writes the product or picks one of four answers. In Lessons 3 to 6 she sets the number of throws on two dials: that is the quotient. Each ten throws is one basket. The ice that is left is the remainder, found with the same dials in a second step. **Moving figures (평면도형의 이동)** is Unit 4, complete: five lessons of 100 questions. At the Star Dock she says what a move does before it happens: she puts a marker on a point of the grid, enters a move with arrows and numbers, writes a distance, or picks the pad or the move that fits. Then the little block ship slides, flips or turns and docks. In Lesson 5, patterns, the figures stand on a row of dock lights: the move runs along the row and switches the lights on, and the aliens parade. Two sample planets come with it: adding to 20 (Planet Bobbin) and y = mx + b (Planet Slantara). The game speaks Korean, English, or both together. Plain HTML, CSS and JavaScript. No libraries, trackers, accounts, ads or network calls beyond its own files.

## Run it
- **Quick look:** open `dist-preview/rocket-rescue.html`. It is one self-contained file and also works in a sandboxed iframe that allows scripts.
- **The build folder:** browsers block file loading from `file://`, so serve it: `npx http-server build` or `python3 -m http.server -d build`, then open the address shown.
- **Embed:** `<iframe src=".../build/index.html" sandbox="allow-scripts allow-same-origin" title="Rocket Rescue"></iframe>`. Without `allow-same-origin`, use the single-file version; the game plays but cannot save.

## Lessons and languages
- **Unfinished flights:** closing the page, reloading or going back keeps the flight. The lesson screen then says which question it goes on from, and the first question shown has a small "start over" button. With saving off, nothing is kept.
- **For adults:** the lesson screen and the end of a flight open a record per skill: right alone, right with a hint, or missed, for all flights and for the latest one, and one question to ask afterwards. That question is the lesson's `ask` text in the lesson file, written by the importer. A lesson can also have `paper` (something to do away from the screen) and `opening` (the skill of the very first question ever); these, and `boss` (`"hungry"`: Hugsby wants star fruit at the end), can be set in `EXTRAS` in `tools/import-lessons.mjs`.
- **Change "Now learning":** in `content.json`, find the planet with `"status": "lessons"` and change `currentLesson`. Then run `node tools/build.mjs`. Every lesson is open whatever this says.
- **Languages:** the switch is on the star map, the lesson screen and in Settings. A Korean device starts in Korean, any other in Both (Korean, with the English question, choices and explanation under it). All interface text is in `content.json` (English) and `content.ko.json` (Korean). In Korean, write a particle that depends on the word before it as `{count}[을/를]`; the game picks the right one.
- **Lesson files are generated.** To correct a question, change the original file and import it again.

### Open another lesson, or add a unit
1. Import. This checks every question and writes the lesson file:
   `node tools/import-lessons.mjs path/to/rocket-rescue-grade-4-1.json --unit 4-1-U2 --lessons 1,2,3,4,5,6,7,8`
   Lessons that are not named are listed as "coming soon" and none of their questions go into the game. Without `--lessons`, the list `READY` in the tool is used; a unit not in that list comes in whole.
2. For a new unit, add a planet to `planets` in `content.json`. `id` must be new, `band` is an existing one:
   `{ "id": "p8", "band": "elementary", "name": "Moving shapes", "label": "Grade 4-1, Unit 4", "status": "lessons", "unit": "4-1-U4", "currentLesson": 1 }`
   Optional: `"art"` is the id of a planet picture in the sprites, `"boss": "captain"` ends flights with Captain Grumpy instead of Hugsby. Give the same planet id its Korean `name` and `label` in `content.ko.json`.
3. Run `node tools/build.mjs`, then the tests.

**Angles from pictures.** For a question about reading a protractor, `tools/sling-scenes.mjs` reads the exact degrees of the lines from the picture and works out the answer. If that differs from the marked answer, the import stops and names the question. The picture itself is not kept: the game draws the scene. `tools/angle-scenes.mjs` does the same for four angles to compare, fans and joined angles; there the finished file is checked, and nothing is written when a measured answer differs from the marked one. It also works out how far a space door opens, from the text or from the hands of a clock, and measures the angles between the lines of a picture. Sums, differences, overlaps and the angles two set squares can make are worked out again from the text, and the ㉠ pictures of Lesson 6 are read like a protractor. `tools/crystal-scenes.mjs` measures every corner of the triangles and quadrilaterals of Lessons 7 and 8 and compares it with the printed size; the answer is worked out from the corners, or from the text.

The moving explanations and the tips after a miss go with the skill names of Units 1 and 2, and of Units 3 and 4. The importer names the skills it does not know; those questions get one general tip until a rule is added to `SKILLS` in `tools/lesson-reveals.mjs`. The map has room for the four lesson planets it has; a fifth needs another look at phone sizes. All questions of the four units were worked out again by the importer or the tests.

**Unit 3, the ice castle.** `tools/castle-scenes.mjs` reads the numbers out of the words in both languages, works the answer out again and stops, naming the question, when the marked or written answer differs. For other questions add rules to `READ` there, new kinds to `build/js/castle-rules.js`, their picture to `castle-figures.js`, and the lesson numbers to `READY` in the importer. Where the wording of a skill differs between lessons, a rule named `"L5 <skill>"` goes before the plain one. The castle, dials, bars and tips are shared. A kind with `hidden: true` keeps the number of blocks in a cloud; `cards` also hides what one throw melts, and its clouds stay to the end, because nothing may be left. `fix` starts from the wrong throws the question names. The written division, the cards, the road and the lake are drawn in `castle-figures.js`.

Ways (`castle.way`): `N` she writes the number, `B` she picks one of the four choices, `A` she sets the throws, `A4` the throws and then what is left. What counts as a miss or as help is decided in `counts` in `castle-rules.js`.

**Unit 4, the Star Dock.** `tools/dock-scenes.mjs` reads the move out of the words in both languages and the points or cells out of the pictures, works the answer out again and stops, naming the question, when anything differs. No picture is copied: the game draws grids, figures and pads from those numbers. Kinds, answers, tips, the words for the picture and what is flown are in `build/js/dock-rules.js`; all five lessons are open. Flips and turns (Lessons 3 and 4) are drawn by `dock-moves.js`: a figure, card, arrow or clock hand is flipped or turned first, and then, on a pad, slid into place; `RR.dock.steps` puts more than four single moves into groups. Patterns (Lesson 5) are drawn by `dock-pattern.js` from what `RR.dock.pattern` says: `made` which move, `next` and `gap` the missing figure, `near` and `far` which figure number n is like, `tally` how many are like the first, `says` sentences. After a first miss `RR.dock.flight` holds only her own move, never the asked one; the tests check that.

Ways: `P` a marker on any point, `M` the move panel (one or two lines, fixed for the kind of question), `N` a number, `D` one of four pads, `B` one of four sentences or answers, `E` one of four moves (after a first miss her own move is played, and it does not fit). In P, M, N and E the owner's four choices are listed with the explanation. Points and moves she missed with are kept as one number each in the saved flight (`RR.dock.pack`).

Two fields of a lesson steer which question comes when, and only Unit 4 has them (written by `EXTRAS` in the importer): `gate`, the skill of the first boss question, which only decides between skills that have come up equally often; and `after`, for example `{ "Predicting a pattern": "Shapes that repeat" }`: that skill never opens a flight and waits until she has met the other one.

## Merge room and alien album
From the moon base, and from the end of a flight when a pair is ready. Two aliens of the same family and stage merge into one of the next stage, up to stage 6. The names are in `assets/evolve-names.json`, the pictures in `assets/evolve-sprites.svg`; the build puts both into the game. All other words are in `content.json` and `content.ko.json`.

The families come in turn over all rescues (1, 2, 3, 4, 1, ...), and every flight shows the alien whose turn it is. So the rescue count alone says which babies there are.

## Change the sample puzzles
1. Edit `content.json` in this folder (not the copy in `build/`). `copy.md` explains each number and its limits.
2. Run `node tools/build.mjs`. It copies the content and sprites, rebuilds the preview and writes the fingerprint.
3. Open the game. Every field, limit and worked example is checked first. If something does not fit, the game names it and says what to change. Answers are worked out by the game, never typed in.
4. When every puzzle is yours, set `"isSample": false` to remove the "Sample questions" label. The adult note keeps saying "not been tried with students yet" until you set `"triedWithStudents": true`. Do that only after a real trial.

More sums or lines need content only. A new kind of puzzle needs a file in `build/js/puzzles/` that calls `RR.registerPuzzleType(...)`, a script tag in `build/index.html`, and new reviews. `design.md` lists the functions.

## Files
| Path | Job |
|---|---|
| `build/js/engine.js` | Screens, launching, hints, combo, adaptive steps, settings, keyboard |
| `build/js/puzzles/` | `fuel-sum.js` and `line-path.js`: checking, answers, drawing, controls |
| `build/js/validator.js` | Content checks before the title screen |
| `build/js/puzzles/moon-pick.js` | The four moons: aiming, flying, empty moon, order of size |
| `build/js/sling-rules.js` | Slingshot: judging, tips, words for the picture, where everything goes. No drawing |
| `build/js/puzzles/sling-angle.js`, `sling-tower.js` | Slingshot: protractor, pulling, shot, misses; tower, blocks, pirate |
| `build/js/sling-flight.js`, `build/css/sling.css` | Slingshot question: number control, four children, report; its look, and the map with two lesson planets |
| `build/js/angle-rules.js`, `angle-art.js` | Comparing angles: which one fits, clock words, places; Munchers and all other angle drawings |
| `build/js/puzzles/angle-pick.js`, `build/css/angles.css` | Four Munchers or four drawings to choose from; their look, and the dots on the rim |
| `build/js/puzzles/door-pick.js`, `build/css/doors.css` | The space door: drawing, opening, the four words; its look and that of the drawings below |
| `build/js/angle-figures.js` | Drawings after an answer in Lessons 4 to 6: three groups, sentences, lines, set squares, nearest estimate, range, biggest and smallest, a book, box lid, scissors and ladder, overlap |
| `build/js/crystal-rules.js` | Triangles and quadrilaterals: their angles, how the star shards lie together, checks, words for the figure. No drawing |
| `build/js/crystal-art.js`, `build/css/crystals.css` | The figure in the question; the star shards and the four sets to compare after an answer; their look and movement |
| `build/js/castle-rules.js` | Ice castle: what a question asks, its answer, tips, how the ice melts, the steps in words, signs as speech. No drawing |
| `build/js/castle-art.js`, `castle-figures.js`, `build/css/castle.css` | The castle, throw and melting ice; the pictures after an answer; their look, and the map with three lesson planets |
| `build/js/castle-dials.js` | The two dials, tens and ones, and the pad that writes the same number |
| `build/js/castle-flight.js` | Castle question: number pad, four answers, the two steps with the dials, throw, report |
| `build/js/dock-rules.js` | Star Dock: what a question asks, its answer, tips, the picture in words, what the ship flies. No drawing |
| `build/js/dock-art.js`, `build/css/dock.css` | The dock, grid, ships, flight and end picture; their look, and the map with four lesson planets |
| `build/js/dock-moves.js`, `build/css/dock-moves.css` | Flips and turns: the show, the end picture, the numbered still pictures, the small arrows on the choices |
| `build/js/dock-pattern.js`, `build/css/dock-pattern.css` | Patterns: the row of lights, the run along it, wagons of four, the parade |
| `build/js/dock-panel.js`, `dock-flight.js` | The move panel and the marker; the dock question: pads, sending, report, hint |
| `build/js/lesson-planet.js`, `lesson-flight.js` | Lesson screen; a flight of ten questions, reports, summary |
| `build/js/lessons.js`, `select.js` | Checks a lesson file; chooses questions and keeps the review list |
| `build/js/reveals.js`, `i18n.js` | Place chart, digits and hops; languages, Korean particles and speech |
| `lessons/`, `content.ko.json` | Imported lessons; Korean interface text |
| `tools/import-lessons.mjs` | Original file to lesson file. `lesson-reveals.mjs` and `korean-numbers.mjs` work out the explanations |
| `build/js/evolve.js` | Merging, the counting only: families, stages, pairs, damaged values |
| `build/js/merge-room.js`, `build/css/evolve.css` | Merge room, the merge show, dragging, album, ways in |
| `build/js/boss.js`, `base.js` | Hugsby and Captain Grumpy; moon base |
| `build/js/core.js`, `anim.js` | Number and spoken-maths helpers, saving; clock, particles, sound |
| `build/js/tabs.js` | The game open in two tabs: brings both tabs' progress together |
| `build/js/strings.js` | Generated copy of the error text. Do not edit |
| `tools/` | `build.mjs` (runs all), `build-preview.mjs`, `fingerprint.mjs` (`--check` compares) |

## Test it
Needs Node 22 and Playwright with Chromium.
```
node --test tests/developer/logic.test.mjs
node --test tests/developer/lessons.test.mjs   # LESSON_SOURCE=<original file> also compares every word with it
node --test tests/developer/sling.test.mjs     # LESSON_SOURCE_2=<original file> also reads the pictures again
node --test tests/developer/angles.test.mjs    # Lessons 1 and 3; LESSON_SOURCE_2 measures every picture again
node --test tests/developer/naming.test.mjs    # Lessons 4 and 5, the same
node --test tests/developer/sums.test.mjs      # Lesson 6, the same
node --test tests/developer/crystals.test.mjs  # Lessons 7 and 8, the same; LESSON_BEFORE=<older 4-1-U2.json> compares Lessons 1 to 6
node --test tests/developer/castle.test.mjs    # Unit 3; LESSON_SOURCE_3=<original file> compares every word and tries wrong answers
node --test tests/developer/dock.test.mjs      # Unit 4, the same with LESSON_SOURCE_4
node --test tests/developer/evolve.test.mjs    # merging: counting, old and damaged saves, reset
node tests/developer/evolve-play.mjs           # merge room, album and two tabs, about three minutes; ONLY and SHOTS work here too
node tests/developer/sling-play.mjs            # the slingshot
node tests/developer/angles-play.mjs           # Lessons 1 and 3, all 200 questions; SHOTS=<folder> takes pictures
node tests/developer/naming-play.mjs           # Lessons 4 and 5, the same
node tests/developer/sums-play.mjs             # Lesson 6, the same, and the clouds of Lessons 2, 3 and 5 (QA-33)
node tests/developer/crystals-play.mjs         # Lessons 7 and 8, the same; measures the star shards on the screen
node tests/developer/castle-play.mjs           # Unit 3 Lessons 1 and 2: all 200 questions, all 600 wrong choices, the show, flicker
node tests/developer/divide-play.mjs           # Unit 3 Lessons 3 and 4: the same, with both steps; looks for the remainder before it is found
node tests/developer/long-play.mjs             # Unit 3 Lessons 5 and 6: the same checks, those of long-checks.mjs, and a look through all 600 questions for unfilled words
node tests/developer/dock-play.mjs             # Unit 4: all 500 questions, all 1,500 wrong choices, PART=1/12 for a part, the show, the map; SHOTS=<folder> takes pictures only
node tests/developer/play.mjs                  # sample planets
node tests/developer/lessons-play.mjs          # lessons, languages, layouts
node tools/fingerprint.mjs --check
```
For the browser suites, `ONLY=text` runs the checks whose name matches, and `PART=1/6` to `PART=6/6` split a suite so the parts can run side by side. In 12 parts (`sling-play`), 14 (`castle-play`), 16 (`sums-play`, `crystals-play`), 24 (`lessons-play`), 36 (`divide-play`), 60 (`long-play`) or 32 (`angles-play`, `naming-play`), four at a time, most parts take under a minute.

`window.__rr` shows the current puzzle and state for tests, and can speed up the animation clock. It cannot change answers or scores.

## Privacy
Optional progress sits in localStorage under `rocketRescue.v1`: settings (with the language), counts, puzzle ids, check results, and for each lesson how often each question was seen, right alone and right with a hint, for division in two steps how often the quotient and the remainder were right at once (`steps`), the results of the latest flight, the skills to practise, and an unfinished flight (question ids, moon order, tries, missed angles or missed numbers, for division also wrong remainders, and the families of the aliens freed so far), and how many merges were made per family and stage (`merges`). After a reset also how many resets there were (`resets`), so that another open tab cannot bring old progress back. No names, dates or times. Settings can switch it off or reset it. When it is off, the entry holds only `{"v":1,"settings":{"save":false}}`, so the choice lasts (the language is then forgotten too). Learning events stay in memory; there is no code that sends them anywhere (`EXTERNAL_SINK_ENABLED` is false).
