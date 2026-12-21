FAIL — provisional source audit; this is not a WCAG conformance certification.

# Accessibility review of existing games

Date: 2026-12-21 (Asia/Seoul). Reviewer: Accessibility Reviewer agent. Scope: frozen source and CSS inspection for seven games plus the homepage, including duplicated hosted/bundled variants. No production files changed. No browser, screen-reader, touch-device or automated accessibility-engine tests were performed by this reviewer. Main-agent browser observations, if any, are separate evidence. Existing formal learning/design/art specs were unavailable; functional expectations were inferred from the current interface and shared studio policy. No claim of actual child usability testing or learning gains is made.

## Reviewed versions

| Repository (under games/) | Git commit |
|---|---|
| sentence-bridge/.sites-checkout | fa4794e887300edcc172dd6fbc0d42976b2a8bd0 |
| little-letter-catcher/.sites-checkout | 83de5689d3871cb68a8a458eb2997eabfb9a039e |
| moons-game-corner/.sites-checkout | 5ee225592367771965e24b379232dca08f9be78d |
| silly-story-builder/.sites-checkout | 1f637619c6a2e8d0bafd5a0e824e17d0b9c6b0a6 |
| little-word-garden/.sites-checkout | a96dc670dd8d28f1b5b12c5609d1ab335d041da6 |

Source hashes are appended below. Paths in findings are repository-relative, with the repository specified. Relevant later source changes invalidate these findings until rechecked.

## Per-game assessment

| Game | Provisional result | Existing strengths | Most useful improvement |
|---|---|---|---|
| Little Word Garden | FAIL: source-confirmed focus loss and no complete manual validation | Real buttons, large base targets, labelled letter slots, live answer feedback, untimed play, hints/retries, reduced-motion styling | Preserve focused slot during re-render and announce active letter/word state |
| Silly Story Builder | FAIL: calculated text contrast below AA; screen transitions need focus review | Real labelled inputs, system grammar hints, optional read-aloud, native dialogs and status toasts | Darken instructional hints and move focus to the new story/form heading after replacing the panel |
| Little Letter Catcher | FAIL: Blocker for independent nonvisual play | Arrow keys, pointer buttons, pause dialog, word text, feedback live region | Add an accessible untimed letter-selection mode; expose available letters and current word state |
| Sentence Bridge | FAIL: calculated contrast below AA and missing announcement path for required-input errors | Untimed questions, labelled controls, English language markup, focused result feedback, reduced-motion CSS | Announce empty-answer errors and darken secondary instructions; focus each new question |
| MathQuest | FAIL: essential visual diagrams lack equivalent information; keyboard-space routing conflict | Many real buttons, optional read-aloud, hints, reduced-motion CSS, focus-managed explanation dialog, direct lesson controls | Provide structured descriptions of diagram data and scope world movement shortcuts to the map |
| Piano Parade | FAIL under studio inclusion policy: note targets have no nonvisual equivalent; keyboard activation conflict | Default practice waits for learner, adjustable speed, named key buttons, touch/hardware controls, pause on blur/hidden tab | State next note/chord in accessible text and repair Space behavior on focused controls |
| Mystery Rescue | FAIL pending focus/alternative-mode repair and manual coverage | Default clues + pictures, text answer options, pause, native dialogs, live toast, large/reduced-motion options | Preserve focus after choices/renders and offer a nonvisual clue mode when zoom-only mode is selected |
| Moon’s Game Corner homepage | NOT VERIFIED: no source-confirmed completion blocker in this sample | Semantic game links, decorative art hidden where appropriate, focus styling, reduced-motion CSS | Check 200% text, 400% zoom/reflow, target size and link names in the actual browser |

“FAIL” here means this review cannot clear the studio release gate. Some findings below are firm source defects, while WCAG applicability or rendered effect needs manual verification. Homepage NOT VERIFIED is not PASS.

## Findings and concrete fixes

### A11Y-01 — Blocker: Letter Catcher exposes no playable nonvisual representation

**Evidence:** `little-letter-catcher/dist/index.html:1` contains only a canvas with the generic label “Move the basket to catch falling letters”. `dist/app.js:141` draws letters, positions and basket directly into canvas; `:62–64` handle arrows and pointer movement; there is no corresponding DOM list of falling letters/positions or action to choose a letter. The older hub `moons-game-corner/dist/letter-catcher/app.js:32–36` has the same structural limitation.

