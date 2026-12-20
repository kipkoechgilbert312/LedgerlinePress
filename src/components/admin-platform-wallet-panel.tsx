import { useEffect, useState } from "react";
import {
  adminPlatformWalletFn,
  adminWithdrawPlatformFundsFn,
  listPendingPartnerAgreementsFn,
  adminReviewPartnerAgreementFn,
} from "@/lib/news/partner-direct-function";
import { btnClass, inputClass } from "@/components/ui";

export function AdminPlatformWalletPanel() {
  const [data, setData] = useState<any>(null);
  const [pending, setPending] = useState<any[]>([]);
  const [amt, setAmt] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    setData(await adminPlatformWalletFn().catch(() => null));
    setPending((await listPendingPartnerAgreementsFn().catch(() => [])) as any[]);
  }
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-lg font-semibold">Platform wallet (LedgerlinePress)</h2>
        <p className="text-xs text-mute">Total received across methods / sources. Withdrawable by admin.</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-xl border p-4">
            <p className="text-xs text-mute">Ledger total</p>
            <p className="text-2xl font-semibold tabular-nums">
              {((data?.totalCents || 0) / 100).toFixed(2)} KES
            </p>
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-xs text-mute">Float balance</p>
            <p className="text-2xl font-semibold tabular-nums">
              {((data?.floatBalanceCents || 0) / 100).toFixed(2)} KES
            </p>
          </div>
        </div>
        <ul className="mt-3 text-xs space-y-1">
          {(data?.bySource || []).map((s: any) => (
            <li key={s.source}>
              {s.source || "unknown"}: {(s.total_cents / 100).toFixed(2)} ({s.n} txns)
            </li>
          ))}
        </ul>
        <div className="mt-3 flex gap-2">
          <input className={inputClass} placeholder="Withdraw amount KES" value={amt} onChange={(e) => setAmt(e.target.value)} />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void adminWithdrawPlatformFundsFn({
                data: { amountCents: Math.round(Number(amt) * 100) },
              })
                .then((r) => {
                  setMsg(r.message);
                  return load();
                })
                .catch((e) => setMsg(e?.message || "Failed"))
            }
          >
            Withdraw
          </button>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Partner agreements pending</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {pending.map((a) => (
            <li key={a.id} className="border rounded-xl p-3 flex flex-wrap justify-between gap-2">
              <div>
                <p className="font-medium">{a.display_name || a.user_id}</p>
                <p className="text-xs text-mute">{a.activities_json}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={btnClass}
                  onClick={() =>
                    void adminReviewPartnerAgreementFn({ data: { agreementId: a.id, approve: true } }).then(load)
                  }
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="text-xs underline"
                  onClick={() =>
                    void adminReviewPartnerAgreementFn({ data: { agreementId: a.id, approve: false } }).then(load)
                  }
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
          {!pending.length ? <li className="text-mute text-xs">None pending.</li> : null}
        </ul>
      </section>
      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
    </div>
  );
}
