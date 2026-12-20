/**
 * Unified checkout: STK / gateway / manual proof — methods from admin config.
 * Operator only adds API keys in Desk; this UI picks up enabled methods.
 */
import { useEffect, useState } from "react";
import {
  methodsForCountryFn,
  listManualPaymentMethodsFn,
  submitManualPaymentProofFn,
} from "@/lib/news/api-functions";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { logoForMethod } from "@/lib/news/payment-logos";
import { PaymentMethodBadges } from "@/components/payment-method-badges";

type Method = {
  code: string;
  name: string;
  instructions?: string;
  fields?: string[];
  mode?: string;
};

export function UnifiedPaymentCheckout({
  amountLabel,
  amountCents,
  currency = "KES",
  purpose,
  country = "KE",
  onSuccess,
  /** Optional STK / gateway charge hook already used sitewide */
  onGatewayPay,
}: {
  amountLabel?: string;
  amountCents: number;
  currency?: string;
  purpose: string;
  country?: string;
  onSuccess?: (ref: string) => void;
  onGatewayPay?: (method: string, fields: Record<string, string>) => Promise<{ reference?: string; message?: string }>;
}) {
  const [methods, setMethods] = useState<Method[]>([]);
  const [manual, setManual] = useState<any[]>([]);
  const [method, setMethod] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [proofMeta, setProofMeta] = useState({ transactionCode: "", note: "" });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    void methodsForCountryFn({ data: { country } })
      .then((r: any) => {
        const list = Array.isArray(r) ? r : r?.methods || [];
        setMethods(list);
        if (list[0]) setMethod(list[0].code);
      })
      .catch(() => setMethods([]));
    void listManualPaymentMethodsFn()
      .then((r) => setManual((r as any[]) || []))
      .catch(() => setManual([]));
  }, [country]);

  const selected = methods.find((m) => m.code === method);
  const isManual = method === "manual" || method.startsWith("manual_");

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      if (isManual) {
        // Proof path
        let proofBase64 = "";
        let fileName = "";
        if (file) {
          const buf = await file.arrayBuffer();
          const bytes = new Uint8Array(buf);
          let binary = "";
          for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
          proofBase64 = btoa(binary);
          fileName = file.name;
        }
        const res = await submitManualPaymentProofFn({
          data: {
            featureKey: purpose.slice(0, 80) || "checkout",
            methodCode: fields.manualKey || "mpesa_till",
            amountCents,
            transactionCode: proofMeta.transactionCode,
            fileName: fileName || undefined,
            proofMime: file?.type || undefined,
            proofBytes: file?.size,
            payerNote: proofMeta.note || purpose,
          } as any,
        });
        setMsg((res as any).message || "Proof submitted for review.");
        onSuccess?.((res as any).id || proofMeta.transactionCode);
      } else if (onGatewayPay) {
        const res = await onGatewayPay(method, fields);
        setMsg(res.message || "Payment initiated.");
        if (res.reference) onSuccess?.(res.reference);
      } else {
        setMsg(
          "Payment method selected. Configure live keys in Desk → Payments so automatic charge can complete, or use a manual method with proof.",
        );
      }
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setBusy(false);
    }
  }

  const displayAmount = amountLabel || `${(amountCents / 100).toLocaleString()} ${currency}`;

  return (
    <form onSubmit={pay} className="space-y-4 rounded-2xl border border-line bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-mute">Pay securely</p>
          <p className="font-serif text-2xl text-claret">{displayAmount}</p>
          <p className="text-xs text-mute">{purpose}</p>
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold text-ink">Payment method</p>
        <PaymentMethodBadges className="mb-3" />
        <div className="flex flex-wrap gap-2">
          {methods.map((m) => {
            const logo = logoForMethod(m.code);
            const active = method === m.code;
            return (
              <button
                key={m.code}
                type="button"
                onClick={() => setMethod(m.code)}
                className={
                  "inline-flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-semibold transition " +
                  (active
                    ? "border-claret bg-claret/5 ring-1 ring-claret"
                    : "border-line bg-paper text-ink hover:border-claret/40")
                }
                title={m.name}
              >
                {logo.logo_url ? (
                  <img
                    src={logo.logo_url}
                    alt=""
                    className="h-6 w-auto max-w-[72px] object-contain"
                    width={72}
                    height={24}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <span
                    className="inline-flex h-6 items-center rounded px-1.5 text-[10px] font-bold text-white"
                    style={{ background: logo.brand_color }}
                  >
                    {logo.label.slice(0, 8)}
                  </span>
                )}
                <span className={active ? "text-claret" : ""}>{m.name}</span>
              </button>
            );
          })}
          {manual.length ? (
            <button
              type="button"
              onClick={() => setMethod("manual")}
              className={
                "inline-flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-semibold " +
                (isManual ? "border-claret bg-claret/5 ring-1 ring-claret text-claret" : "border-line")
              }
            >
              <img src="/payment-logos/bank.svg" alt="" className="h-6 w-auto" width={72} height={24} />
              Manual / Till
            </button>
          ) : null}
        </div>
        {selected?.instructions ? <p className="mt-2 text-[11px] text-mute">{selected.instructions}</p> : null}
      </div>

      {!isManual && selected?.fields
        ? selected.fields.map((f) => (
            <label key={f} className="block text-xs font-semibold">
              {f}
              <input
                className={inputClass + " mt-1 w-full"}
                value={fields[f] || ""}
                onChange={(e) => setFields({ ...fields, [f]: e.target.value })}
                required={f === "phone" || f === "accountName"}
              />
            </label>
          ))
        : null}

      {isManual ? (
        <div className="space-y-3 rounded-xl border border-dashed border-line bg-paper/80 p-3">
          <p className="text-xs text-mute">Pay using a published till / paybill / bank, then upload proof. LedgerlinePress verifies before activation.</p>
          <div className="flex flex-wrap gap-2">
            {manual.map((m) => (
              <button
                key={m.key || m.id}
                type="button"
                className="rounded-lg border border-line bg-card px-2 py-1 text-[11px]"
                onClick={() => setFields({ ...fields, manualKey: m.key || m.id })}
              >
                {m.name || m.key}
              </button>
            ))}
          </div>
          <input
            className={inputClass + " w-full"}
            placeholder="Transaction code / reference"
            value={proofMeta.transactionCode}
            onChange={(e) => setProofMeta({ ...proofMeta, transactionCode: e.target.value })}
            required
          />
          <textarea
            className={areaClass + " w-full"}
            placeholder="Optional note"
            rows={2}
            value={proofMeta.note}
            onChange={(e) => setProofMeta({ ...proofMeta, note: e.target.value })}
          />
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </div>
      ) : null}

      <button type="submit" disabled={busy} className={btnClass + " w-full bg-claret text-paper sm:w-auto"}>
        {busy ? "Processing…" : isManual ? "Submit proof" : "Pay now"}
      </button>
      {msg ? <p className="text-sm text-teal-900">{msg}</p> : null}
    </form>
  );
}
