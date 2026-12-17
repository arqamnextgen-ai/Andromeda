import React from "react";
import { ImplementationBadge, ImplementationLabel } from "./StatusBadge";

export function EmptyState({
  title,
  phase,
  status = "Planned",
  description,
  dependencies,
}: {
  title: string;
  phase?: string;
  status?: ImplementationLabel;
  description: string;
  dependencies?: string[];
}) {
  return (
    <div className="border border-hairline bg-surface p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
        <div>
          {phase && (
            <div className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              {phase}
            </div>
          )}
          <h2 className="mt-1 font-serif text-xl font-semibold text-ink">
            {title}
          </h2>
        </div>
        <ImplementationBadge status={status} />
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary">
        {description}
      </p>
      {dependencies && dependencies.length > 0 && (
        <div className="mt-5 border-t border-hairline pt-4">
          <div className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            Required Upstream Dependencies
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {dependencies.map((dep) => (
              <span
                key={dep}
                className="border border-hairline bg-elevated px-2.5 py-1 font-mono text-[11px] text-ink-secondary"
              >
                {dep}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
