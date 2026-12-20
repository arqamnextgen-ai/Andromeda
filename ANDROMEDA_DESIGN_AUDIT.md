# ANDROMEDA — Complete Design & Architecture Audit

**Audit Date:** 2026-12-20
**Repository:** `E:\ANDROMEDA`

## 1. Existing Verified Codebase
- **Backend:** Python 3.10 + FastAPI modular monolith (`backend/app/main.py`) with 23 passing `pytest` tests across `governance` (Phases 1 & 8), `staticos` (Phase 2), `metaphor` (Phase 3), `andromeda_core` (Phases 4 & 5), and `research` (Phases 6 & 7).
- **Frontend:** Next.js 15.5.31 (App Router), React 19, TypeScript 5.7, Tailwind CSS 3.4 with 28 compiled static routes across the public site and `/platform/*`.
- **Database:** Async SQLAlchemy 2.0 (`aiosqlite` dev / `asyncpg` Postgres ready).
- **Symbolic & Sandbox Runtimes:** `z3-solver` `5.5.0.0` (AST-safe SMT verification) and isolated `python -I -S` subprocess sandbox.
- **Separation Check:** The separate AURIX project is **not** present in this repository and must never be named as an Andromeda subsystem or merged into this codebase.

## 2. Visual & Experience Gaps Identified for This Redesign
1. **Editorial Typography:** Previous build lacked a refined Didone display face (`Bodoni Moda` / Didot stack) for high-level institutional statements and hero headings.
2. **Color Identity:** Previous palette used generic Cobalt/Slate (`#1D4ED8` / `#060A14`) instead of the dedicated research palette (`#101A2B` Midnight Research Navy, `#E9E3D8` Parchment, `#A88D63` Scientific Bronze, `#56758B` Research Blue, `#5D9A91` Signal Teal).
3. **Photographic Environment:** Public pages and research overview relied solely on vector SVGs without architectural observatory, laboratory, HPC, or precision instrumentation imagery.
4. **Spatial & 3D Exploration:** Lacked an interactive 3D-projected architecture explorer, spatial memory layer diagram, and agent orchestration workflow visualizer.
5. **Four Distinct Experiences & Route Expansion:** Needed explicit `/vision`, `/approach`, `/human-ai`, `/technology`, `/security`, `/roadmap` public routes and `/workspace/*` research environment routes alongside preserved `/platform/*` routes.
