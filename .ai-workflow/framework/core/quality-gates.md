# Quality Gates — Proof Before Progress

> **Purpose:** Define the evidence needed before work moves to the next stage. A gate is a **decision**, not a meeting, an extra agent, or an automated security control. Keep checks proportional to risk. For permissions and approval, use [`decision-authority.md`](decision-authority.md). For delegated work, use [`agent-orchestration.md`](agent-orchestration.md).

## 1. Principles

1. **Evidence, not claims.** “The agent finished” does not demonstrate correctness.
2. **Risk-based checking.** A documentation typo and a payment migration need different evidence.
3. **Keep results distinct.** Say what passed, what failed, what was not run, and which environment was used.
4. **Do not silently bypass required checks.** A blocked check remains blocked or unverified; a documented exception does not make it pass.
5. **One owner for final verification.** A delegated task may be Verified by the coordinator, but the **main workflow** owns integration and the final G4 check.
6. **Publication is not release.** Opening a PR, passing CI, approval to merge, and production deployment are distinct events and permissions.

## 2. Gates by workflow stage

| Gate | Before moving forward, confirm… | Evidence to retain | If not satisfied… |
|---|---|---|---|
| **G1 — Ready to explore** (Understand → Explore) | Goal is understood enough for **safe investigation**; reported facts, proposed solutions, and material unknowns are not mistaken for verified requirements | User request, initial success criteria, explicit unknowns | Clarify or state safe assumptions. Read-only exploration may still narrow uncertainty; do not implement an unapproved behavior choice |
| **G2 — Ready to execute** (Explore/Plan → Execute) | Relevant request claims checked against accessible evidence; acceptance criteria reflect approved intent; contradictions, risks, approach and test strategy assessed; material contracts and required Level B decisions settled | Short plan when useful, approvals, acceptance criteria, contracts, scenario map for substantial behavioral changes, planned checks | Narrow or revise the plan; seek only the missing material decision; continue unrelated safe analysis |
| **G3 — Safe execution** (during Execute, Integrate, Verify) | Tool permissions, environment, Git state, dependencies, and delegated ownership are appropriate for each action | Known commands and side effects, tool/environment checks, handoffs and ownership | Stop the unsafe action; do not infer permissions from a document; continue only independent safe work |
| **G4 — Integrated result verified** (Execute/Integrate → Deliver) | Required acceptance criteria checked against the **combined result**; relevant tests/review/diff checks performed; limits and remaining risks explicit | Actual commands, exit results and environment; changed-file diff; acceptance-criteria evidence; review findings; checks not run | Diagnose, make a targeted authorized correction, and recheck. If a **required** check cannot run, mark the result **Partly done / Blocked**, not fully verified |
| **G5 — Authorized delivery and release** (after G4 / PR and release boundaries) | **For PR creation/update:** that specific remote action is authorized and its target is safe. **For merge/release:** required CI, review, owner approvals, policy, and tool protections have passed | Requested remote action; branch/PR identifiers; CI and review status; approval/permission evidence; rollback steps where required | Hand off locally or report a PR as pending. Never infer merge or release permission from PR creation or green CI |
| **G6 — Improve** (after outcome) | Task status and limitations accurately reported; meaningful reusable lesson identified if warranted | Brief evaluation, failure note, or candidate framework change | Avoid generating new process files or skills without evidence of repeated need |

**Project-profile freshness (implementation tasks):** During the integrated diff review at G4, apply [Project Profile Maintenance](project-profile-maintenance.md). Check whether lasting architecture, dependency, command, contract-source, or policy changes made the project profile materially stale. Update only affected entries when authorized, or report the separate documentation gap. Do not regenerate the profile for routine tasks; read-only work must not edit it. This check does not turn an unrun test into a pass or grant new permissions.

**Task-specific applicability:** For read-only investigation, G4 means the conclusion is supported by inspected evidence and uncertainty is explicit; automated tests may not apply. For small documentation edits, a reviewed diff and relevant formatting check may be sufficient. G5 may not apply to a local-only task, but its restrictions apply if a remote action is requested.

**Request validation checkpoint:** Before G2, apply [`request-validation.md`](request-validation.md). If an issue proposes a specific fix without evidence (e.g., “add a cache because the database is slow”), investigate the cause first. If a material contradiction remains, confirm the user's intended behavior or design **before** implementing the disputed change. This is not a new mandatory gate for every typo or short prompt.

## 3. Choose checks by change risk

The following are **defaults for deciding what to check**, not a substitute for the adopting project's concrete policy or the task's acceptance criteria. Escalate the level when the consequences of failure are greater.

