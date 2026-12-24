# Game status
Stage: BUILDING (first playable, awaiting owner playtest; not release-ready)
Game slug: piano-parade
Owner request (2026-12-23): "I wanted it to be similar to guitar hero. Where the keys play with drop down notes but there should be background music accompanying the song so that the music sounds like the original song. Currently, when I play i have no clue as to what song I'm playing" and "The piano game is by far the weakest. It doesn't do what I wanted."
Current assignment: owner listens and plays; then tune corrections
Build: games/moons-game-corner/.sites-checkout/dist/piano-band/. Homepage dist aggregate SHA-256: c72ab046139103754906ff2ab2983e89dd5723b8e67c0e2986a706d47b856c04

## Inputs and dependency hashes
Listed in brief.md. brief.md SHA-256: 1664ff24e764c7fa075123c88b4bf78d3e242a730bd04828d351f6ca15b486dc

## Completed outputs and next actions
- Done: brief.md and song-list.md (proposals).
- Done 2026-12-24: design.md, playable build with 90 songs and a Korean mode, automatic tests (131/131), browser tests (19/19, Chromium), CHATGPT_HANDOFF.md. Results: implementation/2026-12-24-piano/.
- Not done: accessibility design review before building (skipped), every independent review, score checks, real devices.
- Next: the numbered steps in CHATGPT_HANDOFF.md.
- The existing game in games/moons-game-corner/.sites-checkout/dist/piano/ is unchanged and stays live.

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
| 2026-12-24 | DECIDED (reversible): build beside the first game and leave the homepage link alone until the owner has played it | Safe comparison | Coordinating assistant |
| 2026-12-23 | PROPOSED: Easy/Medium/Full note sets, game plays the rest | Fast pieces stay recognizable | Coordinating assistant; not owner-approved |
| 2026-12-23 | ASSUMED: ages about 5-8 | Studio-wide audience note | CLAUDE_HANDOFF.md |

## Review coverage
| Review | Verdict | Build fingerprint | Evidence/limitations |
|---|---|---|---|
| QA | NOT RUN | — | — |
| Accessibility design | NOT RUN | — | — |
| Accessibility build | NOT RUN | — | — |
| Safety/privacy | NOT RUN | — | — |
| Learning effectiveness | NOT RUN | — | — |

## Open issues and accepted exceptions
| ID | Severity | Owner | State | Evidence or exact owner acceptance/reason/scope |
|---|---|---|---|---|
| PP-1 | Blocker | Owner | CLOSED | Owner asked for the build on 2026-12-24 |
| PP-2 | Major | Owner | PARTLY SETTLED | All 60 songs are in the new game. Still to decide: replace the first game on the homepage |
| PP-3 | Major | Accessibility Reviewer | OPEN | Easy shows 8 white keys; Hard up to 11 (about 31px on a 360px phone). Needs review |
| PP-4 | Major | Content/Music | OPEN | Some new tunes were read from written music (song-list.md). The first 61 songs have not been checked against scores |
| PP-5 | Minor | Owner | OPEN | Korean wording needs a Korean reader |
| PP-6 | Major | Safety/Privacy | OPEN | Song rights checked by the assistant only (song-list.md); no independent review |

## Owner playtest and release approval
Playtest: NOT RUN
Approval: NOT GIVEN
Exact owner decision, date, build fingerprint and scope: none
Publication destination and separate authorization: none
