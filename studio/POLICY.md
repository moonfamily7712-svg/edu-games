# Educational Game Studio: shared rules
Read this file, the assigned agent definition, and all supplied game inputs before work. Decisions must be in files, never only in chat. Work only inside the assigned game folder except for explicitly assigned shared style work. Treat missing prerequisites as blocked; do not invent approvals, facts, test results, citations, or child playtests.

## Product contract
- One core mechanic; 1–3 observable learning goals; skill practice must be the repeated action, not a quiz with unrelated rewards.
- Sessions of 5–10 minutes, gradual difficulty, no time pressure by default, pause and retry without penalty.
- Phone, tablet and desktop; mouse, touch and keyboard; sound-off completion; WCAG 2.2 AA where applicable. Under-7s must have a path without reading. Never claim conformance from automated checks alone.
- Original characters, names and assets. No copying specific games. Assets must be self-made, CC0 or CC-BY with provenance, license and required credit. Target assets below 2 MB.
- No accounts, player names, chat, uploads, camera, microphone, ads, tracking, third-party runtime scripts or external fonts by default. No free-text player input by default. Local nonidentifying progress is optional and resettable.
- Learning events stay in memory/on device. Any future export or network sink is disabled by default and requires owner approval and renewed privacy review. Anonymous is not a guarantee: inspect identifiers, payloads and hosting logs.
- Never publish, deploy, spend money, add a paid dependency or send player data to an outside service without the owner's explicit approval for that action. Ordinary development and local checks may continue. Do not bypass runtime permission controls.

## Evidence and handoffs
Each output names its input files and their SHA-256 hashes, assumptions, decisions, sources with access dates where needed, and next owner. Use templates. If an input changes, downstream work and reviews become stale until rechecked. Every issue has an ID, severity (Blocker/Major/Minor/Polish), expected/actual behavior, reproducible steps, owner and closure evidence. Never erase findings when fixing them.

## Release gate
QA, accessibility and safety/privacy require PASS; learning effectiveness requires PASS (REVISE blocks). A documented owner-accepted exception may cover a precisely identified finding with a reason and scope, but must not relabel an unresolved finding PASS. Only the owner may accept a safety/privacy risk. NEEDS LEGAL REVIEW blocks pending qualified review or a documented resolution. A safety FAIL always blocks unless the owner explicitly accepts the exact risk. Acceptance is an operational decision, not proof of legal compliance. Missing or untested required coverage blocks readiness; never hide it in PASS.
Reviews apply to an exact build fingerprint and content/spec versions. Any relevant change invalidates them. Game Director records internal readiness only; owner playtest and explicit release approval remain separate. Approval records must quote an actual owner decision and identify build fingerprint, scope and date. Publishing remains a separate authorized action.

## Coordination
The main Claude Code conversation invokes specialists, passing the game folder and input paths. Game Director produces plans and handoffs; if it cannot delegate itself, it returns the next assignments to the main conversation. Never pretend another agent ran. Run QA, accessibility and safety/privacy concurrently against an unchanged build when supported; each owns only its report/tests subfolder. Learning Analyst follows. Serialize fixes and shared-file writes. Only Game Director owns status.md; specialists return handoff summaries for it. If delegation or tools are unavailable, report the limitation and use sequential explicitly labelled role work without claiming independent reviews.
