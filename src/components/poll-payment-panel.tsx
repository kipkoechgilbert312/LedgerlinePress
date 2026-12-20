import { useEffect, useState } from "react";
import { btnClass } from "@/components/ui";
import { adminPollPaymentStatusFn } from "@/lib/news/election-polls-function";
import { adminSetStkFeatureFn } from "@/lib/news/house-ads-stk-function";

/**
 * Turns M-Pesa payment for poll results on or off. Results are paid through the site's M-Pesa STK.
 * The switch stays locked until the M-Pesa API keys are configured in the M-Pesa settings.
 */
export function PollPaymentPanel() {
  const [status, setStatus] = useState<{ featureEnabled: boolean; mpesaConfigured: boolean } | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const s: any = await adminPollPaymentStatusFn();
      setStatus(s);
      setEnabled(!!s.featureEnabled);
    } catch (e: any) {
      setErr(e?.message || "Could not load M-Pesa status.");
    }
  }
  useEffect(() => { void load(); }, []);

  async function save() {
    setBusy(true); setErr(""); setMsg("");
    try {
      await adminSetStkFeatureFn({ data: { featureKey: "polls", enabled, label: "Election poll results" } });
      setMsg(enabled ? "M-Pesa payment for poll results is on." : "M-Pesa payment for poll results is off.");
      await load();
    } catch (e: any) {
      setErr(e?.message || "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-10 space-y-3 rounded-xl border border-line p-4">
      <h2 className="font-serif text-xl">M-Pesa payment for poll results</h2>
      {status ? (
        <p className="text-sm">
          M-Pesa API keys:{" "}
          {status.mpesaConfigured ? (
            <strong className="text-green-800">configured</strong>
          ) : (
            <strong className="text-amber-800">not configured yet. Add your M-Pesa keys in the M-Pesa settings first.</strong>
          )}
        </p>
      ) : null}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" disabled={busy || !status?.mpesaConfigured} checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        Voters pay the poll's set amount by M-Pesa to unlock results
      </label>
      {!status?.mpesaConfigured ? <p className="text-xs text-mute">The switch stays locked until the M-Pesa keys are configured.</p> : null}
      <button type="button" disabled={busy} className={btnClass} onClick={save}>Save</button>
      {msg ? <p role="status" className="text-sm text-green-900">{msg}</p> : null}
      {err ? <p role="alert" className="text-sm text-red-800">{err}</p> : null}
    </section>
  );
}
