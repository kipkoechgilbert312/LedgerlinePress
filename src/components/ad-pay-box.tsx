import { useEffect, useState } from "react";
import { listManualPaymentMethodsFn } from "@/lib/news/api-functions";
import { myAdPaymentsFn, payAdManualFn, payAdMpesaFn, payAdWalletFn } from "@/lib/news/ad-pay";
import { btnClass, inputClass } from "@/components/ui";

export function AdPayBox({ ad, onDone }: { ad: any; onDone: () => Promise<unknown> }) {
  const [methods, setMethods] = useState<any[]>([]);
  const [method, setMethod] = useState("mpesa");
  const [value, setValue] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void (listManualPaymentMethodsFn as any)({ data: { enabledOnly: true } }).then((r: any) => setMethods(r?.methods || [])).catch(() => setMethods([]));
  }, []);
  const chosen = methods.find((m) => m.id === method);
  const amount = `KSh ${Math.ceil(ad.price_cents / 100).toLocaleString()}`;

  async function pay() {
    setBusy(true);
    try {
      if (method === "mpesa") await payAdMpesaFn({ data: { adId: ad.id, phone: value } });
      else if (method === "wallet") await payAdWalletFn({ data: { adId: ad.id } });
      else await payAdManualFn({ data: { adId: ad.id, method, reference: value } });
      setMsg(method === "mpesa" ? "Enter your PIN on your phone, then press Refresh status." : method === "wallet" ? "Paid." : "Reference sent. We will confirm it.");
      setValue("");
      await onDone();
    } catch (e: any) {
      setMsg(e.message);
    }
    setBusy(false);
  }

  return (
    <div className="my-2 space-y-2 border border-line p-3">
      <p className="font-semibold">Amount due: {amount}</p>
      <select className={inputClass} value={method} onChange={(e) => { setMethod(e.target.value); setValue(""); setMsg(""); }}>
        <option value="mpesa">M-Pesa prompt to my phone</option>
        <option value="wallet">My wallet balance</option>
        {methods.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
      </select>
      {chosen ? (
        <div>
          <p>{chosen.instructions}</p>
          <p>{chosen.accountLabel} {chosen.accountValue}</p>
          <p>{chosen.accountLabel2} {chosen.accountValue2}</p>
        </div>
      ) : null}
      {method !== "wallet" ? (
        <input className={inputClass} value={value} onChange={(e) => setValue(e.target.value)} placeholder={method === "mpesa" ? "07XX XXX XXX" : "Transaction reference"} />
      ) : null}
      <button type="button" className={btnClass} disabled={busy} onClick={() => void pay()}>{chosen ? "Send reference" : `Pay ${amount}`}</button>{" "}
      <button type="button" className="underline" onClick={() => void onDone()}>Refresh status</button>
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
