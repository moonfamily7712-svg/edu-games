# Build review: Unit 3, Castle Smash (all six lessons)

**2026-12-26. Stage: BUILD, `b19cdacd72a71554f7ce048a90d96c5b224e859f783f13c60c3d98e83e061b9a`. Verdict: PASS, with three Minor and two Polish findings open.** No Blocker and no Major. Lessons 1, 4 and 6 were each played from the map to the end by keyboard alone. The remainder and the answer were not given away in any of the 600 questions. A11Y-B43 is a miss of WCAG 2.4.11 in a rare case; fix it before any release beyond this private link. Not a WCAG conformance claim; no real screen reader was used.

Played: `dist-preview/rocket-rescue.html`. The build's fingerprint was worked out again and matches. Build not edited.

| Input | SHA-256 |
|---|---|
| dist-preview/rocket-rescue.html | 54895a5e5edbce70312aa0f7c395ea49c87546cf07f0c8a3123d68f3aee0b4dd |
| design-castle.md | 63c0835c273e704244a4b84495cd89b08b0952a2ce9f35ed0d4a9774b8b66f9d |
| learning-unit3.md | 04b3f1928a30e63b3abe53453ae53b94bfb8a4338ff4fe0cd8e9ed11a2d28b6f |
| fixes.md | c4ef17b7c89d8043cff3c87c10ebeabdc1f23c7eb8a1b3de3daf570e66a05a16 |
| content.json | b3996de2693e901a34933d9c28115141d8be320cffe317d0d0ab71dbb962ad08 |
| content.ko.json | 65e4af697164de553e7ab949d59dc993216f2481f7ec6388f9d0ca916e06e866 |
| lessons/4-1-U3.json | 31971af962a6c6982010e257872753a46f8d2937a32d0fe7b8dff132c36f0a1d |

## New findings
Owner for all: game-developer. State: OPEN.

| ID | Severity | Steps and actual | Suggested fix | Rule |
|---|---|---|---|---|
| A11Y-B43 | Minor | Phone held sideways (844x390), Both. Leave a flight at L6-069, L6-091 or L6-098 and come back, so that "다시 왔네요!" shows. Press Tab until "처음부터 다시 / Start over" has the focus: it lies wholly under the button bar, only the top of the ring shows. Partly covered in L3-091, L5-081 and L6-042, in the other two languages, and at 1280x800 with 200% browser zoom (L6-091). The button is optional and Pause also works, so nobody is stopped | `.lr-resume .btn{scroll-margin:120px 0 200px}`. Tried at 844x390 in all six questions: 14 to 20 px free above the bar | 2.4.11 |
| A11Y-B44 | Minor | Ways A and A4. At 1024x768 (tablet), at 1280x800 with 200% browser zoom, and at 568x320 to 720x450: the words of the red button are wider than the button. English "Throw" and "Check" stand out 4 to 6 px on each side, Korean "확인하기" 13 to 14 px, so its last letter lies on or past the edge. At 1024x768 in English "32 throws" also runs 30 px out of the panel, over the picture. All can still be read, with effort | Hide the icon on every screen where that button is narrow, not only on phones: `.t-castle.throws .lever .ic{display:none}` for side by side layouts below about 1180 px. Tried: the words fit at all sizes, both languages. For "32 throws": `[data-layout*=wide][data-short=no] .cs-total{font-size:1.8rem}` below 1180 px, not tried | 1.4.4; guidance |
| A11Y-B45 | Minor | Phones 320 to 390 px wide, last three questions, with a number beside the stars (×7 and ×9 seen), with a voice on the device: the "×9" beside the stars lies on the "?" button. At 360 px neither can be read; at 390 px they touch. The spoken names are right. Seen in Unit 2 as well (L5), so the shared bar is the cause. L6-091 shows it | Below 413 px show one star beside the number: `@media (max-width:412px){.combo:has(b) .art~.art{display:none}}`. Nearly the same rule was tried at 320 to 412 px: no overlap | 1.4.10; guidance |
| A11Y-B46 | Polish | A screen reader reads the page's own text, not the spoken text. There "□" (45 questions) and "…" for the remainder (111 Korean texts) stand as signs, and many voices skip them: "71 ÷ 30 = 2 … 11" may be heard as "2 11". "Read aloud" (key R) says both rightly | Wrap these two signs in the page: `<span aria-hidden="true">…</span><span class="sr">나머지</span>`, and "빈칸 / blank" for □. Not tried. Raise to Major if a screen reader user plays | 1.3.1; guidance |
| A11Y-B47 | Polish | After 315 of the 600 answers the picture has no caption, because the explanation already says every number. A screen reader then meets an empty "figure" | Without a caption use a plain `div`, or give the figure `role="none"`. Not tried | 1.1.1; guidance |

**For the learning review, not an access finding:** pressing Hint twice opens a worked example with other numbers. In four questions its numbers are by chance also numbers of the answer: L3-094 (remainder 25), L6-001 and L6-092 (remainder 17), and in L4-100 the hidden first number or product is 43. The example does not say so.

## C1 to C14
| ID | State | Evidence |
|---|---|---|
| C1 | BUILT | The task line stands under the question and is read with it: "Find the quotient, then the remainder." |
| C2 | BUILT | See "Is anything given away?" After too few throws: "38 are left. One throw melts 21." After the right number: "32 throws. Some ice is left, less than one throw melts." |
| C3 | BUILT, one change | Group "Number of throws", spin buttons "Tens" and "Ones", 0 to 9, "not set", then "3, that is 30 throws". Tens first. Change, accepted: when the game itself puts the focus on the ones, digits write the whole number until she moves (QA-53). The new number is announced |
| C4 | BUILT | Same dials for the remainder. A remainder as big as the divisor gives the "must be smaller" tip |
| C5 | BUILT | One message, focus on the ones of "How many are left?", button becomes "Check". Tab and Shift do not end the show; Enter ends it and does nothing else. After a miss focus stays on the button, at the end it is on Next |
| C6 | BUILT | Tries in words, "1 quotient, 2 remainder" with the current step marked also for screen readers, "This one does not count", and the right throws after two misses |
| C7 | BUILT | One hit each 0.35 s, one whole show timed (L6-011): 2.1 s. No white flash, no shaking. Largest area turning at one time 13,041 px of 21,824 (8 runs, 1280x800, 1024x1366, 390x844). Single spots still flicker often while many baskets pass; less motion takes that away |
| C8 | BUILT | One column at 320 px and with 200% text, nothing cut, every focused choice in view |
| C9 | BUILT | Closer look for a remainder of 1 (L6-020): "?" before the answer, 1 after it |
| C10 | BUILT | Edges at least 3.5 to 1 on one side where it matters, tens, ones and rest differ by pattern and word. The lines between the darkest ice blocks have 2.8 to 1; they carry no meaning |
| C11 | BUILT | Pictures hidden from screen readers; explanation or caption gives the steps. See B47 |
| C12 | BUILT for speech | 7,200 texts (questions, choices, explanations, both languages): no sign left. 3,898 read-aloud calls and all live messages in play: none either. See B46 for the page itself |
| C13 | BUILT | Same words throughout; one line ties the throw to the story |
| C14 | BUILT | Dials side by side at every size, all their buttons 48 px or more |

