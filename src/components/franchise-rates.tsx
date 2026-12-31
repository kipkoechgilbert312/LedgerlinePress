import { useEffect, useState } from "react";
import { franchiseRatesFn, franchiseRatesSaveFn, franchisePolicySaveFn } from "@/lib/news/franchise";
import { refreshFranchisePolicy } from "@/components/franchise-policy";

/**
 * Normal and franchise reward rates, side by side. Admins edit the franchise column and the
 * two author switches (show rates to authors, let authors create franchise stories). For
 * authors the card is removed entirely while rates are switched off.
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
type Policy = { showRatesToAuthors: boolean; authorsCanCreate: boolean };
type RatesData = { admin: boolean; hidden: boolean; rows: Row[]; policy: Policy };

function normalise(d: any): RatesData | null {
  if (!d || typeof d !== "object") return null;
  const rows: Row[] = Array.isArray(d.rows)
    ? d.rows.map((r: any) => ({ kind: String(r.kind), normal: Number(r.normal) || 0, franchise: Number(r.franchise) || 0 }))
    : [];
  return {
    admin: !!d.admin,
    hidden: !!d.ratesHidden,
    rows,
    policy: {
      showRatesToAuthors: d.policy?.showRatesToAuthors !== false,
      authorsCanCreate: d.policy?.authorsCanCreate !== false,
    },
  };
}

export function FranchiseRates() {
  const [data, setData] = useState<RatesData | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [policy, setPolicy] = useState<Policy>({ showRatesToAuthors: true, authorsCanCreate: true });
  const [loadErr, setLoadErr] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const apply = (raw: unknown) => {
    const d = normalise(raw);
    if (!d) throw new Error("The rates could not be read. Try again.");
    setData(d);
    setPolicy(d.policy);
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
      const payload = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, Math.round(Number(v) * 100)]));
      const d = await franchiseRatesSaveFn({ data: payload });
      apply(d);
      setMsg({ text: "Franchise rates saved.", ok: true });
    } catch (e: any) {
      setMsg({ text: e?.message || "The rates could not be saved.", ok: false });
    } finally {
      setBusy(false);
    }
  };

  const savePolicy = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const saved = await franchisePolicySaveFn({ data: policy });
      setPolicy({ showRatesToAuthors: !!saved?.showRatesToAuthors, authorsCanCreate: !!saved?.authorsCanCreate });
      refreshFranchisePolicy();
      setMsg({ text: "Author access saved. Changes apply on the author dashboard straight away.", ok: true });
    } catch (e: any) {
      setMsg({ text: e?.message || "Author access could not be saved.", ok: false });
    } finally {
      setBusy(false);
    }
  };

  // Authors never see this card while rates are switched off.
  if (data && !data.admin && data.hidden) return null;

  return (
    <section className="rounded-2xl border border-amber-300 bg-white p-5 shadow-sm" aria-labelledby="franchise-rates-heading">
      <div>
        <h3 id="franchise-rates-heading" className="text-lg font-bold text-slate-900">Franchise stories earn more</h3>
        <p className="mt-0.5 text-sm text-slate-500">Franchise rates are paid on top of the normal rate. A franchise rate can never be lower than the normal one.</p>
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

      {data?.admin ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h4 className="text-sm font-bold text-slate-900">Author access</h4>
          <p className="mt-0.5 text-xs text-slate-500">Switch these off to hide the feature from authors straight away.</p>
          <div className="mt-3 space-y-2 text-sm text-slate-800">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-[#7f1733]"
                checked={policy.showRatesToAuthors}
                onChange={(e) => setPolicy({ ...policy, showRatesToAuthors: e.target.checked })}
              />
              Show franchise earning rates to authors
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-[#7f1733]"
                checked={policy.authorsCanCreate}
                onChange={(e) => setPolicy({ ...policy, authorsCanCreate: e.target.checked })}
              />
              Authors can create franchise stories
            </label>
          </div>
          <button type="button" disabled={busy} onClick={() => void savePolicy()} className="mt-3 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-100 disabled:opacity-50">
            Save author access
          </button>
        </div>
      ) : null}

      {msg ? (
        <p role="status" className={"mt-3 text-sm " + (msg.ok ? "text-emerald-800" : "text-rose-800")}>{msg.text}</p>
      ) : null}
    </section>
  );
}