**Reproduce/expected vs actual:** In the source, trace a falling-letter round with the canvas unavailable to the learner. Expected: the learner can identify and select the available letter to practice spelling. Actual: the accessible name never identifies the falling letters or basket relation, so knowing the target word is insufficient to play. This is code-path evidence, not an observed screen-reader run.

**Fix/owner:** Game Designer + Developer: provide a default-selectable untimed “choose the next letter” mode using named buttons, the same distractors/word progression, and a concise live word-state summary. Keep the catch mode as an optional movement challenge. Retain arrow/touch play and verify both. Relevant WCAG: 1.1.1 and 2.1.1; studio policy independently requires a completion path without precision/timing. The formal 1.1.1 exercise exception must be considered rather than assuming every visual game automatically fails that criterion.

### A11Y-02 — Major: Piano’s target note/chord is only visually available

**Evidence:** `moons-game-corner/dist/piano/app.js:42` paints notes into canvas and marks keys with `.target`; feedback says “Play the glowing key(s)”. `:18` supplies individual key names, but neither that function nor `:40–42` exposes the required next note/chord as text. `dist/piano/index.html:1` labels canvas only “Falling musical notes”.

**Expected vs actual:** A learner in practice mode should be able to identify the next required note using their chosen output mode; actual DOM does not state that target. A named keyboard alone does not expose the sheet/roll information. No nonvisual playtest was performed.

**Fix/owner:** Developer + Learning Designer: expose “Next: C”, “Next chord: C + E”, and hold/release state in a persistent readable region; announce only when it changes, not every animation frame. In untimed practice, allow sequential chord entry if simultaneous pressing is not the learning objective. The default wait-for-you gate is a real accessibility strength; keep it. For an explicitly rhythmic challenge, timing can be essential under WCAG 2.2.1, but that does not justify applying the same restriction to note-identification practice or claim universal accessibility. Relevant: 1.1.1, 2.1.1; studio inclusion policy.

### A11Y-03 — Major: Global Space shortcut steals focused piano-button activation

**Evidence:** `moons-game-corner/dist/piano/app.js:25–29` catches Space globally during play, prevents default and pauses/resumes. `:32–33` expressly implements assistive/Enter/Space button click activation, but Space never reaches that default click path. The handler excludes typing elements but does not exempt buttons.

**Reproduce:** Start a song, focus a piano key button and press Space. Expected: activate that key. Source path: global keydown prevents the browser click and pauses. Enter/hardware shortcuts may work; this is not a claim that all keyboard play fails.

**Fix/owner:** Developer: let native Space/Enter operate focused buttons/links and apply pause shortcuts only when the play surface/body has focus, or use a non-conflicting shortcut. Add keyboard regression coverage for key, Pause, Continue and settings controls. Relevant: 2.1.1; predictable native semantics.

### A11Y-04 — Major: Letter Catcher has default continuous decorative motion without a stop/reduced-motion path

**Evidence:** `little-letter-catcher/dist/style.css:2` defines `.floating` with `animation:bob 4s ease-in-out infinite` and has no `prefers-reduced-motion` rule. Home-page motion is decorative and starts while the learner is choosing a mode; the in-game Pause control is not available there. Hub `dist/letter-catcher/style.css` also lacks a reduced-motion rule.

**Expected vs actual:** A learner should be able to stop nonessential ongoing motion. Source supplies no mechanism for the automatic home illustration animation.

**Fix/owner:** Art & Audio Director + Developer: stop the decorative bob under reduced motion and provide a visible calm/motion toggle or remove the infinite animation. Keep moving letter gameplay optional through A11Y-01. Relevant: WCAG 2.2.2 (automatic motion lasting more than five seconds alongside other content); do not confuse this with a flashing/seizure failure—no flash-frequency claim was tested.

### A11Y-05 — Major: Instructional text color pairs calculate below normal-text AA minimum

**Evidence:** `silly-story-builder/dist/index.html:3` sets white panels and `.muted` at 14px `#858096`, with field help `.field small` at 12px `#938b9d`. Contrast on white computes **3.801:1** and **3.271:1**. `sentence-bridge/dist/style.css:1` sets `.levelCards article` background `#fffdf8` and `.levelCards p` 16px `#73806f`: **4.094:1**. Bundled Sentence Bridge uses the same styles. These are opaque source pairs; full rendered cascade/contrast remains untested.

**Reproduce:** `python3 audit/2026-12-21/tests/accessibility/source_contrast.py`. Expected at least 4.5:1 for these normal-sized text examples. Actual ratios are lower.

