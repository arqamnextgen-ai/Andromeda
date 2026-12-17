"use client";

import { UnifiedCorePanel } from "@/components/core/UnifiedCorePanel";
import { usePlatformAuth } from "@/components/platform/AuthContext";

export default function PlatformCorePage() {
  const { token, user } = usePlatformAuth();
  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-research-blue">
          ANDROMEDA CORE · PHASE 4 VERIFIED
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          Unified Intelligence Core
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Dual-origin knowledge partitions, non-destructive cross-intelligence
          translation, provenance lineage, and governance-gated promotion.
        </p>
      </div>
      <UnifiedCorePanel token={token} user={user} />
    </div>
  );
}
