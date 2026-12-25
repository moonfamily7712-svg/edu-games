# Game status
Stage: REVIEWED AND FIXED 2026-12-25; awaiting owner decisions. Not release-ready: coverage below is untested
Game slug: piano-parade
Owner request (2026-12-23): "I wanted it to be similar to guitar hero. Where the keys play with drop down notes but there should be background music accompanying the song so that the music sounds like the original song. Currently, when I play i have no clue as to what song I'm playing" and "The piano game is by far the weakest. It doesn't do what I wanted."
Current assignment: owner merges the fixes, then has the untested coverage done or accepts it
Build: games/moons-game-corner/.sites-checkout/dist/piano-band/. Homepage dist aggregate SHA-256: a97a7372424c39608b53917082267d472c4a2fe50d04318752f591a17b252071

## Inputs and dependency hashes
Listed in brief.md. brief.md SHA-256: bb6225b96eba4d25846f480fa419206cd2941117b9d8c3c6b8624662cb243632

## Completed outputs and next actions
- Done: brief.md and song-list.md (proposals).
- Done 2026-12-24: design.md, playable build with 90 songs and a Korean mode, automatic tests (131/131), browser tests (19/19, Chromium), CHATGPT_HANDOFF.md. Results: implementation/2026-12-24-piano/.
- Done 2026-12-25: the homepage piano card opens this game. Studio checks 132/132 (implementation/2026-12-25-homepage-switch-checks.json); browser checks 20/20, Chromium, including the homepage card at phone and desktop widths. Not published.
- Done 2026-12-25: four independent reviews, fixes, second reviews, more fixes. Studio checks 148/148 (implementation/2026-12-25-piano-review-fixes-checks.json), browser checks 20/20 (Chromium). Not published.
- Not done: accessibility design review before building (skipped), printed-score checks, real devices, Safari, Firefox, screen readers, children, a Korean reader.
- There is no content.json or copy.md. tunes.js and songs.js hold the music and text.js holds all wording.
- The first game in games/moons-game-corner/.sites-checkout/dist/piano/ is kept for old links, without two of the removed songs.
- Next: the numbered steps in CHATGPT_HANDOFF.md.

