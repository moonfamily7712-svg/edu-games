FAIL

**Stage: BUILD.** No Blocker: both planets, boss included, were finished by keyboard from exposed text alone. One Major and six smaller findings are open. This is not a WCAG conformance claim, and no real screen reader was used.

# Accessibility: Rocket Rescue (sample)
Reviewer: accessibility-reviewer. Date: 2026-12-25.
Build fingerprint: `98281025cf7b4af4782d4c1bc5387e59d4f74dfb7a971a099393bc73bbf5da9b` (matched before and after testing; build not edited).

| Input | SHA-256 |
|---|---|
| content.json | cb303fcee0a21e624dc7ac2d29a6dfeaf3e67f298bbebaaa135ebed5d0602e0b |
| design.md | 2be9984e83e115e408e7dc094de262b7cc4d4d26be313435fb03d939f7200e14 |
| reviews/accessibility-design.md | 1e0f3a0102e41156b30926f2a97a4c7739ca7618e168d9efd45f8cec838c5d81 |
| fixes.md | de4e5eab05267b03bfbf3d136b47ac70f157e5c457fcbb52b620b10accae6db6 |
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |

## How it was tested
Playwright with headless Chromium, real key presses, the browser's accessibility tree, and screenshots read by eye. From the game folder:
- `node tests/accessibility/keyboard.mjs`: both planets by Tab, Enter, Space and arrows
- `node tests/accessibility/states.mjs`: names, layout, focus, contrast, motion, forced colours, taps, speech
- `node tests/accessibility/extra.mjs`: lever, limits, shortcuts, dialogs, boss, flight log, later screens

They exit 1 while findings are open. Screenshots go to `/tmp/rr-a11y` and are not kept.

## Open findings
Owner for all: game-developer. State: OPEN.

| ID | Severity | Steps and actual | Expected and exact fix | Rule |
|---|---|---|---|---|
| A11Y-B01 (D12) | Major | Planet 1: press a cell, slip 12 px, let go on the same cell. Nothing loads, with mouse or touch, sideways or up/down, and no message. 0 and 7 px work. A player with a tremor can tap over and over with no result. Keyboard works | In `drop()` in `puzzles/fuel-sum.js`, before the bin/tank test: `const own = hit(inTank ? slots[tank.indexOf(i)] : homes[i]);` then, if `ok && !locked && own`, call `toggle(i)`. Also handle a vertical slip that ends in `pointercancel` without the page having scrolled, or raise the 8 px threshold | Required by D12; game accessibility guidance. Not a 2.5.7 failure, since a still tap works |
| A11Y-B02 (D13) | Minor | With a local English voice, open "Show me how" on Planet 1. No read-aloud button | In `demoDialog()` in `engine.js`, add the same read button as `exampleDialog()`, speaking `cap.textContent`; stop speech when the step changes. Minor because the pictures teach the same steps | POLICY; guidance |
| A11Y-B03 (D15) | Minor | Less motion on, open the demo, press Next step. Focus drops to the page body for about 0.1 to 1.2 s, then returns to a button | In `demoDialog()`, call `ok.focus()` (or focus the caption, `tabindex="-1"`) before `nx.hidden = true` | 2.4.3 |
| A11Y-B04 (D10) | Minor | On a hit, Next is described as "You did it! y equals 2 x y equals 2 x". The equation is said twice | In `hit()` in `engine.js`, set `aria-hidden="true"` on `.big-sum` in the hit report, keeping the hidden `hitText` line. Read-aloud reads `.big-sum`, so check it still speaks the result once | D10 |
| A11Y-B05 (D05) | Minor | Forced colours, light scheme, Planet 2. Axis numerals are pale on white and nearly unreadable. Coordinates remain readable as text | `@media (forced-colors:active){.board,.stage{forced-color-adjust:none}}`, and check that the dark panel colour is kept behind the numerals | 1.4.3 intent; guidance |
| A11Y-B06 (D05) | Minor | At 320 px, set text to 200% while the map is open. Planet Slantara's name and Play run past the edge until the window resizes. Fine once layout runs again | In `engine.js`, run the resize handler from a `ResizeObserver` on a hidden element sized `1rem` | 1.4.4 |
| A11Y-B07 (D03) | Polish | Miss message says "y equals x.." with a double stop, and by code reading the Planet 2 coach reads "1Here is the moon" | Drop the added "." in `describe()` in `line-path.js` or in the template; skip `.coach-n` in `readAloud()` | Guidance |

