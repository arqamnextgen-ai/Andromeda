import React from "react";

export function AndromedaMark({
  showWordmark = true,
  subtitle,
  size = 28,
}: {
  showWordmark?: boolean;
  subtitle?: string;
  size?: number;
}) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer Governance Horizon */}
        <circle
          cx="18"
          cy="18"
          r="16.25"
          stroke="currentColor"
          strokeOpacity="0.28"
          strokeWidth="1.25"
        />
        {/* Left Independent Epistemic Pole — StaticOS */}
        <path
          d="M14.5 9.5A8.5 8.5 0 0 0 14.5 26.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        {/* Right Independent Epistemic Pole — Metaphor */}
        <path
          d="M21.5 9.5A8.5 8.5 0 0 1 21.5 26.5"
          stroke="#3B82F6"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        {/* Controlled Collaboration Nexus — Andromeda Core */}
        <line
          x1="12"
          y1="18"
          x2="24"
          y2="18"
          stroke="currentColor"
          strokeOpacity="0.4"
          strokeWidth="1.1"
          strokeDasharray="2 2"
        />
        <circle cx="18" cy="18" r="2.25" fill="currentColor" />
      </svg>

      {showWordmark && (
        <div className="leading-none">
          <div className="font-sans text-xs font-semibold tracking-[0.22em] text-ink">
            ANDROMEDA
          </div>
          {subtitle && (
            <div className="mt-1 font-mono text-[10px] tracking-wider text-ink-muted">
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
