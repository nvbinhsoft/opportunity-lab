# Agent Skills — Architecture and Responsibilities

A skill is a repeatable procedure for a matching task. **It is not an agent and does not grant permissions.** Project instructions and approval rules still apply.

| Layer | Purpose |
|---|---|
| Shared workflow | Stages, request validation, quality evidence, approval gates |
| Project profile | Real architecture, commands, constraints, permissions |
| Task brief | Goal, acceptance criteria, non-goals, explicit authorization |
| Skill | Task-type procedure, only when applicable |
| AI runtime | Actual tools, subagents, filesystem and network permissions |

## Initial three skills

- **bug-investigation:** Identify observed vs expected behavior, reproduce safely, find cause, verify authorized correction.
- **feature-development:** Turn approved requirements into working behavior with proportionate planning, implementation, and verification.
- **code-review:** Independently inspect an existing diff or PR and return evidence-backed findings, read-only by default.

All three skill folders are included in this repository and may be copied to an adopting project's native skill directory. **Installing all three does not mean activating all three.** Choose based on the user's primary objective.

## Delegation

The authoritative selection and coordination rules live in [`agent-orchestration.md`](../framework/core/agent-orchestration.md). The main agent chooses the agent count per task, verifies dependencies and isolation, and centrally validates subagent results.

Use one agent when tasks are tightly coupled or small. Subagents may help for separate investigations, independent review, or safely isolated parallel work. Before delegation define objective, approved inputs, file ownership, dependencies, permitted actions, and expected evidence. The main agent remains accountable for integration.

Use the optional `framework/templates/agent-handoff-template.md` when a delegated task is substantial.

## Portability

Portable `SKILL.md` content lives once under `skills/`. Copy its folder to the installed tool's native location; see [manual adoption](manual-adoption.md) and [tool compatibility](tool-compatibility.md). Provider-specific hooks, agent definitions, and permission settings must be configured separately. Do not assume equal activation or isolation across AI tools.

## Evaluation and maintenance

Test positive activation, negative activation, task outcome, scope, verification evidence, and overhead. Compare against the same workflow **without** the custom skill. Keep the shortest helpful procedure and remove redundant instructions. See [skill evaluation](skill-evaluation.md).
