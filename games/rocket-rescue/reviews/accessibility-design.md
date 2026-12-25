PASS

**Stage: DESIGN only.** No true blocker: no group is excluded by the design itself. This PASS depends on the requirements below being built. Every Major stays open until shown closed in a real build. It is not a WCAG conformance claim.

# Accessibility Design: Rocket Rescue (sample)
Reviewer: accessibility-reviewer. Date: 2026-12-25. Build fingerprint: NOT BUILT.

| Input | SHA-256 |
|---|---|
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |
| status.md | 4d1ed8bc994a87a8f226b7cadf7fe4171c16378ec7cd7f20244cfaf895525560 |
| design.md | 2be9984e83e115e408e7dc094de262b7cc4d4d26be313435fb03d939f7200e14 |
| art-spec.md | 42c1a21225708cf30ac2f678fe66cc0e8d8498c22a2701909127e7d41a16aeed |
| copy.md | 178aa259e2bb4070ffb70a23937f6c41b1335a5eca9aaeabfdfc7cb9e662d245 |
| content.json | 8d1c9b360a7ee05cbd6990bb7fcb6a4b902ce558df86ff66d9e207c3901b8503 |

## Checks and evidence
- Read design, art spec and copy; skimmed content (UI text, goals, feedback, all Planet 2 puzzles).
- Recomputed 13 contrast pairs from hex, including the spec's text pairs muted/disabled 4.91 and white/tomato 6.04, and grid/deep 3.06. The spec's figures held for those checked. Mustard on paper is 1.40 and ink on spruce is 1.41, so the two-colour focus ring is essential.
- Phone arithmetic: 176 grid + 144 steppers leaves 40 px at 360 px wide. The nearest gate and moon centres in the content are 58 px apart at 16 px per unit, so 40 and 42 px art does not overlap.
- Sound as designed: no timers, tap alternative to drag, 44 px targets, sound-off play, no flashing, reduced motion, pause and retry.

## Required in the build
"Guidance" means game accessibility guidance, not a WCAG criterion.

1. **A11Y-D01, Major. Planet 2 facts and past flights as text (1.1.1, 1.3.1).** The grid SVG is `aria-hidden="true"`. Beside it, put real HTML text that always gives start or b, gate and moon coordinates, current rise, run and b, and the equation. After a miss, add an `<ol>` of the latest three flights, each with equation, gap at **every** required point, and "Star gate: Gate reached" or "Gate missed". It may be visually hidden, but the newest flight's equation and gaps must be visible.
2. **A11Y-D02, Major. Say what is above what (1.3.1; guidance).** "Moon: 2 1/3 above" can be read as "the moon is above". In text and speech use "Your path is 2 1/3 above the moon" (or below; or the star gate). Add content strings `gapPathAbove` and `gapPathBelow`. The short label may stay beside the bar on the grid.
3. **A11Y-D03, Major. Spoken maths (1.1.1; guidance).** Hyphens and slashes are often skipped or misread. Give screen-reader and read-aloud text a spoken form from one helper: "y equals negative 2 thirds x plus 4", "negative 5", "2 and 1 third", "point 3, negative 2". Show a true minus sign (U+2212) on screen.
4. **A11Y-D04, Major. Coordinates stay during the boss.** On phones Hugsby "holds" the Planet 2 prompt banner. Keep the full prompt with coordinates visible as HTML text for the whole puzzle. Boss lines go in the strip or the status line and never replace it.
5. **A11Y-D05, Major. Grid size (1.4.4, 1.4.10; guidance).** 16 px per unit is allowed only as the two-column phone minimum.
   - Below 340 CSS px wide, at 200% text, or whenever the steppers do not fit, use one column. There, unit = floor((available width − label gutter) ÷ 10), limited to 16–30 px.
   - Coordinates must never be readable only from the grid. Axis numerals are at least 12 px, every 2 units on phones. Prompt and gap text are at least 16 px, in `rem`.
   - Leave room so moon or gate art at x = 0, x = 10 and y = ±10 is not clipped and does not cover axis numerals.
   - Do not block pinch zoom: no `user-scalable=no`, no `maximum-scale`.
   - No sideways page scroll at 320 px, no loss at 200% text or with WCAG text spacing (1.4.12), and no orientation lock (1.3.4).
6. **A11Y-D06, Major. Sticky lever and header must not hide focus (2.4.11).** Make them sticky only when the viewport is at least 480 CSS px high, and never in the one-column layout. Set `scroll-padding-top` and `scroll-padding-bottom` to the live bar heights plus 12 px, and bottom page padding to the lever height. Together the bars cover at most 30% of the height.
7. **A11Y-D07, Major. Lever state (4.1.2, 2.1.1).** Use a native `<button>` with `aria-disabled="true"`, never `disabled`, when it cannot launch.
   - It stays focusable. The handler checks the state for click, Enter, Space and L.
   - Pressing it while unavailable announces and shows "Change something, then launch." During a flight it announces nothing.
   - Link that hint with `aria-describedby` only while it applies. Use the muted/disabled colours plus a shape change, not opacity.
8. **A11Y-D08, Major. Cells keep focus and one clear state (2.4.3, 4.1.2).** Moving a button between bin and tank loses focus in browsers. After each move, put focus back on the same cell. The name stays fixed ("5" or "5, first") with `aria-pressed` for loaded. Do not also swap the name to "Load 5" or "Take out 5". Bin and tank are labelled groups. Never announce a total before launch.
9. **A11Y-D09, Major. Steppers (4.1.2, 2.1.1).** Each is a `role="group"` named Rise, Run or Start b, holding two native buttons and the visible value.
   - At a limit use `aria-disabled` and announce it, for example "Rise is 9, the most". Add that string.
   - Up and Down work only while focus is on that stepper's buttons, and prevent page scroll only then.
   - Fixed b is plain text "Start b: 4, fixed", not a dead control.
