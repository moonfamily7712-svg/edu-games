FAIL

**Build-stage recheck, 2026-12-25. Defects: no Blocker or Major is open; four Minor are. Untested coverage: no screen reader, real phone or tablet, or child has been used, and studio/POLICY.md does not allow a PASS while required coverage is untested.**

# Accessibility: Piano Parade with the band
Reviewer: Accessibility Reviewer (AI agent)
Scope: `dist/piano-band/` and the piano card in `dist/index.html`, English and Korean.

Build fingerprint: dist aggregate SHA-256 `8ac4175fcd4c5a67dcd9ff9822215cc3691215e67021d72d0c2b3aa15017c84c`, recomputed over 427 files before and after testing. Git `78844fd3163d40b2cf598fea023a404433f871ad`.

| Input | SHA-256 |
|---|---|
| brief.md | bb6225b96eba4d25846f480fa419206cd2941117b9d8c3c6b8624662cb243632 |
| design.md | 3c56fb809dcd17c68d0e328e1d4631ee1e1fb364ae7b53f4d9f3e35f1533a396 |
| status.md | 7a6ce9fe014a680557ccee03329b0b3cdf9f440e31762b5c5e0af5acfd581507 |

## Recheck of the first findings
Verified means the reported failure no longer happens in Chromium. It does not mean a screen reader was used. "Both" means measured in English and Korean.

| ID | Status | Evidence |
|---|---|---|
| PB-A11Y-01 | Verified, both | No rewrites while a prompt waits. A repeated note adds an invisible space, so the text does change. Whether a screen reader speaks that change is untested |
| PB-A11Y-02 | Verified, both | 0 of 258 song/level keyboards have duplicate names |
| PB-A11Y-03 | Verified, both | The result is a dialog named by its title and described by its text and scores. Focus moves to "Start again" inside it |
| PB-A11Y-04 | Verified, both | With the new setting off, letters do nothing. In English, Tab and Enter still played, and the choice survived a reload |
| PB-A11Y-05 | Verified | The ring on the highlighted white and black keys changes many pixels by more than 3:1 at 1280px and 360px. The styles are the same in Korean. See 14 for a side effect |
| PB-A11Y-06 | Partly; the rest is Minor | At normal text size 0 of 60 steps were hidden at 320, 360 and 1280px in English, and 0 of 40 at 320 and 360px in both languages. With text doubled at 360px, the English level bar grows to 292px but the scroll allowance is 140px: 13 of 40 steps were fully hidden. Korean: 0 fully, 13 partly |
| PB-A11Y-07 | Verified, both | Songs and Pause have icons, a correct key shows a tick, messages show a star, rabbit or snail, and a picture strip shows the three modes. No child has tried the pictures, and there is no read-aloud (advisory) |
| PB-A11Y-08 | Verified | axe-core reports no contrast failure on the piano card. The homepage is in English only |
| PB-A11Y-09 | Verified | The new ring passes on black keys, Skip and the pause panel (same measurement as 05) |
| PB-A11Y-10 | Verified, both | Focus moves to Pause when Skip hides. Skip is disabled while paused |
| PB-A11Y-11 | Verified, both | The sounding key has a purple border (at least 3.79:1 on every note colour) and a note mark (at least 5.81:1) |
| PB-A11Y-12 | Verified | Calm view turned on after another setting had been saved. This code does not depend on language |
| PB-A11Y-13 | Partly; the rest is Minor | The play line now wraps and the level grid fits in both languages. With text doubled at 360px, the English menu is still 47px too wide because the header does not wrap, so part of Settings is off screen. Korean fits |

## Open findings
Owner: Game Developer. Files are in `dist/piano-band/`. State: OPEN.

| ID | Severity | Steps | Expected | Actual | Fix | Rule |
|---|---|---|---|---|---|---|
| PB-A11Y-06 (rest) | Minor | 360px, English, text doubled; Shift+Tab through songs | Focused button can be seen | Hidden behind the level bar (style.css:5, `scroll-padding`) | Set the allowance from the bar's real height, or do not stick the bar on narrow screens | SC 2.4.11 (AA) |
| PB-A11Y-13 (rest) | Minor | 360px, English, text doubled; open the menu | Header fits | Settings runs off the right edge (style.css:6, `header`) | Let the header wrap | SC 1.4.4 (AA) |
| PB-A11Y-14 (new) | Minor | Hard, 320 or 360px; Tab to a white key | Its name can be read | The new ring leaves 1 to 5px clear inside a 27 to 31px key, covering its name and most of the arrow. The orange target border stays visible. See `recheck-focused-keys.png` (style.css:26) | Use a thinner ring on narrow keys | SC 1.4.10 (AA) |
| PB-A11Y-15 (new) | Minor | Learn at 320 or 360px; finish a phrase | "Now hear it with the band" can be read | Skip covers its second line by 25 to 48px in both languages. It also overlaps with text doubled at 360 and 1280px. The overlap exists without the new icon (17 to 43px), so the first review missed it. See `recheck-phone-play.png` (style.css:18-19) | Stack the message and Skip so they cannot overlap | SC 1.4.10, 1.4.4 (AA) |

