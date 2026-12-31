import { useEffect, useState } from "react";

const PLACES = ["home", "story", "rail", "jobs", "footer", "community", "community_left", "community_right"] as const;
const box = "w-full border border-line bg-paper p-2 text-sm";

/** Paste any ad partner's code, choose where it shows, save. */
export function AdCodeManager({ onSaved }: { onSaved?: (networks: any[]) => void }) {
  const [cfg, setCfg] = useState<any>(null);
  const [edit, setEdit] = useState<any>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    void import("@/lib/news/api-functions")
      .then((m) => m.adNetworksConfigFn())
      .then(setCfg)
      .catch((e) => setMsg(e?.message || "Could not load ads"));
  }, []);

  async function save(networks: any[], adsEnabled = cfg.adsEnabled) {
    try {
      const { saveAdNetworksConfigFn } = await import("@/lib/news/api-functions");
      await saveAdNetworksConfigFn({ data: { ...cfg, networks, adsEnabled } });
      setCfg({ ...cfg, networks, adsEnabled });
      onSaved?.(networks);
      setEdit(null);
      setMsg("Saved. Refresh the public page to see it.");
    } catch (e: any) {
      setMsg(e?.message || "Save failed");
    }
  }

  function open(n?: any) {
    const places = Object.keys(n?.placements || {}).filter((k) => n.placements[k]);
    setEdit({
      id: n?.id || `partner-${Date.now()}`,
      name: n?.name || "",
      headerScript: n?.headerScript || "",
      code: (n?.placements?.[places[0]] || "").replace("<!--page-wide-->", ""),
      places: n ? places : ["home"],
      original: n,
    });
  }

  function submit() {
    const { original, code, places, ...rest } = edit;
    if (!rest.name.trim()) return setMsg("Enter the partner name.");
    const placements: Record<string, string> = {};
    for (const p of places) {
      // keep a placement's own code unless the shared code box was changed
      const first = String(Object.values(original?.placements || {}).find(Boolean) || "").replace("<!--page-wide-->", "");
      placements[p] = code === first ? original?.placements?.[p] || code : code;
      if (!placements[p] && rest.headerScript.trim()) placements[p] = "<!--page-wide-->";
    }
    const next = { provider: "custom", enabled: true, ...original, ...rest, placements };
    void save(original ? cfg.networks.map((n: any) => (n.id === next.id ? next : n)) : [...cfg.networks, next]);
  }

  if (!cfg) return <p className="text-sm">{msg || "Loading ad partners…"}</p>;
  return (
    <section className="space-y-3 border border-line bg-card p-4">
      <h3 className="font-serif text-xl">Ad partners and codes</h3>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={cfg.adsEnabled} onChange={(e) => void save(cfg.networks, e.target.checked)} />
        Site advertising on
      </label>
      {cfg.networks.map((n: any) => (
        <div key={n.id} className="flex flex-wrap items-center gap-3 border-t border-line pt-2 text-sm">
          <strong className="grow">{n.name}</strong>
          <span>{n.enabled ? "On" : "Off"}</span>
          <button type="button" className="underline" onClick={() => void save(cfg.networks.map((x: any) => (x.id === n.id ? { ...x, enabled: !x.enabled } : x)))}>
            {n.enabled ? "Turn off" : "Turn on"}
          </button>
          <button type="button" className="underline" onClick={() => open(n)}>Edit</button>
          <button type="button" className="underline" onClick={() => window.confirm(`Delete ${n.name}?`) && void save(cfg.networks.filter((x: any) => x.id !== n.id))}>Delete</button>
        </div>
      ))}
      <button type="button" className="border border-line px-3 py-2 text-sm font-semibold" onClick={() => open()}>+ Add partner code</button>
      {edit ? (
        <div className="space-y-2 border-t border-line pt-3 text-sm">
          <input className={box} placeholder="Partner name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
          <label className="block">Banner / native code (shown in the chosen places)
            <textarea className={`${box} h-32 font-mono`} value={edit.code} onChange={(e) => setEdit({ ...edit, code: e.target.value })} />
          </label>
          <label className="block">Page-wide code (popunder, social bar, auto ads, loader script)
            <textarea className={`${box} h-24 font-mono`} value={edit.headerScript} onChange={(e) => setEdit({ ...edit, headerScript: e.target.value })} />
          </label>
          <p className="text-xs text-mute">Page-wide code loads on pages that show one of this partner’s places. If you use a custom rotation pool, add the partner to it too.</p>
          <div className="flex flex-wrap gap-3">
            {PLACES.map((p) => (
              <label key={p} className="flex items-center gap-1">
                <input type="checkbox" checked={edit.places.includes(p)} onChange={(e) => setEdit({ ...edit, places: e.target.checked ? [...edit.places, p] : edit.places.filter((x: string) => x !== p) })} />
                {p.replace("_", " ")}
              </label>
            ))}
          </div>
          <button type="button" className="border border-line px-3 py-2 font-semibold" onClick={submit}>Save partner</button>{" "}
          <button type="button" className="underline" onClick={() => setEdit(null)}>Cancel</button>
        </div>
      ) : null}
      {msg ? <p className="text-sm">{msg}</p> : null}
    </section>
  );
}
