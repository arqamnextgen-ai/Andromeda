import Link from "next/link";
import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { ImplementationBadge } from "@/components/ui/StatusBadge";

export default function ResearchPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-research-blue">
          Research Programme
        </div>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink">
          Mathematical Abstractions &amp; Parallel Inquiry Tracks
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-secondary">
          Project Andromeda formalizes human-AI interaction using operational
          research abstractions rather than unverified claims of general
          intelligence.
        </p>

        <div className="mt-10 grid gap-px border border-hairline bg-hairline md:grid-cols-3">
          <div className="bg-surface p-6">
            <div className="font-mono text-[11px] text-ink-muted">
              DUAL COGNITIVE STATES
            </div>
            <div className="mt-3 font-mono text-sm text-ink">
              U(t) = Φ(H(t), A(t), E(t))
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Human state H(t) and artificial state A(t) evolve independently,
              exchanging verified knowledge only through shared evidence E(t).
            </p>
          </div>
          <div className="bg-surface p-6">
            <div className="font-mono text-[11px] text-ink-muted">
              COLLABORATION GAIN
            </div>
            <div className="mt-3 font-mono text-sm text-ink">
              G = Q_HA - max(Q_H, Q_A)
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Falsifiable hypothesis measuring whether collaborative reasoning
              exceeds the best individual subsystem under controlled trials.
            </p>
          </div>
          <div className="bg-surface p-6">
            <div className="font-mono text-[11px] text-ink-muted">
              CAPABILITY VECTOR
            </div>
            <div className="mt-3 font-mono text-sm text-ink">
              I = (L, R, T, M, D, G, C, S)
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Learning, Reasoning, Transfer, Memory, Discovery, Generalisation,
              Calibration, and Safety/Reliability.
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          <div className="border border-hairline bg-surface p-8">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-research-blue">
                TRACK A
              </span>
              <ImplementationBadge status="Planned" />
            </div>
            <h2 className="mt-3 font-serif text-2xl font-semibold text-ink">
              AGI Research Track
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              Generalisation, continual learning, cross-domain transfer,
              neuro-symbolic reasoning, and scientific problem-solving.
            </p>
            <Link
              href="/research/agi"
              className="mt-5 inline-block font-mono text-xs text-research-blue hover:underline"
            >
              Open AGI Track →
            </Link>
          </div>

          <div className="border border-hairline bg-surface p-8">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-research-violet">
                TRACK B
              </span>
              <ImplementationBadge status="Planned" />
            </div>
            <h2 className="mt-3 font-serif text-2xl font-semibold text-ink">
              ASI Theoretical Track
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              Theoretical scaling models, capability forecasting, recursive
              improvement bounds, interpretability, and alignment simulations.
            </p>
            <Link
              href="/research/asi"
              className="mt-5 inline-block font-mono text-xs text-research-blue hover:underline"
            >
              Open ASI Track →
            </Link>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
