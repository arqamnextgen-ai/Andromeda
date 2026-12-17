"use client";

import React, { useState } from "react";

type SubsystemId = "staticos" | "metaphor" | "core" | "governance";

const SUBSYSTEMS: Record<
  SubsystemId,
  {
    code: string;
    name: string;
    role: string;
    phase: string;
    principles: string[];
    description: string;
  }
> = {
  staticos: {
    code: "SUBSYSTEM 01",
    name: "StaticOS",
    role: "Independent Human Intelligence",
    phase: "Phase 2 · Verified",
    description:
      "Maintains human-originated Cognitive Memory, Knowledge Genome graphs, Reasoning Mirror pre-commitments, and Decision Intelligence in private storage isolated from AI writes.",
    principles: [
      "Private human cognitive state H(t)",
      "Optional Fernet field encryption",
      "Explicit human authorization required before sharing",
    ],
  },
  metaphor: {
    code: "SUBSYSTEM 02",
    name: "Metaphor",
    role: "Independent Artificial Intelligence",
    phase: "Phase 3 · Verified",
    description:
      "Provider-agnostic AI reasoning engine pairing neural model adapters with an AST-safe Z3 SMT symbolic constraint solver and isolated Artificial Memory.",
    principles: [
      "Independent artificial state A(t)",
      "No single-vendor LLM lock-in",
      "Adaptations gated by human approval",
    ],
  },
  core: {
    code: "SUBSYSTEM 03",
    name: "Andromeda Core",
    role: "Controlled Collaboration & Shared Representation",
    phase: "Phase 4 · Verified (Phase 5 Planned)",
    description:
      "Mediates controlled exchange between StaticOS and Metaphor without collapsing internal memories. Preserves origin, evidence links, translations, and revision lineage.",
    principles: [
      "Non-merging dual representation U(t) = Phi(H(t), A(t), E(t))",
      "Cross-intelligence frame translation",
      "Promotion to shared E(t) only via Governance gate",
    ],
  },
  governance: {
    code: "SUBSYSTEM 04",
    name: "Andromeda Governance",
    role: "Human Authority, Permissions, Safety & Audit",
    phase: "Phase 1 · Verified",
    description:
      "Enforces ultimate human authority across role-based access control, approval workflows, immutable audit trails, and fail-closed emergency shutdown.",
    principles: [
      "AI actors blocked from human-only permissions",
      "Append-only security & decision audit logs",
      "Fail-closed emergency shutdown and recovery",
    ],
  },
};

export function ArchitectureDiagram({ interactive = true }: { interactive?: boolean }) {
  const [selected, setSelected] = useState<SubsystemId>("core");
  const active = SUBSYSTEMS[selected];

  const cardClass = (id: SubsystemId) =>
    `border p-4 text-left transition ${
      selected === id
        ? "border-research-blue bg-elevated"
        : "border-hairline bg-surface hover:border-ink-muted/60"
    }`;

  return (
    <div className="border border-hairline bg-surface">
      {/* Governance Authority Bar */}
      <button
        type="button"
        disabled={!interactive}
        onClick={() => interactive && setSelected("governance")}
        className={`flex w-full flex-wrap items-center justify-between gap-2 border-b px-5 py-3.5 text-left transition ${
          selected === "governance"
            ? "border-research-blue bg-elevated"
            : "border-hairline bg-surface hover:bg-elevated/60"
        }`}
      >
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            Authority Horizon · {SUBSYSTEMS.governance.phase}
          </span>
          <div className="mt-0.5 text-sm font-semibold text-ink">
            ANDROMEDA GOVERNANCE — Human Authority, RBAC, Audit &amp; Emergency Shutdown
          </div>
        </div>
        <span className="font-mono text-[11px] text-research-blue">
          AI Mutation Prohibited
        </span>
      </button>

      {/* Dual Independent Poles + Controlled Core */}
      <div className="grid gap-px bg-hairline md:grid-cols-11">
        <button
          type="button"
          disabled={!interactive}
          onClick={() => interactive && setSelected("staticos")}
          className={`md:col-span-4 ${cardClass("staticos")}`}
        >
          <div className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            {SUBSYSTEMS.staticos.code} · {SUBSYSTEMS.staticos.phase}
          </div>
          <div className="mt-1 font-serif text-xl font-semibold text-ink">
            StaticOS
          </div>
          <div className="mt-0.5 text-xs text-ink-secondary">
            Human Intelligence Subsystem
          </div>
          <div className="mt-3 border-t border-hairline pt-2 font-mono text-[11px] text-ink-muted">
            Private State H(t) · Cognitive Memory · Genome
          </div>
        </button>

        {/* Controlled Exchange Channel */}
        <div className="flex flex-col items-center justify-center bg-canvas px-2 py-4 text-center md:col-span-3">
          <div className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            Controlled Protocol
          </div>
          <svg
            viewBox="0 0 120 28"
            className="my-2 h-6 w-28 text-ink-muted"
            aria-hidden="true"
          >
            <line
              x1="4"
              y1="14"
              x2="44"
              y2="14"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeDasharray="3 3"
            />
            <rect
              x="46"
              y="5"
              width="28"
              height="18"
              fill="none"
              stroke="#3B82F6"
              strokeWidth="1.25"
            />
            <line
              x1="76"
              y1="14"
              x2="116"
              y2="14"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeDasharray="3 3"
            />
          </svg>
          <button
            type="button"
            disabled={!interactive}
            onClick={() => interactive && setSelected("core")}
            className={`border px-3 py-1.5 text-xs font-medium transition ${
              selected === "core"
                ? "border-research-blue bg-research-blue/10 text-research-blue"
                : "border-hairline bg-surface text-ink hover:border-research-blue/60"
            }`}
          >
            Andromeda Core
          </button>
          <div className="mt-1.5 font-mono text-[10px] text-ink-muted">
            No Automatic State Merging
          </div>
        </div>

        <button
          type="button"
          disabled={!interactive}
          onClick={() => interactive && setSelected("metaphor")}
          className={`md:col-span-4 ${cardClass("metaphor")}`}
        >
          <div className="font-mono text-[10px] uppercase tracking-widest text-research-violet">
            {SUBSYSTEMS.metaphor.code} · {SUBSYSTEMS.metaphor.phase}
          </div>
          <div className="mt-1 font-serif text-xl font-semibold text-ink">
            Metaphor
          </div>
          <div className="mt-0.5 text-xs text-ink-secondary">
            Artificial Intelligence Subsystem
          </div>
          <div className="mt-3 border-t border-hairline pt-2 font-mono text-[11px] text-ink-muted">
            Isolated State A(t) · Adapters · Z3 Solver
          </div>
        </button>
      </div>

      {/* Selected Node Detail Strip */}
      {interactive && (
        <div className="grid gap-4 border-t border-hairline bg-canvas/70 p-5 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="font-mono text-[10px] uppercase tracking-widest text-research-blue">
              Selected Architecture Layer · {active.name}
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              {active.description}
            </p>
          </div>
          <div className="md:col-span-5">
            <div className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
              Architectural Guarantees
            </div>
            <ul className="mt-1.5 space-y-1 text-xs text-ink-secondary">
              {active.principles.map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 bg-research-blue" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
