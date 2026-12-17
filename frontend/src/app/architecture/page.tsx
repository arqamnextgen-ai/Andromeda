import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { ArchitectureDiagram } from "@/components/ui/ArchitectureDiagram";

export default function ArchitecturePage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-research-blue">
          System Architecture
        </div>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink">
          Dual-Intelligence Modular Monolith
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-secondary">
          Project Andromeda enforces clear domain boundaries across Python
          FastAPI modules and PostgreSQL/SQLite persistence schemas so human and
          artificial subsystems never share unguarded writable state.
        </p>

        <div className="mt-10">
          <ArchitectureDiagram interactive />
        </div>
      </div>
    </PublicShell>
  );
}
