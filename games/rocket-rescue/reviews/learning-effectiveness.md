# Learning effectiveness: Rocket Rescue

**PASS** for build `857160b25e804232e8bcec27467de8a3c435f93031979fe06210f17cfb962e3d` (MATCH at the start and end)

Reviewer: learning-analyst, 2026-12-25. Scope: rechecks for Unit 1 Lesson 7, first learning review of the angle slingshot (Unit 2, Lesson 2), and a plan for the other lessons of Unit 2. The first review (REVISE, older build) is kept at the end.

No Blocker or Major is open. The slingshot needs the protractor: looking at the opening without reading numbers earns about 2 stars of 10. Six Minor findings and one Polish are worth fixing in the next build.

**Real learning gains and real enjoyment are unknown. No child has played this build. All players below are simulated scenarios, not child evidence.**

Inputs (SHA-256):
| File | Hash |
|---|---|
| learning-spec.md | 287c5a30cf1be5eae0071f9839686db27f6fb2fd4e655d00ddf8fecc2620883d |
| design.md | 2be9984e83e115e408e7dc094de262b7cc4d4d26be313435fb03d939f7200e14 |
| design-lessons.md | 29981ed07faa3d797e3b320edfd39b7862fa49aadf6c2de2c7c3869ecb353bbf |
| design-slingshot.md | 5774fb5b4925653eb019a8a893473e46c017fec012019a4a52f14f6a229d2ab9 |
| content.json | 3ad84ac3b977d15224a69f55fc0d80046ac87db2a5580e145ccf80b5a7bee39c |
| content.ko.json | d528cd3bdc2aec6dfb97909c14743ccb43b10733def4e70f55989eebe0a3af40 |
| lessons/4-1-U1.json | 2868fe34458b2c1e2f66e0e15bcd3c7f9fab56f34c3ec85caaee1ab66ea5cf4e |
| lessons/4-1-U2.json | 80fafd6dcee99416fae01b50221ead25d8998ce61ed9f58501b87efa46139dea |
| fixes.md | 13388be8eae0012956c7b738ad185c2b952657ab867868d1e3b5492ffbca2fe4 |
| /tmp/data/rocket-rescue-grade-4-1.json | 99a1d03a602bff7ccf4f09c21b8032e120aff3486b6e46c70b379041348cd96e |

QA, accessibility and safety results for this build were not used.

## 1. Rechecks
| ID | Result | Evidence |
|---|---|---|
| LE-01 | CLOSED | In the browser (390x844, Korean), all 57 Lesson 7 questions that have a nearest rival show the deciding line after the answer, and the order it states is correct. The deciding digit is ringed wherever the lengths are equal. L7-013 now says "46246498과 46246495: 일의 자리에서 8 > 5" |
| LE-02 | CLOSED | "어른을 위한 안내" is on the lesson screen. After one sling question right alone, one right with a hint and one missed, it counted each separately, in all flights and in the latest |
| LE-05 | CLOSED | On all 10 mixed-form questions the first hint shows only the tip, and the digits come with the second hint |
| LE-06 | CLOSED for Lesson 7 | The question to ask is there. Unit 2 Lesson 2 has a new problem with it: LE-10 |

LE-03, LE-04 and LE-07 are still open and wait for the owner's decision.

## 2. The slingshot, Unit 2 Lesson 2
Checks: `tests/learning/sling.mjs` (3,000 simulated flights per player), `sling-walk.mjs` and `sling-record.mjs` (real page), and the developer's test that nothing moves before release (rerun, passed).

### Does it need the protractor?
Yes. The arm, tower and clouds stay still while she sets a number, and there are no answer choices to eliminate, except on "who read it correctly".

| Simulated first shots | Stars of 10 | 0 on right / left | Not from 0 | Who read it | Three lines | Hidden tower |
|---|---|---|---|---|---|---|
| Random number | 0.6 | 3% / 3% | 3% | 24% | 3% | 3% |
| By eye, usually within about 10° | 2.1 | 19% / 19% | 19% | 55% | 21% | 3% |
| By eye, usually within about 5° (very good) | 3.5 | 37% / 38% | 38% | 83% | 39% | 3% |
| Always the inner row | 1.0 | 100% / 0% | 0% | 50% | 0% | 0% |
| Either row at random | 2.5 | 50% / 51% | 4% | 50% | 0% | 0% |
| Right row, but only the tower's mark | 3.2 | 100% / 100% | 0% | 100% | 0% | 0% |

