# ANDROMEDA — Typography Specification

| Role | Font Family | CSS Variable | Usage Rules |
| :--- | :--- | :--- | :--- |
| **Editorial Display** | `Didot`, `Bodoni MT`, `Bodoni Moda` (`next/font/google`) | `--font-display` | High-level editorial statements, hero headline, major research titles ONLY. Never used in dense tables, small UI labels, or long technical paragraphs. |
| **Research Headings** | `Source Serif 4` | `--font-serif` | Section headings, academic briefs, subsystem titles, scholarly callouts. |
| **Main Interface** | `IBM Plex Sans` | `--font-sans` | Structured information, navigation, prose copy, controls, forms. |
| **Secondary UI** | `Inter` | `--font-ui` | Compact controls, badges, tertiary labels where neutral legibility aids density. |
| **Technical Data** | `IBM Plex Mono` | `--font-mono` | System identifiers, model names, execution metadata, technical diagrams, research measurements, API/agent info. |

## Reading Comfort & Hierarchy
- Line lengths on editorial prose capped at `62ch–68ch`.
- Tabular numerals (`font-variant-numeric: tabular-nums`) enforced on all scientific tables, timestamps, and metrics.
- Minimum body size `14px–16px` on public editorial pages; `12px–13px` minimum inside dense operational tables.
