# Educational Game Studio
Shared ChatGPT/Codex and Claude Code workflow with 10 specialist definitions. Five source repositories contain seven existing games plus the homepage. Local improvements are in progress; this workspace has not republished them.

## Install
1. Extract the ZIP into your Games project root, including hidden .claude/agents/. If files already exist, compare and merge rather than overwrite; preserve your existing CLAUDE.md.
2. Open that folder in Claude Code and start a new session so it discovers the project agents. Inspect the definitions if needed. No extra packages, API keys, paid tools or experimental team settings are required for these files themselves. Claude Code access and usage are separate.
3. Ask: “Use the game-director to start a new game: <idea>. Target age: <age>.”

Useful prompts:
- “Use the game-director to show the current status of games/<slug> and continue the next unblocked stage.”
- “Review games/<slug> with QA, accessibility and safety/privacy against the same unchanged build, then use learning-analyst. Report what could not be tested.”
- “Prepare the game for my local playtest. Do not publish.”

The main conversation coordinates calls if the director subagent cannot delegate. Parallel reviews are optional; sequential reviews still work. Agents are fresh role-based tasks, not permanent autonomous processes. They share files and inherit the session's actual tools and permissions. Missing browser, screen-reader, generation or web tools must be reported, never simulated as completed checks.

## Layout
- .claude/agents/: all 10 roles.
- CLAUDE.md: project instructions.
- studio/POLICY.md: shared contract, handoffs and release gates.
- studio/templates/: copy into each new games/<slug>/ folder; placeholder reviews are not passes.
- studio/TEAM.md: role ownership and pipeline.
- studio/validate_setup.py: standard-library-only package structure check.
- games/: imported source checkouts, each with status.md and code under .sites-checkout/.
- audit/2026-12-21/: original source review and baseline evidence.
- implementation/: implemented changes, rechecks and remaining work.

## Verification
Run `python3 studio/validate_setup.py` from the project root. This validates package structure, frontmatter basics and the template content contract. It is not a Claude runtime test or a game review. Run `python3 studio/check_games.py` to check all current games, syntax, rendered asset paths and speech safeguards. It writes `implementation/latest-checks.json` with results and exact distribution hashes; it never commits, pushes or publishes. Actual touch devices, screen readers, teacher and child playtests remain separate.

## Release
All four reviews must apply to the exact build and pass, or carry an explicit scoped owner exception under the shared policy. A missing required test blocks readiness unless explicitly accepted. A real owner playtest and explicit approval follow internal readiness. Nothing publishes automatically. Review prompts are workflow controls, not a sandbox or a legal certification.

## Format reference
Claude Code official subagent documentation: https://code.claude.com/docs/en/sub-agents (checked 2026-12-21). Uses project-local Markdown definitions with name and description YAML frontmatter; model and tools are omitted so the active session supplies its defaults and permissions.

## Working here and in Claude
The team is configured in this workspace through AGENTS.md, which tells ChatGPT/Codex how to delegate the same canonical role definitions used by Claude. The role definitions are reusable instructions; actual workers are created as tasks require them, not left running while idle. No separate permanent ChatGPT agent registration is implied.

Use either assistant to start a game or resume games/<slug>/status.md. Transfer the latest project folder or use a shared repository when changing environments; neither assistant automatically receives the other's files or messages. AGENTS.md and CLAUDE.md point to the same roles, policy and templates, so changing one role definition changes the intended workflow for both.
