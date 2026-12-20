import React from "react";
import { PublicShell } from "@/components/public/PublicShell";

const STEPS = [
  { s: "01", t: "Problem Submission", d: "Researcher frames the domain, problem statement, and scope inside StaticOS." },
  { s: "02", t: "Independent Pre-Commitment", d: "Human records hypothesis, assumptions, evidence, and confidence prior to AI exposure." },
  { s: "03", t: "Independent AI Analysis", d: "Metaphor analyzes the same statement without reading private StaticOS memory." },
  { s: "04", t: "Disagreement Detection", d: "Andromeda Core flags agreements, contradictions, missing info, alternatives, and unverified claims." },
  { s: "05", t: "Joint Discovery & Verification", d: "Candidate hypotheses are evaluated using AST-safe Z3 SMT checks or epistemic consistency audits." },
  { s: "06", t: "Human Review & Promotion", d: "Only Governance-approved records are copied into Verified Shared E(t)." },
];

export default function ApproachPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-research-blue">
          Scientific Approach
        </div>
        <h1 className="font-display mt-3 text-4xl text-ink sm:text-5xl">
          Falsifiable Collaboration Methodology
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary">
          Rather than assuming AI assistance improves judgment, Project
          Andromeda structures every collaboration as a traceable, auditable
          protocol ready for controlled 4-arm evaluation.
        </p>

        <div className="mt-12 grid gap-px border border-hairline bg-hairline md:grid-cols-3">
          {STEPS.map((item) => (
            <div key={item.s} className="bg-surface p-7">
              <div className="font-mono text-xs text-bronze">STEP {item.s}</div>
              <h2 className="mt-2 font-serif text-xl font-semibold text-ink">{item.t}</h2>
              <p className="mt-2 text-sm text-ink-secondary">{item.d}</p>
            </div>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
