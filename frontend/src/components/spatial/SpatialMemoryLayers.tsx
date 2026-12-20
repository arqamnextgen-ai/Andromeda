"use client";

import React, { useState } from "react";
import { ImplementationBadge } from "@/components/ui/StatusBadge";

interface MemoryLayer {
  id: string;
  name: string;
  owner: string;
  status: "Verified" | "Proposed";
  permission: string;
  detail: string;
}

const MEMORY_LAYERS: MemoryLayer[] = [
  {
    id: "short-term",
    name: "Short-Term Context Buffer",
    owner: "Session / Core",
    status: "Proposed",
    permission: "Ephemeral session scope",
    detail: "Planned transient working window keeping active prompt context separate from persistent storage.",
  },
  {
    id: "episodic",
    name: "Episodic Records",
    owner: "StaticOS (Human)",
    status: "Verified",
    permission: "Owner-only · Optional Fernet encryption",
    detail: "Implemented in human_cognitive_memories for dated human observations, questions, and decision episodes.",
  },
  {
    id: "semantic",
    name: "Semantic Knowledge Graph",
    owner: "StaticOS (Human)",
    status: "Verified",
    permission: "Owner-only · Explicit Share",
    detail: "Implemented in knowledge_genome_nodes & edges with automated conceptual gap detection.",
  },
  {
    id: "long-term-shared",
    name: "Long-Term Shared Memory E(t)",
    owner: "Andromeda Core",
    status: "Verified",
    permission: "Governance Approval Gate Required",
    detail: "Verified shared KnowledgeObjects preserving immutable revisions, evidence links, and origin tags.",
  },
  {
    id: "ai-memory",
    name: "Artificial Memory A(t)",
    owner: "Metaphor (AI)",
    status: "Verified",
    permission: "Isolated from StaticOS Writes",
    detail: "Stores AI-derived patterns and symbolic lemmas tagged is_verified=false until reviewed.",
  },
  {
    id: "preferences",
    name: "User-Approved Preferences",
    owner: "StaticOS / Governance",
    status: "Proposed",
    permission: "Explicit Opt-In Consent",
    detail: "Planned structured store for user-approved interaction and formatting preferences.",
  },
  {
    id: "consolidation",
    name: "Retrieval & Consolidation",
    owner: "Vector / Graph Layer",
    status: "Proposed",
    permission: "Audited Read Scope",
    detail: "Planned Qdrant/Neo4j semantic retrieval and periodic memory consolidation workflows.",
  },
];

export function SpatialMemoryLayers() {
  const [activeId, setActiveId] = useState("long-term-shared");
  const active = MEMORY_LAYERS.find((l) => l.id === activeId) ?? MEMORY_LAYERS[3];

  return (
    <div className="grid gap-6 border border-hairline bg-surface p-6 lg:grid-cols-12">
      <div className="space-y-2 lg:col-span-7">
        <div className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Layered Memory Architecture · Permissions &amp; Isolation
        </div>
        <div className="mt-3 space-y-2">
          {MEMORY_LAYERS.map((layer, idx) => {
            const selected = layer.id === activeId;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setActiveId(layer.id)}
                className={`flex w-full items-center justify-between gap-3 border px-4 py-3 text-left transition ${
                  selected
                    ? "border-bronze bg-elevated"
                    : layer.status === "Proposed"
                      ? "border-dashed border-alert-amber/50 bg-canvas hover:border-bronze"
                      : "border-hairline bg-canvas hover:border-research-blue"
                }`}
                style={{
                  marginLeft: `${Math.min(idx * 4, 24)}px`,
                  width: `calc(100% - ${Math.min(idx * 4, 24)}px)`,
                }}
              >
                <div>
                  <div className="font-mono text-[10px] text-ink-muted">
                    LAYER 0{idx + 1} · {layer.owner}
                  </div>
                  <div className="text-sm font-medium text-ink">
                    {layer.name}
                  </div>
                </div>
                <ImplementationBadge status={layer.status} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-hairline pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-bronze">
            Selected Memory Layer
          </span>
          <ImplementationBadge status={active.status} />
        </div>
        <h3 className="mt-3 font-serif text-2xl font-semibold text-ink">
          {active.name}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
          {active.detail}
        </p>
        <div className="mt-5 border-t border-hairline pt-3 font-mono text-[11px]">
          <span className="text-ink-muted">Permission Boundary: </span>
          <span className="text-signal-teal">{active.permission}</span>
        </div>
      </div>
    </div>
  );
}
