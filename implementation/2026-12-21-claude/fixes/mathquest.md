# MathQuest fixes for accessibility review A11Y-C-01..13

- Role: Game Developer (Claude Code subagent). Date: 2026-12-21.
- Review fixed: `implementation/2026-12-21-claude/reviews/accessibility.md` (findings A11Y-C-01..13). Findings C-14..C-19 (Garden, Story Builder) were not in scope and were not touched.
- Scope: only `games/moons-game-corner/.sites-checkout/dist/mathquest/` and `games/moons-game-corner/.sites-checkout/tests/`. No other games and no Letter Catcher / Sentence Bridge bundles were changed. Nothing was installed and no network was used. Browser testing used the Playwright and Chrome already on the machine, against a local `python3 -m http.server` on 127.0.0.1.
- The accessibility review is now **stale**: it applies to the old fingerprints. It needs a recheck by the Accessibility Reviewer, and QA and Learning Analyst need to look at the evidence-policy change (C-04).

## Output files (SHA-256 after the fix)

| File | SHA-256 |
|---|---|
| dist/mathquest/accessibility.js | 8105d75646ca8d248ee82a031f9c1e7a8c58ffc0abe0911d4cb009303a4394c5 |
| dist/mathquest/expansion.js | 36a31d10da63cd6a2339459553a0888d1898742489b5f98b3c1aad56399c49ec |
| dist/mathquest/progression.js | 486718bd6a2ccd0ba3bb24e3072db73836bd219478edf48b0db12cccc3c6c117 |
| dist/mathquest/adventure.js | 9652d9267bb85651aa50ea1e7578b6ab4f77c8880e007e3f6f75e34a0fef9e0d |
| dist/mathquest/style.css | 2f4774f53a2a334a46597fac852c3ca071d28b01e5d77a25bd6e010ba7c7f444 |
| dist/mathquest/index.html | 35fa646b15e811f01d749d71120aa500a0fa309e7398dd448cde37f0e26023b3 |
| tests/mathquest-described.test.cjs (one assertion inverted, see C-06) | 0809afec89af194999ee8ab4599e26c884071380a0406e210126098f19f3f729 |
| tests/mathquest-described-fixes.test.cjs (new) | 2a19aee49ec16000797b9e1b1bcf1c413a47799bc8b262a07da30a995c9d4dc9 |
| implementation/2026-12-21-claude/fixes/mathquest-browser-check.cjs (new, headless Chrome) | c732481dd1e4fc8a9173113f1cfcaa05ea460598358c57f773adc6d4c10b8037 |

The input hashes are listed in the review. All paths below are relative to `games/moons-game-corner/.sites-checkout/` unless stated otherwise.

## Per-finding changes

### A11Y-C-01: switching route erased hint and worked-help evidence (Major): FIXED
- `accessibility.js` `mqSetRepresentation` no longer calls `play()`. In a battle, `mqAccessRefreshBattle()` re-renders only `#mqRouteBody`, a new wrapper inside `.visual` that holds the diagram or description. `xHintLevel`, `xExpired`, `#hint` text, the timer and the answer field are left alone. A fallback for a missing `#mqRouteBody` saves and restores those values around `play()`. In a lab, `xRedraw()` is used as before, and it already renders from saved state.
- Sticky help evidence: `expansion.js` `xMarkHint` now sets `log.hinted=true` on an active encounter. Before the first answer it sets `log.hintPending=true`. In `xTrack`, a fresh encounter does `log.hinted=!!log.hintPending||xHintLevel>0; delete log.hintPending`. `progression.js` `xTrack` treats `hintPending` as hinted for the band streak.
- **Deviation from the literal instruction:** I did not write `log.hinted=!!log.hinted||…` on a fresh encounter. `log.hinted` survives from earlier, completed encounters of the same uid (review and rotation), so that version would wrongly mark every later encounter as helped. `hintPending` is sticky within the encounter and is cleared when that encounter is assessed. A help mark left by an abandoned question carries over to the next encounter of that item, which errs on the conservative side.
- Evidence: the repro `described-hint-reset.cjs` now prints B `after route switch xHintLevel=1 … independentFirstCorrect=0 hintedQuestions=1 log.hinted=true` and C `{"count":0,"correct":0,"percent":0,"secure":false}`. The regression test covers hint, switch, answer (5×), worked help followed by an `xHintLevel` reset, a stale mark not tainting a new encounter, and the progression streak staying at 0. The headless Chrome check covers the same flow with real clicks and keyboard selection.

