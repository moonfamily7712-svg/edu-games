# Educational Games Studio

This repository builds small, browser-based educational games for children, published on an online website.

## Team
Specialist subagents live in `.claude/agents/`. For any new game, start with the `game-director`, which writes the brief and runs the pipeline:

learning-designer → game-designer → content-writer → art-audio-director → game-developer → (qa-tester + accessibility-reviewer + safety-privacy-reviewer) → learning-analyst → fixes → release

## Layout
```
style/site-style.md          shared look for all games
templates/game-brief.md      starting point for every brief
games/<slug>/
  brief.md  status.md  learning-spec.md  design.md
  content.json  copy.md  art-spec.md
  assets/ (+ LICENSES.md)  build/  tests/
  reviews/ qa.md accessibility.md safety-privacy.md learning-effectiveness.md
```

## Non-negotiables for every game
- Teaches 1 to 3 specific, measurable objectives, and the core mechanic *is* the skill.
- Plays in 5 to 10 minutes, on phone, tablet and desktop, with mouse, touch or keyboard.
- Collects no personal information; no third-party trackers or ads without written approval.
- Meets WCAG 2.2 AA where it applies; fully playable muted and without time pressure.
- Original characters, art and names; never a recreation of an existing game.
- Agents start cold: write every decision into the game's files.
- Ask the human owner before publishing live, spending money, or sending player data anywhere.
