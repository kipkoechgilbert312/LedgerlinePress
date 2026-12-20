import { useEffect, useState } from "react";
import { btnClass, inputClass } from "@/components/ui";

/**
 * Reusable payout details form for any role dashboard.
 * Masks sensitive values in display; saves via injected handlers.
 */
export function PaymentSettingsPanel({
  initial,
  onSave,
}: {
  initial?: {
    method?: string;
    phone?: string;
    bankName?: string;
    accountNumber?: string;
    paypalEmail?: string;
  };
  onSave: (data: {
    method: string;
    phone: string;
    bankName: string;
    accountNumber: string;
    paypalEmail: string;
  }) => Promise<void>;
}) {
  const [method, setMethod] = useState(initial?.method || "mpesa");
  const [phone, setPhone] = useState(initial?.phone || "");
  const [bankName, setBankName] = useState(initial?.bankName || "");
  const [accountNumber, setAccountNumber] = useState(initial?.accountNumber || "");
  const [paypalEmail, setPaypalEmail] = useState(initial?.paypalEmail || "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (initial) {
      setMethod(initial.method || "mpesa");
      setPhone(initial.phone || "");
      setBankName(initial.bankName || "");
      setAccountNumber(initial.accountNumber || "");
      setPaypalEmail(initial.paypalEmail || "");
    }
  }, [initial?.method, initial?.phone, initial?.accountNumber, initial?.paypalEmail, initial?.bankName]);

  function mask(v: string) {
    const s = String(v || "");
    if (s.length <= 4) return s ? "••••" : "";
    return "•".repeat(Math.min(8, s.length - 4)) + s.slice(-4);
  }

  async function save() {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      await onSave({ method, phone, bankName, accountNumber, paypalEmail });
      setMsg("Payment details saved.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-900">Payment & payout details</h2>
      <p className="text-xs text-slate-500">
        Used for eligible payouts only. Account numbers are masked in summaries. Never shared with other users.
      </p>
      {msg ? <p className="text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="text-sm text-red-700">{err}</p> : null}
      <label className="block text-xs font-semibold">
        Preferred method
        <select className={inputClass + " mt-1"} value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="mpesa">M-Pesa</option>
          <option value="airtel">Airtel Money</option>
          <option value="bank">Bank transfer</option>
          <option value="paypal">PayPal</option>
        </select>
      </label>
      {(method === "mpesa" || method === "airtel") && (
        <label className="block text-xs font-semibold">
          Mobile number
          <input className={inputClass + " mt-1"} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="07xx…" />
          {phone ? <span className="mt-1 block text-[11px] text-slate-500">Saved as {mask(phone)}</span> : null}
        </label>
      )}
      {method === "bank" && (
        <>
          <label className="block text-xs font-semibold">
            Bank name
            <input className={inputClass + " mt-1"} value={bankName} onChange={(e) => setBankName(e.target.value)} />
          </label>
          <label className="block text-xs font-semibold">
            Account number
            <input className={inputClass + " mt-1"} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
            {accountNumber ? <span className="mt-1 block text-[11px] text-slate-500">Saved as {mask(accountNumber)}</span> : null}
          </label>
        </>
      )}
      {method === "paypal" && (
        <label className="block text-xs font-semibold">
          PayPal email
          <input className={inputClass + " mt-1"} type="email" value={paypalEmail} onChange={(e) => setPaypalEmail(e.target.value)} />
        </label>
      )}
      <button type="button" className={btnClass} disabled={busy} onClick={() => void save()}>
        {busy ? "Saving…" : "Save payment details"}
      </button>
    </section>
  );
}