### A11Y-C-02: route switch cleared the expired retry limit: FIXED
- Same change as C-01: `xExpired` is no longer reset. Repro `described-more.cjs` step 1 now prints `after switching route: xExpired=true` and `locked=false`. A regression test covers it.

### A11Y-C-03: route switch cleared the hint text and reset the slider: FIXED
- `mqAccessRefreshBattle` reads `#slider.value` before re-rendering. Afterwards it restores the value, `aria-valuetext`, `#val` and the `#drawing` scale. `#hint` is outside the re-rendered body. A regression test switches with the slider at 70 and hint text present, then checks both survive and that the drawing shows `<dd>7</dd>`.

### A11Y-C-04: described protractor answers counted toward lesson Secure with no route (Major): FIXED (conservative policy; needs educator confirmation)
- Every relevant answer (angle, draw, shape, clock, mosaic) now records its route in `S.expansion.questionLog[uid].route` (`visual` or `described`), which is saved. The route counts as `described` if the described representation was shown at any point during the encounter before the answer, even if the learner switched back. This is tracked in memory (`mqAccessSeen`), not on `Q`, so mistake-review copies are not tagged.
- For described-route answers, the deltas the base tracker adds to `assessedEncounters` and `independentFirstCorrect` are moved out of the lesson row into `S.expansion.analytics[key].describedRoute` = `{encounters, responses, correct, independentFirstCorrect}`. The diagram "Mastery/Secure" column therefore counts only diagram-route evidence. Combined totals (questions, responses, correct, after hints) are unchanged.
- Record screen: there is a new table, "Described-route evidence by lesson". Its status labels are "Consistent on the described route (not diagram measurement)", "Developing", "Practising with support" and "More described-route evidence needed", in English and Korean. A note explains the separation and says an educator should decide whether these answers meet each lesson objective.
- Policy applied to all five relevant task types, including the transformation tasks, where the routes may well be equivalent. **The Learning Analyst and an educator must confirm or relax this.** If described-route transformation evidence should count, the narrowing goes in `mqAccessTrack` (`route==='described'` → `route==='described'&&['angle','draw','clock'].includes(...)`).
- Saved-progress compatibility: older question logs have no `route` and older analytics rows have no `describedRoute`, and both load as before. They are treated as legacy diagram-route evidence, since past routes cannot be reconstructed, and the Record note says so. Malformed `describedRoute` values are sanitised.
- **Not fixed:** the difficulty gap. The description gives exact 1° interval counts, while the picture has only 10° ticks. The text task is still place-value composition, not scale reading. That design decision belongs to the Learning Designer and Learning Analyst, and the separation above stops it from inflating diagram mastery in the meantime. The progression band (pacing only) still advances on described-route answers.
- Evidence: repro step 2 now prints `{"count":0,…,"secure":false}`. Its `representation tags=[null…]` output reads the old in-memory field `accessRepresentation`; the saved field is now `route`, which the regression test checks (`every(x=>x.route==="described")`). The regression test checks that 5 described answers give `describedRoute.independentFirstCorrect=5` and not Secure, that 5 visual answers still reach Secure, that the view-then-switch-back case is tagged described, and that a legacy save loads.

### A11Y-C-05: the visual clock showed the target marker (Major): FIXED (marker becomes a recorded hint)
- Conservative choice: `expansion.js` `xClockSvg` draws the gold marker only when `xHintLevel>0` (a recorded hint) or after the puzzle is solved. Asking for a hint (`xProgressiveHint`, which calls `xMarkHint`) now redraws the clock so the marker appears, and announces "Hint: a gold marker now shows the target direction". When the marker is visible, the SVG `aria-label` says "A gold hint marker shows the target direction".
- Effect on play: sighted learners must now reason about the clock hands, as described-route learners do. With teacher hints turned off the marker never appears. This is a gameplay change and the Learning Analyst should know about it.
- Evidence: repro step 4 prints `contains target marker at ans: false`. A regression test checks the marker is absent, then present after `xProgressiveHint()` with `hintPending` recorded. The browser check shows one more `circle` after a hint.

