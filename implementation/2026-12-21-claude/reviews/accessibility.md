# Accessibility review: MathQuest described mathematics, Garden resume, Story Builder draft clearing and voice list

VERDICT: FAIL (0 blockers; 5 Major findings, plus required coverage that was not tested)

- Reviewer: Accessibility Reviewer (Claude Code subagent). This review is independent of the implementation in `implementation/2026-12-21/SECOND-PASS-MATH-ACCESS.md`.
- Date: 2026-12-21
- Method: I read the code and ran two small local Node VM harnesses I wrote (listed below), using the shipped test fixture. I also ran the shipped `tests/mathquest-described.test.cjs`, which passes.
- **Not done:** I used no real browser, no axe-core/Playwright (nothing installed, no network), no real screen reader (NVDA, JAWS, VoiceOver, TalkBack), no zoom or reflow rendering, and no touch device. Every statement below about screen-reader behaviour, reflow or target size is a prediction from the code. None of it is an observed result.
- I edited no production files.

## Inputs (SHA-256)

| File | SHA-256 |
|---|---|
| games/moons-game-corner/.sites-checkout/dist/mathquest/accessibility.js | b70b72e01c24fcf9b6e4661798c4adfcd17f022770f61304d300adebd50cd3a4 |
| games/moons-game-corner/.sites-checkout/dist/mathquest/index.html | c7d4e3c4320c8222e10bdbde115dabb354a0b22e87371f6469ec05b482042151 |
| games/moons-game-corner/.sites-checkout/dist/mathquest/style.css | 8895bb144f24cb7ff734c1b97c74241363a2a8cae416b84371616eb5ca30f2f8 |
| games/moons-game-corner/.sites-checkout/dist/mathquest/expansion.js | 38987f5ac50bdcb25c405926bbfd27b73d3904cc05cb79067de2e6be5e59e71e |
| games/moons-game-corner/.sites-checkout/dist/mathquest/adventure.js | 10d6a607b4a993047754f9132e0bcd44527afcad468ffb38eaf05e35bcc2ab91 |
| games/moons-game-corner/.sites-checkout/dist/mathquest/progression.js | e2c53388ae7f1c27eb9a2f5ed63fe6e07fe66bbc9427fb6dddea7603d98eafd0 |
| games/moons-game-corner/.sites-checkout/dist/mathquest/learning.js | 4c2c1bc77647627069d035d1cdd608c2c5fe0f87e357493763faba92ad6ae5c9 |
| games/moons-game-corner/.sites-checkout/dist/mathquest/engine.js | 8e433e06a3c619d3b9187b1a45c7c2820aeee3d22cfbd050bf5c2458463cf463 |
| games/moons-game-corner/.sites-checkout/dist/mathquest/prototype.js | bb092d57f4127900a897881c23d6f6d40ad5918c60b1d575e6aeb3bd62c1b9ac |
| games/moons-game-corner/.sites-checkout/tests/mathquest-described.test.cjs | 622f5929b6ece7f54920f4129adb51a597275939ea83a8c9837647f62db49998 |
| games/little-word-garden/.sites-checkout/dist/assets/session-resume.js | 156f950c1db0cb64f17251e0730426ca3a86dc84fc6986a1b6b0bfcdcb17231a |
| games/little-word-garden/.sites-checkout/dist/index.html | 8cc5b4d4bf67cc6b9d120a5dc539b5d61afd51ccc0cc18078781e755250d81c3 |
| games/silly-story-builder/.sites-checkout/dist/index.html | 5411ecd5ff3de2380dd1020ef931d0bda1499e18dceb7b24d0836f032e398e2d |
| games/silly-story-builder/.sites-checkout/dist/speech.js | 7af684c6acdb8125193f5be97baf207c8a66b6ce3e43bde26af8fcb4e0564057 |
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |
| .claude/agents/accessibility-reviewer.md | 0adfafd7c579f6e233f6f505c8e3d0661118fd1ac8951159b7a3b2575f6e5077 |
| CLAUDE_HANDOFF.md | 17d9db7222eef20dacb046aa4bb690155c02a9dba0946f1ce485a330f26f6a64 |
| implementation/2026-12-21/SECOND-PASS-MATH-ACCESS.md | 0315636b999b95b32baf10417d57ec022f5ceb14a74ccfc81f81e7b703c384cc |

