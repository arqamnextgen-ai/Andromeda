import { AgiResearchPanel } from "@/components/research/AgiResearchPanel";
import { AsiResearchPanel } from "@/components/research/AsiResearchPanel";

export default function WorkspaceResearchPage() {
  return (
    <div className="space-y-10">
      <AgiResearchPanel />
      <div className="border-t border-hairline pt-8">
        <AsiResearchPanel />
      </div>
    </div>
  );
}
