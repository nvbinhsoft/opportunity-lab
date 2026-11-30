# Design Principles — What Good AI-Assisted Engineering Means

The framework is a **playbook**, not an autonomous execution platform. It cannot itself spawn subagents, approve changes, enforce permissions, or run tests. The selected AI tool and its configured environment provide those capabilities.

## Principles

1. **One engineering process, many projects.** Shared stages stay stable. Project commands, contracts, and risks live in each project's profile.
2. **Simple English, precise reasoning.** Explain the problem, expected behavior, cause, solution, and evidence in language accessible to engineers at any level. Do not remove important technical detail.
3. **Validate requirements, not just code.** Short prompts are welcome. Check the user's desired outcome against ticket and repository evidence; question material contradictions with one clear recommendation. Do not blindly implement a proposed fix or repeatedly ask for confirmation on routine work.
4. **Work scales to risk.** A one-line fix does not need five agents or a design meeting. A migration or payment change may need a reviewed plan and production-like tests.
5. **Decide if delegation adds value, then establish contracts before parallel execution.** Agents with dependent work agree on relevant API/data contracts before splitting work; define ownership and verify workspace isolation.
6. **Evidence before confidence.** “Done” is not proof. Record test commands, actual outcomes, diff, review evidence, and what was not verified.
7. **Safe autonomy.** Let agents make routine choices within scope; require decisions and technical permissions for material or privileged actions.
8. **Diagnose failure before retrying.** Distinguish application, test, environment, requirement, and external-system failures. Escalate when repeated attempts make no progress.
9. **No skill without a purpose.** Skills specialize a repeating job. They do not duplicate the global workflow or grant new permissions.
10. **Improve from observations.** Keep useful rules; remove repeated or ineffective instructions. Compare outcomes with and without a skill when practical.

## What “quality” means here

- **Correct behavior:** Requirements and important edge cases are met.
- **Safe change:** No unapproved edits, data operations, or external actions.
- **Verifiable evidence:** Commands, results, code references, and limits are honest.
- **Maintainability:** A future engineer can understand the change and its reason.
- **Useful delivery:** A clear report tells the owner what is done and what decision remains.

These qualities are goals to measure, **not guarantees** that an AI tool can provide automatically.
