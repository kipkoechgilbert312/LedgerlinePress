import { useEffect, useState } from "react";
import {
  submitPaymentVerificationFn,
  listManualPaymentMethodsFn,
  submitManualPaymentProofFn,
  withdrawalPolicyFn,
} from "@/lib/news/api-functions";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { PaymentMethodBadges } from "@/components/payment-method-badges";
import { MpesaStkPrompt } from "@/components/mpesa-stk-prompt";

/**
 * Payment options: STK / gateways when configured, plus LedgerlinePress manual methods
 * (Till, Paybill, Pochi, PayPal, bank, Bybit, Cashia, …) with hardened proof upload.
 */
export function PaymentOptionsPanel({
  featureKey,
  amountCents,
  refId,
  description,
}: {
  featureKey: string;
  amountCents: number;
  refId: string;
  description?: string;
}) {
  const [method, setMethod] = useState("paypal");
  const [proofRef, setProofRef] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [country, setCountry] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState<any[]>([]);
  const [policy, setPolicy] = useState<any>(null);
  const [manualId, setManualId] = useState("");
  const [proofMime, setProofMime] = useState("");
  const [proofBytes, setProofBytes] = useState(0);
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    void listManualPaymentMethodsFn({ data: { enabledOnly: true } })
      .then((r) => {
        setManual(r.methods || []);
        setPolicy(r.policy);
        if (r.methods?.[0]) setManualId(r.methods[0].id);
      })
      .catch(() => {});
    void withdrawalPolicyFn()
      .then(setPolicy)
      .catch(() => {});
  }, []);

  const forceManual = policy?.manualPaymentOnly || policy?.manualPaymentMode;

  async function submitVerify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const r = await submitPaymentVerificationFn({
        data: {
          featureKey,
          refId,
          amountCents,
          methodCode: method,
          proofRef,
          proofUrl,
          payerNote: note,
          country,
        },
      });
      setMsg(r.message);
    } catch (err: any) {
      setMsg(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  async function submitManual(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const m = manual.find((x) => x.id === manualId);
      const r = await submitManualPaymentProofFn({
        data: {
          featureKey,
          refId,
          methodId: manualId,
          methodCode: m?.code || "",
          amountCents,
          transactionCode: proofRef,
          proofUrl: proofUrl || undefined,
          proofMime: proofMime || undefined,
          proofBytes: proofBytes || undefined,
          fileName: fileName || undefined,
          payerNote: note,
        },
      });
      setMsg(r.message);
    } catch (err: any) {
      setMsg(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  function onFile(file: File | null) {
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"];
    if (!allowed.includes(file.type)) {
      setMsg("Only JPG, PNG, WebP, GIF, or PDF files are allowed.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setMsg("File too large (max 4 MB).");
      return;
    }
    // Block double extensions / executables by name
    if (/\.(exe|js|php|sh|bat|cmd|dll|jar|html|htm)$/i.test(file.name)) {
      setMsg("That file type is not allowed.");
      return;
    }
    setFileName(file.name);
    setProofMime(file.type);
    setProofBytes(file.size);
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      // Only accept data:image or data:application/pdf
      if (!/^data:image\/(jpeg|png|webp|gif);base64,/i.test(result) && !/^data:application\/pdf;base64,/i.test(result)) {
        setMsg("Could not read a safe image/PDF proof.");
        return;
      }
      setProofUrl(result);
    };
    reader.readAsDataURL(file);
  }

  const selected = manual.find((m) => m.id === manualId);

  return (
    <div className="space-y-4">
      {!forceManual ? (
        <>
          <PaymentMethodBadges featureKey={featureKey} />
          <MpesaStkPrompt
            featureKey={featureKey}
            amountCents={amountCents}
            refId={refId}
            description={description}
          />
        </>
      ) : (
        <p className="text-sm text-amber-900 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
          LedgerlinePress has enabled manual payment for this service. Use a method below and submit proof.
        </p>
      )}

      {manual.length > 0 ? (
        <div className="rounded-xl border border-line p-4 space-y-3">
          <p className="text-sm font-semibold">Manual payment methods</p>
          <p className="text-xs text-mute">
            Pay using a method allowed by LedgerlinePress, then enter the transaction code and attach a clear
            screenshot or PDF receipt. Executable and script files are blocked.
          </p>
          <div className="flex flex-wrap gap-2">
            {manual.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setManualId(m.id)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${
                  manualId === m.id ? "border-claret bg-claret/10 text-claret" : "border-line"
                }`}
              >
                {m.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.logoUrl} alt="" className="h-4 w-4 object-contain" />
                ) : null}
                {m.label}
              </button>
            ))}
          </div>
          {selected ? (
            <div className="rounded-lg bg-sand/40 p-3 text-xs space-y-1">
              <p className="font-semibold">{selected.label}</p>
              <p className="text-mute whitespace-pre-wrap">{selected.instructions}</p>
              {selected.accountValue ? (
                <p>
                  <span className="text-mute">{selected.accountLabel || "Account"}:</span>{" "}
                  <strong className="font-mono">{selected.accountValue}</strong>
                </p>
              ) : null}
              {selected.accountValue2 ? (
                <p>
                  <span className="text-mute">{selected.accountLabel2 || "Detail"}:</span>{" "}
                  <strong className="font-mono">{selected.accountValue2}</strong>
                </p>
              ) : null}
              <p className="text-mute">Amount: {(amountCents / 100).toFixed(2)} · Ref: {refId}</p>
            </div>
          ) : null}
          <form onSubmit={submitManual} className="space-y-2">
            <input
              className={inputClass + " w-full"}
              placeholder="Transaction / confirmation code"
              value={proofRef}
              onChange={(e) => setProofRef(e.target.value)}
              required
              maxLength={40}
              pattern="[A-Za-z0-9\\-_./]+"
              title="Letters and numbers only"
              autoComplete="off"
            />
            <label className="block text-xs text-mute">
              Proof screenshot or PDF (optional but recommended)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                className="mt-1 block w-full text-xs"
                onChange={(e) => onFile(e.target.files?.[0] || null)}
              />
            </label>
            {fileName ? <p className="text-[11px] text-mute">Attached: {fileName}</p> : null}
            <textarea
              className={areaClass + " w-full"}
              rows={2}
              placeholder="Note (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={400}
            />
            <button type="submit" className={btnClass} disabled={busy}>
              {busy ? "Submitting…" : "Submit secure proof"}
            </button>
          </form>
        </div>
      ) : null}

      {!forceManual ? (
        <div className="rounded-xl border border-dashed border-line p-4">
          <p className="text-sm font-semibold">Other gateway methods</p>
          <p className="mt-1 text-xs text-mute">
            Pay with PayPal, bank, Paystack, etc., then submit your reference. Access unlocks after
            LedgerlinePress confirmation (STK usually auto-unlocks when enabled).
          </p>
          <form onSubmit={submitVerify} className="mt-3 space-y-2">
            <select className={inputClass} value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="paypal">PayPal</option>
              <option value="paystack">Paystack</option>
              <option value="flutterwave">Flutterwave</option>
              <option value="stripe">Stripe</option>
              <option value="bank">Bank transfer</option>
              <option value="usdt">USDT</option>
              <option value="other">Other</option>
            </select>
            <input
              className={inputClass}
              placeholder="Payment reference / transaction ID"
              value={proofRef}
              onChange={(e) => setProofRef(e.target.value)}
              required
            />
            <input
              className={inputClass}
              placeholder="Proof image URL (optional)"
              value={proofUrl.startsWith("data:") ? "" : proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
            />
            <input
              className={inputClass}
              placeholder="Your country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
            <textarea
              className={areaClass}
              rows={2}
              placeholder="Note to LedgerlinePress"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button type="submit" className={btnClass} disabled={busy}>
              {busy ? "Submitting…" : "Submit for verification"}
            </button>
          </form>
        </div>
      ) : null}
      {msg ? <p className="mt-2 text-sm text-green-800">{msg}</p> : null}
    </div>
  );
}

/** @deprecated use PaymentOptionsPanel */
export function PaymentVerifyForm(props: {
  featureKey: string;
  amountCents: number;
  refId: string;
  description?: string;
}) {
  return <PaymentOptionsPanel {...props} />;
}