## Is anything given away?
No. All 600 questions, English and Korean, at the start, after Hint, after a miss, in step 2 and after a wrong remainder. Searched: visible and hidden text, names, values, descriptions, data attributes, title, live messages and read-aloud. 5,978 searches for the answer, the remainder, the quotient, hidden first numbers and the product; 576 were left out because the number stands in the question or she had set it herself. Numbers up to 10 are also in "Question 4 of 10", so remainders up to 10 were looked for in the sentences about the ice only. For way B it was checked that no text outside the choices names the answer.

## Older findings
| ID | State | Evidence |
|---|---|---|
| QA-58 | CLOSED for this review | L6-068 now ends "576 ÷ 14 = 41 … 2". All 374 divisions in the pictures of Lessons 3 to 6 are true |
| QA-59 | CLOSED for this review | Empty Throw: focus on the ones; 3, 2 gives 32 and is announced as "32 throws" |
| B35 | CLOSED | L4-029 and L5-001, 200% text, arrow keys: card in view at 1280x800, 1024x768, 1440x900, 390x844, 320x568 |
| B36 | CLOSED | "115°", "120°" and "110°" are clear of the fade in L7-001, L8-001, L6-061 |
| B37 | CLOSED | Sizes and clock numbers are readable at 320 px. The sizes in the lines picture still do not grow with 200% text, but are now about 16 px |
| B38 | CLOSED | "Smallest" whole at 320 px with wide spacing, two columns |
| B39 | CLOSED | The ring alone: no spot changes more than 6 times a second. What still flickers is the two hopping aliens, 9,522 px at one time at most of 21,824. `flash.mjs` still counts with 420 degrees; change it to 120 |
| B40 | CLOSED | Escape in mid-show: "New alien: Flopleaf!", focus on a button |
| B41 | CLOSED | "What do angle A and angle B add up to?" |
| B42 | OPEN | Not changed, not tested again |

## What passed
- **Keyboard:** order is top bar, Start over, number box or dials (plus, number, minus), pad, Hint, Throw. In B one stop and arrow keys. Focus never lost in 30 questions, half with a miss.
- **Layout:** 16 questions of ways N, A, A4 and B, before and after a miss, in step 2 and at the end, at 320x568, 844x390, 390x844 and 1280x800, with normal text, 200% text or wide spacing (8 combinations). No sideways scroll and no cut text beside B44. Also 320x256, 422x195 and 640x400 for zoom. After every miss the message and tip were in view.
- **Targets:** all game buttons 48 px or more; top bar and "Start over" 44 px.
- **Contrast:** about 21,000 text runs. All flags were text passing under the bar, the Next button or a border, judged by eye.
- **Less motion:** no fruit flies, no running animation found in five questions.
- **Forced colours:** numbers, chosen card, dials, steps and focus can be seen. A Throw button that is not ready looks like one that is; pressing it says why.
- **Languages:** no text or label under the wrong language in 10 questions, all three languages.
- No page errors.

## Tests and limits
Scripts are in `/tmp/a11y-u3` (not kept): `secret.mjs`, `keys.mjs`, `layout.mjs`, `spec.mjs` to `spec4.mjs`, `flight.mjs`, `flashc.mjs`, `old.mjs`, `raw.mjs`, `last.mjs`.

Not tested: a real screen reader, voice control, switch device, a real phone or tablet, Safari, Firefox, sound by ear, a child. The layout checks used 16 questions, not all 600. Lessons 2, 3 and 5 were not flown whole. Pause and reload in mid-throw were not tried. Flicker was measured from screenshots at slow speed, not with a certified tool. The Korean was not judged by a Korean speaker. Criterion numbers were not checked again with W3C.

Next owner: game-developer for B43 to B47, B45 with a look at Units 1 and 2. A short recheck of those is enough.

---

# Design review: Unit 3, multiplying and dividing (Castle Smash)

**2026-12-26. Stage: DESIGN, nothing built. Verdict: FAIL until C1 to C8 are in the design.** No Blocker. Eight Major and six Minor changes. With C1 to C8 copied in, building may start; no second design review is needed if the text is taken over as written. Not a WCAG conformance claim.

| Input | SHA-256 |
|---|---|
| design-castle.md | 466ea31be93cc6d67ef951470eb8638b0a2ee8abe762371184022f2d01474671 |
| design-slingshot.md | 5774fb5b4925653eb019a8a893473e46c017fec012019a4a52f14f6a229d2ab9 |
| design-angles-4-5.md | baaefd1a8b845d54f667dbccc88d569a5a1649ea49859953ed6d802d99860ea3 |
| rocket-rescue-grade-4-1.json | 99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e |

Owner for all: main conversation (design), then game-developer. State: OPEN. The "Copy into the design" text is ready to paste.

## Major: before building
| ID | Barrier | Copy into the design | Rule |
|---|---|---|---|
| C1 | "Which is correct for 566 ÷ 60?" (바르게 계산한 것은 어느 것인가요?) is way A, so no choices are on the screen. The question asks her to pick from nothing | "In way A a task line stands directly under Dan's question and is read with it. Quotient only: '몫을 맞춰요. 몇 번 던질까요? / Find the quotient. How many throws?' Quotient and remainder: '몫과 나머지를 차례로 구해요. / Find the quotient, then the remainder.' Remainder only: '먼저 몇 번 던질지 정하고, 남은 수를 구해요. / First choose the throws, then find what is left.' Dan's text is not changed." | 3.3.2 |
| C2 | The design says speech tells "after a throw what is left", but also that the leftover has no number until she answers. As written, a screen reader or read-aloud gives the remainder away | "After the right number of throws, when a remainder is asked, text and speech say only: '9번 던졌어요. 얼음이 조금 남았어요. 한 번 던질 양보다 적어요. / 9 throws. Some ice is left, less than one throw melts.' The number is in no text, label, value or live message before the hit or the second miss. After too few throws the number is said, as it is shown: '86개 남았어요. 한 번에 60개 녹아요. 한 번 더 던질 수 있어요.' After too many: '얼음이 모자라요. 너무 많이 던졌어요.' If no remainder is asked, what is left is said at once: '16개가 남았어요. 이 문제는 몫만 물어요. / 16 are left. This question asks only for the quotient.'" | 1.1.1, 4.1.3 |
| C3 | Two dials: names, order, typing and the total are not defined. "2" on the tens dial can be heard as 2 throws. Digits typed today go to the one dial from anywhere; with two dials that is unclear | "Tens on the left, ones on the right, tens first in Tab order. Names: '십의 자리 / Tens', '일의 자리 / Ones', in a group named '던지는 횟수 / Number of throws'. Each is a spin button from 0 to 9, starts empty ('아직 정하지 않았어요 / not set'), stops at its ends and never carries over. Value text: '2, 20번 / 2, that is 20 throws'. The whole number stands above in large type. One 'write the number' button opens one pad for the whole number: typing 2 then 4 fills both dials. Digits typed on a dial set that dial and focus does not jump. Digits typed elsewhere do nothing in way A, or fill the whole number, never one dial only. The lever works when the ones are set; an empty tens dial counts as 0. If the ones are empty, the lever says '일의 자리도 정해요.' " | 2.1.1, 3.2.2, 3.3.2, 4.1.2 |
| C4 | The remainder control is open. Remainders go up to 80, which is up to 80 presses with one dial, and a top value of "divisor minus 1" would give a hint only in speech | "The remainder uses the same tens and ones dials and pad, in all lessons and for every question, also when the remainder has one digit. Top value 99 for everyone. A remainder as big as the divisor or bigger is a miss with the tip: '남은 수는 한 번 던질 양보다 적어야 해요. / What is left must be less than one throw.' " | 4.1.2; guidance |
| C5 | Steps 3 and 4: where focus goes and what is said is not written | "When the quotient is right, the throws become plain text '몫 9' with a tick and stay on screen with the castle's number and the number for one throw. After the show, or at once when it is skipped, focus goes to the ones dial of the remainder, whose group is named '몇 개가 남았나요? / How many are left?'. One message only: the result, then 'the quotient is right. Now find what is left.' The button's words change from '던지기 / Throw' to '확인하기 / Check'. After a miss focus stays on the button and the numbers stay; one message says what happened, the tip and the tries left. After the hit or the second miss focus goes to Next. The key or tap that ends the show does nothing else, and Tab, Shift and screen reader keys do not end it." | 2.4.3, 4.1.3 |
| C6 | Two tries shared by two steps, and some misses that do not count: she cannot know where she stands | "Tries are always in words: '두 번 할 수 있어요' and '한 번 더 할 수 있어요'. The two steps have a marker in words and numbers: '1 몫 / 2 나머지'. When only the remainder is asked, a wrong number of throws says '괜찮아요. 이건 세지 않아요. / That is fine. This one does not count.' After two such throws the right number of throws is set and explained, and she goes on to the remainder." | 3.3.1, 3.3.3; cognitive guidance |
| C7 | Up to nine throws and up to four baskets in 3 seconds is more than three hits a second. If each hit flashes on white ice, that can break the flash limit | "No white flash, no strobe and no shaking of the screen. Ice fades and slides; a hit never makes the wall brighter and darker again. At most three hits a second: up to six throws one by one, seven to nine in groups of three with their count, a tens basket is one hit however many there are ('20번'). Measured with `flash.mjs` before each lesson pair is released. With less motion: the end picture at once, no moving fruit or sparkles." | 2.3.1; 2.3.3 guidance |
| C8 | Answers such as "quotient 11, remainder 107" (26 characters), "몫 3, 나머지 29" and "59 × 11 + 48 = 697" do not fit a quarter of 320 px as castles, least of all with 200% text. Four castles of different height would also hint | "The four choices are HTML buttons below the scene; the castle on each is the same small ornament and not read out. Quotient and remainder stand on two lines, 'quotient 11' and 'remainder 107'. Equations break only before + or −, or =. Below 480 px wide with long answers, and always with large text below 700 px, the choices are one column, full width, at least 56 px high and growing with their text; no cutting, no shrinking. Short numbers may stay two by two. With large text or on phones the scene shrinks first. Every choice, dial and lever gets `scroll-margin: 120px 0 200px` (B35)." | 1.4.4, 1.4.10, 1.4.12, 2.4.11 |

