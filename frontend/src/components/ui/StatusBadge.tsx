import React from "react";

export type ImplementationLabel =
  | "Not Started"
  | "Planned"
  | "In Development"
  | "Implemented"
  | "Verified"
  | "Blocked";

export function ImplementationBadge({ status }: { status: ImplementationLabel }) {
  const styles: Record<ImplementationLabel, string> = {
    Verified:
      "border-emerald-600/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    Implemented:
      "border-blue-600/35 bg-blue-500/10 text-blue-700 dark:text-blue-300",
    "In Development":
      "border-amber-600/35 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    Planned:
      "border-hairline bg-elevated text-ink-secondary",
    "Not Started":
      "border-hairline bg-transparent text-ink-muted",
    Blocked:
      "border-red-600/40 bg-red-500/10 text-red-700 dark:text-red-300",
  };

  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${styles[status]}`}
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
    ai: "border-research-violet/35 bg-research-violet/10 text-research-violet",
    core: "border-research-blue/35 bg-research-blue/10 text-research-blue",
    governance: "border-emerald-600/35 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    research: "border-hairline bg-elevated text-ink-secondary",
  };
  const labels: Record<typeof origin, string> = {
    human: "StaticOS · Human Origin",
    ai: "Metaphor · AI Origin",
    core: "Andromeda Core",
    governance: "Andromeda Governance",
    research: "Research Track",
  };
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${styles[origin]}`}
    >
      {labels[origin]}
    </span>
  );
}
