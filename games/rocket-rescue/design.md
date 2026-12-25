# Design: Rocket Rescue (sample)

Status: COMPLETE for writing, art and accessibility design review, 2026-12-25. Not playtested; not owner-approved.
Inputs and SHA-256: brief.md `d01b8d04f97b5473a224e5432be435a2ae0da00128d0ba617d6c45f842166315`; learning-spec.md `287c5a30cf1be5eae0071f9839686db27f6fb2fd4e655d00ddf8fecc2620883d`; status.md `4d1ed8bc994a87a8f226b7cadf7fe4171c16378ec7cd7f20244cfaf895525560`; studio/POLICY.md `a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47`

## Pitch and one core verb
Set the rocket with maths, pull the lever, and watch it fly exactly what you set, to rescue aliens from a grabby but friendly space octopus. Core verb: **launch**.

## 10–30 second core loop
1. An alien waves from a moon. The puzzle appears.
2. Set the rocket (load cells, or step rise/run/b). Nothing signals whether the setting is right.
3. Pull the lever: 0.3 s rumble, then a flight of at most 2.5 s.
4. **Hit:** the alien hops aboard, the full sum or equation shows, the combo grows, and a Next button appears. No auto-advance.
5. **Miss:** the rocket really goes to the wrong place and the exact gap is drawn. The setting stays, so the player adjusts and relaunches.

## Exact rules, controls and scoring
**Lever, both puzzles.** A tap-to-pull button. It does nothing until a setting has changed since the start or since the last launch, and nothing during a flight. This blocks rapid tapping and repeat launches. Use `aria-disabled`, so focus is kept.

### Fuel (Planet 1, `fuel-sum`)
- 3–5 cells sit in a bin; the tank has one slot per cell in the bin. Tap a cell to load it, tap again to remove it, or drag it either way (a drag starts after 8 px). Each cell is one real button with `aria-pressed` that moves between bin and tank.
- The moon has a large distance numeral and sits at its true place on a straight track from 0 to `trackMax` (20 for steps 1–2, 30 for steps 3–6). Cells in a bin never total more than `trackMax`.
- Before launch the tank shows same-size cells and no total. Ticks and numerals show in steps 1–2; later steps show a plain line until launch or until hint 1 is opened.
- On launch, ticks and numerals appear. The rocket travels one hop per cell, showing each cell's number, and stops at the total. The moon never moves.

| Result | Rocket | Gap shown |
|---|---|---|
| Short | Engine sputters; it parks at the total | A row of **hollow** unit squares from rocket to moon, arrow pointing on, "4 short" |
| Over | Zooms past the moon; parks at the total | A row of **solid** unit squares from moon to rocket, arrow pointing back, "3 too far" |
| Hit | Lands; alien boards | Full sum: 8 + 5 = 13 |

- The gap also repeats below the track as numbered squares at least 20 px wide, wrapping after 10, so it can be counted on a phone.
- After a miss, the tank keeps its cells and the sum is shown. On the next change the sum disappears (so there is never a running total) and the rocket returns to the pad. A ghost rocket and the gap stay until the next launch.
- For `off_by_one`, the gap panel replays the count from the first cell's value. Controls stay active.

### Flight path (Planet 2, `line-path`)
- Square-unit grid: x 0–10, y −10–10. The rocket starts at (0, b).
- Steppers: **rise** −9 to 9 (starts 0), **run** 1 to 9 (starts 1), **b** −9 to 9 (starts 0). Each has 44 px minus and plus buttons and stops at its limits. In G2, b is fixed and shows a lock and the word "fixed".
- The equation y = (rise/run)x + b shows the current settings. Only step 1 also previews the line.
- On launch the rocket draws its path from the start point to the grid edge. A hit uses whole-number arithmetic: `rise × x + b × run === y × run`. No rounding.
- **D-01, solved with the gate:** G2 fixes b and has one moon. G3 has no fixed b and needs a **star gate and a moon with different x-values**, which allow exactly one line. A hit needs both. The gate lights when crossed; the moon only receives the rocket if the gate was crossed too.
- **Miss:** a vertical bar joins the path to each missed point, labelled exactly, such as "2 1/3 above". If the path is off the grid there, an edge arrow carries the label. The path stays as a dashed ghost. Keep the latest three, tagged 1–3 with different dash patterns; the newest shows its equation. The rocket returns to its start; the settings stay.
- After a miss, the step triangle is drawn from the start point: up or down first, then across.

