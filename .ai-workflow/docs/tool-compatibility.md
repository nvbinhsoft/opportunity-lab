# Tool Compatibility — Shared Workflow, Different Tools

We maintain one process and one set of `SKILL.md` source folders. Each AI coding assistant has its own instructions, skill discovery, subagent behavior, and permission controls.

| Tool | Project instruction | Project skills |
|---|---|---|
| Codex | `AGENTS.md` | `.agents/skills/<name>/SKILL.md` |
| Claude Code | `CLAUDE.md` | `.claude/skills/<name>/SKILL.md` |
| Gemini CLI | `GEMINI.md` | `.gemini/skills/<name>/SKILL.md` (also supports `.agents/skills/`) |

The corresponding entry files are under `framework/providers/`. Choose one provider when first adopting the workflow. If an app already contains an instruction file, merge the relevant references rather than overwrite it. See [manual adoption](manual-adoption.md).

The `SKILL.md` source files use portable `name` and `description` metadata. **Discovery does not guarantee activation**. Explicitly test skill use with your installed tool and verify that it follows the shared quality and approval policies.

If an assistant cannot use subagents or native skills, the same engineering process can still run with one agent and ordinary prompts. Instruction files cannot bypass sandboxing, grant access, or enforce review approval.

## Runtime subagent capability — Codex and Claude Code first

Follow [Runtime Capability Check](../framework/core/runtime-capability-check.md) on **explicit workflow initialization** and refresh the relevant live checks before real delegation. Distinguish **documented/configured**, **available in this session**, and **successfully executed**. Inspect only the configuration needed for the question; never dump secrets, modify user settings automatically, or assume an agent definition starts an agent.

| Provider | Check on initialization | Separate reviewer for implementation | Common trap |
|---|---|---|---|
| **Codex CLI** | Identify the actual CLI session/version; inspect current delegation tools and relevant accessible `~/.codex/config.toml`/overrides if necessary. Current Codex documentation describes `agents.enabled` and `features.multi_agent` as delegation controls (defaults may vary by version/environment). | Delegate a genuinely separate read-only review of the integrated diff; give the reviewer the repo `code-review` skill instructions and actual task criteria. Inspect agent threads (for example, `/agent` in supported CLI versions) to confirm a launch. | Installed `.agents/skills/code-review` or `.codex/agents/` files do **not** prove a review subagent launched. Never change global TOML automatically. |
| **Claude Code** | Identify the actual Claude Code session/version; inspect whether the **`Agent` tool is available** and whether effective user/project/managed settings deny `Agent` or restrict agent types. Inspect relevant `.claude/agents/` definitions if present. | Dynamically delegate bounded frontend/backend implementation through available general-purpose workers, and delegate independent review to a **genuinely read-only worker** (such as built-in Explore if its tools are sufficient). Pass actual diff/contract, skill path, and permissions/isolation rules. A natural-language “don't edit” instruction on a general-purpose worker does not itself restrict write tools. No `.claude/agents/` files are required for default dynamic delegation. | **Subagents are not agent teams.** `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` is for a separate experimental feature and is **not needed** for ordinary `Agent` subagents. A copied skill is not a launched reviewer. |
| **Gemini CLI** | Check actual available delegation tools, supported configuration, and permissions in the running version; report unknowns rather than inferring Codex/Claude behavior. | Use a separate reviewer only when a verified safe delegation mechanism exists; otherwise report the gap. | Do not apply Codex or Claude config flags to Gemini. |

**Dynamic roles, not preconfigured agent teams:** Our shared `feature-development` and `code-review` **skills** define what to do; Claude's available `Agent` tool can spawn separate implementation, review, or verification workers when justified by the task. The coordinator chooses roles and count at runtime and supplies explicit instructions, actual evidence, permissions and isolation. Claude's separate *scripted dynamic workflows* feature is an optional large-scale orchestration mechanism, not a prerequisite for our instruction-based workflow. Ordinary Claude subagents are sufficient for the standard frontend/backend/review/test pattern. Named `.claude/agents/` definitions can be added by adopting teams for recurring specializations or stronger tool restrictions, but are not installed or required by this framework. **Do not give an isolated reviewer a new clean worktree when the changes under review are uncommitted**, unless the exact diff is supplied and the reviewer can inspect the updated files; a fresh worktree normally will not contain unstaged changes. For parallel writing, check isolation or non-overlapping file ownership explicitly.