Review scripts (evidence only; they do not change production files):
- `implementation/2026-12-21-claude/accessibility/described-hint-reset.cjs`: hint, then switch route, then answer. Shows how Secure evidence becomes false.
- `implementation/2026-12-21-claude/accessibility/described-more.cjs`: shows the retry-limit reset, Secure earned through the described route only, the missing route tag in the question log, and the visual clock's target marker.
- `implementation/2026-12-21-claude/accessibility/contrast.cjs`: contrast ratios for the new CSS.

Note on line numbers: the MathQuest modules are minified into a few long lines, so `file:line` points to the line that holds the named function.

## Answers to the specific questions

| Question | Answer |
|---|---|
| Does the protractor description leak the degree total? | Not literally. The `137°` total is never printed. But it lists "complete major intervals 13, additional small intervals 7", which turns the task into 10·a+b. For early-band answers that are multiples of 10 it reads "16 / 0". The visual protractor has only 10° ticks and no 1° ticks, so the described route gives *more* precision than the picture (see A11Y-C-04). |
| Does the clock description leak the target angle? | No. The time and the learner's current beam value are given, and the computed target is not (confirmed by script). **The visual route does give it away:** `xClockSvg` draws a marker at `Q.ans` (A11Y-C-05). |
| Does the transformation description leak the answer? | No. Neither the main tile nor the mosaic prints the `rot,flip` answer. I checked the landmark geometry and transform order against the SVG renderers (`translate rotate scale`: the reflection is applied first, then a clockwise rotation in y-down coordinates). The main tile's inside bend (-w, h) and dot (-27, -29), and the mosaic's (0, 3) and (-8, -11), match the paths. All eight states are distinct. |
| Keyboard operable, labelled, no traps? | Yes. All controls are native select, range or button elements, and I found no keyboard trap. Focus restoration only partly works (A11Y-C-08). Some names are English only or do not contain the visible label (A11Y-C-10). |
| Live regions | The mosaic's live region is recreated on every move, so screen readers may not announce it reliably (A11Y-C-06). The main-tile live region is over-chatty (A11Y-C-07). |
| Are Korean and English strings both present? | Yes, for every new string in accessibility.js. The older control and SVG names the described route depends on are English only (A11Y-C-10). |
| Can described practice, hints or worked help count as independent "Secure" evidence? | **Yes, in two ways.** (1) Switching representation during a battle wipes the hint/worked-help flag, so helped answers count as independent and can reach Secure (A11Y-C-01, reproduced). (2) Described-route answers feed the same lesson "Secure" status with no route recorded anywhere persistent (A11Y-C-04, reproduced). The "Representation practice" table's claim that its counts are "not mastery" is true of that table only. |
| WCAG on the new UI | Text contrast passes (10.9–11.5:1). The focus outline (2.38–2.52:1) and the select border (1.62–1.71:1) fail 1.4.11 (A11Y-C-11). The new select is 44 px tall, which passes 2.5.8. From the CSS, reflow at 320 px should work (`.representation-pair` becomes one column at 650 px or narrower; the description lists use `minmax(110px,1fr) 1fr`), but I have not rendered it. |

## Findings: MathQuest described mathematics

### A11Y-C-01: Switching representation erases hint and worked-help use, so helped answers count as independent Secure evidence
- Severity: **Major** (misleading mastery claim; release-relevant for the learning-effectiveness gate)
- Criterion: GAG "Cognitive: undo or retry without penalty" (integrity of results); studio product contract (honest evidence)
- Location: `dist/mathquest/accessibility.js:18` (`mqSetRepresentation` calls `play()` during a battle); `dist/mathquest/expansion.js:72` (the `play` wrapper sets `xHintLevel=0; xExpired=false`); `dist/mathquest/expansion.js:62` (on a fresh encounter, `log.hinted=xHintLevel>0` overwrites the `log.hinted=true` that `xMarkHint` wrote at line 60); `dist/mathquest/progression.js:11` (same `xHintLevel>0` test for the band streak)
- Expected: after a hint (`hint()`) or worked help (`mqExplain`, which calls `xMarkHint`), a correct answer counts as helped, whatever representation the learner switches to. The UI itself says "switching is not a hint".
- Actual: hint, then switch to Described, then answer correctly records `independentFirstCorrect=1, hintedQuestions=0, log.hinted=false`. Five such questions give `{"count":5,"correct":5,"percent":100,"secure":true}`. The same reset also moves the gradual-progression band forward.
- Repro: `node implementation/2026-12-21-claude/accessibility/described-hint-reset.cjs`, scenarios B and C. In the browser: Teacher hints on, then Map, then world 2 lesson 1 ("Measure the marked angle"), then the hint button, then the Task representation select, choose Described, then enter the correct angle. Record now shows the item as an independent first answer.
- Fix: do not call `play()` from `mqSetRepresentation`. Re-render only the `.visual` element, keeping `xHintLevel`, `xExpired`, the `#hint` text and the slider value. In `xTrack`, use `log.hinted = !!log.hinted || xHintLevel>0` on a fresh encounter. Add a regression: hint, switch, correct answer must not count as independent. Do the same for worked help.

