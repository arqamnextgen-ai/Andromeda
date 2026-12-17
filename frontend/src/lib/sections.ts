export type SectionKey =
  | "overview"
  | "staticos"
  | "metaphor"
  | "core"
  | "genome"
  | "memory"
  | "reasoning"
  | "disagreements"
  | "discovery"
  | "agi"
  | "asi"
  | "experiments"
  | "governance"
  | "settings";

export interface LabSection {
  key: SectionKey;
  title: string;
  phase: string;
  implemented: boolean;
  originTag: "human" | "ai" | "core" | "governance" | "research";
  description: string;
}

export const LAB_SECTIONS: LabSection[] = [
  {
    key: "overview",
    title: "Andromeda Overview",
    phase: "Phase 1",
    implemented: true,
    originTag: "core",
    description:
      "Live telemetry of the modular monolith, subsystem implementation matrix, and dual-intelligence boundary guarantees.",
  },
  {
    key: "staticos",
    title: "StaticOS Workspace",
    phase: "Phase 2",
    implemented: true,
    originTag: "human",
    description:
      "Human Intelligence Subsystem: independent human knowledge organization, decision rationale, and cognitive privacy controls.",
  },
  {
    key: "metaphor",
    title: "Metaphor Workspace",
    phase: "Phase 3",
    implemented: true,
    originTag: "ai",
    description:
      "Artificial Intelligence Subsystem: provider-agnostic neural and Z3 symbolic reasoning adapters operating independently.",
  },
  {
    key: "core",
    title: "Unified Intelligence Core",
    phase: "Phase 4",
    implemented: true,
    originTag: "core",
    description:
      "Dual knowledge representation U(t) = Phi(H(t), A(t), E(t)), cross-intelligence translation, and provenance tracking.",
  },
  {
    key: "genome",
    title: "Knowledge Genome",
    phase: "Phase 2",
    implemented: true,
    originTag: "human",
    description:
      "Concept graphs, typed semantic links, and conceptual gap identification owned by the human investigator.",
  },
  {
    key: "memory",
    title: "Cognitive Memory",
    phase: "Phase 2",
    implemented: true,
    originTag: "human",
    description:
      "Encrypted, inspectable, user-editable personal cognitive records isolated from automated AI writes.",
  },
  {
    key: "reasoning",
    title: "Collaborative Reasoning",
    phase: "Phase 5",
    implemented: false,
    originTag: "core",
    description:
      "9-step dual-intelligence workflow comparing independent StaticOS and Metaphor derivations before human promotion.",
  },
  {
    key: "disagreements",
    title: "Disagreement Explorer",
    phase: "Phase 5",
    implemented: false,
    originTag: "core",
    description:
      "Structured surfacing of agreements, contradictions, missing evidence, alternative interpretations, and unverified claims.",
  },
  {
    key: "discovery",
    title: "Scientific Discovery",
    phase: "Phase 5",
    implemented: false,
    originTag: "core",
    description:
      "Candidate hypothesis synthesis and formal verification runs gated by human approval.",
  },
  {
    key: "agi",
    title: "AGI Research",
    phase: "Phase 6",
    implemented: false,
    originTag: "research",
    description:
      "Generalisation, continual learning, cross-domain transfer, abstract reasoning, and long-horizon planning benchmarks.",
  },
  {
    key: "asi",
    title: "ASI Research",
    phase: "Phase 6",
    implemented: false,
    originTag: "research",
    description:
      "Theoretical intelligence scaling, capability forecasting, recursive improvement bounds, and alignment simulations.",
  },
  {
    key: "experiments",
    title: "Experiment Laboratory",
    phase: "Phase 7",
    implemented: false,
    originTag: "research",
    description:
      "Experiment 001: 4-arm comparative protocol (Human Only, Metaphor Only, Conventional AI, Andromeda Collaboration).",
  },
  {
    key: "governance",
    title: "Governance and Security",
    phase: "Phase 1",
    implemented: true,
    originTag: "governance",
    description:
      "Human authority console: RBAC identity, approval queues, append-only audit logs, and emergency shutdown controls.",
  },
  {
    key: "settings",
    title: "System Settings",
    phase: "Phase 1",
    implemented: true,
    originTag: "governance",
    description:
      "Backend connection parameters, environment posture, and phase readiness verification.",
  },
];
