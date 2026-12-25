# Learning Spec: Rocket Rescue (sample)

Status: COMPLETE for design, 2026-12-25. Not tested with children; not owner-approved.
Inputs and SHA-256: brief.md `d01b8d04f97b5473a224e5432be435a2ae0da00128d0ba617d6c45f842166315`; status.md `4d1ed8bc994a87a8f226b7cadf7fe4171c16378ec7cd7f20244cfaf895525560`; studio/POLICY.md `a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47`

## Audience and prerequisites
Ages are assumed in the brief.
- **Planet 1, about 6–8:** counts to 20, knows numerals. No reading needed.
- **Planet 2, about 13–16:** plots points, uses negative numbers and simple fractions, has met y = mx + b. Short plain English.

## Observable goals and official curriculum sources
The player will be able to:
- **G1:** choose fuel cells that total a given distance, within 10, then within 20.
- **G2:** with b fixed, set the slope m so the line passes through the moon.
- **G3:** set m and b so the line passes through a star gate and the moon. Two points with different x-values fix one line, so the answer is determined (resolves D-01 for design).

Likely Common Core matches, **all UNVERIFIED**: G1 1.OA (addition within 20); G2 8.EE.B.6; G3 8.F.B.4. Official pages with these headings appeared in search, but the site was blocked here and the wording was not read. Do not show codes to players or claim alignment.

## Ordered skill steps
Ten puzzles per planet. "Check" steps supply the mastery evidence.

**Planet 1.** Each cell is used at most once. Every bin has a correct set and a spare cell. From step 2, no single cell equals the distance.

| Step | Puzzles | Distance | Cells | Support |
|---|---|---|---|---|
| 1 | 1 | 3–5 | 3 cells, values 1–4 | Picture demo first; dots, number track |
| 2 | 1 | 6–9 | 4 cells, values 1–8 | Dots, number track |
| 3 | 1 | 10 | 5 cells, values 1–9, at least two correct sets | Ten-frame |
| 4 | 2 | 11–19 | 4 cells: one 10, others 1–9 | Ten-frame on request |
| 5 Check | 2 | 11–20 | 5 cells, values 2–9; needs 2 or 3 cells | None unless requested |
| 6 Check: octopus | 3 | 11–20 | As step 5 | As step 5; a miss does not restart the chain |

**Planet 2.** Grid x 0 to 10, y −10 to 10. The path starts at (0, b). The player sets slope as **rise** (−9 to 9) over **run** (1 to 9), and b as an integer (−9 to 9). Equal slopes such as 2/4 and 1/2 both count. All required points have integer coordinates on the grid.

| Step | Goal, puzzles | Numbers | Example |
|---|---|---|---|
| 1 | G2, 1 | b = 0; m = 2 or 3; moon x 1–3; live line preview | Moon (3, 6): m = 2 |
| 2 | G2, 1 | b 1–4; m = 2 or 3; moon x 2–3, y ≤ 10 | b = 1, moon (3, 7): m = 2 |
| 3 Check | G2, 3 | b −6 to 6, not 0; m is ±2, ±3, ±1/2, ±1/3 or ±2/3; moon x 2–9; at least one negative and one fraction | b = 4, moon (6, 1): m = −1/2 |
| 4 | G3, 1 | Gate at x = 0, so b can be read off; m = ±2 or ±3; moon x 2–5 | Gate (0, −2), moon (4, 10): m = 3, b = −2 |
| 5 | G3, 1 | Gate x 1–3; moon x 4–6; m = ±2 or ±3; b −8 to 8 | Gate (2, 1), moon (5, 7): m = 2, b = −3 |
| 6 Check | G3, 3 | Gate x 1–4; moon at least 2 further right, up to x = 10; slopes as step 3; b −8 to 8; at least one negative, one fraction, one integer slope | Gate (2, 5), moon (6, 3): m = −1/2, b = 6 |

Planet 2, steps 2–6: b is not 0 and m does not equal b, so common errors look different from correct answers.

**Rules that keep the maths necessary:** before launch, never show a running fuel total (Planet 1) or a line preview (Planet 2, steps 2–6), and never signal that a setting is right. After launch, show the full sum or equation, the real path and the exact gap.

## Misconceptions and corrective interactions
Tags are clues, not diagnoses. If a launch fits more than one tag or none, record `other` and show only the gap.

