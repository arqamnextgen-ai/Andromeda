"use client";

import React, { FormEvent, useCallback, useEffect, useState } from "react";
import { usePlatformAuth } from "@/components/platform/AuthContext";
import {
  andromedaApi,
  CollaborationSession,
  CollaborationSessionDetail,
} from "@/lib/api";

export function CollaborationWorkspacePanel() {
  const { token, user } = usePlatformAuth();
  const [sessions, setSessions] = useState<CollaborationSession[]>([]);
  const [detail, setDetail] = useState<CollaborationSessionDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Steps 1-3 Form
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState("mathematics");
  const [problemStatement, setProblemStatement] = useState("");
  const [humanHypothesis, setHumanHypothesis] = useState("");
  const [assumptionsRaw, setAssumptionsRaw] = useState("");
  const [evidenceRaw, setEvidenceRaw] = useState("");
  const [confidence, setConfidence] = useState(0.75);

  // Step 8 Review Form
  const [reviewNotes, setReviewNotes] = useState("");

  const loadSessions = useCallback(async () => {
    if (!token) return;
    try {
      const list = await andromedaApi.listCollaborations(token);
      setSessions(list);
      if (list.length > 0 && !detail) {
        const d = await andromedaApi.getCollaborationDetail(token, list[0].id);
        setDetail(d);
      }
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load collaborations."
      );
    }
  }, [token, detail]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  if (!token) {
    return (
      <div className="border border-hairline bg-surface p-6 text-xs text-ink-secondary">
        Authenticate in <strong className="text-ink">Governance &amp; Security</strong>{" "}
        to initiate 9-step Dual-Intelligence Collaborative Reasoning sessions.
      </div>
    );
  }

  async function handleInitiate(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      const created = await andromedaApi.initiateCollaboration(token, {
        title,
        domain,
        problem_statement: problemStatement,
        human_hypothesis: humanHypothesis,
        human_assumptions: assumptionsRaw
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        human_evidence_refs: evidenceRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        human_confidence: confidence,
      });
      setDetail(created);
      setTitle("");
      setProblemStatement("");
      setHumanHypothesis("");
      setAssumptionsRaw("");
      setEvidenceRaw("");
      setNotice(
        `Steps 1–6 completed: ${created.disagreements.length} disagreement finding(s) and ${created.discoveries.length} candidate hypothesis(es) generated.`
      );
      await loadSessions();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to initiate collaboration."
      );
    }
  }

  async function handleVerifyEpistemic() {
    if (!token || !detail) return;
    try {
      const run = await andromedaApi.verifyCollaboration(
        token,
        detail.session.id,
        {}
      );
      setNotice(
        `Step 7 Verification complete (${run.method}): verdict = ${run.verdict}.`
      );
      const refreshed = await andromedaApi.getCollaborationDetail(
        token,
        detail.session.id
      );
      setDetail(refreshed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    }
  }

  async function handleReview(decision: "approved" | "rejected" | "needs_revision") {
    if (!token || !detail || reviewNotes.trim().length < 3) {
      setError("Enter human review notes (minimum 3 characters).");
      return;
    }
    try {
      const updated = await andromedaApi.reviewCollaboration(
        token,
        detail.session.id,
        { decision, notes: reviewNotes.trim() }
      );
      setReviewNotes("");
      setNotice(
        updated.approval_request_id
          ? `Step 8 approved; Governance gate ${updated.approval_request_id.slice(0, 8)} opened.`
          : `Step 8 decision recorded: ${decision}.`
      );
      const refreshed = await andromedaApi.getCollaborationDetail(
        token,
        detail.session.id
      );
      setDetail(refreshed);
      await loadSessions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Human review failed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-research-blue">
          ANDROMEDA CORE · 9-STEP COLLABORATION PROTOCOL
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          Collaborative Reasoning
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Independent StaticOS commitment and independent Metaphor analysis
          compared via Disagreement Detection, Joint Discovery, Formal
          Verification, and Human-Approved Promotion.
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
        {/* Steps 1-3 Initiation Form */}
        <form
          onSubmit={handleInitiate}
          className="space-y-2.5 border border-hairline bg-surface p-5 text-xs lg:col-span-5"
        >
          <h2 className="text-sm font-semibold text-ink">
            Steps 1–3 · Initiate Dual-Intelligence Session
          </h2>
          <input
            type="text"
            required
            placeholder="Investigation title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-2 text-ink"
          />
          <input
            type="text"
            required
            placeholder="Domain (e.g. mathematics, physics)"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-2 text-ink"
          />
          <textarea
            required
            rows={3}
            placeholder="Research problem statement (sent independently to StaticOS and Metaphor)"
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-2 text-ink"
          />
          <textarea
            required
            rows={3}
            placeholder="Your independent human hypothesis (StaticOS commitment)"
            value={humanHypothesis}
            onChange={(e) => setHumanHypothesis(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-2 text-ink"
          />
          <textarea
            rows={2}
            placeholder="Human assumptions (one per line)"
            value={assumptionsRaw}
            onChange={(e) => setAssumptionsRaw(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-2 text-ink"
          />
          <input
            type="text"
            placeholder="Evidence references (comma-separated)"
            value={evidenceRaw}
            onChange={(e) => setEvidenceRaw(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-2 text-ink"
          />
          <label className="block text-ink-muted">
            Human Confidence:{" "}
            <span className="font-mono text-ink">{confidence.toFixed(2)}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
          <button
            type="submit"
            className="w-full bg-research-blue px-3 py-2 font-medium text-white hover:opacity-90"
          >
            Run Independent Analyses &amp; Compare
          </button>
        </form>

        {/* Session Selector & Side-by-Side Comparison */}
        <div className="space-y-4 lg:col-span-7">
          <div className="border border-hairline bg-surface p-4 text-xs">
            <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Collaboration Sessions ({sessions.length})
            </div>
            {sessions.length === 0 ? (
              <p className="mt-2 text-ink-secondary">
                No collaboration sessions recorded yet.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {sessions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={async () => {
                      const d = await andromedaApi.getCollaborationDetail(
                        token,
                        s.id
                      );
                      setDetail(d);
                    }}
                    className={`border px-3 py-1.5 text-left transition ${
                      detail?.session.id === s.id
                        ? "border-research-blue bg-elevated text-ink"
                        : "border-hairline bg-canvas text-ink-secondary hover:text-ink"
                    }`}
                  >
                    <div className="font-medium">{s.title}</div>
                    <div className="font-mono text-[10px] text-ink-muted">
                      {s.stage}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {detail && (
            <div className="space-y-4 border border-hairline bg-surface p-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-ink">
                    {detail.session.title}
                  </h3>
                  <div className="font-mono text-[10px] text-ink-muted">
                    Stage: {detail.session.stage} · Decision:{" "}
                    {detail.session.human_decision}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleVerifyEpistemic}
                  className="border border-research-blue bg-research-blue/10 px-3 py-1.5 font-mono text-[11px] text-research-blue hover:bg-research-blue/20"
                >
                  Step 7 · Run Verification
                </button>
              </div>

              {/* Side-by-side Independent Reasoning */}
              <div className="grid gap-3 md:grid-cols-2">
                <div className="border border-hairline bg-canvas p-3.5">
                  <div className="font-mono text-[10px] uppercase text-ink-muted">
                    StaticOS · Human Position (conf{" "}
                    {detail.human_confidence.toFixed(2)})
                  </div>
                  <p className="mt-2 text-ink">{detail.human_hypothesis}</p>
                </div>
                <div className="border border-research-violet/30 bg-canvas p-3.5">
                  <div className="font-mono text-[10px] uppercase text-research-violet">
                    Metaphor · {detail.ai_provider}
                    {detail.ai_is_stub ? " [STUB]" : ""} (conf{" "}
                    {detail.ai_confidence.toFixed(2)})
                  </div>
                  <p className="mt-2 text-ink">{detail.ai_hypothesis}</p>
                </div>
              </div>

              {/* Summary Counts */}
              <div className="grid grid-cols-3 gap-px border border-hairline bg-hairline text-center font-mono text-[11px]">
                <div className="bg-canvas p-2.5">
                  Disagreements: {detail.disagreements.length}
                </div>
                <div className="bg-canvas p-2.5">
                  Discoveries: {detail.discoveries.length}
                </div>
                <div className="bg-canvas p-2.5">
                  Verifications: {detail.verifications.length}
                </div>
              </div>

              {/* Step 8-9 Human Review & Promotion */}
              <div className="space-y-2 border-t border-hairline pt-3">
                <div className="font-semibold text-ink">
                  Steps 8–9 · Human Review &amp; Governance Promotion
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Human review notes..."
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    className="flex-1 border border-hairline bg-canvas px-3 py-1.5 text-ink"
                  />
                  <button
                    type="button"
                    onClick={() => handleReview("approved")}
                    className="border border-emerald-600/40 bg-emerald-500/10 px-3 py-1.5 font-medium text-emerald-700 dark:text-emerald-300"
                  >
                    Approve &amp; Open Gate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReview("needs_revision")}
                    className="border border-hairline bg-elevated px-3 py-1.5 text-ink-secondary"
                  >
                    Revise
                  </button>
                </div>

                {detail.session.approval_request_id &&
                  !detail.session.promoted_knowledge_id &&
                  user?.permissions.includes("core:promote") && (
                    <div className="flex items-center justify-between border border-hairline bg-canvas p-2.5">
                      <span className="font-mono text-[10px] text-ink-muted">
                        Governance Gate:{" "}
                        {detail.session.approval_request_id.slice(0, 8)} (resolve
                        in Governance &amp; Security first)
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await andromedaApi.promoteCollaboration(
                              token,
                              detail.session.id,
                              detail.session.approval_request_id!
                            );
                            setNotice(
                              "Step 9 complete: Promoted into Verified Shared E(t)."
                            );
                            const refreshed =
                              await andromedaApi.getCollaborationDetail(
                                token,
                                detail.session.id
                              );
                            setDetail(refreshed);
                          } catch (err) {
                            setError(
                              err instanceof Error
                                ? err.message
                                : "Promotion requires approved Governance gate."
                            );
                          }
                        }}
                        className="bg-emerald-600 px-3 py-1 text-[11px] font-medium text-white"
                      >
                        Promote to Verified Shared
                      </button>
                    </div>
                  )}
                {detail.session.promoted_knowledge_id && (
                  <div className="border border-emerald-600/40 bg-emerald-500/10 p-2.5 font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                    Promoted KnowledgeObject:{" "}
                    {detail.session.promoted_knowledge_id}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
