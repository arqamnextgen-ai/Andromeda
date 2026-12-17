import Link from "next/link";
import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { ImplementationBadge } from "@/components/ui/StatusBadge";

export default function GovernancePublicPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-research-blue">
              Andromeda Governance
            </div>
            <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink">
              Human Authority, RBAC &amp; Auditability
            </h1>
          </div>
          <ImplementationBadge status="Verified" />
        </div>

        <p className="mt-4 text-base leading-relaxed text-ink-secondary">
          Andromeda Governance is implemented and verified in Phase 1. Human
          principals retain non-delegable authority over system permissions,
          knowledge promotion, model adaptation approvals, and fail-closed
          emergency shutdown.
        </p>

        <div
          id="privacy"
          className="mt-10 border border-hairline bg-surface p-8"
        >
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Cognitive Privacy &amp; Memory Isolation
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Human Cognitive Memory inside StaticOS is owner-scoped and supports
            symmetric Fernet field encryption. Artificial intelligence
            components (`metaphor_ai`) are denied read/write access to personal
            human records unless explicitly authorized by the owner.
          </p>
        </div>

        <div id="terms" className="mt-6 border border-hairline bg-surface p-8">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Governance Terms &amp; Safety Invariants
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
            <li>• No AI subsystem may modify RBAC roles or permissions.</li>
            <li>• All authentication, authorization denials, and approvals are logged in append-only `audit_logs`.</li>
            <li>• Emergency shutdown immediately blocks non-governance endpoints with HTTP 503 until human recovery.</li>
          </ul>
          <Link
            href="/platform/governance"
            className="mt-6 inline-block border border-ink bg-ink px-5 py-2.5 text-xs font-medium text-canvas hover:border-research-blue hover:bg-research-blue hover:text-white"
          >
            Open Governance Console
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
