/**
 * Desk: Content Discovery & Ranking Engine — weights + method catalogue.
 */
import { useEffect, useState } from "react";
import {
  listRankingMethodsFn,
  getRankingWeightsFn,
  saveRankingWeightsFn,
} from "@/lib/news/api-functions";
import { btnClass, btnLine, inputClass, Field } from "@/components/ui";

const WEIGHT_LABELS: Record<string, string> = {
  engagement: "Reader engagement (25%)",
  readingQuality: "Reading quality & completion (20%)",
  freshness: "Freshness & recency (15%)",
  sharing: "Sharing & social activity (10%)",
  editorialQuality: "Editorial quality (10%)",
  personalRelevance: "Personal relevance (10%)",
  communityImpact: "Community impact (5%)",
  usefulness: "Content usefulness (5%)",
};

export function RankingEngineAdminPanel() {
  const [meta, setMeta] = useState<any>(null);
  const [methods, setMethods] = useState<any[]>([]);
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("");
  const [group, setGroup] = useState("all");

  useEffect(() => {
    void (async () => {
      try {
        const list = await listRankingMethodsFn();
        setMeta(list?.meta || null);
        setMethods(Array.isArray(list?.methods) ? list.methods : []);
      } catch (e) {
        setMsg(e instanceof Error ? e.message : "Failed to load methods");
      }
      try {
        const w = await getRankingWeightsFn();
        setWeights(w || {});
      } catch {
        /* public build may not have staff session in preview */
      }
    })();
  }, []);

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      const next = await saveRankingWeightsFn({ data: weights as any });
      setWeights(next || weights);
      setMsg("Ranking weights saved. Homepage automatic sections will use the new score on the next refresh.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  const groups = ["all", ...Array.from(new Set(methods.map((m) => m.group)))];
  const filtered = methods.filter((m) => {
    if (group !== "all" && m.group !== group) return false;
    if (!filter.trim()) return true;
    const q = filter.toLowerCase();
    return (
      String(m.title).toLowerCase().includes(q) ||
      String(m.key).toLowerCase().includes(q) ||
      String(m.description).toLowerCase().includes(q)
    );
  });

  return (
    <section className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl text-ink">Content Discovery & Ranking Engine</h2>
        <p className="mt-1 max-w-3xl text-sm text-mute">
          {meta?.methodCount || methods.length}+ ranking methods across articles, jobs, events, recipes and community
          content. Overall discovery score weights are adjustable below. Individual homepage sections choose a selection
          mode (manual, automatic, hybrid, popularity, trending…) in Editorial sections. Organic rankings never include
          paid boosts — sponsored placements stay labeled separately.
        </p>
      </div>

      {msg ? <p className="text-sm text-claret">{msg}</p> : null}

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
        <h3 className="font-semibold text-ink">Overall discovery score weights</h3>
        <p className="mt-1 text-xs text-mute">Values are normalised to sum to 1.0 when saved.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.keys(WEIGHT_LABELS).map((k) => (
            <Field key={k} label={WEIGHT_LABELS[k] || k}>
              <input
                type="number"
                step="0.01"
                min={0}
                max={1}
                className={inputClass}
                value={weights[k] ?? 0}
                onChange={(e) => setWeights({ ...weights, [k]: Number(e.target.value) })}
              />
            </Field>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={btnClass + " bg-claret text-white"} disabled={busy} onClick={() => void save()}>
            Save weights
          </button>
          <button
            type="button"
            className={btnLine}
            disabled={busy}
            onClick={() =>
              setWeights({
                engagement: 0.25,
                readingQuality: 0.2,
                freshness: 0.15,
                sharing: 0.1,
                editorialQuality: 0.1,
                personalRelevance: 0.1,
                communityImpact: 0.05,
                usefulness: 0.05,
              })
            }
          >
            Reset recommended defaults
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 className="font-semibold text-ink">Ranking methods catalogue</h3>
          <div className="flex flex-wrap gap-2">
            <select className={inputClass} value={group} onChange={(e) => setGroup(e.target.value)}>
              {groups.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <input
              className={inputClass}
              placeholder="Filter methods…"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        </div>
        <p className="mt-2 text-xs text-mute">
          Showing {filtered.length} of {methods.length}. Use matching Editorial section slugs / selection modes to drive
          homepage blocks automatically.
        </p>
        <ul className="mt-4 max-h-[28rem] space-y-2 overflow-y-auto text-sm">
          {filtered.map((m) => (
            <li key={m.key} className="rounded-lg border border-line/80 px-3 py-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold text-ink">{m.title}</span>
                <span className="text-[10px] font-bold uppercase tracking-wide text-mute">
                  {m.group} · {m.window} · {m.signal}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-mute">{m.description}</p>
              <p className="mt-1 font-mono text-[10px] text-mute">
                {m.key} · {(m.contentTypes || []).join(", ")}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {Array.isArray(meta?.rules) ? (
        <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
          <h3 className="font-semibold text-ink">Ranking integrity rules</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-mute">
            {meta.rules.map((r: string, i: number) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
