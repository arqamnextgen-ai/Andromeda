import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AgiResearchPublicPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-research-blue">
          Research Track A · Empirical
        </div>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink">
          Artificial General Intelligence (AGI) Research
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-secondary">
          Investigating cross-domain generalisation, continual learning without
          catastrophic forgetting, abstract reasoning, and long-horizon
          scientific planning. Project Andromeda does not claim AGI capabilities
          have been achieved.
        </p>

        <div className="mt-10">
          <EmptyState
            title="AGI Experiment Execution Workspace"
            phase="Scheduled for Phase 6"
            status="Planned"
            description="Benchmark runners for cross-domain transfer, continual retention curves, and neuro-symbolic planning evaluations will become active after Phase 5 Collaborative Reasoning & Verification engines are completed."
            dependencies={[
              "Phase 4 Dual Representation (Verified)",
              "Phase 5 Disagreement & Verification Engines",
              "Phase 6 Capability Vector Evaluation Harness",
            ]}
          />
        </div>
      </div>
    </PublicShell>
  );
}
