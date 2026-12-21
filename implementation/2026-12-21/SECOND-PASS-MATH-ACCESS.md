# MathQuest: described mathematics second pass

Implemented locally as Game Developer with accessibility-design scope. No publication, push, browser automation, installation or subdelegation. Previous implementation is preserved; this is an additive layer loaded after the existing wrappers.

## Concrete improvements

- Saved **Task representation** choice in teacher settings and relevant questions: Diagram and controls, or Described mathematics and controls. The representation choice does not consume a hint. It preserves the same question, current rotation/reflection/coordinate state and original answer validator. A completed question cannot be reset by switching representation.
- Protractor questions have a described scale route. The learner receives the same raw divisions as the picture: count of complete ten-degree intervals and additional one-degree intervals from the zero baseline. They calculate the requested degree total; the answer is not inserted into the text. The UI explicitly explains that this is scale-interval mathematics, not a claim to test visual protractor alignment.
- Main transformation tiles describe the actual dark dot and inside bend of the L relative to the tile center. Descriptions are computed from the renderer's actual landmark coordinates with the same SVG reflection/clockwise-rotation order. All eight quarter-turn/reflection states have distinct descriptions. The target does not reveal its rotation/reflection answer pair.
- Supplementary mosaic challenges describe target/current positions and both actual landmarks while keeping the same move/rotate/reflect buttons and validator. The current description is live; keyboard focus is restored to the selected action after redraw. The mosaic's inside bend uses its real renderer coordinate, rather than assuming the main tile geometry.
- Supplementary clock-angle puzzles give the existing clock time and the learner's current beam setting without exposing the computed target angle. The learner reasons about the hands, then sets the same range control.
- A separate on-device representation ledger records correct/all **responses** for these task routes. Record view labels this as practice counts, not visual-measurement or mastery evidence. Existing mathematical answer checks, progression and historical independent-evidence handling remain unchanged.
- Responsive described panels, semantic description lists, labels and native select/range/button controls are retained. New strings use existing English/Korean switching.

## Verification

All **14 current MathQuest scripts pass**, including the 13 previous scripts and new `tests/mathquest-described.test.cjs`. The new regression loads actual shipped wrappers and tests eight distinct primary and eight mosaic orientation states, protractor interval data/answer masking, clock target masking, same input state/validator, separate route counts, locked-state safety, and actual module inclusion. JavaScript syntax and `git diff --check` pass. Exact logs: `mathquest-second-pass-tests.json`; changed-file hashes: `mathquest-second-pass-hashes.json`.

## Honest limits and next handoff

These routes provide additional ways to practise the mathematical relationship. They do not make text scale calculation identical to the perceptual skill of physically aligning a protractor. They do not certify arbitrary teacher-authored shapes, real screen-reader speech/focus behavior, touch targets or child understanding; operating-system/browser and educator playtests remain necessary. Visual mode remains the default, both routes stay selectable, no timer or external service was added. No complete WCAG or learning-gain claim is made.

Next: coordinator/QA includes the new module in final syntax/asset checks and fingerprints; coordinator can browser-check Teacher → Described mathematics and an angle/shape question. Director alone updates shared status.
