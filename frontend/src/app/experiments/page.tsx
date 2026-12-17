import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ExperimentsPublicPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-research-blue">
          Experimental Programme
        </div>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink">
          Experiment 001: Dual Intelligence Scientific Discovery
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-secondary">
          Our inaugural controlled protocol evaluates four experimental arms
          (Human Only, Metaphor Only, Conventional AI Assistance, and Andromeda
          Collaboration) across accuracy, evidence coverage, calibration,
          verification success, and cognitive workload.
        </p>

        <div className="mt-10">
          <EmptyState
            title="Experiment 001 Protocol & Runner"
            phase="Scheduled for Phase 7"
            status="Planned"
            description="No experimental runs or comparison metrics have been recorded yet. Project Andromeda never claims collaboration superiority prior to empirical observation."
            dependencies={[
              "Phase 5 Disagreement & Verification Engines",
              "Phase 7 4-Arm Comparative Harness",
            ]}
          />
        </div>
      </div>
    </PublicShell>
  );
}
