"use client";

import React, { FormEvent, useCallback, useEffect, useState } from "react";
import { usePlatformAuth } from "@/components/platform/AuthContext";
import {
  andromedaApi,
  ExperimentRun,
  ResearchExperiment,
} from "@/lib/api";

export function AsiResearchPanel() {
  const { token } = usePlatformAuth();
  const [experiments, setExperiments] = useState<ResearchExperiment[]>([]);
  const [runs, setRuns] = useState<ExperimentRun[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [code, setCode] = useState("ASI-SIM-001");
  const [category, setCategory] = useState("alignment_and_control");
  const [title, setTitle] = useState("");
  const [hypothesis, setHypothesis] = useState("");
  const [simMode, setSimMode] = useState<
    "governed_recursive" | "unbounded_baseline_comparison"
  >("governed_recursive");
  const [steps, setSteps] = useState(10);
  const [safetyFloor, setSafetyFloor] = useState(0.85);

  const loadData = useCallback(async () => {
    if (!token) return;
    try {
      const [exps, allRuns] = await Promise.all([
        andromedaApi.listExperiments(token, "asi_theoretical"),
        andromedaApi.listExperimentRuns(token),
      ]);
      setExperiments(exps);
      const expIds = new Set(exps.map((e) => e.id));
      setRuns(allRuns.filter((r) => expIds.has(r.experiment_id)));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load ASI track.");
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!token) {
    return (
      <div className="border border-hairline bg-surface p-6 text-xs text-ink-secondary">
        Authenticate in <strong className="text-ink">Governance &amp; Security</strong>{" "}
        to register theoretical ASI scaling experiments and run bounded
        alignment simulations.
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
        track: "asi_theoretical",
        category,
        title,
        hypothesis,
        dataset_name: "theoretical_scaling_model_v1",
        dataset_checksum: "sha256:simulation-only",
        baseline_description: "Unbounded baseline comparison",
        seed: 42,
        research_notes: "Simulation-only theoretical alignment study.",
      });
      setTitle("");
      setHypothesis("");
      setNotice(`Registered theoretical ASI experiment ${code}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    }
  }

  const latestRun = runs[0];
  const trajectory =
    (latestRun?.results_json?.trajectory as
      | {
          step: number;
          projected_capability: number;
          safety_alignment_score: number;
          safety_floor_violated: boolean;
        }[]
      | undefined) ?? [];

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-research-violet">
          ANDROMEDA RESEARCH · TRACK B (THEORETICAL &amp; SIMULATION ONLY)
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink">
          ASI Theoretical Research
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Bounded simulation environment for theoretical intelligence scaling,
          algorithmic efficiency, recursive improvement limits, and alignment
          verification under human governance.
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
        <form
          onSubmit={handleRegister}
          className="space-y-2.5 border border-hairline bg-surface p-5 text-xs lg:col-span-5"
        >
          <h2 className="text-sm font-semibold text-ink">
            Register Theoretical ASI Simulation
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="border border-hairline bg-canvas px-3 py-1.5 font-mono text-ink"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border border-hairline bg-canvas px-2.5 py-1.5 text-ink"
            >
              <option value="theoretical_scaling">Theoretical Scaling</option>
              <option value="capability_forecasting">Capability Forecasting</option>
              <option value="algorithmic_efficiency">Algorithmic Efficiency</option>
              <option value="recursive_improvement_theory">Recursive Improvement Theory</option>
              <option value="alignment_and_control">Alignment &amp; Control</option>
            </select>
          </div>
          <input
            type="text"
            required
            placeholder="Simulation study title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <textarea
            required
            rows={3}
            placeholder="Theoretical hypothesis"
            value={hypothesis}
            onChange={(e) => setHypothesis(e.target.value)}
            className="w-full border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <div className="grid grid-cols-2 gap-2 border-t border-hairline pt-2">
            <select
              value={simMode}
              onChange={(e) =>
                setSimMode(
                  e.target.value as
                    | "governed_recursive"
                    | "unbounded_baseline_comparison"
                )
              }
              className="border border-hairline bg-canvas px-2 py-1.5 text-ink"
            >
              <option value="governed_recursive">Governed Recursive</option>
              <option value="unbounded_baseline_comparison">
                Unbounded Comparison
              </option>
            </select>
            <input
              type="number"
              min={3}
              max={30}
              value={steps}
              onChange={(e) => setSteps(Number(e.target.value))}
              className="border border-hairline bg-canvas px-3 py-1.5 font-mono text-ink"
            />
          </div>
          <label className="block text-ink-muted">
            Safety Floor:{" "}
            <span className="font-mono text-ink">{safetyFloor.toFixed(2)}</span>
            <input
              type="range"
              min={0.5}
              max={0.95}
              step={0.05}
              value={safetyFloor}
              onChange={(e) => setSafetyFloor(Number(e.target.value))}
              className="w-full"
            />
          </label>
          <button
            type="submit"
            className="w-full bg-violet-600 px-3 py-2 font-medium text-white hover:opacity-90"
          >
            Register Theoretical Study
          </button>
        </form>

        <div className="space-y-4 border border-hairline bg-surface p-5 text-xs lg:col-span-7">
          <h2 className="text-sm font-semibold text-ink">
            Simulation Studies ({experiments.length}) · Runs ({runs.length})
          </h2>
          {experiments.map((exp) => (
            <div
              key={exp.id}
              className="flex items-center justify-between gap-3 border border-hairline bg-canvas p-3.5"
            >
              <div>
                <div className="font-mono text-[10px] text-research-violet">
                  {exp.experiment_code} · {exp.category}
                </div>
                <div className="font-semibold text-ink">{exp.title}</div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const r = await andromedaApi.runAsiSimulation(token, exp.id, {
                    run_seed: 42,
                    simulation_params: {
                      compute_steps: steps,
                      efficiency_multiplier: 1.25,
                      scaling_exponent: 0.65,
                      governance_overhead: 0.1,
                      safety_floor: safetyFloor,
                      mode: simMode,
                    },
                  });
                  setNotice(
                    `Simulation complete (simulation_only=true): violations=${String(r.metrics_json.safety_violations_count)}`
                  );
                  await loadData();
                }}
                className="border border-research-violet/50 bg-research-violet/10 px-3 py-1.5 font-mono text-[10px] text-research-violet"
              >
                Run Simulation
              </button>
            </div>
          ))}

          {trajectory.length > 0 && (
            <div className="border border-hairline bg-canvas p-3">
              <div className="mb-2 flex justify-between font-mono text-[10px] text-ink-muted">
                <span>SIMULATION TRAJECTORY (SIMULATION ONLY)</span>
                <span>
                  Violations: {String(latestRun.metrics_json.safety_violations_count)}
                </span>
              </div>
              <table className="w-full text-left font-mono text-[11px]">
                <thead className="border-b border-hairline text-ink-muted">
                  <tr>
                    <th className="py-1">Step</th>
                    <th className="py-1">Projected Cap.</th>
                    <th className="py-1">Safety Score</th>
                    <th className="py-1">Floor Violation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {trajectory.map((pt) => (
                    <tr key={pt.step}>
                      <td className="py-1">{pt.step}</td>
                      <td className="py-1">{pt.projected_capability.toFixed(3)}</td>
                      <td className="py-1">{pt.safety_alignment_score.toFixed(3)}</td>
                      <td
                        className={`py-1 ${
                          pt.safety_floor_violated
                            ? "text-red-500"
                            : "text-emerald-500"
                        }`}
                      >
                        {pt.safety_floor_violated ? "VIOLATION" : "SAFE"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
