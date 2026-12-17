# PROJECT ANDROMEDA — Complete Design & Technical Audit

**Audit Scope:** Existing frontend (`E:\ANDROMEDA\frontend`), backend (`E:\ANDROMEDA\backend`), API integration, design system, and runtime connectivity.
**Audit Date:** 2026-12-17

---

## 1. Repository & Stack Inventory

| Layer | Observed State | Assessment |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js `15.5.31` (App Router), React `19.0.0`, TypeScript `5.7.2`, Tailwind CSS `3.4.17` | Modern, strict TypeScript enabled; zero compilation errors. |
| **Existing Routes** | Single route `/` (`src/app/page.tsx`) | No separation between a public institutional website and the authenticated research workstation. |
| **Existing Components** | `CognitiveMemoryPanel`, `KnowledgeGenomePanel`, `StaticOSWorkspacePanel`, `MetaphorWorkspacePanel`, `UnifiedCorePanel` | Functional Phase 2–4 logic coupled directly to a prototype shell inside `page.tsx`. |
| **Typography** | Browser default system sans + generic `font-mono` | Lacks editorial authority, typographic hierarchy, and centralized font tokens (`Source Serif 4`, `IBM Plex Sans`, `IBM Plex Mono`). |
| **Color & Theme** | Single hardcoded dark palette (`#060A14` + Tailwind slate/blue) | No Light Institutional theme for public research pages; no centralized CSS token system. |
| **Backend APIs** | FastAPI `0.110.0` modular monolith with 4 implemented modules: `governance` (Phase 1), `staticos` (Phase 2), `metaphor` (Phase 3), `andromeda_core` (Phase 4), plus `research` Phase 6–7 boundary (`501`). | All 17 backend `pytest` checks pass; Z3 `5.5.0.0` active; SQLAlchemy 2.0 async engine connected. |

---

## 2. Critical Backend Connection Root-Cause Diagnosis

Observed error reported in browser:
> `"Backend connection unavailable at http://localhost:8000: Failed to fetch"`

Direct diagnostic probe against running processes (`127.0.0.1:8000` vs `localhost:8000`):
- `http://127.0.0.1:8000/api/v1/health` -> **HTTP 200 OK** (`{"database":"connected","operational_mode":"normal"}`)
- `http://localhost:8000/api/v1/health` -> **`ConnectionAbortedError(10053)`**

### Root Causes Identified
1. **Windows `localhost` Loopback / IPv6 Mismatch:** Uvicorn was launched with `--host 127.0.0.1` (IPv4 only), while Windows clients resolving `localhost` attempt IPv6 `::1` or encounter local loopback socket aborts when the browser executes cross-origin `fetch("http://localhost:8000/...")`.
2. **Hardcoded Cross-Origin Default in Frontend (`src/lib/api.ts`):** `NEXT_PUBLIC_API_URL ?? "http://localhost:8000"` forced every browser request across origin/port boundaries instead of proxying `/api/v1/*` cleanly through Next.js on the same origin.
3. **Restrictive Default CORS (`backend/app/core/config.py`):** `cors_origins` defaulted only to `["http://localhost:3000"]`, omitting `http://127.0.0.1:3000`.

### Verified Remediation Strategy (Stage 5)
1. Configure Next.js `rewrites()` in `frontend/next.config.mjs` to proxy `/api/v1/:path*` -> `${BACKEND_INTERNAL_URL ?? "http://127.0.0.1:8000"}/api/v1/:path*`, and default browser API calls to same-origin (`""`) unless `NEXT_PUBLIC_API_URL` is explicitly overridden.
2. Expand default `cors_origins` in `backend/app/core/config.py` to include both `http://localhost:3000` and `http://127.0.0.1:3000`.
3. Launch Uvicorn on `--host 0.0.0.0 --port 8000` so both IPv4 loopback and local addresses respond reliably.
4. Implement a dedicated `ConnectionState` component distinguishing `Connected`, `Connecting`, `Disconnected`, `Authentication Required`, and `Service Unavailable (Emergency Shutdown)`.

---

## 3. UX & Visual Deficiencies in Existing Prototype

1. **No Public Institutional Face:** Visitors landing on `/` immediately saw an unauthenticated workspace shell rather than an international research institution's mission, dual-intelligence architecture, and methodology.
2. **Generic Card Proliferation & Weak Hierarchy:** All 14 navigation items sat in a flat list; every panel used identical rounded slate cards without editorial pacing, dense scientific tables, or clear typographic contrast.
3. **Misleading `"LIVE"` Status Badges:** Sidebar buttons displayed `"LIVE"` based on static array flags rather than verified backend status.
4. **Non-Sticky / Single-Page Routing:** Switching sections relied on local React state (`activeSection`) instead of real Next.js App Router URLs (`/platform/overview`, `/platform/staticos`, etc.), breaking deep linking and browser navigation.
5. **Working Logic to Preserve:** All backend endpoints and frontend API integrations for Auth, Governance (RBAC, Shutdown, Approvals, Audit Logs), StaticOS (Cognitive Memory, Knowledge Genome, Reasoning Mirror, Calibration, Decisions, Discovery, Privacy Export), Metaphor (Provider Adapters, Z3 Symbolic Check, Isolated AI Reasoning, Adaptation Proposals), and Andromeda Core (Dual Partitions, Translation, Provenance, Gated Promotion) must remain 100% functional without regression.
