"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { andromedaApi, GovernanceStatus, ModuleStatus, ResearchSummary } from "@/lib/api";
import { ArchitectureDiagram } from "@/components/ui/ArchitectureDiagram";
import {
  ImplementationBadge,
  ImplementationLabel,
} from "@/components/ui/StatusBadge";
import { usePlatformAuth } from "./AuthContext";

function mapModuleStatus(mod: ModuleStatus): ImplementationLabel {
  if (mod.status === "implemented" && mod.verification_status === "Verified") {
    return "Verified";
  }
  if (mod.status === "implemented") return "Implemented";
  if (mod.status === "foundation_only") return "In Development";
  return "Planned";
}

export function ResearchOverviewPanel() {
  const { token, user, health, modules, connectionState } = usePlatformAuth();
  const [govStatus, setGovStatus] = useState<GovernanceStatus | null>(null);
  const [humanCount, setHumanCount] = useState<number | null>(null);
  const [aiCount, setAiCount] = useState<number | null>(null);
  const [researchSummary, setResearchSummary] = useState<ResearchSummary | null>(null);

  useEffect(() => {
    if (!token) {
      setGovStatus(null);
      setHumanCount(null);
      setAiCount(null);
      setResearchSummary(null);
      return;
    }
    let active = true;
    (async () => {
      try {
        const g = await andromedaApi.getGovernanceStatus(token);
        if (active) setGovStatus(g);
      } catch {
        // Ignore if role lacks read permission or shutdown active
      }
      try {
        const [r, ai, rs] = await Promise.all([
          andromedaApi.listReasoning(token),
          andromedaApi.listAIReasoning(token),
          andromedaApi.getResearchSummary(token),
        ]);
        if (active) {
          setHumanCount(r.length);
          setAiCount(ai.length);
          setResearchSummary(rs);
        }
      } catch {
        // Ignore if role lacks permission or shutdown active
      }
    })();
    return () => {
      active = false;
    };
  }, [token]);

  const backendLabel =
    connectionState === "disconnected"
      ? "Backend connection unavailable."
      : health
        ? `Connected (${health.environment})`
        : "Connecting...";

  const dbLabel = health ? health.database.toUpperCase() : "Unavailable";
  const authLabel = user
    ? `${user.username} (${user.role})`
    : "Authentication Required";
  const govLabel = health
    ? health.operational_mode.replace("_", " ").toUpperCase()
    : "Unavailable";
  const researchLabel =
    health?.research_environment ?? "Unavailable";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-hairline pb-5">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-research-blue">
          ANDROMEDA COMMAND CENTRE
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          Research Overview
        </h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Monitor the architecture, subsystem implementation, research activity,
          and governance posture of Project Andromeda.
        </p>
      </div>

      {/* A. System Status */}
      <section aria-labelledby="system-status-heading">
        <h2
          id="system-status-heading"
          className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted"
        >
          A. System Status
        </h2>
        <div className="mt-3 grid gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Backend Connectivity", value: backendLabel },
            { label: "Database Connectivity", value: dbLabel },
            { label: "Authentication Status", value: authLabel },
            { label: "Governance Status", value: govLabel },
            { label: "Research Environment", value: researchLabel },
          ].map((item) => (
            <div key={item.label} className="bg-surface p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                {item.label}
              </div>
              <div className="mt-1.5 font-mono text-xs font-medium text-ink">
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* B. Architecture Overview */}
      <section aria-labelledby="arch-overview-heading">
        <h2
          id="arch-overview-heading"
          className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted"
        >
          B. Architecture Overview
        </h2>
        <div className="mt-3">
          <ArchitectureDiagram interactive />
        </div>
      </section>

      {/* C. Subsystem Implementation Matrix */}
      <section aria-labelledby="matrix-heading">
        <div className="flex items-center justify-between">
          <h2
            id="matrix-heading"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted"
          >
            C. Subsystem Implementation Matrix
          </h2>
          <span className="font-mono text-[10px] text-ink-muted">
            SOURCE: /api/v1/architecture/modules
          </span>
        </div>

        <div className="mt-3 overflow-x-auto border border-hairline bg-surface">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-hairline bg-elevated font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3">Subsystem</th>
                <th className="px-4 py-3">Component</th>
                <th className="px-4 py-3">Implementation Status</th>
                <th className="px-4 py-3">Verification Status</th>
                <th className="px-4 py-3">Dependencies</th>
                <th className="px-4 py-3">Last Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {modules.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-6 text-center font-mono text-ink-muted"
                  >
                    Backend connection unavailable.
                  </td>
                </tr>
              ) : (
                modules.map((mod) => (
                  <tr key={mod.key} className="hover:bg-elevated/40">
                    <td className="px-4 py-3.5 font-semibold text-ink">
                      {mod.name}
                      <div className="mt-0.5 font-mono text-[10px] font-normal text-ink-muted">
                        {mod.phase}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-ink-secondary">
                      {mod.subsystem_role}
                    </td>
                    <td className="px-4 py-3.5">
                      <ImplementationBadge status={mapModuleStatus(mod)} />
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-ink-secondary">
                      {mod.verification_status}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-ink-muted">
                      {mod.dependencies.length > 0
                        ? mod.dependencies.join(", ")
                        : "—"}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 font-mono text-[11px] text-ink-muted">
                      {mod.last_updated}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* D. Research Activity & E. Governance Posture */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="activity-heading"
          className="border border-hairline bg-surface p-5 lg:col-span-6"
        >
          <h2
            id="activity-heading"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted"
          >
            D. Research Activity
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-px border border-hairline bg-hairline">
            <div className="bg-canvas p-3.5">
              <div className="font-mono text-[10px] text-ink-muted">
                REGISTERED EXPERIMENTS
              </div>
              <div className="tabular-nums mt-1 font-mono text-lg font-semibold text-ink">
                {researchSummary ? researchSummary.total_experiments : "Auth req."}
              </div>
            </div>
            <div className="bg-canvas p-3.5">
              <div className="font-mono text-[10px] text-ink-muted">
                EXECUTED RUNS
              </div>
              <div className="tabular-nums mt-1 font-mono text-lg font-semibold text-ink">
                {researchSummary ? researchSummary.total_runs : "Auth req."}
              </div>
            </div>
            <div className="bg-canvas p-3.5">
              <div className="font-mono text-[10px] text-ink-muted">
                HUMAN HYPOTHESES (StaticOS)
              </div>
              <div className="tabular-nums mt-1 font-mono text-lg font-semibold text-ink">
                {humanCount !== null ? humanCount : "Auth req."}
              </div>
            </div>
            <div className="bg-canvas p-3.5">
              <div className="font-mono text-[10px] text-ink-muted">
                AI ANALYSES (Metaphor)
              </div>
              <div className="tabular-nums mt-1 font-mono text-lg font-semibold text-ink">
                {aiCount !== null ? aiCount : "Auth req."}
              </div>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink-secondary">
            AGI benchmarks and theoretical ASI simulations are active in Phase 6.
            Experiment 001 (4-arm Dual Intelligence Scientific Discovery) is
            scheduled for Phase 7.
          </p>
        </section>

        <section
          aria-labelledby="governance-posture-heading"
          className="border border-hairline bg-surface p-5 lg:col-span-6"
        >
          <div className="flex items-center justify-between">
            <h2
              id="governance-posture-heading"
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted"
            >
              E. Governance Posture
            </h2>
            <Link
              href="/platform/governance"
              className="font-mono text-[11px] text-research-blue hover:underline"
            >
              Open Console →
            </Link>
          </div>
          <dl className="mt-4 divide-y divide-hairline border-t border-hairline text-xs">
            {[
              {
                k: "Human Approval Enforcement",
                v: govStatus
                  ? `Active (${govStatus.pending_approvals} pending)`
                  : "Enforced server-side (Phase 1 Verified)",
              },
              {
                k: "Permission Boundaries",
                v: "AI actors barred from governance & promotion permissions",
              },
              {
                k: "Memory Separation",
                v: "StaticOS and Metaphor maintain isolated schemas",
              },
              {
                k: "Auditability",
                v: govStatus
                  ? `${govStatus.total_audit_events} append-only audit event(s)`
                  : "Append-only audit trail active",
              },
              {
                k: "External Action Restrictions",
                v: "Fail-closed Emergency Shutdown verified; sandboxed code runner scheduled Phase 5/8",
              },
            ].map((row) => (
              <div
                key={row.k}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <dt className="font-medium text-ink">{row.k}</dt>
                <dd className="font-mono text-[11px] text-ink-secondary">
                  {row.v}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
