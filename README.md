# Opportunity Lab

Opportunity Lab helps you record real-world problems and revisit them as you explore potential business opportunities.

## What's implemented

- **Problem Journal.** Save a problem with a nonblank title and an optional description, then review saved problems newest first. Entries survive backend restarts and are available from any browser using the same backend. Opening the journal in a browser with entries from the previous version imports them automatically.
- **Backend health check.** `GET /api/health` returns the Spring Boot app's status and service name.

## Local development

### Frontend

The frontend uses React 19, TypeScript, and Vite 8. Use npm with Node.js 20.19 or later in the 20.x series, or Node.js 22.12 or later. `npm ci` uses the lockfile and downloads missing dependencies.

```bash
cd frontend
npm ci
npm run dev
```

Open <http://localhost:5173> to use the Problem Journal.

### Backend

The backend uses Spring Boot 4 and requires JDK 21. The included Gradle wrapper downloads the pinned Gradle distribution and dependencies on first use. Run the backend in a second terminal from the repository root. [Gradle wrapper details](backend/README.md)

```bash
cd backend
./gradlew bootRun
```

Check the running backend from another terminal.

```bash
curl http://localhost:8080/api/health
# {"status":"UP","service":"opportunity-lab"}
```

The backend listens on loopback by default. Vite forwards `/api` requests to <http://127.0.0.1:8080> during local development.

Run one backend process per journal file. By default, the backend stores entries in `data/problems.json` relative to its working directory. Set `OPPORTUNITY_LAB_JOURNAL_PATH` to an absolute path to use the same journal when starting the backend from different directories.

## Tests and builds

Run each command from its listed directory. The tests run independently of the development servers.

| Directory | Command | What it checks or builds |
| --- | --- | --- |
| `frontend/` | `npm test` | Journal API requests, legacy records, and handling failed loads and saves |
| `frontend/` | `npm run typecheck` | TypeScript types |
| `frontend/` | `npm run build` | Type checks and production frontend build |
| `backend/` | `./gradlew test` | Journal API, validation, disk persistence, ordering, concurrent saves, and application startup |
| `backend/` | `./gradlew clean test build` | Clean backend test run and build |

The repository includes its AI Engineering Workflow. [Repository instructions](AGENTS.md)
