"use client";

import React, { useState } from "react";
import { ImplementationBadge } from "@/components/ui/StatusBadge";

interface PipelineStage {
  step: string;
  label: string;
  status: "Verified" | "Proposed";
  summary: string;
}

const STAGES: PipelineStage[] = [
  {
    step: "01",
    label: "Human Request",
    status: "Verified",
    summary:
      "Authenticated human submits a structured problem statement and optional StaticOS hypothesis commitment.",
  },
  {
    step: "02",
    label: "Intent Interpretation",
    status: "Proposed",
    summary:
      "Proposed semantic router classifying research vs. verification vs. tool tasks prior to planning.",
  },
  {
    step: "03",
    label: "Planner",
    status: "Proposed",
    summary:
      "Proposed decomposition engine splitting complex objectives into auditable sub-tasks.",
  },
  {
    step: "04",
    label: "Specialist Agents",
    status: "Proposed",
    summary:
      "Proposed Agent Factory spawning constrained, least-privilege specialist agents under Governance.",
  },
  {
    step: "05",
    label: "Tools & Symbolic Solver",
    status: "Verified",
    summary:
      "AST-safe Python (-I -S) sandbox and Z3 5.5 SMT solver execute formal checks with stripped secrets.",
  },
  {
    step: "06",
    label: "Results & Comparison",
    status: "Verified",
    summary:
      "Andromeda Core compares independent human & Metaphor positions, surfacing contradictions & discoveries.",
  },
  {
    step: "07",
    label: "Human Review",
    status: "Verified",
    summary:
      "Human authority approves, rejects, or promotes verified outputs via Governance approval gates.",
  },
];

export function AgentOrchestrationFlow() {
  const [selectedIdx, setSelectedIdx] = useState(4);
  const active = STAGES[selectedIdx];

  return (
    <div className="border border-hairline bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
        <div className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Agent Orchestration &amp; Execution Flow
        </div>
        <span className="font-mono text-[10px] text-alert-amber">
          Proposed stages are conceptual roadmap items
        </span>
      </div>

      <div className="grid gap-2 md:grid-cols-7">
        {STAGES.map((stage, idx) => {
          const isCurrent = idx === selectedIdx;
          return (
            <button
              key={stage.step}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`border p-3 text-left transition ${
                isCurrent
                  ? "border-bronze bg-elevated"
                  : stage.status === "Proposed"
                    ? "border-dashed border-alert-amber/50 bg-canvas hover:border-bronze"
                    : "border-hairline bg-canvas hover:border-signal-teal"
              }`}
            >
              <div className="font-mono text-[10px] text-ink-muted">
                {stage.step}
              </div>
              <div className="mt-1 text-xs font-medium text-ink">
                {stage.label}
              </div>
              <div
                className={`mt-2 font-mono text-[9px] uppercase ${
                  stage.status === "Verified"
                    ? "text-signal-teal"
                    : "text-alert-amber"
                }`}
              >
                {stage.status}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4 border-t border-hairline pt-4">
        <div className="max-w-2xl">
          <div className="font-mono text-[10px] uppercase tracking-widest text-bronze">
            Stage {active.step} · {active.label}
          </div>
          <p className="mt-1.5 text-sm text-ink-secondary">{active.summary}</p>
        </div>
        <ImplementationBadge status={active.status} />
      </div>
    </div>
  );
}