## Minor: same build
| ID | Barrier | Copy into the design | Rule |
|---|---|---|---|
| C9 | Thin parts. 36 of 137 divisions with a remainder have one under 2% of the castle (706 ÷ 15 leaves 1). At 4 px high it can look as big as one slice when there are 46 slices, so the picture would teach something false | "When a slice or the rest is under 12 px, a second picture beside or below the castle, named '크게 보기 / Closer look', shows one slice and the rest to their own scale, with a line leading to it. In the wall such a rest is a 4 px dashed strip with its number outside, on a leader line. More than nine slices are grouped into tens ('20번') and ones; no single edges under 6 px apart. Before the remainder is answered the closer look has no number and no counting marks." | 1.4.11; guidance |
| C10 | "Edges and numbers" is not enough for pale ice on a pale sky | "Slice edges, castle outline and the rest have at least 3 to 1 against what lies beside them; numbers have 4.5 to 1 on a plate. Tens slices, ones slices and the rest differ by pattern and word ('십 / 일 / 나머지') as well as colour. The asked part, the wrong step and the right step carry a word or a sign (tick, dashed ring), not only light. No number lies in the 46 px fade at the top (B36)." | 1.4.1, 1.4.3, 1.4.11 |
| C11 | Way B pictures (area, bars, line, road, cards) have no spoken form | "Before the answer the picture text gives only what the question gives. After it, one to three short sentences give the steps with numbers, for example '30번은 24,210, 2번은 1,614, 더하면 25,824예요.' Pictures are hidden from screen readers and that text is beside them, also readable on screen. 'Fits' pictures and comparisons say each value in order." | 1.1.1, 1.3.1 |
| C12 | Unit 3 is full of signs: "…" for the remainder 111 times, □ 150 times, / between divisions 162 times. No rule for "…" or "/" was seen in the speech code | "Speech: '137 ÷ 20 = 6 … 17' is '137 나누기 20은 6, 나머지 17 / 137 divided by 20 is 6, remainder 17'. □ is '빈칸 / blank', '□0' is '빈칸, 영 / blank, then zero', '3□2' is '3, 빈칸, 2'. '/' between items is a pause. Minus is 'minus / 빼기'. A test sends all 600 questions, choices and explanations in both languages and finds no sign left." | 1.3.1; read-aloud guidance |
| C13 | Wording. "Load the sling", "trial quotient", "the shot" and "too few" alone are not plain; throws are not tied to the story in the question | "Same words everywhere: 던지기 / throw, 한 번에 녹는 얼음 / ice one throw melts, 남은 얼음 / ice left. The first time in each division lesson: '던지는 횟수가 몫이에요. 남은 얼음이 나머지예요. / The number of throws is the quotient. The ice left is the remainder.' In story questions one line ties it: '한 번 던지기 = 한 상자(20개) / one throw = one box (20)'. At most one tip of two short sentences at a time. No idiom, no 'trial quotient'. Particles through `RR.josa`; 'throw' and 'throws' by number." | 3.1.5 guidance; cognitive |
| C14 | Size of two dials at 320 px | "Each dial is a column: plus above, number, minus below; every button 48 px or larger, 8 px apart, the two columns side by side at every size so that place value is kept. Holding a button repeats, but is never needed. The pull of the sling and drags stay optional; tap sets, the lever sends." | 2.5.7, 2.5.8, 1.4.10 |

## Accepted as designed
No timer; sound never needed; no aiming; the castle does not hint before the answer; the right quotient stays after a wrong remainder; way B says neither too big nor too small; ice melts and nobody is hurt; the show is 3 seconds or less and can be ended; numbers stay visible; less motion.

## To test on the build
Full flight of Lessons 1, 4 and 6 by keyboard alone; a wrong quotient, then a wrong remainder; a remainder of 1 (L6-031, L6-032); live messages searched for the answer before it is given; 320 px, 200% text and wider spacing with L3-100, L6-040 and L6-080; `flash.mjs`; forced colours; all three languages.

## Limits
Read on paper only: design, lesson data and parts of the sling code; no browser. The W3C site could not be reached from here (blocked by the network), so criterion numbers are from WCAG 2.2 as known and were not checked again. No child and no screen reader took part. Whether seeing what is left after too few throws makes the remainder too easy is a question for the learning review.

Next owner: main conversation, to put C1 to C14 into design-castle.md.

---

# Build review: merge and evolve; Unit 2 Lessons 4 to 8; closing B28 to B34

**2026-12-25. Stage: BUILD, `6fc0a39d1cd68e7059a0d089d1a3147cb9f8c11204c680784d5e56e28d1019a2`. Verdict: FAIL.** No Blocker. One Major (A11Y-B35), four Minor and three Polish findings are open. B28 to B34 are closed. Not a WCAG conformance claim; no real screen reader was used. Fingerprint matched before and after; build not edited.

