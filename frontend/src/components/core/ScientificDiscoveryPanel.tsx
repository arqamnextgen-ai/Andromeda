"use client";

import React, { FormEvent, useCallback, useEffect, useState } from "react";
import { usePlatformAuth } from "@/components/platform/AuthContext";
import {
  andromedaApi,
  CollaborationSession,
  CollaborationSessionDetail,
} from "@/lib/api";

export function ScientificDiscoveryPanel() {
  const { token } = usePlatformAuth();
  const [sessions, setSessions] = useState<CollaborationSession[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [detail, setDetail] = useState<CollaborationSessionDetail | null>(null);
  const [hypothesisId, setHypothesisId] = useState("");
  const [varsRaw, setVarsRaw] = useState("x:int");
  const [constraintsRaw, setConstraintsRaw] = useState("x > 0");
  const [conjecture, setConjecture] = useState("x >= 1");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    if (!token) return;
    const list = await andromedaApi.listCollaborations(token);
    setSessions(list);
    if (list.length > 0 && !selectedId) {
      setSelectedId(list[0].id);
    }
  }, [token, selectedId]);

  const loadDetail = useCallback(async () => {
    if (!token || !selectedId) return;
    const d = await andromedaApi.getCollaborationDetail(token, selectedId);
    setDetail(d);
    if (d.discoveries.length > 0 && !hypothesisId) {
      setHypothesisId(d.discoveries[0].id);
    }
  }, [token, selectedId, hypothesisId]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  if (!token) {
    return (
      <div className="border border-hairline bg-surface p-6 text-xs text-ink-secondary">
        Authenticate in <strong className="text-ink">Governance &amp; Security</strong>{" "}
        to inspect synthesized Discovery Hypotheses and execute Z3 Verification
        Engine checks.
      </div>
    );
  }

  async function handleFormalVerify(e: FormEvent) {
    e.preventDefault();
    if (!token || !selectedId) return;
    setError(null);
    setNotice(null);
    try {
      const variables = varsRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((pair) => {
          const [name, vt] = pair.split(":").map((p) => p.trim());
          return {
            name,
            var_type: (vt === "int" || vt === "bool" ? vt : "real") as
              | "int"
              | "real"
              | "bool",
          };
        });
      const constraints = constraintsRaw
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const run = await andromedaApi.verifyCollaboration(token, selectedId, {
        hypothesis_id: hypothesisId || undefined,
        symbolic_check: {
          variables,
          constraints,
          negate_conjecture: conjecture.trim() || undefined,
        },
      });
      setNotice(`Verification complete (${run.method}): ${run.verdict}`);
      await loadDetail();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification run failed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-research-blue">
          ANDROMEDA CORE · JOINT DISCOVERY &amp; VERIFICATION ENGINE
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          Scientific Discovery
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Candidate hypotheses generated from dual-intelligence comparison and
          formally evaluated with Z3 SMT constraints or epistemic audits.
        </p>
      </div>

      {error && (
        <div className="border border-red-600/40 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-300">
          {error}
        </div>
      )}
      {notice && (
        <div className="border border-research-blue/40 bg-research-blue/10 p-3 text-xs text-ink">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 border border-hairline bg-surface p-5 text-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">
              Candidate Discovery Hypotheses
            </h2>
            <select
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setHypothesisId("");
              }}
              className="border border-hairline bg-canvas px-2.5 py-1 text-ink"
            >
              {sessions.length === 0 && <option value="">No sessions</option>}
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          {!detail || detail.discoveries.length === 0 ? (
            <p className="text-ink-secondary">
              No candidate hypotheses available yet.
            </p>
          ) : (
            <div className="space-y-3">
              {detail.discoveries.map((h) => (
                <div
                  key={h.id}
                  className="border border-hairline bg-canvas p-3.5"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                    <span className="text-research-blue">{h.candidate_type}</span>
                    <span className="text-ink-muted">
                      verdict: {h.verification_status} · conf{" "}
                      {h.confidence.toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-1 font-semibold text-ink">{h.title}</div>
                  <p className="mt-1 text-ink-secondary">
                    {h.hypothesis_statement}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-ink-muted">
                    Prediction: {h.testable_prediction}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleFormalVerify}
          className="space-y-2.5 border border-hairline bg-surface p-5 text-xs lg:col-span-5"
        >
          <h2 className="text-sm font-semibold text-ink">
            Formal Verification Runner (Z3 SMT)
          </h2>
          <select
            value={hypothesisId}
            onChange={(e) => setHypothesisId(e.target.value)}
            className="w-full border border-hairline bg-canvas px-2.5 py-1.5 text-ink"
          >
            <option value="">Target session / candidate...</option>
            {detail?.discoveries.map((h) => (
              <option key={h.id} value={h.id}>
                {h.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={varsRaw}
            onChange={(e) => setVarsRaw(e.target.value)}
            placeholder="Variables (e.g. x:int, y:real)"
            className="w-full border border-hairline bg-canvas px-3 py-1.5 font-mono text-ink"
          />
          <textarea
            required
            rows={3}
            value={constraintsRaw}
            onChange={(e) => setConstraintsRaw(e.target.value)}
            placeholder="Constraints (one per line)"
            className="w-full border border-hairline bg-canvas px-3 py-1.5 font-mono text-ink"
          />
          <input
            type="text"
            value={conjecture}
            onChange={(e) => setConjecture(e.target.value)}
            placeholder="Conjecture to prove/refute"
            className="w-full border border-hairline bg-canvas px-3 py-1.5 font-mono text-ink"
          />
          <button
            type="submit"
            disabled={!selectedId}
            className="w-full bg-research-blue px-3 py-2 font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            Run Z3 Verification
          </button>

          {detail && detail.verifications.length > 0 && (
            <div className="space-y-1.5 border-t border-hairline pt-3 font-mono text-[11px]">
              <div className="text-[10px] uppercase text-ink-muted">
                Verification Log ({detail.verifications.length})
              </div>
              {detail.verifications.map((v) => (
                <div
                  key={v.id}
                  className="border border-hairline bg-canvas p-2 text-ink-secondary"
                >
                  {v.method} · <strong className="text-ink">{v.verdict}</strong> ·
                  coverage {v.evidence_coverage_score.toFixed(2)}
                </div>
              ))}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
