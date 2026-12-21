REVISE

# Learning effectiveness recheck after implementation

Date: 2026-12-21. Role: Learning Analyst. Scope: the local seven-game improvement batch, without editing production files. **The targeted learning-design corrections are supported by source inspection and regression tests. Full learning-effectiveness clearance remains incomplete.** This is not a finding that the changes failed, and it is not a study of children’s learning or enjoyment. No release/publishing approval is inferred.

## Inputs and verification

Read the studio policy, Learning Analyst role, existing audit, current five project status files, all six specialist implementation reports, and independent QA recheck. Imported baseline commits alone do not identify the changed build: use `qa/current-fingerprints.json` for exact distributions. The companion `learning-recheck-input-hashes.json` records the specific source/report SHA-256 values inspected here. Any later relevant change invalidates this recheck.

Independently reran these existing new regression commands, all with exit0:

- MathQuest: `node tests/mathquest-improvements.test.cjs` from the homepage checkout.
- Sentence Bridge: `node check-improvements.cjs` from its checkout.
- Story Builder: `node tests/improvements.test.cjs` from its checkout.
- Word Garden: `node check-learning-support.cjs` from its checkout.
- Mystery Rescue: `node check-rescue-improvements.mjs` from the homepage checkout.

These load shipped models/wrappers or VM application fixtures. Repeating tests corroborates behavior but does not create independent child evidence. QA separately reports30 current scripts passing,53 external JavaScript syntax checks, rendered asset checks and bundle parity. The coordinator separately reports real desktop browser observations: focused Piano C activated by Space for100points without pausing; a natural unlisted Korean response received pending review without reducing accuracy; an untimed Catcher word completed; Mystery’s next new challenge used its own clue. I did not use the browser or represent those as my own tests.

## Goal alignment and disposition

Objectives remain retrospective suggestions pending a teacher-approved1–3-goal brief per session.

| Game | Skill/action and changes verified | Remaining limits |
|---|---|---|
| MathQuest | Actual `xTrack` now counts independent first-correct evidence only for new evidence-version2 encounters without hints. Worked-help marks assistance too. `xEvidenceSummary` requires at least five independent first-correct responses and85% across new encounters. Historical aggregate progress is retained without inventing old independence. Existing gradual progression remains. | “Secure” is a transparent game rule, not a validated educational mastery instrument. Changed-representation transfer and full nonvisual geometry alternatives still need teacher/child testing. |
| Sentence Bridge | Advanced unknown strings use correct/incorrect/needs-review states. Pending answers do not enter accuracy or progression denominators. Teacher adjudication updates the current result once. Explicit hint/word-bank-button use is distinguished for automatic recommendations. Eight authored contrast sets and more relevant fallback distractors improve meaning discrimination. | Finite matching still needs teacher review; it cannot judge every natural translation. Some fallback distractors/gaps remain broad. Four evaluated independent responses support a game recommendation, not a validated placement diagnosis. Visible scaffold use is not fully observable if a learner reads rather than clicks it. |
| Little Word Garden | Tricky words keeps quantifier/helping-verb content. Concept controls are independent of sentence-length controls. Continuous practice records first-attempt answers without hints/given letters separately from support/retries, with5/10-question choices. | Concept inference for arbitrary custom prose is a bounded heuristic; teachers should check custom rows. Existing saves retain All concepts until the teacher selects Foundations. The recap is practice evidence, not general mastery, and does not cover every adventure action. |
| Silly Story Builder | Actual renderer regression verifies common sound-based article exceptions and teacher overrides. Per-context drafts protect effort. Optional Word Detective identifies a supplied prompt’s role and supports revision; creation/Surprise me are retained without claiming grammar mastery. | Any nonempty creative entry can still complete a story. That remains appropriate exploration if labelled honestly. Open-word pronunciation, actual part-of-speech correctness of an arbitrary entry, revision explanations and genre understanding need teacher judgment. The article rules are not universally correct English pronunciation. |
| Little Letter Catcher | Maintained complete distribution now serves the homepage. Untimed semantic letter selection removes required falling-note timing, dragging and life pressure. Existing target-word/next-letter scaffolds remain and the result reports points/words rather than phonics mastery. | A displayed spelling plus next-letter cue can be copied. Keep this as supported practice, then have a teacher try a new pattern-matched word without shown spelling. Reviewed pure consonant/grapheme recordings remain outstanding; TTS approximations are explicitly labelled, not newly validated. |
| Piano Parade | Named target notes/chords are available beyond glow. Pitch onsets, completed holds and rhythm timing are separate. Untimed practice says Correct note and does not claim timing accuracy. The pause/re-press tests prevent a pause from creating a false hold failure. | A gameplay score does not establish music-reading or retention. Real chord/multitouch timing, on-device audio and teacher-reviewed transfer to a different tune remain unmeasured. |
| Mystery Rescue | New focused tasks connect the current mystery’s first clue with another detail or its category, while mixed classroom review remains selectable. Word history separates first-try without extra help from assisted discoveries; old help-unknown results are labelled separately. Alias feedback recognizes another valid name and explains target spelling. | Two focused task forms can repeat across a five-stage reveal; they are supportive clue practice, not five independent demonstrations. Custom clue ambiguity requires teacher review. Reading/categorizing a clue is not the same as independent spelling. A resumed old mixed question may finish once before new focused tasks start, preserving its state. |

The homepage is a launcher rather than an eighth learning objective. Serving the same maintained Catcher and Bridge distributions removes an important inconsistency when comparing practice across entry points.

## Hypothetical learner walkthroughs

These are design scenarios, **not observed children or measured success rates**.

- **Struggling learner:** untimed Catcher, Garden Foundations/short practice, named Piano targets and safe retries reduce motor/reading burden. Teachers should verify that the new instructions and help are usable with sound off. Lack of an on-device voice can still require adult reading support for a young learner.
- **Typical learner:** use the supported activity first, then a short changed-item check without the relevant answer scaffold. Pending Korean alternatives should be reviewed before making a progression judgment. A practice recap should lead to a useful next attempt rather than pressure to chase a perfect score.
- **Advanced learner:** retain advanced grammar/content, music arrangements and MathQuest extension routes. Use varied representations and ask for a brief explanation to distinguish transfer from memorizing a task template. Short practice and optional reflection should remain optional rather than limiting challenge.

## Next evidence needed

Use the existing `audit/2026-12-21/playtest-plan.md`: a supervised5–10-minute session, a short before/after changed-item comparison, observations of help/confusion/replay choice, and one child-friendly question about enjoyment. Do not record names, voices, photos or identifying histories. The fewest useful local fields are item/skill ID, first-attempt outcome, support used, review status and changed-item result; no new external analytics service is justified.

Separate learning and fun findings. Check whether children can explain a choice or solve a changed example; separately observe whether they want to replay. No learning-gain estimate, retention result, native-speaker Korean certification, success-rate target, or actual child playtest is claimed here. Full physical-device, screen-reader, long-session and pronunciation review also remain outside this analyst’s evidence.

## Handoff

The priority code-level learning-evidence issues have meaningful fixes and passing targeted regressions. Keep the new independent/helped/pending distinctions and the existing creative/classroom options. Director should record the batch as implemented and tested locally, retaining remaining evidence gaps and the precise new fingerprints. Owner/teacher playtest and outstanding specialist checks precede release; no previous audit verdict is silently changed to PASS.