### A11Y-C-02: Switching representation clears the expired retry/attempt limit
- Severity: Minor
- Criterion: GAG consistency/fairness; evidence integrity
- Location: `dist/mathquest/expansion.js:72` (`xExpired=false` in the `play` wrapper), reached through `accessibility.js:18`
- Expected: once a teacher-set retry limit has expired, the question stays expired until Retry.
- Actual: with `retries=1`, a wrong answer sets `xExpired=true`. Switching route sets it back to `false`, and a correct answer is then accepted (`locked=true`).
- Repro: `described-more.cjs`, step 1.
- Fix: the same re-render change as A11Y-C-01.

### A11Y-C-03: Switching route clears the visible hint and resets the draw/bar slider
- Severity: Minor
- Criterion: WCAG 3.2.2 On Input (changing a setting unexpectedly removes content); GAG cognitive
- Location: `accessibility.js:18` calls `play()`. `adventure.js:33` re-creates `#slider` with `value="0"`, and `play()` re-creates an empty `#hint`.
- Expected: the second-pass report says the switch preserves question and input state.
- Actual: for `draw` (construct an angle) the slider returns to 0, and any hint text already shown disappears. The hint is still counted as used in the UI, and is lost from the evidence too (C-01).
- Fix: re-render only the representation-dependent part, or save and restore `#slider.value` and the `#hint` text.

### A11Y-C-04: Described protractor answers count toward lesson "Secure" with no route recorded, and the described task is a different, easier skill
- Severity: **Major** (misleading mastery claim)
- Criterion: WCAG 1.1.1 (an alternative should serve an equivalent purpose); studio product contract (honest evidence)
- Location: `accessibility.js:17` (`mqAccessScale`), `accessibility.js:27` (the `xTrack` wrapper sets `q.accessRepresentation` on the in-memory `Q` only), `expansion.js:63` and `expansion.js:87` (`independentFirstCorrect` and the "Secure" column ignore the route)
- Expected: answers given through the described route are either reported apart from the visual "Measure the marked angle using the protractor" evidence, or are not counted as protractor-measurement mastery. The second-pass report says "Text-scale reasoning is not claimed to measure visual protractor alignment".
- Actual: five unhinted described-route answers give lesson `1-0` "Secure" (`{"count":5,"correct":5,"secure":true}`). The question log has no route tag (`[null,null,null,null]`). The description gives the tens count and the ones count exactly ("16 / 0", "13 / 7"), while the visual protractor (`adventure.js:30`) has only 10° ticks. So the described route asks for place-value composition, not scale reading. The disclaimer "not a mastery score" sits only on the separate Representation table. The main analytics table still says "Secure".
- Repro: `described-more.cjs`, step 2. `described-hint-reset.cjs`, step D shows the markup.
- Fix: keep the route in `S.expansion.questionLog[uid].representation` and in the analytics (`describedFirstCorrect`). For lessons whose objective is perceptual measurement (w1 l0, and arguably l1), report described-route results as "Secure (described scale route)" or leave them out of independent evidence, and say so in the Record text. Have the Learning Analyst and an educator decide which. Consider giving the described route equal difficulty: interval counts only to the nearest labelled 10° mark plus a qualitative "about halfway to the next mark", to match the picture's 10°-only ticks. Or add 1° ticks to the visual. Do not claim the two routes are equivalent until this is decided.

