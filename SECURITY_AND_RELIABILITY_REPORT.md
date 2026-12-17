# PROJECT ANDROMEDA — Phase 8 Security & Reliability Report

**Assessment Date:** 2026-12-17
**Scope:** Phases 1–8 Backend (`FastAPI`) & Frontend (`Next.js`)

---

## 1. Verified Security Controls

1. **Authentication & Credential Hygiene:**
   - Passwords hashed with `bcrypt` (`rounds=12`).
   - JWTs signed via `PyJWT` requiring `sub`, `exp`, `role`, and `actor_type`.
   - Production startup validator (`Settings.validate_production_secrets`) rejects default or `< 32` character `JWT_SECRET_KEY`.
   - No backend secrets (`JWT_SECRET_KEY`, `DATA_ENCRYPTION_KEY`, `GEMINI_API_KEY`, `METAPHOR_OPENAI_API_KEY`) are exposed to `frontend/`.
2. **RBAC & Human-Authority Invariants:**
   - First registered account bootstraps `governance_admin`; all subsequent self-registrations default to `observer`.
   - `HUMAN_ONLY_PERMISSIONS` (`governance:approve`, `governance:shutdown`, `governance:recover`, `governance:users:manage`, `core:promote`, `staticos:record:write`) are programmatically denied to non-human `ActorType.METAPHOR_AI` tokens.
   - Last active `governance_admin` cannot be demoted or deactivated (`409 Conflict`).
3. **Symmetric-Independent Memory Isolation:**
   - `StaticOS` (`human_cognitive_memories`, `knowledge_genome_*`, `human_reasoning_records`) is strictly owner-scoped; cross-user reads/writes return `403`.
   - `Metaphor` writes exclusively to `ai_reasoning_records`, `ai_memory_items`, and `ai_concept_proposals`, never mutating human memory.
   - Promotion into `verified_shared` requires a resolved `approved` Governance `ApprovalRequest` and preserves source records intact.
4. **AST-Validated Isolated Python Sandbox (`governance/sandbox.py`):**
   - Static AST whitelist permits only deterministic math/functional modules (`math`, `statistics`, `decimal`, `fractions`, `itertools`, `functools`) and blocks `open`, `eval`, `exec`, `__import__`, dunder attributes, and unsafe imports.
   - Executes in `python -I -S` with stripped environment variables (`env={"PYTHONIOENCODING": "utf-8"}`) and bounded wall-clock timeout (`0.5s–5.0s`).
5. **Symbolic Reasoning Safety (`metaphor/symbolic.py`):**
   - Z3 constraints are parsed via `ast.parse(..., mode="eval")` over an explicit AST whitelist without `eval()` or `exec()`.
6. **HTTP Security Headers & Auditability:**
   - Middleware enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Cache-Control: no-store` on `/api/v1/auth/*` and `/api/v1/governance/*`.
   - Append-only `audit_logs` records logins, failures, permission denials, sandbox blocks, approvals, shutdowns, recoveries, collaborations, and rollbacks.

---

## 2. Reliability & Recovery Mechanisms

- **Fail-Closed Emergency Shutdown:** `POST /api/v1/governance/shutdown` immediately blocks all StaticOS, Metaphor, Andromeda Core, and Research endpoints with HTTP `503 EMERGENCY_SHUTDOWN_ACTIVE` until recovered by an authorized `governance_admin`.
- **Model Version & Knowledge Revision Rollback:**
  - `POST /api/v1/governance/models/{id}/rollback` restores prior model configurations with audit linkage.
  - `POST /api/v1/core/knowledge/{id}/rollback` restores prior `KnowledgeRevision` content via forward immutable versioning.
- **Data Retention Guardrail:** `audit_logs` retention cannot be reduced below 30 days.

---

## 3. Remaining Production Operational Considerations

- **Database Migrations:** Development tables initialize via SQLAlchemy `Base.metadata.create_all`; initialize `alembic` migrations before migrating live PostgreSQL production schemas.
- **Containerized Services:** `docker-compose.yml` provisions PostgreSQL 16 and Redis; enable TLS termination behind a reverse proxy and set strong `JWT_SECRET_KEY` and `DATA_ENCRYPTION_KEY` in production.
- **OS-Level Container Sandboxing:** For untrusted third-party packages beyond the AST-whitelisted Python math sandbox, wrap `execute_in_sandbox` inside rootless Docker/gVisor containers with seccomp and cgroup memory limits.
