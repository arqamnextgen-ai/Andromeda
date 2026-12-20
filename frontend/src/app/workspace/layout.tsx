import React from "react";
import { PlatformProvider } from "@/components/platform/AuthContext";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PlatformProvider>
      <WorkspaceShell>{children}</WorkspaceShell>
    </PlatformProvider>
  );
}
