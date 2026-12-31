import { useEffect, useState } from "react";
import { listPackagesFn, savePackageFn } from "@/lib/news/ad-packages";

const box = "w-full border border-line bg-paper p-2 text-sm";
const blank = { name: "", price: 0, days: 7, places: ["home"], cap: 0, active: true };

export function AdPackagesPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [f, setF] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const load = () => listPackagesFn().then((r: any) => setRows(r)).catch((e: any) => setMsg(e.message));
  useEffect(() => { void load(); }, []);
  const save = () => savePackageFn({ data: f }).then(() => { setF(null); setMsg("Saved."); return load(); }).catch((e: any) => setMsg(e.message));
  const num = (key: string, label: string) => (
    <label className="block">{label}
      <input className={box} type="number" min="0" value={f[key]} onChange={(e) => setF({ ...f, [key]: Number(e.target.value) })} />
    </label>
  );
  return (
    <section className="space-y-2 border border-line bg-card p-4 text-sm">
      <h3 className="font-serif text-xl">Packages and prices</h3>
      {rows.map((r) => (
        <p key={r.id} className="border-t border-line pt-2">
          <strong>{r.name}</strong> · KSh {(r.price_cents / 100).toLocaleString()} · {r.days} days · {r.active ? "On sale" : "Hidden"}{" "}
          <button type="button" className="underline" onClick={() => setF({ id: r.id, name: r.name, price: r.price_cents / 100, days: r.days, places: JSON.parse(r.places), cap: r.max_impressions, active: r.active })}>Edit</button>
        </p>
      ))}
      <button type="button" className="border border-line px-3 py-2 font-semibold" onClick={() => setF({ ...blank })}>+ New package</button>
      {f ? (
        <div className="space-y-2 border-t border-line pt-2">
          <label className="block">Name<input className={box} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          {num("price", "Price (KSh)")}
          {num("days", "Days")}
          {num("cap", "Maximum views (0 = no limit)")}
          <div className="flex flex-wrap gap-3">
            {["home", "story", "jobs", "community", "polls"].map((p) => (
              <label key={p} className="flex items-center gap-1">
                <input type="checkbox" checked={f.places.includes(p)} onChange={(e) => setF({ ...f, places: e.target.checked ? [...f.places, p] : f.places.filter((x: string) => x !== p) })} />
                {p}
              </label>
            ))}
          </div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} />On sale</label>
          <button type="button" className="border border-line px-3 py-2 font-semibold" onClick={() => void save()}>Save package</button>{" "}
          <button type="button" className="underline" onClick={() => setF(null)}>Cancel</button>
        </div>
      ) : null}
      {msg ? <p role="status">{msg}</p> : null}
    </section>
  );
}