## Design requirements
| ID | State | Evidence |
|---|---|---|
| D01 | CLOSED | Ten Planet 2 puzzles solved from the text alone. Log holds the latest three flights with both gaps; newest equation and gaps visible at 390 and 1280 px |
| D02 | CLOSED | "Your path is 7 below the moon." |
| D03 | CLOSED | "y equals negative 2 x", "point 2, negative 6"; true minus on screen. Polish left in B07 |
| D04 | CLOSED | Full prompt with coordinates visible in the boss at 390 and 1280 px |
| D05 | OPEN, Minor | No sideways scroll, clipping or axis text under 12 px at 320, 390, 568x320 and 1280 px, at normal size, 200% text and WCAG spacing. Zoom not blocked. B05 and B06 remain |
| D06 | CLOSED | 324 focus stops, none hidden; sticky bars cover 14% at most |
| D07 | CLOSED | Enter, Space and L on the unavailable lever each show and announce "Change something, then launch."; never `disabled` |
| D08 | CLOSED | Focus stays on the moved cell; name fixed, `aria-pressed` changes; Fuel tank and Fuel cells are named groups |
| D09 | CLOSED | "Rise is 9, the most"; arrows do not scroll the page; "Start b: 0, fixed" is text |
| D10 | OPEN, Minor | One message per change and per miss, none on a hit, focus goes to Next. B04 remains |
| D11 | CLOSED | With the switch off, 1, 2, L, H, R, M and P do nothing and Esc still pauses. Ctrl, Alt and open dialogs ignored |
| D12 | OPEN, Major | Still taps do everything. B01 remains |
| D13 | OPEN, Minor | With all words hidden, prompt, miss, cells and buttons still show pictures and numerals. Read-aloud is hidden with no voice. B02 remains |
| D14 | CLOSED | Worked example is a text list, stepped through with Enter only |
| D15 | OPEN, Minor | Esc closes, focus returns to the opener, auto-pause focuses Resume, reset keeps focus, headings and titles update. B03 remains |
| D16 | CLOSED | 3 px ring with dark halo on all stops; 4 px system ring in forced colours. At 1280 px the leftmost header ring touches the screen edge but stays clear |
| D17 | CLOSED | Running loops went from 55 to 0 at once; follows a live system change |
| D18 | CLOSED | Later planets are list items, not buttons; all buttons named; combo has a text name |
| D19 | CLOSED | Dashed, numbered ghosts and an outlined solid path, seen in the boss screenshot |

## Contrast and targets
- 245 text runs on map, play, miss, example and pause, and 623 on hit, boss, summary, base and coach, were measured against rendered pixels. One was flagged: the decorative "40" building plot, where another picture overlaps it. Its median is 11.55:1, it is `aria-hidden`, and the same news is in text, so it is not a finding.
- Text inside grid and track drawings was checked by eye only.
- Every button measured at least 44 x 44 px.

## Untested coverage and limitations
- **No real screen reader, phone, switch device, physical high-contrast display or child was tested.** The accessibility tree shows what is exposed, not what is spoken or when. Test with NVDA or JAWS and VoiceOver before release.
- Real speech was not heard; a stand-in voice recorded the text sent to it.
- Chromium only. Flashing was not measured with an analysis tool.
- Criterion numbers, except 4.1.2 and 4.1.3, were checked against www.w3.org/TR/WCAG22/ on 2026-12-25 (a stored copy dated 2026-12-24).

## Recheck history and conclusion
- 2026-12-25, design stage: PASS to build, D01 to D19 required.
- 2026-12-25, build stage: FAIL. 14 of 19 closed. B01 must be fixed and rechecked; B02 to B06 should be fixed in the same pass. Any build change makes this review stale. Next owner: game-developer.
