import Link from "next/link";
import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { AgentOrchestrationFlow } from "@/components/spatial/AgentOrchestrationFlow";
import { SpatialArchitectureMap } from "@/components/spatial/SpatialArchitectureMap";
import { SpatialMemoryLayers } from "@/components/spatial/SpatialMemoryLayers";
import { EditorialMediaBanner } from "@/components/ui/EditorialMediaBanner";
import { ImplementationBadge } from "@/components/ui/StatusBadge";

const ROADMAP_ITEMS = [
  { phase: "Phases 1 & 8", title: "Governance, RBAC, Audit & Isolated Sandbox", status: "Verified" as const },
  { phase: "Phase 2", title: "StaticOS Human Intelligence Subsystem", status: "Verified" as const },
  { phase: "Phase 3", title: "Metaphor Provider Adapters & Z3 Symbolic Engine", status: "Verified" as const },
  { phase: "Phases 4 & 5", title: "Andromeda Core Dual Representation & Disagreement Engine", status: "Verified" as const },
  { phase: "Phases 6 & 7", title: "AGI/ASI Research Tracks & Experiment 001 Protocol", status: "Verified" as const },
  { phase: "Future", title: "Agent Factory, Multimodal Interfaces & Vector Consolidation", status: "Proposed" as const },
];

