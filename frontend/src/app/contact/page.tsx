import Link from "next/link";
import React from "react";
import { PublicShell } from "@/components/public/PublicShell";

export default function ContactPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-4xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-research-blue">
          Institutional Correspondence
        </div>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink">
          Contact Project Andromeda
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-secondary">
          Project Andromeda is operating as a local software-only research
          workstation. External institutional contact channels and peer-review
          submission portals are not configured in this local research build.
        </p>

        <div className="mt-10 border border-hairline bg-surface p-8 text-sm">
          <div className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
            Workstation Environment
          </div>
          <p className="mt-2 text-ink-secondary">
            Authorized researchers can authenticate directly inside the
            Andromeda Research Platform to inspect system status, submit
            independent reasoning records, and manage Governance approvals.
          </p>
          <Link
            href="/platform/overview"
            className="mt-5 inline-block border border-ink bg-ink px-5 py-2.5 text-xs font-medium text-canvas hover:border-research-blue hover:bg-research-blue hover:text-white"
          >
            Open Research Platform
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
