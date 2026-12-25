# Safety, privacy, content and licence review: Piano Parade (band version)

**Verdict: NEEDS LEGAL REVIEW before publishing** (second recheck, 2026-12-25). PB-SP-10, 11 and 12 are fixed. No Blocker or Major defect is open in the games or the publishing steps. Publishing still waits for the owner's decision on one unclear Cloudflare sentence (PB-SP-01). The live site is untested, so this is not a finding that the hosting is safe.

Reviewer: Safety Privacy Reviewer. Not a lawyer; not legal advice.

## Second recheck, 2026-12-25
- Commit `ab2c9530c9034a8addb5ffddccd2b97ab50e71a2`. Homepage dist aggregate SHA-256 `b1b93793626c23f95ebc11abbc7606103de34f6954383d1c20dc915dd05d7cb4`, 427 files, recomputed before and after testing.
- PUBLISHING.md SHA-256 `5c8058bd651536f2bd3ebcfb581bc52253bbc39d5ad7d91834252b070a787837`; status.md `722cc3b322dce7fbf1f4693132a02729262f85c49deeb7801440f29a36876afc`. POLICY.md, song-list.md and samples/README.md are unchanged from the table below.
- Scope: PB-SP-10, 11 and 12, plus the changes to game files since `78844fd`. Other findings and the law were not reviewed again.
- Tests, in Chromium on a local server: `runtime.cjs` 12 of 12 passed. `bundle.cjs` 20 of 21 passed; the failure is PB-SP-13. Three checks were added to `bundle.cjs`: Word Garden's saved game, and an open tab of each of the two newly covered games.

| ID | Severity | Status | Evidence |
|---|---|---|---|
| 10 | Major | **Verified** | The homepage reset clears Story Builder words, and Word Garden's saved game and remember choice. The message covers all 7 games, and the login locks. An open Story Builder tab does not bring the words back |
| 11 | Major | **Verified** | All eight Next student checks pass, including the older `/piano/` page |
| 12 | Major | **Verified** | Automatic releases and previews are turned off in step 7, with the gap before it covered. The current terms are linked and the under-18 wording is quoted accurately. The Metrics tab, Bot Fight Mode and the privacy notice are all covered. Checked against Cloudflare's pages, read as stored copies dated 2026-12-23 and 2026-12-24 |
| 13 | Minor | **New, open** | See below |
| 14 | Minor | **New, open** | See below |
| 01 | Blocker | **Partly** | No decision is recorded in status.md. Needs Cloudflare's written answer, advice, or the owner's acceptance of this exact uncertainty |
| 08 | Minor | **Partly** | Not rechecked |
| 09 | Minor | **Open**, owner's choice | status.md still lists it as open |

### PB-SP-13, Minor: an open Word Garden tab saves the last child's game again
- Type: defect, reproduced.
- Steps: in Word Garden, turn on remembering and start practice. In a second tab, run the homepage Next student. Go back to the first tab and press a key, then reload.
- Expected: no saved game. Actual: "Resume saved game" is offered again. It holds answers and progress, but no name or typed free text.
- Minor because the homepage tells the teacher to close other game tabs first.
- Fix: have Word Garden watch for the `studio-next-student-v1` marker and run its own `nextStudent()`.
- Accept when: "an open Word Garden tab does not save the last game again" passes in `bundle.cjs`.

### PB-SP-14, Minor: a release publishes everything on `main`
- Type: gap in PUBLISHING.md, found by reading.
- With automatic releases off, other merges can collect on `main`. The next release publishes them too, even if the owner approved only one pull request.
- Fix: before step 2 of "Releasing a later version", list everything merged since the last live version and have the owner approve all of it.
- Accept when: the steps say this.

### New privacy problems in the game changes
None beyond PB-SP-13. The changes add no outside address, request type, cookie or tracker. One new saved item, `studio-next-student-v1`, is a plain counter of resets with no name, ID or time.

### Still untested
- The live Cloudflare site: requests, cookies, added scripts, logs and dashboard settings. This can only be checked after the owner approves publishing. Do not share the address until it is done.
- Safari, Firefox, and real phones and tablets.
- Full play-throughs of the six other games.

### Owner decisions
PB-SP-01, PB-SP-09, the privacy notice, and making the old ChatGPT sites private.

