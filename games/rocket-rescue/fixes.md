# Fixes: Rocket Rescue first build
Status: BUILT, waiting for independent QA, accessibility and safety reviews. Closing an issue is the reviewer's decision.
Inputs: hashes are in `build/FINGERPRINT.json`. Fingerprint: see the same file.

## Accessibility design requirements
| ID | What was built |
|---|---|
| D01, D04 | Prompt with coordinates, stepper values and equation stay as HTML text, also in the boss. Text list of the latest three flights; newest equation and gaps visible |
| D02, D03 | "Your path is 2 1/3 above the moon." One helper, `RR.spoken`, writes spoken maths; true minus sign on screen |
| D05 | Grid unit 16–30 px, one column when steppers do not fit, axis numerals move to the free side, zoom not blocked |
| D06 | Bars stick only from 480 px high, never in one column; scroll padding follows their heights |
| D07, D08, D09 | `aria-disabled` lever with visible reason; cells keep focus and name; stepper groups with limits announced; fixed b is text |
| D10 | One status region; a miss gives one message; a hit moves focus to Next instead |
| D11, D12 | One switch for all letter and number keys; tap does all that drag does |
| D13, D14 | Picture prompt, picture demo, picture worked example, icons on buttons, equal text; read-aloud only with a local English voice |
| D15, D16 | Native dialogs with focus return; heading focus and page titles; two-colour focus ring, system colours in forced-colors |
| D17, D18, D19 | Less motion applies at once; coming planets are plain list items; numbered dashed ghosts, outlined path |

## Other issues
| ID | Change |
|---|---|
| D-01 | Whole-number check needs gate and moon. A test tries every stepper setting on all 20 gate puzzles: one line each |
| Tag decision | `one_point_only` applies only when no other tag matches, so `sign_error` and `rise_run_swap` keep their feedback in step 4 |

## Strings added to content.json (`ui`)
`gapPathAbove`, `gapPathBelow`, `targetMoon`, `targetGate`, `stepNow`, `stepMax`, `stepMin`, `startFixed`, `cellIn`, `cellOut`, `flightLog`, `bossGo`, `baseNext`, `baseFull`, `adultRepeat`. No existing text or puzzle changed.

## Differences from the design, for review
- Ghost tags show the launch number (1, 2, 3, 4...) so they match the flight list; dash styles still repeat every three.
- On wide screens in Planet 2, Hugsby has his own column beside the grid, not a strip above it. In landscape phones that strip is left out for space; the lamps and boss lines stay.
- On landscape phones the lever comes before the result text in Planet 2, so it stays on screen.
- The title lettering sits on the sky with a thick solid outline instead of a panel.
- `cells` can be dragged by touch sideways first; dragging straight up may scroll the page. Tapping always works.
- Repeated check puzzles are left out of the adult count and the adult note says so.
