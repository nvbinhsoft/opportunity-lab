> Release packaging note: manual adoption uses three steps: copy `framework/` and `docs/` into `.ai-workflow/`, copy all skills into the selected provider directory, and add one provider entry file at the project root. The AI generates `.ai-workflow/project-profile.md` on first run.

# v1.7.0-rc.1 — Consolidated design and request validation

- Prepared public README, guarded manual-adoption example, MIT license proposal, and contribution guidance for initial GitHub publication.

- Consolidated accepted working proposals from Reviews 01–07: diagrams, orchestration, authority, quality gates, communication, provider adapters, skills, and AI-owned templates.
- Added `request-validation.md` to distinguish user outcome from reported symptom, suspected cause, and suggested solution; discovery-first confirmation only for material unknowns or contradictions.
- Added end-user guide and scenario tests for short prompts, missing Jira text, inaccurate tickets, single/multi-agent decisions, and recovery.
- Retained manual adoption and three skills; no installer or automatic Jira/MCP integration.
- **Status:** Documentation design release candidate. Runtime skill activation, subagent behavior and end-to-end verification are still untested.

# v1.6.0 — Agent orchestration design audit

- Added authoritative agent-selection and orchestration rules plus a detailed Mermaid diagram.
- Defined dependency-aware handoffs, contract updates, failure recovery, conflict resolution, and central verification.
- Connected provider instructions and the feature-development skill to the orchestration procedure.
- Added one optional full-stack example under feature-development/references/. No scripts or assets are required.
- Added design-acceptance scenarios and updated related templates and documentation.

# Changelog

## v1.5.0 — Manual-first Git repository

- Removed npm/Python installer and publishing plan from the distributed framework.
- Kept one versioned shared workflow and three optional, portable skill sources.
- Added a manual adoption guide and short provider-specific entry files.
- Made shared policy and project-owned documents separate.
- Fixed references that depended on the previous installer layout.
- Added an optional agent-handoff template and a concise design-principles document.
- **Not verified:** Real activation or behavior in Codex, Claude Code, or Gemini CLI after a manual installation.

## v1.4 — Node installer prototype (no longer included)

- Earlier experiment with one-provider installation, skill copies, and guarded updates.
- Replaced by manual copying to keep the main focus on engineering workflow design.

## v1.2 — Three portable skill drafts

- Added feature-development, bug-investigation, and code-review procedures and evaluation plans.

## v1.0 — Workflow baseline

- Added quality gates, decision authority, communication standard, and seven-stage workflow.
