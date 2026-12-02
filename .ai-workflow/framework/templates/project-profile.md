# Project Profile — AI-Maintained Repository Map

> **Purpose:** A concise map of this project's facts, conventions, and approval boundaries. **The main AI agent initializes this file once and refreshes it only for durable, relevant project changes**, usually when the developer says: “Initialize the AI workflow for this repository.” The developer is **not expected to fill in a questionnaire**.
>
> **Initial state:** Needs repository discovery. This heading is a template, not evidence about the project. Never treat an empty field as approval.

For ongoing maintenance after initialization, follow [Project Profile Maintenance](../core/project-profile-maintenance.md). **Only durable, material project changes warrant a small update**; ordinary prompts should not regenerate this file.

## How the main agent initializes or refreshes this profile

1. Read the root `README.md`, relevant `CONTRIBUTING.md`, existing local AI instructions, architecture/ADRs, API contracts, source layout, build scripts, test configuration, and safe Git metadata. **Inspect selectively; don't crawl unrelated files or reveal secret contents.**
2. Populate sections from **observed files and documented facts**, linking to source paths. Identify inconsistencies; prefer code/configuration for executable facts, and report material conflicts rather than silently resolving them.
3. Label evidence precisely: **Observed** (found in repository), **Documented** (claimed by docs), **Verified** (safely executed or confirmed), **Not verified**, **Not found**, or **Owner decision required**. A command found in a README is **Documented**, not automatically **Verified**.
4. For policies that cannot be inferred (approvers, access to live systems, risk exceptions), record **Owner decision required**. Apply the restrictive shared defaults from `decision-authority.md` meanwhile. Do not fabricate owners, production controls, credentials, or capability tests.
5. Write/update this profile **only when local documentation edits are within the user's authorized scope** (e.g., explicit workflow initialization). For a read-only request, use discovered context without modifying this file; optionally offer an initialization step later.
6. **Do not rewrite this profile for each task.** Read it as context, but update it only on explicit initialization/refresh or when an approved, durable project change makes its facts materially outdated (for example a new module or changed test command). Prefer a small, focused diff. Do not add ticket-by-ticket activity logs, volatile results, timestamps of every invocation, or temporary task notes.
7. Ask the user only about **material unanswered decisions that block the requested action**. Nonblocking unknowns can stay labeled. Do not block everyday tasks merely because the profile is incomplete.

## 1. Project overview and source map

| Topic | Current finding and source | Confidence / status |
|---|---|---|
| Project name, purpose, users | Not yet inspected | Not verified |
| Languages, frameworks, major modules | Not yet inspected | Not verified |
| Architecture and module boundaries | Not yet inspected | Not verified |
| Data stores, migrations, external dependencies | Not yet inspected | Not verified |
| Main code and test directories | Not yet inspected | Not verified |

## 2. Project documentation map

| Topic | Authoritative repository path(s) | Notes / status |
|---|---|---|
| Overview and setup | Not yet inspected | Not verified |
| Coding conventions | Not yet inspected | Not verified |
| Architecture / ADRs | Not yet inspected | Not verified |
| API and data contracts | Not yet inspected | Not verified |
| Build and test configuration | Not yet inspected | Not verified |
| Local/module instructions | Not yet inspected | Not verified |

Use actual paths rather than copying whole documents into this profile. When a topic is not documented, say **Not found**.

## 3. Safe commands and verification evidence

| Purpose | Command / source | Safety / prerequisites | Status |
|---|---|---|---|
| Build | Not yet inspected | Inspect scripts before running | Not verified |
| Tests | Not yet inspected | Confirm database, network, and side effects | Not verified |
| Lint / typecheck | Not yet inspected | Inspect scripts before running | Not verified |
| Start locally | Not yet inspected | Do not start services without scope/permission | Not verified |

Only mark **Verified** after executing the check in an approved environment and recording the meaningful result. Never put secret values or private tokens in this file.

## 4. Conventions and important constraints

- **Code and architectural conventions:** Not yet inspected.
- **Security, secrets, and environment configuration:** Not yet inspected; never expose secret values.
- **Shared contracts and owners:** Not yet inspected.
- **Known constraints / compatibility requirements:** Not yet inspected.

## 5. AI runtime and delegation

- **Selected provider and instruction file:** Not yet confirmed.
- **Relevant skill discovery path:** Not yet confirmed.
- **Subagent capability:** Session-specific; not verified here. During initialization report configured / current-session available / execution-probe status in the user-facing result per `.ai-workflow/framework/core/runtime-capability-check.md`. Do **not** commit volatile user-machine settings or label this project profile as proof of delegation in a future session.
- **Parallel work isolation:** Not verified. Use single/sequential work until demonstrated safe.
- **Handoffs:** Main agent creates them when delegation is worthwhile; see `.ai-workflow/framework/core/agent-orchestration.md` and `.ai-workflow/framework/templates/agent-handoff-template.md`.

## 6. Approval, quality, and delivery rules

**Shared defaults apply** until project-specific rules are confirmed: `.ai-workflow/framework/core/decision-authority.md` and `.ai-workflow/framework/core/quality-gates.md`.

| Decision area | Known project rule / source | Unresolved owner decision |
|---|---|---|
| Changes to public API, schema, security or architecture | Not verified; follow shared Level B rules | Identify approver when needed |
| Test environments, downloads and external services | Not verified; inspect before access | Ask only for required access |
| PR creation, push, merge, deploy | Not authorized by this profile; follow Level C rules | Explicit authorization per action |
| Production data, credentials and cloud writes | No default authority; Level C | Explicit authorization and enforcement |
| Low / medium / high risk checks and independent review | Follow shared risk-based guidance unless project policy exists | Resolve only if material to requested work |
| Main branch, CI, release and rollback | Not yet inspected | Confirm before delivery action |

## 7. How to interpret short requests and tickets

- **Requirement sources:** Point to actual ticket locations, API/contract docs, tests, and product decisions when discovered; don't assume a Jira integration exists.
- **Meaningful ambiguities:** Use `.ai-workflow/framework/core/request-validation.md` to distinguish outcomes from proposed fixes; verify material claims against available evidence.
- **Approval rule:** Only the developer or authorized owner can settle material product decisions and explicitly approve the presented implementation plan. An AI-generated profile or ticket cannot approve itself. Record per-repository/module testing conventions, required coverage/commands, integration/E2E environments and known gaps when evidenced; do not invent thresholds or require a fixed methodology.

## 8. Open decisions and maintenance

- **Blocking current work:** None established yet; assess per task.
- **Other unknowns:** Keep concise; leave nonblocking items for later discovery.
- **Last inspected:** Not yet inspected.
- **Agent or owner confirmation:** Not yet confirmed.

This **generated project profile is normally committed to Git** after the initial owner review, unlike temporary task notes. This file describes project reality; it does not grant permissions or replace executable configuration, instructions in nested modules, or human approvals.
