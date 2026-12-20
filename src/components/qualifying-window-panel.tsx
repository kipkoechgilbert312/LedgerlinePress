import { useEffect, useState } from "react";
import { btnClass, inputClass } from "@/components/ui";
import { getQualifyingWindowFn, setQualifyingWindowFn } from "@/lib/news/qualifying-window-function";

const PRESETS = [30, 60, 90, 180, 365];

/** Admin control: articles keep earning for life, or only for a set number of days after publication. */
export function QualifyingWindowPanel() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [days, setDays] = useState("30");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getQualifyingWindowFn()
      .then((s: any) => {
        setEnabled(s?.evergreenEnabled === true);
        setDays(String(s?.windowDays ?? 30));
      })
      .catch((e: any) => setErr(e?.message || "Could not load the qualifying window."));
  }, []);

  async function save() {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const r: any = await setQualifyingWindowFn({ data: { evergreenEnabled: enabled === true, windowDays: Number(days) || 0 } });
      setEnabled(r?.evergreenEnabled === true);
      setDays(String(r?.windowDays ?? 0));
      setMsg("Qualifying window saved. It applies to reader rewards from now on.");
    } catch (e: any) {
      setErr(e?.message || "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  if (enabled === null && !err) return <p className="text-sm text-mute">Loading qualifying window…</p>;

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
      <div>
        <h3 className="font-semibold text-ink">How long articles keep qualifying</h3>
        <p className="mt-1 text-xs text-mute">
          Applies to reader rewards on articles. Lifetime means an article keeps qualifying while it is published, as long as it attracts genuine readers.
        </p>
      </div>
      {msg ? <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
      {err ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}

      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" checked={enabled === true} onChange={(e) => setEnabled(e.target.checked)} />
        <span>
          <strong className="text-ink">Keep qualifying for lifetime</strong>
          <span className="block text-xs text-mute">Turn off to limit how long each article qualifies.</span>
        </span>
      </label>

      {enabled === false ? (
        <div className="space-y-3">
          <p className="text-sm text-ink">Qualifying period after publication</p>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setDays(String(p))}
                className={
                  "rounded-full px-3 py-1.5 text-xs font-semibold " +
                  (Number(days) === p ? "bg-slate-900 text-white" : "border border-line bg-white text-ink")
                }
              >
                {p === 30 ? "1 month" : p === 60 ? "2 months" : p === 90 ? "3 months" : p === 180 ? "6 months" : "1 year"}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-mute">Custom days</span>
            <input className={inputClass + " w-28"} type="number" min={0} max={3650} value={days} onChange={(e) => setDays(e.target.value)} />
            <span className="text-xs text-mute">0 means no limit</span>
          </label>
        </div>
      ) : null}

      <button type="button" disabled={busy} onClick={() => void save()} className={btnClass + " bg-indigo-700 text-white"}>
        {busy ? "Saving…" : "Save qualifying window"}
      </button>
    </section>
  );
}
