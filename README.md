# Game Studio Agent Team

Ten Claude Code subagents that work together to design, build, review and improve educational web games for children.

## The roles

| # | Agent | Role | Produces |
|---|-------|------|----------|
| 1 | `game-director` | Producer: brief, ordering the work, status, final sign-off | `brief.md`, `status.md` |
| 2 | `learning-designer` | Instructional design: objectives, standards, misconceptions, mastery | `learning-spec.md` |
| 3 | `game-designer` | Core loop, mechanics, levels, difficulty, rewards, screens | `design.md` |
| 4 | `content-writer` | Question bank, hints, feedback, story, all on-screen text | `content.json`, `copy.md` |
| 5 | `art-audio-director` | Look and sound, asset specs, assets and licenses | `art-spec.md`, `assets/` |
| 6 | `game-developer` | HTML5 build: responsive, fast, accessible, embeddable | `build/` |
| 7 | `qa-tester` | Play-tests, devices, edge cases, bug reports, automated tests | `reviews/qa.md`, `tests/` |
| 8 | `accessibility-reviewer` | WCAG 2.2 AA and game accessibility audit | `reviews/accessibility.md` |
| 9 | `safety-privacy-reviewer` | COPPA / UK-EU children's privacy, dark patterns, content, licensing. Can veto release | `reviews/safety-privacy.md` |
| 10 | `learning-analyst` | Does it teach? Simulated learners, analytics plan, playtest plan | `reviews/learning-effectiveness.md` |

## How a game flows

```
idea → game-director (brief)
     → learning-designer → game-designer → content-writer → art-audio-director
     → game-developer (build)
     → qa-tester + accessibility-reviewer + safety-privacy-reviewer   (in parallel)
     → learning-analyst
     → game-developer fixes → reviewers re-check → owner approves → publish
```

## Install
Copy `.claude/agents/`, `CLAUDE.md` and `templates/` into the root of your games repository (or put the agent files in `~/.claude/agents/` to use them in every project). Then in Claude Code: "Use the game-director to start a new game: <idea>".
