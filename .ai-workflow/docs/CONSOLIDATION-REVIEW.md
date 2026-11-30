# Consolidation Review — v1.7.0-rc.1

## Source and precedence

Based on actual files from `ai-engineering-workflow-design-v1.6`, with later review packages overlaid in order: **Review 02** (main/orchestration diagrams + playbook), **Review 03** (authority/quality), **Review 04** (communication), **Review 05** and project-context addendum (provider instructions and compatibility), **Review 06** (skills/references), **Review 07** (AI-maintained templates, latest provider/skill edits, updated main intake). Review 01 improvements were superseded by Review 02. This release candidate adds a Request Validation policy and cross-file references.

## Cross-file invariants

1. The main diagram owns **understand, explore, plan, execute, integrate, G4 verify, deliver and improve**; the orchestration subflow owns only delegated-task scheduling and task-level verification.
2. **Request validation precedes implementation**, but normal short requests are not held up by a mandatory Q&A. Claims, causes and proposed solutions are tested against evidence; significant contradictions require owner choice.
3. `decision-authority.md` controls scope and permissions; tickets, skills and handoffs cannot grant authority.
4. `quality-gates.md` controls evidence. A subagent's reported result or a successful partial test does not satisfy G4. Exceptionally, a draft PR can run CI-only checks with explicit authorization and G4 marked pending; no merge until verified and separately approved.
5. Provider entry files point to **one shared framework**; all three skills are available but only the applicable one should activate.
6. Main agent creates profile during authorized workflow initialization and writes optional briefs/handoffs; humans do not fill templates.
7. External tools, agent capabilities, isolation, network and Git actions must actually be authorized and supported; docs don't provide those capabilities.

## What has not been proven

- Mermaid parser rendering; automated tests inspect only structure and reference paths.
- Automatic skill selection or reliable prompt interpretation in Codex/Claude/Gemini.
- Subagent spawning, context inheritance, safe isolation, and correct recovery in a live tool.
- Stronger outcomes than baseline prompts without the custom skills.
- Jira MCP connections (intentionally deferred).

See [Workflow Scenario Tests](workflow-scenario-tests.md) for the runtime evaluation plan. Do not label this RC as fully operational without that evidence.