Next owner: Game Director, to record this in status.md and assign PB-SP-13 and 14. Any change to the build needs a recheck.

## History
| Date | Build | Verdict |
|---|---|---|
| 2026-12-25, first review | `240aea1`, aggregate `2ad07e08...` | FAIL: findings 01 to 09 |
| 2026-12-25, first recheck | `78844fd`, aggregate `8ac4175f...` | FAIL: 10, 11 and 12 new. Closed: 02 to 07 |
| 2026-12-25, second recheck | `ab2c953`, aggregate `b1b93793...` | NEEDS LEGAL REVIEW: 13 and 14 new, Minor. Closed: 10, 11, 12 |

---

# First recheck, 2026-12-25 (kept as written)

The section above replaces its verdict and the status of findings 10 to 12. Its details on PB-SP-01 still apply.

- Commit `78844fd`. Homepage dist aggregate SHA-256 `8ac4175fcd4c5a67dcd9ff9822215cc3691215e67021d72d0c2b3aa15017c84c`, 427 files, recomputed with the method in `studio/check_games.py`. It matches the fingerprint supplied, and the build was unchanged by testing.
- Owner decisions, 2026-12-25, as relayed by the coordinating assistant: "Move to Cloudflare Pages" and "Take out all four".

| Input | SHA-256 |
|---|---|
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |
| PUBLISHING.md | 32a760cad525a23b984b1b6bb8b3ebda6896e58e79587d80eed81ccf5c49fbc6 |
| status.md | 7a6ce9fe014a680557ccee03329b0b3cdf9f440e31762b5c5e0af5acfd581507 |
| song-list.md | fd92d807f283ec1d24b20279f1252fdc16d7b2b97c323c9ea699ae8410caf57a |
| samples/README.md | 755f312ca06508800ca61757901e036e6f355156b7a9fa8787c3ba27ac4a909b |

