# Piano Parade implementation — 2026-12-21

Scope: local implementation under the user’s “Make the improvements” instruction. The Game Developer specialist changed only `dist/piano/` and Piano-specific tests in the homepage checkout. No push, publication, paid dependency, new service, or player-data transmission. Changes remain uncommitted for review. Root coordinator owns integration and review gates.

## Implemented

- **QA-002: fair pause/blur/settings/hidden-tab holds.** The song clock advances to the pause moment once, then pauses. Active long notes enter a suspended set while physical/audio input is released without calling the scoring-release method. Continue requires those note keys to be pressed again. The song clock stays frozen until every suspended chord key is re-established, preserving remaining hold duration. Re-pressing attaches to the existing note rather than scoring another onset. Exit/restart clear suspended state. This avoids the previous loss of hold bonus/streak caused solely by pausing.
- **A11Y-03: native focused Space activation.** Global Space does not intercept buttons, links, summaries or ARIA buttons. Space on an unfocused play surface still pauses/resumes; Escape still pauses. Existing note mappings remain available.
- **A11Y-02 / CW-008: named note/chord cues.** Accessible live feedback identifies the next/due pitch or chord, describes current holds, and names suspended keys. Repeated draw frames only replace the live string when its content changes. The canvas and keyboard reference that description. Instruction text wraps on small screens. Overlay focus moves to Continue/Play again, underlying piano keys become inert during overlays, and Continue returns focus to a required key.
- **LD-PP-01: honest learning feedback.** Practice says “Correct note!” rather than timing “Perfect!”. The result separately reports correct note starts, completed long notes and rhythm timing. Practice explicitly says timing is not graded. Scoring adds hold completion only once; early release keeps its key-start result while showing no completed hold.
- **A11Y-12: calm practice.** A new Calm practice setting replaces falling notes with steady note/chord cards in practice mode. It initially follows the device’s reduced-motion preference unless saved settings override it. Timing mode remains explicitly rhythmic. Existing untimed Practice and 60 songs, including both Canon arrangements, remain intact.

## Verification

Command: `node --test games/moons-game-corner/.sites-checkout/tests/piano*.test.cjs`

Result: **18 tests passed, 0 failed**. This includes all 10 original tests and eight additional regressions: suspended hold fairness/no duplicate onset, chord re-establishment, focused-button Space, named cues/practice wording, settings/repeated pause, actual blur/visibility handlers, separated result metrics, and identical steady-card geometry while the practice clock changes. Original tests still cover all 60 song schemas and model-complete every song in both modes, keyboard mapping, repeat suppression and mixed touch/keyboard chords.

`node --check` passed for app.js and engine.js. Tests use the shipped code in Node pure-model/VM DOM stubs. They are not physical multi-touch, operating-system screen-reader, audible pronunciation or browser conformance tests. The coordinator must browser-check actual focus, native Space activation, resume interaction and calm presentation before release.

## Remaining limits / next owner

No new songs or beginner curriculum path were added: existing filters already expose beginner single-note songs. Timing results are gameplay feedback, not validated music learning assessment. Continued teacher/child/device playtesting remains appropriate. Independent QA and Accessibility reviewers should recheck these changes against the hashes below; old audit verdicts were not relabelled PASS. Root coordinator owns source synchronization and publication decisions.

## Changed-file SHA-256

- `dist/piano/app.js`: `eb7a3d92e781903b8e8d67cc1ee7f23f7998b3ebc3c057ee560dd7309d54833e`
- `dist/piano/engine.js`: `ad5b56d8f16433b4d821732d16379c99454d7bccfa3e43709aa2e677b873c438`
- `dist/piano/index.html`: `7f8d933bc6636a6109b78985020cb5a936d52b13096e3b5cd188ee389ce40dc2`
- `dist/piano/style.css`: `ad7d84913ef66abdb6206ad6320596bccb534dc8a8ebe69bcbdafee21ec84351`
- `tests/piano-controls.test.cjs`: `e446b355b39209cc0744fd6101cc8b3c0f31afa6df942b19af4a51bceee824d3`
