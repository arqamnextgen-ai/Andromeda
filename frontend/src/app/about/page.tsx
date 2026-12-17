import Link from "next/link";
import React from "react";
import { PublicShell } from "@/components/public/PublicShell";

export default function AboutPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-research-blue">
          About Project Andromeda
        </div>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink">
          A Long-Term Research Programme on Dual Intelligence
        </h1>
        <p className="mt-5 text-base leading-relaxed text-ink-secondary">
          Project Andromeda investigates a foundational alternative to
          conventional conversational AI tools: keeping human intelligence
          augmentation (StaticOS) and artificial intelligence (Metaphor)
          architecturally independent, while coordinating their interaction
          through formal provenance, disagreement surfacing, and human-governed
          verification (Andromeda Core &amp; Andromeda Governance).
        </p>

        <div className="mt-12 grid gap-px border border-hairline bg-hairline md:grid-cols-2">
          <div className="bg-surface p-8">
            <h2 className="font-serif text-xl font-semibold text-ink">
              What Project Andromeda Is Not
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>• Not a general consumer chatbot or SaaS wrapper.</li>
              <li>• Not a claim that AGI or ASI has been achieved.</li>
              <li>• Not an autonomous self-modifying system bypassing oversight.</li>
              <li>• Not an attempt to read thoughts or simulate biological neurons.</li>
            </ul>
          </div>
          <div className="bg-surface p-8">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Core Engineering Commitments
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>• Strict separation of human-originated and AI-originated memory.</li>
              <li>• Formal provenance tracking on every shared knowledge claim.</li>
              <li>• Honest reporting of implemented vs. planned capabilities.</li>
              <li>• Empirical measurement before collaboration claims.</li>
            </ul>
          </div>
        </div>

        <div className="mt-10">
          <Link
            href="/platform/overview"
            className="inline-block border border-ink bg-ink px-5 py-2.5 text-xs font-medium tracking-wide text-canvas hover:border-research-blue hover:bg-research-blue hover:text-white"
          >
            Enter Research Platform
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
