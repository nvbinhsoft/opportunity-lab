# Skill Catalog — Activation and Ownership

> **Status:** Three draft skills exist as **portable sources**. They are available as shared source files; activation and behavior have not been validated across tools. The shared engineering workflow remains usable without any skill.

## Choose by the primary user request

| Skill | Use when | Do not activate for | Main output | Status |
|---|---|---|---|---|
| **bug-investigation** | Diagnose, reproduce, or correct an existing defect | New feature, tutorial, independent diff review | Evidence-backed cause (or uncertainty), reproduction, authorized fix, verification | Draft |
| **feature-development** | Build new behavior, such as a new API, screen, or integration | Pure bug diagnosis, standalone review, concept explanation | Behavior checked against acceptance criteria; clear delivery report | Draft |
| **code-review** | Assess an existing diff, commit, branch, or PR | Implement new behavior, diagnose unrelated incident, generic teaching | Prioritized actionable findings or a clear no-findings report | Draft |

## Trigger examples

| Prompt | Preferred response |
|---|---|
| “Why does the task API ignore the second filter? Investigate only.” | `bug-investigation` (read-only) |
| “Reproduce and fix duplicate invoices; add a regression test.” | `bug-investigation`, subject to permissions |
| “Add a transaction-history API and tests.” | `feature-development` |
| “Implement notification preferences in backend and frontend.” | `feature-development`, delegation only if useful and safe |
| “Review my current Git diff for correctness and regressions.” | `code-review` (read-only by default) |
| “Review this pull request and list blockers.” | `code-review` |
| “Add Redis to speed up an API” | Understand desired latency goal; inspect cause; if existing evidence contradicts the proposed dependency, ask one focused decision before changing architecture |
| “Explain what a JPA Specification is.” | No engineering skill required |
| “Correct two typos in the README.” | Shared workflow directly; no skill required |

## Boundaries between skills

1. Select by the **primary objective**, not by keywords alone. “New feature” may involve troubleshooting; that does not automatically turn it into a bug-investigation task.
2. A skill **is not a subagent**. A feature-development task may use no subagents, or may delegate a separate review when justified.
3. Do not automatically chain all three skills. For a substantial feature, a later **independent** `code-review` pass may be useful, but the owner and available runtime control that choice.
4. When a review finds a defect, return the evidence and recommend a correction. Do not silently switch to implementation without authorization.
5. If a request is mixed or unclear, prioritize its intended output; clarify only material uncertainty.
6. A skill never grants tool permissions, approval, or safe workspace isolation.

## Why these are drafts, not adopted standards

Earlier prototype tasks provided examples of investigation, red/green regression, and independent review. It did **not** demonstrate that custom skills outperform the shared workflow. Evaluate positive and negative activation, actual task results, scope, and cost before adopting.

Do not invent a `planning`, `testing`, or `multi-agent-orchestration` skill simply because the global process has that stage.
