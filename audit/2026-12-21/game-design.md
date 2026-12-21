# Game design review: learning loops and replay

Date: 2026-12-21 (Asia/Seoul). Role: Game Designer. **REVISE — improvement review, not a release certification.** No game source was changed. This reviewer inspected source; browser examples below are explicitly attributed to the coordinating assistant, not independent playtests. No children were observed and no enjoyment or learning gain is established.

## Inputs and version boundary

Read `AGENTS.md`, `studio/POLICY.md`, `.claude/agents/game-designer.md`, `audit/2026-12-21/scope.md`, `developer.md`, `qa.md`, and source for all seven games plus homepage. The exact five commits and per-file SHA-256 hashes are in `fingerprints.json`; this report applies to that frozen manifest. Approved per-game briefs and learning specifications do not exist yet, so goals and age suitability below are **inferred design interpretations**, not retroactively approved requirements. Findings distinguish confirmed source behavior from hypotheses requiring supervised playtest.

All source paths below are relative to `/workspace/scratch/493ef40b9a5d/games/`. `hub/` means `moons-game-corner/.sites-checkout/` only as a shorthand in this report. Full paths are given on first use where useful.

## Preserve these strengths

- **Little Word Garden:** actions practise spelling, syllables and grammar, and the garden provides a clear room/key/seal arc. Nonrepeat decks, teacher filters, and the student choice between single-skill and mixed ten-question practice already exist; do not recommend adding those as if missing (`little-word-garden/.sites-checkout/dist/assets/continuous-practice.js:6–19`).
- **Silly Story Builder:** filling words genuinely changes the resulting story. Four adventures, five stories per adventure per level, three reading levels, a nonrepeat shuffle and editable teacher story are already implemented (`silly-story-builder/.sites-checkout/dist/index.html:24–30,44–68`). Preserve creative nonsense and narrator personalization.
- **Letter Catcher:** collecting letters in order gives repeated letter/sequence practice. Standalone already has word groups, variable word lengths, full-alphabet distractor logic, gentle practice and bounded audio. Fix the stale homepage route before redesigning the maintained game.
- **Sentence Bridge:** short six-item practice sets, a nine-item placement recommendation, a built-in review item and changing sentence lengths provide useful structure (`sentence-bridge/.sites-checkout/dist/app.js:16–21`). Free Korean translation includes a humane “may be another expression” outcome, although its advancement consequences need improvement.
- **MathQuest:** object-based supplementary puzzles directly make mathematical transformations happen; story checkpoints, worked examples and gradual independent-success progression already exist. Do not flatten this into another multiple-choice bank or remove the exploration the owner requested.
- **Piano Parade:** default practice waits for the player. Song search, genre/difficulty filters and 60 selections already support choice and replay (`hub/dist/piano/app.js:4,34–36`). A rhythm mode may remain optional; the rhythm skill does require timing when deliberately chosen.
- **Mystery Rescue:** infer a word from progressively informative clues, reveal an image and spell/choose the answer; this is a legitimate vocabulary/inference loop. Missed-word replay and nonrepeat word rotation are already present (`hub/dist/mystery-rescue/app.js:40,47,53`). Keep classroom team play and teacher configuration.

## Prioritized design findings

### GD-001 — Major, confirmed source: make the homepage reach the maintained Letter Catcher

**Game:** Little Letter Catcher and homepage. **Impact:** high. **Effort:** small for a routing decision; medium if retaining a synchronized bundle. **Owner:** Director + Developer + QA.

`moons-game-corner/.sites-checkout/dist/index.html:6` routes to `/letter-catcher/`. The three common files differ from the maintained standalone and its dependencies are missing in the bundle (Director `variant-comparison.json`). QA reproduced duplicate word completion in that older implementation. A child entering through the normal homepage therefore gets different rules and fixes from a child following the standalone link.

**Improvement:** choose a canonical distribution, then point the homepage at it or synchronize the full validated distribution automatically. Preserve the owner's full-alphabet/target weighting and recorded phonics improvements. Add a release check from the actual homepage route. Expected: one predictable set of rules regardless of entry point. This is the highest-value design consistency correction and precedes optional new mechanics.

### GD-002 — Major, confirmed source behavior / optional learning enhancement: distinguish story creation from demonstrated grammar

**Game:** Silly Story Builder. **Impact:** high if the advertised goal is grammar; lower if used for creative speaking. **Effort:** small to medium. **Owner:** Learning Designer + Content Writer + Developer.

`dist/index.html:69–70` requires nonempty fields but accepts any text for noun/adjective/adverb prompts; **Surprise me** fills every slot, after which Reveal can complete the story. This is useful for modelling and creative exploration, but completion is not evidence that a child selected or generated words of the requested type. Random generation is not intrinsically a bug and should remain available.

