"use client";

import React, { FormEvent, useCallback, useEffect, useState } from "react";
import { usePlatformAuth } from "@/components/platform/AuthContext";
import {
  andromedaApi,
  DualCognitiveStateSnapshot,
  ExperimentRun,
  ResearchExperiment,
} from "@/lib/api";

export function AgiResearchPanel() {
  const { token } = usePlatformAuth();
  const [snapshot, setSnapshot] = useState<DualCognitiveStateSnapshot | null>(null);
  const [experiments, setExperiments] = useState<ResearchExperiment[]>([]);
  const [runs, setRuns] = useState<ExperimentRun[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [code, setCode] = useState("AGI-SYM-001");
  const [category, setCategory] = useState("abstract_reasoning");
  const [title, setTitle] = useState("");
  const [hypothesis, setHypothesis] = useState("");
  const [datasetName, setDatasetName] = useState("in_process_z3_symbolic_v1");
  const [baseline, setBaseline] = useState("Single-pass heuristic baseline");

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const [snap, exps, allRuns] = await Promise.all([
        andromedaApi.getStateSnapshot(token),
        andromedaApi.listExperiments(token, "agi"),
        andromedaApi.listExperimentRuns(token),
      ]);
      setSnapshot(snap);
      setExperiments(exps);
      const expIds = new Set(exps.map((e) => e.id));
      setRuns(allRuns.filter((r) => expIds.has(r.experiment_id)));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load AGI research.");
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!token) {
    return (
      <div className="border border-hairline bg-surface p-6 text-xs text-ink-secondary">
        Authenticate in <strong className="text-ink">Governance &amp; Security</strong>{" "}
        to inspect Dual Cognitive States H(t)/A(t)/E(t)/U(t), register AGI
        experiments, and run Z3 symbolic benchmarks.
      </div>
    );
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    try {
      await andromedaApi.registerExperiment(token, {
        experiment_code: code,
        track: "agi",
        category,
        title,
        hypothesis,
        dataset_name: datasetName,
        dataset_checksum: "sha256:deterministic-v1",
        baseline_description: baseline,
        seed: 42,
        research_notes: "",
      });
      setTitle("");
      setHypothesis("");
      setNotice(`Registered AGI experiment ${code}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-research-blue">
          ANDROMEDA RESEARCH · TRACK A (EMPIRICAL BENCHMARKS)
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          AGI Research
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Evaluates generalisation, continual learning, cross-domain reasoning,
          and capability vector I = (L, R, T, M, D, G, C, S). Project Andromeda
          does not claim AGI has been achieved.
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

      {/* Dual Cognitive State Snapshot */}
      {snapshot && (
        <section className="grid gap-px border border-hairline bg-hairline text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-surface p-4">
            <div className="font-mono text-[10px] text-ink-muted">
              H(t) · StaticOS HUMAN STATE
            </div>
            <div className="mt-2 space-y-1 font-mono text-[11px] text-ink-secondary">
              <div>Memories: {snapshot.human_state_h.cognitive_memories}</div>
              <div>Genome Nodes: {snapshot.human_state_h.genome_nodes}</div>
              <div>Reasoning: {snapshot.human_state_h.reasoning_records}</div>
            </div>
          </div>
          <div className="bg-surface p-4">
            <div className="font-mono text-[10px] text-research-violet">
              A(t) · Metaphor AI STATE
            </div>
            <div className="mt-2 space-y-1 font-mono text-[11px] text-ink-secondary">
              <div>Analyses: {snapshot.ai_state_a.ai_reasoning_records}</div>
              <div>AI Memory: {snapshot.ai_state_a.ai_memory_items}</div>
              <div>Concepts: {snapshot.ai_state_a.ai_concept_proposals}</div>
            </div>
          </div>
          <div className="bg-surface p-4">
            <div className="font-mono text-[10px] text-emerald-600 dark:text-emerald-300">
              E(t) · VERIFIED SHARED
            </div>
            <div className="mt-2 font-mono text-[11px] text-ink-secondary">
              Promoted Objects:{" "}
              {snapshot.shared_evidence_e.verified_shared_knowledge_objects}
            </div>
          </div>
          <div className="bg-surface p-4">
            <div className="font-mono text-[10px] text-research-blue">
              U(t) = Φ(H(t), A(t), E(t))
            </div>
            <div className="mt-2 space-y-1 font-mono text-[11px] text-ink-secondary">
              <div>
                Sessions: {String(snapshot.unified_state_u.collaboration_sessions)}
              </div>
              <div>
                Verifications:{" "}
                {String(snapshot.unified_state_u.verification_runs)}
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleRegister}
          className="space-y-2.5 border border-hairline bg-surface p-5 text-xs lg:col-span-5"
        >
          <h2 className="text-sm font-semibold text-ink">
            Register AGI Experiment
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Experiment Code"
              className="border border-hairline bg-canvas px-3 py-1.5 font-mono text-ink"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border border-hairline bg-canvas px-2.5 py-1.5 text-ink"
            >
              <option value="generalisation">Generalisation</option>
              <option value="continual_learning">Continual Learning</option>
              <option value="cross_domain_reasoning">Cross-Domain Reasoning</option>
              <option value="abstract_reasoning">Abstract Reasoning</option>
              <option value="planning">Planning</option>
              <option value="memory">Memory</option>
              <option value="scientific_problem_solving">Scientific Problem Solving</option>
            </select>
          </div>
          <input
            type="text"
            required
            placeholder="Experiment title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <textarea
            required
            rows={3}
            placeholder="Falsifiable research hypothesis"
            value={hypothesis}
            onChange={(e) => setHypothesis(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <input
            type="text"
            required
            placeholder="Dataset name"
            value={datasetName}
            onChange={(e) => setDatasetName(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <input
            type="text"
            required
            placeholder="Baseline description"
            value={baseline}
            onChange={(e) => setBaseline(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <button
            type="submit"
            className="w-full bg-research-blue px-3 py-2 font-medium text-white hover:opacity-90"
          >
            Register AGI Experiment
          </button>
        </form>

        <div className="space-y-4 border border-hairline bg-surface p-5 text-xs lg:col-span-7">
          <h2 className="text-sm font-semibold text-ink">
            Registered AGI Experiments ({experiments.length}) · Runs ({runs.length})
          </h2>
          {experiments.length === 0 ? (
            <p className="text-ink-secondary">
              No AGI experiments registered yet.
            </p>
          ) : (
            <div className="space-y-3">
              {experiments.map((exp) => (
                <div
                  key={exp.id}
                  className="border border-hairline bg-canvas p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] text-research-blue">
                        {exp.experiment_code} · {exp.category}
                      </span>
                      <div className="font-semibold text-ink">{exp.title}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await andromedaApi.runAgiExperiment(
                          token,
                          exp.id,
                          { evaluation_mode: "z3_symbolic_suite", run_seed: 42 }
                        );
                        setNotice(
                          `Executed Z3 symbolic suite on ${exp.experiment_code}: accuracy=${String(r.metrics_json.accuracy)}`
                        );
                        await loadData();
                      }}
                      className="border border-research-blue bg-research-blue/10 px-2.5 py-1 font-mono text-[10px] text-research-blue hover:bg-research-blue/20"
                    >
                      Run Z3 Suite
                    </button>
                  </div>
                  <p className="mt-1.5 text-ink-secondary">{exp.hypothesis}</p>
                </div>
              ))}
            </div>
          )}

          {runs.length > 0 && (
            <div className="space-y-2 border-t border-hairline pt-3">
              <div className="font-mono text-[10px] uppercase text-ink-muted">
                Observed Run Results
              </div>
              {runs.map((r) => (
                <div
                  key={r.id}
                  className="border border-hairline bg-canvas p-3 font-mono text-[11px]"
                >
                  <div className="text-ink">
                    {r.run_mode} · seed {r.run_seed} · metrics:{" "}
                    {JSON.stringify(r.metrics_json)}
                  </div>
                  <div className="mt-1 text-ink-muted">
                    I = {JSON.stringify(r.capability_vector_json)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
