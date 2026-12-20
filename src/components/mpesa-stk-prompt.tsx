import { useState } from "react";
import { promptMpesaStkFn } from "@/lib/news/api-functions";
import { btnClass, inputClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Link } from "@tanstack/react-router";

/**
 * User enters M-Pesa number → STK push prompt on phone.
 * Only works when admin enabled STK for featureKey.
 */
export function MpesaStkPrompt({
  featureKey,
  amountCents,
  refId,
  description,
  onPrompted,
}: {
  featureKey: string;
  amountCents: number;
  refId?: string;
  description?: string;
  onPrompted?: (res: { intentId: string; message: string }) => void;
}) {
  const { user } = useCurrentUserState();
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  if (!user) {
    return (
      <p className="text-sm text-mute">
        <Link to="/join" className="font-semibold text-claret">
          Register
        </Link>{" "}
        or{" "}
        <Link to="/login" className="font-semibold text-claret">
          sign in
        </Link>{" "}
        to pay with M-Pesa.
      </p>
    );
  }

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const res = await promptMpesaStkFn({
        data: {
          featureKey,
          amountCents,
          phone,
          refId,
          description,
        },
      });
      setMsg(res.message);
      onPrompted?.({ intentId: res.intentId, message: res.message });
    } catch (ex: any) {
      setErr(String(ex?.message || ex));
    } finally {
      setBusy(false);
    }
  }

  const kes = (amountCents / 100).toLocaleString();

  return (
    <form onSubmit={pay} className="space-y-3 rounded-xl border border-line bg-card p-4">
      <div className="flex items-center gap-2">
        <img src="/payment-logos/mpesa.svg" alt="M-Pesa" className="h-8 rounded" width={100} height={32} />
        <p className="text-sm font-semibold text-ink">STK prompt on your phone</p>
      </div>
      <p className="text-xs text-mute">
        Amount: <strong>KSh {kes}</strong>. Enter the number that will receive the payment prompt.
      </p>
      <input
        className={inputClass}
        placeholder="07XX XXX XXX or 2547…"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        required
        inputMode="tel"
      />
      <button type="submit" className={btnClass} disabled={busy || amountCents < 100}>
        {busy ? "Sending prompt…" : `Prompt KSh ${kes} on my phone`}
      </button>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
      {err ? <p className="text-sm text-claret">{err}</p> : null}
      <p className="text-[11px] text-mute">
        Only services enabled by LedgerlinePress accept M-Pesa prompts. After you enter your PIN, access unlocks when payment is confirmed.
      </p>
    </form>
  );
}