### Controls
| Action | Touch or mouse | Keyboard |
|---|---|---|
| Any button | Tap | Tab to it, then Enter or Space |
| Load or remove cell | Tap or drag | 1–5 |
| Change rise, run, b | Minus/plus | Up/Down while focus is in that stepper |
| Launch / hint / read aloud / mute | Buttons | L / H / R / M |
| Pause | Button | P or Esc |

Letter and number shortcuts can be switched off in Settings. Nothing needs dragging, holding or hovering.

### Scoring: combo
Each puzzle solved on its **first launch** adds one star link. A miss adds nothing and removes nothing; the chain simply waits. The combo only changes the show: 1 sparks, 2 star trail, 3 or more a rainbow trail and a bigger landing dance. No points, lives, timers or speed bonus.

## Numerical level configuration
Number ranges are exactly those in learning-spec.md, "Ordered skill steps". They live in `planets[].steps[].rules`, not in code. One run plays one **set** of ten puzzles:

| Planet | Puzzles per step 1–6 | Checks | Boss |
|---|---|---|---|
| 1 | 1, 1, 1, 2, 2, 3 | Steps 5–6 | Step 6 |
| 2 | 1, 1, 3, 1, 1, 3 | Steps 3, 6 | Step 6 |

Each replay uses the next set, returning to the first after the last.

**Octopus boss (both planets).** The octopus holds three aliens because it wants company. It peeks in, wiggles and gets tickled by rocket hits; no teeth, threats or damage. The puzzles, moon and grid work exactly as before.
- Hit 1, 2 and 3 each free one alien from a tentacle and light one of three chain lamps.
- A miss makes the octopus giggle. The chain, lamps and freed aliens stay. No timer.
- After hit 3 it lets go in a spin of confetti and is invited to live at the moon base.
- It is drawn in its own strip and never covers the track, grid, numbers or controls.

## Adaptive difficulty and mastery separation
| Trigger | Response |
|---|---|
| Two non-check puzzles in a row missed on first launch | Add one puzzle from the step below (minimum step 1), taken from the next set. At most two per run |
| Three first-launch successes in a row with no hint, Planet 1 steps 1–3 | Skip the second step-4 puzzle |
| Two misses on one puzzle | Hint button bounces once and says "Hint?" |
| Four misses and hint 2 opened | Offer **Try another**: swaps in a next-set puzzle from the nearest earlier non-check step. It frees the alien and counts for the boss chain, so nobody gets stuck. The original check stays recorded as not independent; the swap is never a check |

Checks are never made easier unless the player chooses Try another.

**Guessing guard.** The lever needs a changed setting, every launch plays its flight, and only the first launch can grow the combo or count as evidence. Trial and error can finish a planet but never shows as independent success.

**Practice is not mastery.** Aliens, base and combo show practice. `independent` follows the learning spec: first launch, check puzzle, no hint, no support, and a puzzle not launched before on this device. The player never sees "mastered" or "failed". The adult details on the summary show, for example, "First-launch checks: 4 of 5. One session is practice, not proof."

## Safe mistakes, hints and rewards
- **Hint 1, nudge.** G1: dots in ten-frames on each cell, plus track numerals. G2: triangle from start to moon, no side numbers. G3: "Find the tilt between the two points first", with both points ringed.
- **Hint 2, worked example.** Opens a card with the spec's different-number example, stepped through with Next. It returns to the same puzzle and never fills in an answer.
- Hints are always available, cost nothing and still let the combo grow, but the launch is not independent.
- After a launch, text for the matched tag shows under the gap. For `other`, only the gap shows.
- **Moon base:** each solved puzzle moves one alien in. Buildings appear at 1, 5, 10, 15, 20, 30 and 40 rescues. Finishing a boss adds its octopus. No shop, currency, loss, streak days or random rewards.

## Screen flow and hands-on tutorial
Title/star map → play → boss → summary → moon base → star map.

| Screen | Contents |
|---|---|
| Title and star map | Title; Elementary, Middle and High bands; two bright planets with a Play icon; others dimmed with "Coming later" and not playable; base, settings and sound buttons. "Sample questions" label while `isSample` is true |
| Play | Header (map, combo, read aloud, pause), stage, setting controls, hint, lever |
| Boss | Play screen plus octopus strip and three lamps |
| Summary | Rescued aliens dancing; first-launch stars; two of the player's own correct sums or equations; one "next time" tip per goal; Replay, Base and Map buttons; adult details closed by default |
| Moon base | Landscape with buildings, aliens and count; back button |
| Pause | Resume, restart planet, map, sound, reduced motion, shortcuts on/off, save on/off, reset progress |

