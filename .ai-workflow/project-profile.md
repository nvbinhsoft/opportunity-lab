# Opportunity Lab project profile

## Project and source map

| Area | Finding | Evidence |
| --- | --- | --- |
| Product | Opportunity Lab helps one person working locally record real-world problems and explore whether they could become business opportunities. The Problem Journal is the first feature. | **Documented** in the [product overview](../docs/product/overview.md), [OL-001](../docs/tickets/OL-001.md), and the [root README](../README.md). |
| Current baseline | Two independently built apps share one repository. The frontend uses the backend to save and list problems. The user can save a problem with a nonblank title and an optional description, then review entries newest first. | **Observed** in [App.tsx](../frontend/src/App.tsx), [problemJournal.ts](../frontend/src/problemJournal.ts), and [ProblemController.java](../backend/src/main/java/com/opportunitylab/ProblemController.java). |
| Frontend | React 19.3.1, TypeScript 7.0.2, and Vite 8.3.8, with npm and a committed lockfile. Vite requests port 5173 and proxies `/api` to `http://127.0.0.1:8080` in development. | **Observed** in [package.json](../frontend/package.json), [package-lock.json](../frontend/package-lock.json), and [vite.config.ts](../frontend/vite.config.ts). |
| Backend | Java 21 toolchain, Spring Boot 4.0.10 with Spring MVC, and Gradle 8.14.5. The app listens on `127.0.0.1:8080` by default. | **Observed** in [build.gradle](../backend/build.gradle), [wrapper properties](../backend/gradle/wrapper/gradle-wrapper.properties), and [application.properties](../backend/src/main/resources/application.properties). |
| API contract | `GET /api/problems` lists entries, `POST /api/problems` creates an entry, and `POST /api/problems/import` imports browser records by ID and returns the combined journal. `GET /api/health` reports backend status. Vite forwards `/api` requests to Spring Boot in development. | **Observed** in [ProblemController.java](../backend/src/main/java/com/opportunitylab/ProblemController.java), [HealthController.java](../backend/src/main/java/com/opportunitylab/HealthController.java), and the [Vite config](../frontend/vite.config.ts). |
| Data and integrations | One backend process owns the journal file at `data/problems.json` by default. Set `OPPORTUNITY_LAB_JOURNAL_PATH` to override the path. The backend replaces the file atomically. The frontend imports valid legacy records from `localStorage` using their IDs and timestamps. | **Observed** in [ProblemJournal.java](../backend/src/main/java/com/opportunitylab/ProblemJournal.java), [application.properties](../backend/src/main/resources/application.properties), and [problemJournal.ts](../frontend/src/problemJournal.ts). |

## Documentation, code, and conventions

| Area | Repository sources and status |
| --- | --- |
| Setup | The [root README](../README.md) documents local setup and the [backend README](../backend/README.md) explains the wrapper bootstrap. The root README's workflow adoption section describes the initial scaffold. [Codex instructions](../AGENTS.md), the [shared workflow](framework/core/workflow.mmd), and [repository skills](../.agents/skills/) are **observed** in the current tree. |
| Feature requirements | [OL-001](../docs/tickets/OL-001.md) documents the original journal requirements. Its proposal status and the scaffold status in the [product overview](../docs/product/overview.md) predate the journal implementation **observed** in [App.tsx](../frontend/src/App.tsx). |
| Frontend code and tests | **Observed** in [frontend/src](../frontend/src/) with [main.tsx](../frontend/src/main.tsx) as the React entry point, [App.tsx](../frontend/src/App.tsx) for the journal UI, and strict TypeScript mode in [tsconfig.json](../frontend/tsconfig.json). The [journal unit tests](../frontend/test/problemJournal.test.mjs) use Node's test runner to check legacy records, API requests, and request failures. The [browser tests](../frontend/e2e/problemJournal.spec.mjs) use Playwright and the packaged Spring Boot backend to check the journal and assessment UI, including legacy migration and restart persistence. |
| Backend code and tests | **Observed** in [backend source](../backend/src/main/java/com/opportunitylab/) and [backend tests](../backend/src/test/java/com/opportunitylab/). The JUnit Platform runs Spring MVC and disk persistence tests for the journal, health controller checks, and an application context smoke test. |
| Formatting and local files | **Observed** in [.editorconfig](../.editorconfig) and [.gitignore](../.gitignore). Use UTF-8 and LF, with two spaces by default and four in Java and Gradle files. The ignore rules cover build outputs, local environment files, and scratch notes under `.ai-workflow/.local/`. Keep secret values out of profiles and reports. |
| Additional guidance | Separate contribution instructions, architecture decision records, and frontend or backend agent instructions were **not found**. [AGENTS.md](../AGENTS.md) applies at the repository root. |

