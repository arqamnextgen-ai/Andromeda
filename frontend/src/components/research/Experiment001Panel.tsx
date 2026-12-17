"use client";

import React, { FormEvent, useCallback, useEffect, useState } from "react";
import { usePlatformAuth } from "@/components/platform/AuthContext";
import {
  andromedaApi,
  ExperimentalArm,
  Experiment001ComparisonReport,
  Experiment001Trial,
} from "@/lib/api";

const ARM_LABELS: Record<ExperimentalArm, string> = {
  human_only: "Human Only (StaticOS)",
  metaphor_only: "Metaphor Only (AI)",
  conventional_ai_assistance: "Conventional AI Assistance",
  andromeda_collaboration: "Andromeda Collaboration",
};

function fmt(val: number | null, suffix = ""): string {
  if (val === null || val === undefined) return "—";
  return `${val.toFixed(3)}${suffix}`;
}

export function Experiment001Panel() {
  const { token } = usePlatformAuth();
  const [comparison, setComparison] =
    useState<Experiment001ComparisonReport | null>(null);
  const [trials, setTrials] = useState<Experiment001Trial[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [arm, setArm] = useState<ExperimentalArm>("andromeda_collaboration");
  const [domain, setDomain] = useState("mathematics");
  const [problemTitle, setProblemTitle] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [humanHypothesis, setHumanHypothesis] = useState("");
  const [evidenceRaw, setEvidenceRaw] = useState("");
  const [confidence, setConfidence] = useState(0.75);
  const [workload, setWorkload] = useState(45);
  const [elapsedSeconds, setElapsedSeconds] = useState(30);

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const [cmp, list] = await Promise.all([
        andromedaApi.getExp001Comparison(token),
        andromedaApi.listExp001Trials(token),
      ]);
      setComparison(cmp);
      setTrials(list);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load Experiment 001."
      );
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!token) {
    return (
      <div className="border border-hairline bg-surface p-6 text-xs text-ink-secondary">
        Authenticate in <strong className="text-ink">Governance &amp; Security</strong>{" "}
        to execute Experiment 001 comparative trials and inspect empirical arm
        metrics.
      </div>
    );
  }

  async function handleRunTrial(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setNotice(null);
    try {
      const isAiOnly = arm === "metaphor_only";
      await andromedaApi.createExp001Trial(token, {
        arm,
        domain,
        problem_title: problemTitle,
        problem_statement: problemStatement,
        human_hypothesis: isAiOnly ? undefined : humanHypothesis,
        human_evidence_refs: isAiOnly
          ? []
          : evidenceRaw
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
        human_confidence: isAiOnly ? undefined : confidence,
        human_cognitive_workload: isAiOnly ? undefined : workload,
        completion_time_seconds: elapsedSeconds,
      });
      setProblemTitle("");
      setProblemStatement("");
      setHumanHypothesis("");
      setEvidenceRaw("");
      setNotice(`Recorded Experiment 001 trial under arm '${ARM_LABELS[arm]}'.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Trial submission failed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-research-blue">
          EXPERIMENT 001 · PHASE 7 EMPIRICAL PROTOCOL
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          Dual Intelligence Scientific Discovery
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Controlled 4-arm comparison across accuracy, reasoning quality,
          evidence coverage, completion time, confidence calibration, verification
          success, and human cognitive workload.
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

      {/* 4-Arm Comparison Matrix */}
      <section className="border border-hairline bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              4-Arm Comparative Evaluation Table
            </h2>
            <p className="text-xs text-ink-muted">
              {comparison?.scientific_disclaimer}
            </p>
          </div>
          <div className="font-mono text-xs text-ink">
            Status:{" "}
            <span className="text-research-blue">
              {comparison?.conclusion_status ?? "loading"}
            </span>
            {comparison?.observed_collaboration_gain_accuracy !== null &&
              comparison?.observed_collaboration_gain_accuracy !== undefined && (
                <span className="ml-3">
                  G = {comparison.observed_collaboration_gain_accuracy.toFixed(4)}
                </span>
              )}
          </div>
        </div>

        <div className="overflow-x-auto border border-hairline">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-hairline bg-elevated font-mono text-[10px] uppercase text-ink-muted">
              <tr>
                <th className="px-3 py-2.5">Experimental Arm</th>
                <th className="px-3 py-2.5">Trials (Eval)</th>
                <th className="px-3 py-2.5">Accuracy</th>
                <th className="px-3 py-2.5">Quality</th>
                <th className="px-3 py-2.5">Evidence</th>
                <th className="px-3 py-2.5">Time (s)</th>
                <th className="px-3 py-2.5">Brier Err</th>
                <th className="px-3 py-2.5">Workload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline font-mono text-[11px]">
              {(comparison?.arms ?? []).map((row) => (
                <tr key={row.arm} className="bg-canvas">
                  <td className="px-3 py-2.5 font-sans font-semibold text-ink">
                    {ARM_LABELS[row.arm]}
                  </td>
                  <td className="tabular-nums px-3 py-2.5 text-ink-secondary">
                    {row.total_trials} ({row.evaluated_trials})
                  </td>
                  <td className="tabular-nums px-3 py-2.5">{fmt(row.mean_accuracy)}</td>
                  <td className="tabular-nums px-3 py-2.5">{fmt(row.mean_reasoning_quality)}</td>
                  <td className="tabular-nums px-3 py-2.5">{fmt(row.mean_evidence_coverage)}</td>
                  <td className="tabular-nums px-3 py-2.5">{fmt(row.mean_completion_time_seconds)}</td>
                  <td className="tabular-nums px-3 py-2.5">{fmt(row.mean_brier_calibration_error)}</td>
                  <td className="tabular-nums px-3 py-2.5">{fmt(row.mean_human_cognitive_workload)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Trial Runner & Ground-Truth Evaluation */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleRunTrial}
          className="space-y-2.5 border border-hairline bg-surface p-5 text-xs lg:col-span-5"
        >
          <h2 className="text-sm font-semibold text-ink">
            Record Experiment 001 Trial
          </h2>
          <select
            value={arm}
            onChange={(e) => setArm(e.target.value as ExperimentalArm)}
            className="w-full border border-hairline bg-canvas px-2.5 py-2 text-ink"
          >
            <option value="human_only">Arm 1: Human Only (StaticOS)</option>
            <option value="metaphor_only">Arm 2: Metaphor Only (AI)</option>
            <option value="conventional_ai_assistance">Arm 3: Conventional AI Assistance</option>
            <option value="andromeda_collaboration">Arm 4: Andromeda Collaboration</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              placeholder="Domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="border border-hairline bg-canvas px-3 py-1.5 text-ink"
            />
            <input
              type="number"
              min={0.1}
              step={0.5}
              required
              value={elapsedSeconds}
              onChange={(e) => setElapsedSeconds(Number(e.target.value))}
              placeholder="Time (sec)"
              className="border border-hairline bg-canvas px-3 py-1.5 font-mono text-ink"
            />
          </div>
          <input
            type="text"
            required
            placeholder="Problem title"
            value={problemTitle}
            onChange={(e) => setProblemTitle(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <textarea
            required
            rows={2}
            placeholder="Research problem statement"
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          {arm !== "metaphor_only" && (
            <>
              <textarea
                required
                rows={2}
                placeholder="Hypothesis"
                value={humanHypothesis}
                onChange={(e) => setHumanHypothesis(e.target.value)}
                className="w-full border border-hairline bg-canvas px-3 py-1.5 text-ink"
              />
              <input
                type="text"
                placeholder="Evidence refs (comma-separated)"
                value={evidenceRaw}
                onChange={(e) => setEvidenceRaw(e.target.value)}
                className="w-full border border-hairline bg-canvas px-3 py-1.5 text-ink"
              />
              <div className="grid grid-cols-2 gap-3 text-ink-muted">
                <label>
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
                <label>
                  Workload (0–100): <span className="font-mono text-ink">{workload}</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={workload}
                    onChange={(e) => setWorkload(Number(e.target.value))}
                    className="w-full"
                  />
                </label>
              </div>
            </>
          )}
          <button
            type="submit"
            className="w-full bg-research-blue px-3 py-2 font-medium text-white hover:opacity-90"
          >
            Execute &amp; Record Trial
          </button>
        </form>

        <div className="space-y-3 border border-hairline bg-surface p-5 text-xs lg:col-span-7">
          <h2 className="text-sm font-semibold text-ink">
            Recorded Trials ({trials.length})
          </h2>
          {trials.length === 0 ? (
            <p className="text-ink-secondary">
              No Experiment 001 trials recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {trials.map((t) => (
                <div
                  key={t.id}
                  className="border border-hairline bg-canvas p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] text-research-blue">
                        {ARM_LABELS[t.arm]} · {t.domain}
                      </span>
                      <div className="font-semibold text-ink">
                        {t.problem_title}
                      </div>
                    </div>
                    {!t.is_evaluated ? (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await andromedaApi.evaluateExp001Trial(token, t.id, {
                              ground_truth_correct: true,
                              accuracy_score: 0.9,
                              reasoning_quality_score: 0.9,
                              evaluator_notes: "Marked correct in lab evaluation.",
                            });
                            await loadData();
                          }}
                          className="border border-emerald-600/40 px-2 py-0.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-300"
                        >
                          Score Correct
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await andromedaApi.evaluateExp001Trial(token, t.id, {
                              ground_truth_correct: false,
                              accuracy_score: 0.2,
                              reasoning_quality_score: 0.4,
                              evaluator_notes: "Marked incorrect in lab evaluation.",
                            });
                            await loadData();
                          }}
                          className="border border-red-600/40 px-2 py-0.5 font-mono text-[10px] text-red-600 dark:text-red-300"
                        >
                          Score Incorrect
                        </button>
                      </div>
                    ) : (
                      <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-300">
                        Acc {t.accuracy_score?.toFixed(2)} · Brier{" "}
                        {t.brier_calibration_error?.toFixed(3)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-ink-secondary">
                    {t.final_hypothesis}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
