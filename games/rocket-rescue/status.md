# Game status
Stage: PLANNING
Game slug: rocket-rescue
Owner request (Dan, 2026-12-25): "Can you come up with an idea for a fun interactive exciting math game?" Then, on the Rocket Rescue idea: "Yes create a sample, later I will provide the content. However, this game should be large enough to cover multiple topics in math from elementary to high school. Or would you suggest creating different games for each math subject/year?"
Current assignment: learning-designer
Build fingerprint: NOT BUILT

## Inputs and dependency hashes
| File | SHA-256 |
|---|---|
| CLAUDE.md | 63511363d4679ed6fe799ace9ba1e430e16561b13ddaaee109dc792546b4180d |
| studio/POLICY.md | a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47 |
| studio/TEAM.md | 46f0d29a17760d2de987f3232e2a7990e0e9244bed184457a8fcccba69641805 |
| brief.md | d01b8d04f97b5473a224e5432be435a2ae0da00128d0ba617d6c45f842166315 |

## Completed outputs and next actions
Done: brief.md, status.md. Every other file in this folder is still an unfilled template. Next, in order:
1. learning-designer: learning-spec.md. G1–G3 progressions, misconceptions, feedback evidence, transfer checks.
2. game-designer: design.md. Star map, both launch puzzles, octopus chain, base, combo, input alternatives, puzzle plug-in contract and content fields. Resolve the G3 two-point rule.
3. content-writer: content.json, copy.md. Labelled sample puzzles in the design's format (the template's quiz-style items do not fit as is), plus plain replacement instructions.
4. art-audio-director: art-spec.md, assets/, and studio/style-guide.md (none exists yet).
5. accessibility-reviewer: reviews/accessibility-design.md. Must pass before building.
6. game-developer: build/, README.md, tests/developer/, content validator.
7. qa-tester, accessibility-reviewer and safety-privacy-reviewer on the same frozen build, then learning-analyst; fixes and rechecks; owner playtest.

## Decisions and assumptions
| Date | Decision | Reason | Author/evidence |
|---|---|---|---|
| 2026-12-25 | DECIDED: make a sample; Dan supplies content later; must be able to cover many topics, elementary to high school | Owner request | Dan, quoted above |
| 2026-12-25 | ASSUMED: one game, shared star map, grade bands, a planet per topic, puzzle type changes by topic | Answers Dan's one-or-many question; recommended, awaiting his answer | Coordinating assistant; not owner-approved |
| 2026-12-25 | ASSUMED: Planet 1 about ages 6–8 with a no-reading path; Planet 2 about 13–16 | Only "elementary to high school" is known | Coordinating assistant; not owner-approved |
| 2026-12-25 | ASSUMED: sample topics are sums to 20 and y = mx + b | Shows both ends of the range | Coordinating assistant; not owner-approved |
| 2026-12-25 | ASSUMED: combo rewards first-try accuracy; meteors decorative; no timer | Policy: no time pressure. Changes the offered "quick rescues" | Coordinating assistant; not owner-approved |
| 2026-12-25 | ASSUMED: English only, no two-player | Not requested | Coordinating assistant |
| 2026-12-25 | SCOPE: separate from MathQuest; no homepage link; no live publishing; private owner preview only | Sample stage | Coordinating assistant |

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
| D-01 | Major | game-designer | OPEN | G3: one point does not determine both m and b; see brief.md |
| D-02 | Minor | Dan | OPEN, not blocking | Confirm one shared game, ages and future topics |

## Owner playtest and release approval
Playtest: NOT RUN
Approval: NOT GIVEN
Exact owner decision, date, build fingerprint and scope: none
Publication destination and separate authorization: none
