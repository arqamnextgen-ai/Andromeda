import React from "react";

export type ImplementationLabel =
  | "Not Started"
  | "Proposed"
  | "Planned"
  | "In Development"
  | "Implemented"
  | "Verified"
  | "Blocked";

export function ImplementationBadge({ status }: { status: ImplementationLabel }) {
  const styles: Record<ImplementationLabel, string> = {
    Verified: "border-signal-teal/45 bg-signal-teal/15 text-signal-teal",
    Implemented: "border-research-blue/45 bg-research-blue/15 text-research-blue",
    "In Development": "border-bronze/45 bg-bronze/15 text-bronze",
    Proposed: "border-alert-amber/50 bg-alert-amber/10 text-alert-amber",
    Planned: "border-hairline bg-elevated text-ink-secondary",
    "Not Started": "border-hairline bg-transparent text-ink-muted",
    Blocked: "border-error-red/50 bg-error-red/15 text-error-red",
  };

  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function OriginTag({
  origin,
}: {
  origin: "human" | "ai" | "core" | "governance" | "research";
}) {
  const styles: Record<typeof origin, string> = {
    human: "border-hairline bg-elevated text-ink-secondary",
    ai: "border-research-blue/40 bg-research-blue/10 text-research-blue",
    core: "border-bronze/40 bg-bronze/10 text-bronze",
    governance: "border-signal-teal/40 bg-signal-teal/10 text-signal-teal",
    research: "border-hairline bg-elevated text-ink-secondary",
  };
  const labels: Record<typeof origin, string> = {
    human: "StaticOS · Human",
    ai: "Metaphor · AI",
    core: "Andromeda Core",
    governance: "Governance",
    research: "Research Track",
  };
  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${styles[origin]}`}
    >
      {labels[origin]}
    </span>
  );
}
