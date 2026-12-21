# Educational games: improvement review

Reviewed 2026-12-21. Ten actual specialist role agents contributed: Game Director, Learning Designer, Game Designer, Content Writer, Art & Audio Director, Game Developer, QA Tester, Accessibility Reviewer, Safety & Privacy Reviewer and Learning Analyst. The coordinating assistant also performed limited browser smoke checks. This review covers seven games and their homepage, including both Letter Catcher implementations.

The most useful next work is to fix the homepage Letter Catcher version mismatch, make Piano pause and keyboard activation fair, correct Story Builder's article handling, and make MathQuest's learning dashboard distinguish assisted from independent answers. These are specific issues; the review does not conclude that every game is broken. All findings below remain OPEN. No production code was changed or republished, and no release certification or approval is given.

## What is already working well

- QA executed **24 existing Node scripts and all passed**. These are source/model/VM checks, not 24 browser sessions or proof that every interaction works on a real device. MathQuest has substantial arithmetic, progression and story regression coverage.
- Word Garden already has useful explanatory feedback, quantifier/helping-verb content, mixed/single continuous Skill Practice and teacher filters. Preserve these existing requested features.
- MathQuest already has gradual progression and a progression wrapper that excludes hinted answers. The separate dashboard is the part needing correction; do not replace working progression merely to fix its label.
- Piano has 60 selections including Canon, computer keyboard and touchscreen controls, and a default practice mode that waits for the learner. Preserve the song bank and untimed mode.
- Teacher editing, local progress, gentle retries, Story Builder creativity and Mystery Rescue's clues offer useful foundations. Improvements should refine these, not strip requested customization or add punitive timing.

## Game-by-game priorities

Priority 1 means correct unreliable behavior or misleading learning evidence first. Priority 2 improves inclusion, content quality or privacy defaults. Priority 3 adds depth after the foundations work. Evidence labels distinguish an observed defect from a design opportunity; an untested area is not itself proof of a bug.

| Game/surface | Best next improvements | Priority | Evidence type |
|---|---|---|---|
| Little Letter Catcher | Make homepage reach the maintained complete implementation; stop one answer counting twice; allow startup when session storage is denied. Then add optional untimed spelling transfer and teacher-reviewed phoneme recordings. | 1, then 2 | Confirmed source drift and executable shipped-code reproductions; learning/phonics improvements need teacher/device checks |
| Piano Parade | Preserve held notes/streak when pausing; let Space activate focused piano buttons. Then name the target note/chord accessibly and separate note hits, completed holds and rhythm timing. | 1, then 2 | Pause defect reproduced in shipped-code VM; Space conflict observed in browser; metric/source findings |
| Silly Story Builder | Correct sound-based a/an choices (honest/useful); strengthen helper-text contrast. Add beginner examples and an optional identify/revise-one-word activity while keeping creative text and Surprise me examples. | 1 small correction, then 2–3 | “a honest penguin” reproduced in browser and source diagnostic; grammar-mastery bypass is a learning-evidence issue, not a failure of creative story making |
| MathQuest | Fix dashboard Secure counting of hinted answers; preserve working gradual progression. Add complete graph/geometry alternatives, focus-safe controls and a guided session route. | 1, then 2–3 | Five hinted first responses meet Secure in executed diagnostic; accessibility/source findings; guided route is a design opportunity |
| Sentence Bridge | Keep needs-teacher-review answers separate from known mistakes; let teacher adjudication update the current result. Add contrastive same-vocabulary distractors and anonymous learner slots rather than real-name prompts. | 2 | Natural reordered Korean rejected by finite matcher; unresolved result affects accuracy/progression in code; names are deliberately persisted locally, not a proven remote leak |
| Little Word Garden | Preserve current content/practice controls; separate simple grammar from short text and tag concepts within existing Tricky words. Improve focus after slot selection, add a useful skill recap, optimize large room art. | 2–3 | Source focus/skill-filter findings; helpful feedback seen in browser; asset sizes measured; short-session preset/recap are design opportunities |
| Mystery Rescue | Make reveal challenges reinforce the mystery word's meaning, sounds or structure, or clearly label mixed review. Separate assisted rescue from independent inference; retain nonvisual clues when choosing zoom mode. | 2–3 | Unrelated quiz buying zoom observed in browser/source; design-alignment opportunity, not evidence that clue play lacks value |
| Moon’s Game Corner homepage | Fix Catcher routing/version drift, add synchronization checks and clear skill/prerequisite/session descriptions. Use a small MathQuest thumbnail instead of the full atlas and review external font requests. | 1 for route; 2–3 for others | Source and byte comparison; actual card route; measured payload/source network dependencies; homepage is a launcher, not a learning game |

