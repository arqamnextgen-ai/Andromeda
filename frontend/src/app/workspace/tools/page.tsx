"use client";

import Link from "next/link";
import { usePlatformAuth } from "@/components/platform/AuthContext";
import { MetaphorWorkspacePanel } from "@/components/metaphor/MetaphorWorkspacePanel";

export default function WorkspaceToolsPage() {
  const { token } = usePlatformAuth();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal-teal">
            Verified Tools &amp; Solvers
          </div>
          <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">
            Tools, Adapters &amp; Symbolic Solver
          </h1>
        </div>
        <Link href="/platform/governance" className="font-mono text-xs text-research-blue hover:underline">
          Open Governed Python Sandbox ↗
        </Link>
      </div>
      <MetaphorWorkspacePanel token={token} />
    </div>
  );
}
