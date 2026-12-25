PASS

**Current build `4a751db5bdb6...`: PASS for private use by the owner and the owner's daughter.** Not cleared for publishing: S-03 and the publishing checks are still open. The first review, of build `98281025cf7b...`, is kept below; its open statuses are replaced by the recheck.

# Recheck: lessons and languages build
Reviewer: safety-privacy-reviewer (Claude), 2026-12-25. Not a lawyer; this is not legal advice.
Build fingerprint: `4a751db5bdb6d04ff4200dc38a08bba8dda933d6b601df286c33a9eb0b07a215` (MATCH before and after testing)

| Input | SHA-256 |
|---|---|
| dist-preview/rocket-rescue.html | a042fd3538e30869b9c493bcf32c2d79abd9e88495b6bd396ee5367b5fa8e0e5 |
| Owner's rocket-rescue-grade-4-1.json | 99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e |
| tools/import-lessons.mjs | 66be35dc809525be38ca7ecd0d4eb1ca9e0f7e86fa635cfdbc1f1f5f0bc96995 |
| assets/LICENSES.md | ce6170d03ec624883490a545a5e15dc7e2f22ec5d2614fce38a165b5d8492628 |
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |

Lessons, design-lessons.md and the other inputs are in build/FINGERPRINT.json.

## Earlier findings
| ID | State | Evidence on this build |
|---|---|---|
| S-01 | CLOSED | After opting out, the entry is exactly `{"v":1,"settings":{"save":false}}`, also after a reload and another lesson question. The switch is still off. Lesson progress is removed too |
| S-02 | CLOSED | All four original attacks: `scriptRan: 0`. Gap text shows as text; HTML in worked-example numbers is refused |
| S-03 | OPEN, does not affect private use | The name "Rocket Rescue" is already used. Owner decides before publishing |
| S-04 | CLOSED as reported | With `isSample` false and `triedWithStudents` missing, the sample planet still says "not been tried with students yet". See S-06 for the lessons |
| S-05 | CLOSED | The page description names only sums to 20, y = mx + b, and large numbers in Korean and English |

## Lesson import and new code
Run `node tests/safety-privacy/lessons.mjs` (output: `results-lessons.txt`) and `check.mjs` (`results.txt`). The first review's output is now `results-98281025.txt`.

| Check | Result |
|---|---|
| HTML in lesson text | Put into every title, goal, example, skill, question, choice, explanation, tip and picture description, then a whole flight played in Korean, English and Both, with two misses, hints and summary. Nothing ran |
| Other files | HTML in every Korean interface string and in altered saved data: nothing ran. HTML in place-chart numbers: lesson planet refuses the file, the others stay open |
| Pictures | 40 in this unit, only rectangles, paths and text. A script is refused. A disguised script gets past the word check (S-09) but did not run or make a request, because pictures are shown only through `<img>` |
| Network | build/: only its own 23 files. Preview: only itself. No attempt to reach another host. The import tool only reads and writes local files |
| Import accuracy | Developer tests rerun with the owner's file: 28 of 28 pass; questions, choices, answers and explanations match the original |
| Pressure and content | No timer, lives, streak or daily return. A second miss still ends in a rescue. Story data in the comparison questions sampled is marked as made up |

**What saved progress now holds.** One entry, `rocketRescue.v1`, in that browser only. New: the language, and for each lesson the question ids with times seen and times right first time, the skills to practise (by name), number of flights and best score. No names, dates or times. It is a small record of what the child finds hard, readable by anyone using that browser profile. "Reset progress" removes it.

**Claims shown.** "No names are ever saved", "practice, not proof" and "The questions come from your own lesson file" are true.

## Where the questions and pictures come from
- The owner's file says the questions are original and none are copied from a textbook, and that the lesson order follows Didimdol Elementary Math 4-1. This is the file's own statement. It was not compared with the book and names no author.
- The textbook name and page references are not in the build.
- **Private use:** nothing here needs action.
- **Before publishing:** confirm who wrote the questions and pictures and that they may be published; compare the questions, examples and lesson order with the book; get qualified advice if anything is close. Do not suggest a link with the publisher.

## New findings
None blocks private use.