**Fix/owner:** Art & Audio Director + Developer: darken instructional secondary text to a tested 4.5:1 or higher against every actual panel background; increase tiny 12px hints for younger learners. Do not rely on font size increase unless it really qualifies as large text. Relevant: WCAG 1.4.3. This is calculated contrast evidence, not a visual browser audit.

### A11Y-06 — Major: Garden slot selection destroys its focused button

**Evidence:** `little-word-garden/dist/index.html:37` rebuilds `#slots` with `replaceChildren()` and creates each slot handler as `b.onclick=()=>{active=i;render()}`. No focus restoration follows. `:38–39` also rebuild slots while entering/erasing letters.

**Reproduce:** Keyboard-focus an editable slot and activate it. Expected: keep focus on the same logical slot or move predictably to the next one. Actual code removes the focused node and does not focus its replacement. Native browser fallback behavior must be observed, but there is no authored preservation path.

**Fix/owner:** Developer: retain nodes/update attributes in place or capture slot index and restore focus to its replacement when appropriate. Announce active slot and progress without forcing focus for every physical-letter key. Current `aria-label` on slots and live answer feedback are useful and should be retained. Relevant: WCAG 2.4.3 and 2.4.7 applicability to be confirmed in manual play.

### A11Y-07 — Major: Sentence Bridge required-input errors do not use its feedback/live path

**Evidence:** `sentence-bridge/dist/app.js:19` returns early for no choice, empty gap, or empty translation after updating `buddyText`. `dist/index.html:3` renders `buddyText` as an ordinary paragraph, without role/live attributes, and focus is left at the submitting control. The successful submit path instead uses `#feedback` with `role=status` and focuses it. This mismatch also exists in the bundled version.

**Expected vs actual:** Submitting an incomplete response should announce which input needs attention. Actual error text is distant from focus and lacks the status mechanism used for other feedback.

**Fix/owner:** Developer + Content Writer: route input errors through a persistent status region, associate guidance with the field/form, mark invalid fields where appropriate and focus the missing control. Retain the useful answer-result focus at the end of the existing function. Relevant: 4.1.3 (if treated as a status message), 3.3.1/3.3.3 for form validation depending on implementation.

### A11Y-08 — Major: Several games replace the active interaction tree without choosing a new focus target

**Evidence:** `silly-story-builder/dist/index.html:69–70` replaces the game panel and theme buttons for story reveal, edit and “Surprise me”; it scrolls but does not focus a new heading/control. `sentence-bridge/dist/app.js:17–21` replaces response controls and hides the focused Next button for a new question, without focusing the new question. `moons-game-corner/dist/mystery-rescue/app.js:43–47` rebuilds `app.innerHTML` for each guess/clue change; normal answer selection does not preserve focus, while only the onscreen keyboard path explicitly calls `input.focus()`.

**Reproduce:** Keyboard-activate Reveal, Next question, or an answer in these respective games. Expected: focus remains in a meaningful new location with new question/result context available. Actual source removes or hides the focused node without an authored replacement target.

**Fix/owner:** Developer: define per-transition focus rules; focus the story/question heading with `tabindex=-1` or first relevant control, preserve same logical option when only state changes, and use one stable live region for brief feedback. Do not mark every large panel live. Relevant: focus-order/visible-focus concerns (2.4.3/2.4.7); exact WCAG failure needs manual focus-order confirmation. This remains a strong usability repair even where browser fallback does not produce a formal violation.

### A11Y-09 — Major: MathQuest’s graph/geometry alternatives omit essential diagram data

**Evidence:** `moons-game-corner/dist/mathquest/adventure.js:30–35` supplies names such as “Angle diagram”, “Transformation tile”, “Bar graph with labeled scale”, and “Interior angles of polygon”, while values/orientation are only represented in SVG markup grouped as images. `:32` uses bar heights without an equivalent data table; `:35` labels angles as SVG text but the image accessible name does not describe their values/positions. Later drawing functions may wrap/replace these, so audit the actual selected question path before claiming every diagram shares the defect.

**Expected vs actual:** A learner should have the problem information needed to reason without seeing it. Generic labels identify the subject but do not expose the data for many graph/angle tasks.

**Fix/owner:** Learning Designer + Developer: add structured descriptions/table values for graphs and labelled geometric relations. For a task explicitly assessing visual measurement, provide a thoughtfully equivalent alternative skill activity instead of revealing the correct answer as alt text. Relevant: 1.1.1, with its test/exercise exception assessed per task; studio inclusion policy independently calls for equivalent participation.

