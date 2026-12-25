FAIL

**Stage: BUILD, recheck of `4a751db5bdb6d04ff4200dc38a08bba8dda933d6b601df286c33a9eb0b07a215`, 2026-12-25.** No Blocker: lesson flights were finished by keyboard alone in Korean, English and Both. All seven old findings are closed. Three new Major findings are open on the lesson planet. Not a WCAG conformance claim; no real screen reader was used. The review of the first build is kept below, unchanged.

# Recheck: lesson planet and languages
Fingerprint matched before and after testing; build not edited.

| Input | SHA-256 |
|---|---|
| design-lessons.md | 29981ed07faa3d797e3b320edfd39b7862fa49aadf6c2de2c7c3869ecb353bbf |
| content.json | 74dc767ebeeafa152de8816157b0de5da90a2d5b82b5fa24d098a6104676b966 |
| content.ko.json | 1d0bb46c1e6c5f570442406a6b2851a8d7e715ca7e81edff0fcaa39bef6035e0 |
| lessons/4-1-U1.json | 95992aeee247298403572d750ecd45ca053273229765c2ddf3694bccaecf4152 |
| fixes.md | 73897d4008994791ed6fc26d687ff7665be394e1a003d1fca05282eb50e133d6 |
| design.md, studio/POLICY.md | unchanged, see the first review |

## Old findings
| ID | State | Evidence (`recheck.mjs`) |
|---|---|---|
| A11Y-B01 | CLOSED | 12 slips of 0 to 20 px, mouse and touch, all load the cell |
| A11Y-B02 | CLOSED | Demo has Read aloud and speaks the caption |
| A11Y-B03 | CLOSED | Focus never reached the page body through the whole demo |
| A11Y-B04 | CLOSED | Equation once in the description of Next |
| A11Y-B05 | CLOSED | Numerals readable on a dark panel in the forced light screenshot |
| A11Y-B06 | CLOSED | At 320 and 390 px the map refits after text goes to 200%. Lesson screens: see B13 |
| A11Y-B07 | CLOSED | No double stop, no coach number in speech |

## New findings
Owner for all: game-developer. State: OPEN.

| ID | Severity | Steps and actual | Exact fix | Rule |
|---|---|---|---|---|
| A11Y-B08 | Major | Lesson 5, questions 095 to 100 (12 to 15 digits), at 640x400, 667x375 or 320x256, or tablet with 200% text. Miss once or press Hint. The lined-up moons cut off 1 to 5 leading digits: 1,700,000,000,000 shows as 7000000000000. A child compares wrong numbers | In `lessons.css`: `.lined .moons{container-type:inline-size}` and `.lined .mp-digits{--cell:min(1.9rem, calc((100cqw - var(--moon) - 1.5rem - 12px)/var(--cols)))}`. Same for `[data-short=yes]`, with 20px in place of 1.9rem | 1.4.4, 1.4.10; guidance |
| A11Y-B09 | Major | Korean or Both. Speech for `<` and `>` is garbled in all 20 Lesson 7 explanations that use them. "5500000 < 5523379 < 5600000이에요" is announced and read as "5500000은 5523379보다 작다 < 5600000이에요"; "A < B가 맞아요" becomes "B가보다 작다 맞아요". Also " = " is always "는" ("8 는 15"), and the hyphen used as minus is not spoken as 빼기. 104 of the 242 Korean texts with these signs are affected | In `RR.spokenKorean`, match only numbers: `const N='([\d,□억만조]+(?: [\d□]+[억만조]?)*)'`. First replace `N < N < N` with `${b}[은/는] ${a}보다 크고 ${c}보다 작다`, then the two-number forms. Then `(크다\|작다)이에요` to 커요/작아요, `(크다\|작다)[가이] 맞아요` to `$1가 맞아요`, `(\d) - (\d)` to `$1 빼기 $2`, and `(\S+) = ` to `RR.josa('$1[은/는] ')` using a function. Add a test over all 700 questions | POLICY, design-lessons.md; 1.1.1 intent |
| A11Y-B10 | Major | Phone, first miss or hint on a question with number choices. Radio names split: "2,525,001" is exposed as "2, 525, 001" and "2525001" as "252 5001". A screen reader may say several small numbers | Cause: the hidden words always count as wrapped, which shows the `<wbr>`. Add `.lined .mp wbr{display:none!important}` | 1.3.1, 4.1.2 |
| A11Y-B11 | Minor | Focus moves without being asked. (a) Unit screen: press a language button; about 80 ms later focus jumps to Lesson 7. (b) Question without an order of size (Lesson 6, digits in the box): choose with 1-4, launch with L, miss twice. The focused moon is hidden and focus drops to the page body | (a) In `lesson-planet.js`, run the timed focus only if `document.activeElement === h1`. (b) In `miss()`, after `paintButtons()` in the collect branch: `if (document.activeElement === document.body) lever.focus({preventScroll:true})` | 2.4.3 |
| A11Y-B12 | Minor | English parts holding Korean have no `lang="ko"`: the 한국어 button when the page is English, 억/만/조 in chart heads, Lesson 4 and 5 titles, one tip, and 45 questions. An English voice may skip them, and "312억 7000만" loses its units | In `languageSwitch`, `lang: code === 'both' ? null : code`. In `oneLanguage`, for `en`, wrap each `[가-힣]+` run in `<span lang="ko">`; use the same helper for chart heads, titles and tips | 3.1.2 |
| A11Y-B13 | Minor | 390 px, 200% text. Unit screen and the Lesson 6 hops scroll sideways (444 and 441 px). In "real life" questions the order-of-size values lose part of their first digit: 922,500 | CSS: `.stops-wrap{grid-template-columns:minmax(0,1fr)}`, `.stops{min-width:0}`; under `[data-big=yes]`: `.stops li{padding-left:0}`, `.stop-best{white-space:normal}`, `.stop{gap:.3rem;padding-right:2px}`, `.stop-text{padding-inline:.5rem}`, `.stop-text>b{overflow-wrap:anywhere}`, `.order .mp-value{white-space:normal}`, `.order .mp wbr{display:inline}`, `.jp{width:auto}`, `.jp li{padding-right:0;flex-direction:column;align-items:flex-end}`, `.jp-hop{position:static;width:auto;height:auto;padding:0}`, `.jp-hop::before{display:none}` | 1.4.4 |
| A11Y-B14 | Minor | Moons still to be chosen are only 34 to 42 px high after a miss on small phones and phones held sideways. They pass 24 px but not our 44 px rule | `.lined .mp, .order .mp{min-height:44px}` | Guidance; not a 2.5.8 failure |
| A11Y-B15 | Minor | Both, device with an English voice but no Korean one: no read-aloud at all, though English is on screen | In Both, fall back to the English voice and read the English lines of question, choices and explanation. Korean only: hiding the button is right | design-lessons.md; guidance |
| A11Y-B16 | Polish | (a) Star map at 390x844: the rocket covers part of Play on Large numbers (2.86:1 there). (b) Long hops: the "···" gap is hidden from screen readers, so 13 lists read as if no hop is missing | (a) Move `.map-ship` clear of the lead planet. (b) Add hidden text for the gap, such as "some hops not shown" | 1.4.3 intent; 1.3.1 |