| ID | Severity | Steps | Expected | Actual | Fix/owner | Rule |
|---|---|---|---|---|---|---|
| S-06 | Minor | Finish a lesson, open "For adults" | Adults learn what has not been checked | Lessons have no "not tried with students" line. The English also says "Only first launches without a hint are counted", but launches with a hint are counted as seen; the Korean is right | content-writer/game-developer: add the untested line while `triedWithStudents` is not true; say "counted as right" in English | POLICY.md, evidence |
| S-07 | Minor; fix before publishing | Read assets/LICENSES.md | Every asset listed | `lesson-sprites.svg`, its source script and the 40 lesson pictures are missing | art-audio-director: add them; record the pictures as supplied by the owner, author to be confirmed | POLICY.md, provenance |
| S-08 | Minor | Settings, "Reset progress" | The question says what is lost | It mentions only rescued aliens, but lesson records and the practice list go too | content-writer: add lesson progress, both languages | POLICY.md, resettable progress |
| S-09 | Polish | Lesson picture with `<x:script>` in the SVG namespace | Refused at import | Accepted, though harmless in `<img>` | game-developer: allow only the elements and attributes in use. Never put lesson pictures straight into the page | POLICY.md, no outside sink |

## Limits
- Law was not checked again, as asked. The earlier law section applies to publishing.
- No hosting tested. If the file is opened through any website, that host's logs and sharing settings are not covered.
- Chromium only; on-device voices were checked in code only. Units 2 to 6 were not reviewed; run `lessons.mjs` again after importing one.
- Saving is cleared from the device when switched off, but turning it on again before a reload saves the current session's progress again (read in code).

## Recommendation
Fine for the family to use now. Not ready to publish. The owner has accepted no risk.
Next: learning-analyst; S-06 to S-09 with the next round of changes. A changed build needs a recheck.

---

# First review (build 98281025cf7b...), kept as history

**Scope of this PASS: a private owner preview of the frozen build with its shipped sample content.** For public release the verdict is **FAIL** until S-01 and S-02 are fixed and rechecked, and the release checks below are done. Fix S-02 before loading a content file from anyone else.

## Safety Privacy, first review
Reviewer: safety-privacy-reviewer (Claude), 2026-12-25. Not a lawyer; this is not legal advice.
Build fingerprint: `98281025cf7b4af4782d4c1bc5387e59d4f74dfb7a971a099393bc73bbf5da9b` (MATCH before and after testing)

| Input | SHA-256 |
|---|---|
| dist-preview/rocket-rescue.html | a90ad3d0c0bd22c0c14af38875196668e7ddf70912468a16a1a5b07248652e32 |
| assets/LICENSES.md | ce6170d03ec624883490a545a5e15dc7e2f22ec5d2614fce38a165b5d8492628 |
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |

The other inputs listed in build/FINGERPRINT.json all match it. build/ holds the same content.json and sprites.svg as the sources.

## Checks and evidence
Run `node tests/safety-privacy/check.mjs`; output is in `tests/safety-privacy/results.txt`. It plays both planets to the end in headless Chromium, in build/ and in the single-file preview.

| Check | Result |
|---|---|
| Network | build/: only its own 13 files. Preview: only itself. No attempts to reach another host (recorded with a local proxy) |
| Code for sinks | Two fetches, both of the game's own files. No beacon, socket, worker, cookie, external link, font or tracker. Learning events stay in memory |
| Storage | One localStorage key, `rocketRescue.v1`: settings, counts, puzzle ids, check results. No name, id, date or time. No cookies, session storage, IndexedDB or service worker |
| Inputs | No text fields, forms, uploads or links |
| Read aloud | Uses only voices the browser marks as on-device, so text is not sent to an online voice |
| Pressure | No timer, lives, purchases, streak loss, daily return or sharing. Misses take nothing away |
| Scary content | Friendly art. Hugsby holds aliens in bubbles, giggles and joins the base. Nothing violent |
| Claims shown | "Sample questions", "not proof" and "not been tried with students yet" are honest. "No names are ever saved" is true |
| Licences | Every asset is recorded as self-made; no fonts, audio files or outside code found. Provenance rests on the register, not independent proof |

