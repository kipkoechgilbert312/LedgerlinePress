import { useEffect, useState } from "react";
import { franchiseRatesFn, franchiseRatesSaveFn } from "@/lib/news/franchise";

const LABEL: Record<string, string> = { post: "Approved story", view: "Unique read", like: "Like", comment: "Comment", share: "Share" };
const kes = (cents: number) => "KES " + (cents / 100).toFixed(2);

export function FranchiseRates() {
  const [data, setData] = useState<any>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const show = (d: any) => {
    setData(d);
    setForm(Object.fromEntries(d.rows.map((r: any) => [r.kind, String(r.franchise / 100)])));
  };
  useEffect(() => {
    franchiseRatesFn().then(show).catch((e) => setMsg(e.message));
  }, []);
  const save = () =>
    franchiseRatesSaveFn({ data: Object.fromEntries(Object.entries(form).map(([k, v]) => [k, Math.round(Number(v) * 100)])) })
      .then((d) => {
        show(d);
        setMsg("Franchise rates saved.");
      })
      .catch((e) => setMsg(e.message));
  return (
    <section className="mt-6 rounded-2xl border-2 border-amber-400 bg-white p-4 text-neutral-900">
      <h3 className="font-serif text-2xl font-bold">Franchise stories earn more</h3>
      <table className="mt-3 w-full text-sm">
        <thead><tr className="text-left"><th>Reward</th><th>Normal article</th><th>Franchise (KES)</th></tr></thead>
        <tbody>
          {data?.rows.map((r: any) => (
            <tr key={r.kind} className="border-t border-neutral-200">
              <td className="py-2 font-semibold">{LABEL[r.kind]}</td>
              <td>{kes(r.normal)}</td>
              <td>
                {data.admin ? (
                  <input aria-label={"Franchise " + LABEL[r.kind]} type="number" step="0.01" min={r.normal / 100} className="w-24 rounded border border-neutral-300 p-1" value={form[r.kind] ?? ""} onChange={(e) => setForm({ ...form, [r.kind]: e.target.value })} />
                ) : (
                  <b>{kes(r.franchise)}</b>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data?.admin ? <button type="button" className="mt-3 rounded-full bg-neutral-900 px-4 py-2 text-sm font-bold text-white" onClick={() => void save()}>Save franchise rates</button> : null}
      <p role="status" className="mt-2 text-sm">{msg}</p>
    </section>
  );
}
