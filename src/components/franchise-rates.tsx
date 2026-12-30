import { useEffect, useState } from "react";
import { franchiseRatesFn, franchiseRatesSaveFn } from "@/lib/news/franchise";

/**
 * Normal and franchise reward rates, side by side. Admins can edit the franchise column;
 * everyone else sees the figures. Shape-safe: a missing or failed response shows a message,
 * never a crash.
 */
const LABEL: Record<string, string> = {
  post: "Approved story",
  view: "Unique read",
  like: "Like",
  comment: "Comment",
  share: "Share",
};
const kes = (cents: number) => "KES " + (Number(cents || 0) / 100).toFixed(2);

type Row = { kind: string; normal: number; franchise: number };
type RatesData = { admin: boolean; rows: Row[] };

function normalise(d: any): RatesData | null {
  if (!d || typeof d !== "object") return null;
  const rows: Row[] = Array.isArray(d.rows)
    ? d.rows.map((r: any) => ({ kind: String(r.kind), normal: Number(r.normal) || 0, franchise: Number(r.franchise) || 0 }))
    : [];
  return { admin: !!d.admin, rows };
}

export function FranchiseRates() {
  const [data, setData] = useState<RatesData | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [loadErr, setLoadErr] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const apply = (raw: unknown) => {
    const d = normalise(raw);
    if (!d) throw new Error("The rates could not be read. Try again.");
    setData(d);
    setForm(Object.fromEntries(d.rows.map((r) => [r.kind, String(r.franchise / 100)])));
    setLoadErr("");
  };

  useEffect(() => {
    let live = true;
    Promise.resolve()
      .then(() => franchiseRatesFn())
      .then((d) => { if (live) apply(d); })
      .catch((e: any) => { if (live) setLoadErr(e?.message || "The rates could not be loaded."); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, Math.round(Number(v) * 100)]),
      );
      const d = await franchiseRatesSaveFn({ data: payload });
      apply(d);
      setMsg({ text: "Franchise rates saved.", ok: true });
    } catch (e: any) {
      setMsg({ text: e?.message || "The rates could not be saved.", ok: false });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-amber-300 bg-white p-5 shadow-sm" aria-labelledby="franchise-rates-heading">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 id="franchise-rates-heading" className="text-lg font-bold text-slate-900">Franchise stories earn more</h3>
          <p className="mt-0.5 text-sm text-slate-500">Franchise rates are paid on top of the normal rate. A franchise rate can never be lower than the normal one.</p>
        </div>
      </div>

      {loadErr ? (
        <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800 ring-1 ring-rose-200">{loadErr}</p>
      ) : null}

      {!data && !loadErr ? <p className="mt-4 text-sm text-slate-500">Loading rates…</p> : null}

      {data ? (
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Reward</th>
                <th className="px-4 py-2.5">Normal article</th>
                <th className="px-4 py-2.5">Franchise (KES)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.rows.map((r) => (
                <tr key={r.kind}>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">{LABEL[r.kind] || r.kind}</td>
                  <td className="px-4 py-2.5 text-slate-700">{kes(r.normal)}</td>
                  <td className="px-4 py-2.5">
                    {data.admin ? (
                      <input
                        aria-label={"Franchise " + (LABEL[r.kind] || r.kind)}
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min={r.normal / 100}
                        className="w-28 rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-[#7f1733] focus:outline-none focus:ring-2 focus:ring-[#7f1733]/20"
                        value={form[r.kind] ?? ""}
                        onChange={(e) => setForm({ ...form, [r.kind]: e.target.value })}
                      />
                    ) : (
                      <span className="font-bold text-slate-900">{kes(r.franchise)}</span>
                    )}
                  </td>
                </tr>
              ))}
              {!data.rows.length ? (
                <tr><td colSpan={3} className="px-4 py-6 text-center text-sm text-slate-500">No reward rates are set yet.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}

      {data?.admin ? (
        <button
          type="button"
          disabled={busy || !data.rows.length}
          onClick={() => void save()}
          className="mt-4 rounded-lg bg-[#7f1733] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#641229] disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save franchise rates"}
        </button>
      ) : null}

      {msg ? (
        <p role="status" className={"mt-3 text-sm " + (msg.ok ? "text-emerald-800" : "text-rose-800")}>{msg.text}</p>
      ) : null}
    </section>
  );
}
