# Game status
Stage: PLANNING (awaiting owner decision)
Game slug: piano-parade
Owner request (2026-12-23): "I wanted it to be similar to guitar hero. Where the keys play with drop down notes but there should be background music accompanying the song so that the music sounds like the original song. Currently, when I play i have no clue as to what song I'm playing" and "The piano game is by far the weakest. It doesn't do what I wanted."
Current assignment: game-director (brief proposed)
Build fingerprint: NOT BUILT

## Inputs and dependency hashes
Listed in brief.md. brief.md SHA-256: 1664ff24e764c7fa075123c88b4bf78d3e242a730bd04828d351f6ca15b486dc

## Completed outputs and next actions
- Done: brief.md and song-list.md (proposals).
- Next: owner go-ahead, then learning-designer, game-designer, content-writer, art-audio-director, accessibility design review, developer (Canon, Für Elise, Flight of the Bumblebee first).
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
| PP-1 | Blocker | Owner | OPEN | Go-ahead on brief.md |
| PP-2 | Major | Owner | PARTLY SETTLED | Owner wants about 50 traditional and classical songs. Still to confirm: whether the new game may replace the old one before it reaches 50 |
| PP-3 | Major | Game Designer | OPEN | Wide-range songs on a 390px phone: key size against true tune shape |

## Owner playtest and release approval
Playtest: NOT RUN
Approval: NOT GIVEN
Exact owner decision, date, build fingerprint and scope: none
Publication destination and separate authorization: none
