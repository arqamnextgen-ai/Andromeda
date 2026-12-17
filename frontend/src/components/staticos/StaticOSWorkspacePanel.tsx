"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  andromedaApi,
  CalibrationReport,
  DecisionRecord,
  DiscoveryMatch,
  ReasoningRecord,
} from "@/lib/api";

export function StaticOSWorkspacePanel({ token }: { token: string | null }) {
  const [reasonings, setReasonings] = useState<ReasoningRecord[]>([]);
  const [decisions, setDecisions] = useState<DecisionRecord[]>([]);
  const [calibration, setCalibration] = useState<CalibrationReport | null>(null);
  const [discoveryQuery, setDiscoveryQuery] = useState("");
  const [discoveryResults, setDiscoveryResults] = useState<DiscoveryMatch[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  // Reasoning Mirror form
  const [rTitle, setRTitle] = useState("");
  const [rDomain, setRDomain] = useState("general");
  const [rProblem, setRProblem] = useState("");
  const [rHypothesis, setRHypothesis] = useState("");
  const [rAssumptions, setRAssumptions] = useState("");
  const [rEvidence, setREvidence] = useState("");
  const [rConfidence, setRConfidence] = useState(0.7);

  // Decision form
  const [dTitle, setDTitle] = useState("");
  const [dContext, setDContext] = useState("");
  const [dOptions, setDOptions] = useState("");
  const [dChosen, setDChosen] = useState("");
  const [dRationale, setDRationale] = useState("");
  const [dExpected, setDExpected] = useState("");

  const loadWorkspace = useCallback(async () => {
    if (!token) return;
    try {
      const [rList, dList, cal] = await Promise.all([
        andromedaApi.listReasoning(token),
        andromedaApi.listDecisions(token),
        andromedaApi.getCalibration(token),
      ]);
      setReasonings(rList);
      setDecisions(dList);
      setCalibration(cal);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load StaticOS workspace."
      );
    }
  }, [token]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  if (!token) {
    return (
      <div className="border border-hairline bg-surface p-6 text-xs text-ink-secondary">
        Authenticate in <strong className="text-ink">Governance and Security</strong>{" "}
        to use StaticOS Reasoning Mirror, Metacognitive Calibration, Decision
        Intelligence, and Cross-Domain Discovery.
      </div>
    );
  }

  async function handleCreateReasoning(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      await andromedaApi.createReasoning(token, {
        title: rTitle,
        domain: rDomain,
        problem_statement: rProblem,
        hypothesis: rHypothesis,
        assumptions: rAssumptions
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        evidence_refs: rEvidence
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        initial_confidence: rConfidence,
      });
      setRTitle("");
      setRProblem("");
      setRHypothesis("");
      setRAssumptions("");
      setREvidence("");
      await loadWorkspace();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save reasoning.");
    }
  }

  async function handleCreateDecision(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      await andromedaApi.createDecision(token, {
        title: dTitle,
        domain: rDomain,
        context: dContext,
        options_considered: dOptions
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        chosen_option: dChosen,
        rationale: dRationale,
        expected_outcome: dExpected,
        confidence: 0.75,
      });
      setDTitle("");
      setDContext("");
      setDOptions("");
      setDChosen("");
      setDRationale("");
      setDExpected("");
      await loadWorkspace();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save decision.");
    }
  }

  async function handleDiscovery(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    const matches = await andromedaApi.searchDiscovery(token, discoveryQuery);
    setDiscoveryResults(matches);
  }

  async function handleExportPrivacy() {
    if (!token) return;
    const bundle = await andromedaApi.exportPrivacyBundle(token);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "staticos_privacy_export.json";
    a.click();
    URL.revokeObjectURL(url);
    setExportStatus("Exported personal StaticOS JSON archive.");
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* Metacognitive Mirror & Privacy Controls */}
      <section className="grid gap-4 md:grid-cols-4">
        <div className="border border-hairline bg-surface p-4 text-xs">
          <div className="font-mono text-[10px] text-ink-muted">
            BRIER SCORE (CALIBRATION)
          </div>
          <div className="mt-1 font-mono text-lg text-ink">
            {calibration?.status === "computed"
              ? calibration.brier_score?.toFixed(4)
              : "Insufficient data"}
          </div>
          <div className="mt-1 text-[11px] text-ink-muted">
            Resolved binary outcomes: {calibration?.resolved_binary_records ?? 0}
          </div>
        </div>

        <div className="border border-hairline bg-surface p-4 text-xs">
          <div className="font-mono text-[10px] text-ink-muted">
            EXPECTED CALIBRATION ERROR
          </div>
          <div className="mt-1 font-mono text-lg text-ink">
            {calibration?.status === "computed"
              ? calibration.expected_calibration_error?.toFixed(4)
              : "N/A"}
          </div>
          <div className="mt-1 text-[11px] text-ink-muted">
            Bias:{" "}
            {calibration?.calibration_bias !== null &&
            calibration?.calibration_bias !== undefined
              ? `${calibration.calibration_bias >= 0 ? "+" : ""}${calibration.calibration_bias.toFixed(3)}`
              : "N/A"}
          </div>
        </div>

        <div className="border border-hairline bg-surface p-4 text-xs">
          <div className="font-mono text-[10px] text-ink-muted">
            REASONING / DECISIONS
          </div>
          <div className="mt-1 font-mono text-lg text-ink">
            {reasonings.length} / {decisions.length}
          </div>
          <div className="mt-1 text-[11px] text-ink-muted">
            Independent human provenance records
          </div>
        </div>

        <div className="flex flex-col justify-between border border-hairline bg-surface p-4 text-xs">
          <div className="font-mono text-[10px] text-ink-muted">
            COGNITIVE PRIVACY
          </div>
          <button
            type="button"
            onClick={handleExportPrivacy}
            className="mt-2 rounded border border-hairline bg-elevated px-3 py-1.5 font-medium text-ink hover:border-blue-500/50"
          >
            Export Personal JSON
          </button>
          {exportStatus && (
            <span className="mt-1 text-[10px] text-emerald-300">
              {exportStatus}
            </span>
          )}
        </div>
      </section>

      {/* Reasoning Mirror */}
      <section className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreateReasoning}
          className="space-y-2.5 border border-hairline bg-surface p-5 text-xs lg:col-span-5"
        >
          <h2 className="text-sm font-semibold text-ink">
            Reasoning Mirror (Independent Human Commitment)
          </h2>
          <input
            type="text"
            required
            placeholder="Investigation title"
            value={rTitle}
            onChange={(e) => setRTitle(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <input
            type="text"
            placeholder="Domain (e.g. physics, mathematics)"
            value={rDomain}
            onChange={(e) => setRDomain(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <textarea
            required
            rows={2}
            placeholder="Problem statement"
            value={rProblem}
            onChange={(e) => setRProblem(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <textarea
            required
            rows={3}
            placeholder="Your independent hypothesis (recorded prior to AI analysis)"
            value={rHypothesis}
            onChange={(e) => setRHypothesis(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <textarea
            rows={2}
            placeholder="Explicit assumptions (one per line)"
            value={rAssumptions}
            onChange={(e) => setRAssumptions(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <input
            type="text"
            placeholder="Evidence references (comma-separated)"
            value={rEvidence}
            onChange={(e) => setREvidence(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <label className="block text-ink-muted">
            Initial Confidence: <span className="font-mono text-ink">{rConfidence.toFixed(2)}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={rConfidence}
              onChange={(e) => setRConfidence(Number(e.target.value))}
              className="w-full"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded bg-blue-600 px-3 py-2 font-medium text-white hover:bg-blue-500"
          >
            Record Independent Reasoning
          </button>
        </form>

        <div className="space-y-3 border border-hairline bg-surface p-5 text-xs lg:col-span-7">
          <h2 className="text-sm font-semibold text-ink">
            Human Reasoning Ledger ({reasonings.length})
          </h2>
          {reasonings.length === 0 ? (
            <p className="text-ink-muted">
              No reasoning records recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {reasonings.map((r) => (
                <div
                  key={r.id}
                  className="rounded border border-hairline bg-canvas p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-ink">{r.title}</div>
                      <div className="font-mono text-[10px] text-ink-muted">
                        {r.domain} · conf {r.initial_confidence.toFixed(2)} ·
                        outcome: {r.observed_outcome.toUpperCase()}
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      {r.observed_outcome === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              await andromedaApi.updateReasoningOutcome(
                                token,
                                r.id,
                                "confirmed",
                                "Confirmed against observation"
                              );
                              await loadWorkspace();
                            }}
                            className="rounded border border-emerald-500/40 px-2 py-0.5 font-mono text-[10px] text-emerald-300"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await andromedaApi.updateReasoningOutcome(
                                token,
                                r.id,
                                "refuted",
                                "Refuted by observation"
                              );
                              await loadWorkspace();
                            }}
                            className="rounded border border-red-500/40 px-2 py-0.5 font-mono text-[10px] text-red-300"
                          >
                            Refute
                          </button>
                        </>
                      )}
                      {!r.is_authorized_for_core && (
                        <button
                          type="button"
                          onClick={async () => {
                            await andromedaApi.authorizeReasoningForCore(
                              token,
                              r.id
                            );
                            await loadWorkspace();
                          }}
                          className="rounded border border-blue-500/40 px-2 py-0.5 font-mono text-[10px] text-blue-300"
                        >
                          Share to Core
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-2 text-ink-secondary">{r.hypothesis}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Decision Intelligence & Cross-Domain Discovery */}
      <section className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreateDecision}
          className="space-y-2 border border-hairline bg-surface p-5 text-xs lg:col-span-5"
        >
          <h2 className="text-sm font-semibold text-ink">
            Decision Intelligence Log
          </h2>
          <input
            type="text"
            required
            placeholder="Decision title"
            value={dTitle}
            onChange={(e) => setDTitle(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <input
            type="text"
            required
            placeholder="Context"
            value={dContext}
            onChange={(e) => setDContext(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <input
            type="text"
            required
            placeholder="Options considered (comma-separated)"
            value={dOptions}
            onChange={(e) => setDOptions(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <input
            type="text"
            required
            placeholder="Chosen option"
            value={dChosen}
            onChange={(e) => setDChosen(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <textarea
            required
            rows={2}
            placeholder="Human rationale"
            value={dRationale}
            onChange={(e) => setDRationale(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <input
            type="text"
            required
            placeholder="Expected outcome"
            value={dExpected}
            onChange={(e) => setDExpected(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <button
            type="submit"
            className="w-full rounded border border-hairline bg-elevated px-3 py-2 font-medium text-ink hover:border-blue-500/50"
          >
            Preserve Decision Rationale
          </button>
        </form>

        <div className="space-y-4 border border-hairline bg-surface p-5 text-xs lg:col-span-7">
          <h2 className="text-sm font-semibold text-ink">
            Cross-Domain Discovery Interface
          </h2>
          <form onSubmit={handleDiscovery} className="flex gap-2">
            <input
              type="text"
              placeholder="Search across Cognitive Memory, Genome, Reasoning, and Decisions..."
              value={discoveryQuery}
              onChange={(e) => setDiscoveryQuery(e.target.value)}
              className="flex-1 rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
            />
            <button
              type="submit"
              className="rounded bg-blue-600 px-4 py-1.5 font-medium text-white hover:bg-blue-500"
            >
              Search
            </button>
          </form>
          {discoveryResults.length > 0 && (
            <div className="space-y-2">
              {discoveryResults.map((hit) => (
                <div
                  key={`${hit.record_type}-${hit.id}`}
                  className="rounded border border-hairline bg-canvas p-3"
                >
                  <div className="flex justify-between font-mono text-[10px] text-blue-300">
                    <span>{hit.record_type.toUpperCase()}</span>
                    <span>{hit.domain}</span>
                  </div>
                  <div className="mt-1 font-semibold text-ink">
                    {hit.title}
                  </div>
                  <p className="mt-0.5 text-ink-muted">{hit.snippet}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