### A11Y-10 — Major: MathQuest overworld Space intercepts focused control activation

**Evidence:** `moons-game-corner/dist/mathquest/overworld.js:26` ignores inputs/textarea/select, but catches Space from buttons and calls jump. It specifically exempts buttons for Enter, demonstrating inconsistent routing. `:10` includes real Story mission, Side quests, Choose a lesson and map buttons.

**Reproduce:** While `screen==='overworld'`, tab to Story mission or another button and press Space. Expected native activation. Actual source prevents it and jumps. Enter offers an alternative, so classify as partial keyboard interaction failure rather than total inability to use the game.

**Fix/owner:** Developer: constrain movement shortcuts to the stage, exempt interactive elements, and verify button Space/Enter activation with the actual layered scripts. Keep existing direct lesson shortcuts that avoid spatial navigation. Relevant: 2.1.1 and predictable control semantics.

### A11Y-11 — Major studio inclusion gap: Mystery Rescue’s optional zoom-only mode removes its nonvisual clue path

**Evidence:** `moons-game-corner/dist/mystery-rescue/data.js:4` defaults to `reveal:'both'` (a strength). `app.js:17` labels unrevealed artwork merely “Mystery picture”. `:43` suppresses the clue list when `c.reveal==='zoom'`, leaving the cropped image and answer choices. Text clues cannot then supply equivalent semantic information to a nonvisual learner.

**Fix/owner:** Game Designer + Developer: offer an equivalent textual/sound-off clue path, or constrain zoom-only to a clearly opt-in visual challenge with an accessible alternative. Do not simply set the image label to the answer; that defeats the guessing task. 1.1.1’s exercise exception may permit descriptive identification for a specifically visual exercise; therefore this is primarily a studio inclusion requirement and not an automatic WCAG violation. Verify choice/feedback navigation after applying A11Y-08.

### A11Y-12 — Minor: Piano lacks a calm static practice presentation

**Evidence:** `moons-game-corner/dist/piano/app.js:40–42` always animates the falling-note roll while running, and `dist/piano/style.css` has no reduced-motion treatment. Pause is available and practice waits, so absence of a media query alone does not establish WCAG 2.2.2 failure or remove the essential-motion exception.

**Fix/owner:** Art & Audio Director + Developer: offer static “next note/chord” cards with progress transitions in practice, respect reduced-motion preferences, and retain the animated roll for an explicitly chosen rhythm experience. Treat this as a studio calm-mode improvement; do not overstate a WCAG AA mandate to eliminate all game motion.

## Manual checks required before any PASS

For every game: actual keyboard-only completion and focus visibility/order; screen-reader navigation and feedback with at least one representative desktop reader and mobile combination; four viewport sizes and both orientations; 200% text enlargement and 400% zoom/reflow; rendered contrast including disabled/selected/hover/focus states; actual minimum target dimensions/spacing (WCAG 2.5.8), sound-off completion; reduced-motion behavior; speech unavailable/failed; tab hiding and pause; touch controls and frantic inputs. No automated accessibility engine was run; source scanning is not a substitute. Large relative CSS target dimensions do not prove sufficient target size after responsive layout. Mobile phone piano key width particularly needs measurement before asserting a 2.5.8 failure or exception.

## Official references checked online

Access date for every source: 2026-12-21. These are primary W3C sources. Relevant criteria were verified, not independently certified as satisfied/failed for every task.

