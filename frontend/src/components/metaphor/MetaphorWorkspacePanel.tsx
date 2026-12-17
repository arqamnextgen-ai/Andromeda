"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  AIAdaptationProposal,
  AIMemoryItem,
  AIReasoningRecord,
  andromedaApi,
  MetaphorProviderStatus,
  SymbolicCheckResult,
} from "@/lib/api";

export function MetaphorWorkspacePanel({ token }: { token: string | null }) {
  const [providers, setProviders] = useState<MetaphorProviderStatus[]>([]);
  const [reasonings, setReasonings] = useState<AIReasoningRecord[]>([]);
  const [memories, setMemories] = useState<AIMemoryItem[]>([]);
  const [adaptations, setAdaptations] = useState<AIAdaptationProposal[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Analysis form
  const [problemId, setProblemId] = useState("prob-001");
  const [domain, setDomain] = useState("mathematics");
  const [statement, setStatement] = useState("");
  const [providerName, setProviderName] = useState("metaphor-dev-stub");

  // Z3 Symbolic Checker
  const [varsRaw, setVarsRaw] = useState("x:int, y:int");
  const [constraintsRaw, setConstraintsRaw] = useState("x + y == 10\nx > 6\ny >= 1");
  const [conjecture, setConjecture] = useState("");
  const [symResult, setSymResult] = useState<SymbolicCheckResult | null>(null);

  // Adaptation Proposal
  const [targetComp, setTargetComp] = useState("");
  const [proposedChange, setProposedChange] = useState("");
  const [rationale, setRationale] = useState("");

  const loadMetaphor = useCallback(async () => {
    if (!token) return;
    try {
      const [prov, reas, mems, adapts] = await Promise.all([
        andromedaApi.getMetaphorProviders(token),
        andromedaApi.listAIReasoning(token),
        andromedaApi.listAIMemories(token),
        andromedaApi.listAdaptations(token),
      ]);
      setProviders(prov);
      setReasonings(reas);
      setMemories(mems);
      setAdaptations(adapts);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load Metaphor state.");
    }
  }, [token]);

  useEffect(() => {
    loadMetaphor();
  }, [loadMetaphor]);

  if (!token) {
    return (
      <div className="border border-hairline bg-surface p-6 text-xs text-ink-secondary">
        Authenticate in <strong className="text-ink">Governance and Security</strong>{" "}
        to inspect Metaphor provider adapters, run Z3 symbolic checks, or invoke
        independent AI analysis.
      </div>
    );
  }

  async function handleAnalyze(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      await andromedaApi.analyzeWithMetaphor(token, {
        problem_id: problemId,
        domain,
        statement,
        authorized_context: [],
        provider_name: providerName,
      });
      setStatement("");
      await loadMetaphor();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Metaphor analysis failed.");
    }
  }

  async function handleSymbolicCheck(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      const variables = varsRaw
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .map((pair) => {
          const [name, vt] = pair.split(":").map((s) => s.trim());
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
      const res = await andromedaApi.checkSymbolicConstraints(token, {
        variables,
        constraints,
        negate_conjecture: conjecture.trim() || undefined,
      });
      setSymResult(res);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Symbolic check failed.");
    }
  }

  async function handleAdaptation(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      await andromedaApi.submitAdaptation(token, {
        target_component: targetComp,
        proposed_change: proposedChange,
        rationale,
      });
      setTargetComp("");
      setProposedChange("");
      setRationale("");
      await loadMetaphor();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Adaptation submission failed.");
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* Provider Adapters */}
      <section className="border border-hairline bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">
            Registered Provider Adapters (Provider-Agnostic Boundary)
          </h2>
          <span className="font-mono text-[10px] text-violet-300">
            ISOLATED AI SUBSYSTEM
          </span>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {providers.map((p) => (
            <div
              key={p.provider_name}
              className="rounded border border-hairline bg-canvas p-3 text-xs"
            >
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-ink">{p.provider_name}</span>
                <span
                  className={
                    p.status === "ready"
                      ? "text-emerald-300"
                      : p.status === "stub_only"
                        ? "text-amber-300"
                        : "text-ink-muted"
                  }
                >
                  {p.status.toUpperCase()}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-ink-muted">{p.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Independent Analysis & Z3 Symbolic Engine */}
      <section className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAnalyze}
          className="space-y-2.5 border border-hairline bg-surface p-5 text-xs lg:col-span-6"
        >
          <h2 className="text-sm font-semibold text-ink">
            Independent Metaphor Problem Analysis
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              placeholder="Problem ID"
              value={problemId}
              onChange={(e) => setProblemId(e.target.value)}
              className="rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
            />
            <input
              type="text"
              required
              placeholder="Domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
            />
          </div>
          <select
            value={providerName}
            onChange={(e) => setProviderName(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-2.5 py-1.5 text-ink"
          >
            {providers.map((p) => (
              <option key={p.provider_name} value={p.provider_name}>
                {p.provider_name} ({p.status})
              </option>
            ))}
          </select>
          <textarea
            required
            rows={4}
            placeholder="Problem statement (analyzed without reading unshared StaticOS memory)..."
            value={statement}
            onChange={(e) => setStatement(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
          />
          <button
            type="submit"
            className="w-full rounded bg-violet-600 px-3 py-2 font-medium text-white hover:bg-violet-500"
          >
            Run Independent Metaphor Analysis
          </button>
        </form>

        <form
          onSubmit={handleSymbolicCheck}
          className="space-y-2.5 border border-hairline bg-surface p-5 text-xs lg:col-span-6"
        >
          <h2 className="text-sm font-semibold text-ink">
            Z3 Symbolic Reasoning Engine (AST-Safe SMT Solver)
          </h2>
          <input
            type="text"
            required
            placeholder="Variables (e.g. x:int, y:int)"
            value={varsRaw}
            onChange={(e) => setVarsRaw(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 font-mono text-ink"
          />
          <textarea
            required
            rows={3}
            placeholder="Constraints (one per line, e.g. x + y == 10)"
            value={constraintsRaw}
            onChange={(e) => setConstraintsRaw(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 font-mono text-ink"
          />
          <input
            type="text"
            placeholder="Optional conjecture to prove/refute (e.g. x > 5)"
            value={conjecture}
            onChange={(e) => setConjecture(e.target.value)}
            className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 font-mono text-ink"
          />
          <button
            type="submit"
            className="w-full rounded border border-violet-500/50 bg-violet-950/40 px-3 py-2 font-medium text-violet-200 hover:bg-violet-900/40"
          >
            Evaluate with Z3 Solver
          </button>
          {symResult && (
            <div className="rounded border border-hairline bg-canvas p-3 font-mono text-[11px]">
              <div className="text-violet-300">
                {symResult.engine} · {symResult.status.toUpperCase()}
              </div>
              <div className="mt-1 text-ink-secondary">{symResult.notes}</div>
              {Object.keys(symResult.model_witness).length > 0 && (
                <div className="mt-1 text-ink-muted">
                  Witness: {JSON.stringify(symResult.model_witness)}
                </div>
              )}
            </div>
          )}
        </form>
      </section>

      {/* AI Reasoning Ledger, Artificial Memory & Governance-Gated Adaptations */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 border border-hairline bg-surface p-5 text-xs lg:col-span-7">
          <h2 className="text-sm font-semibold text-ink">
            AI Reasoning Records ({reasonings.length}) · Artificial Memory (
            {memories.length})
          </h2>
          {reasonings.length === 0 ? (
            <p className="text-ink-muted">
              No Metaphor analyses recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {reasonings.map((r) => (
                <div
                  key={r.id}
                  className="rounded border border-violet-500/20 bg-graphite-900 p-3.5"
                >
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-violet-300">
                      {r.problem_id} · {r.provider_name}
                      {r.is_stub ? " [STUB]" : ""}
                    </span>
                    <span className="text-ink-muted">
                      conf {r.confidence.toFixed(2)} · Z3: {r.symbolic_status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-ink">{r.hypothesis}</p>
                  {r.uncertainty_notes.length > 0 && (
                    <ul className="mt-1.5 space-y-0.5 text-[11px] text-amber-200/80">
                      {r.uncertainty_notes.map((n, idx) => (
                        <li key={idx}>• {n}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3 border border-hairline bg-surface p-5 text-xs lg:col-span-5">
          <h2 className="text-sm font-semibold text-ink">
            Verified Adaptation Engine (Human Approval Required)
          </h2>
          <form onSubmit={handleAdaptation} className="space-y-2">
            <input
              type="text"
              required
              placeholder="Target component"
              value={targetComp}
              onChange={(e) => setTargetComp(e.target.value)}
              className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
            />
            <input
              type="text"
              required
              placeholder="Proposed adaptation"
              value={proposedChange}
              onChange={(e) => setProposedChange(e.target.value)}
              className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
            />
            <input
              type="text"
              required
              placeholder="Scientific rationale"
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              className="w-full rounded border border-hairline bg-canvas px-3 py-1.5 text-ink"
            />
            <button
              type="submit"
              className="w-full rounded border border-hairline bg-elevated px-3 py-1.5 font-medium text-ink hover:border-violet-500/50"
            >
              Submit to Governance Approval Queue
            </button>
          </form>
          {adaptations.map((a) => (
            <div
              key={a.id}
              className="rounded border border-hairline bg-canvas p-2.5"
            >
              <div className="font-mono text-[10px] text-violet-300">
                {a.target_component} · {a.status}
              </div>
              <div className="mt-1 text-ink-secondary">{a.proposed_change}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
