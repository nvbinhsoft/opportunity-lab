# Runtime Capability Check — Initialize Without Guessing

> **Purpose:** Check whether the selected AI coding provider can actually delegate before the workflow depends on an independent reviewer or parallel agents. This is **provider-neutral**; provider-specific details belong in [Tool Compatibility](../../docs/tool-compatibility.md). Follow [Agent Orchestration](agent-orchestration.md), [Quality Gates](quality-gates.md), and project permissions. A Markdown policy cannot enable a tool the runtime withholds.

## During explicit workflow initialization

After discovering the root provider instructions, installed skills, project facts, and relevant safe configuration, inspect **only accessible, nonsecret evidence**:

1. **Provider/session:** Identify the actual running coding assistant and version if available. Do not infer the active provider merely from copied files.
2. **Configured or documented:** Inspect only relevant provider controls (e.g., explicit delegation disablement, tool allow/deny rules, available agent definitions). Avoid dumping full user configuration, credentials, or unrelated environment variables. An absent toggle is **not** proof of disablement.
3. **Available in this session:** Check whether the provider actually exposes a usable delegation tool and any permission restrictions. A locally installed skill, agent definition, or config file is not evidence the current session can delegate.
4. **Execution verified:** A separate agent successfully completes a narrowly scoped, **authorized, read-only** probe and returns distinct evidence. This step is **optional** during initial setup: do not spawn an agent, spend additional tokens, change provider settings, or run commands simply to prove availability without explicit approval for the probe.

Report a short result using these separate dimensions:

| Dimension | Suggested values | Evidence |
|---|---|---|
| Provider | Codex / Claude Code / Gemini CLI / other / unknown | Actual runtime or clearly labeled inference |
| Configuration | Permits / Restricts / Unknown | Specific safe settings or effective permission checks |
| Current-session delegation | Available / Unavailable / Unknown | Delegation tool actually exposed or unavailable |
| Execution probe | Passed / Failed / Blocked / Not run | Real separate-agent invocation and returned result, if authorized |
| Independent review for current feature | Passed / Failed / Not run / Blocked | Actual review result, **never** inferred from setup |

When a capability is not available, state **what is blocked, the smallest setup step for that provider, and whether the user needs to act**. Continue eligible single-agent work; do not claim independent review. A high-risk task still follows the required-review gate.

## Preserve configuration and project ownership

- **Never auto-enable subagents, edit machine-level settings, alter permissions, create provider agent files, or install extensions** as a side effect of initialization. Describe choices and request the needed authorization for any change.
- Keep provider-specific setup in provider docs; don't impose Codex TOML keys on Claude Code or require Claude agent teams for ordinary subagents.
- Do **not** put volatile machine-level capability results, personally identifying paths, permission details, or per-session test logs in a committed `.ai-workflow/project-profile.md`. It may identify the selected provider and relevant checked instruction/source paths, but live availability belongs in the initialization response and must be rechecked when delegation matters.

## Before actual delegation (every relevant task)

Refresh only the checks that matter for **this** session: tool exposure, permissions, scope, safe isolation, and task risk. Do not re-run the optional probe on every task. Announce actual agent roles only after they launch. If a required independent review cannot run, report `Independent review: Not run` / `Blocked` as applicable and keep G4 pending under [Quality Gates](quality-gates.md).

**Important distinction:** Subagents are separate sessions/contexts or delegated worker threads. Loading `code-review/SKILL.md` in the implementing agent's own context is **not** independent review.