PASS

**Current build `b19cdacd72a7...`: PASS for private use by one family.** Not cleared for publishing: S-03, S-07 (rights to the lesson material), S-11, S-13, S-14 and the publishing checks are open. The newest status of each finding is in this section; earlier reviews are kept below as history.

# Follow-up: Unit 3, the ice castle
Reviewer: safety-privacy-reviewer (Claude), 2026-12-26. Not a lawyer; this is not legal advice. Only four things were reviewed: new saved fields, network, new art, new tips.
Build fingerprint: `b19cdacd72a71554f7ce048a90d96c5b224e859f783f13c60c3d98e83e061b9a` (MATCH before and after testing; tested in the frozen copy, the build here has the same fingerprint)

| Input | SHA-256 |
|---|---|
| dist-preview/rocket-rescue.html | 54895a5e5edbce70312aa0f7c395ea49c87546cf07f0c8a3123d68f3aee0b4dd |
| build/content.json | 75850a172cb49d31e0f18d5067346b2fbeae2b495dafdc74c235c52b02f15f3d |
| build/content.ko.json | 65e4af697164de553e7ab949d59dc993216f2481f7ec6388f9d0ca916e06e866 |
| assets/castle-sprites.svg | 27b668d78364643f529cebff9ef0269c27ef54a72c1743ce48d057c3bc67aaa6 |
| build/js/castle-art.js | 11505f1c4cd59ed99ee836d70274d9782185e017042ba297059f085949060e8c |
| assets/LICENSES.md | d8d1627f70818b4a4a3980b6a264704c30d55f1d5071bf87b7bdfa61cf6e7a3c |

## Checks
Chromium, 51 questions covering every kind of castle in each of Lessons 1 to 6. Each was played once right and once with two misses per step, in build and in preview: 204 of 204 finished.

| Check | Result |
|---|---|
| Wrong remainders in an unfinished flight | At most two whole numbers for each question, such as `[30]`. Kept over a reload, so the flight can go on. Not personal |
| `steps` | Three counts for each question: begun, quotient right at once, remainder right at once. Shown only in the adult panel. Not personal, no date or time |
| Saved data | Still one entry, `rocketRescue.v1`, in this browser. No cookies, session storage or databases. No text field for a name |
| Reset | Clears both new fields. The question before it names lesson records and unfinished flights |
| Saving off | Only `{"v":1,"settings":{"save":false}}` is left after a flight with misses |
| Altered save | HTML, a name, too many numbers or an object in the new fields: nothing ran, HTML and names were dropped |
| Network | Preview: one request, itself. No sending function was called. build/: only its own files. No connection to an outside host was attempted, also with a recorder in place of the machine's proxy. The only web address in the preview is the SVG namespace |
| Art | One new symbol, a smiling ice planet, and a castle drawn by code. No outside links, pictures or scripts. No known character or game copied, as far as seen. Ice melts, the alien slides down unhurt |
| Tips and messages | All new castle texts read in both languages. No shaming, no hurry, no threat of loss. After two misses: "That is fine. We melted the ice together!" |

## Findings
None blocks private use.

| ID | Severity | Steps | Expected | Actual | Fix/owner | Rule |
|---|---|---|---|---|---|---|
| S-14 | Minor, OPEN | Compare assets/LICENSES.md with build/ | The register matches what is shipped | The row for `4-1-U3.json` says 200 questions, Lessons 1 and 2, 130,854 bytes. The file has 600 questions, Lessons 1 to 6, 410,355 bytes. `build/js/crystal-art.js` (Unit 2) is not listed | art-audio-director: correct the row and add the file. Accept when both match | POLICY.md, provenance |

## Earlier findings
| ID | State |
|---|---|
| S-12 | CLOSED: the same steps now give 0 rescues and `resets` 1 |
| S-03, S-11, S-13 | OPEN, publishing only. Not looked at again |
| S-07 | OPEN, publishing only. It now also covers the 600 questions of Unit 3 |

