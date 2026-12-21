# Little Word Garden improvements

Implemented 2026-12-21. Baseline commit: a96dc670dd8d28f1b5b12c5609d1ab335d041da6. Inputs: studio/POLICY.md, AGENTS.md, Game Developer role, audit/2026-12-21 learning-design, content, accessibility and game-design findings. All changes are local and uncommitted; no publication or push.

## Changes

- LD-WG-01: Tricky words remains the existing category, including all 24 quantifier and 36 helping-verb items. Added independent concept controls for word meaning/homophones, quantity, basic be, do/does/did, continuous, modal/base verb, perfect and passive. Foundations selects the first three; All restores every concept. Sentence length remains a separate reading-load setting. Existing saves without concepts migrate to All, preserving teacher intent and advanced content. Controls are exported/imported with existing skill options. Current Tricky words questions show the suggested concept label.
- Concept suggestions are derived from the question/options/explanation and can use a known q.concept field where authored. They are not a complete grammar parser, and custom teacher rows should be checked. The teacher retains explicit control rather than silently deleting advanced items.
- Added a student-menu short practice choice of five questions while retaining ten-question default and single/mixed skills. Pause/resume preserves the same item/session length.
- LD-WG-02: Practice recap now separates first-attempt unhinted answers from supported/retried completion, with per-skill counts. Spelling given letters and extra help count as support. Read-aloud itself is not penalized. The recap explicitly calls this practice progress, not mastery; continuing resets the round's evidence.
- A11Y focus findings: selecting/re-rendering a spelling slot restores focus to its replacement. New question headings receive focus; correct answers move to the next-action button; wrong disabled choices move to the next enabled answer; summary moves to Keep going. Feedback is a polite live status.
- Content: existential There now introduces something that exists, with a There is construction hint rather than suggesting a demonstrative/place-pointer interpretation.

## Verification

Executed all six shipped scripts successfully:

- node check-skill-options.cjs
- node check-continuous-practice.cjs
- node check-helping-verbs.cjs
- node check-quantifiers.cjs
- node check-feedback.cjs
- node check-picture-compounds.cjs

Added and passed node check-learning-support.cjs. It loads the shipped full game scripts in the existing VM fixture (with focus tracking), checks core concept examples, preserved advanced content and persisted filter migration, five-question completion, wrong-answer/hint separation, reset/continue, and answer/summary/question/slot focus.

After the final concept-label adjustment, reran the new test and continuous-practice script; both pass. These are source/VM regressions, not actual browser/screen-reader/physical-device tests.

## Remaining evidence limits and next owner

The parent coordinator owns artwork compression and any global font changes. Adventure-wide independent-learning statistics and validated mastery are not claimed; the new evidence recap covers continuous practice. Concept classification of arbitrary custom prose, screen-reader usability, actual mobile tap/focus behavior and child learning gains require further checks. No new phonics recordings or services were introduced. Existing reviews must be rechecked for the changed fingerprint, not relabelled PASS automatically.

## Changed-file SHA-256

| File relative to Garden checkout | SHA-256 |
|---|---|
| dist/index.html | 939b6ae4e73c4b5910567dbf6c7b662d4f06b108ead151edbe76016402b5b1ee |
| dist/assets/skill-options.js | 91760b59446c8b6b3f06846d1ceed45fffd909896e502c1b344fe1ac9cda7e23 |
| dist/assets/continuous-practice.js | 63a3b91ef8a42dccc40b34394bbd907c7ddb55ad50b08649c396a5a21f00858b |
| check-learning-support.cjs | 87506ba52272ef7594b637346c82957272f4678330a23ced49c72ec74063b77f |

Next owner: main coordinator/QA reruns integration checks after shared asset changes, then accessibility/learning reviewers verify the revised behavior.
