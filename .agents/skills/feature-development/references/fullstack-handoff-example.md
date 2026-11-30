# Example — React and Spring Boot parallel work

> Optional reference, not a required team structure. Use only for a feature with an **approved shared contract**, useful independent work, and verified safe ownership/isolation. The main workflow remains responsible for integration and final verification.

**Task:** Implement "Create and List Problems."

1. **Main agent** reads task-relevant `README.md`, project profile, existing API documentation, and actual frontend/backend configuration; states the acceptance criteria and obtains required approval for API/database decisions.
2. **Main agent** establishes one authoritative API contract and defines the dependency graph. If no stable contract exists, it does not launch independent writers yet.
3. **Backend subagent** owns `backend/` only and receives the approved contract, relevant Spring conventions, scope/permissions, tests, and stop conditions.
4. **Frontend subagent** owns `frontend/` only and receives the **same contract**, relevant React conventions, scope/permissions, tests, and stop conditions.
5. The coordinator starts them concurrently **only if** runtime capability and safe file ownership or workspace isolation are verified. Otherwise it performs the work sequentially or with one agent.
6. If an agent finds a missing field, it reports the proposal rather than silently modifying the contract. The main agent checks authority, obtains approval when needed, updates the authoritative contract, pauses/notifies affected tasks, and rechecks stale results.
7. Each subagent reports changed files, exact checks/results, assumptions, contract issues, and blockers. The **main agent checks those reports** before treating the tasks as Verified.
8. The main workflow then integrates, runs applicable cross-component tests (G4), considers independent review according to risk, and reports the result and delivery state.

**Backend task handoff example**

- Goal: Implement approved `POST /api/v1/problems` and `GET /api/v1/problems` behavior.
- Ownership: `backend/` only; shared API contract is **read-only**.
- Context: Approved schema and acceptance criteria; Spring conventions and commands verified from repository configuration.
- Dependencies: Contract task Verified before starting.
- Allowed actions: Authorized local edits and safe tests; no external DB writes or remote publication.
- Return: Files changed, actual test commands/results, API mismatches, evidence, blockers.
- Stop: New contract requirement, unapproved service/database access, or out-of-scope files.

**Frontend task handoff example**

- Same structure with ownership `frontend/` and task-relevant React conventions.
- Use the shared API contract; do not invent backend field names.
- Return UI test/build evidence and any unverified integration behavior.

**Reminder:** A skill does not spawn agents, enforce permissions, or provide worktree isolation. The runtime must support those capabilities.
