"use client";

import { MetaphorWorkspacePanel } from "@/components/metaphor/MetaphorWorkspacePanel";
import { usePlatformAuth } from "@/components/platform/AuthContext";

export default function PlatformMetaphorPage() {
  const { token } = usePlatformAuth();
  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-research-violet">
          METAPHOR · PHASE 3 VERIFIED
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          Metaphor Workspace
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Independent Artificial Intelligence Subsystem: provider-agnostic
          adapters, Z3 SMT symbolic solver, Artificial Memory, and gated
          adaptations.
        </p>
      </div>
      <MetaphorWorkspacePanel token={token} />
    </div>
  );
}
