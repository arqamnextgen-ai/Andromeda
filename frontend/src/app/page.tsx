import Link from "next/link";
import React from "react";
import { HeroVisual } from "@/components/public/HeroVisual";
import { PublicShell } from "@/components/public/PublicShell";
import { ArchitectureDiagram } from "@/components/ui/ArchitectureDiagram";
import { ImplementationBadge } from "@/components/ui/StatusBadge";

const RESEARCH_DOMAINS = [
  {
    index: "01",
    title: "Human Cognitive Modelling",
    detail:
      "Structured representation of human knowledge, decision rationale, and metacognitive confidence calibration without claiming biological replication.",
  },
  {
    index: "02",
    title: "Artificial Intelligence",
    detail:
      "Provider-agnostic neural adapters integrated with AST-safe Z3 SMT symbolic constraint solving and independent machine memory.",
  },
  {
    index: "03",
    title: "Cognitive Memory",
    detail:
      "Encrypted, inspectable, user-editable personal records strictly isolated from automated AI mutation.",
  },
  {
    index: "04",
    title: "Knowledge Representation",
    detail:
      "Dual-origin knowledge graphs preserving explicit human, machine, and verified shared provenance.",
  },
  {
    index: "05",
    title: "Collaborative Reasoning",
    detail:
      "Independent pre-commitment protocols enabling structured cross-intelligence analysis without premature consensus.",
  },
  {
    index: "06",
    title: "Disagreement-Based Discovery",
    detail:
      "Systematic surfacing of contradictions, unverified assumptions, and epistemic blind spots between human and machine derivations.",
  },
  {
    index: "07",
    title: "Scientific Discovery",
    detail:
      "Falsifiable hypothesis formulation paired with formal constraint verification and empirical evaluation.",
  },
  {
    index: "08",
    title: "AGI Research",
    detail:
      "Cross-domain generalisation, continual learning without catastrophic forgetting, and long-horizon planning benchmarks.",
  },
  {
    index: "09",
    title: "ASI Research",
    detail:
      "Theoretical intelligence scaling, capability forecasting, recursive improvement bounds, and alignment analysis.",
  },
  {
    index: "10",
    title: "AI Safety and Governance",
    detail:
      "Role-based authority enforcement, human approval gates, immutable audit trails, and fail-closed emergency shutdown.",
  },
];

const METHODOLOGY_STEPS = [
  { step: "01", name: "Hypothesis", note: "Independent H(t) and A(t) commitments" },
  { step: "02", name: "Experiment", note: "Controlled multi-arm execution" },
  { step: "03", name: "Observation", note: "Unaltered telemetry & failure logs" },
  { step: "04", name: "Evaluation", note: "Calibration, Brier & capability vector I" },
  { step: "05", name: "Verification", note: "Z3 formal checks & human review" },
  { step: "06", name: "Publication", note: "Reproducible provenance archive" },
];

const GOVERNANCE_CONTROLS = [
  {
    title: "Permission Boundaries",
    detail:
      "AI actors are programmatically barred from holding governance, approval, user-management, or knowledge-promotion permissions.",
  },
  {
    title: "Human Approval",
    detail:
      "Cross-subsystem adaptations and promotions into Verified Shared knowledge E(t) require resolved human Governance approval requests.",
  },
  {
    title: "Auditability",
    detail:
      "Authentication, permission denials, approvals, promotions, and shutdown actions emit append-only audit trail records.",
  },
  {
    title: "Knowledge Provenance",
    detail:
      "Every knowledge record preserves its origin (StaticOS, Metaphor, or Verified Shared), evidence references, and revision history.",
  },
  {
    title: "Independent Memory States",
    detail:
      "StaticOS and Metaphor store memories in isolated schemas; neither subsystem silently overwrites the other.",
  },
  {
    title: "Controlled Adaptation",
    detail:
      "Proposed model or policy adaptations enter a pending human review queue and cannot self-apply autonomously.",
  },
  {
    title: "Shutdown & Recovery",
    detail:
      "Authorized human administrators can activate fail-closed emergency shutdown across all operational subsystems and verify recovery.",
  },
];

