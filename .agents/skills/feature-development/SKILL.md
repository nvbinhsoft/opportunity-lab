---
name: feature-development
description: Plan and implement new software behavior with scoped changes, proportionate tests, and safe handoffs. Use for new features, endpoints, screens, or integrations; not for standalone bug investigation, code review, or explanation.
---

# Feature Development

## When to use

Use when the main request is to **add or extend behavior**. A feature may include incidental debugging and review, but do not automatically activate all engineering skills. A planning-only request remains read-only; implementation requires an implementation request or authorization.

Do not use for investigation-only defects, independent review of existing changes, or conceptual explanations.

**Ticket-first input:** A short prompt, pasted Jira requirement, or local ticket file is enough to start. Read it and the relevant repository context; derive observable acceptance criteria while labeling assumptions. The **main agent**, not the user, prepares any useful task brief and subagent handoffs. A missing template field is not a reason to ask a question; ask only for a material unresolved decision. A planning-only request does not authorize edits.

**Validate the requested solution:** A ticket can correctly describe the desired outcome while proposing the wrong cause or implementation. Check the stated cause and proposed fix against relevant code/tests. If a material discrepancy remains, give a short evidence-backed recommendation and request confirmation **before** changing behavior or a public contract. A short, unambiguous task proceeds without a confirmation ritual. Follow `.ai-workflow/framework/core/request-validation.md`.

## Follow the project and shared workflow

1. Discover task-relevant project context first: root `README.md`, local `AGENTS.md` / `CLAUDE.md` / `GEMINI.md`, relevant `CONTRIBUTING.md`, architecture/ADR records, API contracts, module documentation, and actual build/test configuration. Read selectively; verify important statements against code and configuration. Preserve existing Git work.
2. Use `.ai-workflow/project-profile.md` and the current task brief when available. The profile points to source documents; it does not replace them. If documents conflict materially, identify the conflict rather than inventing a rule.
3. Follow `.ai-workflow/framework/core/workflow.mmd` for lifecycle stages, `.ai-workflow/framework/core/decision-authority.md` for approvals, `.ai-workflow/framework/core/quality-gates.md` for evidence, `.ai-workflow/framework/core/agent-orchestration.md` for delegation, and `.ai-workflow/framework/core/communication-standard.md` for reports. Consult relevant sections, not every page for every small task.

**One workflow owner:** The *main agent* owns final integration, G4 verification, and delivery. This skill supplies feature-specific steps; it is not a second workflow, an autonomous agent, or a permission grant. If you are a **subagent**, do only your delegated task and return evidence to the coordinator; do not launch other agents or expand the shared contract unless explicitly authorized.

## 1. Define intended behavior (Understand / G1)

- Restate the goal, expected user-visible behavior, acceptance criteria, and important non-goals.
- Identify compatibility requirements, failure paths, and unknown product rules. Ask about decisions that materially affect behavior; do not silently choose them.
- For read-only planning, propose the design without changing files.

**Example:** For an overdue-task filter, determine whether completed tasks are included and which time zone defines "today" before implementing the predicate.

## 2. Explore, design, and obtain decisions (Explore / Plan / G2)

- Inspect relevant code, tests, dependencies, and project conventions before proposing changes; prefer existing patterns when appropriate.
- Identify affected modules, shared contracts (API/events/data), migrations, security/privacy implications, and failure/rollback concerns where relevant.
- Agree on acceptance criteria, contract shape, ownership, and minimum verification before independent work begins. Document a short plan for nontrivial changes; skip elaborate planning for a trivial edit.
- Obtain approval for material design or scope changes **not already authorized**. An approved schema design does not authorize running a migration on persistent data.

## 3. Select execution strategy (Execute / delegation)

- **Main agent only:** Follow the selection rules in `.ai-workflow/framework/core/agent-orchestration.md`. Default to one agent; choose the smallest useful team. Do not spawn a fixed backend/frontend/testing team.
- Delegate when task boundaries are independent, contracts are stable, safe ownership/isolation exists, and the runtime genuinely supports subagents. Otherwise use sequential work or one agent.
- Give each subagent the approved task and acceptance criteria, current contract, applicable project conventions, file ownership, dependencies, allowed tools/environments, evidence required, and stop conditions. Never assume inherited context, active skills, permissions, or worktrees.
- Track dependencies and verify delegated outcomes before unblocking dependent tasks. If a shared contract changes, pause affected work, obtain required approval, update the authoritative contract, notify affected agents, and recheck stale results.
- See [`references/fullstack-handoff-example.md`](references/fullstack-handoff-example.md) for an **optional** full-stack example; it is not a mandatory agent count.

## 4. Implement only the approved change (G3)

- Work within approved files, behavior, and tools. Follow project style and architecture; avoid unrelated refactoring.
- Use focused tests for expected behavior and meaningful edge cases, including negative paths when warranted by risk.
- Check scripts, test environments, service access, and Git state before executing anything with side effects. Do not assume that documentation grants permissions.
- Escalate unapproved changes to public APIs, data meaning, security, costs, or external systems. Subagents must stop affected actions and report to the coordinator.

## 5. Integrate, verify, and recover (G4; main agent)

- The main agent reviews returned changes and evidence, combines results safely, checks the final diff, and maps important acceptance criteria to actual checks.
- Run applicable focused tests, build/static checks, integration or contract tests, and production-like checks required by the project's risk policy **in approved environments**. Independent review is useful when warranted but does not grant release permission.
- If a check fails, classify **code, test, environment, requirement, external dependency, or coordination**; correct only with a specific hypothesis. Replan or seek approval if the correction changes scope. Do not retry blindly.
- Record each significant check as **Passed / Failed / Blocked / Not run / Not applicable**. A blocked required check means the integrated result is not fully verified. Partial compilation or a subagent's success message is not proof of G4 completion.

## 6. Report and hand off (Deliver / G5–G6)

Report concisely according to `.ai-workflow/framework/core/communication-standard.md`:

1. **Result:** Done / Partly done / Blocked, with the scope of that result.
2. **Behavior and changes:** What works, key files/contract changes, and unresolved requirements.
3. **Verification:** Checks actually run, results, environment, and important acceptance criteria not verified.
4. **Limits:** Risks, failed/blocked/not-run required checks, and approvals still needed.
5. **Delivery:** Local only / PR / CI / review / merge / release, only when confirmed.

A local feature, a PR, a green CI run, and deployment are separate states. Never publish, merge, or deploy without authorization and enforced permissions.