10. **A11Y-D10, Major. Live region (4.1.3).** Keep one empty `role="status"` element in the page from load. It must not be inside an `aria-hidden` area.
    - **Setting change:** after 400 ms of quiet, one short line, such as "Rise 3" or "Cell 5 in tank". No live region on the values themselves.
    - **Miss:** when the flight ends, one message in this order: what flew, gap at each target, tag feedback, boss line. Focus stays on the lever.
    - **Hit:** do not use the live region. Move focus to Next, with `aria-describedby` pointing to the visible result (sum or equation, combo, boss line), so focus speech does not cut it off or say it twice.
    - For a repeated message, clear the text and set it again 100 ms later. If a modal makes the page inert, it needs its own status element.
11. **A11Y-D11, Major. Shortcuts (2.1.4, Level A).** The Settings switch must turn off **all** single-character keys: 1–5, L, H, R, M and P. Esc still pauses. It applies at once and also works with saving off. Ignore shortcuts with Ctrl, Alt or Meta, on key repeat, inside a dialog, and during a flight (except pause and mute). Every action keeps its own button.
12. **A11Y-D12, Major. Dragging (2.5.7, 2.5.2).** Tap to load and tap to remove must do everything drag does. Act on `click`, not on pointer down.
    - A drag that ends on its own start area counts as a tap; one that ends anywhere else outside bin or tank cancels with no penalty. Suppress the extra click after a real drag.
    - Handle `pointercancel`. Cells must not stop page scrolling or pinch zoom.
13. **A11Y-D13, Major. Planet 1 without reading (POLICY; guidance).**
    - Show the prompt as a picture row: rocket, arrow, moon with the distance numeral. The sentence is extra.
    - The demo and hint 2 must teach with pictures alone. Hint 2 shows the 5 splitting, 2 joining 8, then 10 and 3.
    - Hint, lever, Next, Try another, restart, close and "Show me again" each have an icon. Try another uses a new-puzzle picture, not only words.
    - Show read-aloud only when a local English voice exists, and update it on `voiceschanged`. It must read prompts, feedback, hints and demo captions, and stop on pause or screen change. When there is no voice, the picture path above must be enough.
14. **A11Y-D14, Major. Hints, demos and ghosts have equal text (1.1.1).** Demo captions, worked-example lines and hint text are real text, available to screen readers. Planet 2 hint 1 says which points it links, but not the side lengths. The demo's hand and glows are never the only instruction.
15. **A11Y-D15, Major. Dialogs and screens (2.1.2, 2.4.3, 4.1.2).** Use native `<dialog>` with `showModal()`, or an equal: named, focus moves in, Esc closes, focus returns to the opener. On a screen change, focus the new heading (`tabindex="-1"`) and update the page title. Auto-pause puts focus on Resume. After Reset is confirmed, focus goes somewhere that still exists. Set `lang="en"`.
16. **A11Y-D16, Major. Focus ring (2.4.7, 1.4.11).** 3 px mustard **and** 3 px ink on every control, including cells, planets and the lever, not clipped by `overflow: hidden`. Under `forced-colors`, use a real outline in system colours.
17. **A11Y-D17, Minor. Motion (2.2.2, 2.3.1; guidance).** "Less motion" stops all idle loops and meteors at once, without a reload, and follows `prefers-reduced-motion` until the player changes it. Nothing flashes more than three times in a second. The rumble moves the rocket only, not the page.
18. **A11Y-D18, Minor. Star map and labels (4.1.2, 1.4.1, 2.5.3).** "Coming later" planets are list text, not focusable buttons. Icon-only buttons have names; if a word is visible, the name contains it. Mute shows its state by icon as well as name. Combo and lamps are also given in text.
19. **A11Y-D19, Minor. Path versus ghost (1.4.1).** Mustard and sky differ by only 1.03:1. Keep the dashes, number tags and different line widths, and keep the path's dark outline.

## Findings
All items above come from reading the documents, so there are no steps to reproduce yet. Owner: game-developer for all; content-writer also for the new strings in D02, D03 and D09. State: OPEN. Severity counts: Blocker 0, Major 16, Minor 3.

**Would become Blockers in the build** because someone could not finish: Planet 2 not solvable from text alone (D01–D04), lever or cells unreachable by keyboard (D07, D08), or Planet 1 needing reading (D13).

## Build review must test
Complete each planet, including the boss, by keyboard only, by screen reader with the screen off, at 320 px and 200% text, muted, with less motion, and with no speech voice. Test one miss, one hit, one hint and Try another in each.

## Untested coverage and limitations
- Nothing was run: no build, browser, axe, screen reader, phone or child test. sprites.svg was not inspected or rendered.
- W3C could not be opened: www.w3.org returned 403 from this environment's network settings. Criterion numbers come from reviewer knowledge of WCAG 2.2 and **must be checked against the official text** before the build review relies on them.
- Speech wording and live-region timing are recommendations and need testing with real screen readers.

## Recheck history and conclusion
2026-12-25: first review. PASS to start building, with D01–D19 as build requirements. A change to any input makes this review stale. Next owner: game-developer.
