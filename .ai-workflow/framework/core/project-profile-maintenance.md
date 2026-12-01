# Project Profile Maintenance — Keep Durable Facts Current

> **Purpose:** Keep `.ai-workflow/project-profile.md` accurate as a short, source-linked repository map without rewriting it after every prompt. This is a lightweight check within the existing engineering workflow, **not** a new gate, agent, skill, or task file.

## Ownership and source of truth

- The adopting **project owns** its generated `.ai-workflow/project-profile.md`. The framework's `framework/templates/project-profile.md` is a read-only blueprint; never fill it in or overwrite project-approved profile entries from the template.
- The **main agent** checks whether relevant profile facts are still supported by current repository sources. Source code, build configuration, API specs, and approved project policies remain the authoritative sources for their respective facts.
- The main agent owns the final profile check even when subagents implement changes. Delegated agents should report durable changes to the coordinator; they should not independently rewrite the shared profile without explicit ownership.

## At the beginning of a task

1. Read only the profile sections relevant to the request and follow their referenced source paths.
2. Verify material claims against current code, configuration, contracts, and project decisions. A profile entry is a **map**, not proof that a command ran or a policy was approved.
3. If the profile conflicts with current evidence, use verified facts for task planning and distinguish possible staleness from an unresolved business or policy decision.
4. **Do not update the profile just because a prompt was submitted.** Read-only investigation, review, or planning stays read-only; report material drift without editing unless specifically authorized.

## Before completing an authorized implementation

1. Review the **final integrated change**, not every individual task or subagent report, for lasting project-level changes.
2. Decide whether an existing profile entry is now misleading or an important source map entry is missing.
3. If documentation edits are within the authorized implementation scope, update **only affected sections** with current source paths and accurate evidence labels. Include the small profile diff in the **same application change set**.
4. Preserve owner-approved decisions, restrictions, and unrelated profile content. Do not infer permission for migrations, remote pushes, deployments, or shared-environment changes from permission to edit documentation.
5. If a material update is needed but profile edits are not authorized, **report the drift and proposed correction**; do not silently modify the file. If no durable facts changed, **leave the profile untouched**.
6. Check the final diff for unexpected documentation changes. The profile is tracked in Git; temporary notes, per-ticket logs, routine run timestamps, and handoffs should not accumulate in it.

### Examples of changes that normally require a small update

| Change in the implemented project | Expected profile action |
|---|---|
| New database, migration tool, queue, or major external integration | Update data/integration map and relevant constraints |
| Changed build/test command or module structure | Update command or source-map entry with evidence |
| Framework/runtime version change recorded in the profile | Correct that version or link to its authoritative manifest |
| Approved architecture, security, review, or delivery policy change | Update affected convention/approval references; preserve approval evidence |
| Ordinary bug fix, new component, or isolated endpoint | Usually no update unless it changes a durable project-level fact |
| Tests run, ticket completed, or temporary environment failure | Do not add as recurring profile activity; report in task results instead |

**Keep it concise.** Prefer links to `package.json`, `build.gradle`, architecture decisions, API specifications, and other authoritative paths over copying lengthy dependency lists or full contracts.

## Verification and future drift

- During the main workflow's **G4 integrated diff review**, check for material profile drift when implementation changed lasting project facts; use the normal approval and evidence rules in `decision-authority.md` and `quality-gates.md`.
- Do not fail an otherwise verified application test merely because a profile edit is unapproved; report the separate documentation gap honestly and follow project documentation policy.
- Work done outside this AI workflow can make the profile stale. Future tasks should recheck relevant facts against sources. A developer can also explicitly request: **“Refresh the AI workflow project profile from the current repository.”**

**Success:** The profile remains a concise, useful repository map, changes only when genuinely needed, and does not surprise developers with unrelated `git status` noise.
