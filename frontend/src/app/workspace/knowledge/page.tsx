"use client";

import { UnifiedCorePanel } from "@/components/core/UnifiedCorePanel";
import { usePlatformAuth } from "@/components/platform/AuthContext";
import { KnowledgeGenomePanel } from "@/components/staticos/KnowledgeGenomePanel";

export default function WorkspaceKnowledgePage() {
  const { token, user } = usePlatformAuth();
  return (
    <div className="space-y-10">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
          Knowledge &amp; Provenance
        </div>
        <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">
          Knowledge Genome &amp; Dual Core Partitions
        </h1>
      </div>
      <UnifiedCorePanel token={token} user={user} />
      <div className="border-t border-hairline pt-8">
        <KnowledgeGenomePanel token={token} />
      </div>
    </div>
  );
}
