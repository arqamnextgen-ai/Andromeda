import { CollaborationWorkspacePanel } from "@/components/core/CollaborationWorkspacePanel";
import { DisagreementExplorerPanel } from "@/components/core/DisagreementExplorerPanel";

export default function WorkspaceActivityPage() {
  return (
    <div className="space-y-10">
      <CollaborationWorkspacePanel />
      <div className="border-t border-hairline pt-8">
        <DisagreementExplorerPanel />
      </div>
    </div>
  );
}
