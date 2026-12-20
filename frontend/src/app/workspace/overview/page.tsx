"use client";

import Link from "next/link";
import React from "react";
import { usePlatformAuth } from "@/components/platform/AuthContext";
import { SpatialArchitectureMap } from "@/components/spatial/SpatialArchitectureMap";
import { EditorialMediaBanner } from "@/components/ui/EditorialMediaBanner";
import { ImplementationBadge } from "@/components/ui/StatusBadge";

export default function WorkspaceOverviewPage() {
  const { health, modules, connectionState } = usePlatformAuth();

  return (
    <div className="space-y-8">
      {/* Cinematic Observatory Feature Banner */}
      <EditorialMediaBanner
        src="/images/observatory-hero.jpg"
        alt="Astronomical observatory domes at twilight"
        figureLabel="Andromeda Research Environment"
        caption="Mixed spatial & empirical command environment connected to FastAPI."
        credit="ESO (CC BY 4.0)"
        heightClass="h-56 md:h-64"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze">
              Experience B · Research Workspace
            </div>
            <h1 className="font-display mt-1 text-3xl text-soft-white sm:text-4xl">
              Andromeda Research Environment
            </h1>
          </div>
          <div className="font-mono text-xs text-soft-white/90">
            {health
              ? `DB: ${health.database.toUpperCase()} · MODE: ${health.operational_mode.toUpperCase()}`
              : `STATUS: ${connectionState.toUpperCase()}`}
          </div>
        </div>
      </EditorialMediaBanner>

      {/* Interactive 3D Architecture Overview */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-ink">
            Architecture Components &amp; Flows
          </h2>
          <Link href="/workspace/architecture" className="font-mono text-xs text-research-blue hover:underline">
            Expand Explorer →
          </Link>
        </div>
        <SpatialArchitectureMap />
      </section>

      {/* Verified Subsystem Table */}
      <section>
        <h2 className="mb-3 font-serif text-xl font-semibold text-ink">
          Subsystem Implementation &amp; Verification
        </h2>
        <div className="overflow-x-auto border border-hairline bg-surface">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-hairline bg-elevated font-mono text-[10px] uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">Subsystem</th>
                <th className="px-4 py-3">Phase</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Dependencies</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {modules.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center font-mono text-ink-muted">
                    Backend connection unavailable.
                  </td>
                </tr>
              ) : (
                modules.map((m) => (
                  <tr key={m.key}>
                    <td className="px-4 py-3 font-semibold text-ink">{m.name}</td>
                    <td className="px-4 py-3 font-mono text-ink-secondary">{m.phase}</td>
                    <td className="px-4 py-3">
                      <ImplementationBadge
                        status={m.verification_status === "Verified" ? "Verified" : "Planned"}
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-ink-muted">
                      {m.dependencies.join(", ")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
