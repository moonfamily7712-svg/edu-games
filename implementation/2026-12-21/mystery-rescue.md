# Mystery Rescue improvements

Implemented locally by the coordinating Game Developer. No deployment or remote source push.

- New default focused reveal tasks use the current mystery's actual clues and category. Teacher settings retains the existing mixed skill question bank as a separate option. Existing pending quiz state is preserved on resume, then new tasks use the configured focus.
- Recorded whether discoveries were first-try without extra help, assisted, or legacy results with no recorded assistance evidence; summary is labelled practice rather than mastery. Existing scores and helpful retries remain.
- Correct aliases now explain the displayed target spelling instead of implying the synonym was wrong.
- Added a text-clue alternative for zoom-only mode and restored keyboard focus after updates; successful challenge moves focus to the reveal button.
- Debounced draft typing writes to 300ms, with immediate flush on page exit and important progress changes. The same validated local save schema/teacher tools are retained.
- Added device-local speech guard and removed network font dependencies as part of the shared privacy pass.

Checks: check-rescue.mjs and check-rescue-improvements.mjs pass. The latter validates focused task answer/choice uniqueness for all260 items and tests independent/helped/historical recaps, synonyms and save hooks. Actual Chrome local preview resumed an old mixed quiz safely and then showed a new task: Which group fits this clue? 'I am a road vehicle used for work.' with Transportation as a choice. Focused clues remain supported practice; these checks do not prove vocabulary gains or comprehensive semantic unambiguity for arbitrary teacher-edited content.