### A11Y-C-05: The visual clock route shows the target marker, so the two routes are not equivalent, and the alt text omits the marker
- Severity: **Major** (route parity and evidence; pre-existing visual behaviour, made visible by this change)
- Criterion: WCAG 1.1.1 Non-text Content (the `aria-label` omits the marker); studio contract (the core mechanic is the skill)
- Location: `dist/mathquest/expansion.js:35` (the `<circle>` at `cos(Q.ans)` and `sin(Q.ans)`)
- Expected: both routes ask for the same reasoning. The described route correctly hides the target.
- Actual: sighted learners can line the beam up with a visible marker at the answer angle and need not reason about the clock hands. Described-route learners must calculate. Both count equally as independent "supplement" evidence. The visual `aria-label` never mentions the marker.
- Repro: `described-more.cjs`, step 4 (`contains target marker at ans: true; aria-label mentions target: false`).
- Fix: for assessed attempts, remove the marker or show it only as a hint that calls `xMarkHint()`. If the marker is kept as intended scaffolding, record visual-route clock answers as supported.

### A11Y-C-06: The mosaic "Your current tile" live region is destroyed and recreated on every move, so announcements are unreliable
- Severity: **Major** (this live region is the main feedback channel of the described mosaic route)
- Criterion: WCAG 4.1.3 Status Messages; GAG "Screen reader: announce state changes"
- Location: `accessibility.js:23` (a `<section role="status" aria-live="polite">` inside the `xMosaicSvg` output). `expansion.js:46` then calls `xRenderPuzzle` and `xLabShell`, and `show()` (`adventure.js:10`) replaces all of `#main` and runs `window.scrollTo(0)`. The clock route has the same pattern at `accessibility.js:22`: a new `<p role="status">` on every range input, plus the existing `<output>` (implicit status) gives two messages.
- Expected: after Left, Right, Up, Down, Rotate or Reflect, a short message such as "Your tile: position (1, 0); dark dot upper right; inside bend lower center" is announced once. Focus stays on the button.
- Actual: the region is inserted already containing its content. Many browser and screen-reader pairs do not announce content in a live region that was just inserted. The wrapper then returns focus to the button, so the learner probably hears only "Right, button". I have not checked this with a real screen reader.
- Fix: add one permanent live region outside `#main` (for example `<div id="mqAccessLive" class="sr-only" role="status">` in index.html, or reuse `#toast`). After `xRedraw`, write a short summary of what changed. Remove `role=status` from the re-rendered section. For the clock, drop the extra `role=status` and rely on the range's own value (`aria-valuetext="30 degrees"`).

### A11Y-C-07: The main-tile live region repeats about 45 words, including the instructions, on every Rotate or Reflect
- Severity: Minor
- Criterion: WCAG 4.1.3; GAG "avoid overly verbose announcements"
- Location: `accessibility.js:21` (adds `role="status" aria-live="polite"` to `#tile`) and `accessibility.js:16` (`mqAccessTile` puts the intro and rule paragraphs inside the tile)
- Actual: in described mode each press reads the whole tile: intro, both landmarks and the transformation rule. In visual mode each press reads only "Transformation tile", which carries no information.
- Fix: put the intro and the rule outside `#tile`, and announce only "Dark dot: upper right. Inside bend: lower left." In visual mode, give the SVG an informative label or leave `#tile` without a live region.

### A11Y-C-08: Focus is lost after some lab redraws, and every redraw scrolls the page to the top
- Severity: Minor
- Criterion: WCAG 2.4.3 Focus Order; 1.4.10 Reflow (the jump is worse at 200–400% zoom)
- Location: `accessibility.js:25` (the `xRedraw` wrapper restores focus only to an enabled `button` with the same `onclick`); `expansion.js:66` (after a correct `xSubmit`, the "Activate mechanism" button is re-rendered disabled and nothing focuses the "Collect clue and continue" button); `expansion.js:39/47` (a digit card disappears once added); `adventure.js:10` (`scrollTo top`)
- Expected: after success, focus moves to the success message or its Continue button. After a digit card is placed, focus moves to the next card or slot. Scroll position is kept.
- Actual: focus drops to `<body>`. A keyboard or screen-reader user has to Tab from the top again.
- Fix: in the wrapper, if no match is found, focus `#xFeedback button`, otherwise the first enabled `.digit-cards button`, otherwise the lab heading (`tabindex=-1`). Pass a `preserveScroll` flag to `show()` for in-place redraws.

### A11Y-C-09: The battle representation select stays enabled after a correct answer but does nothing
- Severity: Minor
- Criterion: WCAG 4.1.2 Name, Role, Value (the displayed value does not match the actual state)
- Location: `adventure.js:39` (`answer` disables only `#answers` and `.visual` buttons and inputs, not the select); `accessibility.js:18` (returns silently when `locked`)
- Actual: after a correct answer the learner can change the select to "Described". The select then shows Described, but the representation stays visual and nothing is announced. Found by reading the code; the fixture's `querySelectorAll` is a stub, so this was not run.
- Fix: include `#mqRepresentation` in the disable list on lock, or reset `this.value` and announce "You can change the representation on the next question".

