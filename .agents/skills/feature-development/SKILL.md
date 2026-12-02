---
name: feature-development
description: Plan and implement new software behavior with scoped changes, proportionate tests, and safe handoffs. Use for new features, endpoints, screens, or integrations; not for standalone bug investigation, code review, or explanation.
---

# Feature Development

## When to use

Use when the main request is to **add or extend behavior**. A feature may include incidental debugging and review, but do not automatically activate all engineering skills. A planning-only request remains read-only; implementation requires an implementation request and explicit approval of the presented plan.

Do not use for investigation-only defects, independent review of existing changes, or conceptual explanations.

**Ticket-first input:** A short prompt, pasted Jira requirement, or local ticket file is enough to start. Read it and the relevant repository context; derive observable acceptance criteria while labeling assumptions. The **main agent**, not the user, prepares any useful task brief and subagent handoffs. A missing template field is not a reason to ask a question; ask only for a material unresolved decision. A planning-only request does not authorize edits.

**Validate the requested solution:** A ticket can correctly describe the desired outcome while proposing the wrong cause or implementation. Check the stated cause and proposed fix against relevant code/tests. If a material discrepancy remains, give a short evidence-backed recommendation and request confirmation **before** changing behavior or a public contract. A short, unambiguous task needs no separate clarification, but still requires a brief plan and explicit approval before implementation. Follow `.ai-workflow/framework/core/request-validation.md`.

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
- Agree on acceptance criteria, contract shape, ownership, and minimum verification before independent work begins. Present a reviewable plan for every implementation task; a trivial edit needs only a short terminal plan.
- Obtain approval for material design or scope changes **not already authorized**. An approved schema design does not authorize running a migration on persistent data.
- For implementation, present the versioned engineering execution plan defined in the communication standard before editing: expected behavior, chosen design and material trade-offs, affected areas/impact, adaptive testing and execution strategy. Stop the turn awaiting explicit approval. On feedback revise and present the new version; on approval revalidate the baseline and proceed within scope. Don't narrate every internal step. Apply request validation before selecting materially different persistence or API semantics.

**Required visible checkpoints:** For substantial work, follow the communication standard's required visibility checkpoints. Publish [PLAN], [STRATEGY] and [TEST PLAN] before substantial edits or delegated execution. Keep them short; do not leave the execution mode or expected test scenarios implicit.

### Design test scenarios before feature code

Derive a **proportionate, format-flexible scenario map** from the approved acceptance criteria using the shared quality gates' scenario-driven testing rules. Before substantial production-code edits or implementation delegation, publish [TEST PLAN] with stable scenario/criterion IDs, observable expected outcomes in a suitable format (BDD optional), intended test level, automated/manual method, and retained/one-time intent. For large plans, use grouped summaries and parameterized cases with a complete inspectable detailed map under the shared large-plan rules; do not print repetitive scenarios or hide required coverage. Cover every material criterion; distinguish optional hardening. Inspect affected repositories/modules, their testing and coverage policies, existing tests and actual assertions, risks and integration boundaries. Plan component-specific checks, appropriate integration/contract and E2E checks or reasons for exclusion, regressions and safe environments. Do not impose a fixed methodology, framework, coverage percentage, or test level. Keep the map in working context by default; use an authorized accessible scratch or established plan location when needed for large/long-running work, or grouped user-visible details when no artifact is permitted. No mandatory scenario file or developer-authored plan. Include the scenario map in the plan submitted for approval; no implementation or writing agents before explicit approval.

Select relevant scenario classes by risk, not as an exhaustive checklist: normal operation, invalid and boundary inputs, failures and recovery, malformed/legacy data, persistence/reload, repeated or concurrent actions, authorization, and frontend/backend integration. Keep optional hardening separate from required behavior and identify material scenarios not verifiable in the current environment.

**Example — Problem Journal:** Save a valid entry; reject whitespace titles; display newest first after reload; preserve valid entries alongside a malformed stored record; preserve existing data on a failed write; check form-to-storage behavior in a browser when needed. For example, S1 (AC1): Given an existing entry, when storage is reopened, then the same ID and values are returned — integration, retained automated test. Tests must assert the behavior, not merely execute a method. Use the project's native test conventions; no mandatory Gherkin/Cucumber, test-first coding or new dependency. For a confirmed bug, show a regression failing before and passing after the fix when feasible.

## 3. Select execution strategy (Execute / delegation)

- **Main agent only:** Follow the selection rules in `.ai-workflow/framework/core/agent-orchestration.md`. Default to one **implementation** agent; use the smallest useful team. A separate read-only reviewer for medium/high-risk changes is a verification decision after integration, not a fixed frontend/backend/testing team.
- Tell the developer whether implementation is single-agent, sequential, or delegated and why. State whether a separate reviewer is planned; report actual launches and roles, not just intention or skill discovery.
- Delegate when task boundaries are independent, contracts are stable, safe ownership/isolation exists, and the runtime genuinely supports subagents. Otherwise use sequential work or one agent.
- Give each subagent the approved task and acceptance criteria, applicable scenario IDs and expected outcomes, current contract, applicable project conventions, file ownership, dependencies, allowed tools/environments, evidence required, and stop conditions. Never assume inherited context, active skills, permissions, or worktrees.
- Report actual [AGENT] launches, handoffs, blockers and verified outcomes, naming each task owner. Report [PROGRESS] at meaningful milestones; distinguish planned agents from actual launches.
- Track dependencies and verify delegated outcomes before unblocking dependent tasks. If a shared contract changes, pause affected work, obtain required approval, update the authoritative contract, notify affected agents, and recheck stale results.
- See [`references/fullstack-handoff-example.md`](references/fullstack-handoff-example.md) for an **optional** full-stack example; it is not a mandatory agent count.