**Tutorial, inside puzzle 1.** Planet 1: a ghost hand solves a separate demo (distance 3; cells 1, 2, 4) once: cell, cell, lever, landing. Then the real puzzle starts; the cells glow, then the lever glows once any cell is loaded. Planet 2: three short captions point to the moon, then rise and run, then the lever. A "?" button replays either one.

**Pause and settings.** Pause freezes animation and sound; hiding the tab pauses automatically. Reduced motion follows the device and can be changed: the rocket fades to its end point, demos become still pictures, and meteors, shake and confetti are off. Restart and leaving keep rescued aliens. Reset asks once for confirmation.

**Saving.** Uses localStorage key `rocketRescue.v1` for settings, rescue count, sets played, puzzle IDs launched, and check results with a session number. No names, dates or times. It can be turned off (which clears it), and the game works if storage fails. Events use the spec's names and fields in memory only.

### Layouts
Stage art is SVG; controls are HTML.
- **Phone portrait, 360 × 640, Planet 1:** header 48; stage 200 full width; gap strip 48; tank 64; bin with up to five 56 × 72 cells; hint 48 square beside a full-width lever 56. The boss strip adds 56 above the stage.
- **Phone portrait, Planet 2:** header 48; prompt 56 (in the boss, the octopus holds this banner). Grid on the left, 16 px per unit, 176 × 344 with labels. Three 144 px wide steppers stacked on the right, with the gap text below them. Hint and lever along the bottom.
- **Desktop and landscape, from 800 px:** stage on the left at 60–65% width; controls, gap panel and lever on the right; content at most 1120 px wide. Grid unit is (window height − 200) ÷ 20, limited to 16–30 px. The octopus gets a strip above the stage.
- The lever stays stuck to the bottom on short screens. At 200% zoom or under 340 px, everything becomes one scrolling column. All targets are at least 44 px.

## Accessibility and reading-free path
- **Planet 1 needs no reading:** numerals, picture demo, icons on every button, hollow or solid squares with arrows, and alien gestures. Text and speech are extras.
- **Read-aloud:** shown only if `speechSynthesis` offers an English voice with `localService === true`. It never starts by itself; the same words are on screen.
- The stage is hidden from screen readers; `describe()` supplies equal text: "Moon at distance 14. Cells 9, 5, 3, 6, 2. In tank: 9." It must not give a total before launch. A polite live region announces each result once.
- On a hit, focus moves to Next; on a miss it stays on the lever. Dialogs trap focus and return it.
- Direction, lock state, ghosts and gate state use shape or text as well as colour. No flashing. At most three meteors, behind and away from the maths.

## Content contract
`content.json`, all player text and puzzles. IDs are unique and stable. `{name}` marks a value the game fills in.

```json
{
  "schemaVersion": 2,
  "contentVersion": "sample-1",
  "isSample": true,
  "locale": "en",
  "ui": { "launch": "Launch", "gapShort": "{gap} short" },
  "bands": [{ "id": "elementary", "name": "Elementary" }],
  "planets": [{
    "id": "p1", "band": "elementary", "name": "TBD", "puzzleType": "fuel-sum",
    "status": "playable",
    "goals": [{ "id": "G1", "name": "TBD", "hint1": "TBD", "nextTip": "TBD",
      "example": { "params": { "distance": 13, "cells": [8, 5] }, "lines": ["TBD"] } }],
    "steps": [{ "step": 1, "goal": "G1", "count": 1, "isCheck": false, "isBoss": false,
      "support": ["dots", "track"],
      "rules": { "distance": [3, 5], "cellCount": [3, 3], "cellValue": [1, 4], "trackMax": 20 } }],
    "feedback": { "biggest_only": "TBD", "other": "" }
  }],
  "puzzles": [
    { "id": "p1-a-01", "planet": "p1", "set": "a", "step": 1,
      "params": { "distance": 4, "cells": [1, 3, 2] } },
    { "id": "p2-a-07", "planet": "p2", "set": "a", "step": 5,
      "params": { "gate": [2, 1], "moon": [5, 7] } }
  ]
}
```

- `line-path` params: G2 uses `b` and `moon`; G3 uses `gate` and `moon` and no `b`. Points are `[x, y]`.
- `status`: `playable`, or `coming`, which needs only `id`, `band`, `name` and `status`.
- `support`: `dots`, `tenFrame`, `track`, `preview`. Any support showing at launch sets `supportShown`.
- **Answers are never stored**; the game works them out, so a file cannot contain a wrong one.
- Each set needs the full count for every step, and at least two sets are required for extras.