| Input | SHA-256 |
|---|---|
| design-evolve.md | e9bdf01480dd4fef076db02b4854aace6f4d45d469b2b0c5e32570e03085bbe7 |
| design-angles-4-5.md | baaefd1a8b845d54f667dbccc88d569a5a1649ea49859953ed6d802d99860ea3 |
| design-angles-6-8.md | 1d5558557f4d8564c5550317c3de562ac4935a78676e0c82e9e6f22563da3303 |
| fixes.md | d195003135112acc54a21c547124601b727e78270123bb1f0d6471403831da72 |
| content.json | 10e12224c514e87bc8b5efb566983b97a5f02a1ad13c58850aafac490b3000f9 |
| content.ko.json | 84324aa09b9e6c2b4499415b5598e1d3479c1ea7b7351ed4e60bfefa3362efbd |
| build/lessons/4-1-U2.json | 45b6a76888ddc8878412177f03ac7f9b3011c59870159fe7273a3dfe94e1c28f |

## New findings
Owner for all: game-developer. State: OPEN.

| ID | Severity | Steps and actual | Proposed fix | Rule |
|---|---|---|---|---|
| A11Y-B35 | Major | 1280x800 with 200% text, L4-029 or L5-001. Tab to the four angle cards, press the right arrow twice. The third and fourth card take focus but stay below the screen (796 to 875 of 800; the page could scroll 188 px more). The same kind as B28. At 1440x900 and 1024x768 the cards are in view. The base of the sling shows the chosen number, so she is not wholly lost | `sling.css`: `.sa-card{scroll-margin:120px 0 200px}`. Tried on the running page: all four cards and the lever are in view at 1280x800, and still in view at 1024x768 and 1440x900. Phones not tried with it | 2.4.7, 2.4.11 |
| A11Y-B36 | Minor | Any phone width, slingshot with a tall answer card: miss once with 115°, then hit L7-001, or 120° in L8-001 (390x844, Both), or L6-061 at 320 px with 200% text. The number at the top of the sky is faded away by the 46 px mask: "115°" and "120°" have about 2 to 1 (4.5 needed); the green answer "110°" fades too. The card and the spoken text still give the answer | Leave labels out of the fade: use the 10 px mask (`sa-high`) whenever a label's top is less than 46 px from the top of the stage, checked again after the answer card has appeared. Not tried | 1.4.3 |
| A11Y-B37 | Minor | L4-081 to 092 (sizes in the picture) and L4-053 to 066 (clock). Labels are 11 px and 8 px at 320 px. With 200% text the sizes in the lines picture do not grow; they shrink to 10 px, and stand nowhere else in visible text. Zooming the page does work | Lines: raise `font-size` 13 to about 20 in the importer, as was done for the number lines, and check that labels stay clear of the lines. With large text also show the sizes as a line below the picture (they are already in `alt`). Clock: numbers 13 to about 18. Not tried | 1.4.4; guidance |
| A11Y-B38 | Minor | L6-061 to 070 in English at 320 px with wider letter spacing (0.12em): "Smallest" loses its last letter | `doors.css`: `.aa.ends em{overflow-wrap:anywhere}`, or two columns below 340 px. Not tried | 1.4.12 |
| A11Y-B39 | Minor | The light ring in the first-time evolve show turns 420° in 2.7 s, so each spot of it goes bright and dark about 6 times a second (`flash.mjs`). The flickering area is 13,000 to 21,000 px², below the 21,824 px² limit but close to it on a tall tablet (1024x1366). By this measure 2.3.1 is met; it is still uncomfortable to look at, and the margin is thin. Less motion shows no turning | `merge-room.js`, `put(ring, ...)`: `p * 420` to `p * 120`, which is under 2 a second. Not tried | 2.3.1 margin; guidance |
| A11Y-B40 | Polish | Merge a pair that makes a new stage, press Escape or Close before the alien appears: nothing is announced; the new name is only heard in the button or card that gets focus | In `bigShow`, when `running` is still true at closing, pass `settle` the `newAlien` sentence instead of `''` | 4.1.3 |
| A11Y-B41 | Polish | English spoken text: "the marked angle is 95°." and "the marked angle is outside." start small after a full stop; "the marked angle and the second marked angle one by one" is hard to follow | Name the signs "angle A" and "angle B" in English speech, and say once in the picture text which corner each is | Guidance |
| A11Y-B42 | Polish | Moon base, 320 px, 200% text: the panel and both buttons lie over the buildings and cover the "30" plot. All of it is also in words | Let the panel and buttons take their own height above the scene with large text | Guidance |

## Earlier findings
| ID | State | Evidence |
|---|---|---|
| B28 | CLOSED | Arrow keys in L1-084, L1-026 and L1-034: chosen moon in view at 360x640, 320x568, 844x390, and with 200% text at 320x568 and 1280x800 |
| B29 | CLOSED | 9,864 texts of Lessons 1 to 8 in both languages (questions, choices, explanations, picture texts): no ①, ㉠, >, =, ×, ÷ or minus sign is sent to speech |
| B30 | CLOSED | 320 px, 200%: the ring stays round the number; "숫자로 쓰기" is free |
| B31 | CLOSED | L1-062: the tag stands above "7시" |
| B32 | CLOSED | L1-092 at 320 px, 200%: picture inside its card |
| B33 | CLOSED | No "[object" text in the page |
| B34 | CLOSED | L3-001 with wider spacing: row numbers stay apart |

## What passed
- **Merge room by keyboard:** order is Back, sound, album, merge buttons by family. Focus is never lost: it stays on the button while pairs remain, otherwise goes to a merge button or the new alien. The dialog takes focus on "Skip" and gives it back, also after Escape. Names say what merges and what it makes; an unknown alien is called "a new alien, stage 3". Dragging is never needed. Results are announced once.
- **Album:** headings, lists, "Not found yet" and what is still needed are in words. Silhouettes differ by outline, stage number and text.
- **Merge room, album and base** at 320 px, normal, 200% and wider spacing, and 1280 px: no sideways scroll, no cut words, buttons 44 px or larger.
- **Spoken pictures**, 34 questions in English read in full: door ("shut, dashed lines show a right angle"), clocks (where each hand points), lines (sizes from the right), estimates (minute marks), drawings, straight line and right angle, triangles, quadrilaterals and outside angle give what is needed and not the answer. Each miss gives one announcement, no answer before the second miss, and focus goes to Next at the end.
- **Colour not alone:** chosen, tried, right and missed have a tick, word, dashes or ring; shards and wedges have their numbers and dark edges; "fits / too much" is in words.
- **Contrast:** 2,651 text runs in the lessons, and merge room, album and base. Beside B36, the flags were box edges, sparkles or text under a bar, judged by eye.
- **Forced colours:** 12 questions and the merge room and album read by eye: pictures keep their colours, choice, focus and buttons are visible.
- **Language marks:** no Korean or English text or label under the wrong language in 15 questions, merge room and album, in all three languages.
- No time limit was met, and no answer or result depends on sound.

## Tests and limits
New: `names-4-8.mjs`, `look-4-8.mjs`, `recheck-4-8.mjs`, `merge.mjs`, `flash.mjs`.

Not tested: a real screen reader, voice control, switch device, phone, Safari, Firefox, sound by ear, a child. Korean spoken texts were checked for signs, but the full reading was in English. Most checks used one or two questions of each kind. Flicker was measured from screenshots, not with a certified tool. Criterion numbers were not checked again with W3C.

