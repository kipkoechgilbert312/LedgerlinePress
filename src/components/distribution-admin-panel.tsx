/**
 * Content Distribution & Visibility Manager — desk admin UI.
 */
import { useEffect, useState } from "react";
import {
  getDistributionSettingsFn,
  adminSaveDistributionSettingsFn,
  adminListDistributionAdsFn,
  adminUpsertDistributionAdFn,
  listDistributionPlacementsFn,
} from "@/lib/news/api-functions";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";

export function DistributionAdminPanel() {
  const [settings, setSettings] = useState<any>(null);
  const [ads, setAds] = useState<any[]>([]);
  const [placements, setPlacements] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    advertiser: "",
    imageUrl: "",
    destinationUrl: "",
    cta: "Learn more",
    placements: "home_sponsored",
    priority: 1,
    contentGroup: "sponsored",
    status: "active",
  });

  async function refresh() {
    try {
      const [s, a, p] = await Promise.all([
        getDistributionSettingsFn().catch(() => null),
        adminListDistributionAdsFn().catch(() => []),
        listDistributionPlacementsFn().catch(() => []),
      ]);
      setSettings(s);
      setAds(Array.isArray(a) ? a : []);
      setPlacements(Array.isArray(p) ? p : []);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Load failed");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function saveSettings(patch: Record<string, any>) {
    setBusy(true);
    try {
      await adminSaveDistributionSettingsFn({ data: { ...settings, ...patch, weights: { ...settings?.weights, ...patch.weights } } });
      setMsg("Distribution settings saved.");
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl">Content Distribution & Visibility Manager</h2>
        <p className="text-sm text-mute">
          Weighted round-robin, priority ranking, exposure balancing and fair rotation. All controls save to the database.
        </p>
        {msg ? <p className="mt-2 text-sm text-teal-800">{msg}</p> : null}
      </div>

      {settings ? (
        <div className="rounded-2xl border border-line bg-card p-4 space-y-4">
          <h3 className="font-semibold">Automation switches</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                ["autoEnabled", "Automatic distribution"],
                ["fairRotation", "Fair rotation"],
                ["weightedRr", "Weighted round-robin"],
                ["priorityRanking", "Priority ranking"],
                ["exposureBalancing", "Exposure balancing"],
                ["contentRotation", "Content rotation"],
                ["campaignScheduling", "Campaign scheduling"],
                ["autoExpiry", "Auto-expire campaigns"],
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
          <h3 className="font-semibold pt-2">Group weights</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {Object.keys(settings.weights || {}).map((g) => (
              <Field key={g} label={g}>
                <input
                  className={inputClass}
                  type="number"
                  min={0}
                  max={20}
                  value={settings.weights[g]}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      weights: { ...settings.weights, [g]: Number(e.target.value) },
                    })
                  }
                />
              </Field>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Field label="Min free content %">
              <input
                className={inputClass}
                type="number"
                value={settings.minFreePct}
                onChange={(e) => setSettings({ ...settings, minFreePct: Number(e.target.value) })}
              />
            </Field>
            <Field label="Max paid content %">
              <input
                className={inputClass}
                type="number"
                value={settings.maxPaidPct}
                onChange={(e) => setSettings({ ...settings, maxPaidPct: Number(e.target.value) })}
              />
            </Field>
            <Field label="Frequency cap / user">
              <input
                className={inputClass}
                type="number"
                value={settings.frequencyCapPerUser}
                onChange={(e) => setSettings({ ...settings, frequencyCapPerUser: Number(e.target.value) })}
              />
            </Field>
            <Field label="Rotation interval (sec)">
              <input
                className={inputClass}
                type="number"
                value={settings.rotationIntervalSec}
                onChange={(e) => setSettings({ ...settings, rotationIntervalSec: Number(e.target.value) })}
              />
            </Field>
          </div>
          <button type="button" className={btnClass + " bg-slate-900 text-white"} disabled={busy} onClick={() => void saveSettings(settings)}>
            Save distribution settings
          </button>
        </div>
      ) : (
        <p className="text-sm text-mute">Loading settings…</p>
      )}

      <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
        <h3 className="font-semibold">Create / publish advertisement</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Title">
            <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="Advertiser">
            <input className={inputClass} value={form.advertiser} onChange={(e) => setForm({ ...form, advertiser: e.target.value })} />
          </Field>
          <Field label="Image URL">
            <input className={inputClass} value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          </Field>
          <Field label="Destination URL">
            <input className={inputClass} value={form.destinationUrl} onChange={(e) => setForm({ ...form, destinationUrl: e.target.value })} />
          </Field>
          <Field label="CTA">
            <input className={inputClass} value={form.cta} onChange={(e) => setForm({ ...form, cta: e.target.value })} />
          </Field>
          <Field label="Placements (comma keys)">
            <input className={inputClass} value={form.placements} onChange={(e) => setForm({ ...form, placements: e.target.value })} />
          </Field>
          <Field label="Priority (0–5, lower = higher)">
            <input
              className={inputClass}
              type="number"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
            />
          </Field>
          <Field label="Status">
            <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description">
              <textarea className={areaClass} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
          </div>
        </div>
        <p className="text-xs text-mute">
          Placement keys: {placements.map((p) => p.key).join(", ") || "loading…"}
        </p>
        <button
          type="button"
          className={btnClass + " bg-claret text-white"}
          onClick={() => {
            void (async () => {
              await adminUpsertDistributionAdFn({ data: form });
              setMsg("Advertisement saved.");
              setForm({ ...form, title: "", description: "", imageUrl: "", destinationUrl: "" });
              await refresh();
            })();
          }}
        >
          Save advertisement
        </button>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4">
        <h3 className="font-semibold">Campaign performance</h3>
        <ul className="mt-3 divide-y divide-line text-sm">
          {ads.map((a) => (
            <li key={a.id} className="flex flex-wrap justify-between gap-2 py-2">
              <span>
                <strong>{a.title}</strong> · {a.status} · {a.advertiser}
              </span>
              <span className="text-xs text-mute">
                {a.impressions} imps · {a.clicks} clicks · CTR {(a.ctr * 100).toFixed(1)}%
              </span>
            </li>
          ))}
          {!ads.length ? <li className="py-2 text-mute">No campaigns yet — create one above.</li> : null}
        </ul>
      </div>
    </section>
  );
}
