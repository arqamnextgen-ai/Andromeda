# PROJECT ANDROMEDA

**Unified Human & Artificial Intelligence Architecture**

*"Two Intelligences. One Unified Future."*

---

## Overview

Project Andromeda is a software-only computational intelligence research platform investigating whether an independent human intelligence augmentation subsystem (**StaticOS**) and an independent artificial intelligence subsystem (**Metaphor**) can collaborate through formal provenance, cross-intelligence translation, disagreement detection, and verification protocols (**Andromeda Core**) to outperform either subsystem alone—while preserving strict human authority (**Andromeda Governance**).

Project Andromeda does **not** claim to have achieved AGI or ASI. Every capability in this repository is implemented, evaluated, and documented honestly.

---

## Core Architectural Philosophy

1. **Symmetric-Independent Intelligence:** `StaticOS` and `Metaphor` maintain separate knowledge representations, separate memory schemas, and separate reasoning histories. Neither subsystem silently overwrites the other.
2. **Parallel AGI & Theoretical ASI Research:** Empirical AGI benchmarking (`AGI` track) is separated from strictly theoretical and simulation-only ASI scaling/alignment inquiry (`ASI` track).
3. **Human Authority:** Humans retain non-delegable authority over RBAC permissions, memory sharing, model adaptations, knowledge promotion, sandboxed execution, and emergency shutdown.

---

## System Architecture

| Subsystem | Role | Phase | Status |
| :--- | :--- | :--- | :--- |
| **Andromeda Governance** | JWT auth, RBAC, human approval gates, append-only audit log, AST-safe `python -I -S` sandbox, model/revision rollback, retention policies, emergency shutdown | Phases 1 & 8 | Verified |
| **StaticOS** | Human Cognitive Memory (optional Fernet encryption), Knowledge Genome & structural gap detection, Reasoning Mirror, Metacognitive Calibration (Brier / ECE), Decision Intelligence, Cross-Domain Discovery, Privacy JSON export | Phase 2 | Verified |
| **Metaphor** | Provider-agnostic adapters (`metaphor-dev-stub`, `openai-compatible`, `gemini-api`, `huggingface-local` boundary), AST-safe **Z3 SMT** symbolic solver, isolated Artificial Memory, governance-gated adaptation proposals | Phase 3 | Verified |
| **Andromeda Core** | Dual Knowledge Representation (`human_staticos`, `ai_metaphor`, `verified_shared`), Cross-Intelligence Translation, Evidence & Provenance lineage, 9-step Collaborative Reasoning, Disagreement Detection Engine, Joint Discovery & Verification | Phases 4 & 5 | Verified |
| **Andromeda Research** | Dual cognitive state snapshots $H(t), A(t), E(t), U(t)$, Collaboration Gain $G = Q_{HA} - \max(Q_H, Q_A)$, Capability Vector $I = (L,R,T,M,D,G,C,S)$, AGI & ASI experiment registry, **Experiment 001** (4-arm comparative protocol) | Phases 6 & 7 | Verified |

---

## Digital Experience

The Next.js frontend provides two connected experiences unified by a shared design system (`Source Serif 4`, `IBM Plex Sans`, `IBM Plex Mono`) with Light Institutional and Dark Research themes:

- **Public Institutional Website:** `/`, `/about`, `/research`, `/architecture`, `/research/agi`, `/research/asi`, `/publications`, `/experiments`, `/governance`, `/contact`
- **Authenticated Research Platform (`/platform/*`):** `/platform/overview`, `/platform/staticos`, `/platform/metaphor`, `/platform/core`, `/platform/knowledge-genome`, `/platform/cognitive-memory`, `/platform/collaborative-reasoning`, `/platform/disagreement`, `/platform/scientific-discovery`, `/platform/agi-research`, `/platform/asi-research`, `/platform/experiments`, `/platform/governance`, `/platform/settings`

---

## Technology Stack

- **Backend:** Python 3.10+, FastAPI, Pydantic v2, SQLAlchemy 2.0 (Async), `aiosqlite` / `asyncpg`, `z3-solver`, `bcrypt`, `PyJWT`, `cryptography` (Fernet), `httpx`
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **Infrastructure:** Docker Compose template for PostgreSQL 16 & Redis (`docker-compose.yml`)

---

## Local Development

### 1. Environment Variables (Configure in Shell / Secret Manager)

No `.env` files are stored in the repository. Set these environment variables in your shell or deployment environment as needed:

| Variable | Default (Dev) | Purpose |
| :--- | :--- | :--- |
| `APP_ENV` | `development` | `development`, `test`, or `production` (production rejects dev JWT secrets) |
| `DATABASE_URL` | `sqlite+aiosqlite:///./andromeda_dev.db` | Async SQLAlchemy connection string (`postgresql+asyncpg://...` for Postgres) |
| `JWT_SECRET_KEY` | dev placeholder | Required strong `>= 32` char secret in `production` |
| `DATA_ENCRYPTION_KEY` | unset | Optional base64 Fernet key for encrypted StaticOS cognitive memories |
| `CORS_ORIGINS` | `["http://localhost:3000","http://127.0.0.1:3000"]` | Allowed browser origins |
| `METAPHOR_DEFAULT_PROVIDER` | `metaphor-dev-stub` | Default Metaphor adapter (`metaphor-dev-stub`, `openai-compatible`, `gemini-api`) |
| `METAPHOR_OPENAI_BASE_URL` / `METAPHOR_OPENAI_API_KEY` | unset | Optional OpenAI/vLLM/Ollama compatible endpoint |
| `GEMINI_API_KEY` | unset | Optional server-side Gemini API key |

### 2. Run Backend (`FastAPI`)

```bash
cd backend
pip install -e ".[dev]"
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. Run Frontend (`Next.js`)

Next.js proxies `/api/v1/*` directly to `http://127.0.0.1:8000` via `next.config.mjs`.

```bash
cd frontend
npm install
npm run dev -- --port 3000
```

Open http://localhost:3000/ for the institutional site or http://localhost:3000/platform/overview for the research workstation. The first user registered on `/platform/governance` bootstraps as `governance_admin`.

---

## Verification

```bash
# Backend test suite (23 tests across Governance, StaticOS, Metaphor, Core, Research, Experiment 001, Hardening)
cd backend
pytest -v

# Frontend typecheck and production build (28 static routes)
cd frontend
npm run typecheck
npm run build
```

---

## Documentation Index

- [ARCHITECTURE_AUDIT.md](./ARCHITECTURE_AUDIT.md) — Repository & runtime audit
- [SYSTEM_DESIGN.md](./SYSTEM_DESIGN.md) — Database schema, module contracts & API surface
- [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) — Phased engineering roadmap (Phases 0–8)
- [RESEARCH_ROADMAP.md](./RESEARCH_ROADMAP.md) — Mathematical abstractions, AGI/ASI tracks & Experiment 001 design
- [DESIGN_AUDIT.md](./DESIGN_AUDIT.md) — UX & connectivity root-cause audit
- [VISUAL_IDENTITY.md](./VISUAL_IDENTITY.md) — Brand identity, typography & dual-theme palette
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) — Reusable component tokens & navigation shell
- [SECURITY_AND_RELIABILITY_REPORT.md](./SECURITY_AND_RELIABILITY_REPORT.md) — Phase 8 security & recovery verification
