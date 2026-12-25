# Learning effectiveness: Rocket Rescue

**REVISE**

Reviewer: learning-analyst, 2026-12-25. Main scope: Lesson 7 (큰 수의 크기 비교), for one child learning it now. Planet Bobbin and Planet Slantara: brief check.
Build fingerprint: `4a751db5bdb6d04ff4200dc38a08bba8dda933d6b601df286c33a9eb0b07a215` (MATCH at the start and end).

There are no Blockers. Guessing pays little, and missed skills come back. Two Major gaps remain: after an answer, the game often does not show *why* a number is greater (LE-01), and the parent's record is hard to reach and mixes hints with mistakes (LE-02).

**Real learning gains and real enjoyment are unknown. No child has played this build. All players below are simulated scenarios, not child evidence.**

Inputs (SHA-256):
| File | Hash |
|---|---|
| learning-spec.md | 287c5a30cf1be5eae0071f9839686db27f6fb2fd4e655d00ddf8fecc2620883d |
| design.md | 2be9984e83e115e408e7dc094de262b7cc4d4d26be313435fb03d939f7200e14 |
| design-lessons.md | 29981ed07faa3d797e3b320edfd39b7862fa49aadf6c2de2c7c3869ecb353bbf |
| content.json | 74dc767ebeeafa152de8816157b0de5da90a2d5b82b5fa24d098a6104676b966 |
| content.ko.json | 1d0bb46c1e6c5f570442406a6b2851a8d7e715ca7e81edff0fcaa39bef6035e0 |
| lessons/4-1-U1.json | 95992aeee247298403572d750ecd45ca053273229765c2ddf3694bccaecf4152 |
| fixes.md | 73897d4008994791ed6fc26d687ff7665be394e1a003d1fca05282eb50e133d6 |
| README.md | a6e53d29c533ec7fc3babe0dff363bfbf0629796fa4252a656007510f7c93a0b |
| /tmp/data/rocket-rescue-grade-4-1.json (Lesson 7 plan) | 99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e |

QA, accessibility and safety rechecks were running at the same time and were not used.

## Checks and evidence
- `node tests/learning/simulate.mjs`: 2,000 simulated players per type, using the game's own question picker.
- `node tests/learning/walk.mjs <picture folder>`: three simulated players, two flights each, in Korean, in headless Chromium. Sizes 390x844, 820x1180 and 1280x800. No page errors. Results vary by run because choices are random.
- Lesson 7 questions grouped by skill and read by code, with stretch, real-life and mixed-form questions read by eye. Pictures of the hint, miss and answer screens were read for samples, not all 100 questions.

### Goals against what the player does
| Goal | Action in the game | Result |
|---|---|---|
| Lesson 7: compare two large numbers | Picks the right number, place, sign or digit count on every question | Practised on every question |
| Lesson 7: say how I compared | Only "The place that decides" (13 of 100) asks about the method | Weak. Nothing asks her to explain; a parent must ask |
| G1: sums to 20 | Loads cells that make the distance | Aligned |
| G2, G3: slope, and slope with start value | Sets rise, run and b | Aligned |

