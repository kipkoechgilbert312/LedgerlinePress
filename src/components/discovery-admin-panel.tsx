/**
 * Content Distribution & Discovery — admin controls for mixed feed, weights, matrix, analytics.
 * Complements DistributionAdminPanel (ads / WRR placements).
 */
import { useEffect, useState } from "react";
import {
  getDiscoverySettingsFn,
  adminSaveDiscoverySettingsFn,
  getDiscoveryAnalyticsFn,
} from "@/lib/news/api-functions";
import { btnClass, btnLine, inputClass, Field } from "@/components/ui";

const TYPE_KEYS = [
  "article",
  "job",
  "entertainment",
  "meme",
  "joke",
  "community",
  "event",
  "ad",
  "poll",
  "business",
];

const PLACEMENTS = [
  "story_after",
  "job_detail",
  "entertainment_detail",
  "discover_feed",
  "home_discover",
  "search_related",
];

export function DiscoveryAdminPanel() {
  const [settings, setSettings] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [matrix, setMatrix] = useState<Record<string, string[]>>({});

  async function refresh() {
    try {
      const [s, a] = await Promise.all([
        getDiscoverySettingsFn().catch(() => null),
        getDiscoveryAnalyticsFn().catch(() => null),
      ]);
      setSettings(s);
      setWeights({ ...(s?.typeWeights || {}) });
      setMatrix({ ...(s?.placementMatrix || {}) });
      setAnalytics(a);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Load failed");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function save(patch: Record<string, any> = {}) {
    setBusy(true);
    try {
      await adminSaveDiscoverySettingsFn({
        data: {
          ...settings,
          ...patch,
          typeWeights: weights,
          placementMatrix: matrix,
        },
      });
      setMsg("Discovery settings saved.");
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  if (!settings) {
    return (
      <section className="rounded-2xl border border-line bg-card p-6">
        <p className="text-sm text-mute">Loading discovery controls…</p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl text-ink">Content Distribution & Discovery</h2>
        <p className="text-sm text-mute">
          Cross-category recommendations, Discover feed weights, placement matrix and exposure analytics.
          Public feeds: <a className="text-claret underline" href="/discover">/discover</a>
        </p>
        {msg ? <p className="mt-2 text-sm text-teal-800">{msg}</p> : null}
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
        <h3 className="font-semibold">Engine switches</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              ["mixedEnabled", "Mixed-content discovery"],
              ["crossCategory", "Cross-category recommendations"],
              ["personalization", "Personalization (privacy-conscious)"],
              ["trendingEnabled", "Trending distribution"],
              ["fairRotation", "Fair rotation"],
              ["exposureTracking", "Exposure tracking"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={!!settings[key]}
                onChange={(e) => setSettings({ ...settings, [key]: e.target.checked })}
              />
              {label}
            </label>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Max same type in one rail">
            <input
              className={inputClass}
              type="number"
              min={1}
              max={6}
              value={settings.diversityMaxSameType ?? 2}
              onChange={(e) =>
                setSettings({ ...settings, diversityMaxSameType: Number(e.target.value) || 2 })
              }
            />
          </Field>
          <Field label="Max same author in one rail">
            <input
              className={inputClass}
              type="number"
              min={1}
              max={6}
              value={settings.diversityMaxSameAuthor ?? 2}
              onChange={(e) =>
                setSettings({ ...settings, diversityMaxSameAuthor: Number(e.target.value) || 2 })
              }
            />
          </Field>
        </div>
        <button type="button" className={btnClass} disabled={busy} onClick={() => void save()}>
          {busy ? "Saving…" : "Save switches"}
        </button>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
        <h3 className="font-semibold">Category type weights (relative)</h3>
        <p className="text-xs text-mute">Higher weight → more frequent appearance in mixed feeds (weighted rotation).</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TYPE_KEYS.map((k) => (
            <label key={k} className="flex items-center justify-between gap-2 text-sm">
              <span className="capitalize">{k}</span>
              <input
                className={inputClass + " w-20"}
                type="number"
                min={0}
                max={100}
                value={weights[k] ?? 0}
                onChange={(e) => setWeights({ ...weights, [k]: Number(e.target.value) || 0 })}
              />
            </label>
          ))}
        </div>
        <button type="button" className={btnLine} disabled={busy} onClick={() => void save()}>
          Save weights
        </button>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
        <h3 className="font-semibold">Placement matrix</h3>
        <p className="text-xs text-mute">
          Comma-separated content kinds allowed in each placement (e.g. article,job,meme,ad).
        </p>
        <div className="space-y-2">
          {PLACEMENTS.map((p) => (
            <Field key={p} label={p}>
              <input
                className={inputClass}
                value={(matrix[p] || []).join(",")}
                onChange={(e) =>
                  setMatrix({
                    ...matrix,
                    [p]: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </Field>
          ))}
        </div>
        <button type="button" className={btnLine} disabled={busy} onClick={() => void save()}>
          Save placement matrix
        </button>
      </div>

      {analytics ? (
        <div className="rounded-2xl border border-line bg-card p-4">
          <h3 className="font-semibold">7-day discovery analytics</h3>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase text-mute">By placement</p>
              <ul className="mt-2 max-h-48 overflow-auto text-sm divide-y divide-line">
                {(analytics.byPlacement || []).map((r: any, i: number) => (
                  <li key={i} className="flex justify-between py-1.5">
                    <span>
                      {r.placement || "(none)"} · {r.event_type}
                    </span>
                    <span className="font-semibold">{r.n}</span>
                  </li>
                ))}
                {!(analytics.byPlacement || []).length ? (
                  <li className="py-4 text-mute">No events yet.</li>
                ) : null}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-mute">Top clicks</p>
              <ul className="mt-2 max-h-48 overflow-auto text-sm divide-y divide-line">
                {(analytics.topContent || []).map((r: any, i: number) => (
                  <li key={i} className="flex justify-between gap-2 py-1.5">
                    <span className="truncate">{r.content_key}</span>
                    <span className="font-semibold shrink-0">{r.n}</span>
                  </li>
                ))}
                {!(analytics.topContent || []).length ? (
                  <li className="py-4 text-mute">No clicks yet.</li>
                ) : null}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
