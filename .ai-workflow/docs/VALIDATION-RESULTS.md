# Validation Results — v1.7.0-rc.1

## Structural checks performed

- **Relative Markdown links:** 57 checked in this release package; no missing local targets. After the proposed three-step installation, 33 links inside the copied `.ai-workflow/` folders and 3 links inside installed skill folders resolved in a disposable Codex target.
- **Skill metadata:** The three `SKILL.md` files contain frontmatter with matching `name` and `description` fields; all refer to request validation.
- **Provider entry files:** Codex, Claude Code, and Gemini CLI instructions link to request validation and explain handoffs.
- **Mermaid graph static inspection:** Main workflow has 33 reachable nodes, 47 recognized edges. Orchestration subflow has 19 reachable nodes, 25 recognized edges. These numbers were checked with a lightweight graph scanner, **not a Mermaid parser**.
- **Manual-copy smoke test:** Copied the entire `framework/` and `docs/` directories into `.ai-workflow/`, all three skills into `.agents/skills/`, and the Codex entry file to the application root. Verified the resulting shared-policy, template, skill, and reference paths. An existing application README was preserved. Automatic merging into a pre-existing `AGENTS.md` was intentionally not attempted.
- **Archive:** ZIP created and integrity-checked; no corrupt entries detected.

## What these checks do not prove

- Mermaid syntax rendering in a Mermaid-capable editor, beyond simple graph reachability.
- Automatic discovery/activation of skills by a specific installed coding-agent version.
- Runtime evaluation of short tickets or inaccurate prompts, question quality, and whether the agent follows the correct step order.
- Real subagent spawning, independent workspaces, permissions, or failure recovery.
- Successful application builds/tests or improved delivery outcomes.

## Required next validation

1. Run `docs/workflow-scenario-tests.md` against a disposable sample project in the chosen provider, recording actual artifacts and observed behavior.
2. Check automatic and explicit skill activation, plus no activation for nonmatching requests.
3. Run a full-stack and blocked-environment case, then verify orchestration and G4 evidence are honest.
4. Inspect the actual Mermaid diagrams in the team's Mermaid editor; fix any parser/runtime incompatibility.

**Verdict:** Documentation **release candidate structurally checked**. **Runtime and product outcomes are not yet validated.**
