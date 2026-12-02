---
name: code-review
description: Independently inspect an existing diff, commit, branch, or pull request for actionable defects, regressions, and risk with supporting evidence. Read-only by default; not for implementation or standalone bug diagnosis.
---

# Code Review

## When to use

Use when the primary request is to **review existing code changes**. This can be a standalone request or a **separately delegated** review during feature development. Do not use to implement new behavior, fix every issue discovered, or explain general concepts.

A "review and fix" request must have clear edit authorization; review first, then carry out a separately scoped correction if authorized. **Default: read-only.**

**Short-input review:** Accept a simple request such as “Review my current diff” or a provided PR/ticket reference. Establish the actual review baseline and relevant project criteria yourself. Do not require a user-filled task brief or handoff; the coordinating agent prepares a bounded review handoff if one is needed. If there is no accessible diff or identifiable target, state what is missing instead of inventing a review.

**Separate intent from proof:** Ticket claims and author explanations are context, not proof of implementation correctness. Confirm the review baseline, use code and tests for evidence, and flag material requirement ambiguity rather than inventing a business rule. Follow `.ai-workflow/framework/core/request-validation.md`.

## Follow project context and shared rules

- Inspect relevant project instructions and docs: `README.md`, `CONTRIBUTING.md`, task-specific acceptance criteria, architecture decisions, API contracts, local module conventions, and build/test configuration. Verify important descriptions against code; do not load every document unnecessarily.
- Read `.ai-workflow/project-profile.md` and the relevant task brief if available. Follow `.ai-workflow/framework/core/workflow.mmd` for lifecycle, `decision-authority.md` for permissions, `quality-gates.md` for evidence, `agent-orchestration.md` for delegated reviews, and `communication-standard.md` for reports.
- Do not edit, stage, commit, comment remotely, approve, merge, or run a potentially state-changing command without authorization. A skill is not a permission grant.

## 1. Establish an exact review baseline

- Identify what is under review: uncommitted diff, a commit range, branch comparison, or PR. Record the **base and head** when available. If none is specified, use an available safe local diff and state what you reviewed.
- Examine the changed lines and enough neighboring behavior, contracts, and tests to assess impact.
- Distinguish **introduced or worsened issues** from pre-existing defects and unrelated concerns. If the intended behavior is unclear, state the uncertainty and seek a material decision rather than inventing requirements.
- For an independent review, use the actual diff and trusted sources; another agent's summary is context, **not proof**. Independence requires a genuinely separate review pass, not the author certifying its own work.

## 2. Look for consequential problems

Prioritize risks relevant to the change:

- Correctness and error paths: conditions, nulls, boundaries, validation, and edge cases.
- Compatibility: API/events/data formats, migrations, and consumers of changed behavior.
- Data and concurrency: transactions, ordering, pagination, idempotency, and races where relevant.
- Security/privacy: access control, unsafe input, secrets, and sensitive data.
- Verification: challenge the **test design**, not only green results. Compare approved requirements and the scenario map (if available) against actual test assertions, not merely names or counts. Identify missing or weak coverage, incorrect expected behavior, false claims about test levels (e.g., mocked fetch is not a running-system E2E check), and significant one-time-only regression evidence. For each material gap, reference the relevant scenario/criterion or propose a concrete scenario with observable expected outcome in a suitable format and appropriate test level/method. Do not invent a test plan or create test files during read-only review. Check each affected repository/module's applicable testing and coverage policy, existing regression assertions, cross-component integration/E2E rationale and actual evidence. Check material missing negative/boundary cases, failure/recovery, malformed state, concurrency, and contract boundaries as relevant. Distinguish important gaps from optional hardening; the number of passing tests does not establish coverage.
- Verification evidence: missing meaningful tests, environment mismatches, or claims unsupported by evidence.
- Performance and maintainability: **only when a concrete impact** is explainable.

Do not manufacture findings to satisfy a checklist. A style preference without an important consequence is normally not an actionable defect.

## 3. Build evidence for each finding

For every finding, record:

1. **Location:** Relevant file and line(s) in the reviewed code, or explain why precise location is unavailable.
2. **Trigger:** Concrete input, state, or sequence that exposes the problem.
3. **Impact:** Expected versus actual or plausible incorrect behavior, including whom it affects.
4. **Confidence:** Reproduced / confirmed by inspection / plausible but unverified / environment-dependent.
5. **Provenance:** Introduced, worsened, pre-existing, or uncertain.
6. **Next step:** Smallest useful fix or test; do **not** apply it by default.

Use [`references/actionable-finding-example.md`](references/actionable-finding-example.md) only if a concrete example would help. Do not describe an untested risk as a confirmed bug.

## 4. Prioritize and decide the review verdict

- **High:** Serious incorrect behavior, sensitive-data exposure, loss, or significant outage risk.
- **Medium:** Material defect or regression that normally deserves correction before delivery.
- **Low:** Limited-impact issue or reasonable follow-up improvement.
- Severity measures **impact**, not proof; report confidence separately. Distinguish confirmed delivery blockers from suggestions.
- State the **review verdict** as **Ready / Conditionally ready / Blocked / Unable to assess**. This is a review opinion, **not** authorization to open, merge, release, or waive required checks. Follow project policy for delivery.

## 5. Report to the correct owner

Before a direct review report, the main agent automatically applies the completion self-audit in `.ai-workflow/framework/core/quality-gates.md` and relevant communication-standard fields. A delegated reviewer checks only its own handoff against scope, baseline, actual evidence, findings and limitations; the coordinator owns integrated delivery. Do not turn a read-only audit into implementation or imply tests ran. Report missing implementation approval if discovered; a later implementation request requires a presented plan and explicit approval.

- In a delegated review, return findings and evidence **to the coordinator**, which decides corrections and owns overall G4 verification. Assign a short finding ID to each material issue and report the actual reviewed baseline, severity, impact, evidence, recommended correction and recheck. Include limitations of access or permission enforcement. Do not edit or fix findings in the delegated read-only role, and do not mark the overall feature Verified.
- The coordinator announces actual reviewer launches/handoffs, finding disposition, correction owner, impacted checks and independent re-review status under the shared communication standard. Distinguish a review of the original diff from a review of the corrected diff. A direct review remains read-only unless separately authorized.
- In a direct user review, lead with the **delivery decision** (for example, “Fix one issue before delivery; the other can wait”). For each actionable finding, explain in simple language **the problem, its user-visible impact (with an example when helpful), fix-now/fix-later priority, recommended correction, and evidence**. Include severity and confidence.
- Keep default reports **concise and action-oriented**. Review all relevant requirements and tests internally, but do not output a full acceptance-criteria matrix, every test assertion, or long execution logs unless requested, required by project policy, or needed to explain a significant coverage gap. Do not hide important findings for brevity.
- Record actual checks as **Passed / Failed / Blocked / Not run / Not applicable**, including environment and which significant behavior test assertions actually cover. Distinguish assertion inspection from execution, actual test scope from labels, and temporary/manual evidence from retained automated coverage. A reviewer returns coverage findings; the coordinator owns the integrated scenario map and final verification. A static review does not imply tests ran.
- State review scope, baseline, unavailable evidence, possible pre-existing issues, actual agent strategy/count for substantial work, and whether any changes were made. Report independent re-review as not run when applicable, not implicitly passed. When no actionable finding exists, say so; it is not a proof of zero defects.