They are Minor because play can still be finished: the message also has an ear picture, the target key keeps its border, and the other two need a phone width with enlarged text.

## Checks for new barriers
- **CSS icons:** message icons are left out of the text Chromium exposes. Key marks do not change key names. Other browsers were not checked.
- **Result and pause panel:** focus goes inside. The keyboard is inert, but the toolbar stays reachable; it is not declared modal, so this is consistent. Escape pauses but does not continue; advisory.
- **Phone toolbar:** buttons are at least 41 by 44px in both languages. There is no page scrolling at 320x568, 360x640, 360x740 or 640x360.
- **Tick:** at least 3.95:1 on every note colour.
- **Forced colours (Chromium emulation):** the focus ring, arrow and key names still show. The coloured target border does not, so the arrow carries it.
- **Target size:** narrowest white key 27.3px at 320px; none of the 258 keyboards has a key under 24px.
- **axe-core 4.14.1:** no WCAG failure in the menu, settings, adult check, pause panel or credits, in both languages. During play it repeats the first review's label-in-name and heading advisories.
- **320px English menu:** the Speed box cuts the last letter of "Full speed"; Polish.

## Homepage contrast outside this game
Not counted against this game: Little Word Garden chips 3.28:1 and play button 2.91:1; Silly Story Builder chips 3.75:1 and play button 4.39:1; Mystery Rescue chips 4.33:1. SC 1.4.3 needs 4.5:1 for this text. axe-core could not judge text over the patterned background.

## Untested coverage
- NVDA, JAWS, VoiceOver, TalkBack, voice control and switch access.
- Real phones and tablets, Safari and Firefox.
- Children, including whether non-readers understand the pictures, and a Korean reader for the wording.
- Flash analysis (SC 2.3.1) and colour-blindness simulation.
- Changing the device's reduced-motion setting while the game is open; the code handles it, but it was not run.
- Text doubling was simulated by enlarging every font size, not with a phone's own text setting.
- Criterion text was not looked up again for this recheck. SC 1.4.3, 1.4.4 and 1.4.10 come from the reviewer's knowledge.
- Automated checks do not show WCAG conformance.

## How to repeat
In `tests/accessibility/`, set `AXE=/path/to/axe.min.js`, then run `node audit.cjs [screenshot folder]`, `node noreader-and-card.cjs` and `node recheck-extra.cjs [screenshot folder]`. `ONLY=words` runs part. Recheck results: `recheck-1-audit.json` and `recheck-2-extra.json`. `results-1.json` to `results-4.json` belong to the first build.

`audit.cjs` was updated for the new design: focus is now compared over the whole control instead of one pixel, key names are checked in both languages, and the letter-key setting is switched off and tested. Its printed `focusOn...` ratios describe the old ring colour.

## History
| Date | Fingerprint | Verdict |
|---|---|---|
| 2026-12-25 | `2ad07e08…` | FAIL: 8 Major, 5 Minor |
| 2026-12-25 | `8ac4175f…` | FAIL: 11 Verified, 2 Partly, 2 new Minor; required coverage untested |

Next: Game Developer fixes 06, 13, 14 and 15. The owner arranges a screen-reader session and a real phone, or records an exception that names this gap.

---

# First review (history, fingerprint `2ad07e08…`)
Reviewer: Accessibility Reviewer (AI agent)
Date and scope: 2026-12-25. Build stage. It also answers the design-stage questions, because that review was skipped. Covers `dist/piano-band/` and the piano card in `dist/index.html`, in English and Korean.

Build fingerprint: dist aggregate SHA-256 `2ad07e087b5a49382f5ad7d0089d5509cbd4fb975c0c41111c8ff7442dfe8f60`, recomputed over 384 files before and after testing with the method in `studio/check_games.py`. Git `240aea193699c108b0493547c31f174d5a04f2bf`.

