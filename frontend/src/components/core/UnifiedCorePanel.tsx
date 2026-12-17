"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  andromedaApi,
  CoreKnowledgeObject,
  DualKnowledgePartition,
  ProvenanceLineage,
  UserProfile,
} from "@/lib/api";

export function UnifiedCorePanel({
  token,
  user,
}: {
  token: string | null;
  user: UserProfile | null;
}) {
  const [partition, setPartition] = useState<DualKnowledgePartition | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lineage, setLineage] = useState<ProvenanceLineage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Translation & Evidence & Promotion inputs
  const [targetFrame, setTargetFrame] = useState<
    "canonical_core_frame" | "staticos_genome_frame" | "metaphor_symbolic_frame"
  >("canonical_core_frame");
  const [evidenceRef, setEvidenceRef] = useState("");
  const [evidenceType, setEvidenceType] = useState<
    | "empirical_dataset"
    | "peer_reviewed_paper"
    | "formal_proof"
    | "observation"
    | "benchmark_run"
  >("observation");
  const [evidenceNote, setEvidenceNote] = useState("");
  const [promoRationale, setPromoRationale] = useState("");

  const loadPartition = useCallback(async () => {
    if (!token) return;
    try {
      const data = await andromedaApi.getDualKnowledge(token);
      setPartition(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load Core partition.");
    }
  }, [token]);

  const loadLineage = useCallback(
    async (id: string) => {
      if (!token) return;
      try {
        const prov = await andromedaApi.getProvenance(token, id);
        setLineage(prov);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load provenance.");
      }
    },
    [token]
  );

  useEffect(() => {
    loadPartition();
  }, [loadPartition]);

  useEffect(() => {
    if (selectedId) loadLineage(selectedId);
  }, [selectedId, loadLineage]);

  if (!token) {
    return (
      <div className="border border-hairline bg-surface p-6 text-xs text-ink-secondary">
        Authenticate in <strong className="text-ink">Governance and Security</strong>{" "}
        to inspect separated human &amp; AI knowledge partitions, run
        cross-intelligence translation, and manage gated promotions.
      </div>
    );
  }

  function renderColumn(
    title: string,
    badgeClass: string,
    items: CoreKnowledgeObject[]
  ) {
    return (
      <div className="border border-hairline bg-surface p-4 text-xs">
        <div className="flex items-center justify-between border-b border-hairline pb-2.5">
          <h3 className="font-semibold text-ink">{title}</h3>
          <span className={`rounded border px-2 py-0.5 font-mono text-[10px] ${badgeClass}`}>
            {items.length}
          </span>
        </div>
        {items.length === 0 ? (
          <p className="mt-3 text-ink-muted">No records in this partition.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {items.map((item) => {
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full rounded border p-3 text-left transition ${
                    active
                      ? "border-blue-500/60 bg-graphite-700"
                      : "border-hairline bg-canvas hover:border-hairline"
                  }`}
                >
                  <div className="font-semibold text-ink">{item.title}</div>
                  <div className="mt-1 font-mono text-[10px] text-ink-muted">
                    v{item.version} · {item.review_status} · conf{" "}
                    {item.confidence.toFixed(2)}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-ink-secondary">
                    {item.content}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  async function handleTranslate(e: FormEvent) {
    e.preventDefault();
    if (!token || !selectedId) return;
    await andromedaApi.translateKnowledge(token, selectedId, targetFrame);
    setNotice(`Generated ${targetFrame} translation.`);
    await loadLineage(selectedId);
  }

  async function handleAttachEvidence(e: FormEvent) {
    e.preventDefault();
    if (!token || !selectedId) return;
    await andromedaApi.attachEvidence(token, selectedId, {
      evidence_ref: evidenceRef,
      evidence_type: evidenceType,
      verification_note: evidenceNote,
    });
    setEvidenceRef("");
    setEvidenceNote("");
    setNotice("Attached provenance evidence and recorded KnowledgeRevision.");
    await Promise.all([loadPartition(), loadLineage(selectedId)]);
  }

  async function handleRequestPromotion(e: FormEvent) {
    e.preventDefault();
    if (!token || !selectedId) return;
    const app = await andromedaApi.requestPromotion(
      token,
      selectedId,
      promoRationale
    );
    setPromoRationale("");
    setNotice(
      `Submitted Governance promotion request (${app.id.slice(0, 8)}...). Resolve in Governance & Security before promoting.`
    );
    await Promise.all([loadPartition(), loadLineage(selectedId)]);
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-200">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded border border-blue-500/40 bg-blue-950/30 p-3 text-xs text-blue-200">
          {notice}
        </div>
      )}

      {/* Three Partitioned Knowledge Columns */}
      <section className="grid gap-4 lg:grid-cols-3">
        {renderColumn(
          "Human Origin (StaticOS)",
          "border-hairline bg-elevated text-ink-secondary",
          partition?.human_records ?? []
        )}
        {renderColumn(
          "AI Origin (Metaphor)",
          "border-violet-500/40 bg-violet-950/50 text-violet-200",
          partition?.machine_records ?? []
        )}
        {renderColumn(
          "Verified Shared E(t)",
          "border-emerald-500/40 bg-emerald-950/40 text-emerald-200",
          partition?.verified_shared ?? []
        )}
      </section>

      {/* Provenance, Translation & Promotion Inspector */}
      {lineage && (
        <section className="grid gap-6 border border-hairline bg-surface p-5 text-xs lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div>
              <div className="font-mono text-[10px] text-blue-300">
                PROVENANCE INSPECTOR · {lineage.knowledge_object.origin.toUpperCase()}
              </div>
              <h2 className="mt-1 text-base font-semibold text-ink">
                {lineage.knowledge_object.title}
              </h2>
              <p className="mt-2 whitespace-pre-wrap text-ink-secondary">
                {lineage.knowledge_object.content}
              </p>
              <div className="mt-2 font-mono text-[10px] text-ink-muted">
                Scope: {lineage.knowledge_object.permissions_scope} · Version:{" "}
                {lineage.knowledge_object.version}
                {lineage.parent_object &&
                  ` · Parent: ${lineage.parent_object.origin} (${lineage.parent_object.id.slice(0, 8)})`}
              </div>
            </div>

            <form onSubmit={handleTranslate} className="space-y-2 border-t border-hairline pt-3">
              <div className="font-semibold text-ink">
                Cross-Intelligence Translation
              </div>
              <div className="flex gap-2">
                <select
                  value={targetFrame}
                  onChange={(e) =>
                    setTargetFrame(
                      e.target.value as
                        | "canonical_core_frame"
                        | "staticos_genome_frame"
                        | "metaphor_symbolic_frame"
                    )
                  }
                  className="flex-1 rounded border border-hairline bg-canvas px-2.5 py-1.5 text-ink"
                >
                  <option value="canonical_core_frame">Canonical Core Frame</option>
                  <option value="staticos_genome_frame">StaticOS Genome Frame</option>
                  <option value="metaphor_symbolic_frame">Metaphor Symbolic Frame</option>
                </select>
                <button
                  type="submit"
                  className="rounded bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-500"
                >
                  Translate
                </button>
              </div>
              {lineage.translations.map((tr) => (
                <div
                  key={tr.id}
                  className="rounded border border-hairline bg-canvas p-3"
                >
                  <div className="font-mono text-[10px] text-blue-300">
                    {tr.target_representation} · {tr.canonical_claims.length} claim(s) ·{" "}
                    {tr.symbolic_expressions.length} symbolic expr(s)
                  </div>
                  {tr.symbolic_expressions.length > 0 && (
                    <div className="mt-1 font-mono text-[11px] text-violet-300">
                      Expr: {tr.symbolic_expressions.join(" | ")}
                    </div>
                  )}
                  <div className="mt-1 text-[11px] text-ink-muted">
                    {tr.translation_fidelity_notes[0]}
                  </div>
                </div>
              ))}
            </form>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <form onSubmit={handleAttachEvidence} className="space-y-2">
              <div className="font-semibold text-ink">
                Attach Provenance Evidence ({lineage.evidence_links.length})
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Reference (DOI, run ID, dataset)"
                  value={evidenceRef}
                  onChange={(e) => setEvidenceRef(e.target.value)}
                  className="rounded border border-hairline bg-canvas px-2.5 py-1.5 text-ink"
                />
                <select
                  value={evidenceType}
                  onChange={(e) =>
                    setEvidenceType(
                      e.target.value as
                        | "empirical_dataset"
                        | "peer_reviewed_paper"
                        | "formal_proof"
                        | "observation"
                        | "benchmark_run"
                    )
                  }
                  className="rounded border border-hairline bg-canvas px-2.5 py-1.5 text-ink"
                >
                  <option value="observation">Observation</option>
                  <option value="formal_proof">Formal Proof</option>
                  <option value="empirical_dataset">Empirical Dataset</option>
                  <option value="peer_reviewed_paper">Peer-Reviewed Paper</option>
                  <option value="benchmark_run">Benchmark Run</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Verification note"
                  value={evidenceNote}
                  onChange={(e) => setEvidenceNote(e.target.value)}
                  className="flex-1 rounded border border-hairline bg-canvas px-2.5 py-1.5 text-ink"
                />
                <button
                  type="submit"
                  className="rounded border border-hairline bg-elevated px-3 py-1.5 text-ink hover:border-blue-500/50"
                >
                  Attach
                </button>
              </div>
            </form>

            {lineage.knowledge_object.origin !== "verified_shared" && (
              <div className="space-y-2 border-t border-hairline pt-3">
                <div className="font-semibold text-ink">
                  Governance-Gated Promotion to Verified Shared E(t)
                </div>
                <form onSubmit={handleRequestPromotion} className="flex gap-2">
                  <input
                    type="text"
                    required
                    minLength={5}
                    placeholder="Promotion rationale for Governance review..."
                    value={promoRationale}
                    onChange={(e) => setPromoRationale(e.target.value)}
                    className="flex-1 rounded border border-hairline bg-canvas px-2.5 py-1.5 text-ink"
                  />
                  <button
                    type="submit"
                    className="rounded border border-emerald-500/50 bg-emerald-950/40 px-3 py-1.5 text-emerald-200 hover:bg-emerald-900/40"
                  >
                    Request Gate
                  </button>
                </form>

                {lineage.related_approvals.map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between rounded border border-hairline bg-canvas p-2.5"
                  >
                    <div className="font-mono text-[10px]">
                      Gate {app.id.slice(0, 8)} · {app.status.toUpperCase()}
                    </div>
                    {app.status === "approved" &&
                      user?.permissions.includes("core:promote") && (
                        <button
                          type="button"
                          onClick={async () => {
                            await andromedaApi.promoteKnowledge(
                              token,
                              lineage.knowledge_object.id,
                              app.id,
                              "Promoted via Unified Intelligence Core"
                            );
                            setNotice("Promoted copy into Verified Shared E(t).");
                            await Promise.all([
                              loadPartition(),
                              loadLineage(lineage.knowledge_object.id),
                            ]);
                          }}
                          className="rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-500"
                        >
                          Promote to Shared
                        </button>
                      )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