## Findings
| ID | Severity | Steps | Expected | Actual | Fix/owner | Rule/source |
|---|---|---|---|---|---|---|
| S-01 | Major; blocks release | Settings, turn off "Save my progress on this device", reload | Saving stays off | The saved entry is deleted, including the choice itself. On reload saving is on again and a new entry is written at once | game-developer: keep only the off choice (for example `{"v":1,"settings":{"save":false}}`) and write nothing else. Accept when progress is absent and the switch is still off after a reload and another puzzle. Say in the note that the choice is remembered | POLICY.md, optional local progress; ICO storage guidance [5] |
| S-02 | Major; blocks release and content from others | Put HTML with `onerror` in `ui.gapAbove`/`gapBelow` and launch a wrong line on Planet 2; or in Planet 1's example `cells` and open the second hint | Text shows as text, or the file is rejected | The script ran in both cases and made a request. `q.label` (line-path.js, `gapMarks`) and example values (fuel-sum.js, `example`) go into `innerHTML` unescaped; the validator does not check example numbers | game-developer: escape text in every SVG string, and validate `example.params` as whole numbers in range for both types. Accept when every INJECT line shows `scriptRan: 0` | POLICY.md, no unapproved outside data sink |
| S-03 | Major; decide before release | Web search, 2026-12-25 | A name clear of existing games | "Rocket Rescue" is already used, see Names | Owner: rename, or get a proper trademark search | POLICY.md, original names |
| S-04 | Minor | Set `isSample` to false | Adults still learn it is untested | The "not been tried with students yet" line goes too | content-writer/game-developer: control it separately | POLICY.md, no invented playtests |
| S-05 | Minor | Read the page description in index.html | Describes what is playable | "Elementary to high school" can suggest full coverage; only sums to 20 and y = mx + b exist | game-developer: name the two topics only | Accurate claims |

All text fields other than the two gap labels showed as plain text on the screens tested. The shipped sample content contains no HTML.

## Names
- **Rocket Rescue: already in use.** A [board game by Gidora Games](https://c.tabletopia.com/games/rocket-rescue/rules/rules-rocket-rescue-v400-en/en) about launching rockets to rescue survivors; a [2017 platform game by automatonvx](https://rawg.io/games/rocket-rescue); and a [rocket game by Silicon Pyro](https://siliconpyro.itch.io/rocket-rescue). No maths game with this exact name turned up. Similar names, such as "The Rescue Rocket", also exist.
- **Hugsby, Slantara, Quillow, Murmble, Zanfer:** no matching game or character found in a brief search. Bobbin is an ordinary word.
- These were web searches, not trademark or app-store clearance.

## Law checked (official sources, 2026-12-25)
Assumed audience: children in the US, UK and EU. The owner has not confirmed countries.
- **US, COPPA:** the amended Rule took effect June 23, 2025; the general compliance date was April 22, 2026, with separate provisions for some safe harbor duties [1]. The FTC said on December 22, 2026 that the amendments are fully in effect [2]. COPPA covers operators that collect, use or disclose children's personal information; a site that collects none has no COPPA duties, though the FTC recommends a privacy policy. IP addresses can count as personal information [3]. **The host's logs therefore matter even though the game collects nothing.**
- **UK:** the Children's Code covers online services likely to be accessed by children [4]. ICO guidance on device storage asks for clear information and a simple way to object under its appearance and functionality exception [5]. Which exception fits saved progress was not decided.
- **EU:** parental consent rules (age 16, or as low as 13 by country) apply where consent is the legal basis [6]. The GDPR text itself did not load; country rules are unverified.

Sources: [1] [Federal Register](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule); [2] [FTC release](https://www.ftc.gov/news-events/news/press-releases/2026/12/ftc-warns-four-companies-about-compliance-childrens-privacy-law); [3] [FTC COPPA FAQ](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions); [4] [ICO, Children's Code](https://ico.org.uk/about-the-ico/what-we-do/background-to-the-children-s-code/); [5] [ICO, storage exceptions](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/); [6] [EDPB Guidelines 05/2020](https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_202005_consent_en.pdf), section 7.1. Pages were read through a fetch tool, some from stored copies.

## Before publishing
1. Fix S-01 and S-02, rebuild, rerun the check on the new fingerprint.
2. Owner decides the name (S-03), the countries and the licence for the self-made assets.
3. Test the real host: requests, cookies, analytics, IP logging and retention. Do not claim "collects no data" site-wide until then.
4. Provide a short privacy notice covering saved progress and host logs. Recheck the law; get qualified advice if host logs or saved progress raise doubt.
5. Review the final content file, and any new asset or puzzle type.

## Untested coverage and limitations
- No hosting was tested, including wherever the preview is shared.
- Chromium only; no Safari, Firefox or real phones.
- On-device voice behaviour was read in code, not observed.

## Release recommendation
Fine for the owner's private look. Not ready to publish. No risk has been accepted by the owner.
Next: game-developer for S-01, S-02 and S-05; owner for S-03; then recheck.
