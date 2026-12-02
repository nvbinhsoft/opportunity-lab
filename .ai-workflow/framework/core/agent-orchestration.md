# Agent Orchestration — Decide, Delegate, Coordinate

> **Purpose:** Help the main agent choose the smallest useful team, coordinate delegated work, and return trustworthy results to the main engineering workflow. This is a **playbook**, not orchestration software. Follow [decision authority](decision-authority.md), [quality gates](quality-gates.md), and the [orchestration diagram](agent-orchestration.mmd).

## 1. One owner for the engineering outcome

- **Main agent (coordinator):** Owns requirements, the approved plan and shared contracts, strategy choice, task dependencies, delegated-task checks, safe integration, and accurate reporting.
- **Subagent (optional):** Owns one delegated task with agreed inputs, limits, and evidence to return. It cannot independently change the shared contract or approve new permissions.
- **User/authorized reviewer:** Makes decisions outside the approved scope and grants permissions where required.

**Use one agent by default.** Engineering stages are not agent roles. A single agent can complete several stages. A skill is a reusable procedure, **not** an agent.

### Where this playbook stops

The main [engineering workflow](workflow.mmd) owns **final integration, the G4 quality gate, delivery, and release decisions**. This playbook coordinates execution and checks each delegated outcome. It then **returns results** to the main workflow. Do not treat a subagent's report, or this playbook's return, as final verification of the complete feature.

## 2. Decide whether delegation helps

After understanding the task and inspecting enough relevant project context, ask:

1. Are there genuinely independent work items, or would a separate investigation/review provide useful evidence?
2. Are requirements and any shared API/data contracts clear enough for each task?
3. Does this **current session** actually expose the required subagent tools with appropriate permissions? Follow [Runtime Capability Check](runtime-capability-check.md) rather than assuming installation/configuration or a previous session proves live support.
4. Can file ownership and workspaces be managed without conflicting concurrent edits?
5. Is the expected improvement in quality or elapsed time worth the coordination and token cost?

**Use one implementation agent** for small changes, tightly connected work, unclear contracts, unsupported subagents, or unhelpful delegation. For medium-risk behavioral changes, request an additional read-only reviewer after integration when safe subagents are supported; high-risk tasks require independent review for the default full-verification gate. **Consider parallel writers** only for independent components with agreed contracts and verified isolation or non-overlapping file ownership. Reviewer delegation is a verification choice, not a requirement to split every feature implementation.

There is no fixed number of agents. Spawning a subagent does **not** automatically create a Git worktree or separate credentials. If safe parallel writing is unavailable, use sequential tasks or one agent. Briefly record the reason for the execution choice; do not ask the user to choose an agent count unless the decision has a material impact.

**Planning versus execution:** Before explicit approval of the current plan, the coordinator may use bounded read-only discovery/planning workers when useful, with actual safe permissions; no implementation or writing workers may start. Record proposed roles separately from actual launches. After approval, recheck scope, baseline, dependencies and permissions; pass the approved version and relevant repository-specific test policies in each handoff. Dynamic allocation may adapt within approved scope. Pause affected workers and obtain approval for material plan changes; routine in-scope corrections do not require repeat approval.

