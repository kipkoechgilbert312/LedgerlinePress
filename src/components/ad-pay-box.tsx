import { useEffect, useState } from "react";
import { myAdPaymentsFn, payAdWalletFn } from "@/lib/news/ad-pay";
import { btnClass } from "@/components/ui";

export function AdPayBox({ ad, onDone }: { ad: any; onDone: () => Promise<unknown> }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const amount = `KSh ${(ad.price_cents / 100).toLocaleString()}`;

  async function pay() {
    setBusy(true);
    try {
      await payAdWalletFn({ data: { adId: ad.id } });
      setMsg("Paid.");
      await onDone();
    } catch (e: any) {
      setMsg(e.message);
    }
    setBusy(false);
  }

  return (
    <div className="my-2 space-y-2 border border-line p-3">
      <p className="font-semibold">Amount due: {amount}</p>
      <button type="button" className={btnClass} disabled={busy} onClick={() => void pay()}>Pay {amount} from wallet</button>
      {msg ? <p role="status">{msg}</p> : null}
    </div>
  );
}

export function AdPaymentHistory() {
  const [rows, setRows] = useState<any[]>([]);
  const load = () => myAdPaymentsFn().then((r: any) => setRows(r)).catch(() => setRows([]));
  useEffect(() => { void load(); }, []);
  return (
    <section className="space-y-2 text-sm">
      <h2 className="font-semibold">Payment history</h2>
      <button type="button" className="underline" onClick={() => void load()}>Refresh</button>
      {!rows.length ? <p className="text-mute">No payments yet.</p> : null}
      {rows.map((p) => (
        <p key={p.id} className="border-t border-line pt-1">
          {p.at} · {p.title} · KSh {(p.amount_cents / 100).toLocaleString()} · {p.method === "mpesa_stk" ? "M-Pesa" : p.method} · {p.status} {p.reference}
        </p>
      ))}
    </section>
  );
}
