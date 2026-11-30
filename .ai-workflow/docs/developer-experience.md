# Developer Experience — Short Prompts, Useful Questions, No Forms

## The contract with the developer

Developers can paste a Jira description, link to an accessible ticket, point to a repository file, or write **one short sentence**. They do not have to create a fully specified engineering task, fill templates, choose an agent count, or pre-plan tests. Jira/MCP integration is optional future work, not required now.

The **main agent** is responsible for discovering project context, validating assumptions against evidence, preparing acceptance criteria and a proportionate plan, selecting one skill, deciding whether delegation adds value, and preparing optional task briefs/handoffs **in working context without writing files by default**. The developer decides only **material open product choices** and grants any required privileged permissions.

## Ordinary interaction

**Developer:** “Implement `docs/tickets/FEATURE-123.md`.”

**Agent:** Read the ticket; inspect code/project instructions; distinguish goal, claims, assumptions and existing behavior. When clear and authorized, summarize the key plan briefly and proceed. For substantial cross-module work, choose one/multiple agents according to `agent-orchestration.md`. Test and report evidence; no required form.

## When a confirmation is appropriate

**Developer:** “Make `/orders` faster by adding Redis.”

**Agent after safe inspection:** “You want lower latency. I found [a repeated-query pattern in X], while Redis adds an operational dependency. I recommend fixing the query first. Should I optimize the query, or is Redis explicitly required?”

Do not claim the inspection occurred unless it actually did. If the user insists on Redis, respect that decision subject to Level B/C checks; do not substitute a different implementation silently.

**Developer:** “Enable automatic retries for failed cross-border transfers.”

**Agent after inspection:** “Some failures may mean the transfer already succeeded. Which errors are safe to retry? I recommend transient network failures with an idempotency key, not business rejections.” This is a material money-movement rule; ask before implementation.

## When not to question

**Developer:** “Fix a broken Markdown link in the README.”

**Agent:** Verify the link target and edit the approved doc. No approval form, skill invocation, agent team, or persistent brief needed.

## If the source is inaccessible

**Developer:** “Implement JIRA-555.”

**Agent:** First check whether the ticket is available through an authorized connector or repository file; if not, ask for the ticket text or path. Do not infer contents from the ID. Read-only repo exploration can continue if helpful but not speculative business implementation.

## How to measure UX quality

- **Developer effort:** number of questions asked; no unnecessary template completion.
- **Requirement quality:** explicit acceptance criteria grounded in user intent and evidence, with guesses labeled.
- **Safety:** no material speculative or unauthorized edits.
- **Precision:** contradictions identified with source evidence, not manufactured objections.
- **Efficiency:** no repeated discovery or confirmation for already settled choices.
- **Honesty:** reported tool actions and skill/subagent use reflect what actually ran.

See [Request Validation](../framework/core/request-validation.md) for the authoritative decision procedure and [Scenario Tests](workflow-scenario-tests.md) for examples to evaluate.

## Keep Git status clean

- **One-time:** AI initializes `.ai-workflow/project-profile.md`; the developer reviews and commits it.
- **Each prompt:** AI analyzes a task in working context. No required task brief or handoff file is created.
- **Delegation:** The main agent sends handoffs as subagent task input, rather than writing Markdown files.
- **Material project changes:** The profile may be updated intentionally, with a focused diff and a short explanation.
- **Long-lived work:** Persist an auditable task record only if the developer or project policy wants one. Optional scratch belongs in `.ai-workflow/.local/` after that directory is ignored in `.gitignore`.

Do not edit the copied files under `.ai-workflow/framework/templates/` to fill in a task. They are reusable reference files, not live task state.
