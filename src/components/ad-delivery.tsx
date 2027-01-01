import { useCallback, useEffect, useState } from "react";
import { adReportFn, saveDeliveryFn } from "@/lib/news/ad-delivery";
import { nairobiDay } from "@/lib/news/ad-rules";

type Row = { id: string; title: string; target_device: string; freq_cap: number; daily_cap: number; views: number; clicks: number; invalid: number };
const box = "rounded border border-line bg-card px-2 py-1 text-sm";

export function AdDelivery({ all = false }: { all?: boolean }) {
  const [from, setFrom] = useState(() => nairobiDay(Date.now() - 29 * 86400000));
  const [to, setTo] = useState(() => nairobiDay());
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const fail = (e: unknown) => setMsg(e instanceof Error ? e.message : "Something went wrong.");
  const load = useCallback(() => {
    setMsg("");
    adReportFn({ data: { from, to, all } }).then((r) => setRows((r || []) as unknown as Row[])).catch(fail);
  }, [from, to, all]);
  useEffect(load, [load]);

  return (
    <section className="mt-6 space-y-3">
      <h2 className="text-lg font-semibold">Ad performance and delivery</h2>
      <div className="flex flex-wrap gap-2">
        <label className="text-sm">From <input type="date" className={box} value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="text-sm">To <input type="date" className={box} value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      {msg ? <p role="status" className="text-sm text-claret">{msg}</p> : null}
      {!rows.length ? <p className="text-sm text-mute">No campaigns yet.</p> : null}
      {rows.map((r) => (
        <form key={`${r.id}-${r.target_device}-${r.freq_cap}-${r.daily_cap}`} className="rounded-lg border border-line p-3"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            saveDeliveryFn({ data: { id: r.id, all, device: String(f.get("device")), freq: Number(f.get("freq")), daily: Number(f.get("daily")) } })
              .then(() => setMsg("Saved.")).catch(fail);
          }}>
          <p className="font-semibold">{r.title}</p>
          <p className="text-sm text-mute">{r.views} views · {r.clicks} clicks · {r.views ? ((100 * r.clicks) / r.views).toFixed(2) : "0.00"}% CTR · {r.invalid} filtered</p>
          <div className="mt-2 flex flex-wrap items-end gap-2 text-sm">
            <label>Devices <select name="device" defaultValue={r.target_device} className={box}><option value="all">All</option><option value="mobile">Mobile</option><option value="desktop">Desktop</option></select></label>
            <label>Views per person a day <input name="freq" type="number" min={0} max={20} defaultValue={r.freq_cap} className={`${box} w-20`} /></label>
            <label>Daily view budget <input name="daily" type="number" min={0} defaultValue={r.daily_cap} className={`${box} w-28`} /></label>
            <button className={box}>Save</button>
          </div>
          <p className="mt-1 text-xs text-mute">0 means no limit.</p>
        </form>
      ))}
    </section>
  );
}
