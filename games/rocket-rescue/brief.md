# Brief: Rocket Rescue (sample)

Status: COMPLETE for planning, 2026-12-25. Not owner-approved.
Inputs and SHA-256: listed in status.md.

## Subject and audience
Maths, elementary to high school. Two sample planets: Planet 1 for about ages 6–8, Planet 2 for about ages 13–16 (assumed ages).

## Reading level and prerequisites
Planet 1: playable without reading (picture demo, numerals, icons). Counts to 20, knows numerals. Planet 2: short plain English. Can plot points and work with negative numbers; has met y = mx + b.

## One-sentence game idea and core mechanic
Set up the rocket with maths, pull the lever and rescue the stranded alien. **Launch** is the one mechanic: the rocket flies exactly what the student set, so a miss shows how far off it was; adjust and retry without penalty.

## 1–3 observable goals
- G1 (Planet 1, Fuel): choose fuel cells that total the moon's distance, within 10, then within 20. Any correct combination counts.
- G2 (Planet 2, Flight path): with b fixed, set slope m so the straight path passes through the moon.
- G3 (Planet 2, later levels): set both m and b so the path passes through the required points.

## Session length and platforms
One planet is one 5–10 minute session. Phone, tablet, desktop; touch, mouse, keyboard.

## Must-haves and excluded scope
Must have:
- One star map with Elementary, Middle and High bands; two playable planets; others labelled "Coming later", with no fake content.
- Fuel: too little sputters and falls short; too much zooms past; show the gap. Dragging always has a tap and keyboard alternative.
- Flight path: the grid shows the actual line and whether it passes above or below the moon.
- Planet 1 ends with a giant space octopus: a chain of 3 launches, no timer; a miss does not restart the chain.
- Rescued aliens move into a growing moon base. Combo rewards first-try accuracy, never speed; a miss takes nothing away.
- No timer. Meteors are decoration only: they never block, hurt or hurry, and respect reduced motion.
- All questions in one documented, validated content file that a non-programmer or an assistant can replace; clear error messages. Puzzle types are plug-ins. Current questions are labelled samples.
- Original art and names; no personal data or tracking; progress optional, on device, resettable.

Excluded: other topics, a Middle-band planet, homepage link, live publishing, accounts, teacher reports. Also other languages and two-player (nobody has asked for either).
Different from MathQuest (Korean Grade 4-1 story adventure where questions gate scenes): here the launch is the maths. Keep them separate.

## Done criteria
1. Both planets can be finished by touch, mouse and keyboard, muted, in 5–10 minutes (estimate until real playtests).
2. Every sample puzzle is solvable; every valid solution is accepted; misses are drawn to scale.
3. Swapping in a different valid content file needs no code change; an invalid file is rejected with a readable message.
4. All studio/POLICY.md reviews pass on one frozen build, then a private preview goes to the owner.

## Assumptions and decisions
Assumed, not owner-approved: one shared game with a star map instead of separate games; the ages above; the two sample topics; accuracy combo and decorative meteors in place of the original "quick rescues" and hazard ideas.
Constraint: one point does not determine both m and b. G3 levels need two required points, or must accept every line through the moon.

## Handoff
Outputs: brief.md, status.md. Blockers: none. Next owner: learning-designer (learning-spec.md).
