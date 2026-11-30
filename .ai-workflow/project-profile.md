# Opportunity Lab project profile

## Project and source map

| Area | Finding | Evidence |
| --- | --- | --- |
| Product | Opportunity Lab helps one person working locally record real-world problems and explore whether they could become business opportunities. The first proposed feature is the Problem Journal. | **Documented** in the [product overview](../docs/product/overview.md) and [OL-001](../docs/tickets/OL-001.md). |
| Current baseline | Two independently built apps share one repository. The starter UI checks backend connectivity through `GET /api/health`. The Problem Journal has no implementation in the current tree. | **Observed** in [App.tsx](../frontend/src/App.tsx), [Vite config](../frontend/vite.config.ts), and [HealthController.java](../backend/src/main/java/com/opportunitylab/HealthController.java). |
| Frontend | React 19.3.1, TypeScript 7.0.2, and Vite 8.3.8, with npm and a committed lockfile. Vite requests port 5173 and proxies `/api` to `http://localhost:8080` in development. | **Observed** in [package.json](../frontend/package.json), [package-lock.json](../frontend/package-lock.json), and [vite.config.ts](../frontend/vite.config.ts). |
| Backend | Java 21 toolchain, Spring Boot 4.0.10 with Spring MVC, and Gradle 8.14.5. The app configures port 8080. | **Observed** in [build.gradle](../backend/build.gradle), [wrapper properties](../backend/gradle/wrapper/gradle-wrapper.properties), and [application.properties](../backend/src/main/resources/application.properties). |
| API contract | `GET /api/health` returns the fields `status: "UP"` and `service: "opportunity-lab"`. The frontend fetches a relative URL and uses `status` to display connectivity. | **Observed** in [HealthController.java](../backend/src/main/java/com/opportunitylab/HealthController.java) and [App.tsx](../frontend/src/App.tsx). A separate API specification was **not found**. |
| Data and integrations | The starter has no configured database, migrations, authentication, or external runtime service. The health request flows from the browser through Vite to Spring Boot during local development. | **Observed** in [backend dependencies](../backend/build.gradle), [application.properties](../backend/src/main/resources/application.properties), and [Vite config](../frontend/vite.config.ts). |

## Documentation, code, and conventions

| Area | Repository sources and status |
| --- | --- |
| Setup | The [root README](../README.md) documents local setup and the [backend README](../backend/README.md) explains the wrapper bootstrap. The root README also contains historical starter setup steps. The current tree already has [Codex instructions](../AGENTS.md), the [shared workflow](framework/core/workflow.mmd), and [repository skills](../.agents/skills/). |
| Frontend code | **Observed** in [frontend/src](../frontend/src/) with [main.tsx](../frontend/src/main.tsx) as the React entry point, [App.tsx](../frontend/src/App.tsx) for the health UI, [styles.css](../frontend/src/styles.css) for styling, and strict mode for TypeScript in [tsconfig.json](../frontend/tsconfig.json). |
| Backend code and tests | **Observed** in [backend source](../backend/src/main/java/com/opportunitylab/) and [backend tests](../backend/src/test/java/com/opportunitylab/). The JUnit Platform runs a direct controller assertion test and a Spring application context smoke test. |
| Formatting and local files | **Observed** in [.editorconfig](../.editorconfig) and [.gitignore](../.gitignore). Use UTF-8 and LF, with two spaces by default and four in Java and Gradle files. The ignore rules cover build outputs, local environment files, and scratch notes under `.ai-workflow/.local/`. Keep secret values out of profiles and reports. |
| Additional guidance | Separate contribution instructions, architecture decision records, and frontend or backend agent instructions were **not found**. [AGENTS.md](../AGENTS.md) applies at the repository root. |

## Local commands and verification

| Purpose | Command and directory | Evidence and prerequisites |
| --- | --- | --- |
| Backend checks and build | `./gradlew clean test build` in `backend/` | **Documented** in the [backend README](../backend/README.md). Java 21, the wrapper, and cached or downloadable Gradle dependencies are required. The command removes generated build outputs and creates new ones. **Not run** during initialization. |
| Backend development server | `./gradlew bootRun` in `backend/` | **Documented** in the [backend README](../backend/README.md). Starts the local app. **Not run** during initialization. |
| Frontend install | `npm ci` in `frontend/` | **Documented** in the [root README](../README.md). Installs from the [lockfile](../frontend/package-lock.json) and can fetch packages. Requires npm and a Node version in the [manifest](../frontend/package.json) range `^20.19.0 \|\| >=22.12.0`. **Not run** during initialization. |
| Frontend typecheck and build | `npm run typecheck` and `npm run build` in `frontend/` | **Observed** in [package.json](../frontend/package.json). `build` includes typechecking. Frontend lint and automated test commands were **not found**. **Not run** during initialization. |
| Frontend development and health smoke check | `npm run dev` in `frontend/`, then load `http://localhost:5173` and check the connection status. `curl http://localhost:8080/api/health` directly checks the running backend. | **Documented** in the [root README](../README.md). The UI smoke check uses both local services. **Not run** during initialization. |

**Verified locally:** The committed Gradle wrapper JAR matches the SHA-256 pinned in [gradlew](../backend/gradlew). The root dependency and engine declarations in the [npm lockfile](../frontend/package-lock.json) match [package.json](../frontend/package.json). Application execution remains **not verified** by those checks.

## Workflow and approvals

- Codex uses [AGENTS.md](../AGENTS.md) and discovers the `feature-development`, `bug-investigation`, and `code-review` procedures under [`.agents/skills/`](../.agents/skills/). Use one agent by default. If delegation is warranted, confirm runtime support, permissions, and file ownership and use the [handoff template](framework/templates/agent-handoff-template.md) and [orchestration guidance](framework/core/agent-orchestration.md). Delegation and workspace isolation were **not verified** during initialization.
- Follow the [shared decision authority](framework/core/decision-authority.md) and [quality gates](framework/core/quality-gates.md). Confirm unsettled material changes to behavior, API contracts, schema, architecture, or security before implementation. Verify command side effects and permission for downloads, services, and test data access. Shared systems, secrets, remote Git operations, and deployment require the applicable authorization and tool permissions.
- Local branch `main` was **observed** in Git. CI configuration and project-specific review or release rules were **not found** in the repository. Approvers, remote branch protections, required checks, and release or rollback policy are **not verified**. Confirm the relevant rules when remote delivery is requested.
- Use the [product overview](../docs/product/overview.md) and relevant [local ticket](../docs/tickets/OL-001.md) as requirement sources. Validate claims against code and configure checks from the approved behavior using the [request validation rules](framework/core/request-validation.md). Treat ticket proposals as input to design. Ask only about material choices the available evidence cannot settle.

## Important open decisions

- **Problem Journal persistence.** [OL-001](../docs/tickets/OL-001.md) requires entries to survive a page refresh. The ticket leaves storage and API design open and does not specify survival across a browser or backend restart. Confirm the intended durability if it changes the design. Any material storage or shared API decision belongs with the feature.
- **Shared environments and delivery.** An approved test environment and network access policy, along with required delivery checks and approvers, are **not verified**. Resolve the relevant policy when a task needs downloads, shared services, or remote delivery.

No owner decision blocks this local profile. Initial repository snapshot inspected at commit `dc6975c`. Refresh this profile on request or when an approved, lasting change makes its facts materially outdated.
