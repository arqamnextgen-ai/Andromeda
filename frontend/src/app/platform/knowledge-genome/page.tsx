"use client";

import { usePlatformAuth } from "@/components/platform/AuthContext";
import { KnowledgeGenomePanel } from "@/components/staticos/KnowledgeGenomePanel";

export default function PlatformKnowledgeGenomePage() {
  const { token } = usePlatformAuth();
  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
          STATICOS · KNOWLEDGE GENOME
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          Knowledge Genome
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Human-curated concept graphs, typed semantic relationships, and
          automated structural gap detection.
        </p>
      </div>
      <KnowledgeGenomePanel token={token} />
    </div>
  );
}
