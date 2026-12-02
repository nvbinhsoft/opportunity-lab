# Delegated Agent Handoff — Main-Agent-Generated

> **Who writes this:** The **main/coordinating agent**. The user should never complete this template. Use it only when a real delegated task is beneficial, supported, and safe; no handoff is needed for single-agent work.
>
> **How it is delivered:** Send these details **directly in the subagent/task invocation by default**, with no file written to the repository. A permanent Markdown handoff exists only when the developer explicitly requests an auditable record or project policy requires one and file edits are authorized. For optional local scratch notes, use `.ai-workflow/.local/` only if ignored by the application's Git rules. Never update this template in place; never create handoff files for every delegated task. A handoff is not proof of spawning an agent, granting permissions, or creating an isolated worktree.

## Task identity and objective

- **Task ID / role:**
- **Phase and approved plan/version:** Read-only planning or approved implementation; no implementation before explicit plan approval. Include relevant repository/module testing policies and ownership.
- **Goal and independently checkable acceptance criteria:**
- **Relevant scenario IDs and expected behavior:** preconditions/input, action and expected outcome in an appropriate format, planned test levels/methods, and evidence needed; only for applicable work.
- **Inputs:** Ticket/requirements, approved API or data contract and version/path, relevant source files. Distinguish confirmed requirements from user-reported hypotheses and unresolved decisions; do not delegate an unapproved business choice.
- **Project context to carry forward:** Relevant README/module instructions, conventions, tests and environment constraints. Do not assume the subagent inherits the main agent's context or active skill.

## Dependencies and workspace

- **Dependencies:** IDs and evidence that prerequisites are Verified before this task is Ready.
- **Owned files/modules and write boundaries:**
- **Shared contract owner and change procedure:** Stop and notify coordinator on proposed material change.
- **Isolation:** Verified separate worktree/checkout or safely nonoverlapping/sequential edits; do not assume isolation.

## Authorized actions and stopping conditions

- **Allowed actions and safe commands/environments:** Must already be within approved scope and enforced tool limits.
- **Forbidden or approval-gated actions:** Production writes, secrets, unapproved migrations, remote Git/PR/deploy, unrelated edits, or anything outside the granted scope.
- **Stop and escalate when:** Dependency becomes invalid; contract changes; critical ambiguity, unexpected side effect, missing permission, or repeated unproductive failure.
- **Reporting recipient:** Main agent, not independent final delivery to user.

## Evidence returned by the subagent

- **Outcome:** Reported / Blocked (the coordinator alone may mark Verified).
- **Changed files or read-only findings:** Paths, relevant diff/lines.
- **Acceptance criteria addressed:** Evidence for each relevant criterion; map applicable scenario IDs to actual assertion/test or check reference, level, automated/manual method, retained/one-time coverage, status and gaps. Propose new scenarios when evidence warrants; do not silently change approved expected behavior.
- **Checks actually run:** Exact command, environment, Passed / Failed / Blocked / Not run / Not applicable.
- **Risks, assumptions, proposed contract changes, and approvals needed:**

**Main agent responsibilities:** Verify this evidence, update task states and dependencies, handle conflicts, and return integrated results to the main workflow. Do not accept “done” at face value.
