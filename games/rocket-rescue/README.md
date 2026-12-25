# Rocket Rescue
A maths rescue game. **Large numbers (큰 수)** holds the family's own lessons: Grade 4-1, Unit 1, seven lessons of 100 questions. Two sample planets come with it: adding to 20 (Planet Bobbin) and y = mx + b (Planet Slantara). The game speaks Korean, English, or both together. Plain HTML, CSS and JavaScript. No libraries, trackers, accounts, ads or network calls beyond its own files.

## Run it
- **Quick look:** open `dist-preview/rocket-rescue.html`. It is one self-contained file and also works in a sandboxed iframe that allows scripts.
- **The build folder:** browsers block file loading from `file://`, so serve it: `npx http-server build` or `python3 -m http.server -d build`, then open the address shown.
- **Embed:** `<iframe src=".../build/index.html" sandbox="allow-scripts allow-same-origin" title="Rocket Rescue"></iframe>`. Without `allow-same-origin`, use the single-file version; the game plays but cannot save.

## Lessons and languages
- **Unfinished flights:** closing the page, reloading or going back keeps the flight. The lesson screen then says which question it goes on from, and the first question shown has a small "start over" button. With saving off, nothing is kept.
- **For adults:** the lesson screen and the end of a flight open a record per skill: right alone, right with a hint, or missed, for all flights and for the latest one, and one question to ask afterwards. That question is the lesson's `ask` text in the lesson file, written by the importer.
- **Change "Now learning":** in `content.json`, find the planet with `"status": "lessons"` and change `currentLesson` (1 to 7). Then run `node tools/build.mjs`. Every lesson is open whatever this says.
- **Languages:** the switch is on the star map, the lesson screen and in Settings. A Korean device starts in Korean, any other in Both (Korean, with the English question, choices and explanation under it). All interface text is in `content.json` (English) and `content.ko.json` (Korean). In Korean, write a particle that depends on the word before it as `{count}[을/를]`; the game picks the right one.
- **Lesson files are generated.** To correct a question, change the original file and import it again.

### Add the next unit
1. Import it. This checks every question and writes `lessons/4-1-U2.json`:
   `node tools/import-lessons.mjs path/to/rocket-rescue-grade-4-1.json --unit 4-1-U2`
2. In `content.json`, add a planet to `planets`. `id` must be new, `band` is an existing one:
   `{ "id": "p6", "band": "elementary", "name": "Angles", "label": "Grade 4-1, Unit 2", "status": "lessons", "unit": "4-1-U2", "currentLesson": 1 }`
   To replace Unit 1 on the map instead, change `unit`, `name`, `label` and `currentLesson` on `p3`, and delete `lessons/4-1-U1.json`.
3. In `content.ko.json`, give the same planet id its Korean `name` and `label`.
4. Run `node tools/build.mjs`, then the tests.

The questions are then playable, with pictures and written explanations. The *moving* explanations (order of size, place chart, hops) and the tips after a miss are matched to the skill names of Unit 1. The importer says which skill names it does not know; those questions get one general tip until a rule is added to `SKILLS` in `tools/lesson-reveals.mjs`. A second lesson planet uses the same planet picture as the first, and the map gets crowded on phones. Units 2 to 6 were only tried this way, not looked at question by question.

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
| `build/js/lesson-planet.js`, `lesson-flight.js` | Lesson screen; a flight of ten questions, reports, summary |
| `build/js/lessons.js`, `select.js` | Checks a lesson file; chooses questions and keeps the review list |
| `build/js/reveals.js`, `i18n.js` | Place chart, digits and hops; languages, Korean particles and speech |
| `lessons/`, `content.ko.json` | Imported lessons; Korean interface text |
| `tools/import-lessons.mjs` | Original file to lesson file. `lesson-reveals.mjs` and `korean-numbers.mjs` work out the explanations |
| `build/js/boss.js`, `base.js` | Hugsby; moon base |
| `build/js/core.js`, `anim.js` | Number and spoken-maths helpers, saving; clock, particles, sound |
| `build/js/strings.js` | Generated copy of the error text. Do not edit |
| `tools/` | `build.mjs` (runs all), `build-preview.mjs`, `fingerprint.mjs` (`--check` compares) |

## Test it
Needs Node 22 and Playwright with Chromium.
```
node --test tests/developer/logic.test.mjs
node --test tests/developer/lessons.test.mjs   # LESSON_SOURCE=<original file> also compares every word with it
node tests/developer/play.mjs                  # sample planets
node tests/developer/lessons-play.mjs          # lessons, languages, layouts
node tools/fingerprint.mjs --check
```
For the two browser suites, `ONLY=text` runs the checks whose name matches, and `PART=1/6` to `PART=6/6` split a suite so the parts can run side by side.

`window.__rr` shows the current puzzle and state for tests, and can speed up the animation clock. It cannot change answers or scores.

## Privacy
Optional progress sits in localStorage under `rocketRescue.v1`: settings (with the language), counts, puzzle ids, check results, and for each lesson how often each question was seen, right alone and right with a hint, the results of the latest flight, the skills to practise, and an unfinished flight (question ids, moon order and tries so far). No names, dates or times. Settings can switch it off or reset it. When it is off, the entry holds only `{"v":1,"settings":{"save":false}}`, so the choice lasts (the language is then forgotten too). Learning events stay in memory; there is no code that sends them anywhere (`EXTERNAL_SINK_ENABLED` is false).
