"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePlatformAuth } from "@/components/platform/AuthContext";
import {
  andromedaApi,
  CollaborationSession,
  CollaborationSessionDetail,
  DisagreementItem,
} from "@/lib/api";

export function DisagreementExplorerPanel() {
  const { token } = usePlatformAuth();
  const [sessions, setSessions] = useState<CollaborationSession[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [detail, setDetail] = useState<CollaborationSessionDetail | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    if (!token) return;
    try {
      const list = await andromedaApi.listCollaborations(token);
      setSessions(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sessions.");
    }
  }, [token, selectedId]);

  const loadDetail = useCallback(async () => {
    if (!token || !selectedId) return;
    try {
      const d = await andromedaApi.getCollaborationDetail(token, selectedId);
      setDetail(d);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load disagreements.");
    }
  }, [token, selectedId]);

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
        to inspect surfaced agreements, contradictions, and missing evidence.
      </div>
    );
  }

  const items: DisagreementItem[] = (detail?.disagreements ?? []).filter(
    (item) => categoryFilter === "all" || item.category === categoryFilter
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-research-blue">
          ANDROMEDA CORE · DISAGREEMENT DETECTION ENGINE
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          Disagreement Explorer
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Structured comparison of agreements, contradictions, missing
          information, alternative interpretations, and unverified claims.
        </p>
      </div>

      {error && (
        <div className="border border-red-600/40 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 border border-hairline bg-surface p-4 text-xs">
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="border border-hairline bg-canvas px-3 py-1.5 text-ink"
        >
          {sessions.length === 0 && <option value="">No collaboration sessions</option>}
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title} ({s.domain})
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-hairline bg-canvas px-3 py-1.5 text-ink"
        >
          <option value="all">All Categories</option>
          <option value="contradiction">Contradictions</option>
          <option value="agreement">Agreements</option>
          <option value="missing_information">Missing Information</option>
          <option value="alternative_interpretation">Alternative Interpretations</option>
          <option value="unverified_claim">Unverified Claims</option>
        </select>
      </div>

      {items.length === 0 ? (
        <div className="border border-hairline bg-surface p-6 text-xs text-ink-secondary">
          No disagreement items match this selection. Initiate a session in{" "}
          <strong className="text-ink">Collaborative Reasoning</strong> first.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="border border-hairline bg-surface p-4 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase">
                  <span
                    className={
                      item.category === "contradiction"
                        ? "text-red-600 dark:text-red-300"
                        : item.category === "agreement"
                          ? "text-emerald-600 dark:text-emerald-300"
                          : "text-research-blue"
                    }
                  >
                    {item.category.replace("_", " ")}
                  </span>
                  <span className="text-ink-muted">· severity: {item.severity}</span>
                  <span className="text-ink-muted">· {item.resolution_status}</span>
                </div>
                {item.resolution_status === "open" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await andromedaApi.resolveDisagreement(
                          token,
                          item.id,
                          "resolved_by_human"
                        );
                        await loadDetail();
                      }}
                      className="border border-emerald-600/40 px-2.5 py-1 font-mono text-[10px] text-emerald-700 dark:text-emerald-300"
                    >
                      Mark Resolved
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await andromedaApi.resolveDisagreement(
                          token,
                          item.id,
                          "dismissed"
                        );
                        await loadDetail();
                      }}
                      className="border border-hairline px-2.5 py-1 font-mono text-[10px] text-ink-muted"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-2 font-medium text-ink">{item.summary}</p>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div className="border border-hairline bg-canvas p-2.5">
                  <div className="font-mono text-[10px] text-ink-muted">
                    StaticOS (Human)
                  </div>
                  <div className="mt-1 text-ink-secondary">
                    {item.human_position}
                  </div>
                </div>
                <div className="border border-hairline bg-canvas p-2.5">
                  <div className="font-mono text-[10px] text-research-violet">
                    Metaphor (AI)
                  </div>
                  <div className="mt-1 text-ink-secondary">
                    {item.ai_position}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
