/**
 * Desk panel: front-page round-robin weights + per-page ads on/off.
 */
import { useEffect, useState } from "react";
import { btnClass, inputClass } from "@/components/ui";
import {
  adminListPageAdPoliciesFn,
  adminSetPageAdPolicyFn,
  adminSetLaneWeightFn,
  adminSaveRotationSettingsFn,
  getAdminLaneWeightsFn,
  getHomeRotationSettingsFn,
} from "@/lib/news/frontpage-policy-function";

export function AdminFrontpageMonetizePanel() {
  const [pages, setPages] = useState<any[]>([]);
  const [weights, setWeights] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [msg, setMsg] = useState("");

  async function reload() {
    const [p, w, s] = await Promise.all([
      adminListPageAdPoliciesFn().catch(() => []),
      getAdminLaneWeightsFn().catch(() => []),
      getHomeRotationSettingsFn().catch(() => null),
    ]);
    setPages(Array.isArray(p) ? p : []);
    setWeights(Array.isArray(w) ? w : []);
    setSettings(s);
  }

  useEffect(() => {
    void reload();
  }, []);

  return (
    <div className="space-y-6 rounded-2xl border border-line bg-card p-5">
      <div>
        <h2 className="text-lg font-bold text-ink">Front page round-robin & monetization</h2>
        <p className="mt-1 text-sm text-mute">
          Control lane weights (posts, ads, sponsored, premium, hubs…) and enable/disable ads on every page.
        </p>
      </div>

      {settings ? (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Rotation settings</h3>
          <div className="grid gap-2 sm:grid-cols-3">
            <label className="text-xs">
              Bucket minutes
              <input
                className={inputClass + " mt-1"}
                type="number"
                defaultValue={settings.bucketMinutes}
                onBlur={(e) => {
                  void adminSaveRotationSettingsFn({
                    data: { ...settings, bucketMinutes: Number(e.target.value) },
                  }).then(() => setMsg("Settings saved"));
                }}
              />
            </label>
            <label className="text-xs">
              Max feed items
              <input
                className={inputClass + " mt-1"}
                type="number"
                defaultValue={settings.maxFeedItems}
                onBlur={(e) => {
                  void adminSaveRotationSettingsFn({
                    data: { ...settings, maxFeedItems: Number(e.target.value) },
                  }).then(() => setMsg("Settings saved"));
                }}
              />
            </label>
            <label className="text-xs flex items-center gap-2 mt-6">
              <input
                type="checkbox"
                defaultChecked={settings.includeAds}
                onChange={(e) => {
                  void adminSaveRotationSettingsFn({
                    data: { ...settings, includeAds: e.target.checked },
                  }).then(() => setMsg("Ads lane toggled"));
                }}
              />
              Include ads in home interleave
            </label>
          </div>
        </section>
      ) : null}

      <section>
        <h3 className="text-sm font-semibold mb-2">Lane weights (0 = hide from rotation)</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {(weights.length ? weights : []).map((w: any) => (
            <label key={w.lane} className="flex items-center justify-between gap-2 rounded border border-line px-3 py-2 text-sm">
              <span className="font-medium">{w.lane}</span>
              <input
                className={inputClass + " w-20"}
                type="number"
                min={0}
                max={100}
                defaultValue={w.weight}
                onBlur={(e) => {
                  void adminSetLaneWeightFn({
                    data: { lane: w.lane, weight: Number(e.target.value), active: Number(e.target.value) > 0 },
                  }).then(() => setMsg(`Updated ${w.lane}`));
                }}
              />
            </label>
          ))}
          {!weights.length ? (
            <p className="text-xs text-mute">Run migration 0159 to load editable lane weights (defaults still apply).</p>
          ) : null}
        </div>
      </section>

      <section>
        <h3 className="text-sm font-semibold mb-2">Ads per page (monetize any surface)</h3>
        <ul className="max-h-64 space-y-1 overflow-y-auto text-sm">
          {(pages || []).map((pg: any) => (
            <li key={pg.page_key} className="flex items-center justify-between gap-2 rounded border border-line px-3 py-2">
              <span>
                {pg.label || pg.page_key} <span className="text-mute">({pg.page_key})</span>
              </span>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  defaultChecked={pg.ads_enabled !== false}
                  onChange={(e) => {
                    void adminSetPageAdPolicyFn({
                      data: { pageKey: pg.page_key, adsEnabled: e.target.checked },
                    }).then(() => setMsg(`Ads ${e.target.checked ? "on" : "off"} for ${pg.page_key}`));
                  }}
                />
                Ads on
              </label>
            </li>
          ))}
          {!pages.length ? (
            <li className="text-xs text-mute">
              page_ad_policy empty until migration 0159 — existing page_ad_settings + site ads master switch still apply.
            </li>
          ) : null}
        </ul>
      </section>

      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
      <button type="button" className={btnClass} onClick={() => void reload()}>
        Refresh
      </button>
    </div>
  );
}
