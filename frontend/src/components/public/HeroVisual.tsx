import React from "react";

export function HeroVisual() {
  return (
    <div className="border border-hairline bg-surface p-6 md:p-8">
      <div className="flex items-center justify-between border-b border-hairline pb-3 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
        <span>Fig 1.1 · Symmetric-Independent Epistemic Architecture</span>
        <span>H(t) ∥ A(t) → U(t)</span>
      </div>

      <svg
        viewBox="0 0 540 310"
        className="mt-4 w-full"
        role="img"
        aria-label="Architectural diagram showing StaticOS human intelligence and Metaphor artificial intelligence interacting exclusively through Andromeda Core under Andromeda Governance."
      >
        {/* Subtle technical coordinate grid */}
        <defs>
          <pattern
            id="andromeda-grid"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.06"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="540" height="310" fill="url(#andromeda-grid)" />

        {/* Outer Governance Frame */}
        <rect
          x="18"
          y="16"
          width="504"
          height="278"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <text
          x="32"
          y="36"
          fill="currentColor"
          fillOpacity="0.55"
          fontSize="9"
          fontFamily="var(--font-mono)"
          letterSpacing="1.5"
        >
          ANDROMEDA GOVERNANCE · HUMAN AUTHORITY BOUNDARY
        </text>

        {/* Left Pole: StaticOS (Human Intelligence) */}
        <circle
          cx="140"
          cy="155"
          r="76"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.25"
        />
        <circle
          cx="140"
          cy="155"
          r="50"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <circle cx="140" cy="155" r="4" fill="currentColor" />
        <text
          x="140"
          y="108"
          textAnchor="middle"
          fill="currentColor"
          fontSize="11"
          fontWeight="600"
          fontFamily="var(--font-sans)"
        >
          StaticOS
        </text>
        <text
          x="140"
          y="123"
          textAnchor="middle"
          fill="currentColor"
          fillOpacity="0.6"
          fontSize="8.5"
          fontFamily="var(--font-mono)"
        >
          HUMAN STATE H(t)
        </text>
        <text
          x="140"
          y="214"
          textAnchor="middle"
          fill="currentColor"
          fillOpacity="0.55"
          fontSize="8"
          fontFamily="var(--font-mono)"
        >
          PRIVATE MEMORY · GENOME
        </text>

        {/* Right Pole: Metaphor (Artificial Intelligence) */}
        <circle
          cx="400"
          cy="155"
          r="76"
          fill="none"
          stroke="#1D4ED8"
          strokeOpacity="0.45"
          strokeWidth="1.25"
        />
        <circle
          cx="400"
          cy="155"
          r="50"
          fill="none"
          stroke="#6D28D9"
          strokeOpacity="0.28"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <circle cx="400" cy="155" r="4" fill="#1D4ED8" />
        <text
          x="400"
          y="108"
          textAnchor="middle"
          fill="currentColor"
          fontSize="11"
          fontWeight="600"
          fontFamily="var(--font-sans)"
        >
          Metaphor
        </text>
        <text
          x="400"
          y="123"
          textAnchor="middle"
          fill="#1D4ED8"
          fontSize="8.5"
          fontFamily="var(--font-mono)"
        >
          AI STATE A(t)
        </text>
        <text
          x="400"
          y="214"
          textAnchor="middle"
          fill="currentColor"
          fillOpacity="0.55"
          fontSize="8"
          fontFamily="var(--font-mono)"
        >
          ADAPTERS · Z3 SYMBOLIC
        </text>

        {/* Controlled Collaboration Nexus: Andromeda Core */}
        <line
          x1="216"
          y1="155"
          x2="242"
          y2="155"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1.25"
        />
        <line
          x1="298"
          y1="155"
          x2="324"
          y2="155"
          stroke="#1D4ED8"
          strokeOpacity="0.55"
          strokeWidth="1.25"
        />
        <rect
          x="242"
          y="125"
          width="56"
          height="60"
          fill="rgb(var(--bg-canvas))"
          stroke="#1D4ED8"
          strokeWidth="1.4"
        />
        <text
          x="270"
          y="151"
          textAnchor="middle"
          fill="currentColor"
          fontSize="9"
          fontWeight="600"
          fontFamily="var(--font-mono)"
        >
          CORE
        </text>
        <text
          x="270"
          y="165"
          textAnchor="middle"
          fill="#1D4ED8"
          fontSize="8"
          fontFamily="var(--font-mono)"
        >
          U(t)
        </text>

        {/* Footer Annotation */}
        <text
          x="270"
          y="278"
          textAnchor="middle"
          fill="currentColor"
          fillOpacity="0.55"
          fontSize="8.5"
          fontFamily="var(--font-mono)"
        >
          CONTROLLED EXCHANGE · PROVENANCE PRESERVED · NO AUTOMATIC MERGING
        </text>
      </svg>
    </div>
  );
}
