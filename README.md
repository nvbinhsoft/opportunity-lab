# Opportunity Lab

A small full-stack starter for exploring real-world problems that could become business opportunities.

This repository is intentionally **only a baseline**: the React frontend and Spring Boot backend run independently and communicate through a tiny health endpoint. The actual Problem Journal feature is **not implemented**. We will use this repository to evaluate an AI-assisted engineering workflow against a real task.

## Stack

| Component | Technology | Local address |
| --- | --- | --- |
| Frontend | React 19 + TypeScript + Vite 8 | http://localhost:5173 |
| Backend | Java 21 + Spring Boot 4 + Gradle | http://localhost:8080 |

No database, authentication, Docker, or external services are required to start. Those are future engineering decisions, not implicit requirements of the starter.

## Prerequisites

- Java 21 (`java -version`)
- Node.js 22.12+ or Node.js 20.19+ within the 20.x release line, plus npm (`node --version`, `npm --version`)
- Network access to download npm and Gradle dependencies on first use

### 1. Start backend

```bash
cd backend
./gradlew bootRun
```

The included Gradle Wrapper JAR is verified against the published SHA-256 checksum. The wrapper downloads the pinned Gradle distribution on first use. See [`backend/README.md`](backend/README.md) for details.

Backend response:

```bash
curl http://localhost:8080/api/health
# {"status":"UP","service":"opportunity-lab"}
```

### 2. Start frontend (a second terminal)

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. Vite proxies requests beginning with `/api` to the backend, so both services must be running for the connectivity check to succeed.

`npm ci` installs dependencies from `frontend/package-lock.json`.

## Verify the starter

```bash
# Terminal 1 — backend
cd backend
./gradlew clean test build

# Terminal 2 — frontend
cd frontend
npm run typecheck
npm run build
```

The frontend does not yet have automated UI tests; add appropriate tests with the first feature. Gradle test dependencies are fetched on first run.

## Repository layout

```text
opportunity-lab/
├── README.md
├── .gitignore
├── docs/
│   ├── product/overview.md
│   └── tickets/OL-001.md
├── frontend/             # React + TypeScript + Vite / npm
│   └── src/
└── backend/              # Java 21 + Spring Boot / Gradle
    └── src/
```

This is a **polyglot monorepo**: one Git repository, two apps, and separate build tools. You do not run npm for Java or Gradle for React.

## Test the AI Engineering Workflow

This starter deliberately contains **no** `.ai-workflow/`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, or Agent Skills. Add the workflow yourself and verify that its setup is discoverable.

1. Clone [AI Engineering Workflow](https://github.com/nvbinhsoft/ai-engineering-workflow) separately.
2. Follow its current README to copy the workflow and skills into this project; **do not overwrite an existing project file without reviewing it**.
3. Open a fresh session in your chosen coding agent and begin with: `Initialize the AI Engineering Workflow for this repository.`
4. After the agent discovers project context, try: `Implement the feature in docs/tickets/OL-001.md.`

For the experiment, observe whether it inspects project docs and actual code, flags ambiguous assumptions, chooses a suitable agent strategy, asks only necessary questions, implements within scope, and reports tests honestly. The ticket is a *request*, not an approved architectural design.

## Initial Git baseline

This ZIP is a source tree, not an initialized Git repository. After running the initial install/build and reviewing files:

```bash
git init -b main
git add .
git status --short
# Inspect staged changes and verify no secrets are included
git commit -m "chore: bootstrap Opportunity Lab starter"
```

The baseline commit is useful when evaluating the AI workflow's changes. No GitHub repository has been created or pushed by this package.
