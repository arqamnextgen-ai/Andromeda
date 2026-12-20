import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { SpatialArchitectureMap } from "@/components/spatial/SpatialArchitectureMap";
import { SpatialMemoryLayers } from "@/components/spatial/SpatialMemoryLayers";

export default function ArchitecturePage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
          System Architecture Explorer
        </div>
        <h1 className="font-display mt-3 text-4xl text-ink sm:text-5xl">
          Unified Intelligence Architecture
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-secondary">
          Interactive 3D-projected representation of Project Andromeda. Verified
          modules pass automated pytest verification; Proposed components
          represent conceptual roadmap extensions.
        </p>

        <div className="mt-10">
          <SpatialArchitectureMap />
        </div>

        <div className="mt-12">
          <h2 className="mb-4 font-serif text-2xl font-semibold text-ink">
            Memory Permissions &amp; Isolation Layers
          </h2>
          <SpatialMemoryLayers />
        </div>
      </div>
    </PublicShell>
  );
}
