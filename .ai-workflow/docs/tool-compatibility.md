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

**Context inheritance:** A subagent may receive only the delegation brief, not the coordinator's conversation or selected skill. Send the relevant approved requirements, contract, paths, limits and expected evidence in each handoff. The main workflow alone owns integrated verification.


## Official references (check when adopting)

- [Codex skills and configuration](https://developers.openai.com/codex/skills)
- [Codex project instructions](https://developers.openai.com/codex/guides/agents-md)
- [Claude Code skills](https://code.claude.com/docs/en/skills)
- [Claude Code project instructions](https://code.claude.com/docs/en/memory)
- [Gemini CLI skills](https://geminicli.com/docs/cli/skills/)
- [Gemini CLI project context](https://geminicli.com/docs/cli/gemini-md/)