### Status of each finding
| ID | Status | Evidence |
|---|---|---|
| 01 | **Partly** | Cloudflare's current terms contain no ban on children's sites. One sentence in its privacy policy is unclear, and the live site is untested. See below |
| 02 | **Verified** | Both languages name flcellogrl, the pack, CC BY 4.0, VSCO 2 (CC0), tonejs-instruments, CC BY 3.0 and the changes. Addresses are written out, which meets [CC BY 4.0 section 3(a)](https://creativecommons.org/licenses/by/4.0/legalcode.en). `samples/README.md` agrees. Only two sounds in the cello pack had their licence checked |
| 03 | **Verified** for the piano game and homepage | Next student now locks the login, and opening Settings no longer extends it. The same fault is in other games: PB-SP-11 |
| 04 | **Verified** by removal | Neither song is in `piano-band/` or the older `piano/` |
| 05 | **Verified** by removal | Same check |
| 06 | **Verified** | Cleared scores stay cleared when another open tab saves |
| 07 | **Verified** | Licence addresses are plain text. The homepage and all seven games have no outside links in the pages as first opened |
| 08 | **Partly** (Minor) | All 86 songs are listed with composer and death year, there is an EU and UK test, and Happy Birthday's credit is fixed. Still missing: first-publication years, and a melody source for the songs that were in the game before 2026-12-24 |
| 09 | **Still open** (owner's choice) | The three titles are unchanged and no decision is recorded |

### PB-SP-01: Cloudflare's terms
Read 2026-12-25 through a page-reading tool, from stored copies dated 2026-12-23 and 2026-12-24.

| Document | What it says |
|---|---|
| [Self-Serve Subscription Agreement](https://www.cloudflare.com/terms/), in force now | No rule on children, minors or age. Acceptable use (2.7) bars unlawful, infringing, malicious and phishing use. Section 2.5.3 lets Cloudflare add cookies or scripts. Section 8 lets it suspend service at any time, for any reason |
| [Next version](https://www.cloudflare.com/terms-update/), effective 2027-01-15 | No rule on children or age found |
| [Developer Platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/), updated 2026-12-14 | Cover Pages and allow hosting content. No rule on children's sites. A `pages.dev` name can be changed, usually with a week's notice |
| [Privacy policy](https://www.cloudflare.com/privacypolicy/), effective 2025-11-04 | "Cloudflare's Websites and Services are not intended for, nor designed to attract, individuals under the age of eighteen." A new version starts 2027-01-15 |
| [Data processing terms](https://www.cloudflare.com/cloudflare-customer-dpa/), version 6.4 | The customer, here the owner, is the controller. Cloudflare is the processor. Logs can include visitors' IP addresses. Nothing specific to children |

- **Reading:** nothing found bars or limits a public children's games site. The privacy policy sentence appears to describe Cloudflare's own customers, not visitors to a customer's site, but it does not say so.
- **To close:** get a written answer from Cloudflare support, or have the owner accept this exact uncertainty in status.md. Then complete the live check.

## New findings

### PB-SP-10, Major: the homepage reset leaves the last child's story words
- Type: defect, reproduced. It is in the homepage, not the piano game.
- Steps: type a word in Silly Story Builder. On the homepage, log in, press "Next student for all games on this page" and confirm. Open Story Builder.
- Expected: the word is gone. Actual: the next child sees it. These are typed words, so they can include a name.
- The result says "Student progress was cleared for all 5 games on this page", but the page has seven. A note below it does say Word Garden and Story Builder keep their progress. By code reading, a Word Garden game saved with "Remember my game" also stays.
- This was unavoidable when those games were separate sites. They now share storage, so the homepage can clear them.
- Fix: add both games to `student-reset.js`. For Story Builder, use its own clear method, which raises the `generation` number so that an open tab cannot restore the words. Clear Word Garden's saved game and its remember choice. Correct the messages.
- Accept when: the story words check in `bundle.cjs` passes, a matching Word Garden check passes, and the message covers all seven games.

### PB-SP-11, Major: five games leave the shared teacher login open after Next student
- Type: defect, reproduced in Mystery Rescue, Little Letter Catcher, MathQuest, Sentence Bridge and the older `/piano/` page.
- Steps: log in, run Next student in the game, then open the homepage teacher panel. Expected: a login. Actual: the panel opens. One login covers every game in that tab, so all teacher areas are open for up to 20 idle minutes.
- Letter Catcher and Sentence Bridge remind the teacher to lock. That relies on the teacher remembering.
- Fix: lock the login when Next student succeeds, as Word Garden, Story Builder and the piano game do. Consider leaving `/piano/` out of the new site, since the new address has no old links.
- Accept when: all eight Next student checks in `bundle.cjs` pass, or seven if `/piano/` is removed.

### PB-SP-12, Major: PUBLISHING.md skips two safeguards
- Type: defect in the instructions.
- **Automatic release:** the steps leave every merge into `main` going live by itself. POLICY.md requires the owner's approval for each publication. [Cloudflare's branch controls](https://developers.cloudflare.com/pages/configuration/branch-build-controls/) can turn this off. Make that a required setup step, with a short way to release on purpose.
- **Preview gap:** previews are turned off in step 7, after the first deployment in step 6. [Previews are public by default](https://developers.cloudflare.com/pages/configuration/preview-deployments/), though marked not to be indexed. Tell the owner not to push to any branch until step 7 is saved, then to delete any preview that was made.
- **Terms link:** it cites the agreement that starts 2027-01-15. Cite the current one, and mention the under-18 sentence.
- **Analytics:** it is [opt-in for Pages](https://developers.cloudflare.com/web-analytics/get-started/) and found under the project's Metrics tab. Leaving it off is right; name the place.
- **Cookies:** add "leave Bot Fight Mode off". It can set a [`__cf_bm` cookie](https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/).
- **Privacy notice:** decide on it before the site goes live, not after.
- The rest is sound: no payment card, access to one repository only, no child or school name in the address, and no claim that the site collects no data.

## Shared address and storage
- **Key clashes:** none found. Word Garden uses `little-word-garden-*` and Story Builder uses `silly-*`. No other game writes those keys.
- **Shared on purpose:** the teacher login record and session. One login now also covers Word Garden and Story Builder.
- **Privacy effect:** any page at this address can read every game's saved data. That includes story drafts and Letter Catcher's teacher pictures and recordings. All pages are the studio's own files, so nothing leaves the device, but any script added later could read it all.
- **Old sites:** no page links to them. All eight pages requested only the local address and set no cookies.
- **Read-aloud:** the shared speech file allows only voices the browser marks as on-device.

## Test honesty
The developer's change to `runtime.cjs` is honest. Each result is recorded before the script logs in again, and the login step is needed to reach the later checks. As a control, the changed script was run on the old build (`240aea1`): the same five checks failed. On the new build it passes 12 of 12. The review did not have the earlier script to compare line by line, because it was first committed with the fixes.

`bundle.cjs` is new. Results are in `bundle-results.json`. It starts the teacher login through the shared login code instead of typing it, then uses each game's own Next student step.

## Untested after the recheck
| Item | What would settle it |
|---|---|
| Live Cloudflare site: cookies, added scripts, log retention, and whether [network error reports](https://developers.cloudflare.com/network-error-logging/) to `a.nel.cloudflare.com` apply to `pages.dev` | After the owner approves publishing, record all requests, response headers and cookies in a fresh browser |
| Safari, Firefox, phones and tablets | Repeat both scripts' steps there |
| Cloudflare dashboard labels and settings | The owner confirms them during setup |
| Links and requests deep inside the six other games | A play-through of each. Only their opening pages were recorded; a code search found no outside address except a plain-text source in Letter Catcher's word list notes |

## Only the owner can decide now
- PB-SP-01: ask Cloudflare about the under-18 sentence, or accept that exact uncertainty.
- PB-SP-09: keep, retitle or remove the three titles.
- Privacy notice: approve a short one for parents and teachers. Whether UK, EU or Korean law requires more is a question for a qualified adviser.
- The old ChatGPT sites: PUBLISHING.md keeps them until the new site works. If they are public now, the OpenAI rule in PB-SP-01 already applies to them. Consider making them private first. Their live state was not checked.

Next owner: Game Director, to record this in status.md and assign PB-SP-10, 11 and 12. Any change to the build needs a recheck.

---

# First review, 2026-12-25 (kept as written)

Everything below describes the older build. The recheck above replaces its verdict, counts and next steps. Its verdict was FAIL: the hosting terms, one incomplete sound credit, a teacher area that stayed open for the next child, and two tunes without a safe source.

## What was reviewed
- Build: `games/moons-game-corner/.sites-checkout/dist/piano-band/` and its card in `dist/index.html`.
- Aggregate SHA-256 of homepage dist, recomputed after testing and matching: `2ad07e087b5a49382f5ad7d0089d5509cbd4fb975c0c41111c8ff7442dfe8f60`. Git HEAD `240aea193699c108b0493547c31f174d5a04f2bf`.
- Per-file hashes: `tests/safety-privacy/results.json`.

| Input | SHA-256 |
|---|---|
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |
| status.md | 7a6ce9fe014a680557ccee03329b0b3cdf9f440e31762b5c5e0af5acfd581507 |
| brief.md | bb6225b96eba4d25846f480fa419206cd2941117b9d8c3c6b8624662cb243632 |
| design.md | 3c56fb809dcd17c68d0e328e1d4631ee1e1fb364ae7b53f4d9f3e35f1533a396 |
| song-list.md | ec37b6211e90f486cbe074b7f0c29cf8eb27c6d3797b648ba6953f3b8e57d208 |
| samples/README.md | 5569cebfef3d3caaaeee8a0c43f0be2cac312d151609209086c283710e5d0d56 |

The brief.md hash recorded in status.md (`1664ff24...`) does not match the current file. The Game Director should refresh it.

Assumed jurisdictions: United States, UK, EU and South Korea, because the owner is in South Korea and the site is public. Audience: about ages 5 to 8.

## Findings

### PB-SP-01, Blocker: the host's terms do not allow a public site for under-13s
- **Recheck status:** Partly.
- Type: release blocker outside the game code. It affects the whole public site, not only this game.
- Evidence: the [ChatGPT Sites terms](https://openai.com/policies/chatgpt-sites-terms/) (page dated 2026-12-21; stored copy of 2026-12-23, read 2026-12-25), section 2.5(d), bar sites that "target or be primarily designed for children under 13 or the applicable age of digital consent", unless the site is private and for personal, noncommercial use. This game is for ages 5 to 8 and `.openai/hosting.json` points to that host. The wording came through a page-reading tool, so the owner should read section 2.5 directly.
- Fix: do one of these: move the site to a host that allows children's sites, get written permission from OpenAI, or make the site private within the stated exception.
- Accept when: the chosen route is recorded in status.md with the permission or the new host's terms. The owner can accept the risk, but that does not make the use allowed.

### PB-SP-02, Major: the cello credit leaves out the performer and the source
- **Recheck status:** Verified.
- Type: defect.
- Evidence: `credits.html` credits cello, violin and harp only to "tonejs-instruments sample library", CC BY 3.0, with no link. That library's own [source list](https://raw.githubusercontent.com/nbrosowsky/tonejs-instruments/master/sample-source-info.txt) says the cello is Freesound pack 12408 by **flcellogrl**, "real cello notes". Two sounds from that pack ([195279](https://freesound.org/people/flcellogrl/sounds/195279/downloaders/), [195284](https://freesound.org/people/flcellogrl/sounds/195284/)) show **CC BY 4.0**. CC BY needs the author, licence and changes, and a link to the source where reasonable ([Creative Commons guidance](https://wiki.creativecommons.org/Best_practices_for_attribution)).
- Fix, in both languages: "Cello: 'real cello notes' by flcellogrl, freesound.org, CC BY 4.0. Violin and harp: VSCO 2 Community Edition by Versilian Studios, CC0. All three edited by tonejs-instruments (github.com/nbrosowsky/tonejs-instruments), CC BY 3.0." Keep the existing "Changes" line. Update `samples/README.md` too.
- Accept when: both language versions show this and the licence addresses are correct.

### PB-SP-03, Major: the teacher area stays open for the next child
- **Recheck status:** Verified for the piano game and homepage.
- Type: defect, reproduced. Shared login code, so other games on the site are probably affected; they were not tested here.
- Steps: log in as teacher, press Next student, confirm, close Settings. Open Settings again and press Change language.
- Expected: the login is asked for again. Actual: the language switch opens with no login. The homepage teacher panel also opens with no login.
- The 20-minute limit is also extended each time anyone opens Settings, because `syncLock()` in `teacher.js` calls `isUnlocked()`, which restarts the timer in `teacher-auth.js`.
- Fix: lock the teacher area when Next student finishes, and add a check that reads the state without restarting the timer.
- Accept when: the three matching checks in `tests/safety-privacy/runtime.cjs` pass.

### PB-SP-04, Major: two tunes have no confirmed free source
- **Recheck status:** Verified by removal.
- Type: rights evidence missing. This is not proof of infringement.
- **We Wish You a Merry Christmas** (credited "Traditional"): the [University of Bristol](https://bristol.ac.uk/news/2017/december/we-wish-merry-christmas.html) says Arthur Warrell's 1935 arrangement "is believed to be the first time the score was documented". [IMSLP](https://imslp.org/wiki/We_Wish_You_a_Merry_Christmas_(Warrell,_Arthur_Sydney)) says that arrangement is "probably still protected by copyright in the United States". A 1935 publication would run to the end of 2030 there. An older folk tune would be free, but only Warrell's own additions would be protected, and nobody has separated the two. Warrell died in 1939, so the EU, UK and Korea look clear.
- **Lavender's Blue** (credited "Traditional", marked `unsure` in `tunes.js`): the words date from the 1670s, but a hit version was credited to Eliot Daniel in 1949 ([Wikipedia](https://en.wikipedia.org/wiki/Lavender%27s_Blue)). The game's notes have not been compared with an older printed tune. Walter Crane's *The Baby's Opera* (1877) is the place to look; it could not be opened here.
- Fix: match each melody, including the middle part of We Wish You, to a source printed before 1931 and record it. Otherwise remove the song.

### PB-SP-05, Major: Take Me Out to the Ball Game and St. Louis Blues are not clearly free in Germany
- **Recheck status:** Verified by removal.
- Type: needs legal review, or an owner decision to remove. The song list tested only the US and Korea; it has no EU or UK test.
- Both are free in the US (published 1908 and 1914). In most of the EU, a US work's protection ends when it ends in the US ([Directive 2006/116/EC, Article 7](https://www.legislation.gov.uk/eudr/2006/116/body/data.html)).
- Germany is the exception: a 2003 Frankfurt appeal court applied the full German term to a US work because of an 1892 treaty ([legal commentary](https://legalblogs.wolterskluwer.com/copyright-blog/do-most-us-authors-still-only-enjoy-a-copyright-term-of-life-plus-50-in-the-eu/?output=pdf)). The commentary calls the wider position uncertain.
- Life plus 70 years would then give: St. Louis Blues to the end of 2028 (Handy died 1958). Ball Game to the end of 2026 on its composer alone (Von Tilzer, 1956), or the end of 2029 if the [2011 rule for songs with words](https://www.legislation.gov.uk/eudr/2011/77/article/1) counts the lyricist (Norworth died 1959). Not showing the lyrics may not avoid that rule.
- Fix: get qualified advice, remove both until those dates, or have the owner accept this exact risk.

### PB-SP-06, Minor: another open tab can bring cleared scores back
- **Recheck status:** Verified.
- Type: defect, reproduced. Finish a song in tab A, clear with Next student on the homepage in tab B, then change the speed in tab A. The old score returns.
- The homepage warns about this; the game's own Next student message does not.
- Fix: listen for the browser's `storage` event and drop the scores held in memory, or re-read scores before saving.

### PB-SP-07, Minor: children can reach an outside website without a grown-up check
- **Recheck status:** Verified.
- Type: defect. Settings, Sound credits, then the CC BY links open creativecommons.org. The studio's review role requires a parent gate for outside links.
- Fix: show the licence address as plain text, or put the links behind the teacher login.
- The homepage cards for Little Word Garden and Silly Story Builder also open other websites. They belong to the homepage review.

### PB-SP-08, Minor: song records and credits are out of date
- **Recheck status:** Partly.
- `song-list.md` still opens with a proposed list. It includes Arirang and Greensleeves, which are not in the build, and never lists the 90 songs that are. It states no EU or UK test.
- Happy Birthday is credited "Traditional", while the credits page says "Each song names its composer". The tune is usually credited to Patty and Mildred Hill, 1893, though that is disputed ([Wikipedia](https://en.wikipedia.org/wiki/Happy_Birthday_to_You)).
- Fix: list all 90 with composer, death year, first publication and source. Credit Happy Birthday as "attributed to Patty and Mildred Hill".

### PB-SP-09, Minor, owner's choice: a few titles may not suit a classroom of 5 to 8s
- **Recheck status:** Still open, owner's choice.
- "Drunken Sailor" (Korean: 술 취한 뱃사람) shows a drinking title. "Oh! Susanna" and "Camptown Races" come from minstrel shows, and their original words are racist. The game shows no lyrics.
- Options: keep them, retitle the first "What Shall We Do with the Sailor", or remove them.

## Checks that passed
Run in Chromium on a local server; script and output are in `tests/safety-privacy/`. Totals: 7 passed, 5 failed (three for PB-SP-03, one each for 06 and 07).
- **Network:** every request stayed on the same local address, all were GET, and none carried a body or a query string. No sockets, cookies or service workers. The homepage loaded no outside files.
- **Storage before play:** nothing.
- **Storage after play:** one key, `moon-piano-parade-v1`, holding best scores and settings. No name, ID or date.
- **Teacher login:** `studio-teacher-auth-v1` holds the teacher ID in readable form, a salted PBKDF2 hash (120,000 rounds) and a failed-try count. The password is not readable. `studio-teacher-session-v1` holds an expiry time. The setup text tells teachers not to use a child's name.
- **Search box:** typed text is not saved, sent or put in the address.
- **Next student:** clears best scores and keeps settings.
- **Pressure:** no ads, purchases, streaks, countdown to lose, or shaming. Missed notes never end a song. Messages are mild.
- **On-device claim:** "Settings and best scores stay on this device" is true of the game code. It must not be widened to the whole site until the host is checked.

## Sound files
| Files | Origin | Licence | State |
|---|---|---|---|
| 14 piano | Salamander Grand Piano V3, Alexander Holm, through npm `@audio-samples` 1.0.5 | CC BY 3.0 (package README) | Credit complete |
| 4 cello | flcellogrl, "real cello notes", through tonejs-instruments | CC BY 4.0 at source; CC BY 3.0 on the library | **Incomplete, PB-SP-02** |
| 5 violin, 4 harp | VSCO 2 Community Edition, through tonejs-instruments | [CC0](https://versilian-studios.com/vsco-community/) at source; CC BY 3.0 on the library | Library named, no link |

The origin of each file rests on the project's records and the library's source list. The 27 files were not matched by sound to the originals. There are no image files; pictures are emoji drawn by the device.

## All 90 songs (PP-6)
Death years marked * were looked up on 2026-12-25 or appear in song-list.md. The rest are this reviewer's general knowledge.

| Songs | US | EU and UK | South Korea |
|---|---|---|---|
| 17 practice tunes | Recorded as written for this site; no contrary evidence found | Same | Same |
| Pachelbel (2, with the chord version), Vivaldi (2), Bach (2), Petzold, Handel, Haydn, Mozart (2), Beethoven (5, with the chord version), Rossini, Chopin, Mendelssohn | Clear | Clear | Clear |
| Liszt (2), Wagner, Bizet (2), Offenbach, Verdi, Brahms (2), Tchaikovsky (2), Johann Strauss II, Dvořák, Grieg (2), Rimsky-Korsakov 1908 | Clear | Clear | Clear |
| Debussy 1918, Saint-Saëns 1921, Satie 1925, Elgar 1934 | Clear | Clear | Clear |
| Joplin 1917*, Villoldo 1919*, Gershwin 1937* (Rhapsody, 1924*) | Clear | Clear. Ferde Grofé's orchestration of Rhapsody is later and must not be copied | Clear |
| Foster (2), Pierpont, Gruber, James Murray | Clear | Clear | Clear |
| Happy Birthday (1893*, Patty Hill 1946*) | Clear | Clear since 2017* | Clear |
| 21 other traditional tunes | No problem found | No problem found | No problem found |
| We Wish You a Merry Christmas, Lavender's Blue | **PB-SP-04** | Merry Christmas looks clear; Lavender's Blue unproven | Same as EU |
| Take Me Out to the Ball Game, St. Louis Blues | Clear | **PB-SP-05** (Germany) | Clear |

- **South Korea:** life plus 70 applies from 2013-07-01 and does not revive works that had already expired ([easylaw.go.kr](https://www.easylaw.go.kr/CSA/template/hwp/csm/695/3-2-1-11/parsed/content.view.html)). The song list's test, composer died before 1963, is sound.
- **Famous modern versions:** Jesu, Joy is widely known from Myra Hess's 1926 piano version, which would still be protected in the EU and UK. The game says it used Bach's melody with its own band part. Do not copy Hess's piano writing in later edits. Canon uses its own simple band part.
- **Titles and words:** no lyrics appear. Song titles alone are not normally protected by copyright.
- **Copied notes:** 13 tunes came from the MuseTrainer library, which calls itself public domain. That is the library's claim; each file's uploader was not checked.

## Law checked
| Source | Result for this game |
|---|---|
| [FTC COPPA Rule amendments, 90 FR 16918](https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm) | In force 2025-06-23; general compliance date 2026-04-22, already passed. The game code collects no personal information. Host logs remain open |
| [ICO Children's Code](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-code/) | Covers online services likely to be accessed by children, including games. The game fits its low-data approach. Any 2025-26 revision could not be confirmed |
| EU GDPR | No personal data handled by the game code. Host processing remains open. No separate EU guidance page was opened |
| [Korea PIPA, Article 22-2](https://elaw.klri.re.kr/eng_service/lawViewContent.do?hseq=75275) | Parent or guardian consent is needed when consent is used to process data of children under 14. The game asks for none |

All read 2026-12-25, several as stored copies up to a few weeks old.

## Untested
| Item | What would settle it |
|---|---|
| ChatGPT Sites hosting: IP address logs, cookies, added scripts, analytics, how long logs are kept | On the live address, record all requests and cookies in a fresh browser. Get OpenAI's written statement on visitor logs, retention and its role. Then decide on a privacy notice. The homepage has none; the Sites terms require one where the law does |
| Browsers other than Chromium, and real phones or tablets | Repeat `runtime.cjs` steps in Safari and Firefox |
| Next student inside other games | Repeat the PB-SP-03 steps in each |
| Pre-1931 printed sources for the 24 traditional tunes | A named source for each, starting with PB-SP-04 |

## Only the owner can decide
- PB-SP-01: which hosting route to take.
- PB-SP-05: remove, get advice, or accept the exact risk.
- PB-SP-09: keep, retitle or remove.

Next owner: Game Director, to record these in status.md and assign PB-SP-02, 03, 06, 07 and 08 to the builder and PB-SP-04 to Content/Music. Any change to the build needs a recheck.