Next owner: game-developer. B35 must be fixed and rechecked; B36 to B39 should go in the same pass.

---

# Build review: Unit 2 Lessons 1 and 3

**2026-12-25. Stage: BUILD, `40739fa92f197e2193128abb0f3a6a2d80b4e7b1cc11e9521ea286a36b91400e`. Verdict: FAIL.** No Blocker: a whole flight of each lesson was finished by keyboard alone. One Major (A11Y-B28) and four Minor and two Polish findings are open. Not a WCAG conformance claim; no real screen reader was used. Fingerprint matched before and after; build not edited.

| Input | SHA-256 |
|---|---|
| design-angles-1-3.md | 1b9a551013d5f4c98aea8ba709ebbae12ca53531f51d55994f74e00878a6b1bd |
| fixes.md | a3099c0480214ae7e11684fa55c5f2b6d4489e1f3be98d0132292b4ffe9cd80d |
| content.json | 4ec512e015e99b36812c49a695517693d58bf0ec26e513681dd1f801eb79f834 |
| content.ko.json | 5e0abe75f82ad8a5ba58826fdb0e5fac3e8bf6c15503c908d2b79f1cdcf9fb8a |
| lessons/4-1-U2.json | f6688683b527d5ebcc1294e9045558dab3ebf4988df4251c42b45cb59e99a438 |

## New findings
Owner for all: game-developer. State: OPEN.

| ID | Severity | Steps and actual | Exact fix | Rule |
|---|---|---|---|---|
| A11Y-B28 | Major | Open L1-084 (put in order) or L1-026 (fans). Tab to the moons, press the right arrow. The page does not scroll, so the chosen moon is below the screen or wholly behind the button bar. At 360x640 the third and fourth order moons cannot be seen, at 320x568 three of them; also at 1280x800 with 200% text. A keyboard player cannot see what she has chosen. Muncher cards are fine | In `puzzles/moon-pick.js` lines 175 and 426, change `.focus({ preventScroll: true })` to `.focus()`. Tried on the running page: clear at all 9 sizes | 2.4.7, 2.4.11 |
| A11Y-B29 | Minor | Korean and Both: the ">" between ①②③④ is sent unchanged to read-aloud and announcements, in 44 explanations. ①②③④ are sent as symbols in 94 explanations and in the 10 order questions' choices, in both languages. D09 asked for numbers. Some voices may skip them; raise to Major if a device does, because she could not hear the choices | In `i18n.js`, first in `RR.spokenKorean`: `.replace(/([①-④]) > (?=[①-④])/g, '$1, 그다음 ').replace(/([②④])예요/g, '$1이에요').replace(/[①-④]/g, c => '①②③④'.indexOf(c) + 1 + '번')`. In the English branch of `RR.spoken`: `.replace(/[①-④]/g, c => '①②③④'.indexOf(c) + 1)`. The Korean form was tried on all 200 explanations and reads "2번이에요", "3번만"; the English form was not run. Add a test over all 200 | D09; guidance |
| A11Y-B30 | Minor | Number questions (L3-066 and all with "Type it"): while the number has focus, its ring covers part of "숫자로 쓰기". At 320 px with 200% text it covers the top half of the words | In `sling.css`: `.sa-spin:focus-visible{outline:4px solid var(--ink);outline-offset:-6px;box-shadow:none!important}`. Position tried and clear; the ink colour was not tried (mustard on cream is too faint) | 1.4.4; guidance |
| A11Y-B31 | Minor | 320 px, 200% text, after an answer in words (L1-062, L3-042): the "정답" tag covers the top of the answer, such as "7시" | In `lessons.css`: `[data-big=yes] .mp.right{padding-top:1.6rem}`. Tried: clear | 1.4.4 |
| A11Y-B32 | Minor | 320 px, 200% text, L1-091 to 100: the picture sticks out of its card by 3 px on the right. Nothing in it is lost | `[data-big=yes] .lq-pic{min-width:0}` | 1.4.10 |
| A11Y-B33 | Polish | The star fruit has no seeds, and its SVG holds the text "[object SVGEllipseElement],...". It is not drawn and is hidden from screen readers | In `angle-art.js`, `fruitBody()`: put `...` before `[0, 1, 2, 3, 4].map(` | Guidance |
| A11Y-B34 | Polish | With wider letter spacing at 320 px, the inner row's three-digit numbers run into each other. Each can still be worked out from the outer row | `.sa-numbers text{letter-spacing:0!important}`. Not tried | 1.4.12 |

## Design findings
| ID | State | Evidence |
|---|---|---|
| D01 | CLOSED | All 70 four-picture questions, two languages: each side drawn on screen agrees with its words within 3°, and its length word is right. The right answer follows from the words alone. No opening word or degrees |
| D02 | CLOSED | Tap or arrow selects; L or the lever sends; one Tab stop |
| D03 | CLOSED | All 24: dots drawn in the order told, both numbers given, no tower and nothing named after one miss |
| D04 | CLOSED | Before the answer, 8 size and text settings: cards at least 140 px, sides at least 3 px, no shrinking. In "right angle" endings cards shrink to 122 px, which is still readable |
| D05 | CLOSED | Less motion: things jump or fade, no travel seen in 17 kinds |
| D06 | CLOSED | "Degrees more" / "더 벌릴 각도", start angle in the text. The past-180 message was read in the files only |
| D07 | CLOSED | Fans stand one above the other; each has its own text |
| D08 | CLOSED | No badges overlap in the pictures tried; the order is in the caption |
| D09 | OPEN in part | Names and "tried" are right, shown by ring, dash and word. Reading ① to ④ as numbers: see B29 |

## Slingshot recheck
| ID | State | Evidence |
|---|---|---|
| B17 | CLOSED | Row names and "Type it" stay at 200%; at 1280x800 and 768x1024 the radius stays 330 and the numbers 23.8 px |
| B18 | CLOSED | The dot questions' red side was seen too. Three red lines seen in question 085 |
| B19 | CLOSED | Side passed is told in text and announcement, never by how much |
| B20, B21, B22 | CLOSED | Typing, pad and control checks pass |
| B23, B24 | CLOSED | No sideways scroll, cut or overlapping text found at 320 and 360 px, three text settings. The focus ring is new: B30 |
| B25 | CLOSED | Read in the CSS: opacity .8. Contrast worked out in the last review, not measured again |
| B26 | CLOSED | 320 px: map does not scroll sideways, label 25 px at 200% |
| B27 | CLOSED | Texts name the solid line with the tick |

## Also passed
- Focus in 17 kinds: heading at the start, never lost after a miss, Next after a right answer. One announcement per miss.
- Contrast: page text checked at 360 and 1280 px. The flags left were box edges or text passing under the button bar, judged by eye. Focus ring colours of the new cards were seen, not measured.

## Tests and limits
New: `angles-text.mjs`, `angles-keys.mjs`, `angles-layout.mjs` (`ONLY=layout|contrast|focusbar|motion`, `SIZE=0` to `9`). The speech check in `angles-text.mjs` stops at any ①, ">" or "°"; "°" is harmless. `angles-layout.mjs` still flags drawings after the answer (small reveals) and contrast at box edges, for a person to judge.

Not tested: a real screen reader, voice control, phone, switch device, device voices, Safari, sound by ear, or a child. Whether a child can use the clock words is unknown. Speech was checked as text sent to a stand-in voice. The Korean needs a Korean speaker's eye. Criterion numbers were not checked again with W3C; confirm 2.4.11.

