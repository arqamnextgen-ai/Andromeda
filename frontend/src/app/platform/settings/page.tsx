"use client";

import { usePlatformAuth } from "@/components/platform/AuthContext";
import { ConnectionStatusPill } from "@/components/ui/ConnectionStatusPill";
import { andromedaApi } from "@/lib/api";

export default function PlatformSettingsPage() {
  const { health, connectionState, connectionError, theme, toggleTheme, refreshTelemetry } =
    usePlatformAuth();

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
          WORKSTATION CONFIGURATION
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          System Settings
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Inspect backend transport configuration, health state, and
          workstation appearance theme.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="border border-hairline bg-surface p-5 text-xs">
          <h2 className="text-sm font-semibold text-ink">
            Backend Transport &amp; Connectivity
          </h2>
          <dl className="mt-4 space-y-3">
            <div className="flex items-center justify-between border-b border-hairline pb-2">
              <dt className="text-ink-muted">Connection State</dt>
              <dd>
                <ConnectionStatusPill
                  state={connectionState}
                  detail={connectionError}
                />
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-hairline pb-2">
              <dt className="text-ink-muted">API Transport</dt>
              <dd className="font-mono text-ink">{andromedaApi.apiBase}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-hairline pb-2">
              <dt className="text-ink-muted">Backend Environment</dt>
              <dd className="font-mono text-ink">
                {health?.environment ?? "Unavailable"}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-ink-muted">Database Status</dt>
              <dd className="font-mono text-ink">
                {health?.database ?? "Unavailable"}
              </dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => refreshTelemetry()}
            className="mt-4 border border-hairline bg-elevated px-3 py-1.5 font-mono text-[11px] text-ink hover:border-research-blue"
          >
            Re-verify Connection
          </button>
        </div>

        <div className="border border-hairline bg-surface p-5 text-xs">
          <h2 className="text-sm font-semibold text-ink">
            Research Workstation Theme
          </h2>
          <p className="mt-2 text-ink-secondary">
            Current theme:{" "}
            <strong className="font-mono text-ink">
              {theme === "dark"
                ? "Dark Research Environment"
                : "Light Institutional"}
            </strong>
          </p>
          <button
            type="button"
            onClick={toggleTheme}
            className="mt-4 border border-research-blue bg-research-blue px-4 py-2 text-xs font-medium text-white hover:opacity-90"
          >
            Switch to {theme === "dark" ? "Light Institutional" : "Dark Research"} Theme
          </button>
        </div>
      </div>
    </div>
  );
}
