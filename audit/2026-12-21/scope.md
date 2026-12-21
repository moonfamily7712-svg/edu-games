# Existing-games review scope

Date: 2026-12-21 (Asia/Seoul)  
Owner request: “Using the agents check each game and see if there are any improvements that can be made.”  
Task: review only; produce supported improvement recommendations. No production edits, fixes, pushes, deployments, new services, spending, player-data exports or release approvals are authorized by this audit.

## Inventory and entry points

| Game/surface | Repository folder | Entry point within checkout | Notes |
|---|---|---|---|
| Little Word Garden | games/little-word-garden/.sites-checkout/ | dist/index.html | Separate Site; self-contained HTML plus assets |
| Silly Story Builder | games/silly-story-builder/.sites-checkout/ | dist/index.html | Separate Site; stories.js, narrator.js and speech.js |
| Little Letter Catcher | games/little-letter-catcher/.sites-checkout/ | dist/index.html | Standalone variant; compare homepage bundle dist/letter-catcher/ |
| Sentence Bridge | games/sentence-bridge/.sites-checkout/ | dist/index.html | Standalone authoritative; homepage bundle currently byte-identical |
| MathQuest | games/moons-game-corner/.sites-checkout/ | dist/mathquest/index.html | Embedded homepage route; MathQuest docs/tests are in repository root |
| Piano Parade | games/moons-game-corner/.sites-checkout/ | dist/piano/index.html | Embedded homepage route; piano tests and PIANO-PARADE.md |
| Mystery Rescue | games/moons-game-corner/.sites-checkout/ | dist/mystery-rescue/index.html | Additional existing game discovered during audit; data.js, app.js, engine.mjs |
| Moon’s Game Corner homepage | games/moons-game-corner/.sites-checkout/ | dist/index.html | Navigation shell; not a learning game |

## Exact reviewed inputs

`fingerprints.json` records each of the five exact Git commits, clean tracked worktree state at audit start, SHA-256 of every tracked source/content/test/doc/asset file, and a reproducible aggregate fingerprint. Git internals and node_modules are excluded. The older `imports/MathQuest.html` Library snapshot is not the authoritative current game and is excluded from gameplay findings. Imported repositories are frozen throughout this review.

## Variant findings established by byte comparison

`variant-comparison.json` is reproducible inventory evidence, not a behavior test.

- Sentence Bridge: all six standalone and homepage-bundled files are byte-identical at these commits. The standalone documentation says its source is authoritative and the homepage copy should be synchronized after changes. Audit one engine/content set, but note deployment-origin and hosting differences.
- Little Letter Catcher: all three common files (index.html, app.js, style.css) differ. The homepage links to the bundled `/letter-catcher/` route, which lacks standalone audio-player.js, word-lists.js, word-list-notes.html, audio-credits.html and ten short-vowel MP3/OGG files. Review actual bundled behavior separately; absence alone does not establish a runtime failure.
- MathQuest, Piano Parade and Mystery Rescue share the homepage repository; preserve this layout and source identity.

## Prerequisites and honest limitations

These are pre-existing games made before this studio workflow. No completed per-game `brief.md`, `learning-spec.md`, `design.md`, `content.json`, `copy.md`, `art-spec.md` or four studio review reports are established by the imported inventory. Some repositories have development notes, inline content, existing tests, and implementation reports. Review current code/content and existing documented intent; label inferred learning goals and audience assumptions. Missing specifications limit formal alignment certification but do not block source-based improvement review. A README claim of prior testing is not current audit evidence.

The main assistant owns all managed-browser preview/activity. Specialist agents may inspect source and run available static/Node checks; they must not launch preview servers or independent browser automation. Real phones/tablets, screen-reader completion, long-session reliability and real child learning/enjoyment require explicit evidence and must not be claimed if not performed. Existing hosted public/custom status is not a new release approval. Legal/standards claims require current primary sources where relied upon.

## Specialist assignments and ownership

| Role | Review assignment | Allowed report output |
|---|---|---|
| Game Director | Inventory, frozen input hashes, scope, status, final synthesis | scope.md, fingerprints.json, variant-comparison.json, summary and game status.md |
| Learning Designer | Inferred measurable goals, prerequisites, level sequence, mastery and misconceptions across all games | learning-design.md |
| Game Designer | Skill-bearing loop, motivation/replay, unnecessary systems and session flow | game-design.md |
| Content Writer | Teaching/content correctness, ambiguity, grammar, hints/feedback and Korean language issues | content.md |
| Art & Audio Director | Visual learning clarity, asset sizing/provenance, sounds and motion defaults | art-audio.md |
| Game Developer | Code structure, input/audio/state reliability, variant drift and concrete implementation recommendations | engineering.md and own audit test artifacts |
| QA Tester | Execute available existing checks, edge-case investigation and reproducible defects | qa.md and own audit test artifacts |
| Accessibility Reviewer | Source/available-test barriers with exact criteria and manual-test limits | accessibility.md |
| Safety & Privacy Reviewer | Source network/storage/inputs/licensing and hosting uncertainties | safety-privacy.md |
| Learning Analyst | After other findings: skill-free shortcuts, evidence limits, prioritized learning improvements and supervised playtest plan | learning-effectiveness.md, playtest-plan.md |

All report paths are beneath `audit/2026-12-21/` unless the parent assigns a more specific subfolder. Each specialist owns only its report/test artifacts. Director alone edits `games/*/status.md`. Do not edit production checkouts or one another’s reports. Return findings to the coordinating assistant; do not subdelegate.

## Findings format and completion

For each issue: stable ID, game/variant, severity, observed versus inferred status, exact source path/line or executed reproduction, expected/actual behavior, learning/user effect, recommended fix and owner. Separate observed defects from optional improvements and untested coverage. Reports reference this scope and fingerprints. Game review gates remain unevaluated or failing as supported; never manufacture PASS. Final output is an actionable game-by-game improvement list with test limitations, not a release certificate.
