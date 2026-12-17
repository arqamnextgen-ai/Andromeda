"use client";

import React from "react";
import { ConnectionState } from "@/lib/api";

export function ConnectionStatusPill({
  state,
  detail,
}: {
  state: ConnectionState;
  detail?: string | null;
}) {
  const meta: Record<
    ConnectionState,
    { label: string; dot: string; border: string }
  > = {
    connected: {
      label: "Connected",
      dot: "bg-emerald-500",
      border: "border-emerald-600/35 text-ink",
    },
    connecting: {
      label: "Connecting",
      dot: "bg-amber-400",
      border: "border-amber-500/35 text-ink-secondary",
    },
    disconnected: {
      label: "Disconnected",
      dot: "bg-red-500",
      border: "border-red-600/40 text-red-600 dark:text-red-300",
    },
    auth_required: {
      label: "Authentication Required",
      dot: "bg-blue-500",
      border: "border-research-blue/40 text-ink",
    },
    service_unavailable: {
      label: "Service Unavailable",
      dot: "bg-red-600",
      border: "border-red-600/60 text-red-600 dark:text-red-300",
    },
  };

  const current = meta[state];

  return (
    <div
      title={detail ?? current.label}
      className={`inline-flex items-center gap-2 rounded border bg-surface px-2.5 py-1 font-mono text-[11px] ${current.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
      <span>{current.label}</span>
    </div>
  );
}