| Tag | Observable wrong launch | What play shows |
|---|---|---|
| `biggest_only` | Only the largest cell, total too small | Falls short; the empty tank space matches the gap |
| `all_cells` | Every cell loaded, total too big | Zooms past; the extra units are highlighted |
| `off_by_one` | Total is 1 more or less than the distance | Lands one space away; the count replays from the first cell's value |
| `sign_error` | m has the right size, wrong sign | Path rises when it should fall, or the reverse; arrow marks the needed direction |
| `rise_run_swap` | m is run/rise instead of rise/run | Path too steep or too flat; the step triangle shows up/down, then across |
| `ignored_b` | G2: m = moon y ÷ moon x | Path misses; the triangle is redrawn from the start point, not (0, 0) |
| `m_b_swap` | G3: m and b hold each other's correct values (integer slopes only) | Rocket starts at the wrong height; "b is the start, m is the tilt" |
| `one_point_only` | G3: passes through the gate or the moon, not both | The point reached lights up; the other shows its vertical gap |

## Hints, worked examples and accessibility support
The gap is always shown after a miss. Hints are available on request at any time and offered after two misses. They cost nothing, and retries are unlimited.

| | Level 1: nudge | Level 2: worked example, different numbers |
|---|---|---|
| G1 | Dots and number track appear | Animated: 8 and 5 make 13, as 8 + 2 + 3 |
| G2 | Triangle from start point to moon, sides unlabelled | Start (0, 2), moon (4, 10): up 8, across 4, so m = 2 |
| G3 | "Find the tilt between the two points first" | (1, 5) and (3, 9): up 4, across 2, so m = 2; then 5 = 2 × 1 + b, so b = 3 |

After level 2 the player returns to the same puzzle. The answer is never filled in.
- **Read-aloud:** optional, never required. Use bundled audio or an on-device voice only; captions always. Planet 1 also needs picture instructions.
- **Accessibility:** gap and direction use number, shape and position, not colour alone. Steppers and tap do everything dragging does. Give coordinates as text for screen readers.
- **Adaptive:** in non-check steps, two first-attempt misses in a row add one easier puzzle with new numbers. Check puzzles are never made easier. Aim for roughly 70–85% first-attempt success; this is a target to test, not a result.

## First-attempt independent mastery rule
An **independent success** is a correct first launch on a check puzzle, with new numbers, no hint opened and no support showing. Retries, hinted launches and a repeat of the same puzzle never count.
- **Session signal, "on track":** G1 at least 4 of 5 checks; G2 3 of 3; G3 3 of 3.
- **Mastery:** at least 8 of the latest 10 checks for that goal, over two or more sessions. One session is too short to claim it, and without saved progress it cannot be claimed.

Planets finish whatever the result. Never show a player "failed" or "not mastered". The combo follows first-try success, but is not mastery evidence.
**Transfer check (playtest, on paper):** G1: "Make 14 from 3, 5, 6, 9 and 2." G2: "A line starts at (0, 3) and passes through (4, 11). Find m." G3: "Find the line through (1, 7) and (3, 1)." Answers: 9 + 5 or 9 + 3 + 2 or 6 + 5 + 3; m = 2; y = −3x + 10.

## Goal-to-action evidence and local event contract
The repeated action is the skill: adding to the distance (G1), finding a slope (G2), finding slope and start value (G3). Random or trial launches can finish a puzzle but cannot count beyond the first.

Events stay on the device. No names, ages, identifiers, clock times or durations.
- `puzzle_started`: puzzleId, goal, step, isCheck
- `hint_opened`: puzzleId, level
- `launched`: puzzleId, attempt, settings (cells, or rise/run/b), correct, gap, tag, supportShown, independent
- `planet_finished`: planetId, independent successes and checks per goal

## Sources and access dates
Maths rules and examples are standard results, recomputed by hand. Misconceptions and the 70–85% and mastery thresholds are design judgements, not cited research. Search on 2026-12-25 listed, but did not open: thecorestandards.org/Math/Content/1/OA/, /8/EE/B/6/, /8/F/B/4/.

## Handoff
Output: learning-spec.md. Blockers: none. Open: curriculum codes unverified; ages assumed; difficulty untested.
Next owner: game-designer (design.md). Keep the no-preview rule, check steps and event fields. The content validator should enforce the number ranges above.