### A11Y-C-10: Control and diagram names in the described route are English only or do not contain the visible label
- Severity: Minor (pre-existing, but the described route depends on these controls)
- Criterion: WCAG 2.5.3 Label in Name; 3.1.2 Language of Parts; 4.1.2
- Location: `expansion.js:40`: the range `aria-label="Beam angle"` sits inside a label whose visible text is "Aim the beam" or "빛 조준". `adventure.js:33`: `aria-label="Angle in degrees"`, and the wrapping `<label>` labels the `<output>`, not the slider. `adventure.js:30/31`, `expansion.js:36`: the SVG labels "Angle diagram", "Transformation tile" and "Movable mosaic tile and target" are English only.
- Expected: in Korean mode, Korean names that include the visible label text.
- Fix: wrap them in `T()`. Use `aria-labelledby` pointing at the visible label text, or put the visible words at the start of the name (for example "Aim the beam (degrees)"). Add `aria-valuetext="${v} degrees"` / `${v}도`.

### A11Y-C-11: The focus indicator and the select border fail non-text contrast on the new panels
- Severity: **Major** (affects keyboard users with low vision on every MathQuest control; pre-existing global CSS that the new UI inherits)
- Criterion: WCAG 1.4.11 Non-text Contrast (3:1); see also 2.4.7
- Location: `dist/mathquest/style.css:2`. The `:focus-visible` outline is `#cf9a3c`: 2.38:1 on `.representation-control` (`#f7faee`), 2.49:1 on `.described-*` (`#fffef5`) and 2.52:1 on white. The select border `#b8cbb9` is 1.62:1 on `#f7faee`.
- Fix: use an outline in `var(--ink)` `#243e3b` (10.9:1), or a dark gold such as `#8a5a12` (check it reaches at least 3:1). Use a control border of at least `#6f837b` (about 4:1 on white). Re-measure after the change.
- Also noticed (pre-existing, out of scope): `.muted` `#6f837b` on `#fffef8` is 3.99:1 at 14 px, which fails 1.4.3 (4.5:1).

### A11Y-C-12: In described mode the question still says "using the protractor", and the route region adds landmark noise
- Severity: Minor
- Criterion: WCAG 3.3.2 Labels or Instructions; 1.3.1
- Location: `engine.js:11` (prompt "Measure the marked angle using the protractor."), shown unchanged with the described scale. `accessibility.js:12`: `<section aria-label>` creates a named region landmark in every relevant question.
- Fix: in described mode, append or substitute "Use the described scale below" / "아래 눈금 설명을 이용하세요". Use a `<div>` or `role="group"` rather than a region landmark.

### A11Y-C-13: The select redraws on every keyboard change in some browsers
- Severity: Polish
- Criterion: WCAG 3.2.2 On Input
- Location: `accessibility.js:12` (`onchange`), `accessibility.js:18`
- Actual: on browsers that fire `change` on each arrow key in a closed select, every arrow press re-renders the question. Focus is restored correctly. Not browser-tested.
- Fix: once A11Y-C-01 is fixed this costs little. Otherwise add an explicit "Apply" button.

### Things that worked as intended in MathQuest (I checked the code; these are not conformance claims)
- Both strings are present for every new text in accessibility.js.
- The answer is never inserted into the described output.
- The described tile geometry matches the renderers.
- A completed question cannot be switched (`locked` guard).
- The settings control returns focus to the select via `requestAnimationFrame`.
- No timer or external service was added.
- The new select is 44 px tall.
- Text contrast on the new panels is 10.9:1 or better.

## Findings: Little Word Garden resume (lighter pass)

### A11Y-C-14: Focus is lost after "Clear saved progress"
- Severity: Minor
- Criterion: WCAG 2.4.3 Focus Order
- Location: `games/little-word-garden/.sites-checkout/dist/assets/session-resume.js:44` (`refresh` hides `#clearSavedGarden` once `memory` is null) and `:83`
- Actual: the focused button becomes `hidden` inside the open `modeDialog`, so focus falls back to the dialog or body. The `#gardenResumeNote` status is announced, which is good.
- Fix: after a successful clear, focus `#rememberGarden`, or `#gardenResumeNote` with `tabindex=-1`. After a failed clear, keep focus on the visible button.