| Input | SHA-256 |
|---|---|
| brief.md | bb6225b96eba4d25846f480fa419206cd2941117b9d8c3c6b8624662cb243632 |
| design.md | 3c56fb809dcd17c68d0e328e1d4631ee1e1fb364ae7b53f4d9f3e35f1533a396 |
| status.md | 7a6ce9fe014a680557ccee03329b0b3cdf9f440e31762b5c5e0af5acfd581507 |

The build files are covered by the fingerprint.

### First review: Why it fails
Eight Major findings are open. No Blocker was proved: Learn has no clock, shows the next key and can be finished by keyboard or touch with sound off. Whether a blind child can finish is not known, because no screen reader was used.

### First review: Findings
All fixes belong to the Game Developer. "App" files are in `dist/piano-band/`. Every finding was OPEN at this first review; the current status is in the recheck table above.

| ID | Severity | Steps | Expected | Actual | Fix | Rule |
|---|---|---|---|---|---|---|
| PB-A11Y-01 | Major | Start Learn and wait | One announcement per new prompt | `draw()` calls `cue()` every frame, and `cue()` rewrites the live region each time: 115 changes in 2.8 s for two different prompts. This may flood or silence a screen reader (app.js:56, 96) | Write only when the prompt changes; add a deliberate repeat for a repeated note | SC 4.1.3 (AA) |
| PB-A11Y-02 | Major | Open Hot Cross Buns, Easy, and read the key names | Every key has its own name | Everything below C5 is "low", so two keys can both be "G low". 103 of 270 song/level keyboards have duplicate names; in 63 a note the child must play is one of them (engine.js:8; the Korean names in text.js:50 are built from it) | Use a different height word per octave, in both languages | SC 4.1.2 (A), 2.4.6 (AA) |
| PB-A11Y-03 | Major | Finish a song | The result is announced | Focus jumps to "Start again". The result panel has no dialog role, live region or description, so the title and score are not exposed as a message (index.html:11, app.js:74) | Focus the result heading, or make it a labelled dialog with a description | SC 4.1.3 (AA) |
| PB-A11Y-04 | Major | In a song, leave focus on Pause and press a letter | Letter shortcuts can be turned off, remapped, or work only on focus | The letter plays a piano key and counts as an extra press. There is no setting (app.js:101-104) | Add a "computer keys" on/off setting; Tab and Enter already work | SC 2.1.4 (A) |
| PB-A11Y-05 | Major | Tab to the highlighted white key | Focus is visible | The focus outline and the target border are the same colour in the same place: pixel change 1:1. See `focus-white-target.png` (style.css:20, 22) | Two-tone focus ring that differs from the target border | SC 2.4.7 (AA) |
| PB-A11Y-06 | Major | In the song list, press Shift+Tab repeatedly | The focused button can be seen | The sticky level bar hides it completely: 12 of 60 steps at 360px, 1 of 60 at 1280px. See `obscured-phone.png` (style.css:29) | `scroll-padding-top` at least the bar height, or do not stick | SC 2.4.11 (AA) |
| PB-A11Y-07 | Major | Play without reading | Pictures or speech carry the essentials | A non-reader can choose a song (picture), level (stars) and mode (icon), and Learn marks the key. But Songs and Pause in the toolbar are words only, early/late/on the beat is words only, and the `good` class for a correct key has no style, so a correct and a wrong press look alike on the key. Nothing explains the three modes. No read-aloud (index.html:9, app.js:64, style.css:23) | Icons on Songs and Pause; a tick and an early/late picture; a short picture demo or optional read-aloud | POLICY.md under-7 path; game guidance, not WCAG |
| PB-A11Y-08 | Major | Read the piano card on the homepage | 4.5:1 | The description "Play 90 songs..." is #82788f on white, 4.17:1 (dist/index.html, `.card p`) | Darken the text; the rule is shared by all cards | SC 1.4.3 (AA) |
| PB-A11Y-09 | Minor | Focus a black key; focus Skip | 3:1 | Outline #b4501c is 2.77:1 on a black key and 2.88:1 on the stage behind Skip (style.css:3) | Same two-tone ring as 05 | SC 1.4.11 (AA) |
| PB-A11Y-10 | Minor | In Learn, leave focus on Skip until the phrase ends; separately, pause during a phrase playback and Tab | Focus stays somewhere useful and visible | Skip is hidden while focused, and focus falls to the page body (app.js:49). While paused, Skip can still be focused under the pause panel; see `skip-under-pause.png` (app.js:72) | Move focus to Pause before hiding Skip; disable Skip while paused | SC 2.4.3 (A), 2.4.11 (AA) |
| PB-A11Y-11 | Minor | Watch Listen | The sounding key is clear | The key only changes from white to a pale colour, 1.15:1 to 1.97:1. The falling note still shows it (style.css:23) | Add a border or mark | SC 1.4.11 (AA) |
| PB-A11Y-12 | Minor | Save any setting, then turn on reduced motion on the device | Calm view turns on | The first saved setting also saves "calm: off", so the later device preference is ignored (app.js:7, 10) | Save calm only when the player changes it | Game guidance |
| PB-A11Y-13 | Minor | Open a long title at 320px | Text is not cut | The mode, level and speed line is cut to "Learn · H..." with no other place to read it during play. With text alone doubled at 360px, the English song list also runs 91px too wide (style.css:28-30) | Let the line wrap; let the level grid shrink or stack | SC 1.4.4, 1.4.10 (AA) |

