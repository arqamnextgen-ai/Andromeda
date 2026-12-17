import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { EmptyState } from "@/components/ui/EmptyState";

export default function PublicationsPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-research-blue">
          Institutional Archive
        </div>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink">
          Publications
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-secondary">
          Peer-reviewed papers, technical reports, and reproducibility dossiers
          authored by Project Andromeda researchers will appear here once
          experimental evaluations are completed and verified.
        </p>

        <div className="mt-10">
          <EmptyState
            title="Research publications are being prepared."
            phase="Pre-Publication Stage"
            status="Not Started"
            description="No synthetic or placeholder papers are published in this archive. Publications will be added only after Experiment 001 (Phase 7) produces empirical, reproducible results."
            dependencies={[
              "Experiment 001 Execution (Phase 7)",
              "Reproducibility Audit (Phase 8)",
            ]}
          />
        </div>
      </div>
    </PublicShell>
  );
}