### Guessing and shortcuts, simulated
| Player | First flight, stars of 10 | Finding |
|---|---|---|
| Random guesser | 2.5 on average; 8 or more in 0.05% of flights | Guessing pays little. Best score after 5 flights averages 4.1 |
| Compares first digits, never counts them (the plan's first common error) | 3.8 | 0% on greatest and smallest, so the error shows. But 100% on different forms and 90% on real life, so those do not reveal it |
| Reads > and < backwards (the plan's second common error) | 6.5 | 0% on "Correct comparisons" only, so the skill list can show it |
| Picks the greatest or smallest choice on number-card questions | 100% on "Making a number to fit" | The cards are never needed (LE-04) |

- Choice order is shuffled, so there is no fixed position to exploit.
- Mashing still rescues all 10 aliens, because nobody is left behind. This is the approved design. Stars and the record are not raised by retries.
- A hint keeps the star but does not count as right in the record.

### Simulated learners
The starting success rates and growth are invented inputs, not predictions.
| Scenario | Set success rate, basic / standard / stretch | Stars, flight 1 to 10 | What happened |
|---|---|---|---|
| Struggling | 45 / 30 / 20% | 3.6 to 6.3 | 0 or 1 of 4 basics right in 37% of first flights, and the harder six followed anyway. On the page she got the same rule as tip and as explanation |
| Typical | 80 / 60 / 40% | 6.5 to 8.7 | Mixed skills, useful "Practise next" list |
| Advanced | 97 / 92 / 85% | 9.3 to 9.8 | Two stretch questions a flight; may run out of challenge. "More like this" does not get harder |

**Review works.** When a missed skill came back in the simulation, it was in the same or the next flight 89% (struggling), 95% (typical) and 100% (advanced) of the time, with new numbers.

**Tips match the plan.** Counting digits, lining up the ones place, and the open side of the sign are all covered, and the first miss does not give the answer away. The aligned chart directly addresses the plan's "lining up from the left" warning.

**Progress of the ten questions** is sensible for most players: 4 basic, 4 standard, 2 stretch. It does not ease off for a struggling one (LE-03).

## Learning findings, ranked
| ID | Severity | What happens | Change | Owner |
|---|---|---|---|---|
| LE-01 | Major | On the 27 greatest and smallest questions, the Korean explanation is one general rule. It does not name the answer or the place that decided it, and nearly repeats the tip. The reveal only sorts the numbers; the aligned chart disappears. Real life and mixed forms also show order without a reason. Example: L7-013, 46246498 against 46246495 | In the final order, for greatest and smallest questions, keep digits in columns and ring the first place where the answer differs from its nearest rival, with one computed line such as "일의 자리에서 8 > 5" (say "8자리와 7자리" if lengths differ). Do it for the 47 greatest, smallest, real-life and mixed-form questions. Leave the lesson file's text unchanged | game-developer |
| LE-02 | Major | The record by skill appears only on the summary after a finished flight; the lesson screen has none. "3번 중 1번" mixes wrong answers with hinted right ones, and old results never fade | Put the same "어른을 위한 안내" panel on the lesson screen. Show right alone, right with a hint, and missed separately. Add the latest flight beside the total | game-developer |
| LE-03 | Minor | After 0 or 1 of 4 basics right, she still gets the standard and stretch sets. The plan's support note says to leave mixed 만 and 억 numbers for the next lesson | After 0 or 1 right, leave "다르게 쓴 수 비교하기" out of that flight and give two more basics before the standard questions, keeping ten in all. This changes the approved 4/4/2, so confirm with the owner | game-designer |
| LE-04 | Minor | All 10 number-card questions can be solved by picking the greatest or smallest choice | Add wrong choices that break a rule: outside the limits, or using a card twice. Needs a change in the original lesson file, by the owner's decision | owner, content-writer |
| LE-05 | Minor | On mixed-form questions the hint and first-miss chart already write every number in digits, which is the skill being practised | First show only the tip; show the converted chart at the second hint or in the final reveal | game-developer |
| LE-06 | Minor | The goal "say how I compared" is never asked for | Add one line to the adult panel from the plan's closing question: "자릿수가 다를 때와 같을 때 어떻게 비교해?" | content-writer |
| LE-07 | Polish | L7-083 and L7-087 offer 11 digits, though only 10 exist | Replace that choice in the original file when convenient | owner |

LE-01 and LE-02 are needed for PASS. The rest can wait for the playtest.

## Fun findings, kept separate
No evidence on enjoyment. Things to watch: whether ten flights feel slow, whether empty moons feel friendly, and whether Hugsby on the hardest questions feels exciting or discouraging.

## Bobbin and Slantara
- Random settings are right first time about 5% of the time on Bobbin's check steps, 2% on slope-only and 0.1% on two-point Slantara puzzles. No skill-free win found.
- Retries can finish a puzzle but do not count. Repeated check puzzles are left out of the adult count.
- For this child, Bobbin is probably too easy and Slantara far too advanced. Neither is evidence about Lesson 7.

## Events
No new event is needed. Question ID, skill, first result and hint use are already in memory. LE-02 needs one more saved count per question: right with a hint. A parent can time a session with a clock; do not store it. Nothing is sent anywhere.

## Untested coverage and limitations
- No child, parent or teacher, no aggregate results, no real phone, no voice test. Item difficulty and unused wrong choices cannot be judged.
- Korean wording was not checked by a second Korean speaker. Lessons 1 to 6 were not reviewed for learning.
- Session length was not measured; animation was sped up 25 times.

## Recheck history and conclusion
First completed review. Fix LE-01 and LE-02, rebuild, then recheck both on the new fingerprint.
Next owner: game-director, to route the fixes. Plan for home use: `playtest-plan.md`.
