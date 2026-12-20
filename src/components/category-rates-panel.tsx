import { useEffect, useState } from "react";
import { btnClass, inputClass } from "@/components/ui";
import { listCategoryRatesFn, setCategoryRateFn } from "@/lib/news/category-rates-function";

const PRESETS = [5000, 10000, 15000, 20000];

/** Admin: reward multiplier per article category. 1.0x is the default. */
export function CategoryRatesPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [category, setCategory] = useState("");
  const [mult, setMult] = useState("10000");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = () =>
    listCategoryRatesFn()
      .then((r: any) => setRows(Array.isArray(r) ? r : []))
      .catch((e: any) => setErr(e?.message || "Could not load category rates."));

  useEffect(() => {
    void load();
  }, []);

  async function save(c: string, bps: number, enabled: boolean) {
    setErr("");
    setMsg("");
    try {
      await setCategoryRateFn({ data: { category: c, multiplierBps: bps, enabled } });
      setMsg(`Saved ${c} at ${(bps / 10000).toFixed(2)}x.`);
      await load();
    } catch (e: any) {
      setErr(e?.message || "Could not save.");
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
      <div>
        <h3 className="font-semibold text-ink">Category reward rates</h3>
        <p className="mt-1 text-xs text-mute">
          A multiplier on the reader reward for articles in each category. 1.00x means no change. Changes apply to new reader rewards only.
        </p>
      </div>
      {msg ? <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
      {err ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}

      {rows.length ? (
        <ul className="divide-y text-sm">
          {rows.map((r) => (
            <li key={r.category} className="flex flex-wrap items-center justify-between gap-3 py-2">
              <span className="font-medium capitalize">{r.category.replace(/-/g, " ")}</span>
              <span className="flex items-center gap-2">
                <span className="text-xs text-mute">{(r.multiplierBps / 10000).toFixed(2)}x</span>
                <button type="button" className="text-xs font-semibold text-indigo-700 underline" onClick={() => void save(r.category, r.multiplierBps, !r.enabled)}>
                  {r.enabled ? "Turn off" : "Turn on"}
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-mute">No category rates set. Every category pays 1.00x.</p>
      )}

      <div className="flex flex-wrap items-end gap-2">
        <input className={inputClass + " w-44"} placeholder="Category, e.g. food" value={category} onChange={(e) => setCategory(e.target.value)} />
        <div className="flex gap-1">
          {PRESETS.map((p) => (
            <button key={p} type="button" onClick={() => setMult(String(p))} className={"rounded-full px-2.5 py-1 text-xs font-semibold " + (Number(mult) === p ? "bg-slate-900 text-white" : "border border-line")}>
              {(p / 10000).toFixed(2)}x
            </button>
          ))}
        </div>
        <input className={inputClass + " w-28"} type="number" min={0} max={50000} value={mult} onChange={(e) => setMult(e.target.value)} />
        <button type="button" className={btnClass} disabled={!category.trim()} onClick={() => void save(category.trim().toLowerCase(), Number(mult), true)}>
          Save rate
        </button>
      </div>
    </section>
  );
}