Next owner: game-developer. B28 must be fixed and rechecked; B29 to B34 should go in the same pass.

---

# Design review: Unit 2 Lessons 1 and 3

**2026-12-25. Stage: DESIGN, not the build. Verdict: FAIL until D01 to D05 are written into the design; then coding can start.** The idea is sound and nothing needs a new concept. This says nothing about the build reviewed below.

Player: one Grade 3 child, Android phone or computer, private use.

| Input | SHA-256 |
|---|---|
| design-angles-1-3.md | 6b2b4c7ff79eeb572c0b40f01ce02f30c57621a5ca7ae87f33f17cb402983457 |
| design-slingshot.md | 5774fb5b4925653eb019a8a893473e46c017fec012019a4a52f14f6a229d2ab9 |
| art-spec.md | b70c9694d43bca52f5d1a902e35b009351ba73950718bd4ae022aba429d92b94 |
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |
| rocket-rescue-grade-4-1.json (lesson source) | 99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e |

## Can the angles be described without giving the answer?
Yes, but not as the design says. An everyday word for the opening ("wide", "narrow") either names the answer or is the same for two pictures. Say where each side points on a clock face instead. She still has to work out how far apart the sides are, so the answer is not given.

- Rule: `mark = (15 - Math.floor(a / 6 + 0.5) + 60) % 60`, where `a` is the side's direction in the file (0 = right, 90 = up). The file has only 5° steps apart from rounding, so round `a` to a whole degree first.
- Checked on all 70 four-picture questions (L1 001 to 024, 041 to 060, 081 to 090; L3 025 to 040): the right answer, and the full order where there is one, can be worked out from these marks every time. Steps of half an hour are too coarse: L1-086 fails.
- Limit to state in the reviews: this is harder than looking, and has not been tried with a child who cannot see the pictures.

## Must change before coding
Owner for all: main conversation for the design text, then game-developer. State: OPEN.

| ID | Severity | Problem | Required change | Rule |
|---|---|---|---|---|
| A11Y-D01 | Major | The text form contradicts itself (see above), and the fallback leaves a child who needs it unable to answer | Use the clock marks. Intro: "Think of a clock face with the corner in the middle. A square corner is 15 minute marks wide." / "꼭짓점이 시계 한가운데 있다고 생각해요. 직각은 작은 눈금 15칸이에요." Each: "Muncher 1: one side points to minute 15 and is long. The other points to minute 53 and is long." / "1번 냠냠이: 한 변은 15분 자리를 가리키고 길어요. 다른 변은 53분 자리를 가리키고 길어요." Lengths in the file 55, 75, 95 = short, medium, long / 짧아요, 중간이에요, 길어요. Never say wide, narrow, the number of marks between, or degrees. Same for the drawings in L3 025 to 040, with "Picture 1" / "1번 그림" | 1.1.1 |
| A11Y-D02 | Major | "She taps the Muncher" and "picks a dot by tapping" read as if one touch, or one arrow key, sends the answer. A slip would cost a try | Tapping only selects. The lever sends it: "Feed" / "먹이 주기", "Launch" for dots. One radio group: Tab enters, arrows move the selection, L or the lever sends, tried ones are skipped. Same as the "Who read it correctly" cards | 2.1.1, 2.5.2 intent; guidance |
| A11Y-D03 | Major | The design does not say what else is drawn in L3 001 to 024. A tower at the right place gives the answer to a child who can see it; clouds hide it from the text only if the text says so. Dots that are buttons as well as the row below give eight stops for four choices | No tower before the hit, and say so in the text form. The four buttons below are the real controls. The dots are a pointer shortcut to them: `aria-hidden`, not in the Tab order. Text: "The red side is on the right 0. Dot 1: inner 50, outer 130. Dot 2: ..." / "빨간 변은 오른쪽 0에 맞았어요. 점 1: 안쪽 50, 바깥쪽 130." Always inner first, for every dot; never say which row starts at 0. Draw the side in `#FF8274`, since the question says "red line" | 1.1.1, 4.1.2; A11Y-B18 |
| A11Y-D04 | Major | Nothing protects the lengths and openings on a small screen or while a Muncher moves. Lengths are the trap in this lesson: if cards are fitted one by one, or an idle mouth moves, the picture is wrong | One scale for all four. Before the answer the Munchers are completely still, with the same face, in every motion setting. Two columns down to 320 px, at any text size: each card at least 140 px wide with a drawing area of 200 by 150 file units, so the shortest side (55) is about 38 px. Sides at least 3 px, on top of the body, at least 3:1 against body and card. Body radius at most 38 file units, less than the shortest side. Keep the small arc, the same radius in all four. After a head shake the angle is back exactly as it was | 1.4.10, 1.4.11; guidance |
| A11Y-D05 | Major | "Mouths close and angles overlap by fading" leaves out most of the new movement | Use the table below | Guidance (2.3.3 is AAA); 2.2.2 |
| A11Y-D06 | Minor | In L3 066 to 080 the number means "how many more", but the control is called the angle. The likely slip, setting the whole angle, runs off the protractor (135 + 170) | Name it "Degrees more" / "더 벌릴 각도". Text: "The arm is already open to 135°. The tower is hidden in clouds." If the total passes 180, stop the arm at 180, count it as a normal miss and say "That goes past 180°. Set only how much more it must open." / "180°를 넘었어요. 더 벌려야 하는 만큼만 정해요." Do not block the number silently | 4.1.2, 3.3.1 |
| A11Y-D07 | Minor | Fans at 320 px side by side: 520 units shrink to 288 px, so the thin lines become 0.7 px and the letters 11 px. Ten pieces cannot be counted | Under 480 px, put fan A above fan B, each at full width. Every fan line at least 1.5 px. Text gives what can be counted: "Fan A has 3 pieces. Fan B has 4 pieces." | 1.1.1, 1.4.10 |
| A11Y-D08 | Minor | After the answer, four sides fan out from one corner, as little as 15° apart. Colour alone would not tell them apart | Put a badge ① to ④ (at least 20 px) at the end of each moving side. If two badges would be closer than 24 px, move the outer one further along its own line. Draw the overlap at full stage width. Add its order to the text report. The square corner must turn with the first side, which is tilted 8° or 15° in some pictures | 1.4.1, 1.1.1 |
| A11Y-D09 | Minor | State and names of the choices | Name: "Muncher 2" / "2번 냠냠이", then ", tried" / ", 해 봤어요". Read ① to ④ aloud as numbers. Selected = thick ring and tick, tried = dashed ring and word; never colour alone. In 081 to 090 the Munchers are one picture, not buttons, and must not look pressable | 4.1.2, 1.4.1 |

### Dots on the rim (part of D03)
Measured in all 24 questions: dots are never closer than 20° and lie between 15° and 165°. So the design's worry about size is smaller than it thinks.

| | 320 px wide | 360 px wide |
|---|---|---|
| Protractor radius, scene edge to edge | 132 (not under 131) | 150 (not under 146) |
| Closest two dots, centre to centre | 45.8 px | 52.1 px |
| Tap circle on each dot | 44 px, no overlap | 44 px, no overlap |
| Dot | 12 px, centred on the rim | same |
| Number badge | 24 px, its centre 14 px outside the rim | same |
| Space above the rim | 28 px | 28 px |