export default function InstitutionalHomePage() {
  return (
    <PublicShell>
      {/* 1. Hero — Editorial Didone + Full-Bleed Observatory Imagery */}
      <section className="relative overflow-hidden border-b border-hairline bg-navy text-soft-white">
        <img
          src="/images/observatory-hero.jpg"
          alt="Astronomical observatory domes at twilight"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(100deg, rgba(16,26,43,0.92) 0%, rgba(16,26,43,0.72) 55%, rgba(16,26,43,0.42) 100%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-36">
          <div className="max-w-3xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-bronze">
              PROJECT ANDROMEDA · UNIFIED HUMAN–AI RESEARCH ARCHITECTURE
            </div>
            <h1 className="font-display mt-6 text-4xl font-normal leading-[1.08] tracking-tight text-soft-white sm:text-6xl lg:text-[4.25rem]">
              Beyond Artificial Intelligence. Toward Unified Intelligence.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-soft-white/85 md:text-lg">
              Exploring a new architecture for human–AI collaboration,
              persistent context, intelligent agents and connected research.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/architecture"
                className="border border-bronze bg-bronze px-6 py-3 text-sm font-medium text-navy transition hover:bg-soft-white hover:border-soft-white"
              >
                Explore the Architecture
              </Link>
              <Link
                href="/research"
                className="border border-soft-white/40 bg-navy/50 px-6 py-3 text-sm font-medium text-soft-white transition hover:border-soft-white"
              >
                Discover the Research
              </Link>
            </div>
          </div>
          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4 font-mono text-[10px] tracking-wider text-steel">
            <span>VISION: &ldquo;An architecture for the next generation of human–AI collaboration.&rdquo;</span>
            <span>Photo: Twilight at Paranal · ESO (CC BY 4.0)</span>
          </div>
        </div>
      </section>

      {/* 2. Project Vision & 3. Research Motivation (Parchment Band) */}
      <section className="border-b border-hairline bg-elevated">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-research-blue">
              01 · Vision &amp; Motivation
            </div>
            <h2 className="font-display mt-4 text-3xl leading-tight text-ink sm:text-4xl">
              An architecture for the next generation of human–AI collaboration.
            </h2>
          </div>
          <div className="space-y-5 text-base leading-relaxed text-ink-secondary lg:col-span-7">
            <p>
              Modern conversational tools collapse human judgment and machine
              generation into a single opaque stream—amplifying anchoring bias
              and obscuring where a claim originated.
            </p>
            <p>
              Project Andromeda investigates an alternative foundation: keeping
              human cognition (<strong>StaticOS</strong>) and artificial
              reasoning (<strong>Metaphor</strong>) structurally independent,
              coordinating them through an auditable collaboration layer (
              <strong>Andromeda Core</strong>), and preserving non-delegable
              human authority (<strong>Andromeda Governance</strong>).
            </p>
            <div className="pt-2">
              <Link
                href="/vision"
                className="font-mono text-xs text-research-blue hover:text-ink hover:underline"
              >
                Read the full research vision →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Human–AI Collaboration Editorial Image */}
      <section className="border-b border-hairline bg-canvas">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
                02 · Human–AI Collaboration
              </div>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-ink sm:text-4xl">
                Independent Origins. Controlled Exchange.
              </h2>
            </div>
            <Link
              href="/human-ai"
              className="font-mono text-xs text-research-blue hover:underline"
            >
              Explore Collaboration Protocol →
            </Link>
          </div>
          <EditorialMediaBanner
            src="/images/scientific-instrument.jpg"
            alt="Precision astronomical antenna instrumentation in the Atacama desert"
            figureLabel="Fig 2.1"
            caption="Contextual scientific instrumentation imagery representing precision measurement in collaborative research."
            credit="ALMA antenna transporter Lore · ESO (CC BY 4.0)"
            heightClass="h-72 md:h-[420px]"
          >
            <div className="max-w-xl border-l-2 border-bronze pl-5">
              <p className="font-serif text-xl text-soft-white md:text-2xl">
                Every shared claim carries its origin, evidence references,
                uncertainty notes, and human review record.
              </p>
            </div>
          </EditorialMediaBanner>
        </div>
      </section>

      {/* 5. Unified 3D Spatial Architecture Explorer */}
      <section className="border-b border-hairline bg-canvas">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-research-blue">
                03 · Unified Architecture Explorer
              </div>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-ink sm:text-4xl">
                Andromeda Core, StaticOS &amp; Metaphor
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
                Inspect verified subsystems (solid Signal Teal) alongside
                proposed architectural extensions (dashed Amber).
              </p>
            </div>
            <Link
              href="/workspace/architecture"
              className="border border-navy px-4 py-2 font-mono text-xs text-navy hover:bg-navy hover:text-soft-white"
            >
              Open Full Explorer
            </Link>
          </div>
          <SpatialArchitectureMap />
        </div>
      </section>

      {/* 6. StaticOS & 7. Metaphor Separate Profiles */}
      <section className="border-b border-hairline bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="grid gap-px border border-hairline bg-hairline md:grid-cols-2">
            <div className="bg-surface p-10">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
                  Human Intelligence Subsystem
                </span>
                <ImplementationBadge status="Verified" />
              </div>
              <h3 className="font-display mt-4 text-3xl text-ink">StaticOS</h3>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                Dedicated personal intelligence workspace storing encrypted
                Cognitive Memory, Knowledge Genome concept graphs, Reasoning
                Mirror pre-commitments, Decision Intelligence, and metacognitive
                calibration analytics (Brier Score &amp; ECE).
              </p>
              <Link
                href="/platform/staticos"
                className="mt-6 inline-block font-mono text-xs text-research-blue hover:underline"
              >
                Enter StaticOS Workspace →
              </Link>
            </div>

            <div className="bg-surface p-10">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-research-blue">
                  Artificial Intelligence Subsystem
                </span>
                <ImplementationBadge status="Verified" />
              </div>
              <h3 className="font-display mt-4 text-3xl text-ink">Metaphor</h3>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                Provider-agnostic AI reasoning layer combining modular neural
                adapters (deterministic dev stub active by default; OpenAI-compatible
                and Gemini ready via env config) with an AST-safe Z3 SMT
                symbolic constraint solver and isolated Artificial Memory.
              </p>
              <Link
                href="/platform/metaphor"
                className="mt-6 inline-block font-mono text-xs text-research-blue hover:underline"
              >
                Enter Metaphor Workspace →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Spatial Memory Architecture */}
      <section className="border-b border-hairline bg-elevated">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="mb-8">
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-research-blue">
              04 · Memory Architecture
            </div>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              Layered Memory &amp; Permission Boundaries
            </h2>
          </div>
          <SpatialMemoryLayers />
        </div>
      </section>

      {/* 9. Agent Orchestration & 10. Multimodal / Proposed */}
      <section className="border-b border-hairline bg-canvas">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="mb-8">
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
              05 · Agent Orchestration Pipeline
            </div>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              From Human Request to Audited Review
            </h2>
          </div>
          <AgentOrchestrationFlow />
        </div>
      </section>

      {/* 11. Research & HPC Visual Band */}
      <section className="border-b border-hairline bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <EditorialMediaBanner
            src="/images/hpc-architecture.jpg"
            alt="NASA Pleiades supercomputing facility display"
            figureLabel="Fig 5.1"
            caption="High-performance computing context representing computational evaluation and theoretical scaling research."
            credit="Pleiades supercomputer large screen · Wikimedia Commons (CC BY-SA 4.0)"
            heightClass="h-64 md:h-80"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
                  Research &amp; Experimentation
                </div>
                <h2 className="mt-1 font-serif text-2xl text-soft-white sm:text-3xl">
                  Experiment 001: Dual Intelligence Scientific Discovery
                </h2>
              </div>
              <Link
                href="/experiments"
                className="border border-soft-white/50 bg-navy/70 px-4 py-2 font-mono text-xs text-soft-white hover:border-bronze"
              >
                Inspect Protocol →
              </Link>
            </div>
          </EditorialMediaBanner>
        </div>
      </section>

      {/* 12. Security, Human Control & 13. Roadmap */}
      <section className="border-b border-hairline bg-navy text-soft-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
              06 · Security &amp; Roadmap
            </div>
            <h2 className="font-display mt-4 text-3xl text-soft-white sm:text-4xl">
              Human Authority. Transparent Milestones.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-steel">
              Every milestone below reflects actual automated verification in
              this repository (`23/23` pytest checks). Conceptual capabilities
              remain explicitly labeled Proposed until built and tested.
            </p>
            <div className="mt-6 flex gap-4">
              <Link
                href="/security"
                className="border border-white/25 px-4 py-2 font-mono text-xs text-soft-white hover:border-bronze"
              >
                Security Model
              </Link>
              <Link
                href="/roadmap"
                className="border border-white/25 px-4 py-2 font-mono text-xs text-soft-white hover:border-bronze"
              >
                Full Roadmap
              </Link>
            </div>
          </div>

          <div className="divide-y divide-white/10 border border-white/10 lg:col-span-7">
            {ROADMAP_ITEMS.map((item) => (
              <div
                key={item.title}
                className="flex flex-wrap items-center justify-between gap-3 bg-white/[0.02] px-5 py-4"
              >
                <div>
                  <div className="font-mono text-[10px] uppercase text-steel">
                    {item.phase}
                  </div>
                  <div className="mt-0.5 text-sm text-soft-white">
                    {item.title}
                  </div>
                </div>
                <ImplementationBadge status={item.status} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 14. Final CTA */}
      <section className="bg-elevated">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-8 border border-hairline bg-surface p-10 md:flex-row md:items-center">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
                Project Andromeda
              </div>
              <h2 className="font-display mt-2 text-3xl text-ink sm:text-4xl">
                Enter the Research Environment.
              </h2>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/architecture"
                className="border border-hairline bg-canvas px-6 py-3 text-sm font-medium text-ink hover:border-ink"
              >
                Explore the Architecture
              </Link>
              <Link
                href="/workspace/overview"
                className="border border-navy bg-navy px-6 py-3 text-sm font-medium text-soft-white hover:border-bronze hover:bg-bronze hover:text-navy"
              >
                Open Workspace
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