- 8 or more stars came up in at most 0.1% of flights for any of them.
- "Who read it correctly" is the weakest to a good eye, because it has four choices. It is one kind of eight, so no change is needed.
- **Trial and error** always frees the alien by the third shot, as designed, but never earns a star. A by-eye player who corrects from her missed line is right on the second shot 38 to 60% of the time.
- The skill list tells the errors apart: always reading the inner row shows as right on "오른쪽 0" and wrong on "왼쪽 0".

### Do misses teach?
Yes, for the main error. Reading the wrong row sends the shot to the mirror side. Her line stays with her number on it, and the tip asks whether the angle is bigger or smaller than a right angle. After a second miss she sees how far off she was, the right row in colour and the explanation.

| Mistake | Tip on the first miss | Fit |
|---|---|---|
| Wrong row (first common error in the plan) | Two rows; bigger or smaller than a right angle? | Matches the plan's own question |
| Reads only one side when neither is on 0 | Read both sides on the same row, find the difference | Good |
| Uses the line on 0 when there are three | Leave out the line on 0 | Good |
| Right row, but 5° or 10° off | Find the 0 and follow the row | Misses the point: LE-09 |
| Vertex not on the centre (second common error in the plan) | Only in the word questions; the sling is always centred | Not practised: LE-14 |

### Are the hidden towers clear?
- **Fixing a wrong reading:** clear. The question gives everything, the arm starts at 0, and the clouds look the same for every answer.
- **Difference of two angles:** half clear. The arm starts at A, not at 0, but nothing says so. A child may fire 160 because B is 160°, and miss because of the picture and not the maths: LE-08.

### Is the order sensible?
Mostly. Two or three readings from 0 come first, then a protractor question, then harder readings, and the captain at the end. But the first question starts from the left 0 in about half of first flights: LE-12.

## 3. Changes, ranked
| ID | Severity | What happens | Change | Owner |
|---|---|---|---|---|
| LE-08 | Minor, first | "Difference of two angles" (091 to 100) never says that the sling starts at A. After the answer, only the difference is labelled, at the place where the row reads B | Coach line: "새총은 가에서 시작해요. 가에서 나까지 얼마나 더 벌려야 할까요?" After the answer, also label the tower's line "나 160°" | game-developer, content-writer |
| LE-09 | Minor | A shot 5° or 10° off on the right row gets the tip about finding the 0, which she already did. Ten off is a common wrong choice in the lesson | For readings from 0 and "who", when she is 5° or 10° off: "줄은 잘 골랐어요. 0에서부터 10씩 세고, 작은 눈금은 5씩 세어 봐요." Keep the wrong-row tip first | content-writer, game-developer |
| LE-12 | Minor | The first question ever starts from the left 0 in 52% of simulated first flights. The plan's full example starts from the right | First flight only: make question 1 "오른쪽 0에서 읽기" | game-developer |
| LE-10 | Minor | The adult panel says to ask "직각보다 클까, 작을까?", which has no angle to talk about. The plan wants her to say why asking it first helps. Lesson 1 will show "각이 커졌을까?" with the same problem | Lesson 2: "재기 전에 직각보다 클지 작을지 먼저 말하면 무엇이 좋을까?" Lesson 1: "변을 더 길게 그리면 각이 커질까? 왜?" | content-writer |
| LE-14 | Minor | The goal is to measure with a protractor. The game practises reading one that is already in place | Say so in the adult panel and suggest two angles on paper with a real protractor. Added to `playtest-plan.md` | content-writer |
| LE-11 | Minor | The tip about lining up a protractor does not fit word questions 029, 030, 031, 039 and 040, which ask about units and parts of a right angle | 031, 039, 040: "직각을 먼저 떠올려 봐요. 똑같이 나누면 한 부분은 얼마일까요?" 029, 030: the general tip | content-writer |
| LE-13 | Polish | Question 052 (marks 70 and 125): firing 125 gets the wrong-row tip, not "read both sides", and reading only the outer 55 is right by luck | Use the wrong-row tip only for readings from 0, "who" and "fixing" | game-developer |

## 4. Next build: slingshot or four moons, Unit 2 Lessons 1 and 3 to 8

Codes are question numbers in the file: L3-001 is `4-1-U2-L3-001`. Her question text, choices and explanations stay unchanged. No gravity: shots fly straight. The arm never moves before release.

