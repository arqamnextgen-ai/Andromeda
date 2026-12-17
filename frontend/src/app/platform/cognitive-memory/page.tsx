"use client";

import { usePlatformAuth } from "@/components/platform/AuthContext";
import { CognitiveMemoryPanel } from "@/components/staticos/CognitiveMemoryPanel";

export default function PlatformCognitiveMemoryPage() {
  const { token } = usePlatformAuth();
  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
          STATICOS · COGNITIVE MEMORY
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          Cognitive Memory
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Owner-isolated personal cognitive records with optional Fernet
          encryption and explicit Core share authorization.
        </p>
      </div>
      <CognitiveMemoryPanel token={token} />
    </div>
  );
}
