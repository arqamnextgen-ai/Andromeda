import Link from "next/link";
import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { ImplementationBadge } from "@/components/ui/StatusBadge";

export default function SecurityPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-signal-teal">
              Security &amp; Human Control
            </div>
            <h1 className="font-display mt-3 text-4xl text-ink sm:text-5xl">
              Governance Before Autonomy
            </h1>
          </div>
          <ImplementationBadge status="Verified" />
        </div>

        <div className="mt-10 grid gap-px border border-hairline bg-hairline md:grid-cols-2">
          {[
            { t: "RBAC & Human-Only Permissions", d: "AI actors are programmatically barred from approval, shutdown, user management, and promotion permissions." },
            { t: "AST-Safe Isolated Sandbox", d: "Executes whitelisted math modules in python -I -S with stripped secrets and 0.5–5.0s timeouts." },
            { t: "Fail-Closed Emergency Shutdown", d: "Immediately returns HTTP 503 across StaticOS, Metaphor, Core, and Research until human recovery." },
            { t: "Append-Only Audit Trail", d: "Records auth events, permission denials, sandbox blocks, approvals, and rollbacks." },
          ].map((item) => (
            <div key={item.t} className="bg-surface p-7">
              <h2 className="font-serif text-xl font-semibold text-ink">{item.t}</h2>
              <p className="mt-2 text-sm text-ink-secondary">{item.d}</p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Link href="/platform/governance" className="border border-navy bg-navy px-5 py-2.5 text-xs font-medium text-soft-white hover:border-bronze hover:bg-bronze hover:text-navy">
            Open Governance Console
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
