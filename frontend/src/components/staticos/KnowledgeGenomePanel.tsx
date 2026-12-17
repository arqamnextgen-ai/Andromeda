"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { andromedaApi, GenomeEdge, GenomeGapReport, GenomeNode } from "@/lib/api";

export function KnowledgeGenomePanel({ token }: { token: string | null }) {
  const [nodes, setNodes] = useState<GenomeNode[]>([]);
  const [edges, setEdges] = useState<GenomeEdge[]>([]);
  const [gaps, setGaps] = useState<GenomeGapReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [label, setLabel] = useState("");
  const [domain, setDomain] = useState("general");
  const [nodeType, setNodeType] = useState<GenomeNode["node_type"]>("concept");
  const [definition, setDefinition] = useState("");
  const [evidenceRaw, setEvidenceRaw] = useState("");
  const [confidence, setConfidence] = useState(0.75);

  const [sourceId, setSourceId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [relationType, setRelationType] =
    useState<GenomeEdge["relation_type"]>("supports");
  const [rationale, setRationale] = useState("");

  const loadGenome = useCallback(async () => {
    if (!token) return;
    try {
      const [graph, gapReport] = await Promise.all([
        andromedaApi.getGenomeGraph(token),
        andromedaApi.getGenomeGaps(token),
      ]);
      setNodes(graph.nodes);
      setEdges(graph.edges);
      setGaps(gapReport);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load Knowledge Genome.");
    }
  }, [token]);

  useEffect(() => {
    loadGenome();
  }, [loadGenome]);

  if (!token) {
    return (
      <div className="border border-hairline bg-surface p-6 text-xs text-ink-secondary">
        Authenticate in <strong className="text-ink">Governance and Security</strong>{" "}
        to build your Knowledge Genome concept graph and inspect structural gaps.
      </div>
    );
  }

  async function handleAddNode(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      await andromedaApi.createGenomeNode(token, {
        label,
        domain,
        node_type: nodeType,
        definition,
        evidence_refs: evidenceRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        confidence,
      });
      setLabel("");
      setDefinition("");
      setEvidenceRaw("");
      await loadGenome();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add node.");
    }
  }

  async function handleAddEdge(e: FormEvent) {
    e.preventDefault();
    if (!token || !sourceId || !targetId) return;
    try {
      await andromedaApi.createGenomeEdge(token, {
        source_node_id: sourceId,
        target_node_id: targetId,
        relation_type: relationType,
        strength: 0.85,
        rationale,
      });
      setRationale("");
      await loadGenome();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add edge.");
    }
  }

  // Deterministic circular SVG layout for honest graph visualization
  const svgWidth = 520;
  const svgHeight = 280;
  const cx = svgWidth / 2;
  const cy = svgHeight / 2;
  const radius = Math.min(cx, cy) - 48;
  const coords = new Map<string, { x: number; y: number }>();
  nodes.forEach((n, idx) => {
    const angle = (2 * Math.PI * idx) / Math.max(nodes.length, 1) - Math.PI / 2;
    coords.set(n.id, {
      x: cx + (nodes.length === 1 ? 0 : radius * Math.cos(angle)),
      y: cy + (nodes.length === 1 ? 0 : radius * Math.sin(angle)),
    });
  });

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <form
            onSubmit={handleAddNode}
            className="space-y-2.5 border border-hairline bg-surface p-4 text-xs"
          >
            <h2 className="text-sm font-semibold text-ink">Add Concept Node</h2>
            <input
              type="text"
              required
              placeholder="Concept label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Domain"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
              />
              <select
                value={nodeType}
                onChange={(e) =>
                  setNodeType(e.target.value as GenomeNode["node_type"])
                }
                className="rounded border border-hairline bg-canvas px-2 py-1.5 text-ink"
              >
                <option value="concept">Concept</option>
                <option value="axiom">Axiom</option>
                <option value="theory">Theory</option>
                <option value="method">Method</option>
                <option value="phenomenon">Phenomenon</option>
                <option value="open_question">Open Question</option>
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Working definition"
              value={definition}
              onChange={(e) => setDefinition(e.target.value)}
              className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
            />
            <input
              type="text"
              placeholder="Evidence refs (comma-separated)"
              value={evidenceRaw}
              onChange={(e) => setEvidenceRaw(e.target.value)}
              className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
            />
            <label className="block text-ink-muted">
              Confidence: <span className="font-mono text-ink">{confidence.toFixed(2)}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={confidence}
                onChange={(e) => setConfidence(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-500"
            >
              Add Concept Node
            </button>
          </form>

          {nodes.length >= 2 && (
            <form
              onSubmit={handleAddEdge}
              className="space-y-2.5 border border-hairline bg-surface p-4 text-xs"
            >
              <h2 className="text-sm font-semibold text-ink">Link Concepts</h2>
              <div className="grid grid-cols-2 gap-2">
                <select
                  required
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value)}
                  className="rounded border border-hairline bg-canvas px-2 py-1.5 text-ink"
                >
                  <option value="">Source node...</option>
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label}
                    </option>
                  ))}
                </select>
                <select
                  required
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="rounded border border-hairline bg-canvas px-2 py-1.5 text-ink"
                >
                  <option value="">Target node...</option>
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </div>
              <select
                value={relationType}
                onChange={(e) =>
                  setRelationType(e.target.value as GenomeEdge["relation_type"])
                }
                className="w-full rounded border border-hairline bg-canvas px-2 py-1.5 text-ink"
              >
                <option value="supports">supports</option>
                <option value="contradicts">contradicts</option>
                <option value="depends_on">depends_on</option>
                <option value="generalizes">generalizes</option>
                <option value="analogous_to">analogous_to</option>
                <option value="refines">refines</option>
              </select>
              <input
                type="text"
                placeholder="Rationale"
                value={rationale}
                onChange={(e) => setRationale(e.target.value)}
                className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
              />
              <button
                type="submit"
                className="w-full rounded border border-blue-500/50 bg-blue-950/40 px-3 py-1.5 font-medium text-blue-200 hover:bg-blue-900/40"
              >
                Create Semantic Edge
              </button>
            </form>
          )}
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="border border-hairline bg-surface p-4">
            <div className="flex items-center justify-between text-xs">
              <h2 className="text-sm font-semibold text-ink">
                Concept Topology ({nodes.length} nodes · {edges.length} edges)
              </h2>
              <span className="font-mono text-[10px] text-ink-muted">
                HUMAN-CURATED GRAPH
              </span>
            </div>
            {nodes.length === 0 ? (
              <div className="mt-3 rounded border border-hairline bg-canvas p-6 text-center text-xs text-ink-muted">
                Add concept nodes to render your Knowledge Genome topology.
              </div>
            ) : (
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="mt-3 w-full rounded border border-hairline bg-canvas"
              >
                {edges.map((edge) => {
                  const s = coords.get(edge.source_node_id);
                  const t = coords.get(edge.target_node_id);
                  if (!s || !t) return null;
                  const stroke =
                    edge.relation_type === "contradicts"
                      ? "#ef4444"
                      : edge.relation_type === "analogous_to"
                        ? "#8b5cf6"
                        : "#3b82f6";
                  return (
                    <g key={edge.id}>
                      <line
                        x1={s.x}
                        y1={s.y}
                        x2={t.x}
                        y2={t.y}
                        stroke={stroke}
                        strokeWidth={1.5}
                        strokeOpacity={0.7}
                      />
                    </g>
                  );
                })}
                {nodes.map((node) => {
                  const p = coords.get(node.id);
                  if (!p) return null;
                  return (
                    <g key={node.id}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={16}
                        fill="#141D33"
                        stroke="#60A5FA"
                        strokeWidth={1.5}
                      />
                      <text
                        x={p.x}
                        y={p.y + 28}
                        textAnchor="middle"
                        fill="#CBD5E1"
                        fontSize={10}
                      >
                        {node.label.slice(0, 22)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>

          <div className="border border-hairline bg-surface p-4">
            <h2 className="text-sm font-semibold text-ink">
              Conceptual Gap Detection ({gaps?.gaps.length ?? 0} detected)
            </h2>
            {!gaps || gaps.gaps.length === 0 ? (
              <p className="mt-2 text-xs text-ink-muted">
                No structural gaps flagged across current nodes and edges.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {gaps.gaps.map((g, i) => (
                  <div
                    key={`${g.gap_type}-${i}`}
                    className="rounded border border-hairline bg-canvas p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="text-blue-300">{g.gap_type}</span>
                      <span
                        className={
                          g.severity === "high"
                            ? "text-red-300"
                            : g.severity === "medium"
                              ? "text-amber-300"
                              : "text-ink-muted"
                        }
                      >
                        {g.severity.toUpperCase()} · {g.domain}
                      </span>
                    </div>
                    <p className="mt-1 text-ink-secondary">{g.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