**Safe smoke test:** During initialization, report configuration/session evidence first. Ask for explicit approval before an optional read-only subagent probe (a narrow source-inspection question with no edits). Record **Execution probe: Passed / Failed / Blocked / Not run** based only on actual invocation results. Do not claim “verified by execution” from configuration or a skill-read log.

**Official provider docs:** [Codex subagents](https://developers.openai.com/codex/multi-agent), [Codex configuration](https://developers.openai.com/codex/config-reference), [Claude Code subagents](https://code.claude.com/docs/en/sub-agents), [Claude Code settings precedence](https://code.claude.com/docs/en/settings), [Claude agent teams (distinct feature)](https://code.claude.com/docs/en/agent-teams).

## Verify instructions, skills, and delegation separately

Three distinct capabilities must be checked in the actual session:

1. **Instruction discovery:** Did the tool load the project's root entry file? Can it read the `.ai-workflow/` policy and customized project profile?
2. **Skill discovery and activation:** Can it list the relevant `SKILL.md`? Does an explicit read-only skill invocation actually load that skill? Does an unrelated prompt avoid triggering it?
3. **Delegation capability:** Can this session create subagents when beneficial? What permissions, shared files, and worktree isolation do they *actually* have? Never infer isolation from the word "subagent".

| Tool | Check instruction loading | Check skills | Caveat |
|---|---|---|---|
| **Codex** | Start a fresh session in the Git repository; ask it to identify loaded instruction sources and summarize the local profile without editing. | Use `/skills` or explicitly mention `$feature-development` for a read-only planning exercise. | Root `AGENTS.override.md` can supersede `AGENTS.md`; inspect applicable nested instructions and runtime subagent support. |
| **Claude Code** | Use `/context all` and check memory/instruction files; review which files are loaded. | Inspect skill list and explicitly use `/feature-development` for a read-only planning exercise. | Modern Claude Code can also support `AGENTS.md`, but precedence varies by settings and version. To minimize ambiguity in our manual-first setup, prefer the selected provider's `CLAUDE.md` and avoid duplicate/conflicting rules. |
| **Gemini CLI** | Use `/memory show` (or `/memory reload`) to see the loaded `GEMINI.md` context. | Use `/skills list`, `/skills reload` if necessary; request an applicable read-only task and approve activation if asked. | Workspace trust and skill activation consent matter. `.agents/skills/` is a supported alias, but the adoption guide defaults to `.gemini/skills/`. |

**Failure handling:** If the instructions or a required policy are missing, fix the local copy/merge before relying on the workflow. If a skill is not available, continue with shared rules when safe and report the limitation. If subagents are disabled or unsafe, use one agent; do not pretend delegation took place.

**Plan review:** Prefer a provider's native reviewable planning interface when available, suitable and authorized; otherwise present the complete plan in terminal output or an authorized accessible document. Native plan mode is useful but not required; check the actual tool's capabilities and permissions, and do not silently change modes or settings. The main agent must stop after plan presentation and resume implementation only after an explicit developer approval event for the current plan. A tool permission approval is not plan approval. Validate this behavior separately for each provider.

**Context inheritance:** A subagent may receive only the delegation brief, not the coordinator's conversation or selected skill. Send the relevant approved requirements, contract, paths, limits and expected evidence in each handoff. The main workflow alone owns integrated verification.


## Official references (check when adopting)

- [Codex skills and configuration](https://developers.openai.com/codex/skills)
- [Codex project instructions](https://developers.openai.com/codex/guides/agents-md)
- [Claude Code skills](https://code.claude.com/docs/en/skills)
- [Claude Code project instructions](https://code.claude.com/docs/en/memory)
- [Gemini CLI skills](https://geminicli.com/docs/cli/skills/)
- [Gemini CLI project context](https://geminicli.com/docs/cli/gemini-md/)
