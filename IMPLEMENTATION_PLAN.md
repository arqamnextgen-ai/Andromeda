# PROJECT ANDROMEDA — Phased Implementation Plan

Every phase concludes with verifiable acceptance criteria and automated tests before proceeding to the next phase.

---

## Phase 0 — Repository Audit & Architecture Specification *(Current)*
- **Deliverables:** `ARCHITECTURE_AUDIT.md`, `SYSTEM_DESIGN.md`, `IMPLEMENTATION_PLAN.md`, `RESEARCH_ROADMAP.md`.
- **Acceptance Criteria:**
  - Complete inspection of `E:\ANDROMEDA` documented with zero fabricated files or capabilities.
  - Database schema, module interfaces, and security threat mitigations specified.

## Phase 1 — Foundation & Governance Infrastructure *(Current Target)*
- **Scope:**
  - Initialize Git repository, `.gitignore`, `backend/`, `frontend/`, `.env.example`, and `docker-compose.yml`.
  - FastAPI modular monolith skeleton with clean module boundaries (`governance`, `staticos`, `metaphor`, `andromeda_core`, `research`).
  - SQLAlchemy 2.0 async database layer (SQLite `aiosqlite` for local tests/dev; PostgreSQL `asyncpg` ready via `DATABASE_URL`).
  - Secure JWT authentication, bcrypt password hashing, RBAC permission matrix, immutable `audit_logs`, `approval_requests`, and `emergency_shutdown` enforcement middleware/dependency.
  - Next.js / React / TypeScript / Tailwind CSS research laboratory shell with login, Governance & Security console, System Status, and honest 14-section navigation.
- **Acceptance Criteria:**
  - `pytest` suite passes 100% for auth, RBAC enforcement, audit logging, approval resolution, and emergency shutdown blocking.
  - Zero secrets exposed in frontend or repository.
  - Honest module readiness endpoint reports Phase 1 active and Phases 2–7 not yet implemented.

## Phase 2 — StaticOS Foundation (Human Intelligence Subsystem)
- **Scope:**
  - Cognitive Memory CRUD with optional field-level encryption for sensitive personal records.
  - Knowledge Genome (concept nodes, typed semantic edges, gap detection).
  - Reasoning Mirror & Decision Intelligence (human hypotheses, assumptions, evidence links, confidence vs. outcome calibration).
  - Cognitive Privacy controls (inspect, export, correct, delete personal records).
- **Acceptance Criteria:**
  - User can create, link, inspect, edit, and delete cognitive records; no AI process can mutate them.

## Phase 3 — Metaphor Integration (Artificial Intelligence Subsystem)
- **Scope:**
  - Inspect and integrate external Metaphor codebase (if provided) or mount modular `MetaphorProviderAdapter` implementations (local Hugging Face/PyTorch, OpenAI/Gemini/Anthropic adapters, plus explicit deterministic `StubMetaphorAdapter` labeled `is_stub=True` for offline tests).
  - Symbolic Reasoning Engine backed by `z3-solver` for constraint checking and mathematical verification.
  - Independent `ai_reasoning_records`, uncertainty estimation, and `Verified Adaptation Engine` gated by Governance approvals.
- **Acceptance Criteria:**
  - Metaphor produces structured, provenance-tagged `AIReasoningOutput` independently without reading unshared human cognitive memory.

## Phase 4 — Andromeda Core (Dual Representation & Controlled Exchange)
- **Scope:**
  - Dual Knowledge Representation Engine enforcing strict `origin` (`human_staticos` vs `ai_metaphor` vs `verified_shared`) and versioning.
  - Cross-Intelligence Translation Engine mapping StaticOS Knowledge Genome concepts to Metaphor symbolic/neural schemas.
  - Evidence & Provenance Engine and Governance-gated promotion workflow.
- **Acceptance Criteria:**
  - No knowledge object enters `shared_authorized` without a resolved human `approval_request`.

## Phase 5 — Intelligence Collaboration Protocol & Verification
- **Scope:**
  - End-to-end 9-step Dual-Intelligence Workflow (Human problem + StaticOS structure -> Independent Metaphor analysis -> Core comparison -> Disagreement Engine -> Joint Discovery -> Z3/formal Verification Engine -> Human review -> Promoted shared knowledge).
  - Disagreement Explorer UI showing Agreements, Contradictions, Missing Info, Alternative Interpretations, Unverified Claims.
- **Acceptance Criteria:**
  - Deterministic contradiction detection verified on synthetic and mathematical test cases.

## Phase 6 — Research Laboratory (AGI & ASI Tracks)
- **Scope:**
  - Separate AGI Track (`generalisation`, `continual_learning`, `cross_domain`, `planning`, `scientific_discovery`) and ASI Track (`theoretical_scaling`, `capability_forecasting`, `algorithmic_efficiency`, `alignment_and_control` — simulation & theory only).
  - Mathematical Research Foundation implementation (`H(t)`, `A(t)`, `E(t)`, `U(t)`, `G`, capability vector `I = (L, R, T, M, D, G, C, S)`).
  - Experiment registry with dataset checksums, baselines, configurations, and reproducibility manifests.
- **Acceptance Criteria:**
  - Experiments execute reproducibly with no fabricated metrics; MLflow logging integration optional/configurable.

## Phase 7 — Experiment 001 & Evaluation Framework
- **Scope:**
  - Implement **Experiment 001: Dual Intelligence Scientific Discovery** with 4 experimental modes (`Human Only`, `Metaphor Only`, `Conventional AI Assistance`, `Andromeda Collaboration`).
  - Measure Accuracy, Reasoning Quality, Evidence Coverage, Completion Time, Confidence Calibration (Brier/ECE), Verification Success, and Human Cognitive Workload (NASA-TLX style capture).
- **Acceptance Criteria:**
  - Controlled protocol runs cleanly and exports raw empirical CSV/JSON results without claiming superiority prior to observed statistical significance.

## Phase 8 — Security, Reliability & Hardening
- **Scope:**
  - Full security audit, sandboxed execution verification (container/subprocess isolation), load & failure recovery testing, backup/rollback drills, and documentation finalization.
- **Acceptance Criteria:**
  - Security checklist passes, disaster recovery verified, full CI test suite green.