## Limits
- Scripts and output are in `/tmp/priv-u3` (`u3b.mjs`, `out2.txt`), not in the project, and may be lost.
- During the first run the machine's shared proxy refused four connections to www.w3.org. Other sessions were using that proxy. The fuller second run, with the recorder in place, showed none from the game or its browser. Who made them was not found out.
- A sample of the 600 questions was read, not all. Korean was not read by a native speaker. Sounds were not heard. Likeness rests on looking, without a search.
- Law was not checked again and no hosting was tested. If the file is opened through a website, that host's logs are not covered. Check both before publishing.

Next: learning-analyst. S-14 with the next change. The owner has accepted no risk.

---

**Previous build `6fc0a39d1cd6...`: PASS for private use by one family.** Not cleared for publishing: S-03, S-07 (rights to the lesson material), S-11, S-13 and the publishing checks are open. The newest status of each finding is in this section; earlier reviews are kept below as history.

# Recheck: merging, joined saves and Unit 2 Lessons 1 to 8
Reviewer: safety-privacy-reviewer (Claude), 2026-12-25. Not a lawyer; this is not legal advice. Only what changed was reviewed.
Build fingerprint: `6fc0a39d1cd68e7059a0d089d1a3147cb9f8c11204c680784d5e56e28d1019a2` (MATCH before and after testing)

| Input | SHA-256 |
|---|---|
| dist-preview/rocket-rescue.html | 9e75819b919bd23899bb9e0375161946b807b528fac4eb962f0b7a9d173d0866 |
| design-evolve.md | e9bdf01480dd4fef076db02b4854aace6f4d45d469b2b0c5e32570e03085bbe7 |
| design-angles-1-3.md | 1b9a551013d5f4c98aea8ba709ebbae12ca53531f51d55994f74e00878a6b1bd |
| design-angles-4-5.md | baaefd1a8b845d54f667dbccc88d569a5a1649ea49859953ed6d802d99860ea3 |
| design-angles-6-8.md | 1d5558557f4d8564c5550317c3de562ac4935a78676e0c82e9e6f22563da3303 |
| assets/LICENSES.md | d2dc5c945f6e1508a783220af2b0e87d4fc1a3d230e46c6e8e49e15ed8c2692c |
| assets/evolve-names.json | 793415d9f05eb50d40a3a8695875b81f8be4df13251b685d0ff00fbd3bc97be8 |

Lessons, content and code are listed in build/FINGERPRINT.json.

## Checks
Run `node tests/safety-privacy/evolve.mjs`; output in `results-evolve.txt`.

| Check | Result |
|---|---|
| `who` | Holds no person. It is one digit from 1 to 4 for each alien freed in an unfinished flight: the alien's family, such as `"2341"`. Anything else is dropped on loading (select.js) |
| `merges`, `resets` | `merges` is 4 rows of 5 counts. `resets` is one number: how often progress was cleared |
| Saved data | One entry, `rocketRescue.v1`, in this browser. No names, dates or times. No cookies, session storage, databases, caches or service workers |
| Network | build/: only its own files. Preview: only itself. No connection to an outside host was attempted, and no sending function was called |
| Lessons played | In build and preview, questions 001, 050 and 100 of each of Lessons 1 to 8 were opened: 23 of 24 solved, L5-001 only shown |
| Lesson texts | A word search over all Unit 2 texts in both languages found no violence, insults, contact details, links or hurry. A sample was read. Child names are common first names used as story characters |
| Merging: pressure | None found in design, code or texts. No timer, luck, price, shop, streak, waiting or loss. Same pair, same result. A flight's end offers the merge room, it never merges by itself. A new stage is a silhouette with its number, and the album says how many babies are missing: a collecting goal, without a reminder or deadline |
| Reset | Clears rescues, merges, buildings, lesson records and flights. Settings, the count of openings (`session`) and `resets` stay; none is personal. A second open tab does not bring progress back. One exception: S-12 |
| Saving off | Only `{"v":1,"settings":{"save":false}}` is left, also after a second tab saves |
| Altered save | HTML in `who`, `merges`, `resets` and an extra field: nothing ran, none was kept |
| New art | All 24 aliens viewed. No copy of a known game or film character recognised. General types only: one-eyed fluffy, three eyes on stalks, mushroom cap, big-eared leaf creature. No outside links, pictures or scripts in sprites.svg |
| Preview | Holds every script of build/ unchanged. The only web address in it is the SVG namespace |

