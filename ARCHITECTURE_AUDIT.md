# PROJECT ANDROMEDA — Repository & Architecture Audit

**Project Name:** ANDROMEDA 30 (`Project Andromeda`)
**Subtitle:** Unified Human & Artificial Intelligence Architecture
**Tagline:** *"Two Intelligences. One Unified Future."*
**Audit Date:** 2026-12-17
**Workspace Path:** `E:\ANDROMEDA`

---

## 1. Executive Summary

A full inspection of `E:\ANDROMEDA` was performed prior to writing any application code. **The repository is currently an empty greenfield workspace.** No source files, configuration files, database migrations, container definitions, or Git history exist in `E:\ANDROMEDA`. Additionally, **no existing Metaphor codebase or integration is present** inside the workspace.

Because the workspace is empty, Project Andromeda starts from **Phase 0 (Audit & Architecture Specification)** and **Phase 1 (Core Modular Monolith Foundation)** without legacy technical debt, while leaving a clean adapter boundary to integrate an external Metaphor repository or local/commercial model providers once supplied.

---

## 2. Repository Inspection Findings

| Inspection Area | Observed State in `E:\ANDROMEDA` | Assessment & Implications |
| :--- | :--- | :--- |
| **Version Control (`.git`)** | Not initialized (`fatal: not a git repository`) | Must run `git init` and establish clean commit discipline and `.gitignore`. |
| **Existing Frontend** | None | Must scaffold Next.js (App Router), React, TypeScript, Tailwind CSS in Phase 1. |
| **Existing Backend** | None | Must scaffold Python + FastAPI modular monolith in Phase 1. |
| **Existing Dependencies** | No `pyproject.toml`, `requirements.txt`, or `package.json` in workspace | Host Python 3.10.11 already includes FastAPI `0.110.0`, Pydantic `2.6.4`, SQLAlchemy `2.0.54`, `aiosqlite` `0.22.1`, `asyncpg` `0.32.0`, `uvicorn` `0.54.0`, `httpx` `0.28.1`, `pyjwt` `2.15.1`, `passlib` `1.7.4`, `bcrypt` `4.0.1`, `cryptography` `46.0.7`, `pytest` `9.1.1`, `pytest-asyncio` `1.4.0`, `numpy` `1.26.4`. |
| **Database Configuration** | None | PostgreSQL (`psql`) is not installed locally on PATH; `asyncpg` and `aiosqlite` are available. Docker `29.7.2` is installed for containerized Postgres/Redis/Qdrant/Neo4j. Local dev/test can run immediately on SQLite (`aiosqlite`) via SQLAlchemy 2.0 async engine while targeting PostgreSQL in production/Docker. |
| **Authentication & Authorisation** | None | Must build JWT + bcrypt/passlib authentication, RBAC permission enforcement, and immutable audit logging from scratch. |
| **Existing Metaphor Integration** | **Not present in workspace** | No Metaphor source files, packages, or endpoints exist in `E:\ANDROMEDA`. Metaphor will be modeled behind a strict `MetaphorProviderAdapter` interface in Phase 3 so an external Metaphor service or repository can be mounted without breaking core boundaries. |
| **Deployment Configuration** | None | Must author `Dockerfile`s and `docker-compose.yml` for modular monolith + PostgreSQL + Redis (optional later Qdrant/Neo4j/MLflow). |
| **Existing APIs & Architecture** | None | Full API contract and modular monolith layout defined in `SYSTEM_DESIGN.md`. |

---

## 3. Environment & Tooling Inventory (Verified)

### Available Runtimes & Tools
- **OS:** Windows
- **Python:** `3.10.11`
- **Node.js:** `v24.13.0` (`npm 11.6.2`)
- **Git:** `2.52.0.windows.1`
- **Docker:** `29.7.2` *(note: reading `C:\Users\LENOVO\.docker\config.json` raised an access warning under sandboxed execution)*

