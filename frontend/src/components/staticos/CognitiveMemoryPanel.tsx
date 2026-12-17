"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { andromedaApi, CognitiveMemoryItem } from "@/lib/api";

export function CognitiveMemoryPanel({ token }: { token: string | null }) {
  const [memories, setMemories] = useState<CognitiveMemoryItem[]>([]);
  const [domainFilter, setDomainFilter] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [memoryKind, setMemoryKind] =
    useState<CognitiveMemoryItem["memory_kind"]>("semantic");
  const [domain, setDomain] = useState("general");
  const [tagsRaw, setTagsRaw] = useState("");
  const [confidence, setConfidence] = useState(0.75);

  const loadMemories = useCallback(async () => {
    if (!token) return;
    try {
      const items = await andromedaApi.listMemories(
        token,
        domainFilter.trim() || undefined
      );
      setMemories(items);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load memories.");
    }
  }, [token, domainFilter]);

  useEffect(() => {
    loadMemories();
  }, [loadMemories]);

  if (!token) {
    return (
      <div className="border border-hairline bg-surface p-6 text-xs text-ink-secondary">
        Authenticate in <strong className="text-ink">Governance and Security</strong>{" "}
        to inspect, create, edit, or delete your isolated StaticOS Cognitive Memory records.
      </div>
    );
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      await andromedaApi.createMemory(token, {
        title,
        content,
        memory_kind: memoryKind,
        domain,
        tags: tagsRaw
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        confidence,
      });
      setTitle("");
      setContent("");
      setTagsRaw("");
      await loadMemories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save memory.");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleCreate}
        className="space-y-3 border border-hairline bg-surface p-5 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">
            Record Cognitive Memory
          </h2>
          <span className="font-mono text-[10px] text-ink-muted">
            PRIVATE HUMAN STORE
          </span>
        </div>

        {error && (
          <div className="rounded border border-red-500/40 bg-red-950/30 p-2 text-xs text-red-200">
            {error}
          </div>
        )}

        <input
          type="text"
          required
          placeholder="Memory title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border border-hairline bg-canvas px-3 py-2 text-xs text-ink"
        />
        <textarea
          required
          rows={4}
          placeholder="Observation, conceptual note, or human intuition..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full rounded border border-hairline bg-canvas px-3 py-2 text-xs text-ink"
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={memoryKind}
            onChange={(e) =>
              setMemoryKind(
                e.target.value as CognitiveMemoryItem["memory_kind"]
              )
            }
            className="rounded border border-hairline bg-canvas px-2.5 py-2 text-xs text-ink"
          >
            <option value="semantic">Semantic</option>
            <option value="episodic">Episodic</option>
            <option value="procedural">Procedural</option>
            <option value="observation">Observation</option>
            <option value="question">Question</option>
          </select>
          <input
            type="text"
            placeholder="Domain (e.g. physics)"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="rounded border border-hairline bg-canvas px-3 py-2 text-xs text-ink"
          />
        </div>
        <input
          type="text"
          placeholder="Tags (comma-separated)"
          value={tagsRaw}
          onChange={(e) => setTagsRaw(e.target.value)}
          className="w-full rounded border border-hairline bg-canvas px-3 py-2 text-xs text-ink"
        />
        <label className="block text-xs text-ink-muted">
          Confidence Prior: <span className="font-mono text-ink">{confidence.toFixed(2)}</span>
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
          className="w-full rounded bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-500"
        >
          Save to StaticOS Memory
        </button>
      </form>

      <div className="space-y-4 border border-hairline bg-surface p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">
            Personal Memory Records ({memories.length})
          </h2>
          <input
            type="text"
            placeholder="Filter by domain..."
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            className="rounded border border-hairline bg-canvas px-2.5 py-1 text-xs text-ink"
          />
        </div>

        {memories.length === 0 ? (
          <div className="rounded border border-hairline bg-canvas p-6 text-center text-xs text-ink-muted">
            No cognitive memory records stored yet. Records stay isolated from
            Metaphor unless explicitly authorized.
          </div>
        ) : (
          <div className="space-y-3">
            {memories.map((m) => (
              <div
                key={m.id}
                className="rounded border border-hairline bg-canvas p-4 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-ink">{m.title}</h3>
                    <div className="mt-0.5 font-mono text-[10px] text-ink-muted">
                      {m.memory_kind.toUpperCase()} · {m.domain} · conf{" "}
                      {m.confidence.toFixed(2)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {m.is_authorized_for_core ? (
                      <span className="rounded border border-blue-500/40 bg-blue-950/40 px-2 py-0.5 font-mono text-[10px] text-blue-300">
                        SHARED TO CORE
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          await andromedaApi.authorizeMemoryForCore(token, m.id);
                          await loadMemories();
                        }}
                        className="rounded border border-hairline px-2 py-0.5 font-mono text-[10px] text-ink-secondary hover:border-blue-500/50 hover:text-ink"
                      >
                        Authorize Share
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        await andromedaApi.deleteMemory(token, m.id);
                        await loadMemories();
                      }}
                      className="rounded border border-red-500/40 px-2 py-0.5 font-mono text-[10px] text-red-300 hover:bg-red-950/40"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-ink-secondary">
                  {m.content}
                </p>
                {m.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded border border-hairline px-1.5 py-0.5 font-mono text-[10px] text-ink-muted"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