The CSS for B08, B10, B13 and B14 and the speech rules in B09 were tried on a copy outside the project. No digits were cut in 86 questions at 11 sizes, normal and 200% text; names were whole; all 104 speech faults went; and 390 px at 200% passed. At 320 px with 200% text together, some sideways scroll and cut labels remain. This is beyond what 1.4.4 or 1.4.10 asks, so it is noted only.

## What passed on the lesson planet
| Area | Evidence |
|---|---|
| Keyboard | A full ten-question flight in each language with Tab, Space, arrows and Enter only, with one and two misses |
| Radio group | Named group, four named radios, one tab stop, arrows move and choose, visited moons are skipped, disabled and say "Nobody here" |
| Languages | `lang` follows the switch; in Both, Korean and English parts are each marked. B12 remains. Announcements in Both are Korean only |
| Live messages | One per miss, none on a hit; focus goes to Next, described by the result. A first-miss message does not name the answer |
| Reflow | Normal text and WCAG spacing at 320 px and up: no sideways scroll. B08 remains |
| Contrast | 1,566 text runs at 390 and 1280 px. One flag, a passing spark over a digit (median 8.45:1), not a finding |
| Forced colours | Question, chart, order and focus ring readable, light and dark, by eye |
| Less motion | Rocket fades instead of flying; no loops |
| Pictures | All 20 number lines describe ends, spaces and mark position in both languages. Three contain the same digits as the answer by chance (L1-063, L1-069), which gives nothing away |
| Read-aloud | Uses only a voice of the right language; hidden without one, and all text stays on screen |

## Tests, limits and next step
In `tests/accessibility/`, all under a minute: `recheck.mjs`; `lesson-keys.mjs` with `ONLY=flight`, then `ONLY='radio|focus|language|speech|motion'`; `lesson-layout.mjs` with `SIZE=0` to `5` and `SIZE=contrast`; `lesson-digits.mjs`. The older scripts now start in English (`RRLANG` changes it). `states.mjs` still fails for B16a, and sometimes on 200% map checks made 80 ms after the text change; the settled layout passes in `recheck.mjs`. `extra.mjs` D07 failed in two of four English runs because the tutorial message overlapped; it passes when separated.

Not tested: a real screen reader, phone, switch device, Korean or English device voice, or a child. Speech was checked as text sent to a stand-in voice. B10 comes from Chromium's accessibility tree, not from hearing it. Chromium only. www.w3.org was blocked this time, so criterion numbers were not checked again; 3.1.2, 1.3.1 and 4.1.2 in particular should be confirmed. The Korean wording proposed in B09 needs a Korean speaker's eye.

Next owner: game-developer. B08, B09 and B10 must be fixed and rechecked; B11 to B15 should go in the same pass.

---

# First build review (kept as written)
Its open findings are closed above.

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