### Installed Python Packages (Verified via `importlib.metadata`)
- **Web & Validation:** `fastapi==0.110.0`, `uvicorn==0.54.0`, `pydantic==2.6.4`, `pydantic-settings==2.2.1`, `email-validator==2.3.0`, `python-multipart==0.0.9`, `httpx==0.28.1`
- **Database & Async:** `sqlalchemy==2.0.54`, `aiosqlite==0.22.1`, `asyncpg==0.32.0`
- **Security & Crypto:** `passlib==1.7.4`, `bcrypt==4.0.1`, `pyjwt==2.15.1`, `python-jose==3.3.0`, `cryptography==46.0.7`
- **Testing & Scientific:** `pytest==9.1.1`, `pytest-asyncio==1.4.0`, `numpy==1.26.4`

### Missing / Deferred Packages (Blockers for Later Phases)
- `alembic` (schema migrations — Phase 1/2)
- `psycopg` / `psycopg2` (sync Postgres driver if needed)
- `z3-solver` (Phase 3/5 Symbolic Reasoning & Verification Engine)
- `torch`, `transformers` (Phase 3+ Neural Intelligence Engine)
- `qdrant-client`, `neo4j`, `redis`, `mlflow` (Phase 4/6 vector, graph, cache, experiment tracking)
- `pnpm`, `uv` (not installed; `npm` and `python`/`pip` are available)

> **Environment Note:** Running `python -m pip list` on the global environment throws `PermissionError` on an unrelated editable package (`e:\zerun\src\zerun.egg-info\PKG-INFO`) outside this workspace. Project Andromeda should use workspace-local virtual environments or explicit module invocations, and declare all dependencies cleanly in `backend/pyproject.toml`.

---

## 4. Security Posture & Initial Risk Assessment

Because no code exists yet, there are no legacy vulnerabilities to patch; however, greenfield architecture must prevent the following high-severity failure modes by design:

1. **Privilege Escalation / AI Policy Mutation:** AI subsystems (Metaphor) must never hold database credentials or API permissions to alter `roles`, `permissions`, `approval_requests`, or `governance_policies`.
2. **Silent State Merging:** StaticOS (human records) and Metaphor (machine records) must never share writable tables without provenance tags (`origin`, `version`, `review_status`, `approved_by`).
3. **Secret Leakage to Frontend:** All signing keys (`JWT_SECRET_KEY`), encryption keys (`DATA_ENCRYPTION_KEY`), and external provider API keys must remain strictly server-side (`backend/`).
4. **Unsandboxed Code Execution:** Any future execution of generated algorithms or verification scripts (Phase 5/6) must occur in isolated, resource-limited sandboxes with explicit human approval gates.
5. **Unauthenticated Endpoints / Weak Defaults:** Production configuration must reject default/weak JWT secrets and enforce strict RBAC on every route except `/health` and `/api/v1/auth/login` (and controlled registration if enabled).
6. **Audit Tampering:** All governance, authentication, approval, and emergency-shutdown events must emit append-only audit records with actor identity, action, target, outcome, and timestamps.

---

## 5. First Achievable Milestone (Phase 0 + Phase 1)

**Milestone 1 — Governance-First Modular Monolith Foundation:**
1. Initialize Git repository and clean directory layout (`backend/`, `frontend/`, `docs/`).
2. Implement FastAPI modular monolith (`andromeda_core`, `staticos`, `metaphor`, `governance`, `research` module boundaries).
3. Implement SQLAlchemy 2.0 async persistence (`users`, `roles`, `permissions`, `user_roles`, `audit_logs`, `system_state`, `approval_requests`, `knowledge_objects` base schema).
4. Implement secure password hashing (`bcrypt`/`passlib`), JWT access tokens, RBAC dependency guards, and human-only governance controls (including **Emergency Shutdown / Safe Lock Mode** and **Approval Gate** stubs).
5. Scaffold the Next.js + TypeScript + Tailwind CSS research laboratory shell (`Andromeda Overview`, navigation for all 14 planned sections, real auth/health/governance integration, and honest status indicators showing unimplemented subsystems).
6. Verify Phase 1 with automated `pytest` unit & integration tests.
