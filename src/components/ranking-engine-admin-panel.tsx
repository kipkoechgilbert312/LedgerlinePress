/**
 * Desk → Ranking: weights, exclusions, featured placements, analytics.
 * Ranking controls homepage visibility only — not earnings or payouts.
 */
import { useEffect, useState } from "react";
import {
  listRankingMethodsFn,
  getRankingSettingsFn,
  saveRankingSettingsFn,
  getRankingAnalyticsFn,
} from "@/lib/news/api-functions";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";
import { BarChart, ChartCard } from "@/components/admin-charts";

const WEIGHT_LABELS: Record<string, string> = {
  engagement: "Reader engagement",
  readingQuality: "Reading quality & completion",
  freshness: "Freshness & recency",
  sharing: "Sharing & social activity",
  editorialQuality: "Editorial quality",
  personalRelevance: "Personal relevance",
  communityImpact: "Community impact",
  usefulness: "Content usefulness",
};

export function RankingEngineAdminPanel() {
  const [meta, setMeta] = useState<any>(null);
  const [methods, setMethods] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({
    weights: {},
    excludedIds: [],
    excludedSlugs: [],
    featuredIds: [],
    featuredSlugs: [],
    maxHomepageAppearances: 2,
    newContentBoostHours: 48,
    newContentBoostFactor: 1.35,
    enabled: true,
  });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("");
  const [group, setGroup] = useState("all");
  const [analyticsMethod, setAnalyticsMethod] = useState("todays-essential-reading");
  const [analytics, setAnalytics] = useState<any>(null);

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
        const s = await getRankingSettingsFn();
        if (s) setSettings((prev: any) => ({ ...prev, ...s, weights: s.weights || prev.weights }));
      } catch {
        /* need staff session */
      }
    })();
  }, []);

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      const next = await saveRankingSettingsFn({
        data: {
          weights: settings.weights,
          excludedIds: String(settings.excludedIdsText ?? (settings.excludedIds || []).join("\n"))
            .split(/[\n,]/)
            .map((s: string) => s.trim())
            .filter(Boolean),
          excludedSlugs: String(settings.excludedSlugsText ?? (settings.excludedSlugs || []).join("\n"))
            .split(/[\n,]/)
            .map((s: string) => s.trim())
            .filter(Boolean),
          featuredIds: String(settings.featuredIdsText ?? (settings.featuredIds || []).join("\n"))
            .split(/[\n,]/)
            .map((s: string) => s.trim())
            .filter(Boolean),
          featuredSlugs: String(settings.featuredSlugsText ?? (settings.featuredSlugs || []).join("\n"))
            .split(/[\n,]/)
            .map((s: string) => s.trim())
            .filter(Boolean),
          maxHomepageAppearances: Number(settings.maxHomepageAppearances) || 2,
          newContentBoostHours: Number(settings.newContentBoostHours) || 48,
          newContentBoostFactor: Number(settings.newContentBoostFactor) || 1.35,
          enabled: settings.enabled !== false,
        },
      });
      setSettings((prev: any) => ({ ...prev, ...next }));
      setMsg("Ranking settings saved. Homepage automatic sections refresh within ~25s. Earnings are not affected.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function loadAnalytics() {
    setBusy(true);
    try {
      const a = await getRankingAnalyticsFn({ data: { method: analyticsMethod, limit: 12 } });
      setAnalytics(a);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Analytics failed");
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

  const weights = settings.weights || {};

  return (
    <section className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl text-ink">Content Discovery & Ranking Engine</h2>
        <p className="mt-1 max-w-3xl text-sm text-mute">
          {meta?.methodCount || methods.length}+ ranking methods. Controls <strong>homepage visibility only</strong> —
          creator earnings and payout eligibility are calculated separately and are never modified here.
        </p>
        {meta?.features ? (
          <ul className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wide text-mute">
            {Object.entries(meta.features).map(([k, v]) =>
              v ? (
                <li key={k} className="rounded-full border border-line bg-card px-2 py-0.5">
                  {k}
                </li>
              ) : null,
            )}
          </ul>
        ) : null}
      </div>

      {msg ? <p className="rounded-lg border border-line bg-card px-3 py-2 text-sm text-claret">{msg}</p> : null}

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
        <h3 className="font-semibold text-ink">Overall discovery score weights</h3>
        <p className="mt-1 text-xs text-mute">Normalised to sum to 1.0 on save. Used by automatic / hybrid sections.</p>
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
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    weights: { ...weights, [k]: Number(e.target.value) },
                  })
                }
              />
            </Field>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
        <h3 className="font-semibold text-ink">Rotation, new content & placements</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Field label="Max homepage appearances per story">
            <input
              type="number"
              min={1}
              max={6}
              className={inputClass}
              value={settings.maxHomepageAppearances ?? 2}
              onChange={(e) => setSettings({ ...settings, maxHomepageAppearances: Number(e.target.value) })}
            />
          </Field>
          <Field label="New-content boost window (hours)">
            <input
              type="number"
              min={1}
              max={168}
              className={inputClass}
              value={settings.newContentBoostHours ?? 48}
              onChange={(e) => setSettings({ ...settings, newContentBoostHours: Number(e.target.value) })}
            />
          </Field>
          <Field label="New-content boost factor">
            <input
              type="number"
              step="0.05"
              min={1}
              max={3}
              className={inputClass}
              value={settings.newContentBoostFactor ?? 1.35}
              onChange={(e) => setSettings({ ...settings, newContentBoostFactor: Number(e.target.value) })}
            />
          </Field>
        </div>
        <p className="mt-2 text-xs text-mute">
          Rotation stops the same story dominating every section. New quality work gets a temporary boost so it can be
          discovered.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Excluded article IDs (one per line)">
            <textarea
              className={areaClass}
              rows={3}
              placeholder="uuid…"
              value={settings.excludedIdsText ?? (settings.excludedIds || []).join("\n")}
              onChange={(e) => setSettings({ ...settings, excludedIdsText: e.target.value })}
            />
          </Field>
          <Field label="Excluded slugs (one per line)">
            <textarea
              className={areaClass}
              rows={3}
              placeholder="my-story-slug"
              value={settings.excludedSlugsText ?? (settings.excludedSlugs || []).join("\n")}
              onChange={(e) => setSettings({ ...settings, excludedSlugsText: e.target.value })}
            />
          </Field>
          <Field label="Featured article IDs (organic still separate from ads)">
            <textarea
              className={areaClass}
              rows={3}
              value={settings.featuredIdsText ?? (settings.featuredIds || []).join("\n")}
              onChange={(e) => setSettings({ ...settings, featuredIdsText: e.target.value })}
            />
          </Field>
          <Field label="Featured slugs">
            <textarea
              className={areaClass}
              rows={3}
              value={settings.featuredSlugsText ?? (settings.featuredSlugs || []).join("\n")}
              onChange={(e) => setSettings({ ...settings, featuredSlugsText: e.target.value })}
            />
          </Field>
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.enabled !== false}
            onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
          />
          Ranking engine enabled
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={btnClass + " bg-claret text-white"} disabled={busy} onClick={() => void save()}>
            Save ranking settings
          </button>
          <button
            type="button"
            className={btnLine}
            disabled={busy}
            onClick={() =>
              setSettings({
                ...settings,
                weights: {
                  engagement: 0.25,
                  readingQuality: 0.2,
                  freshness: 0.15,
                  sharing: 0.1,
                  editorialQuality: 0.1,
                  personalRelevance: 0.1,
                  communityImpact: 0.05,
                  usefulness: 0.05,
                },
                maxHomepageAppearances: 2,
                newContentBoostHours: 48,
                newContentBoostFactor: 1.35,
              })
            }
          >
            Reset recommended defaults
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
        <h3 className="font-semibold text-ink">Rank analytics — why content ranks</h3>
        <p className="mt-1 text-xs text-mute">Inspect scores and reasons for a ranking method (staff only).</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <select
            className={inputClass}
            value={analyticsMethod}
            onChange={(e) => setAnalyticsMethod(e.target.value)}
          >
            {methods.slice(0, 80).map((m) => (
              <option key={m.key} value={m.key}>
                {m.title}
              </option>
            ))}
          </select>
          <button type="button" className={btnLine} disabled={busy} onClick={() => void loadAnalytics()}>
            Load analytics
          </button>
        </div>
        {analytics?.items?.length ? (
          <div className="mt-4 space-y-4">
          <ChartCard title="Score by item" subtitle="Top items for this method">
            <BarChart
              data={analytics.items.slice(0, 12).map((it: any) => ({ label: String(it.title || "Untitled"), value: Number(it.score) || 0 }))}
              format={(n) => n.toFixed(2)}
              ariaLabel="Ranking score by item"
              height={260}
            />
          </ChartCard>
          <ol className="space-y-2 text-sm">
            {analytics.items.map((it: any) => (
              <li key={it.id} className="rounded-lg border border-line/80 px-3 py-2">
                <div className="font-semibold text-ink">
                  #{it.rank} {it.title}
                </div>
                <div className="text-xs text-mute">
                  score {it.score != null ? Number(it.score).toFixed(3) : "—"}
                  {it.isFeaturedPlacement ? " · featured placement" : ""}
                  {it.isNewBoost ? " · new boost" : ""}
                </div>
                <div className="mt-1 text-[11px] text-mute">{(it.reasons || []).join(" · ")}</div>
              </li>
            ))}
          </ol>
          </div>
        ) : null}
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
          Showing {filtered.length} of {methods.length}. Pair with Editorial sections (selection mode / slug) for homepage
          blocks.
        </p>
        <ul className="mt-4 max-h-[24rem] space-y-2 overflow-y-auto text-sm">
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
          <p className="mt-3 text-xs font-semibold text-ink">
            Fair creator rewards: ranking visibility is independent of earnings eligibility and reward calculations.
          </p>
        </div>
      ) : null}
    </section>
  );
}
