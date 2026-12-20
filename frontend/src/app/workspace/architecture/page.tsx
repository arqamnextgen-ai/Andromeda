import { AgentOrchestrationFlow } from "@/components/spatial/AgentOrchestrationFlow";
import { SpatialArchitectureMap } from "@/components/spatial/SpatialArchitectureMap";

export default function WorkspaceArchitecturePage() {
  return (
    <div className="space-y-8">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
          Experience C · System Architecture Explorer
        </div>
        <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">
          3D Architecture &amp; Dependency Explorer
        </h1>
      </div>
      <SpatialArchitectureMap />
      <AgentOrchestrationFlow />
    </div>
  );
}