- Protractor numbers stay at least 12 px. Dot, badge, ring and sling never cover them. Badges go outside the rim only.
- The nearest dot wins a tap. Pulling the sling must not select a dot.
- Buttons ① to ④: one row of four, at least 44 px high and 60 px wide, always in counting order.
- After a first miss: her line dashed in `#FF9A82`, not dimmed, with only her dot's number on it. Text and announcement: "Your line went to dot 3. Which row starts at 0 on the red side?" / "3번 점으로 선을 그었어요. 빨간 변의 0에서 시작하는 줄은 어느 쪽일까요?"

### 200% text
- Pictures and protractor keep the sizes above; they never shrink to make room for text (A11Y-B17 was this fault). The page scrolls down, never sideways.
- Badges on the rim grow to 28 px, centre 17 px outside, no more; at 320 px that still fits. The buttons below carry the full 200% size, two by two if needed.
- ① to ④ on a Muncher sits in its own strip above the drawing area, not over a side.
- "Inner row" and "outer row" stay visible. Orders such as "④, ①, ③, ②" may wrap after a comma, never be cut.
- At 360 x 640 with normal text, all four Munchers must be visible at once above the lever bar. At 200% she may scroll, but the bar may not cover the focused card.

### Less motion (D05)
| Moment | Full motion | Less motion |
|---|---|---|
| Right Muncher | Fruit flies in, mouth closes, wobble | Closed, happy Muncher with fruit fades in, 200 ms. No flight, no wobble |
| Wrong Muncher | Head shake, up to 400 ms | No movement; "tried" mark appears |
| Four angles overlap | Slide together | Fade from the four pictures to the finished overlap |
| Line up and eat (081 to 090) | Walk and eat in turn | Finished line, numbered 1 to 4 |
| Fans, counting, four drawing steps | One by one, at least 400 ms each, never blinking off | Finished picture at once, every part numbered, with the total |
| Wedges join, inner wedge lifts out | Moves | Fade to the end state, both labelled |
| Dot shot, arm opening from its start | Flies, swings | As in Lesson 2: arm at its place, line fades in |

In full motion no reveal lasts over 5 seconds, and Next works from its start. The end state stays on screen.

## Fine as designed
- Munchers as the choices: no colour, reading, speed or dragging needed. Order ①②③④ kept.
- Sizes are not shown after the first miss, and the other row is not named: neither gives the answer away.
- Four moons for words, clocks, fans and counting. Clock faces appear only afterwards.
- Hidden tower with a text form that says so. The number control and optional pull from Lesson 2.
- No timer, no lost progress, tips, second-miss help, sound-off play, friendly tone.
- The importer refusing uncertain pictures, with the original picture as fallback. That fallback needs the D01 text too.

## How this was checked, and limits
Angles, side lengths and dots were measured from the pictures by script; 11 pictures were looked at. The sizes above are calculated, not drawn. The current `sling-rules.js` was read only to see how the radius is chosen. Criteria were checked in W3C's own WCAG source on GitHub (w3c/wcag, 2026-12-25), because www.w3.org was blocked. No build, phone, screen reader or child was tested. The Korean needs a Korean speaker's eye.

Next: put D01 to D05 into design-angles-1-3.md, with D06 to D09 in the same pass, then build. The build needs its own accessibility review.

---

# Build review of the slingshot (kept as written)

FAIL

**Stage: BUILD, `857160b25e804232e8bcec27467de8a3c435f93031979fe06210f17cfb962e3d`, 2026-12-25.** No Blocker: whole slingshot flights, captain included, were finished by keyboard alone in English, Korean and Both. A11Y-B08 to B16 are closed. Two Major and nine smaller slingshot or map findings are open. Not a WCAG conformance claim; no real screen reader was used. Earlier reviews are kept below, unchanged.

# Angle slingshot review (Unit 2, Lesson 2)
Fingerprint matched before and after testing; build not edited.

| Input | SHA-256 |
|---|---|
| design-slingshot.md | 5774fb5b4925653eb019a8a893473e46c017fec012019a4a52f14f6a229d2ab9 |
| fixes.md | 13388be8eae0012956c7b738ad185c2b952657ab867868d1e3b5492ffbca2fe4 |
| art-spec.md | b70c9694d43bca52f5d1a902e35b009351ba73950718bd4ae022aba429d92b94 |
| lessons/4-1-U2.json | 80fafd6dcee99416fae01b50221ead25d8998ce61ed9f58501b87efa46139dea |
| content.json | 3ad84ac3b977d15224a69f55fc0d80046ac87db2a5580e145ccf80b5a7bee39c |
| content.ko.json | d528cd3bdc2aec6dfb97909c14743ccb43b10733def4e70f55989eebe0a3af40 |

## Old findings
| ID | State | Evidence |
|---|---|---|
| A11Y-B08 | CLOSED | No digit cut in 86 long-number questions at 11 sizes, normal and 200% text (`lesson-digits.mjs`) |
| A11Y-B09 | CLOSED | All 800 questions read through the speech rules: no `<`, `>`, `=`, minus or arrow left unspoken |
| A11Y-B10 | CLOSED | Radio names whole at 390 and 1280 px after misses |
| A11Y-B11 | CLOSED | Language switch keeps focus; second miss with L keeps focus in 8 cases |
| A11Y-B12 | CLOSED | No unmarked Korean or English text, large-number and angle planets, three languages |
| A11Y-B13 | CLOSED | 390 px at 200% passes. At 320 px with 200% some labels still leave the screen, as noted before |
| A11Y-B14 | CLOSED | No target under 44 px at 6 sizes |
| A11Y-B15 | CLOSED | Both with only an English voice reads the English lines. `lesson-keys.mjs` still expects the old behaviour here, so its one FAIL is out of date |
| A11Y-B16 | CLOSED | Rocket clear of planets at 6 sizes; the left-out hop is said |

## New findings
Owner for all: game-developer. State: OPEN.