**Improvement:** retain two clearly labelled intentions: **Explore a silly story** (full Surprise me) and optional **Try my words** (one short worked example, then the child supplies selected highlighted roles). In the latter, offer a small visual choice bank or teacher-check prompt for one or two target roles, and highlight those words in the finished story. Invite a short oral explanation such as “Which word tells how the character moved?” only when that is the chosen goal. Do not automatically reject imaginative nouns or semantically silly combinations, and do not introduce an unreliable broad grammar classifier. Expected: exploratory and independently supplied work are labelled separately; the result still feels like the child's story.

### GD-003 — Minor, confirmed source behavior: make beginner story entry less like a long worksheet

**Game:** Silly Story Builder. **Impact:** medium for independent young learners. **Effort:** medium. **Owner:** Game Designer + Content Writer + Developer.

The beginner level advertises 12 choices, intermediate 14 and advanced 15; `render()` displays the entire word form before reveal (`dist/index.html:25,69`). The current structure is suitable for a teacher-led whole-class Mad Libs activity, but independent younger users must understand many grammatical labels and complete a long input form before the main payoff. No child abandonment data was collected, so this is a pacing hypothesis rather than a proven retention defect.

**Improvement:** keep the complete teacher/classroom form, with an optional student stepper that collects two or three fields at a time and gives a tiny preview without revealing the surprise. Preserve all 12–15 blanks and full stories as the owner requested. Include “Save/continue this draft” or a switch warning before theme/level changes (`:38–42,69–70` currently clear words). Expected: less accidental lost effort and manageable chunks; verify with a supervised five-minute session rather than assuming fewer fields is always better.

### GD-004 — Major learning-design opportunity: make Mystery Rescue reveal actions reinforce the mystery skill

**Game:** Mystery Rescue. **Impact:** medium to high for measurable learning alignment. **Effort:** medium. **Owner:** Game Designer + Learning Designer + Content Writer.

`hub/dist/mystery-rescue/app.js:50–52` draws reveal challenges from a separate bank of spelling, syllables, tense, parts of speech and tricky words, deliberately filtering questions containing the mystery answer. The coordinating assistant observed a vehicle mystery whose zoom-out reward required answering a parts-of-speech question about “bird.” `:61` explicitly describes the independent challenge bank. This can work well for a teacher reviewing mixed English skills, but it makes the player's repeated loop alternate between unrelated grammar and word inference; a reveal earned by exhausting disabled wrong choices does not prove independent grammar mastery.

**Improvement:** preserve **Mixed-skills classroom review** as an explicit teacher choice. Add an optional **Mystery word focus** preset where a reveal is earned through a related action: choosing which clue rules out an alternative, identifying a word's onset/rime without giving the whole answer away, or comparing two candidate words against a clue. Do not require a second unrelated quiz for every picture reveal in vocabulary-only practice. Keep helpful retries, but count assisted challenge success separately if reporting skill mastery. Expected: the selected learning objective governs the reveal task while existing teacher review variety remains available.

### GD-005 — Minor, source-grounded improvement: offer one guided route through MathQuest's many valid modes

**Game:** MathQuest. **Impact:** medium for a child playing independently. **Effort:** small to medium. **Owner:** Game Designer + Developer.

`hub/dist/mathquest/expansion.js:20–21` renders Story, Explore, Lesson, Arcade, Challenges, Review, Daily Quests and Village mode choices. `overworld.js:10` includes story, side quest and next-world entrances as well as direct action buttons. These options reflect the owner's requested depth and the direct buttons are valuable accessibility alternatives; do not remove them.

**Improvement:** add a prominent **Continue my next mission** recommendation and a compact **Today: one concept → five independent attempts → world event** route. Group optional modes behind **More ways to play** for student view while leaving the full teacher menu available. Preserve existing checkpoints, player difficulty, guided examples and five-first-try unhinted progression (`progression.js:11`); learning analytics accuracy issues are covered by Learning Designer. Expected: a child can resume without understanding every subsystem. This is a navigation hypothesis, not evidence that the current math is wrong or the entire game needs rebuilding.

### GD-006 — Minor, source-grounded pacing hypothesis: give Garden a short-route preset and a meaningful recap

**Game:** Little Word Garden. **Impact:** medium. **Effort:** small to medium. **Owner:** Game Designer + Learning Designer + Developer.

`little-word-garden/.sites-checkout/dist/index.html:32,51,53` implements five rooms and all selected seals per room. With all six skills selected, the normal adventure can require about 30 skill completions, plus exploration and retries; ten-question practice already provides the shorter alternative (`assets/continuous-practice.js:9–19`). We did not time a full child session, so do not claim it necessarily exceeds ten minutes.

