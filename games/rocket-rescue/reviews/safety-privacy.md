PASS

**Scope of this PASS: a private owner preview of the frozen build with its shipped sample content.** For public release the verdict is **FAIL** until S-01 and S-02 are fixed and rechecked, and the release checks below are done. Fix S-02 before loading a content file from anyone else.

# Safety Privacy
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
