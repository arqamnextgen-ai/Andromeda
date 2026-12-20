"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState } from "react";
import { usePlatformAuth } from "@/components/platform/AuthContext";
import { AndromedaMark } from "@/components/ui/AndromedaMark";
import { ConnectionStatusPill } from "@/components/ui/ConnectionStatusPill";

const WORKSPACE_LINKS = [
  { href: "/workspace/overview", label: "Overview" },
  { href: "/workspace/research", label: "Research" },
  { href: "/workspace/experiments", label: "Experiments" },
  { href: "/workspace/architecture", label: "Architecture" },
  { href: "/workspace/memory", label: "Memory" },
  { href: "/workspace/agents", label: "Agents (Proposed)" },
  { href: "/workspace/tools", label: "Tools & Sandbox" },
  { href: "/workspace/knowledge", label: "Knowledge" },
  { href: "/workspace/activity", label: "Activity" },
  { href: "/workspace/settings", label: "Settings" },
];

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, connectionState, connectionError, theme, toggleTheme, refreshTelemetry } =
    usePlatformAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div
      className={`${
        theme === "dark" ? "theme-dark" : "theme-light"
      } flex min-h-screen bg-canvas text-ink`}
    >
      <aside className="hidden w-64 shrink-0 border-r border-hairline bg-surface md:flex md:flex-col">
        <div className="border-b border-hairline px-5 py-4">
          <Link href="/">
            <AndromedaMark size={24} subtitle="Research Workspace" />
          </Link>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
          {WORKSPACE_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block border-l-2 px-3 py-2 text-[13px] transition ${
                  active
                    ? "border-bronze bg-elevated font-medium text-ink"
                    : "border-transparent text-ink-secondary hover:bg-elevated/50 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="pt-5">
            <div className="px-3 pb-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
              Subsystems &amp; Admin
            </div>
            <Link
              href="/platform/staticos"
              className="block px-3 py-1.5 text-xs text-ink-secondary hover:text-ink"
            >
              StaticOS Workspace ↗
            </Link>
            <Link
              href="/platform/metaphor"
              className="block px-3 py-1.5 text-xs text-ink-secondary hover:text-ink"
            >
              Metaphor Workspace ↗
            </Link>
            <Link
              href="/platform/core"
              className="block px-3 py-1.5 text-xs text-ink-secondary hover:text-ink"
            >
              Andromeda Core ↗
            </Link>
            <Link
              href="/platform/governance"
              className="block px-3 py-1.5 text-xs text-ink-secondary hover:text-ink"
            >
              Governance &amp; Audit ↗
            </Link>
          </div>
        </nav>

        <div className="border-t border-hairline px-5 py-3 text-[11px] text-ink-muted">
          <Link href="/" className="hover:text-ink">
            ← Public Research Site
          </Link>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="w-64 border-r border-hairline bg-surface p-4">
            <div className="mb-4 flex items-center justify-between border-b border-hairline pb-3">
              <span className="font-mono text-xs text-bronze">ANDROMEDA</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="font-mono text-xs text-ink-muted"
              >
                CLOSE
              </button>
            </div>
            <div className="space-y-1">
              {WORKSPACE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-2 py-2 text-sm text-ink"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <button
            type="button"
            aria-label="Close workspace navigation"
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-black/50"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-surface/95 px-5 py-3 backdrop-blur-sm lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="border border-hairline bg-elevated px-2.5 py-1 font-mono text-xs text-ink md:hidden"
            >
              NAV
            </button>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
              Workspace · {pathname.replace("/workspace/", "").replace("/workspace", "overview")}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ConnectionStatusPill state={connectionState} detail={connectionError} />
            <button
              type="button"
              onClick={() => refreshTelemetry()}
              className="border border-hairline bg-elevated px-2.5 py-1 font-mono text-[11px] text-ink-secondary hover:text-ink"
            >
              Sync
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="border border-hairline bg-elevated px-2.5 py-1 font-mono text-[11px] text-ink-secondary hover:text-ink"
            >
              {theme === "dark" ? "Scholarly Light" : "Research Dark"}
            </button>
            {user ? (
              <span className="border border-hairline bg-elevated px-2.5 py-1 font-mono text-[11px] text-ink">
                {user.username} ({user.role})
              </span>
            ) : (
              <Link
                href="/platform/governance"
                className="border border-bronze bg-bronze px-3 py-1 text-xs font-medium text-navy"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