## Findings
None blocks private use.

| ID | Severity | Steps | Expected | Actual | Fix/owner | Rule |
|---|---|---|---|---|---|---|
| S-12 | Minor, OPEN | Open the game in tabs A and B with progress. In A turn saving off, reset, close A. In B turn saving on | Cleared progress stays cleared | B writes the old progress back (16 rescues, no `resets`). B still had it in memory and the "saving off" entry does not say that a reset happened. With A still open it stays cleared | game-developer: keep `resets` in the "saving off" entry and let sync() act on it. Accept when these steps give 0 rescues. Until then: close other tabs before resetting | POLICY.md, progress is resettable |
| S-13 | Minor, publishing only | Read assets/evolve-names.json | Names not used by known characters | From memory, not looked up: "Whirlo" is also the hero and title of a 1990s console game, and "Ruffy" is the German name of the hero of One Piece. The drawings do not resemble either | Owner: rename both, or have them checked, before publishing | POLICY.md, original names |

## Earlier findings
| ID | State |
|---|---|
| S-10 | CLOSED: Unit 2 is in assets/LICENSES.md, 800 questions, author to be confirmed |
| S-03 | OPEN, publishing only: the game's name is already in use |
| S-07 | Register CLOSED. Who made the questions and pictures, and on what terms, is OPEN, publishing only |
| S-11 | OPEN, publishing only: likeness to two published games |
| S-01, S-02, S-04, S-05, S-06, S-08, S-09 | CLOSED earlier. Only the saving, reset and altered-save parts were tested again |

## Limits
- Likeness and names rest on looking and memory. No web search, trademark check or legal clearance.
- Law was not checked again and no hosting was tested. If the file is opened through a website, that host's logs are not covered.
- Not all 800 questions were read or played here. Damaged lesson files for Lessons 1 and 3 to 8 were not tried.
- Chromium only. Sounds were not heard. Korean was not read by a native speaker.

Next: learning-analyst. S-12 to game-developer with the next change. The owner has accepted no risk.

---

**Previous build `857160b25e80...`: PASS for private use by the owner and the owner's daughter.** Not cleared for publishing: S-03, S-07 (rights to the lesson material), S-11 and the publishing checks are open. Earlier reviews are kept below as history; the newest status of each finding is in this section.

# Recheck: angle slingshot build
Reviewer: safety-privacy-reviewer (Claude), 2026-12-25. Not a lawyer; this is not legal advice. Only what changed was reviewed.
Build fingerprint: `857160b25e804232e8bcec27467de8a3c435f93031979fe06210f17cfb962e3d` (MATCH before and after testing)

| Input | SHA-256 |
|---|---|
| dist-preview/rocket-rescue.html | 2fe6925b5b417fdac8e6d0f44d2966dbf31dd50a2dd969744e9100f276a5e32f |
| design-slingshot.md | 5774fb5b4925653eb019a8a893473e46c017fec012019a4a52f14f6a229d2ab9 |
| fixes.md | 13388be8eae0012956c7b738ad185c2b952657ab867868d1e3b5492ffbca2fe4 |
| assets/LICENSES.md | 3baf449a8b06ec1878068e8b474c9f0ca8688e94213b22437a7438e1b8cc9060 |
| lessons/4-1-U2.json (same file in build/) | 80fafd6dcee99416fae01b50221ead25d8998ce61ed9f58501b87efa46139dea |

