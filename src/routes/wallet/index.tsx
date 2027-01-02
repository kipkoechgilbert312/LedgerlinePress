import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  getMyWalletFn,
  saveMyWithdrawDestinationFn,
  requestWalletWithdrawFn,
  startWalletDepositFn,
} from "@/lib/news/platform-payments-function";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass } from "@/components/ui";

export const Route = createFileRoute("/wallet/")({
  component: WalletPage,
});

function WalletPage() {
  const [data, setData] = useState<any>(null);
  const [amount, setAmount] = useState("");
  const [dep, setDep] = useState("");
  const [msg, setMsg] = useState("");
  const [method, setMethod] = useState("mpesa_phone");
  const [phone, setPhone] = useState("");

  async function load() {
    const d = await getMyWalletFn().catch(() => null);
    setData(d);
    if (d?.withdrawProfile) {
      setMethod(d.withdrawProfile.withdraw_method || "mpesa_phone");
      setPhone(d.withdrawProfile.withdraw_phone || "");
    }
  }
  useEffect(() => {
    void load();
  }, []);

  const avail = Number(data?.totalCents || 0);
  const earned = Number(data?.earnedCents || 0);
  const credit = Number(data?.creditCents || 0);
  const canTake = Number(data?.withdrawableCents || 0);
  const minW = Number(data?.policy?.withdraw_min_cents || 1);
  const feeBps = Number(data?.policy?.withdraw_fee_bps || 0);
  const feeFlat = Number(data?.policy?.withdraw_fee_flat_cents || 0);

  return (
    <SiteFrame>
      <div className="mx-auto max-w-lg px-4 py-8 space-y-6">
        <h1 className="font-serif text-2xl text-claret">Wallet</h1>
        <p className="text-xs text-mute">
          All website payments go through LedgerlinePress first. Your balance is paid out only when you withdraw to your
          preferred method. Personal pay-me details are not shown to others unless LedgerlinePress authorizes direct receive.
        </p>
        {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}

        <div className="rounded-2xl border p-5">
          <p className="text-xs text-mute">Available</p>
          <p className="text-3xl font-semibold tabular-nums">{(avail / 100).toFixed(2)} KES</p>
          <p className="text-xs mt-2">
            Earnings {(earned / 100).toFixed(2)} · Top-ups {(credit / 100).toFixed(2)} · Can withdraw now{" "}
            {(canTake / 100).toFixed(2)}
          </p>
          <p className="text-xs text-mute mt-1">Purchases inside the site are paid from top-ups.</p>
          <p className="text-[10px] text-mute mt-1">
            Withdraw min {minW} cents · fee {feeBps} bps + {feeFlat} cents (if set)
          </p>
        </div>

        <section className="rounded-2xl border p-4 space-y-2">
          <h2 className="text-sm font-semibold">Withdraw destination</h2>
          <select className={inputClass} value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="mpesa_phone">M-Pesa phone</option>
            <option value="airtel">Airtel Money</option>
            <option value="till">Till (LedgerlinePress pays you)</option>
            <option value="paybill">Paybill</option>
            <option value="bank">Bank</option>
          </select>
          <input className={inputClass} placeholder="Phone / number" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void saveMyWithdrawDestinationFn({
                data: {
                  method,
                  phone: method === "airtel" ? undefined : phone,
                  airtelPhone: method === "airtel" ? phone : undefined,
                },
              }).then((r) => setMsg(r.message))
            }
          >
            Save destination
          </button>
        </section>

        <section className="rounded-2xl border p-4 space-y-2">
          <h2 className="text-sm font-semibold">Withdraw</h2>
          <input
            className={inputClass}
            placeholder="Amount in KES (supports cents e.g. 0.50)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button
            type="button"
            className={btnClass}
            onClick={() => {
              const cents = Math.round(Number(amount) * 100);
              void requestWalletWithdrawFn({ data: { amountCents: cents } })
                .then((r) => {
                  setMsg(r.message + ` Net ${(r.netCents / 100).toFixed(2)} after fee.`);
                  return load();
                })
                .catch((e) => setMsg(e?.message || "Failed"));
            }}
          >
            Withdraw
          </button>
        </section>

        <section className="rounded-2xl border p-4 space-y-2">
          <h2 className="text-sm font-semibold">Deposit to wallet</h2>
          <input className={inputClass} placeholder="Amount KES" value={dep} onChange={(e) => setDep(e.target.value)} />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void startWalletDepositFn({
                data: { amountCents: Math.round(Number(dep) * 100) },
              })
                .then((r) =>
                  setMsg(
                    `Deposit ${r.depositId}: pay LedgerlinePress ${(r.amountCents / 100).toFixed(2)} KES — ${r.message}`,
                  ),
                )
                .catch((e) => setMsg(e?.message || "Failed"))
            }
          >
            Start deposit
          </button>
        </section>

        <section>
          <h2 className="text-sm font-semibold">Recent ledger</h2>
          <ul className="mt-2 text-xs space-y-1">
            {(data?.ledger || []).map((l: any) => (
              <li key={l.id}>
                {l.kind} {(l.amount_cents / 100).toFixed(2)} · {l.note || l.reason}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </SiteFrame>
  );
}