### A11Y-C-06: the mosaic live region was recreated on every move (Major): FIXED
- `index.html` has one persistent `<div id="mqAccessLive" class="sr-only" role="status" aria-live="polite" aria-atomic="true">` outside `#main`. `mqAccessLiveRegion()` creates it if it is missing.
- `role=status` was removed from the described mosaic and clock markup. `xMoveTile`, `xTileTurn` and `xTileFlip` are wrapped to announce a short summary. Described route: "Your tile: position (1, 0). Dark dot upper / left. Inside bend lower / center." (under 90 characters). Diagram route: "Your tile: x=1, y=0, turned 0°, not reflected." An identical repeated message gets a trailing no-break space so it is announced again.
- The clock relies on the range's own value, `aria-valuetext` (see C-10). The `<output>` next to it is unchanged (see Limitations).
- `tests/mathquest-described.test.cjs`: the assertion that the mosaic contains `role="status"` was inverted, because it encoded the defect.

### A11Y-C-07: the tile announcement was about 45 words: FIXED
- `mqAccessTile` now returns only the landmark list. The intro and rule paragraphs are rendered once, outside `#tile` and outside the mosaic tile groups. `#tile` is `role="group"` with no live region. `updateTile` announces only "Your tile: Dark dot upper / right. Inside bend …" (described) or "Your tile: turned 90°, reflected." (diagram).

### A11Y-C-08: focus lost after lab redraws, and scroll jumped: FIXED
- The `xRedraw` wrapper saves `scrollY` and restores it after `show()`. When the pressed button no longer exists or is disabled, focus moves in order to `#xFeedback button` (Collect clue and continue), then the first enabled `.digit-cards button`, then the enabled `.lab-play button.primary` (Activate mechanism), then the lab `h1` with `tabindex=-1`.
- Evidence (headless Chrome): after a mosaic move, focus stays on the pressed button and scroll is unchanged. After a digit card is placed, focus is on the next card. After a battle answer, focus is on Continue. That last one was existing behaviour, re-verified.

### A11Y-C-09: the representation select stayed enabled after a correct answer: FIXED
- The `answer` wrapper disables `#mqRepresentation` once a battle question locks. A locked `mqSetRepresentation` call puts the select's value back, disables it and announces "This question is finished. You can change the representation on the next question." The rendered control also shows that sentence when locked. Covered by the regression test and the browser check.

### A11Y-C-10: English-only names, and names missing the visible label: FIXED (for the controls named in the finding)
- Beam range (`expansion.js`): `id="beamAngle"`, `aria-label` "Aim the beam (degrees)" / "빛 조준 (도)", and `aria-valuetext` "30 degrees" / "30도", updated on input.
- Draw slider (`adventure.js`): `<label for="slider">`, `aria-label` "Angle (degrees)" / "각도 (도)", and `aria-valuetext` updated on input.
- SVG names are now bilingual: "Angle diagram" / "각도 그림", "Transformation tile" / "변환 도형", and the mosaic grid name, which now also states the learner's own tile position. The clock name was already bilingual.
- Not changed: the `Bar height` range, the `Forest bar` range, and the balance-stone `aria-label`s are still English only. They are outside the described route; I recorded them for the next pass.