export default function InstitutionalHomePage() {
  return (
    <PublicShell>
      {/* Section 2 — Hero */}
      <section className="border-b border-hairline bg-canvas">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-12 lg:px-10 lg:py-24">
          <div className="lg:col-span-6">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-research-blue">
              PROJECT ANDROMEDA · UNIFIED INTELLIGENCE INITIATIVE
            </div>
            <h1 className="mt-5 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
              Two Intelligences.
              <br />
              One Unified Future.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-secondary">
              Exploring the boundaries of human cognition and artificial
              intelligence through independent intelligence systems,
              evidence-based collaboration, and human-governed research.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/research"
                className="border border-ink bg-ink px-6 py-3 text-sm font-medium text-canvas transition hover:border-research-blue hover:bg-research-blue hover:text-white"
              >
                Explore Our Research
              </Link>
              <Link
                href="/platform/overview"
                className="border border-hairline bg-surface px-6 py-3 text-sm font-medium text-ink transition hover:border-ink"
              >
                Enter Research Platform
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* Section 3 — Research Mission */}
      <section className="border-b border-hairline bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
                Research Mission
              </div>
              <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Understanding Intelligence. Advancing Discovery.
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-base leading-relaxed text-ink-secondary">
                Project Andromeda investigates whether a structured human
                intelligence subsystem (StaticOS) and an independent artificial
                intelligence subsystem (Metaphor) can jointly formulate, test,
                and verify scientific claims more reliably than either system
                alone—without collapsing human agency or epistemic provenance.
              </p>
            </div>
          </div>

          <div className="mt-14 grid gap-px border border-hairline bg-hairline md:grid-cols-3">
            <div className="bg-surface p-8">
              <div className="font-mono text-xs text-research-blue">01</div>
              <h3 className="mt-3 font-serif text-xl font-semibold text-ink">
                Independent Intelligence
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Human and artificial subsystems maintain separate cognitive
                representations, separate memory stores, and decoupled reasoning
                histories before comparison.
              </p>
            </div>
            <div className="bg-surface p-8">
              <div className="font-mono text-xs text-research-blue">02</div>
              <h3 className="mt-3 font-serif text-xl font-semibold text-ink">
                Controlled Collaboration
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Cross-intelligence interaction occurs strictly through explicit
                translation, disagreement detection, and evidence-linked
                verification protocols inside Andromeda Core.
              </p>
            </div>
            <div className="bg-surface p-8">
              <div className="font-mono text-xs text-research-blue">03</div>
              <h3 className="mt-3 font-serif text-xl font-semibold text-ink">
                Human Authority
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Humans retain ultimate authority over data permissions, memory
                sharing, model updates, knowledge promotion, and emergency
                system shutdown.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4 — Dual Intelligence Architecture */}
      <section className="border-b border-hairline bg-canvas">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
                System Architecture
              </div>
              <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink">
                Four Subsystems. Strict Epistemic Boundaries.
              </h2>
            </div>
            <Link
              href="/architecture"
              className="font-mono text-xs text-research-blue hover:underline"
            >
              Inspect Architecture Specification →
            </Link>
          </div>

          <div className="mt-10">
            <ArchitectureDiagram interactive />
          </div>
        </div>
      </section>

      {/* Section 5 — Research Domains */}
      <section className="border-b border-hairline bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
              Research Catalogue
            </div>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink">
              Ten Intersecting Domains of Inquiry
            </h2>
          </div>

          <div className="mt-12 grid gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-5">
            {RESEARCH_DOMAINS.map((domain) => (
              <div key={domain.index} className="bg-surface p-6">
                <div className="font-mono text-[11px] text-ink-muted">
                  {domain.index}
                </div>
                <h3 className="mt-2.5 text-sm font-semibold text-ink">
                  {domain.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                  {domain.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6 — Parallel Research Tracks */}
      <section className="border-b border-hairline bg-canvas">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
            Parallel Research Programmes
          </div>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink">
            Empirical AGI Benchmarks &amp; Theoretical ASI Safety
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-ink-secondary">
            Project Andromeda maintains strict scientific honesty: neither AGI
            nor ASI has been achieved. Research tracks are separated by
            methodology and verification stage.
          </p>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <div className="border border-hairline bg-surface p-8">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-widest text-research-blue">
                  Track A · Empirical
                </span>
                <ImplementationBadge status="Planned" />
              </div>
              <h3 className="mt-4 font-serif text-2xl font-semibold text-ink">
                AGI Research
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Investigating cross-domain generalisation, continual learning
                without catastrophic forgetting, neuro-symbolic reasoning, and
                long-horizon scientific planning across the 8-dimensional
                capability vector I = (L, R, T, M, D, G, C, S).
              </p>
              <Link
                href="/research/agi"
                className="mt-6 inline-block font-mono text-xs text-research-blue hover:underline"
              >
                View AGI Track Specification →
              </Link>
            </div>

            <div className="border border-hairline bg-surface p-8">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-widest text-research-violet">
                  Track B · Theoretical &amp; Simulation Only
                </span>
                <ImplementationBadge status="Planned" />
              </div>
              <h3 className="mt-4 font-serif text-2xl font-semibold text-ink">
                ASI Research
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Strictly theoretical and simulation-focused inquiry into
                intelligence scaling bounds, algorithmic efficiency, capability
                forecasting, formal limits of recursive improvement, and
                corrigibility under human governance.
              </p>
              <Link
                href="/research/asi"
                className="mt-6 inline-block font-mono text-xs text-research-blue hover:underline"
              >
                View ASI Theoretical Track →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7 — Research Methodology */}
      <section className="border-b border-hairline bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
            Scientific Process
          </div>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink">
            Falsifiable Research Lifecycle
          </h2>

          <div className="mt-10 grid gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-6">
            {METHODOLOGY_STEPS.map((item) => (
              <div key={item.step} className="bg-surface p-5">
                <div className="font-mono text-[11px] text-research-blue">
                  STAGE {item.step}
                </div>
                <div className="mt-2 font-serif text-lg font-semibold text-ink">
                  {item.name}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8 — Governance (Deliberate Dark Institutional Band) */}
      <section className="theme-dark border-b border-hairline bg-canvas text-ink">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-research-blue">
                Andromeda Governance
              </div>
              <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Human Authority. Verifiable Intelligence.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                Safety and accountability are foundational infrastructure—not
                post-hoc policy wrappers. Every privilege boundary and emergency
                shutdown invariant is enforced server-side and verified by
                automated tests.
              </p>
              <Link
                href="/governance"
                className="mt-6 inline-block border border-hairline bg-surface px-5 py-2.5 text-xs font-medium text-ink transition hover:border-research-blue"
              >
                Inspect Governance Model
              </Link>
            </div>

            <div className="grid gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:col-span-7">
              {GOVERNANCE_CONTROLS.map((ctrl) => (
                <div key={ctrl.title} className="bg-surface p-5">
                  <h3 className="text-sm font-semibold text-ink">
                    {ctrl.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {ctrl.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 9 — Publications and Experiments */}
      <section className="border-b border-hairline bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="border border-hairline bg-canvas p-8">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                  Publications
                </span>
                <ImplementationBadge status="Not Started" />
              </div>
              <h3 className="mt-3 font-serif text-2xl font-semibold text-ink">
                Research Publications
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Research publications are being prepared. Project Andromeda does
                not publish synthetic preprints or unverified benchmark claims.
              </p>
              <Link
                href="/publications"
                className="mt-5 inline-block font-mono text-xs text-research-blue hover:underline"
              >
                Publications Archive →
              </Link>
            </div>

            <div className="border border-hairline bg-canvas p-8">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                  Experiment 001
                </span>
                <ImplementationBadge status="Planned" />
              </div>
              <h3 className="mt-3 font-serif text-2xl font-semibold text-ink">
                Dual Intelligence Scientific Discovery
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Pre-registered 4-arm comparative study (Human Only, Metaphor
                Only, Conventional AI Assistance, Andromeda Collaboration)
                scheduled for Phase 7 after Phase 5 collaboration engines are
                verified.
              </p>
              <Link
                href="/experiments"
                className="mt-5 inline-block font-mono text-xs text-research-blue hover:underline"
              >
                Inspect Experimental Protocol →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 10 — Final CTA */}
      <section className="bg-canvas">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-8 border border-hairline bg-surface p-10 md:flex-row md:items-center">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
                Research Access
              </div>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
                Explore the Future of Intelligence.
              </h2>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/research"
                className="border border-hairline bg-canvas px-5 py-2.5 text-sm font-medium text-ink transition hover:border-ink"
              >
                Explore Research
              </Link>
              <Link
                href="/platform/overview"
                className="border border-ink bg-ink px-5 py-2.5 text-sm font-medium text-canvas transition hover:border-research-blue hover:bg-research-blue hover:text-white"
              >
                Access Research Platform
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