## Recommended fix order and acceptance checks

1. **Letter Catcher canonical route and reliability (QA-001/003, DEV-001/002).** Choose an authoritative implementation and synchronize its entire distribution, not just app.js. One accepted word must create exactly one completion/transition. Both denied storage reads and writes must still allow tutorial/start in memory. Preserve saved teacher settings: changing origins does not automatically migrate local data.
2. **Piano pause and Space (QA-002, A11Y-03).** Manual pause, hidden tabs, blur and opening settings must not grade a held note as an early-release mistake. Resuming must not award an onset twice. Space on a focused key/control should perform its native activation; pause shortcuts should avoid stealing it.
3. **Story Builder articles (CW-001).** Add pronunciation-aware supported-word exceptions/teacher overrides for honest/useful and similar cases. Check actual rendered stories and preserve open creative writing rather than rejecting unfamiliar words.
4. **MathQuest independent evidence (LA-01).** Five hinted successes must not display independent Secure. Keep assisted success positive and visible, retain existing progression, and label historical aggregates honestly when assistance cannot be reconstructed.
5. **Bridge grading and privacy defaults (LA-02, SP-01).** Use correct/incorrect/needs-review states; teacher acceptance of a valid reordered translation must update the current session correctly. Do not broadly accept wrong tense/negation. Use generated anonymous slots, deletion controls and deliberate separation of content exports from learner records.
6. **Shared accessibility and privacy refinements.** Make target information available beyond canvas/color; fix focus after screen replacement, contrast and shortcut conflicts; retain text clues for visual modes and a reduced-motion alternative. Catcher's name input only enters the local completion message in reviewed source; it is still inconsistent with the no-player-name default but has less exposure than Bridge's saved profiles. Prefer invented explorer labels. Review external fonts, local-versus-remote speech, adult-only media controls, provenance and deletion notices without removing requested teacher tools by assumption.
7. **Payload and learning-depth pass.** Garden distribution is about 23.8 MB, mostly artwork; optimize and load only needed rooms. The homepage should use a small card derivative of MathQuest art. These are measured file budgets, not measured three-second load failures. Then pilot Garden short sessions, Story revision, mystery-aligned reveals and changed-item checks with real children.

## Evidence and limits

The source snapshot is identified by [fingerprints.json](fingerprints.json) and [scope.md](scope.md). All five repositories were clean at the reviewed commits. [Variant comparison](variant-comparison.json) establishes that Sentence Bridge's six bundled files match the standalone source, while all three shared Letter Catcher files differ and the homepage variant omits newer modules/audio.

The coordinator's [browser smoke notes](browser-smoke.md) record real but limited desktop managed-browser observations, including Piano Space, Story Builder's article error and several game starts. They do not establish full game completion, real Android/iPhone/tablet behavior, multi-touch accuracy, measured audio pronunciation, full screen-reader usability, ten-minute stability, or safe hosting/logging behavior. No real child playtest, validated learning gain, retention result, or exhaustive native-speaker Korean review was performed. Missing formal age/goals/specification files also limit curriculum/goal certification.

The [Learning Analyst report](learning-effectiveness.md) distinguishes supported practice, independent evidence and simulated learner scenarios. The [supervised playtest plan](playtest-plan.md) gives a practical next step. Keep responses/results on device by default; no analytics service or player-data export is authorized by this review.

## Specialist evidence

- [QA findings and executed tests](qa.md)
- [Developer review](developer.md)
- [Accessibility review](accessibility.md)
- [Safety and privacy review](safety-privacy.md)
- [Learning design](learning-design.md)
- [Game design](game-design.md)
- [Content review](content.md)
- [Art and audio review](art-audio.md)
- [Learning effectiveness](learning-effectiveness.md)
- [Browser smoke notes](browser-smoke.md)

Privacy review failures describe the studio contract and unresolved data-flow/license evidence; they are not findings of a confirmed data breach or legal certification. Some features predate this contract. Preserve useful requested features while resolving their default settings/adult workflow with the owner.

## Handoff

Review complete with findings. All issues remain OPEN; no fixes, accepted exceptions, new publication or release approvals are recorded. Next step: owner prioritizes an implementation batch, then the responsible specialists implement and re-test changed behavior against a new fingerprint. Recommended first batch is Catcher reliability and Piano pause/keyboard fairness, with the small Story Builder article correction alongside if desired.
