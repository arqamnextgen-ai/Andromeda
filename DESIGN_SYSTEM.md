# PROJECT ANDROMEDA — Reusable Design System

All design tokens live centrally in `frontend/src/app/globals.css` and `frontend/tailwind.config.ts`, consumed by reusable UI primitives under `frontend/src/components/ui/`.

---

## 1. Design Tokens

- **CSS Custom Properties:** `--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--border-hairline`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent-primary`, `--accent-ai`, `--status-verified`, `--status-warning`, `--status-danger`.
- **Theme Scoping:** `.theme-light` and `.theme-dark` classes allow the public site to render primarily in Light Institutional Theme (with deliberate dark architectural bands) while the Research Platform defaults to Dark Research Environment and supports live theme switching.

---

## 2. Core Primitive Library (`src/components/ui/`)

| Component | Purpose |
| :--- | :--- |
| `AndromedaMark` | Original geometric SVG symbol + wordmark (`light` / `dark` adaptive) |
| `Button` | `primary`, `secondary`, `ghost`, `danger` variants with consistent focus rings |
| `StatusBadge` | Honest status indicators (`Verified`, `Implemented`, `In Development`, `Planned`, `Not Started`, `Blocked`) + provenance origin tags |
| `ConnectionStatusPill` | 5-state live backend monitor: `Connected`, `Connecting`, `Disconnected`, `Authentication Required`, `Service Unavailable` |
| `SectionHeader` | Consistent page/panel title (`Source Serif 4` / `IBM Plex Sans`), subtitle, and action slot |
| `DataTable` | Structured hairline scientific table with tabular numerals (`font-variant-numeric: tabular-nums`) |
| `EmptyState` | Honest scientific empty/unimplemented states (zero fake metrics or dummy content) |
| `ArchitectureDiagram` | Interactive dual-intelligence diagram illustrating `StaticOS` <-> `Andromeda Core` <-> `Metaphor` under `Andromeda Governance` |
| `ThemeToggle` | Switches workstation light/dark theme cleanly |

---

## 3. Navigation & Layout Architecture

- **Public Institutional Shell (`PublicNav` + `PublicFooter`):** Minimal 3-zone header (Left: Symbol + `ANDROMEDA`; Center: `About`, `Research`, `Architecture`, `Publications`, `Experiments`; Right: `Research Platform`, `Contact`), responsive mobile drawer, editorial multi-column institutional footer.
- **Research Platform Shell (`PlatformShell`):**
  - Collapsible left sidebar grouped into `OVERVIEW`, `INTELLIGENCE SYSTEMS`, `KNOWLEDGE`, `REASONING`, `RESEARCH`, and `GOVERNANCE`.
  - Context-aware top bar with dynamic breadcrumbs, live `ConnectionStatusPill`, `ThemeToggle`, and authenticated researcher badge / sign-in trigger.
  - Persistent `AuthContext` (`src/components/platform/AuthContext.tsx`) keeping researcher JWT session, `UserProfile`, `HealthResponse`, and `ModuleStatus[]` synchronized across all `/platform/*` App Router pages!