| Risk | Typical work | Minimum useful verification | When to add more |
|---|---|---|---|
| **Low** | Documentation, private refactor with no behavior change, narrow config edit | Inspect changed diff and scope; run relevant lint/format or targeted check if safely available | Tests if a real behavior or configuration path changed |
| **Medium** | New endpoint/UI behavior, routine bug fix, internal integration | Derive important positive/negative test scenarios, run focused tests/build checks, self-review, and request a separate read-only review for behavioral implementation when safe subagents are available | Integration/browser/contract checks where needed; disclose unavailable independent review |
| **High** | Auth, payments, personal data, persistent migrations, security permissions, production operations, major public contracts | Risk-based positive/negative tests, integration/contract checks, production-like parity where relevant, self-review **and a required separate independent review** | Release rehearsal, rollback validation, load/security checks, or explicit owner sign-off per project policy |

### Scenario-driven testing (G2 → G4)

**Before substantial behavioral implementation or fix:** The main agent derives a BDD-style scenario map and makes it inspectable at [TEST PLAN] before production-code edits or delegated implementation. Use the proportional presentation rules below for large plans. Inspect requirements, current tests and conventions first. Use stable short acceptance-criterion and scenario IDs (reuse existing IDs if available). For every material criterion, plan one or more scenarios; cover important success, invalid/boundary, failure/recovery, persistence, compatibility, concurrency or security cases as relevant to the risk. Mark optional hardening separately. Each scenario includes:

- **ID and requirement:** The approved criterion or material regression/risk it covers.
- **Given / When / Then:** Initial state, triggering action, and observable expected result (including unchanged state or side effects where important). Use concrete inputs/expected results where helpful; a list of test topics is not a scenario plan.
- **Planned test level and method:** Unit, component/integration/contract, system/end-to-end (E2E), or another suitable level; separately label automated or manual and intended durable test or one-time check. State the relevant boundary/dependencies if it is not obvious.

Choose the smallest reliable test levels that prove the behavior. A unit test exercises isolated logic, often with mocked dependencies; an integration/component test exercises real interactions between selected components; E2E exercises a complete flow through the relevant running system boundary (a browser is only one possible interface). Classify by actual scope, not test name, tool or language. A mocked HTTP request is not proof of a running service integration; a build is not a behavioral assertion. Automation is a separate dimension from level. Prefer repeatable automated regression tests for important behavior where appropriate and supported; do not require every level, a browser, a new framework, or a dedicated testing agent.

### Large scenario plans: preserve detail, summarize presentation

When individual scenarios would make terminal reporting hard to follow, group by behavior, acceptance criterion or risk. There is no fixed count threshold. Keep all material criteria mapped to detailed Given / When / Then scenarios, including expected outcomes, planned levels and methods. Use scenario outlines or parameterized cases for equivalent behavior; list concrete inputs and expected outcomes, with stable case identifiers where results can differ. Do not merge cases with materially different outcomes or risks merely to reduce the count.

Before implementation, make the detailed plan available to the developer and relevant workers. Show grouped criterion coverage, case counts, representative scenarios, critical behaviors and known planned verification gaps in the terminal. Identify where the complete plan can actually be inspected; do not claim a hidden or inaccessible working context is available to the developer. Keep a single authoritative scenario map and update it visibly as scope or evidence changes.

Use working context by default. For a large or long-running task where context compaction or handoffs threaten traceability, use an existing authorized task/test-management location, or optional local scratch notes under `.ai-workflow/.local/` only when file writes are in scope, the path is verified ignored and not tracked, and it is accessible to the intended readers. Do not store secrets. State the actual path and whether it is temporary; do not commit it or create a new tracked plan by default. If no suitable accessible artifact is permitted, present the detailed plan in compact grouped sections in the user-visible output. Never rely on an unavailable artifact. Preserve or reconstruct the scenario map and evidence after context compaction before claiming verification.

**At execution and G4:** Use existing tests where their actual assertions cover a scenario; add focused tests for material gaps when authorized. Maintain the same scenario/case IDs in the authoritative map and update the visible plan if new evidence, approved scope changes or review findings add/change scenarios. Never silently drop a required scenario or rewrite its expected outcome to match a failing implementation. For each material planned scenario, inspect the assertion or observable check, identify the actual test level, automated/manual method, test file/method or reproducible check, command/run and environment, and record **Passed / Failed / Blocked / Not run / Not applicable** with reasons and material limits. A scenario passes only when its required evidence actually demonstrates the expected behavior; distinguish partial evidence from complete coverage. A required unverified scenario keeps G4 pending (see section 4); optional or inapplicable scenarios do not by themselves block delivery. A passing suite count, a test name, code inspection alone for a required runtime check, or a subagent's claim cannot substitute for this mapping.

Distinguish durable automated tests retained in the project (state local/uncommitted vs committed if known) from temporary scripts and manual checks. If a significant regression scenario is only verified once, explain why, whether durable coverage is warranted, and any gap; add it when appropriate and within scope, or report the needed decision if new dependencies/permissions are required. Do not treat temporary automation as a retained regression suite.

