import React from "react";
import { PlatformProvider } from "@/components/platform/AuthContext";
import { PlatformShell } from "@/components/platform/PlatformShell";

export default function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PlatformProvider>
      <PlatformShell>{children}</PlatformShell>
    </PlatformProvider>
  );
}
