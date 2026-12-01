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
| **G2 — Ready to execute** (Explore/Plan → Execute) | Relevant request claims checked against accessible evidence; acceptance criteria reflect approved intent; contradictions, risks, approach and test strategy assessed; material contracts and required Level B decisions settled | Short plan when useful, approvals, acceptance criteria, contracts, planned checks | Narrow or revise the plan; seek only the missing material decision; continue unrelated safe analysis |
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

**Test design (G2 → G4):** Before substantial feature code, derive a small scenario map from approved criteria: important happy paths, invalid/boundary inputs, recovery, data state/persistence, concurrency, and integration boundaries as applicable. Identify expected observable outcomes and appropriate test levels. For substantial work, share the short [TEST PLAN] checkpoint before implementation as defined in [Communication Standard](communication-standard.md#required-visibility-checkpoints-for-substantial-work). At G4, inspect **what assertions prove**, not merely whether a test runner exited successfully. Keep scenarios in working context by default.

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
- **Evidence:** The main scenarios and what their assertions demonstrate, chosen test levels, actual commands/results/environment, and material unverified scenarios. Distinguish initial results from post-correction checks. Identify temporary/manual checks as such and any significant regression coverage not retained in the project.
- **Scope:** Files changed, notable design decisions, actual agent strategy/count and reason, task ownership and outcomes (including review and correction owners), unrelated changes preserved.
- **Review and limits:** Self-review and separate-review status/findings, missing or blocked checks, relevant environment differences, accepted risk exceptions if any.
- **Delivery:** Local only / PR open / CI pending or passed / review approved / merged / released — only what was confirmed.
- **Next decision:** Approval, a different environment, follow-up work, or no action needed.

Never call a result **release-ready** if required checks, permissions, or approvals are unknown or failed. The main agent owns this report even when subagents completed individual tasks.