| Lesson | Shots | Moons |
|---|---|---|
| 1 | 0 | 100 |
| 3 | 74 | 26 |
| 4 | 12 | 88 |
| 5 | 48 | 52 |
| 6 | 90 | 10 |
| 7 | 78 | 22 |
| 8 | 68 | 32 |
| Total | 370 | 330 |

"Hidden" means the tower is in clouds, the arm starts at 0 and she sets the number.

| Codes | Skill | Use | How it plays, or why not |
|---|---|---|---|
| L1-001 to 100 | All ten skills | Moons | The lesson compares openings and has no degrees yet, so there is no number to aim with. After an answer to 001 to 024, 041 to 050 or 081 to 090, lay the four angles on one vertex |
| L3-001 to 012 | 점 찍기 (오른쪽 0) | Shot | The four dots stand on the rim. She picks one and the sling fires at it. A miss shows the angle she really drew |
| L3-013 to 024 | 점 찍기 (왼쪽 0) | Shot | Same, from the left 0 |
| L3-025 to 040 | 바르게 그린 각 찾기 | Moons | Four pictures to compare |
| L3-041 to 050 | 그리는 순서 | Moons | Steps in words |
| L3-051 to 065 | 다른 줄로 그렸을 때 | Shot | Hidden, like "fixing a wrong reading" |
| L3-066 to 080 | 얼마나 더 벌려야 할까 | Shot | The arm starts at the angle already drawn and opens by her number |
| L3-081 to 090 | 이어서 그린 각 | Shot | Hidden. Afterwards the two wedges join |
| L3-091 to 100 | 안쪽에 그린 각 | Shot | Hidden. Afterwards the inner wedge lifts out and hers remains |
| L4-001 to 014 | 각도 보고 나누기 | Moons | The answer is a word, and the angle is given |
| L4-015 to 028 | 그림에서 찾기 | Moons | Four pictures |
| L4-029 to 040 | 예각, 둔각 골라내기 | Shot | Four cards with angles; the chosen angle is fired. Then the acute and obtuse zones appear. 90° lands on the border, which shows why it is neither |
| L4-041 to 052 | 개수 세기 | Moons | The answer is a count |
| L4-053 to 066 | 시각과 각 | Moons | Needs the clock |
| L4-067 to 080 | 뜻으로 맞히기 | Moons | Sentences |
| L4-081 to 092 | 그림 속 예각과 둔각의 수 | Moons | The answer is a count |
| L4-093 to 100 | 각을 더하면 무엇이 될까 | Moons | The answer is a word. Afterwards show the two angles joined |
| L5-001 to 016 | 그림 보고 어림하기 | Shot | Protractor without numbers; the four estimates are cards. The numbers appear after the shot. Judging by eye is the skill here |
| L5-017 to 028 | 어림한 각도와 잰 각도의 차 | Shot | The arm starts at the smaller angle and opens by the difference. Label both angles |
| L5-029 to 040 | 삼각자의 각 | Moons | "About" answers: 66° would be as sensible as 65° |
| L5-041 to 054 | 가장 가깝게 어림한 사람 | Moons | The best estimate is still not the measured angle, so a straight shot would have to miss |
| L5-055 to 068 | 그림에서 가까운 각 찾기 | Moons | Four pictures |
| L5-069 to 080 | 어림이 알맞은 범위 | Moons | The answer is a range |
| L5-081 to 090 | 잰 각도 거꾸로 찾기 | Shot | Hidden |
| L5-091 to 100 | 각을 나누어 어림하기 | Shot | Hidden. Afterwards the set-square pieces fill the angle |
| L6-001 to 014 | 각도의 합 | Shot | Hidden. Afterwards the two wedges join |
| L6-015 to 028 | 각도의 차 | Shot | Hidden. Afterwards one wedge is taken off the other |
| L6-029 to 040 | 직선 위의 각 | Shot | Her picture stays. The arm starts at the known angle's side and opens to the straight line. No protractor numbers |
| L6-041 to 050 | 직각에서 남은 각 | Shot | Same, inside a right angle |
| L6-051 to 060 | 직선 위의 세 각 | Shot | Same, between the two known angles |
| L6-061 to 070 | 가장 큰 각과 가장 작은 각 | Shot | Hidden. Starting from the smallest angle would give a step away |
| L6-071 to 080 | 생활 속 각도 | Shot | Hidden |
| L6-081 to 090 | 삼각자로 각 만들기 | Moons | Asks which angle can or cannot be made |
| L6-091 to 100 | 겹쳐진 각 | Shot | Hidden. Show the overlap only afterwards |
| L7-001 to 014 | 그림에서 나머지 각 | Shot | Her picture, tower hidden. After a miss, the known corners and her angle sit side by side, so she sees them fall short of or pass a straight line |
| L7-015 to 028 | 두 각을 알 때 | Shot | Same, without a picture |
| L7-029 to 040 | 세 각의 합 | Moons | Half the answers are 180, so firing 180 every time would pay |
| L7-041 to 050 | 직각이 있는 삼각형 | Shot | As 001 to 014 |
| L7-051 to 060 | 삼각형이 되는 세 각 | Moons | Each choice is a set of three angles |
| L7-061 to 070 | 잘못 잰 각도 | Shot | Hidden |
| L7-071 to 080 | 두 각의 합 | Shot | Her picture, tower hidden |
| L7-081 to 090 | 늘인 변의 바깥쪽 각 | Shot | Her picture, tower hidden |
| L7-091 to 100 | 조건으로 각 구하기 | Shot | Hidden |
| L8-001 to 014 | 그림에서 나머지 각 | Shot | As Lesson 7, but the four corners fill a full turn |
| L8-015 to 028 | 세 각을 알 때 | Shot | Same, without a picture |
| L8-029 to 040 | 네 각의 합 | Moons | 8 of 12 answers are over 180, more than the sling can open |
| L8-041 to 050 | 직각이 두 개인 사각형 | Shot | Her picture, tower hidden |
| L8-051 to 060 | 사각형이 되는 네 각 | Moons | Each choice is a set of four angles |
| L8-061 to 070 | 두 각의 합 | Moons | 5 of 10 answers are over 180 |
| L8-071 to 080 | 삼각형과 사각형 비교 | Shot | Hidden |
| L8-081 to 090 | 늘인 변의 바깥쪽 각 | Shot | Her picture, tower hidden |
| L8-091 to 100 | 조건으로 각 구하기 | Shot | Hidden |

