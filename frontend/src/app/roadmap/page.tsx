import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { ImplementationBadge } from "@/components/ui/StatusBadge";

const MILESTONES = [
  { p: "Phase 0", t: "Repository Audit & System Design Specifications", s: "Verified" as const },
  { p: "Phase 1", t: "Governance Foundation (JWT, RBAC, Approvals, Audit, Shutdown)", s: "Verified" as const },
  { p: "Phase 2", t: "StaticOS Foundation (Memory, Genome, Reasoning Mirror, Calibration)", s: "Verified" as const },
  { p: "Phase 3", t: "Metaphor Integration (Provider Adapters & Z3 5.5 Symbolic Solver)", s: "Verified" as const },
  { p: "Phase 4", t: "Andromeda Core (Dual Knowledge, Translation, Provenance & Promotion)", s: "Verified" as const },
  { p: "Phase 5", t: "9-Step Collaboration, Disagreement Engine & Formal Verification", s: "Verified" as const },
  { p: "Phase 6", t: "Research Laboratory (AGI Track & Theoretical ASI Simulations)", s: "Verified" as const },
  { p: "Phase 7", t: "Experiment 001 (4-Arm Comparative Evaluation Protocol)", s: "Verified" as const },
  { p: "Phase 8", t: "Security Hardening (AST Sandbox, Rollback, Retention, Security Headers)", s: "Verified" as const },
  { p: "Future", t: "Agent Factory & Constrained Multi-Agent Orchestration", s: "Proposed" as const },
  { p: "Future", t: "Multimodal Interfaces & Vector/Graph Consolidation (Qdrant / Neo4j)", s: "Proposed" as const },
  { p: "Future", t: "Expanded Governed External Tool Connectors", s: "Proposed" as const },
];

export default function RoadmapPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
          Programme Roadmap
        </div>
        <h1 className="font-display mt-3 text-4xl text-ink sm:text-5xl">
          Verified Milestones &amp; Proposed Extensions
        </h1>

        <div className="mt-10 divide-y divide-hairline border border-hairline bg-surface">
          {MILESTONES.map((m) => (
            <div key={m.t} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                  {m.p}
                </div>
                <div className="mt-0.5 text-sm font-medium text-ink">{m.t}</div>
              </div>
              <ImplementationBadge status={m.s} />
            </div>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
