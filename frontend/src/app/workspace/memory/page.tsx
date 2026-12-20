"use client";

import { usePlatformAuth } from "@/components/platform/AuthContext";
import { SpatialMemoryLayers } from "@/components/spatial/SpatialMemoryLayers";
import { CognitiveMemoryPanel } from "@/components/staticos/CognitiveMemoryPanel";

export default function WorkspaceMemoryPage() {
  const { token } = usePlatformAuth();
  return (
    <div className="space-y-8">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
          Memory Architecture &amp; Permissions
        </div>
        <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">
          Spatial Memory Layers
        </h1>
      </div>
      <SpatialMemoryLayers />
      <CognitiveMemoryPanel token={token} />
    </div>
  );
}