**Keep proportional:** For small changes, use a brief check instead of a scenario matrix. For investigation/review-only, use a read-only evidence plan and report missing tests without editing or running unauthorized checks. BDD is a communication format, not mandatory Gherkin files, Cucumber, test naming, test-first coding (TDD), or new task documents. Keep the scenario map in working context or authorized ignored scratch as described above; use a durable project-owned record only when explicitly requested or established project policy requires it and edits are authorized. See [Communication Standard](communication-standard.md#required-visibility-checkpoints-for-substantial-work) for user-facing reporting.

**Review strategy:** The implementation agent always self-reviews its diff, failure paths, tests, and acceptance criteria. For a medium-risk behavioral change, **request an independent read-only review by default when safe subagents are supported**. High-risk changes require separate review to satisfy G4; if unavailable, record it as **Not run / Blocked** as appropriate and keep full verification pending unless project policy permits a specifically approved exception. Low-risk changes normally do not need a separate reviewer. The main agent owns correction, re-verification, and accurate actual-agent reporting. A skill is not an independent agent. For material findings, record who reported them, the coordinator's disposition, who corrected them, impacted checks and actual re-review status. Distinguish the reviewed baseline from later changes; a prior review does not automatically verify a later diff.

**Independent review** means a genuinely separate review pass or reviewer with access to the relevant evidence. It is not automatically achieved by asking the same agent to declare its own work independent. A reviewer reports findings; it does not silently approve policy exceptions.

**Database parity example:** Passing 55 tests against H2 demonstrates behavior in H2. It does not establish identical PostgreSQL timestamp or migration behavior. Check PostgreSQL where the acceptance criteria or risk require it, or report the gap.

## 4. What counts as a passed, failed, or blocked check?

- **Passed:** The required check actually ran in the stated environment and met its expected condition.
- **Failed:** The check ran and exposed a relevant defect or unmet condition. Capture the failure before correcting and rerunning.
- **Blocked:** The check could not run safely or completely (sandbox restriction, missing dependency, unavailable service, permission). Do not treat it as a code failure or a pass.
- **Not applicable:** The check does not address the risk or behavior of this task; explain briefly when it might otherwise be expected.
- **Not run:** The check was not attempted. State why when it is relevant to completion.

A successful static compile or a subset of tests is useful **partial evidence**, not a substitute for a required end-to-end build/test. If a required check is blocked or not run, G4 is **not fully satisfied**. The agent can hand off code and evidence labeled **Partly done** or **Blocked**, but must not label the feature **fully verified**.

**Risk exception:** An authorized owner may accept a documented verification gap if the project policy allows it. Record the missing check, effect, reason, approver, and specifically permitted next state. This is a **risk acceptance**, not “G4 passed”; it cannot bypass enforced CI, protected branches, missing credentials, or other technical controls.

## 5. Delivery sequence and gate G5

1. **Local implementation and G4:** Verify the combined result and report limits. If a check is blocked, say so before remote publication.
2. **Remote PR publication (only if requested/authorized):** Check the intended repository/branch, allowed tool access, and scope. A PR can be opened **before CI and human review complete**, because those checks often run on the PR. **CI-only verification exception:** If required G4 verification cannot run locally but needs CI that only runs on a PR, an explicitly authorized **draft PR** may be created when project policy permits it. Keep G4 **pending/blocked**, label missing checks and risk clearly, prohibit merge/release, and use CI evidence to re-evaluate G4. A draft PR is not a risk waiver or proof the implementation is correct.
3. **PR checks:** Track and accurately report CI/review status — passed, failed, pending, or unknown. Failed checks enter the main workflow's correction loop.
4. **Merge or release:** Treat as **a new authorization boundary**. Require the project-specific approval and enforced checks. Do not merge/release just because a PR exists or CI is green.

Opening a PR is **not** evidence that G4 passed, and green CI is **not** evidence of authorization to merge or deploy.

## 6. Minimum completion report

Keep the report short for small tasks. For meaningful changes, include:

- **Result:** Done / Partly done / Blocked, and what that applies to.
- **Behavior:** Expected and actual outcome, mapped to important acceptance criteria.
- **Evidence:** For substantial behavioral work, report the scenario-to-evidence map from the test design above, with actual level, method, assertion/test reference, status, commands/environment and material uncovered criteria. Identify post-correction evidence and temporary/manual versus retained automated tests. For large plans, grouped terminal results are acceptable only with a complete inspectable scenario-level evidence map. Report failed, blocked, not-run and uncovered material scenarios individually, including their impact; do not omit a required scenario merely to keep the report short.
- **Scope:** Files changed, notable design decisions, actual agent strategy/count and reason, task ownership and outcomes (including review and correction owners), unrelated changes preserved.
- **Review and limits:** Self-review and separate-review status/findings, missing or blocked checks, relevant environment differences, accepted risk exceptions if any.
- **Delivery:** Local only / PR open / CI pending or passed / review approved / merged / released — only what was confirmed.
- **Next decision:** Approval, a different environment, follow-up work, or no action needed.

Never call a result **release-ready** if required checks, permissions, or approvals are unknown or failed. The main agent owns this report even when subagents completed individual tasks.
