import Link from "next/link";
import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { EditorialMediaBanner } from "@/components/ui/EditorialMediaBanner";

export default function VisionPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
          Project Vision
        </div>
        <h1 className="font-display mt-3 text-4xl text-ink sm:text-5xl">
          An architecture for the next generation of human–AI collaboration.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary">
          Project Andromeda explores whether independent human cognition
          (StaticOS) and independent artificial reasoning (Metaphor) can jointly
          discover, verify, and preserve scientific knowledge without losing
          human authority or epistemic transparency.
        </p>

        <div className="mt-10">
          <EditorialMediaBanner
            src="/images/observatory-hero.jpg"
            alt="Twilight at Paranal Observatory"
            figureLabel="Fig V.1"
            caption="Contextual observatory imagery representing long-horizon scientific inquiry."
            credit="ESO (CC BY 4.0)"
          />
        </div>

        <div className="mt-12 grid gap-px border border-hairline bg-hairline md:grid-cols-3">
          {[
            { n: "01", t: "Independent Cognition", d: "Human and AI states evolve in isolated schemas with explicit provenance." },
            { n: "02", t: "Evidence Over Consensus", d: "Disagreements are surfaced and tested rather than smoothed over." },
            { n: "03", t: "Human Authority", d: "Permissions, adaptations, promotion, and shutdown remain human-controlled." },
          ].map((item) => (
            <div key={item.n} className="bg-surface p-7">
              <div className="font-mono text-xs text-bronze">{item.n}</div>
              <h2 className="mt-3 font-serif text-xl font-semibold text-ink">{item.t}</h2>
              <p className="mt-2 text-sm text-ink-secondary">{item.d}</p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Link href="/architecture" className="border border-navy bg-navy px-5 py-2.5 text-xs font-medium text-soft-white hover:bg-bronze hover:border-bronze hover:text-navy">
            Explore the Architecture
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
