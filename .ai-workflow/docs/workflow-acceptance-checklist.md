# Workflow Design Acceptance — Consolidated Release Candidate

This checklist checks **documented behavior**, not real coding-tool execution. Do not claim a provider passed these until supported by an observed run.

## Design coverage

- [x] Seven-stage main lifecycle and separate orchestration subflow; integration and G4 owned by main workflow.
- [x] Request validation: short prompts, pasted tickets, wrong premises, and material disagreements handled after discovery.
- [x] Decision matrix: proceed, safe investigate, confirm, or stop; no mandatory questions merely because prompt is short.
- [x] Three authority levels; design approval cannot grant privileged operation permission.
- [x] Risk-based quality gates; checks marked Passed / Failed / Blocked / Not run / Not applicable. CI-only draft PR needs explicit authorization and pending G4 status.
- [x] Main agent selects smallest useful team, supplies handoffs, tracks dependencies, and verifies reported work.
- [x] Three specialist skills with distinct triggers; no forced activation or fixed agent count.
- [x] AI-maintained profile and optional task/handoff notes; no user-completed templates.
- [x] Provider entry files discover local project README/conventions/source first and respect read-only scope.
- [x] Manual adoption without npm or Python; existing project README and AI instructions preserved.
- [x] Human-readable scenario test plan for correct and incorrect prompts.

## Runtime proof still needed

- [ ] Codex (or selected provider) actually loads instruction files and core policies.
- [ ] Short prompt with clear requirement succeeds without unnecessary confirmation.
- [ ] Wrong proposed solution is challenged with actual evidence and one useful decision.
- [ ] Missing ticket does not cause invented requirements.
- [ ] Skills activate appropriately and stay inactive on unrelated tasks.
- [ ] Main agent chooses one vs multiple agents appropriately in real tool capability.
- [ ] Contract/permission changes pause affected work and propagate to subagents.
- [ ] Integrated tests and quality evidence are accurate; blocked checks aren't marked passed.
- [ ] Cross-provider checks run separately if multi-provider portability is claimed.

Run [Workflow Scenario Tests](workflow-scenario-tests.md) in a disposable repository. Successful structural checks of documents and Mermaid source do not constitute runtime validation.