- WCAG 2.2 Recommendation: https://www.w3.org/TR/WCAG22/
- 1.1.1 Non-text Content, including the exercise exception: https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html
- 1.4.3 Contrast (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- 2.1.1 Keyboard, including timing and path-dependent-input scope: https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html
- 2.2.1 Timing Adjustable, including essential exception: https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html
- 2.2.2 Pause, Stop, Hide: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- 2.4.3 Focus Order: https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html
- 4.1.3 Status Messages: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html

## Handoff

Developer should prioritize A11Y-01, A11Y-02 and the global shortcut conflicts, then focus/announcement/contrast repairs. Learning/Game Designers should define equivalent play for visual/timed tasks. Art & Audio Director should supply calm presentation and tested contrast. Content Writer should word concise next-note and error announcements. QA and Accessibility must recheck the fixed build; this audit authorizes no fixes, publication or acceptance of risk.

## Input SHA-256 hashes

| File | SHA-256 |
|---|---|
| games/little-letter-catcher/.sites-checkout/dist/index.html | 0dbf9951924aab4cc5b44561bdad0df7ad888e36c0193876eb2aae0f4baefd52 |
| games/little-letter-catcher/.sites-checkout/dist/app.js | 0e8332660eae55bc036473caf4a53ed8374fdb583d4d61c06e038c8dd2096b29 |
| games/little-letter-catcher/.sites-checkout/dist/style.css | 73621aa3b73980f7d572b9fae4ca36180facfedf44e746b4a9412b48b591dd23 |
| games/sentence-bridge/.sites-checkout/dist/index.html | 73159d71c438ced651beb14b4f10c351632596140f9eb9e0606ab9d1795dae90 |
| games/sentence-bridge/.sites-checkout/dist/app.js | 25e68062533cb8ca8871bc90d4d6f8503f3f58d452bcc28362b0cadd34259e39 |
| games/sentence-bridge/.sites-checkout/dist/style.css | 3cac0138cc72c328e9327f06ff0370c8344cacd97eeffb5c7a0b53f0887c82e0 |
| games/silly-story-builder/.sites-checkout/dist/index.html | 47a7e90b0cab6e82311e954676b1f997978791e9d223d543e6175a11eb00d4da |
| games/little-word-garden/.sites-checkout/dist/index.html | c59cc6ec0041e595a7832bff8ef6cf722ec631d5b2cd4d62ca039c1056117d4b |
| games/moons-game-corner/.sites-checkout/dist/index.html | 66bc6a14b9971a38aac1135bb74b3bde9b66dcdfa143a9dd3707a00b807d05cc |
| games/moons-game-corner/.sites-checkout/dist/piano/index.html | 1b4ac6dae9bdae28a3288704bb3dfc6599b9cedcc3a042438d742b96e5973098 |
| games/moons-game-corner/.sites-checkout/dist/piano/app.js | 060312558cabcab8248d63d9579a47119e5b024a5c03b79a9362d863249b4617 |
| games/moons-game-corner/.sites-checkout/dist/piano/style.css | 8fa449f0d0d0d7d8e5de7383f5538c48fa143511d5ca13b5dd8f5e8bc051f698 |
| games/moons-game-corner/.sites-checkout/dist/mathquest/index.html | 01e56a3aa72f7ece0be15c694f8f41a6d8e0628b368d9a193dd098b6b01599be |
| games/moons-game-corner/.sites-checkout/dist/mathquest/adventure.js | 92710e5fb781f0379be1a8de58ef400ecdd8a9ff10aa8636ec65088049d56ea4 |
| games/moons-game-corner/.sites-checkout/dist/mathquest/overworld.js | 7112bb97bd906daf319990b7cd2e39c3e8a28bc4f0b860c16d9b74d30c748f46 |
| games/moons-game-corner/.sites-checkout/dist/mathquest/learning.js | 4c2c1bc77647627069d035d1cdd608c2c5fe0f87e357493763faba92ad6ae5c9 |
| games/moons-game-corner/.sites-checkout/dist/mystery-rescue/index.html | 1d309fd5d5f202956af445bfefc0a0f23e343fe2f5c086ea36e5a1f578b974f1 |
| games/moons-game-corner/.sites-checkout/dist/mystery-rescue/app.js | 486a66bd494d1ea36b0448fbfd62d9950005fdf22636e79a1a331aabd0cf724e |
| games/moons-game-corner/.sites-checkout/dist/mystery-rescue/data.js | 015232fca5cafd20ce2e28fde29223ec03cacb9de249d297c84a1e258c9cb4ef |
| games/moons-game-corner/.sites-checkout/dist/letter-catcher/app.js | 6cdd4cf9b1b130dbf99bfb3c5e8bcf6cd8e12a400b48d7c682721de74e69f7d9 |
| games/moons-game-corner/.sites-checkout/dist/letter-catcher/style.css | f5d438ee5168dceb6bed125331b24b0df2d4f17983068d30ec329bc5c67d0f64 |
| games/moons-game-corner/.sites-checkout/dist/sentence-bridge/app.js | 25e68062533cb8ca8871bc90d4d6f8503f3f58d452bcc28362b0cadd34259e39 |
| games/moons-game-corner/.sites-checkout/dist/sentence-bridge/style.css | 3cac0138cc72c328e9327f06ff0370c8344cacd97eeffb5c7a0b53f0887c82e0 |
