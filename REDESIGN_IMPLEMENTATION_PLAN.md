# PROJECT ANDROMEDA — Redesign Implementation Plan

---

## Stage 1 — Audit & Specification *(Current)*
- Diagnose `Failed to fetch` on `http://localhost:8000` (Windows IPv6/loopback binding + missing same-origin proxy + incomplete CORS origins).
- Author `DESIGN_AUDIT.md`, `VISUAL_IDENTITY.md`, `DESIGN_SYSTEM.md`, `REDESIGN_IMPLEMENTATION_PLAN.md`.

## Stage 2 — Visual Identity & Design System
- Configure Google Fonts (`IBM Plex Sans`, `Source Serif 4`, `IBM Plex Mono`) in `frontend/src/app/layout.tsx`.
- Define dual-theme CSS tokens (`.theme-light` and `.theme-dark`) in `globals.css` and `tailwind.config.ts`.
- Build reusable UI primitives in `frontend/src/components/ui/` and shared `AuthContext` in `frontend/src/components/platform/AuthContext.tsx`.

## Stage 3 — Public Institutional Website (Experience A)
- Build `PublicNav`, `PublicFooter`, `HeroComposition` (bespoke interactive SVG orbital/epistemic diagram), and `InteractiveArchitectureDiagram`.
- Implement public routes: `/`, `/about`, `/research`, `/architecture`, `/research/agi`, `/research/asi`, `/publications`, `/experiments`, `/governance`, `/contact`.
- Enforce honest empty states (`"Research publications are being prepared."`, zero fabricated metrics).

## Stage 4 — Research Platform Redesign (Experience B)
- Build `PlatformShell` with collapsible grouped sidebar, breadcrumbs, `ConnectionStatusPill`, and light/dark theme toggle.
- Redesign `/platform/overview` as a Research Command Centre:
  - System Status (Backend, Database, Auth, Governance, Research Environment)
  - Dual Intelligence Architecture diagram
  - Subsystem Implementation Matrix table (Subsystem, Component, Implementation Status, Verification Status, Dependencies, Last Updated) sourced from backend `/api/v1/architecture/modules`
  - Research Activity & Governance Posture panels
- Mount all existing working Phase 1–4 modules onto real App Router routes:
  - `/platform/staticos`, `/platform/knowledge-genome`, `/platform/cognitive-memory`
  - `/platform/metaphor`
  - `/platform/core`
  - `/platform/governance` (including Audit Logs & Approvals), `/platform/settings`
- Create honest Phase 5–7 research specification pages for `/platform/collaborative-reasoning`, `/platform/disagreement`, `/platform/scientific-discovery`, `/platform/agi-research`, `/platform/asi-research`, `/platform/experiments`.

## Stage 5 — Backend Connectivity Fix & Integration Verification
- Add Next.js `/api/v1/:path*` rewrite proxy in `next.config.mjs` targeting `127.0.0.1:8000`.
- Update `frontend/src/lib/api.ts` to default to same-origin `/api/v1/...` (honoring `NEXT_PUBLIC_API_URL` if set) and classify 5 connection states honestly.
- Expand `cors_origins` in `backend/app/core/config.py` and enrich `/api/v1/architecture/modules` metadata (`verification_status`, `dependencies`, `last_updated`) while preserving all existing tests.

## Stage 6 — Verification & Final Report
- Run `pytest -v` across all backend tests.
- Run `tsc --noEmit` and `next build` on frontend.
- Restart live servers (`uvicorn --host 0.0.0.0 --port 8000` and `next dev --port 3000`) and probe every public & platform route + API health check.