### Rules for these shots
1. **Show nothing early that the question does not say.** Joined wedges, overlaps and the smallest angle appear only after a miss or an answer.
2. **No protractor numbers when the answer is to be worked out** (Lessons 6 to 8). Otherwise she could read it.
3. **Use 1° steps for a whole skill if any answer in it needs them.** That is L6-001 to 028 and 041 to 050, L7-015 to 028, 041 to 050 and 091 to 100, and L8-015 to 028 and 041 to 050. Changing the step for one question would give a clue. Point her to typing there.
4. **One skill, one way to play.** Do not mix shots and moons inside a skill.
5. **The captain needs a moon version.** In Lessons 1 and 4 every captain question is on moons, and in Lessons 3 and 5 some are. Let a right moon also knock down a storey, or use the Lesson 7 boss there.
6. **Each error in the plan needs its own tip**, such as subtracting from 90 on a straight line (L6), stopping after adding two angles (L7) and using 180 for a quadrilateral (L8).

**Suggested order:** Lessons 6 and 7 first, because they have the most shots and share the hidden tower. Then 3, 8, 5, 4 and 1. If she reaches Unit 2 sooner, build in lesson order instead.

## 5. Fun, events and limits
- **Fun:** no evidence. Watch whether the arm's swing feels slow after ten questions and whether the pirate's giggle amuses or annoys her after a miss.
- **Events:** no new event is needed. Question, skill, first result, hint use and missed angles are already kept on the device, and nothing is sent.
- **Not tested:** a child, a real phone, sound, a second Korean speaker. My proposed Korean lines also need a reading by a Korean speaker. Item difficulty and unused wrong choices cannot be judged without results. By-eye accuracy figures are invented inputs. The table in section 4 is advice from the questions and pictures; none of it has been built or tried.
- PASS covers this build only. Any change to it needs a recheck.

Next owner: game-director, to route section 3 and choose the next lesson. Home test: `playtest-plan.md`.

---

# First review (older build, kept for the record)
Verdict then: REVISE. LE-01, LE-02, LE-05 and LE-06 are closed above; LE-03, LE-04 and LE-07 stay open.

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

