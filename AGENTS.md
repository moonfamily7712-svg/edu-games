# Games: shared educational game studio

This project uses the same 10 specialist roles in ChatGPT/Codex and Claude Code. The owner explicitly authorizes specialist delegation for game work. Do not start a new game merely because this setup is loaded.

## Shared source of truth
Read studio/POLICY.md before game work. The canonical role definitions are the ten Markdown files in .claude/agents/; despite the directory name, their responsibilities apply to both assistants. Read the full assigned role definition, ignoring its Claude-specific frontmatter when passing instructions to a ChatGPT/Codex worker. Do not maintain a second, divergent set of role prompts.

| Role | Definition |
|---|---|
| Game Director | .claude/agents/game-director.md |
| Learning Designer | .claude/agents/learning-designer.md |
| Game Designer | .claude/agents/game-designer.md |
| Content Writer | .claude/agents/content-writer.md |
| Art & Audio Director | .claude/agents/art-audio-director.md |
| Game Developer | .claude/agents/game-developer.md |
| QA Tester | .claude/agents/qa-tester.md |
| Accessibility Reviewer | .claude/agents/accessibility-reviewer.md |
| Safety & Privacy Reviewer | .claude/agents/safety-privacy-reviewer.md |
| Learning Analyst | .claude/agents/learning-analyst.md |

## How to run the team here
The main assistant coordinates. For a new game, delegate to Game Director with the owner's idea and target audience. Pass its role definition and shared policy explicitly. The Director writes the brief/status and returns assignments; the main assistant invokes each specialist at the correct stage. Use actual available sub-agent tools for role assignments, not a claim that role files register permanent agents. Keep specialist work separate where delegation is supported. If delegation is unavailable, disclose that and perform explicitly labelled sequential role work; do not claim independent reviewers ran.

Order: Director → Learning Designer → Game Designer → Content Writer → Art & Audio Director → accessibility design review → Developer → frozen-build QA/accessibility/safety reviews → Learning Analyst → fixes and rechecks → owner playtest and approval. QA, accessibility and safety reviews may run concurrently, each with separate output ownership. Respect runtime concurrency limits and queue remaining roles; ten roles do not require ten simultaneous workers. Avoid nested delegation: specialists return handoffs to the main assistant. Do not force a different model; inherit the active session unless the owner requests otherwise.

Pass the exact game folder, role definition, policy, prerequisite paths, allowed output paths and completion criteria to every worker. Each must read current files, record evidence and save its outputs. Director alone owns status.md. Reviewers do not fix production files or edit each other's reports. All required review gates and approval rules in studio/POLICY.md apply in both tools.

## Switching between ChatGPT and Claude
Keep work in games/<slug>/ using the shared templates. Before a switch, update status.md with stage, input/build fingerprints, completed work, unresolved findings, decisions, actual approvals and exact next assignment. On resuming, read status.md and the current prerequisite files; never rely on the other conversation's memory. Reconcile file changes before continuing; stop on conflicting edits. Use the same repository/folder or explicitly transfer the latest project files. ChatGPT and Claude do not automatically share files, chat history or running workers. Do not claim a sync exists unless verified.

Continue an existing game with: "Use the studio team to resume games/<slug> from status.md."
Start a new game with: "Use the studio team to create <idea> for <age/grade>."

No publication, spending or external player-data transmission without actual owner approval. Setup alone is not release approval. No game has been started by this setup.