### First review: PP-3: small Hard keys
**Passes SC 2.5.8.** The narrowest white key is 30.9px at 360px and 27.3px at 320px. A black key covers part of the top, but the lower part is 76px high and full width, so a 24 by 24px target fits. No key on any of the 270 keyboards was under 24px at 320, 360 or 390px, so no exception is needed. It is still small for ages 5 to 8. Advice, not a failure: suggest turning the phone when Hard is chosen on a narrow screen.

### First review: Checks that passed or raised no defect
- axe-core 4.14.1 found no WCAG failure in the song list, settings, adult check, pause panel or credits page, in both languages. During play it flagged sharps ("C♯" is named "C sharp") and the decorative computer-key letters under label-in-name; advisory. It also noted that play has no level-one heading; advisory.
- Page language switches between `en` and `ko` on the game and credits pages.
- Focus enters and returns correctly for settings, the adult check, a settings visit during play, and leaving a song.
- Timing (SC 2.2.1): Learn has no time limit. Play is tied to music, runs down to 50% speed, never fails the child and can be paused.
- Pressing keys on the down-event is acceptable for a piano keyboard.
- 320px width: no sideways scrolling in either language.
- Learn was finished by keyboard with sound off. A touch press on the marked key worked at 360px.
- Colour is not the only cue for the next key: it has a border and an arrow.
- Reduced motion turns on calm view on a first visit.
- The song list has 270 mode buttons to Tab through. Search and the music filter shorten it; advisory.

### First review: Design-stage questions
These would have been caught before building: 02, 04, 05 and 07. The brief also promised three equally prominent modes, but "Play with the band" is the only coloured button, which steers beginners away from Learn. The Game Director should confirm or change that.

### First review: Process findings
- No art-spec.md, content.json or copy.md exists. Wording was reviewed in `text.js` and `index.html`.
- status.md lists a brief.md hash starting `1664ff24`; the file now starts `bb6225b9`.

### First review: Untested coverage and limitations
- No screen reader (NVDA, JAWS, VoiceOver or TalkBack), voice control or switch access. 01 to 03 come from code and page measurements.
- No real phone or tablet, no Safari or Firefox. Only Chromium with emulated screens.
- No children, and no Korean reader for the wording.
- No flash analysis tool (SC 2.3.1). Flashing areas looked small.
- Not tested: forced colours or high contrast mode, colour-blindness simulation, every one of the 270 song/level keyboards in play, and teacher login beyond the adult check.
- The adult check asks for a multiplication. Whether SC 3.3.8 applies to creating or resetting the login was not settled.
- SC wording was checked on 2026-12-25 against https://www.w3.org/TR/WCAG22/ for 2.1.4, 2.2.1, 2.4.7, 2.4.11, 2.5.8 and 1.4.11, through a tool that summarises the page. The text for 4.1.2, 4.1.3, 3.3.8, 1.4.3, 1.4.4, 1.4.10, 2.4.3 and 2.4.6 was not retrieved; those come from the reviewer's knowledge.
- Automated checks do not show WCAG conformance.

### First review: How to repeat
`cd games/piano-parade/tests/accessibility`, then `AXE=/path/to/axe.min.js node audit.cjs [screenshot folder]` and `AXE=/path/to/axe.min.js node noreader-and-card.cjs`. Set `ONLY=words` to run part of the audit. Results from this review: `results-1.json` to `results-4.json`.

### First review: Recheck history and conclusion
First review: FAIL. Next: Game Developer fixes 01 to 08, then this review is repeated on the new fingerprint with a real screen reader and a real phone.