### Checks and evidence
- `node tests/learning/simulate.mjs`: 2,000 simulated players per type, using the game's own question picker.
- `node tests/learning/walk.mjs <picture folder>`: three simulated players, two flights each, in Korean, in headless Chromium. Sizes 390x844, 820x1180 and 1280x800. No page errors. Results vary by run because choices are random.
- Lesson 7 questions grouped by skill and read by code, with stretch, real-life and mixed-form questions read by eye. Pictures of the hint, miss and answer screens were read for samples, not all 100 questions.

#### Goals against what the player does
| Goal | Action in the game | Result |
|---|---|---|
| Lesson 7: compare two large numbers | Picks the right number, place, sign or digit count on every question | Practised on every question |
| Lesson 7: say how I compared | Only "The place that decides" (13 of 100) asks about the method | Weak. Nothing asks her to explain; a parent must ask |
| G1: sums to 20 | Loads cells that make the distance | Aligned |
| G2, G3: slope, and slope with start value | Sets rise, run and b | Aligned |

#### Guessing and shortcuts, simulated
| Player | First flight, stars of 10 | Finding |
|---|---|---|
| Random guesser | 2.5 on average; 8 or more in 0.05% of flights | Guessing pays little. Best score after 5 flights averages 4.1 |
| Compares first digits, never counts them (the plan's first common error) | 3.8 | 0% on greatest and smallest, so the error shows. But 100% on different forms and 90% on real life, so those do not reveal it |
| Reads > and < backwards (the plan's second common error) | 6.5 | 0% on "Correct comparisons" only, so the skill list can show it |
| Picks the greatest or smallest choice on number-card questions | 100% on "Making a number to fit" | The cards are never needed (LE-04) |

- Choice order is shuffled, so there is no fixed position to exploit.
- Mashing still rescues all 10 aliens, because nobody is left behind. This is the approved design. Stars and the record are not raised by retries.
- A hint keeps the star but does not count as right in the record.

#### Simulated learners
The starting success rates and growth are invented inputs, not predictions.
| Scenario | Set success rate, basic / standard / stretch | Stars, flight 1 to 10 | What happened |
|---|---|---|---|
| Struggling | 45 / 30 / 20% | 3.6 to 6.3 | 0 or 1 of 4 basics right in 37% of first flights, and the harder six followed anyway. On the page she got the same rule as tip and as explanation |
| Typical | 80 / 60 / 40% | 6.5 to 8.7 | Mixed skills, useful "Practise next" list |
| Advanced | 97 / 92 / 85% | 9.3 to 9.8 | Two stretch questions a flight; may run out of challenge. "More like this" does not get harder |

**Review works.** When a missed skill came back in the simulation, it was in the same or the next flight 89% (struggling), 95% (typical) and 100% (advanced) of the time, with new numbers.

**Tips match the plan.** Counting digits, lining up the ones place, and the open side of the sign are all covered, and the first miss does not give the answer away. The aligned chart directly addresses the plan's "lining up from the left" warning.

**Progress of the ten questions** is sensible for most players: 4 basic, 4 standard, 2 stretch. It does not ease off for a struggling one (LE-03).

### Learning findings, ranked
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

### Fun findings, kept separate
No evidence on enjoyment. Things to watch: whether ten flights feel slow, whether empty moons feel friendly, and whether Hugsby on the hardest questions feels exciting or discouraging.

### Bobbin and Slantara
- Random settings are right first time about 5% of the time on Bobbin's check steps, 2% on slope-only and 0.1% on two-point Slantara puzzles. No skill-free win found.
- Retries can finish a puzzle but do not count. Repeated check puzzles are left out of the adult count.
- For this child, Bobbin is probably too easy and Slantara far too advanced. Neither is evidence about Lesson 7.

### Events
No new event is needed. Question ID, skill, first result and hint use are already in memory. LE-02 needs one more saved count per question: right with a hint. A parent can time a session with a clock; do not store it. Nothing is sent anywhere.

### Untested coverage and limitations
- No child, parent or teacher, no aggregate results, no real phone, no voice test. Item difficulty and unused wrong choices cannot be judged.
- Korean wording was not checked by a second Korean speaker. Lessons 1 to 6 were not reviewed for learning.
- Session length was not measured; animation was sped up 25 times.

### Recheck history and conclusion
First completed review. Fix LE-01 and LE-02, rebuild, then recheck both on the new fingerprint.
Next owner: game-director, to route the fixes. Plan for home use: `playtest-plan.md`.
