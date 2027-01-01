import { useCallback, useEffect, useState } from "react";
import { decideRefundFn, listRefundsFn, requestRefundFn } from "@/lib/news/ad-refunds";

type Refund = { id: string; status: string; reason: string; note: string; reference: string; amount_cents: number; title: string; price_cents: number };
const box = "rounded border border-line bg-card px-2 py-1 text-sm";

export function AdRefunds({ all = false }: { all?: boolean }) {
  const [data, setData] = useState<{ refunds: Refund[]; eligible: { id: string; title: string }[] }>({ refunds: [], eligible: [] });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const fail = (e: unknown) => setMsg(e instanceof Error ? e.message : "Something went wrong.");
  const load = useCallback(() => {
    listRefundsFn({ data: { all } }).then((r) => setData((r || { refunds: [], eligible: [] }) as unknown as typeof data)).catch(fail);
  }, [all]);
  useEffect(load, [load]);
  const run = (p: Promise<unknown>) => {
    setBusy(true);
    p.then(() => { setMsg("Saved."); load(); }).catch(fail).finally(() => setBusy(false));
  };
  return (
    <section className="mt-6 space-y-3">
      <h2 className="text-lg font-semibold">Refunds</h2>
      {msg ? <p role="status" className="text-sm">{msg}</p> : null}
      {data.eligible.length ? (
        <form className="flex flex-col gap-2" onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          run(requestRefundFn({ data: { adId: String(f.get("ad")), reason: String(f.get("reason")) } }));
        }}>
          <select name="ad" className={box}>{data.eligible.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</select>
          <textarea name="reason" className={box} placeholder="Why are you asking for a refund?" maxLength={500} />
          <button disabled={busy} className={box}>Request refund</button>
        </form>
      ) : null}
      {!data.refunds.length ? <p className="text-sm text-mute">No refund requests.</p> : null}
      {data.refunds.map((r) => (
        <div key={r.id} className="rounded-lg border border-line p-3 text-sm">
          <p className="font-semibold">{r.title} · {r.status}</p>
          <p>{r.reason}</p>
          {r.status === "refunded" ? <p>KES {(r.amount_cents / 100).toLocaleString()} · {r.reference}</p> : null}
          {r.note ? <p className="text-mute">{r.note}</p> : null}
          {all && r.status === "requested" ? (
            <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const approve = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "yes";
              if (!window.confirm(approve ? "Record this refund and stop the campaign?" : "Reject this request?")) return;
              run(decideRefundFn({ data: { id: r.id, approve, amount: Number(f.get("amount")), reference: String(f.get("reference")), note: String(f.get("note")) } }));
            }}>
              <input name="amount" type="number" step="0.01" min={0} max={r.price_cents / 100} placeholder="Amount (KES)" className={box} />
              <input name="reference" placeholder="Payment reference" className={box} />
              <input name="note" placeholder="Note" className={box} />
              <button disabled={busy} value="yes" className={box}>Record refund</button>
              <button disabled={busy} value="no" className={box}>Reject</button>
            </form>
          ) : null}
        </div>
      ))}
    </section>
  );
}
