# ANDROMEDA — Spatial & Motion Guidelines

## 1. Purpose of Spatial & 4D-Style Motion
Spatial depth and time-based transitions communicate **system structure, data provenance, and causal execution state**—never decoration. Project Andromeda does **not** claim literal fourth-dimensional computing.

## 2. Three Interactive Spatial Visualisations
1. **3D-Projected Architecture Explorer (`SpatialArchitectureMap.tsx`):** Perspective-tilted layered plane displaying `Andromeda Core`, `StaticOS`, `Metaphor`, `Shared Memory`, `Research Engine`, `Human Interaction Layer`, and explicitly badged `Proposed` components (`Agent Factory`, `Automation`, `Multimodal Interfaces`, `External Tools`). Supports tilt/rotate controls, layer separation, and node inspection.
2. **Spatial Memory Layers (`SpatialMemoryLayers.tsx`):** Exploded vertical stack distinguishing verified storage (`StaticOS Private Memory`, `Metaphor AI Memory`, `Verified Shared E(t)`) from proposed layers (`Short-Term Context Consolidation`, `Project Context Router`).
3. **Agent Orchestration Pipeline (`AgentOrchestrationFlow.tsx`):** Time-phased sequential trace: `Human Request → Intent Interpretation → Planner → Specialist Agents → Tools → Results → Human Review`, clearly distinguishing operational vs. proposed stages.

## 3. Accessibility & Performance Rules
- Lazy-loaded interactive controls with crisp mobile fallbacks.
- Full keyboard selection support (`button` elements with visible focus rings).
- Strict respect for `@media (prefers-reduced-motion: reduce)`: disables orbital/pulse transitions automatically.
