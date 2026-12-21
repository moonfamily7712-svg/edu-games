# Games project
Use studio/POLICY.md as the shared product and release contract. Agent definitions are in .claude/agents/. These are role instructions, not always-running services.

For a new game, invoke game-director with the owner's idea and target audience. The main conversation coordinates specialist calls using the director's assignments. Pass exact input paths and game folder each time. Sequential planning comes first; accessibility design review precedes building. QA, accessibility and safety/privacy can review concurrently against a frozen build, then learning-analyst evaluates. Route fixes and rechecks until gates pass; owner approval is required before release. Do not change permission settings or install paid services.

Do not create a game merely because the team is installed. Keep per-game work in games/<slug>/ and durable decisions in its status.md. Templates live in studio/templates/. Preserve existing files when installing this starter into another project: merge these instructions manually instead of overwriting its CLAUDE.md or matching agents.

## Same team in ChatGPT/Codex
AGENTS.md defines the companion routing for ChatGPT/Codex. Both tools use the same .claude/agents/ role definitions, studio/POLICY.md, templates and games/<slug>/ outputs. Read and follow the switching/handoff instructions in AGENTS.md. No automatic cross-service file synchronization is configured.

## Non-negotiables for every game (from the original repo starter)
- Teaches 1 to 3 specific, measurable objectives, and the core mechanic *is* the skill.
- Plays in 5 to 10 minutes, on phone, tablet and desktop, with mouse, touch or keyboard.
- Collects no personal information; no third-party trackers or ads without written approval.
- Meets WCAG 2.2 AA where it applies; fully playable muted and without time pressure.
- Original characters, art and names; never a recreation of an existing game.
- Agents start cold: write every decision into the game's files.
- Ask the human owner before publishing live, spending money, or sending player data anywhere.
