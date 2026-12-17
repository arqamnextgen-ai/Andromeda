import React from "react";
import { PublicFooter } from "./PublicFooter";
import { PublicNav } from "./PublicNav";

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-light min-h-screen bg-canvas text-ink">
      <PublicNav />
      <main>{children}</main>
      <PublicFooter />
    </div>
  );
}
