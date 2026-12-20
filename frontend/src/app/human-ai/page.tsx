import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { AgentOrchestrationFlow } from "@/components/spatial/AgentOrchestrationFlow";
import { EditorialMediaBanner } from "@/components/ui/EditorialMediaBanner";

export default function HumanAiPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
          Human–AI Interaction
        </div>
        <h1 className="font-display mt-3 text-4xl text-ink sm:text-5xl">
          Two Intelligences. Clear Boundaries.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary">
          StaticOS and Metaphor preserve separate memory stores and separate
          reasoning histories. User-facing task summaries and execution traces
          replace hidden chain-of-thought claims.
        </p>

        <div className="mt-10">
          <EditorialMediaBanner
            src="/images/scientific-instrument.jpg"
            alt="ALMA precision antenna instrumentation"
            figureLabel="Fig H.1"
            caption="Precision scientific instrumentation representing calibrated human–AI exchange."
            credit="ESO (CC BY 4.0)"
          />
        </div>

        <div className="mt-12">
          <AgentOrchestrationFlow />
        </div>
      </div>
    </PublicShell>
  );
}
