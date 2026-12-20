# ANDROMEDA — Design System

## 1. Dual Theme Architecture
- **Light Scholarly Theme (`.theme-light`):** Soft White `#F7F7F4` canvas, Parchment `#E9E3D8` secondary surfaces, Midnight Research Navy `#101A2B` ink, Research Blue `#56758B` links, Scientific Bronze `#A88D63` accents.
- **Dark Research Theme (`.theme-dark`):** Midnight Research Navy `#101A2B` canvas, Deep Graphite `#242A32` elevated surfaces, Soft White `#F7F7F4` ink, Steel Blue Grey `#8296A8` metadata, Signal Teal `#5D9A91` verified telemetry, Scientific Bronze `#A88D63` emphasis.

## 2. Reusable Component Inventory (`frontend/src/components/`)
- `ui/AndromedaMark.tsx` — Original geometric dual-pole orbital emblem + `ANDROMEDA` wordmark.
- `ui/StatusBadge.tsx` — `Verified`, `Implemented`, `In Development`, `Proposed`, `Planned`, `Not Started`, `Blocked`.
- `ui/ConnectionStatusPill.tsx` — 5-state honest backend connectivity monitor.
- `ui/EditorialMediaBanner.tsx` — High-contrast observatory/lab/HPC editorial image wrapper with caption & attribution metadata.
- `spatial/SpatialArchitectureMap.tsx` — Interactive 3D-projected architecture map with tilt/rotate/zoom and component inspector.
- `spatial/SpatialMemoryLayers.tsx` — Interactive 3D layered memory permissions & storage visualization.
- `spatial/AgentOrchestrationFlow.tsx` — Interactive pipeline trace distinguishing verified Core/Sandbox from proposed Agent Factory stages.
- `public/PublicNav.tsx` & `public/PublicFooter.tsx` — Refined institutional navigation & multi-column footer.
- `workspace/WorkspaceShell.tsx` — Serious research workspace shell sharing live `PlatformProvider` auth & telemetry.