### A11Y-C-11: focus outline and select border contrast (Major), plus .muted: FIXED
- `style.css`: the focus style for `button`, `a`, `input`, `select`, `summary` and `[tabindex]` is now `outline:3px solid #243e3b` (10.7–11.5:1 on the light panels) plus `box-shadow:0 0 0 3px #fffef8`. The light inner ring keeps the indicator visible on the dark story backgrounds (#183e35, #254330; white ring about 11:1). Input and select borders are now `#5f736b`: 5.06:1 on white, 4.79:1 on #f7faee, 3.69:1 on the darkest light panel #cfe1d0. `--muted` is now `#4b5d55`: 6.94:1 on #fffef8 and at least 5.1:1 on every light panel background in the stylesheet. `.eyebrow` text changed from #7a8b72 (about 3.5:1) to #4b5d55.
- **New root-cause defect found and fixed (DEV-MQ-01, Major, pre-existing):** line 1 of `style.css` was a leftover fragment of a removed Google Fonts `@import` (`500;600;700&family=Fraunces…&display=swap');`). Its unterminated string made the CSS parser swallow the following `:root{…}` rule, so `--ink`, `--muted`, `--paper`, `--green`, `--gold` and `--line` were undefined everywhere. Headless Chrome confirmed `--ink` was empty and body text black. Every `var()` colour fell back, and the `.primary` buttons had white text on a transparent or near-white background: "Begin story" was invisible on the home screen (screenshot taken before the fix). Removing the fragment restores the designed palette. No external font request is added. This is a visible palette change across all of MathQuest, so QA and accessibility should re-screenshot.
- **Also fixed (DEV-MQ-02, Major, pre-existing):** `.mode-bar button{background:#fffdf5}` overrode `.primary`, so the active mode-bar button had white text on #fffdf5. Added `.mode-bar button.primary{background:var(--green);color:#fff}`.
- Evidence: the browser check confirms the computed `--ink` and `--muted` values, that the focused select has outline `rgb(36, 62, 59)` and border `rgb(95, 115, 107)`, and that no primary button has the old near-white background. The regression test asserts that the CSS starts with `:root{` and that the old colours are gone.

### A11Y-C-12: described prompt said "using the protractor", and the route added a region landmark: FIXED
- In described mode the battle `h2` becomes "Measure the marked angle using the described scale below." / "아래 눈금 설명을 이용하여 표시한 각의 크기를 구하세요." (`mqAccessPromptText`, applied after `play()` and on every switch). There is also a line "Use the described scale below instead of the protractor picture." The representation control is now `<div role="group" aria-labelledby>`. The browser check counts 0 `section[aria-label]`.
- Not changed: `speakQuestion()` still reads the original question text aloud, and hints still mention the protractor.

### A11Y-C-13: select redraws on every arrow key (Polish): MITIGATED
- A change now re-renders only `#mqRouteBody`. The select itself is not replaced, so focus stays on it (confirmed in Chrome), and identical values return early. Each change still re-renders the body and makes one short announcement. I added no "Apply" button.

## Additional responsive fix found during browser testing (DEV-MQ-03, pre-existing)
- At 360 px, the document was 481 px wide in both the original and the fixed build, because the header nav buttons did not wrap. Battle and lab panels were also about 404 px wide, from grid items with `min-width:auto` and `<svg width="400">`. Added `header nav{flex-wrap:wrap}` below 520 px, `.battle-grid>*,.lab-grid>*{min-width:0}` and `.visual svg,.lab-play svg{max-width:100%;height:auto}`. `scrollWidth` is now 360 on the home, digit puzzle, clock, mosaic and battle screens. The browser check asserts there is no horizontal overflow at 360×740 or 1280×800.

## Tests run
- All 16 `tests/*.test.cjs` in the checkout pass, including the new `tests/mathquest-described-fixes.test.cjs` and the updated `mathquest-described.test.cjs`.
- Reviewer repros: `described-hint-reset.cjs` and `described-more.cjs` now show the fixed behaviour; the output is quoted above. `contrast.cjs` hard-codes the old colours, so I measured the new colours separately (values above).
- Headless Chrome (`implementation/2026-12-21-claude/fixes/mathquest-browser-check.cjs`, local server) at 360×740 and 1280×800: PASS with 0 console errors or page errors.
- `python3 studio/check_games.py --output implementation/2026-12-21-claude/checks-after-mathquest.json`: TOTAL 94, PASS 94, FAIL 0. `check_games.py` already globs `tests/*.test.cjs`, so the new test runs automatically. The browser check is not part of `check_games.py`, because it needs a local server and Chrome.

## Limitations / not done
- No real screen reader (NVDA, JAWS, VoiceOver, TalkBack), no real touch device, no 200–400% zoom pass. Live-region behaviour is designed to the pattern the review recommended, but nobody has listened to it.
- The beam and draw `<output>` elements are implicit status regions, so a screen reader may still read both the slider value and the output. I left them unchanged.
- The route-seen flag is not kept in the lab checkpoint. After "Save and leave" and resume, the route is decided only by the current setting.
- C-04 policy, C-05 gameplay change and the described-route difficulty gap all need Learning Analyst and educator decisions.
- The remaining English-only `aria-label`s (bar, forest bar, balance stones) are listed under C-10.

## Next owners
Accessibility Reviewer: recheck C-01..13 against the new fingerprints, and check DEV-MQ-01/02/03 visually. QA: regression and visual pass, since the whole palette now renders as designed. Learning Analyst: decide the described-route evidence policy and the clock-marker scaffolding. Game Director: update status.md.
