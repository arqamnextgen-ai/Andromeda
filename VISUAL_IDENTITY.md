# PROJECT ANDROMEDA — Visual Identity Specification

**Identity:** `PROJECT ANDROMEDA`
**Tagline:** *"Two Intelligences. One Unified Future."*

---

## 1. Brand Symbol & Wordmark

- **Symbol (`AndromedaMark`):** A restrained geometric precision mark constructed from two separated orbital arcs / epistemic poles (`StaticOS` and `Metaphor`) flanking a central calibrated nexus (`Andromeda Core`), enclosed by an authoritative outer governance horizon (`Andromeda Governance`). Zero neon glow, zero neural-brain clichés, zero robot tropes.
- **Wordmark:** `ANDROMEDA` set in uppercase `IBM Plex Sans` with crisp tracking (`0.18em`), paired where institutional context warrants with `PROJECT ANDROMEDA` or `Research Platform`.

---

## 2. Typographic Hierarchy

| Token | Font Family | Role |
| :--- | :--- | :--- |
| `--font-serif` | **Source Serif 4** | Institutional headlines, mission statements, section titles, academic prose emphasis |
| `--font-sans` | **IBM Plex Sans** | Primary interface copy, navigation, architectural explanations, form controls, tables |
| `--font-mono` | **IBM Plex Mono** | Provenance tags, status identifiers, calibration indices, timestamps, Z3 expressions |

- Scale prioritizes generous editorial contrast on public pages (`clamp(2.25rem, 4.5vw, 4rem)` hero display with `-0.025em` tracking and `1.08` line height) and crisp scannable precision inside the research workstation (`13px–14px` body, `11px` uppercase tabular metadata).

---

## 3. Dual-Theme Color Architecture

### Experience A — Light Institutional Theme (Public Website Default)
- **Canvas Primary:** `#FAF9F6` (Warm institutional paper)
- **Canvas Secondary:** `#F2F1EC` (Subtle stone band)
- **Surface Elevated:** `#FFFFFF` with `1px solid #E2E0D8` hairline rules
- **Ink Primary:** `#0B1324` (Deep institutional navy)
- **Ink Secondary:** `#475569` (Graphite slate)
- **Ink Muted:** `#64748B` (Muted steel)
- **Accent Research Blue:** `#1D4ED8` (Restrained scientific cobalt)
- **Dark Contrasting Band (Selected Institutional Sections):** `#0B1324` canvas with `#F8FAFC` ink

### Experience B — Dark Research Environment Theme (Workstation Default, Toggleable to Light)
- **Canvas Primary:** `#070B14` (Deep institutional navy)
- **Surface Primary:** `#0D1322` (Graphite panel)
- **Surface Elevated:** `#131B2E` (Elevated workspace layer)
- **Hairline Border:** `#1E293B` (Restrained structural divider)
- **Ink Primary:** `#F1F5F9` (Warm white)
- **Ink Secondary:** `#CBD5E1` (Neutral silver)
- **Ink Muted:** `#64748B` (Muted steel)
- **Accent Research Blue:** `#3B82F6`
- **Origin Semantics (Used Strictly for Epistemic Provenance):**
  - `Human Origin (StaticOS)`: Neutral Silver / Steel (`#94A3B8`)
  - `AI Origin (Metaphor)`: Restrained Violet (`#8B5CF6`)
  - `Verified Shared (Core)`: Research Blue / Emerald Verification (`#10B981` / `#3B82F6`)

---

## 4. Visual Restraint Rules
- No neon glows, drop-shadow bloom, or animated particle fields.
- Prefer structured hairline grids, numbered editorial indices (`01`, `02`, `03`), and crisp tables over repetitive rounded cards.
- Respect `prefers-reduced-motion: reduce` across all transitions.
