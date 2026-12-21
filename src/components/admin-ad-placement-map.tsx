import { useCallback, useEffect, useState } from "react";
import {
  adminGetSiteAdsPolicyFn,
  adminSetSiteAdsPolicyFn,
  adminSetPageAdSelectionFn,
} from "@/lib/news/ads-all-pages-function";
import { btnClass, btnLine, inputClass } from "@/components/ui";

/** Canonical inventory map for partner-safe monetization */
export const PLACEMENT_MAP = [
  { pageKey: "home", label: "Home", description: "Front page top/bottom + in-feed" },
  { pageKey: "section", label: "Section", description: "Category / section hubs" },
  { pageKey: "story", label: "In-article", description: "Story pages (rail preferred)" },
  { pageKey: "jobs", label: "Jobs", description: "CareerBridge listings" },
  { pageKey: "classifieds", label: "Classifieds", description: "SokoHub marketplace" },

  { pageKey: "newsletter", label: "Newsletter", description: "Sponsor slots (product)" },
  { pageKey: "advertise", label: "Advertise", description: "Self-serve landing" },
] as const;

/**
 * Admin placement map: enable/disable inventory per surface and pick partner preference.
 * Completes Phase 3 “admin placement map” for home, section, in-article, jobs, classifieds, open feed.
 */
export function AdminAdPlacementMapPanel() {
  const [policy, setPolicy] = useState<any>(null);
  const [pages, setPages] = useState<Record<string, any>>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const p = await adminGetSiteAdsPolicyFn();
      setPolicy(p);
      const map: Record<string, any> = {};
      for (const row of (p as any)?.pages || (p as any)?.pageSettings || []) {
        map[row.page_key || row.pageKey] = row;
      }
      setPages(map);
    } catch (e: any) {
      setMsg(e?.message || "Could not load ads policy");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function savePolicy(patch: Record<string, any>) {
    setBusy(true);
    setMsg("");
    try {
      await adminSetSiteAdsPolicyFn({ data: { ...policy, ...patch } });
      setMsg("Site ads policy saved.");
      await load();
    } catch (e: any) {
      setMsg(e?.message || "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function savePage(pageKey: string, patch: Record<string, any>) {
    setBusy(true);
    setMsg("");
    try {
      await adminSetPageAdSelectionFn({
        data: {
          pageKey,
          adsEnabled: patch.adsEnabled as boolean | undefined,
          networkId: (patch.networkId as string) || undefined,
          slotPreference: (patch.slotPreference as any) || undefined,
          label: (patch.label as string) || undefined,
        },
      });
      setMsg(`Updated ${pageKey}`);
      await load();
    } catch (e: any) {
      setMsg(e?.message || "Page save failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 rounded-xl border border-line bg-card p-4">
      <div>
        <h2 className="font-serif text-xl text-claret">Ad placement map</h2>
        <p className="mt-1 text-sm text-mute">
          Control inventory by surface. Prefer labelled rail/sidebar over disruptive interstitials for Core Web Vitals and
          partner policy.
        </p>
      </div>

      {policy ? (
        <div className="flex flex-wrap gap-3 text-sm">
          {(
            [
              ["adsEnabled", "Ads enabled sitewide"],
              ["allPagesEnabled", "All pages eligible"],
              ["globalTop", "Global top slot"],
              ["globalBottom", "Global bottom slot"],
              ["globalRail", "Global rail"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2">
              <input
                type="checkbox"
                checked={!!policy[key]}
                disabled={busy}
                onChange={(e) => {
                  const next = { ...policy, [key]: e.target.checked };
                  setPolicy(next);
                  void savePolicy({ [key]: e.target.checked });
                }}
              />
              {label}
            </label>
          ))}
          <button
            type="button"
            className={btnLine}
            disabled={busy}
            onClick={() => void savePolicy({ enableAllPages: true, allPagesEnabled: true, adsEnabled: true })}
          >
            Enable all mapped pages
          </button>
        </div>
      ) : (
        <p className="text-sm text-mute">Loading policy…</p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs uppercase tracking-wider text-mute">
              <th className="py-2 pr-3">Surface</th>
              <th className="py-2 pr-3">Enabled</th>
              <th className="py-2 pr-3">Partner / network</th>
              <th className="py-2 pr-3">Slots</th>
            </tr>
          </thead>
          <tbody>
            {PLACEMENT_MAP.map((row) => {
              const cur = pages[row.pageKey] || {};
              const enabled = cur.ads_enabled !== false && cur.adsEnabled !== false;
              return (
                <tr key={row.pageKey} className="border-b border-line/70">
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-ink">{row.label}</p>
                    <p className="text-xs text-mute">{row.description}</p>
                    <p className="text-[10px] text-mute">key: {row.pageKey}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <input
                      type="checkbox"
                      checked={enabled}
                      disabled={busy}
                      onChange={(e) => void savePage(row.pageKey, { adsEnabled: e.target.checked })}
                    />
                  </td>
                  <td className="py-3 pr-3">
                    <input
                      className={inputClass + " max-w-[160px]"}
                      defaultValue={cur.network_id || cur.networkId || ""}
                      placeholder="adsense / house"
                      onBlur={(e) =>
                        void savePage(row.pageKey, {
                          adsEnabled: enabled,
                          networkId: e.target.value.trim(),
                        })
                      }
                    />
                  </td>
                  <td className="py-3 pr-3">
                    <select
                      className={inputClass}
                      defaultValue={cur.slot_preference || cur.slotPreference || "both"}
                      onChange={(e) =>
                        void savePage(row.pageKey, {
                          adsEnabled: enabled,
                          slotPreference: e.target.value,
                        })
                      }
                    >
                      <option value="top">Top</option>
                      <option value="bottom">Bottom</option>
                      <option value="both">Both</option>
                      <option value="inline">Inline</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {msg ? <p className="text-xs text-mute">{msg}</p> : null}
    </div>
  );
}
