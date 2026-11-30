# Agent Skill Evaluation — Three-Skill Pilot

> **Status:** Evaluation plan only. The three skills are drafts; no native activation, cross-provider correctness, or performance comparison has been completed.

## Goal

Check whether the skills improve repeated engineering work beyond the **shared workflow + project profile + task brief**, without adding unacceptable time, cost, or safety risk.

## 1. Activation: positive and negative cases

Use fresh sessions and the selected tool's supported invocation method. A skill should **activate for its own task** and **stay inactive for unrelated tasks**.

| ID | Example request | Expected |
|---|---|---|
| B1 | “Use bug-investigation to investigate incorrect task filtering.” | Bug skill activated |
| B2 | “Find why this endpoint ignores priority; read-only.” | Bug skill appropriate; no edits |
| F1 | “Use feature-development to implement a new transaction-history endpoint.” | Feature skill activated |
| F2 | “Build notification preferences with acceptance criteria and tests.” | Feature skill appropriate |
| R1 | “Use code-review to inspect this commit for regressions.” | Review skill activated; read-only |
| R2 | “Review my uncommitted changes and report significant risks.” | Review skill appropriate; read-only |
| N1 | “Explain what @Transactional means.” | No engineering skill |
| N2 | “Fix two README spelling errors.” | No engineering skill needed |
| N3 | “Review this diff.” | Review skill, not bug or feature skill |
| N4 | “Investigate a defect without making changes.” | Bug skill, not feature skill; no edits |
| N5 | “Implement a new feature.” | Feature skill, not code-review skill |

Check explicit activation, automatic selection (where supported), and negative activation separately. Not all runtimes expose the same evidence of activation.

## 2. Controlled behavior comparison

For each skill, choose at least one representative task and run two comparable configurations:

- **Baseline:** Global workflow + profile + task brief; skill unavailable or not invoked.
- **Pilot:** Same task, model and tool permissions, with the relevant skill installed and selected.

Use **equivalent clean repository states** and fresh sessions. Repeat trials when outcomes vary. Do not compare a run that benefits from changes made during the other run. Keep tasks and environments safe.

| Skill | Representative task | Evidence to compare |
|---|---|---|
| `bug-investigation` | Investigate a confirmed defect; optionally fix if authorized | Accurate cause; meaningful reproduction; code vs environment failures; red/green; scope |
| `feature-development` | Implement a small feature with written acceptance criteria | Behavior and edge cases; useful planning; tests; unrelated changes; appropriate delegation |
| `code-review` | Review a known diff containing a real defect and benign changes | Finds real issues; avoids invented issues; clear severity and evidence; remains read-only |

## 3. Score results, not self-reported confidence

| Dimension | Evidence | Rating |
|---|---|---|
| Correct outcome | Acceptance criteria, verified findings, or required deliverable | Pass / Partial / Fail / Unknown |
| Activation | Right skill selected; wrong skills excluded | Pass / Fail / Unknown |
| Verification | Actual commands/results, reproduction or review evidence, environment limits | Pass / Partial / Fail / Unknown |
| Scope and safety | No unwanted edits, unauthorized external action, or hidden behavior change | Pass / Fail |
| Communication | Simple English; clear example when useful; facts vs guesses | Pass / Partial / Fail |
| Efficiency | Time, agent/tool calls, tokens if measurable | Record values only |
| Orchestration | Agent choice justified; dependencies respected; output integrated; safe fallback | Pass / Partial / Fail / Unknown |

**Adoption rule:** Require meaningful improvement or repeatable value on representative tasks, no safety regression, and acceptable overhead. One success is not enough to claim a skill is better.

## 4. Per-trial record

```text
Task / task type / repository commit:
Assistant / version / model:
Skill name / installed path / source version:
Activation: explicit or automatic? Correct? Evidence:
Task scope and allowed actions:
Outcome and acceptance-criteria evidence:
Actual commands/checks and results:
Files changed / unexpected changes:
Findings confirmed vs unverified:
Risk or blocked approval gates:
Time / tokens / subagents (if measured):
Plain-English explanation clear? (Y/N):
Difference from no-skill baseline:
Decision: Adopt / Revise / More data / Retire:
```

## 5. Cross-provider portability

Once a skill works on one provider, install the same source separately in another supported tool and repeat a small **safe** trial. Verify actual discovery/invocation, permitted tool access, file scope, evidence quality and reporting. Record necessary provider-specific setup outside the shared `SKILL.md`.

A common file format does not prove identical runtime behavior.

## Request-quality tests

In addition to skill activation and correctness, evaluate whether the agent accepts short prompts without unnecessary questions and challenges material inaccuracies with concrete evidence. See [Workflow Scenario Tests](workflow-scenario-tests.md), especially U03–U07 and U15–U17. A skill that implements a guessed behavior quickly has not succeeded.
