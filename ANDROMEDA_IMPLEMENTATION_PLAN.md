# ANDROMEDA — Redesign Implementation Plan

1. **Stage 1 — Audit & Verified vs. Proposed Baseline:** Document existing FastAPI/Next.js stack, AURIX separation, and exact capability boundaries (`ANDROMEDA_DESIGN_AUDIT.md`, `ANDROMEDA_CAPABILITY_STATUS.md`).
2. **Stage 2 — Brand Identity & Typography System:** Implement exact palette (`#101A2B`, `#E9E3D8`, `#A88D63`, `#56758B`, `#8296A8`, `#242A32`, `#F7F7F4`, `#5D9A91`, `#C89B58`, `#B85D5D`) and fonts (`Bodoni Moda`/Didot, `Source Serif 4`, `IBM Plex Sans`, `Inter`, `IBM Plex Mono`).
3. **Stage 3 — Photographic & Visual Asset Acquisition:** Acquire properly licensed NASA/ESO-style editorial imagery or bespoke high-resolution local assets with full source/licence tracking in `ANDROMEDA_IMAGE_ASSET_INVENTORY.md`.
4. **Stage 4 — Spatial 3D & Motion Modules:** Build `SpatialArchitectureMap`, `SpatialMemoryLayers`, and `AgentOrchestrationFlow` with lazy rendering, keyboard accessibility, and `prefers-reduced-motion` support.
5. **Stage 5 — Public Research Website (Experience A):** Redesign `/` (all 14 editorial sections) and add `/vision`, `/approach`, `/human-ai`, `/technology`, `/security`, `/roadmap` while preserving existing routes.
6. **Stage 6 — Research Workspace & Core/StaticOS/Metaphor Experiences (Experiences B, C, D):** Build `/workspace/*` routes seamlessly sharing live `PlatformProvider` backend integration while preserving `/platform/*`.
7. **Stage 7 — Verification & Production Build:** Re-run `pytest -v`, `tsc --noEmit`, `next build`, and verify zero regressions across backend and frontend.
