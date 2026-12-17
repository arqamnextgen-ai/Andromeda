"use client";

import { usePlatformAuth } from "@/components/platform/AuthContext";
import { StaticOSWorkspacePanel } from "@/components/staticos/StaticOSWorkspacePanel";

export default function PlatformStaticOSPage() {
  const { token } = usePlatformAuth();
  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
          STATICOS · PHASE 2 VERIFIED
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          StaticOS Workspace
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Independent Human Intelligence Subsystem: Reasoning Mirror,
          Metacognitive Calibration, Decision Intelligence, and Privacy Export.
        </p>
      </div>
      <StaticOSWorkspacePanel token={token} />
    </div>
  );
}
