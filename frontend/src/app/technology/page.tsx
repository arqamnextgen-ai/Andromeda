import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { EditorialMediaBanner } from "@/components/ui/EditorialMediaBanner";

const STACK = [
  { layer: "Backend API", tech: "Python 3.10+, FastAPI, Pydantic v2, Async SQLAlchemy 2.0" },
  { layer: "Symbolic Engine", tech: "z3-solver 5.5 (AST-validated SMT constraint & conjecture proofs)" },
  { layer: "Model Adapters", tech: "metaphor-dev-stub (default), OpenAI-compatible HTTP, Gemini REST, HF local boundary" },
  { layer: "Execution Sandbox", tech: "AST whitelist + isolated python -I -S subprocess with stripped secrets" },
  { layer: "Persistence", tech: "SQLite (aiosqlite) local dev / PostgreSQL 16 (asyncpg) & Redis via Docker Compose" },
  { layer: "Frontend", tech: "Next.js 15 App Router, React 19, TypeScript, Tailwind CSS" },
];

export default function TechnologyPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-research-blue">
          Technology Foundation
        </div>
        <h1 className="font-display mt-3 text-4xl text-ink sm:text-5xl">
          Verified Engineering Stack
        </h1>

        <div className="mt-8">
          <EditorialMediaBanner
            src="/images/hpc-architecture.jpg"
            alt="NASA Pleiades supercomputer display"
            figureLabel="Fig T.1"
            caption="Contextual supercomputing imagery representing computational infrastructure."
            credit="Wikimedia Commons (CC BY-SA 4.0)"
          />
        </div>

        <div className="mt-10 overflow-x-auto border border-hairline bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-hairline bg-elevated font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-5 py-3">Layer</th>
                <th className="px-5 py-3">Verified Implementation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {STACK.map((row) => (
                <tr key={row.layer}>
                  <td className="px-5 py-4 font-semibold text-ink">{row.layer}</td>
                  <td className="px-5 py-4 font-mono text-xs text-ink-secondary">{row.tech}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PublicShell>
  );
}