## Earlier findings
| ID | State | Evidence |
|---|---|---|
| S-06 | CLOSED | The adult panel says "These questions have not been tried with students yet." Hinted and missed launches are listed apart |
| S-07 | CLOSED for the register | Lesson sprites, their source and the 40 pictures are listed. Who made the owner's pictures and questions is still unconfirmed: needed before publishing |
| S-08 | CLOSED | The reset question names lesson records, practice lists and unfinished flights in both languages. Reset clears them |
| S-09 | CLOSED | 13 unsafe picture variants refused, a plain one accepted (`results-svg.txt`). The disguised script now closes the planet |
| S-01, S-02, S-04, S-05 | Still CLOSED | Same tests rerun. The page description names measuring angles |
| S-03 | OPEN, does not affect private use | Name already in use |

## Checks
Run `sling.mjs`, `check.mjs`, `lessons.mjs` and `svg.cjs` in `tests/safety-privacy/`; outputs are the `results*.txt` files. In `check.mjs` the ids `art` and `boss` are now left alone, so the hostile text reaches the screens.

| Check | Result |
|---|---|
| Content tone | Suitable for a 9-year-old. The target is a tower. The shots are smiling balls. No weapons beyond a toy sling, no injury, skulls, death or fear. A hit frees an alien; pirates float off in a bubble with a white flag. The captain pouts, then joins the base with a broom. After a miss: "Missed! Take aim again." No timer or lost progress |
| Likeness to Angry Birds | None in name, characters or art. Shared parts are the genre: a sling, stacked blocks, a captain on a fort. Here there is one fixed tower on a protractor, a typed angle, straight shots and no block physics. No birds, pigs or level cards. See S-11 |
| Saved data | New: up to two missed angles for each question in an unfinished flight, a "seen the sling" mark, and one bit for the captain. Same single entry, this browser only. No names, dates or times. With saving off, only that choice is kept |
| Network | build/: only its own 29 files. Preview: only itself. No outside connection attempted |
| New unit file | HTML in every text, played in three languages; in every angle field; in extra fields; and in saved missed angles: nothing ran, no requests. Bad angles close only that planet |
| Art | 27 symbols registered as self-made, matching the file. No outside links, pictures or scripts in it |
| Child names in questions | Common first names (Sua, Minjun and others) from the owner's file, used as story characters |

## New findings
Neither blocks private use.

| ID | Severity | Steps | Expected | Actual | Fix/owner | Rule |
|---|---|---|---|---|---|---|
| S-10 | Minor | Look for Unit 2 in assets/LICENSES.md | The source of the 88 scenes is recorded | Only Unit 1's pictures are listed. The scenes are redrawn from angles read out of the owner's Unit 2 pictures | art-audio-director: add a row for `../lessons/4-1-U2.json`: 100 questions, 88 scenes, no pictures shipped, author to be confirmed | POLICY.md, provenance |
| S-11 | Minor; decide before publishing | Compare with published games | Distinct from existing games | [Alien Angles](https://www.mathplayground.com/alienangles.html) (Math Playground) also has the player set a launcher's angle to rescue friendly aliens; its page mentions no sling or pirates. [Angry Birds Space](https://angrybirds.fandom.com/wiki/Angry_Birds_Space) also has straight shots in space, and pigs in bubbles | Owner: do not mention Angry Birds in the game or its description. Have the likeness checked with S-03 before publishing | POLICY.md, original names and assets |

## Limits
- Likeness and the name "Captain Grumpy" rest on viewing this game's screens, two web pages and one search, not legal clearance.
- Law was not checked again and no hosting was tested. If the file is opened through a website, that host's logs are not covered.
- Chromium only. Sounds were not heard. Korean wording was read for tone, not by a native speaker.
- Units 3 to 6 and the other seven angle lessons are not in this build.

Next: learning-analyst. S-10 with the next change. The owner has accepted no risk.

---

**Previous build `4a751db5bdb6...`: PASS for private use by the owner and the owner's daughter.** Not cleared for publishing: S-03 and the publishing checks are still open. The first review, of build `98281025cf7b...`, is kept below; its open statuses are replaced by the recheck.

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
