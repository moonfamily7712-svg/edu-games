# Rocket Rescue (sample build)
A maths rescue game with two playable planets: adding to 20 (Planet Bobbin) and y = mx + b (Planet Slantara). Plain HTML, CSS and JavaScript. No libraries, trackers, accounts, ads or network calls beyond its own files.

## Run it
- **Quick look:** open `dist-preview/rocket-rescue.html`. It is one self-contained file and also works in a sandboxed iframe that allows scripts.
- **The build folder:** browsers block file loading from `file://`, so serve it: `npx http-server build` or `python3 -m http.server -d build`, then open the address shown.
- **Embed:** `<iframe src=".../build/index.html" sandbox="allow-scripts allow-same-origin" title="Rocket Rescue"></iframe>`. Without `allow-same-origin`, use the single-file version; the game plays but cannot save.

## Swap in your own questions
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
| `build/js/boss.js`, `base.js` | Hugsby; moon base |
| `build/js/core.js`, `anim.js` | Number and spoken-maths helpers, saving; clock, particles, sound |
| `build/js/strings.js` | Generated copy of the error text. Do not edit |
| `tools/` | `build.mjs` (runs all), `build-preview.mjs`, `fingerprint.mjs` (`--check` compares) |

## Test it
Needs Node 22 and Playwright with Chromium.
```
node --test tests/developer/logic.test.mjs
node tests/developer/play.mjs              # ONLY=QA-07 runs the checks whose name matches
node tools/fingerprint.mjs --check
```
`window.__rr` shows the current puzzle and state for tests, and can speed up the animation clock. It cannot change answers or scores.

## Privacy
Optional progress sits in localStorage under `rocketRescue.v1`: settings, counts, puzzle ids and check results. No names, dates or times. Settings can switch it off or reset it. When it is off, the entry holds only `{"v":1,"settings":{"save":false}}`, so the choice lasts. Learning events stay in memory; there is no code that sends them anywhere (`EXTERNAL_SINK_ENABLED` is false).