| ID | Severity | Steps and actual | Exact fix | Rule |
|---|---|---|---|---|
| A11Y-B17 | Major | Large text makes the protractor smaller. At 1280x800, 200% text takes its numbers from 23.8 to 12 px and its radius from 330 to about 150; at 768x1024, from 23.8 to 12 in most states. "Inner row", "Outer row" and "Type it" vanish too, so the rows differ only by place and colour | In `sling.css`, replace `[data-big=yes] .t-sling .sa-stage{min-height:300px}` with `[data-layout=narrow][data-big=yes] .t-sling .sa-stage{min-height:min(520px,90vw)}`, `[data-layout*=wide][data-short=no][data-big=yes] .t-sling .sa-stage{min-height:calc(100dvh - 78px)}` and `[data-short=yes][data-layout*=wide][data-big=yes] .t-sling .sa-stage{min-height:calc(100dvh - 62px)}`. Replace the hidden legend with `[data-big=yes] .sa-legend{display:flex;font-size:16px}`. Tried: 23.8 px at 1280, 19.7 to 23.8 at 768 | 1.4.4; 1.4.1 for the lost names |
| A11Y-B18 | Major | All ten three-line questions (081 to 090) say "red line", but the lines are cream. After a miss the only reddish line is her own wrong shot | Keep the question text. In `drawFace()` draw the sides of `scene.kind === 'three'` in `#FF8274` (4.26 on the face, 5.69 on the board) instead of cream. Her shots stay dashed and tagged | Guidance: words must match the picture |
| A11Y-B19 | Minor | Text form after a miss. A sighted child sees her line, its number and which side of the tower it passed; the text gives none of these. In the 24 cloud questions this cannot be worked out from the text either. Minor because the question is fully solvable and the second miss explains all | In `paintReport()`, for each value in `st.misses` add to `looks`: "Your {value}° shot passed the tower: it opened too wide." or "... it did not open wide enough." (Korean: "{value}°로 쏜 공은 탑을 지나쳤어요. 더 많이 벌어졌어요." / "덜 벌어졌어요."). Say it in the first-miss announcement as well. Never say how many degrees | 1.1.1; design-slingshot.md |
| A11Y-B20 | Minor | Type 60, change your mind, type 75 without leaving the number. Both digits are refused with "Use a number from 0 to 180", which does not help. After 12, typing 45 gives 124 | In `digit()`: `const over = Number(typed + d) > S.MAX, next = typed.length >= 3 \|\| over ? d : typed + d;` so a number that would pass 180 starts afresh. Call `onRefuse()` after `set()` only when `over` and the refused number was 181 to 199. The 12 then 45 case needs Backspace; add "Backspace clears it" to the tip | Guidance; 3.3.3 intent |
| A11Y-B21 | Minor | The number is a `button` with `role=spinbutton` and `aria-expanded`, a mix ARIA does not allow. Nothing tells a screen reader that Enter opens a number pad. The visible words "Type it" are not in its name, so "click Type it" fails in voice control | Make `.sa-spin` a `div role=spinbutton tabindex=0` without `aria-expanded`, keep its key and click handling and add Enter and Space. Make "Type it" a real `button` beside it, at least 44 px, with `aria-expanded` and `aria-controls` for the pad | 4.1.2, 2.5.3 |
| A11Y-B22 | Minor | (a) Number pad open, press L: focus drops to the page body for the whole shot. (b) Press + or −, slide off, let go, then press Enter on it: the first press does nothing | (a) In `lock(on)`, before the pad is hidden: `if (pad.contains(document.activeElement)) spin.focus({preventScroll:true})`. (b) In `arrow()`: `b.addEventListener('keydown', () => { held = false; })` | 2.4.3; 2.1.1 intent |
| A11Y-B23 | Minor | 320 px wide: the number row is 2 to 9 px too wide in Korean and Both, up to 23 px with wider letter spacing. The page scrolls sideways and + is cut | `.sa-spin{min-width:0;gap:.4rem;padding-inline:.4rem}` and `@media(max-width:359px){.sa-number{gap:7px}.sa-step{flex-basis:52px}.sa-value{min-width:0;font-size:1.8rem}.sa-type{white-space:normal;line-height:1.1;min-width:0}}`. Tried: no sideways scroll at normal size | 1.4.10, 1.4.12 |
| A11Y-B24 | Minor | The "Missed" label covers the child's name on small phones and phones held sideways, and the reading at 200% text. At 200% on phones her shot's tag covers the green answer tag | Inside the small-screen media block: `.sa-card.used .sa-used{position:static;transform:none;font-size:.72rem;line-height:1.05;padding:0 .3rem;letter-spacing:-.03em}`. Large text: `[data-big=yes] .sa-card.used{flex-wrap:wrap}`, `[data-big=yes] .sa-card.used .sa-used{position:static;transform:none;flex:0 0 100%;text-align:center}`, `[data-big=yes] .sa-tag{font-size:18px}`, `.sa-tag.right{z-index:1}`. Tried with B17: clear | 1.4.4 |
| A11Y-B25 | Minor | After the answer the other row's numbers fade to 2.39 and 2.46:1. "Fixing a wrong reading" explanations talk about both rows | `.answered .sa-n:not(.row){opacity:.8}` gives 4.83 and 4.86. The chosen row still stands out by its marked numbers | 1.4.3 |
| A11Y-B26 | Minor | Star map on phones: with wider letter spacing the Angles label covers the end of "Grade 4-1, Unit 1". That line is only 10.4 px at 320 px and stays 10.4 to 12.7 px at 200% text | `@media(max-width:599px){.b-elementary .pl-sub{white-space:normal;max-width:100%}}` and `[data-big=yes] .galaxy .pl .pl-sub{font-size:.78rem}`. Tried: labels clear, 25 px at 200% | 1.4.12, 1.4.4 |
| A11Y-B27 | Polish | "The green line shows the right angle": for red-green colour blindness the green and coral lines look alike. The solid line and tick tag still tell them apart | "The solid line with the tick shows the right angle." / "체크 표시가 있는 이어진 선이 알맞은 각이에요." Same in `slingMatch` | 1.4.1 intent |

The CSS was tried on the running page only. The script changes in B18 to B22 were written from reading the code and not run. The Korean needs a Korean speaker's eye.

## What passed
| Area | Evidence |
|---|---|
| Keyboard and buttons only | Three whole flights with Tab, arrows, typing, Enter and Space. The nine English sling questions were solved from the exposed text alone, all correctly. A hit by taps only, no drag |
| Number control | Name, limits and value change; arrows, Page Up and Down, Home, End, Backspace; limits announced; typing works with shortcuts off |
| Number pad | Opens on its first key, sensible Tab order, Esc closes it and returns to the number without opening Pause. It is an inline group, not a dialog, so nothing is trapped |
| Four children | Named radio group, one tab stop, arrows skip missed cards, "Missed" is in the name |
| Scene text | All 88 scenes in two languages give the marks a sighted child can see. Cloud scenes give only the start. In 052 and 093 a visible mark has the same number as the answer by chance |
| Announcements and tips | One per miss, none on a hit; no first-miss tip names the answer in seven kinds of question |
| Focus | Starts on the heading, stays on a control after a miss, goes to Next after a hit. Focus ring always visible |
| Language and read-aloud | All parts marked in three languages; the right voice only. In Both with only an English voice, the scene text and tips are not read |
| Contrast | Page text: 2,552 runs, no real failure; the ten flags were box edges behind good text (median 12.3 or more). Protractor on its face: outer row 6.54, inner row 6.71, sides 9.43, her line 4.99, right line 7.26. The wedge edge carries the wedge |
| Colour | Rows differ by place and name, her line is dashed, the right line solid with a tick; checked in simulated red-green and no-colour pictures and in forced colours |
| Targets and number size | Every button at least 44 px; protractor numbers at least 12 px at 7 sizes. At 320 px the protractor radius is 131 to 141, under the 146 in art-spec.md, but still readable in the pictures |
| Less motion | No flying shot, no sweep, no loops |

## Tests and limits
`tests/accessibility/sling-keys.mjs` with `ONLY=flight`, `'semantics|typing|pad'`, `'misses|scene'`, `'lang|speech|settings|motion'`; `sling-layout.mjs` with `SIZE=0` to `6`, `contrast` and `looks`. Each part runs in under a minute and exits 1 while findings are open. The `misses` checks cover B19. `sling-layout.mjs` also lists protractors under radius 140, for information. `states.mjs` reports B26 and its known early 200% map checks; `lesson-layout.mjs` reports the 320 px with 200% text case.

Not tested: a real screen reader, voice control, phone, switch device, device voices, Safari, sounds by ear, or a child. Speech was checked as text sent to a stand-in voice. B21 comes from the markup and from the ARIA rules as remembered. www.w3.org was blocked, so criterion numbers were not checked again; confirm 1.4.12, 2.5.3, 3.3.3 and 4.1.2 in particular.

Next owner: game-developer. B17 and B18 must be fixed and rechecked; B19 to B26 should go in the same pass.

---

# Earlier recheck (kept as written)
Its open findings B08 to B16 are closed above.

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
