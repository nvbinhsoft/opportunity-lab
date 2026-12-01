# Opportunity Lab

Opportunity Lab helps you record real-world problems and revisit them as you explore potential business opportunities.

## What's implemented

- **Problem Journal.** Save a problem with a nonblank title and an optional description, then review saved problems newest first. Entries stay in browser local storage and survive refreshes in the same browser at the same app address.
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

### Backend (optional for the journal)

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

Vite forwards `/api` requests to <http://localhost:8080> during local development.

## Tests and builds

Run each command from its listed directory. The tests run independently of the development servers.

| Directory | Command | What it checks or builds |
| --- | --- | --- |
| `frontend/` | `npm test` | Journal validation, persistence, ordering, malformed records, and recovery after a failed save |
| `frontend/` | `npm run typecheck` | TypeScript types |
| `frontend/` | `npm run build` | Type checks and production frontend build |
| `backend/` | `./gradlew test` | Health controller response and Spring application context startup |
| `backend/` | `./gradlew clean test build` | Clean backend test run and build |

The repository includes its AI Engineering Workflow. [Repository instructions](AGENTS.md)