**Improvement:** add teacher presets such as **Short adventure: two target skills** and **Mixed review: all selected skills**, using existing toggles rather than deleting categories or adding a new progression system. Explain the expected number of questions before start. At the current ten-question summary (`continuous-practice.js:9`), show skills practised and one suggested revisit instead of only completion. If measuring mastery, distinguish unhinted first attempts, retries and revealed answers; do not turn “ten completed” into “ten mastered.” Expected: teacher choice controls session size and children see what they practised, with existing student single/mixed choice retained.

### GD-007 — Major fairness defect and Minor optional progression: preserve piano effort before adding rewards

**Game:** Piano Parade. **Impact:** high for pause fairness, medium for onboarding. **Effort:** small to medium. **Owner:** Developer + QA first, Game Designer next.

QA and Developer confirmed that pausing a held note marks it missed and resets streak (`hub/dist/piano/app.js:20–21,38`; `engine.js:6`). The coordinator also reproduced Space activating Pause while a piano key has focus. Fix these before adding scores, badges or more songs; otherwise the reward system punishes accessibility and pause use.

Optional improvement: the catalogue starts at **All levels**, with 60 selections (`app.js:4,34`). Retain the full library and Canon, but offer **Start with three keys** or a three-song suggested path that adds white keys, then black keys, then two-note chords. Keep free choice and wait-for-you practice. In end feedback (`:36`) separate note onsets, complete holds and rhythm accuracy, rather than a single “notes caught” percentage that can look perfect despite early releases. Expected: children can choose freely or follow a clear skill ladder, with pause neutral to grades. Real musical/child playtest remains needed.

### GD-008 — Major measurement issue / Minor engagement enhancement: make translation progress match what was demonstrated

**Game:** Sentence Bridge, standalone and identical hub bundle. **Impact:** high for grading fairness, medium for replay. **Effort:** medium. **Owner:** Learning Designer + Content Writer + Developer.

`sentence-bridge/.sites-checkout/dist/app.js:19–20` labels unmatched advanced Korean “may be another expression,” but excludes it from automatic correct totals/advancement. In beginner mode `engine.js` chooses distractors from other stored sentences; the coordinator saw “Kids play games.” with unrelated sentences about birds, happiness and a bag. This can show word recognition, but does not strongly establish tense, person or number understanding.

**Improvement:** keep unmatched advanced responses in **Needs teacher review** rather than treating them as confirmed errors for stage decisions; require enough checked items before deciding advancement. Keep gentle three-word beginner items, but at later stages use carefully authored near-meaning distractors tied to a real misconception (subject, tense, negation, quantity), with a brief clause-specific explanation. Do not make all early distractors subtle or automatically mark natural Korean wrong. Add a next-practice suggestion based on confirmed misconception rather than simply longer sentences. Existing six-question sets and review slot should remain.

## Shared homepage improvement

**GD-009 — Minor, optional:** retain the seven linked cards but show one plain age/skill descriptor and an indication of typical session unit on each card. The homepage already has meaningful titles, chips and descriptions (`moons-game-corner/.sites-checkout/dist/index.html:6`). It does not need an account, a leaderboard or a new dashboard. MathQuest is explicitly Grade 4 while adjacent games serve much younger children; clearer teacher/child guidance can prevent accidental difficulty mismatch. Any time estimate must come from actual playtest, not hard-coded invented promises. Correct Letter Catcher routing under GD-001 is required before this polish.

## Suggested delivery order

1. **Restore reliable/fair play:** canonical Letter Catcher route, duplicate/start guards, piano pause/key behavior. These are demonstrated defects from QA/Developer, not speculative engagement work.
2. **Make teaching claims honest:** Bridge review-needed outcomes, assisted/independent summaries, Story Builder exploration versus grammar evidence, MathQuest analytics consistency from Learning Designer.
3. **Small navigation/pacing changes:** MathQuest recommended next mission, beginner Story stepper/draft recovery, Garden short presets, Piano suggested starter sequence.
4. **Optional targeted learning redesign:** Mystery Rescue focused reveal preset and curriculum-specific Bridge distractors. Keep the owner's existing classroom variants and teacher editing.
5. **Observe real children:** compare whether a learner can start, complete a skill-bearing cycle and explain the skill without adult repair; measure frustration and desire to replay separately from answer correctness. No improvement here is validated as increasing enjoyment yet.

## Limits and handoff

This reviewer ran no browser/device checks and created no new game tests. Root's browser smoke observations and other specialists' executed tests are attributed above. Full-session duration, real touchscreen chord comfort, screen-reader completion, actual phone loading and child learning/enjoyment remain unverified. No approved goal spec means some recommendations depend on whether a teacher wants guided mixed review or independent skill practice.

Next owner: Director consolidates these options with QA, learning, content, art, accessibility and privacy. Developer changes only after the improvement scope is selected in the main conversation; no source changes or publication occurred as part of this review.