## Local commands and verification

| Purpose | Command and directory | Evidence and prerequisites |
| --- | --- | --- |
| Backend checks and build | `./gradlew clean test build` in `backend/` | **Documented** in the [backend README](../backend/README.md). Requires Java 21 and the pinned Gradle distribution and dependencies, which the command can fetch if missing. The command removes generated build outputs and creates new ones. |
| Backend development server and health smoke check | `./gradlew bootRun` in `backend/`, then `curl http://localhost:8080/api/health` | **Documented** in the [root README](../README.md). Starts and checks the local backend. |
| Frontend install | `npm ci` in `frontend/` | **Documented** in the [root README](../README.md). Installs from the [lockfile](../frontend/package-lock.json) and can fetch packages. Requires npm and a Node version in the [manifest](../frontend/package.json) range `^20.19.0 \|\| >=22.12.0`. |
| Frontend tests | `npm test` in `frontend/` | **Observed** in [package.json](../frontend/package.json). Requires installed npm dependencies. Compiles `problemJournal.ts` into the ignored `.vite/test/` directory and runs Node tests. |
| Browser regression tests | `npm run test:browser` in `frontend/` | **Observed** in the [browser test launcher](../frontend/e2e/run.mjs) and [Playwright fixtures](../frontend/e2e/fixtures.mjs). Requires installed npm dependencies, Chromium, and JDK 21. Uses per-run builds and reports, with an isolated loopback backend and journal per test. [Browser setup](../README.md#tests-and-builds) |
| Frontend typecheck and build | `npm run typecheck` and `npm run build` in `frontend/` | **Observed** in [package.json](../frontend/package.json). `build` includes typechecking. A frontend lint command was **not found** in the manifest. |
| Frontend development server and journal smoke check | Start the backend, run `npm run dev` in `frontend/`, then open `http://localhost:5173`, save a problem, and reopen the journal | The [root README](../README.md) **documents** both development servers and the journal file setting. |

The Gradle wrapper JAR checksum matches the value in [gradlew](../backend/gradlew). The [npm lockfile](../frontend/package-lock.json) dependency and Node engine declarations match [package.json](../frontend/package.json). Both checks were **verified** locally. The commands in the table were **not run** during this refresh.

## Workflow and approvals

- Codex uses [AGENTS.md](../AGENTS.md) and discovers the `feature-development`, `bug-investigation`, and `code-review` procedures under [`.agents/skills/`](../.agents/skills/). Use one agent by default. If delegation is warranted, confirm current runtime support, permissions, and safe isolation or file ownership. Use the [runtime check](framework/core/runtime-capability-check.md), [handoff template](framework/templates/agent-handoff-template.md), and [orchestration guidance](framework/core/agent-orchestration.md).
- Follow the [shared decision authority](framework/core/decision-authority.md) and [quality gates](framework/core/quality-gates.md). Confirm unsettled material changes to behavior, API contracts, schema, architecture, or security before implementation. Verify command side effects and permission for downloads, services, and test data access. Shared systems, secrets, remote Git operations, and deployment require the applicable authorization and tool permissions.
- Local branch `main` was **observed** in Git. CI configuration and project-specific review or release rules were **not found** in the repository. Approvers, remote branch protections, required checks, and release or rollback policy are **not verified**.
- Use the [product overview](../docs/product/overview.md) and relevant [local ticket](../docs/tickets/OL-001.md) as requirement sources. Validate claims against code and configure checks from the approved behavior using the [request validation rules](framework/core/request-validation.md). Treat ticket proposals as input to design. Ask only about material choices the available evidence cannot settle.

## Important open decisions

- **Shared environments and delivery.** Approved test environments and network access policy are **not verified**. An **owner decision is required** if an applicable access or delivery policy is still unresolved when a task needs downloads, shared services, or remote delivery.

No owner decision blocks this local profile. Repository snapshot inspected at commit `6ce8416`. Refresh this profile on request or when an approved, lasting change makes its facts materially outdated.