## 4. Implement only the approved change (G3)

- Work within approved files, behavior, and tools. Follow project style and architecture; avoid unrelated refactoring.
- Use focused tests for expected behavior and meaningful edge cases, including negative paths when warranted by risk. For persistence and stored data, consider malformed records, failed writes, and reload behavior where relevant—not only successful saves.
- Check scripts, test environments, service access, and Git state before executing anything with side effects. Do not assume that documentation grants permissions.
- Escalate unapproved changes to public APIs, data meaning, security, costs, or external systems. Subagents must stop affected actions and report to the coordinator.

## 5. Integrate, verify, and recover (G4; main agent)

- The main agent reviews returned changes and evidence, combines results safely, checks the final diff, and maps all material acceptance criteria and scenario IDs to actual assertion references and run outcomes. Add or revise scenarios visibly when approved requirements or review findings warrant it; retain required gaps and verify integrated boundaries. Reuse existing tests if their assertions prove the behavior.
- **Self-review the integrated implementation** for failure paths, missing requirements, misleading test assertions, and unexpected side effects. Passing tests alone do not establish correctness.
- **Separate reviewer decision:** For medium-risk behavioral features, **request a separate read-only `code-review` pass by default if safe subagents are available**. Prioritize persistence/data integrity, public contracts, concurrency, and cross-component work. For high-risk work, a separate reviewer is a **required G4 check** before full verification. Low-risk changes usually need only self-review.
- The reviewer receives approved requirements, the actual integrated diff, relevant code and tests, and a bounded read-only handoff. It independently inspects correctness, failure paths, and test design in **a distinct context**; loading the review skill within the author's session is not independent review. If no safe separate pass is available, report **“Independent review: Not run”** and why. Leave G4 pending when the review is required; do not claim a reviewer was launched without evidence.
- Main agent checks findings, reports each material finding's impact and disposition with [FINDING], assigns the correction owner (not the read-only reviewer), announces [RECOVERY], and verifies scoped corrections and regression tests. Report [CHECK] results and actual independent re-review status. Recheck corrected review scope without launching endless reviews for speculative low-risk cases. A reviewer verdict is not merge/release permission.
- Run applicable focused tests, build/static checks, integration or contract tests, and production-like checks required by the project's risk policy **in approved environments**. Independent review is useful when warranted but does not grant release permission.
- If a check fails, classify **code, test, environment, requirement, external dependency, or coordination**; correct only with a specific hypothesis. Replan or seek approval if the correction changes scope. Do not retry blindly.
- Record each significant check as **Passed / Failed / Blocked / Not run / Not applicable**. A blocked required check means the integrated result is not fully verified. Partial compilation or a subagent's success message is not proof of G4 completion.

- Before finishing an authorized implementation, follow `.ai-workflow/framework/core/project-profile-maintenance.md`: check whether the integrated change altered durable repository facts. Update only affected project-profile entries when documentation edits are in scope; otherwise report the required update. Leave the profile unchanged for ordinary features that do not change its facts.

## 6. Report and hand off (Deliver / G5–G6)

Before reporting, the main agent automatically performs the completion self-audit in `.ai-workflow/framework/core/quality-gates.md`, reopens the applicable report fields and reconciles final-tree evidence with the original scenario plan. Fill omissions or disclose missing checks; never reconstruct a plan and claim it was published before edits. Then report concisely according to `.ai-workflow/framework/core/communication-standard.md`:

1. **Result:** Done / Partly done / Blocked, with the scope of that result.
2. **Behavior and changes:** What works, key files/contract changes, and unresolved requirements.
3. **Agent execution:** Actual main/subagent counts and roles, strategy and reason, meaningful handoffs, and who corrected findings.
4. **Testing evidence:** For substantial behavioral changes, show a compact scenario-to-evidence map (or grouped summary plus complete accessible map for large plans) for each material scenario: criterion and expected behavior, actual test level, automated/manual method, test file/method or check reference, assertion and status. Group commands/results/environment; separate initial and post-correction evidence, identify temporary versus retained tests and significant coverage gaps. For large plans, disclose failed, blocked, not-run and uncovered material cases individually and count unique cases consistently. Do not replace this map with a passing count; no exhaustive test-method inventory is required.
5. **Review and limits:** Report whether self-review and a distinct independent review ran, findings and disposition, correction owners and independent re-review status, risks, failed/blocked/not-run required checks, and approvals still needed.
6. **Delivery:** Local only / PR / CI / review / merge / release, only when confirmed.

A local feature, a PR, a green CI run, and deployment are separate states. Never publish, merge, or deploy without authorization and enforced permissions.
