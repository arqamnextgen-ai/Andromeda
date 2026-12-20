"use client";

import React, { useState } from "react";
import { ImplementationBadge } from "@/components/ui/StatusBadge";

type NodeStatus = "Verified" | "Implemented" | "Proposed";

interface ArchNode {
  id: string;
  label: string;
  layer: 0 | 1 | 2;
  status: NodeStatus;
  summary: string;
  connections: string[];
  guarantee: string;
}

const ARCH_NODES: ArchNode[] = [
  {
    id: "human-layer",
    label: "Human Interaction Layer",
    layer: 0,
    status: "Verified",
    summary:
      "Scholarly public website, /workspace research environment, and governance review interfaces.",
    connections: ["Andromeda Governance", "StaticOS", "Andromeda Core"],
    guarantee: "Human approval precedes external actions & knowledge promotion.",
  },
  {
    id: "governance",
    label: "Andromeda Governance",
    layer: 0,
    status: "Verified",
    summary:
      "RBAC, approval gates, append-only audit logs, model/revision rollback, and fail-closed emergency shutdown.",
    connections: ["Andromeda Core", "External Tools", "StaticOS", "Metaphor"],
    guarantee: "AI actors barred from human-only permissions.",
  },
  {
    id: "staticos",
    label: "StaticOS",
    layer: 1,
    status: "Verified",
    summary:
      "Human Intelligence Subsystem: Cognitive Memory, Knowledge Genome, Reasoning Mirror, calibration & privacy export.",
    connections: ["Andromeda Core", "Shared Memory"],
    guarantee: "Private H(t) state isolated from automated AI writes.",
  },
  {
    id: "core",
    label: "Andromeda Core",
    layer: 1,
    status: "Verified",
    summary:
      "Dual representation, cross-intelligence translation, disagreement detection, joint discovery & Z3 verification.",
    connections: ["StaticOS", "Metaphor", "Shared Memory", "Research Engine"],
    guarantee: "No automatic merging of human and artificial states.",
  },
  {
    id: "metaphor",
    label: "Metaphor",
    layer: 1,
    status: "Verified",
    summary:
      "Artificial Intelligence Subsystem: provider-agnostic adapters (stub default), Z3 SMT solver, isolated AI memory.",
    connections: ["Andromeda Core", "Agent Factory"],
    guarantee: "Adaptations require human Governance approval.",
  },
  {
    id: "memory",
    label: "Shared Memory & Context",
    layer: 2,
    status: "Verified",
    summary:
      "Authorised KnowledgeObject E(t) partitions with immutable KnowledgeRevision lineage and provenance evidence links.",
    connections: ["Andromeda Core", "StaticOS", "Research Engine"],
    guarantee: "Origin preserved on every record (human, AI, verified shared).",
  },
  {
    id: "research",
    label: "Research Engine",
    layer: 2,
    status: "Verified",
    summary:
      "AGI benchmark registry, theoretical ASI simulations (simulation_only=true), and Experiment 001 4-arm protocol.",
    connections: ["Andromeda Core", "Shared Memory"],
    guarantee: "Zero fabricated results; empirical status tracked honestly.",
  },
  {
    id: "agent-factory",
    label: "Agent Factory",
    layer: 2,
    status: "Proposed",
    summary:
      "Conceptual multi-agent planner and specialist spawning architecture awaiting Phase 9+ implementation.",
    connections: ["Metaphor", "Automation", "External Tools"],
    guarantee: "Proposed architecture only — not yet operational.",
  },
  {
    id: "automation",
    label: "Automation",
    layer: 2,
    status: "Proposed",
    summary:
      "Planned workflow automation layer strictly constrained by human approval gates and auditability.",
    connections: ["Agent Factory", "Andromeda Governance"],
    guarantee: "Proposed architecture only — not yet operational.",
  },
  {
    id: "multimodal",
    label: "Multimodal Interfaces",
    layer: 0,
    status: "Proposed",
    summary:
      "Planned audio, vision, and spatial document understanding interfaces connected via provider adapters.",
    connections: ["Human Interaction Layer", "Metaphor"],
    guarantee: "Proposed architecture only — not yet operational.",
  },
  {
    id: "tools",
    label: "External Tools",
    layer: 2,
    status: "Proposed",
    summary:
      "Expanded connector layer beyond the currently verified AST-safe Python (-I -S) math sandbox.",
    connections: ["Andromeda Governance", "Agent Factory"],
    guarantee: "Currently only isolated AST-safe sandbox is verified.",
  },
];