## Decisions and assumptions
| Date | Decision | Reason | Author/evidence |
|---|---|---|---|
| 2026-12-23 | PROPOSED: rebuild music and play, keep the shell | Owner request above | Game Director; not owner-approved |
| 2026-12-23 | PROPOSED: quiet guide melody on by default | Tune stays recognizable when notes are missed | Game Director; not owner-approved |
| 2026-12-23 | DECIDED: "Traditional and classical music, such as canon and fur elise" | Song choice | Owner, project chat |
| 2026-12-23 | DECIDED: "I would like to have about 50 songs if possible" | Catalogue size | Owner, project chat |
| 2026-12-23 | DECIDED: "Make the third song flight of the bumblebees" | Third of the first three songs | Owner, project chat |
| 2026-12-24 (KST) | FEEDBACK: "With the band is way better", on the Canon sample. Accepts that sound direction; build decision still open | Owner listening check | Owner, project thread |
| 2026-12-24 (KST) | DECIDED: "can you make it sounds more like a piano. Right now it sounds like digital beeps". Use recorded instruments | Sound quality | Owner, project thread; new samples await their listening check |
| 2026-12-24 (KST) | DECIDED: "Can you update the code for the piano game here and run tests on it? Then provide a handoff for chatgpt". Go-ahead to build | Owner, project thread | Owner |
| 2026-12-24 (KST) | DECIDED: "Can you do all of the songs from the original list in the game as well". All 60 added | Owner, project thread | Owner |
| 2026-12-24 | DECIDED: "Can you also include different levels. Intermediate and hard mods". Levels renamed and made distinct for all 61 songs | Owner, project chat | Owner |
| 2026-12-24 | DECIDED: "Yes" to adding 13 famous folk, jazz and tango songs with three levels. 8 added; 5 left out, see song-list.md | Owner, project thread | Owner |
| 2026-12-25 (KST) | DECIDED: "All 22. Also, make Korean translations of the songs that can be switched in teacher mode." 21 added; Russian Dance left out, see song-list.md | Owner, project chat | Owner |
| 2026-12-25 (KST) | DECIDED: "So all English in English mode, and all Korean in Korean mode" | Buttons and instructions switch too | Owner, project chat |
| 2026-12-25 (KST) | DECIDED: "Yes" to "Before you publish, do you want me to switch the homepage to the new piano game and update the main ChatGPT handoff?" This does not approve publishing | Owner, project chat | Owner |
| 2026-12-25 | REQUEST: "Run the tests for the piano game", in answer to whether to run the required reviews before release | Owner, project chat | Owner |
| 2026-12-25 | DECIDED: "Move to Cloudflare Pages". Does not approve publishing | ChatGPT Sites terms do not allow public sites aimed at under-13s | Owner, decision card |
| 2026-12-25 | DECIDED: "Take out all four" (We Wish You a Merry Christmas, Lavender's Blue, Take Me Out to the Ball Game, St. Louis Blues). 86 songs remain | Rights or suitability, see song-list.md | Owner, decision card |
| 2026-12-25 | DECIDED: "Run the tests yourself." for the untested coverage. Done as far as a computer can; see PP-7 | Owner, project thread | Owner |
| 2026-12-25 | DECIDED: "Cloudflare is fine." Accepts PB-SP-01, Cloudflare's under-18 sentence | Owner, project thread | Owner |
| 2026-12-25 | DECIDED: "Keep if they are in the public domain otherwise get rid of them." All three are, so all three stay: Oh! Susanna ([1848](https://americanmusic.library.pitt.edu/content/oh-susanna)) and Camptown Races ([1850](https://en.wikisource.org/wiki/Camptown_Races)) by Stephen Foster, died 1864; Drunken Sailor, traditional, tune and words [noted on an 1839 voyage and printed in 1841](https://en.wikipedia.org/wiki/Drunken_Sailor) | Owner, project thread | Owner |
| 2026-12-25 | DECIDED: "Draft it" (privacy notice). Drafted as a document; not approved and not on the site yet | Owner, project thread | Owner |
| 2026-12-25 (reversible) | Next student locks the shared teacher login in every game | PB-SP-11 | Coordinating assistant |
| 2026-12-24 | SUPERSEDED 2026-12-25 (reversible): build beside the first game and leave the homepage link alone until the owner has played it | Safe comparison | Coordinating assistant |
| 2026-12-23 | PROPOSED: Easy/Medium/Full note sets, game plays the rest | Fast pieces stay recognizable | Coordinating assistant; not owner-approved |
| 2026-12-23 | ASSUMED: ages about 5-8 | Studio-wide audience note | CLAUDE_HANDOFF.md |

## Review coverage
| Review | Verdict | Build fingerprint | Evidence/limitations |
|---|---|---|---|
| QA | No Blocker or Major defect left; FAIL for untested coverage | 78844fd | reviews/qa.md. The Minor findings were fixed afterwards and pass its recheck script |
| Accessibility design | NOT RUN before building | — | Covered late by the build review |
| Accessibility build | No Blocker or Major defect left; FAIL for untested coverage | 78844fd | reviews/accessibility.md. The Minor findings were fixed afterwards |
| Safety/privacy | NEEDS LEGAL REVIEW (or the owner's acceptance) of Cloudflare's under-18 sentence, PB-SP-01. No Blocker or Major defect open | ab2c953 | reviews/safety-privacy.md. Minor PB-SP-13 (Word Garden tab) and 14 (release steps) fixed afterwards; its bundle.cjs passes 21/21. The reviewer has not rechecked them |
| Learning effectiveness | PASS for learning design; nothing measured with children | ab2c953 | reviews/learning-effectiveness.md. Polish PB-LA-07 (wording in design.md) fixed afterwards |

## Open issues and accepted exceptions
| ID | Severity | Owner | State | Evidence or exact owner acceptance/reason/scope |
|---|---|---|---|---|
| PP-1 | Blocker | Owner | CLOSED | Owner asked for the build on 2026-12-24 |
| PP-2 | Major | Owner | CLOSED | All 60 songs are in the new game, and the owner agreed on 2026-12-25 to switch the homepage to it |
| PP-3 | Major | Accessibility Reviewer | CLOSED, reviewed 2026-12-25 | Easy shows 8 white keys; Hard up to 11 (about 31px on a 360px phone). Needs review |
| PP-4 | Major | Content/Music | OPEN | Some new tunes were read from written music (song-list.md). The first 61 songs have not been checked against scores |
| PP-5 | Minor | Owner | OPEN | Korean wording needs a Korean reader |
| PP-6 | Major | Owner | CLOSED | Rights reviewed independently; four songs removed; the owner kept the last three on 2026-12-25 (PB-SP-09) |
| PP-7 | Major | Owner | OPEN | Tested 2026-12-25 by the assistant: Firefox 162; WebKitGTK 2.52.6 (Safari's engine family, on Linux); phone and tablet sizes; the Orca screen reader in Firefox, English and Korean. Still untested: real phones and tablets, Safari itself, VoiceOver, TalkBack and NVDA, children, the live host. Have it done or accept it in words |
| PP-10 | Minor | Game Developer | OPEN | With Orca, letter keys play only after its focus mode is turned on (Orca key + A). Tab and Enter on the piano keys work without it. Settings now says so. The play area is now marked as an application and each key states its letter |
| PP-9 | Major | Owner | CLOSED | Owner accepted Cloudflare on 2026-12-25: "Cloudflare is fine." |
| PP-8 | Major | Owner | OPEN | Privacy notice drafted 2026-12-25. Needs a public contact email and approval, then a page on the site |

## Owner playtest and release approval
Playtest: NOT RUN
Approval: NOT GIVEN
Exact owner decision, date, build fingerprint and scope: none
Publication destination and separate authorization: none