### A11Y-C-15: Every resume path depends on `window.confirm()`, so suppressed dialogs can lock a child out
- Severity: **Major** (only in some contexts; would become a Blocker if the game is embedded in a sandboxed iframe without `allow-modals`, or after a user ticks "Prevent this page from creating additional dialogs")
- Criterion: GAG "Motor/Cognitive: always a way to continue"; WCAG 2.1.2 (a functional trap, not a focus trap)
- Location: `session-resume.js:79` (`beginMode`: `if(memory&&enabled&&!confirm(...))return;`), `:48` (`clear`), `:84` (`remember.onchange`)
- Expected: a child can always start a new game.
- Actual: when `confirm` returns `false` without asking, as browsers do when dialogs are blocked: if the saved game is stale or invalid (Resume hidden) and remembering is on, Start Adventure and Start Practice do nothing. Clear does nothing, and unticking Remember snaps back. The child cannot play. Not browser-tested. Inferred from the code and documented browser behaviour.
- Fix: replace `confirm` with an in-page `<dialog>` using labelled Confirm/Cancel buttons and focus management. At minimum, skip the confirmation when the saved game is invalid (`!read()`), since there is nothing worth keeping.

### A11Y-C-16: The beginMode confirmation offers "Resume saved game" when that option is hidden
- Severity: Minor
- Criterion: WCAG 3.3.2 Labels or Instructions (cognitive)
- Location: `session-resume.js:79`
- Fix: if `read()` is null, say "The saved game no longer matches this lesson. Start fresh?" or skip the question (see C-15).

### A11Y-C-17: The status note is rewritten on every debounced save
- Severity: Polish
- Criterion: WCAG 4.1.3 (verbosity)
- Location: `session-resume.js:44` (sets `note.textContent` unconditionally), called from `save()` after every captured click, keydown or input (`:85`)
- Actual: while the mode menu is open, Tabbing between controls can rewrite identical text in a `role=status` region. Some screen readers re-announce that. Not checked with a screen reader.
- Fix: `if(note.textContent!==next)note.textContent=next;`

Garden positives: the resume controls are native buttons and a checkbox inside a `fieldset`/`legend`. The note uses `role=status`. Restore moves focus to the first available choice or slot. The failure messages are honest.

## Findings: Silly Story Builder draft clearing and voice list (lighter pass)

### A11Y-C-18: The success message appears only in a toast that is display:none-toggled and auto-hides after 2.6 s
- Severity: Minor
- Criterion: WCAG 4.1.3 Status Messages; 2.2.1 Timing Adjustable (the message disappears on a timer); GAG cognitive
- Location: `games/silly-story-builder/.sites-checkout/dist/index.html:85` (calls `toast(...)` after `$('teacher').close()`). `toast()` sets the text while `#toast` still has `.hidden{display:none!important}`, then shows it, and hides it again after 2600 ms.
- Actual: a live region whose content changes while it is `display:none` is often not announced. Slow readers have 2.6 s to read the message. Not checked with a screen reader.
- Fix: keep `#toast` rendered (visually hidden while empty). Set the text after showing it, or one tick later. Keep it at least 5–10 s, or until dismissed. Also mirror the message into a persistent status line in the game.

### A11Y-C-19: "Clear all saved story drafts" closes the teacher dialog, discarding unsaved teacher edits, and a stale failure message can remain
- Severity: Minor
- Criterion: WCAG 3.3.4 Error Prevention (spirit; this is a data-loss risk for a teacher); 3.2.2
- Location: `index.html:85`
- Actual: on success the dialog closes without Save, so any changed voice, title or custom-story fields that were not saved are lost, and the confirm text does not warn about this. On failure the `#draftPrivacyStatus` text stays and is still visible the next time the dialog opens.
- Fix: keep the dialog open and show the success message in `#draftPrivacyStatus`, or add "Unsaved teacher changes will be discarded" to the confirm text. Clear `#draftPrivacyStatus` when the dialog opens.