**Validation** runs before the title screen. Any error rejects the whole file and shows up to ten messages in plain words, such as: `Puzzle p1-a-06: no group of cells makes 14. Change the distance or the cells.` Checks:
- All: schema version, unique IDs, known band and puzzle type, required text present, set counts, rule ranges.
- Fuel: a correct group exists; all cells together exceed the distance; from step 2 no single cell equals it; total at most `trackMax`; two correct groups in step 3; smallest group 2–3 cells in steps 5–6.
- Line: points on the grid; the slope is one allowed by the step and reachable with the steppers; b from −9 to 9; gate left of moon; steps 2–6 have b ≠ 0 and m ≠ b; the required slope mix in each check group.

**Delivery.** If the page contains `<script type="application/json" id="rr-content">`, use it; otherwise fetch `./content.json`. Both go through the same validator. The single-file preview inlines CSS, JS, SVG and content, with `<` in the JSON written as `\u003c`. Sounds are generated with WebAudio, so there are no audio files.

### Puzzle plug-in interface
`registerPuzzleType({ type, ...six functions })`. The engine handles everything else: screens, lever, combo, boss, hints, saving, events.

| Function | Returns |
|---|---|
| `validate(params, rules)` | List of `{ field, message }`; empty means valid |
| `getAnswer(params)` | One correct setting. For tests and the after-hit explanation only |
| `render(host, params, opts)` | Handle: `getSetting()`, `setLocked(bool)`, `fly(result)` → Promise, `showHint(hint)`, `destroy()`. `opts`: `support`, `reducedMotion`, `t` (text lookup), `onChange` |
| `evaluate(params, setting)` | `{ correct, gaps: [{ target, value, direction, label }], tag, equation }`. Pure function |
| `describe(params, setting, result?)` | Plain text for screen readers and read-aloud |
| `hint(goal, level, params)` | `{ text, visual, steps? }` |

`evaluate` tests every tag; exactly one match gives that tag, none or several give `other`. The gap and gate lighting always show whatever the tag.

### Adding future topics
| Topic | Type | Student sets | Miss shows | Work needed |
|---|---|---|---|---|
| More sums or other lines | Existing | As now | As now | Content only |
| Fractions | New `fuel-fraction`, reusing fuel art | Cells such as 1/2, 1/4 | Gap in equal parts of the track | Small plug-in |
| Equations, 3x + 4 = 19 | New `fuel-equation` | Value of x | Rocket flies 3x + 4; gap to 19 | Small plug-in |
| Quadratics | New `arc-path`, reusing grid | a, h, k in y = a(x − h)² + k, some fixed | Real arc and vertical gap | Medium plug-in |
| Trig launch angle | New `angle-path` | Angle, from given height and distance | Straight path above or below | Medium plug-in with a stated tolerance and calculator rule |

Each new type needs its own learning goal, enough given information for its accepted answers to be clear, and reviews.

## Content and asset requests
- **Writer:** three sets for Planet 1 (30 puzzles) and **four for Planet 2 (40)**, because the mastery rule needs ten new checks per goal and four sets give twelve. Also all UI text, planet and octopus names, tag feedback, hints, examples, tips, error text, and two or three "Coming later" planets with no invented topics.
- **Artist (original SVG):** rocket with ghost and flame states; 4–6 alien bodies with wave and dance; one friendly octopus with peek, giggle, tickled and spin poses; two planets; moon; star gate; cell, tank and lever; 7 base buildings; icon set; starfield and meteors. Total under 2 MB.
- **Sound recipes:** load, remove, rumble, whoosh, sputter, giggle, landing, combo levels 1–3. No sound carries information alone.

## Must-haves, optional scope and edge cases
**Must have:** everything above unless listed here.
**Optional, only if time allows:** dragging the lever, player choosing where buildings go, background music.
**Edge cases:**
- Cells with equal values are separate buttons; label them "5, first" and "5, second".
- Equal slopes (2/4 and 1/2) both hit. A rise of 0 flies flat.
- A second press during a flight is ignored. Pausing mid-flight resumes the same flight.
- Rotating or resizing keeps settings, ghosts and gap.
- If sets run out, puzzles repeat but no longer count as independent.
- If the content fails to load, show a plain message and a Try again button.

## Handoff
Output: design.md. Blockers: none. D-01 is resolved in the design; the build still needs a test for it.
Decisions to review: Try another after four misses; saving on by default with an off switch; four sets for Planet 2; schemaVersion 2 replaces the template's quiz-style items.
Difficulty, session length and fun are untested estimates.
Next owner: content-writer (content.json, copy.md), then art-audio-director.