**Scenario ownership:** The main agent owns the integrated scenario map under [Quality Gates](quality-gates.md#scenario-driven-testing-g2--g4). Delegate applicable scenario IDs, approved expected outcomes, test boundaries and evidence needs along with each task. Workers return actual assertion/test references, level, method, environment and status for their scenarios, and propose additional coverage or report gaps; they cannot silently remove or redefine required scenarios. The coordinator resolves overlaps, verifies handoffs and covers cross-component scenarios on the integrated result. For large plans, assign relevant groups and stable scenario/case IDs rather than copying the entire plan into every invocation. Share the applicable details and actual accessible source; maintain a single authoritative map, reconcile evidence and updates after handoffs or context compaction, and never double-count overlapping cases. Each implementation owner verifies its component against applicable repository/module rules, required coverage and regressions. The coordinator selects and verifies cross-component contract/integration and E2E checks where needed, records gaps and policy conflicts, and never equates separate green suites with integrated correctness. No fixed testing agent or mandatory test level is implied.

**Before delegation:** The main agent validates the user's intended outcome and material assumptions using [`request-validation.md`](request-validation.md). A subagent may investigate an uncertainty, but should not decide an unresolved business behavior, redesign a public contract, or expand permissions on its own. Include confirmed decisions and flagged hypotheses in the handoff.

**Progress visibility:** Before implementation, publish the [communication standard's](communication-standard.md#required-visibility-checkpoints-for-substantial-work) strategy checkpoint: mode, reason, planned responsibilities/dependencies and review decision. On actual launch and handoff, report the agent's identity, role, state and outcome; explain meaningful plan changes, blockers and coordinator verification. A skill read is not a launch, a handoff is not Verified, and a planned count is not an actual count. State actual counts and responsibilities at delivery, including cancelled/failed agents; count unique launched subagents, not invocations or skills.

## 3. Plan and track delegated tasks

For work worth delegating, create a small **dependency graph**: a list of tasks showing which must finish before another can begin. Each task needs:

`ID · goal · responsible agent · approved inputs/contract · dependencies · file ownership · allowed actions/tools · acceptance criteria · evidence to return · stop conditions`

Use [agent-handoff-template](../templates/agent-handoff-template.md) when useful. Do not create a large task document for a small review.

**States and what they mean:**

| State | Meaning |
|---|---|
| **Planned** | Defined, but prerequisites may be missing |
| **Ready** | Dependencies are verified, handoff is clear, and required approvals exist |
| **Running** | An agent is carrying out the authorized task |
| **Reported** | The agent returned findings, changes, test results, or a blocker; claims are not yet verified |
| **Verified** | The main agent checked the returned task against its contract and supporting evidence |
| **Blocked** | The task cannot safely progress; record the blocker and affected dependents |
| **Cancelled / superseded** | No longer needed or replaced after an approved change; never count it as verified work |

Typical route: `Planned → Ready → Running → Reported → Verified`.

A **Blocked** task can return to **Ready** only after its blocker is resolved and its authorization and dependencies are rechecked. If a report is incomplete or incorrect, return it for a targeted correction and review it again. Do not mark it **Verified** just because the agent said “done.”

### Full-stack example

The main workflow first approves a shared API contract (**T1**). The delegated task graph then contains:

| Delegated task | Depends on | Owner | Ready when |
|---|---|---|---|
| **T2 — Backend endpoint and tests** | T1 | Backend subagent | API contract approved |
| **T3 — Frontend form and tests** | T1 | Frontend subagent | API contract approved |

T2 and T3 **may** run together. Once their outcomes are checked, **return to the main workflow**. The main agent then integrates the feature (**T4**), runs the required checks, and may delegate an independent review (**T5**) if useful. **T4 and T5 are not prerequisites for returning the original implementation task graph**; the parent workflow coordinates them at the appropriate stage. A reviewer returns evidence-backed findings, not automatic approval or fixes.

### Independent reviewer after integration

A reviewer is a **separate read-only review pass**, ideally using a fresh subagent context running the `code-review` skill. Handoff: approved goal/criteria, actual integrated diff or exact review baseline, related code and tests, shared contracts, the scenario map and actual test evidence, and expected findings on correctness, risk, missing scenarios or insufficient assertions.

- Check runtime support, read-only permissions, and access; **skills do not spawn agents**. If safe delegation is unavailable, use a separately authorized review session where practical, or explicitly report the review gap.
- Reviewers may inspect sources and run authorized non-mutating checks but cannot edit, stage, commit, or grant approval to publish or release.
- The coordinator verifies reported findings, records a short finding ID and impact, announces the decision and correction owner, directs focused corrections, and re-runs impacted checks; re-review affected areas when material rather than repeating an unlimited full review cycle. Report whether the affected scope was independently re-reviewed, self-checked only, or not checked and why. A delegated read-only reviewer must return findings to the coordinator and must not apply the correction.
- Record actual reviewer state and result separately from implementation verification. **Not run** is not the same as **Passed**; follow the risk-specific gate in `quality-gates.md`.

## 4. Before starting an agent

1. Inspect Git status; preserve unrelated or staged work.
2. Check tool capability, permissions, credentials, and actual access boundaries. Instructions do not enforce permissions.
3. Supply approved requirements, the current shared contract, relevant project rules, and the task handoff. Do not assume a subagent inherits the main agent's active skill or complete conversation.
4. Assign one owner per shared contract and file area. For parallel writers, verify independent workspaces or non-overlapping edits; avoid simultaneous Git operations that affect a shared checkout or index.
5. State the permitted tools, testing environment, stop conditions, and exact evidence to return.

If any approval is missing, **pause the affected action**. Unrelated safe work may continue only when it does not depend on the blocked decision.

## 5. Schedule tasks and coordinate changes

1. Mark a task **Ready** only when all required dependencies are **Verified**, approvals are in place, and the handoff is usable.
2. Start only **Ready** tasks. Parallel execution is optional. When ownership or isolation is uncertain, run writing tasks sequentially.
3. Collect results and update state. Check task-level acceptance criteria, actual changed files, exact checks run, and unresolved risks before marking **Verified**.
4. After verification, look again for newly **Ready** dependent tasks. Continue until every required task is **Verified**, **Blocked**, or explicitly **Cancelled / superseded**.
5. If no task is ready, first check whether tasks are still **Running**; wait for their results through the tool's supported mechanism. If none is running and required work remains, identify the missing dependency, approval, or cycle and report the blockage. Never declare success because the queue is empty.

**When a shared contract changes:** An agent proposes the change to the main agent. Pause affected work; get approval if material; update the authoritative contract; notify affected agents; invalidate or recheck outdated results; and re-evaluate dependencies. Unaffected safe work may continue.

**When agents disagree:** Compare their evidence with the source code, approved requirements, and test results. Do not decide by voting or confidence scores.

## 6. Check returned tasks; then hand back to the main workflow

Before returning from orchestration:

- Check that all required delegated tasks have reached **Verified**, or clearly report any **Blocked** or unverified tasks.
- Review reported file changes and handoff acceptance criteria. An agent's message is a claim, not proof.
- Record any conflicts, contract revisions, tests actually run, and tests not run.
- Hand over the task outcomes and known limitations to the **main workflow** for **integration and G4 verification**. The overall feature is not finished until that stage passes.

**Examples:** Two agents may each pass unit tests, but the combined React/Spring Boot feature can still fail because their request and response shapes differ. The main workflow must integrate their changes and run suitable cross-component checks.

## 7. Recover from failures without blind retries

For a failed agent, failing test, tool outage, conflicting result, or contract change:

1. Capture the specific failure and evidence. Classify it as **code, test, environment, requirement, external dependency, or coordination**.
2. Mark affected tasks **Blocked** or **Reported but unverified**. Pause dependent work; allow unrelated safe work to continue.
3. Identify a **new hypothesis or targeted correction**. Recheck scope, approvals, affected contracts, and ownership before retrying.
4. Rerun the relevant work and its checks. If the task changes, notify affected agents and recheck dependents.
5. Stop and escalate when a material decision is required, the environment is unsafe, or retries repeat without new evidence. Do not launch unlimited agents to solve an unclear blocker.

**Example:** A backend agent discovers the API needs an additional required field. It reports the proposed change. The main agent checks the approved requirements, obtains approval if needed, updates the API contract, and notifies the frontend agent. Work based on the old contract must be rechecked.

**Example:** A subagent's test fails because a dependency registry is unavailable. That is not proof of a code defect. Report the environment blocker and avoid rewriting correct application logic to make the error disappear.

## 8. Return a concise handoff

For substantial delegated work, return:

- **Execution choice:** Why delegation or single-agent execution was appropriate.
- **Task outcomes:** Actual agent identities/counts, responsibilities, what each returned; which tasks are Verified, Blocked, cancelled or unverified. Include material findings, correction owners and post-correction verification.
- **Shared contracts and changes:** Versions/paths and changed file areas.
- **Evidence:** Scenario IDs, actual test/assertion references, test levels and automated/manual methods, retained vs one-time coverage, checks actually run, statuses, outputs, review findings, and environment used.
- **Risks:** Missing verification, conflicts, and unresolved decisions.
- **Next step:** What the main workflow must integrate or verify, and any approval still required.

Keep short tasks short. Use the [communication standard](communication-standard.md): clear English and concrete examples where helpful.

**Limit:** These instructions cannot themselves spawn agents, isolate workspaces, or enforce permissions. Validate those behaviors in the selected AI tool and project.
