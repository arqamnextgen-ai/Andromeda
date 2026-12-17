"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState } from "react";
import { AndromedaMark } from "@/components/ui/AndromedaMark";
import { ConnectionStatusPill } from "@/components/ui/ConnectionStatusPill";
import { usePlatformAuth } from "./AuthContext";

interface NavItem {
  href: string;
  label: string;
  moduleKey?: string;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    heading: "OVERVIEW",
    items: [{ href: "/platform/overview", label: "Research Overview" }],
  },
  {
    heading: "INTELLIGENCE SYSTEMS",
    items: [
      { href: "/platform/staticos", label: "StaticOS Workspace", moduleKey: "staticos" },
      { href: "/platform/metaphor", label: "Metaphor Workspace", moduleKey: "metaphor" },
      { href: "/platform/core", label: "Unified Intelligence Core", moduleKey: "andromeda_core" },
    ],
  },
  {
    heading: "KNOWLEDGE",
    items: [
      { href: "/platform/knowledge-genome", label: "Knowledge Genome", moduleKey: "staticos" },
      { href: "/platform/cognitive-memory", label: "Cognitive Memory", moduleKey: "staticos" },
    ],
  },
  {
    heading: "REASONING",
    items: [
      { href: "/platform/collaborative-reasoning", label: "Collaborative Reasoning" },
      { href: "/platform/disagreement", label: "Disagreement Explorer" },
    ],
  },
  {
    heading: "RESEARCH",
    items: [
      { href: "/platform/scientific-discovery", label: "Scientific Discovery" },
      { href: "/platform/agi-research", label: "AGI Research" },
      { href: "/platform/asi-research", label: "ASI Research" },
      { href: "/platform/experiments", label: "Experiment Laboratory" },
    ],
  },
  {
    heading: "GOVERNANCE",
    items: [
      { href: "/platform/governance", label: "Governance & Security", moduleKey: "governance" },
      { href: "/platform/governance?tab=audit", label: "Audit Logs", moduleKey: "governance" },
      { href: "/platform/settings", label: "System Settings" },
    ],
  },
];

function NavIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={active ? "text-research-blue" : "text-ink-muted"}
    >
      <rect
        x="2.5"
        y="2.5"
        width="11"
        height="11"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <circle
        cx="8"
        cy="8"
        r="1.75"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.1"
      />
    </svg>
  );
}

export function PlatformShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    user,
    modules,
    connectionState,
    connectionError,
    theme,
    toggleTheme,
    logout,
    refreshTelemetry,
  } = usePlatformAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const moduleMap = new Map(modules.map((m) => [m.key, m]));

  // Derive breadcrumb from NAV_GROUPS
  let currentGroup = "OVERVIEW";
  let currentTitle = "Research Overview";
  for (const g of NAV_GROUPS) {
    for (const item of g.items) {
      const cleanHref = item.href.split("?")[0];
      if (pathname === cleanHref) {
        currentGroup = g.heading;
        currentTitle = item.label;
      }
    }
  }

  function renderSidebarContent(isMobile = false) {
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-hairline px-4 py-4">
          {(!collapsed || isMobile) && (
            <Link href="/" className="focus:outline-none">
              <AndromedaMark size={24} subtitle="Research Platform" />
            </Link>
          )}
          {!isMobile && (
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="border border-hairline bg-elevated px-2 py-1 font-mono text-[10px] text-ink-muted hover:text-ink"
            >
              {collapsed ? "»" : "«"}
            </button>
          )}
        </div>

        <nav
          aria-label="Research Platform Navigation"
          className="flex-1 space-y-5 overflow-y-auto px-3 py-5"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.heading}>
              {(!collapsed || isMobile) && (
                <div className="px-2.5 pb-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                  {group.heading}
                </div>
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const cleanHref = item.href.split("?")[0];
                  const active = pathname === cleanHref && !item.href.includes("?");
                  const mod = item.moduleKey ? moduleMap.get(item.moduleKey) : undefined;
                  const verified = mod?.verification_status === "Verified";

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        title={collapsed && !isMobile ? item.label : undefined}
                        className={`flex items-center justify-between border-l-2 px-2.5 py-2 text-[13px] transition ${
                          active
                            ? "border-research-blue bg-elevated font-medium text-ink"
                            : "border-transparent text-ink-secondary hover:bg-elevated/60 hover:text-ink"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <NavIcon active={active} />
                          {(!collapsed || isMobile) && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </span>
                        {(!collapsed || isMobile) && (
                          <span
                            title={
                              verified
                                ? "Backend module verified"
                                : "Scheduled for later phase"
                            }
                            className={`ml-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                              verified ? "bg-emerald-500" : "bg-ink-muted/35"
                            }`}
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {(!collapsed || isMobile) && (
          <div className="border-t border-hairline px-4 py-3 text-[11px] text-ink-muted">
            <Link href="/" className="hover:text-ink">
              ← Institutional Website
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`${
        theme === "dark" ? "theme-dark" : "theme-light"
      } flex min-h-screen bg-canvas text-ink`}
    >
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-hairline bg-surface transition-all md:block ${
          collapsed ? "w-16" : "w-68 lg:w-72"
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="w-72 border-r border-hairline bg-surface">
            {renderSidebarContent(true)}
          </div>
          <button
            type="button"
            aria-label="Close navigation drawer"
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-black/50"
          />
        </div>
      )}

      {/* Main Content */}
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
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                Platform
              </span>
              <span className="text-ink-muted">/</span>
              <span className="hidden font-mono text-[10px] uppercase tracking-widest text-ink-muted sm:inline">
                {currentGroup}
              </span>
              <span className="hidden text-ink-muted sm:inline">/</span>
              <span className="font-medium text-ink">{currentTitle}</span>
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ConnectionStatusPill
              state={connectionState}
              detail={connectionError}
            />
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
              {theme === "dark" ? "Light Theme" : "Dark Theme"}
            </button>

            {user ? (
              <div className="flex items-center gap-2 border border-hairline bg-elevated px-2.5 py-1 text-xs">
                <span className="font-medium text-ink">{user.username}</span>
                <span className="font-mono text-[10px] text-research-blue">
                  {user.role}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="ml-1 font-mono text-[10px] text-ink-muted hover:text-ink"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                href="/platform/governance"
                className="border border-research-blue bg-research-blue px-3 py-1 text-xs font-medium text-white hover:opacity-90"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8">
          {connectionState === "disconnected" && (
            <div className="mb-6 border border-red-600/40 bg-red-500/10 p-4 text-xs text-red-600 dark:text-red-300">
              <strong>Backend connection unavailable.</strong>{" "}
              {connectionError ?? "Unable to reach /api/v1/health."} Verify
              Uvicorn is running on port 8000 and click <em>Sync</em>.
            </div>
          )}
          {connectionState === "service_unavailable" && (
            <div className="mb-6 border border-red-600/60 bg-red-500/15 p-4 text-xs text-red-600 dark:text-red-200">
              <strong>Emergency Shutdown Active.</strong> Non-governance
              subsystems are locked by human governance authority. Visit{" "}
              <Link href="/platform/governance" className="underline">
                Governance &amp; Security
              </Link>{" "}
              to inspect logs or recover.
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