### A11Y-C-20: The voice list is rebuilt on every `voiceschanged` while the select may be focused, and its status is announced twice
- Severity: Polish
- Criterion: WCAG 3.2.1 / 3.2.2 (unexpected change), 4.1.3
- Location: `games/silly-story-builder/.sites-checkout/dist/speech.js:18` (`select.replaceChildren()`), `:107` (the `voiceschanged` handler), `:108`. `index.html` gives `#voiceChoice` `aria-describedby="voiceStatus"`, and `#voiceStatus` is also `role=status`.
- Actual: on Chrome or Android, an open picker may collapse when voices load. The "Use Preview voice…" hint is overwritten. A change is announced by the live region and again as the description. The value is preserved, which is good.
- Fix: rebuild only when the set of voice keys has changed, and defer it while `document.activeElement===select`. Keep either `role=status` or `aria-describedby` for the change message, not both.

Story positives: `type="button"`, a native confirm with a clear scope ("teacher settings will stay"), honest wording on storage failure ("No deletion is confirmed"), focus moved into the game after clearing, a labelled `section`, and an on-device-only voice list with clear fallback text.

## Required coverage that was not tested (this blocks readiness until done)
- A real screen-reader pass of each route in English and Korean: NVDA with Firefox or Chrome, VoiceOver on iPadOS and macOS, TalkBack on Android. This covers the Teacher menu, then Described mathematics, then a protractor question, a shape question, the mosaic puzzle and the clock puzzle.
- An axe-core/Playwright scan of the settings, battle (angle and shape) and lab (clock and mosaic) screens, in both representations.
- Keyboard-only run: switch the select, use every control, then success and Continue.
- 200% text zoom and 320 px reflow; landscape phone; touch targets of at least 24 px measured on a device.
- Garden: resume, clear, and blocked-dialog behaviour in a sandboxed iframe. Story: toast announcement and voice-list rebuilding on Chrome and Android.

## Handoff
- Next owner: Game Developer (C-01, C-02, C-03, C-06–C-12, C-14–C-20), with the Learning Analyst and an educator deciding the evidence policy for C-04 and C-05.
- Closure evidence needed: a regression where hint, then route switch, then correct answer stays not-independent; route persisted in the question log and analytics; a persistent live region exercised by a test; contrast re-measured; then a real browser and screen-reader pass recorded with device and AT versions.
- These findings stay recorded after they are fixed. The Game Director owns status.md.

## Developer fix notes (appended by Game Developer, 2026-12-21; findings above are unchanged)
Details, evidence and limitations: `implementation/2026-12-21-claude/fixes/mathquest.md`. Regression test: `games/moons-game-corner/.sites-checkout/tests/mathquest-described-fixes.test.cjs`. Browser check: `implementation/2026-12-21-claude/fixes/mathquest-browser-check.cjs`. This review is stale for the new fingerprints and needs recheck before any closure.
- A11Y-C-01: fixed. The route switch re-renders only `#mqRouteBody`. Help evidence is sticky per encounter (`hintPending`). Files: accessibility.js, expansion.js, progression.js.
- A11Y-C-02: fixed (`xExpired` kept). accessibility.js.
- A11Y-C-03: fixed (slider value and hint text kept). accessibility.js.
- A11Y-C-04: fixed, conservatively. `questionLog[uid].route` is saved. Described-route evidence moves to `analytics[key].describedRoute` and is shown separately on Record. The policy and the difficulty gap need an educator / Learning Analyst decision. accessibility.js.
- A11Y-C-05: fixed. The clock marker shows only after a recorded hint, or once solved. expansion.js, accessibility.js.
- A11Y-C-06 / C-07: fixed. There is one persistent `#mqAccessLive` region that gets short summaries, and no live regions remain in re-rendered markup. index.html, accessibility.js.
- A11Y-C-08: fixed. Scroll is preserved and focus moves to a fallback control. accessibility.js.
- A11Y-C-09: fixed. The select is disabled on lock. accessibility.js.
- A11Y-C-10: fixed for the beam, the draw slider and the angle, tile and mosaic SVGs. The bar, forest-bar and stone labels remain English only. expansion.js, adventure.js.
- A11Y-C-11: fixed: focus colour #243e3b with a light ring, borders #5f736b, `--muted` #4b5d55. Also fixed a broken `style.css` line 1 that dropped all `:root` variables (DEV-MQ-01) and the invisible active mode-bar button (DEV-MQ-02). style.css.
- A11Y-C-12: fixed: described prompt wording, and a `role=group` instead of a region. accessibility.js.
- A11Y-C-13: mitigated. Only the route body re-renders, and the select keeps focus.
- Not checked with a real screen reader or on a touch device.