export function SpatialArchitectureMap({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string>("core");
  const [tiltX, setTiltX] = useState<number>(18);
  const [rotateY, setRotateY] = useState<number>(-10);
  const [explode, setExplode] = useState<number>(28);

  const selected = ARCH_NODES.find((n) => n.id === selectedId) ?? ARCH_NODES[3];
  const layers: { index: 0 | 1 | 2; title: string }[] = [
    { index: 0, title: "Plane 01 · Authority & Human Interface" },
    { index: 1, title: "Plane 02 · Dual Intelligence & Core" },
    { index: 2, title: "Plane 03 · Memory, Research & Proposed Extensions" },
  ];

  return (
    <div className="border border-hairline bg-navy text-soft-white">
      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5 font-mono text-[11px]">
        <div className="flex items-center gap-3">
          <span className="text-bronze">SPATIAL ARCHITECTURE EXPLORER</span>
          <span className="hidden text-steel sm:inline">
            · Interactive 3D-Projected Layers
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[10px] text-steel">
          <label className="flex items-center gap-2">
            TILT
            <input
              type="range"
              min={0}
              max={38}
              value={tiltX}
              onChange={(e) => setTiltX(Number(e.target.value))}
              className="w-16 accent-[#A88D63]"
            />
          </label>
          <label className="flex items-center gap-2">
            ROTATE
            <input
              type="range"
              min={-28}
              max={28}
              value={rotateY}
              onChange={(e) => setRotateY(Number(e.target.value))}
              className="w-16 accent-[#A88D63]"
            />
          </label>
          <label className="flex items-center gap-2">
            DEPTH
            <input
              type="range"
              min={0}
              max={48}
              value={explode}
              onChange={(e) => setExplode(Number(e.target.value))}
              className="w-16 accent-[#A88D63]"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setTiltX(18);
              setRotateY(-10);
              setExplode(28);
            }}
            className="border border-white/15 px-2 py-0.5 text-soft-white hover:border-bronze"
          >
            Reset
          </button>
        </div>
      </div>

      <div className={`grid ${compact ? "" : "lg:grid-cols-12"}`}>
        {/* 3D Spatial Viewport */}
        <div
          className={`spatial-stage overflow-x-auto px-5 py-10 md:px-10 ${
            compact ? "" : "lg:col-span-8"
          }`}
        >
          <div
            className="spatial-plane mx-auto max-w-3xl space-y-5"
            style={{
              transform: `rotateX(${tiltX}deg) rotateY(${rotateY}deg)`,
            }}
          >
            {layers.map((layer) => {
              const items = ARCH_NODES.filter((n) => n.layer === layer.index);
              const zOffset = (1 - layer.index) * explode;
              return (
                <div
                  key={layer.index}
                  className="border border-white/15 bg-white/[0.03] p-4"
                  style={{ transform: `translateZ(${zOffset}px)` }}
                >
                  <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-steel">
                    <span>{layer.title}</span>
                    <span>Z={zOffset >= 0 ? `+${zOffset}` : zOffset}</span>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((node) => {
                      const active = node.id === selectedId;
                      const isProposed = node.status === "Proposed";
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => setSelectedId(node.id)}
                          className={`border p-3 text-left transition focus:outline-none focus:ring-1 focus:ring-bronze ${
                            active
                              ? "border-bronze bg-bronze/15"
                              : isProposed
                                ? "border-dashed border-alert-amber/50 bg-black/20 hover:border-alert-amber"
                                : "border-white/20 bg-navy/80 hover:border-signal-teal"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[9px] uppercase tracking-wider text-steel">
                              {isProposed ? "Proposed" : "Verified"}
                            </span>
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isProposed ? "bg-alert-amber" : "bg-signal-teal"
                              }`}
                            />
                          </div>
                          <div className="mt-1.5 text-xs font-medium text-soft-white">
                            {node.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Node Inspector */}
        <aside
          className={`border-t border-white/10 bg-[#0c1422] p-6 ${
            compact ? "" : "lg:col-span-4 lg:border-l lg:border-t-0"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-steel">
              Component Inspector
            </span>
            <ImplementationBadge status={selected.status} />
          </div>
          <h3 className="mt-3 font-serif text-2xl font-semibold text-soft-white">
            {selected.label}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-soft-white/80">
            {selected.summary}
          </p>

          <div className="mt-5 border-t border-white/10 pt-4">
            <div className="font-mono text-[10px] uppercase tracking-widest text-bronze">
              Connected Flows
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {selected.connections.map((c) => (
                <span
                  key={c}
                  className="border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-steel"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 border-t border-white/10 pt-4">
            <div className="font-mono text-[10px] uppercase tracking-widest text-steel">
              Verification / Invariant
            </div>
            <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-signal-teal">
              {selected.guarantee}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
