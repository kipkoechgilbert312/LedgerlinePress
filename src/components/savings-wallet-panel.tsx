/**
 * Money Lockers wallet: balance, STK/other deposit, transfer to lock, policy messaging.
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { btnClass, inputClass, Field } from "@/components/ui";
import {
  getSavingsWalletFn,
  initiateSavingsWalletDepositFn,
  transferWalletToLockFn,
  requestSavingsWalletWithdrawFn,
} from "@/lib/news/savings-wallet-function";

function money(cents: number, currency = "KES") {
  return `${(Number(cents) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
}

export function SavingsWalletPanel({ signedIn }: { signedIn: boolean }) {
  const [data, setData] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState("mpesa_stk");
  const [destination, setDestination] = useState<"wallet" | "lock">("wallet");
  const [productId, setProductId] = useState("");
  const [paymentRef, setPaymentRef] = useState("");
  const [lockAmount, setLockAmount] = useState("");
  const [lockProductId, setLockProductId] = useState("");

  async function reload() {
    const d = await getSavingsWalletFn();
    setData(d);
  }

  useEffect(() => {
    if (!signedIn) return;
    void reload().catch(() => setData(null));
  }, [signedIn]);

  if (!signedIn) {
    return (
      <div className="rounded-2xl border border-line bg-card p-5 text-sm">
        <h2 className="font-serif text-xl text-ink">Money Lockers wallet</h2>
        <p className="mt-2 text-mute">
          <Link to="/login/savings" className="font-semibold text-claret">
            Sign in
          </Link>{" "}
          or{" "}
          <Link to="/register/savings" className="font-semibold text-claret">
            register for savings
          </Link>{" "}
          to deposit, lock products, and track your wallet.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-line bg-card p-5 text-sm text-mute">
        Loading wallet…
      </div>
    );
  }

  const currency = data.wallet?.currency || data.policy?.currency || "KES";
  const products = data.products || [];

  return (
    <div className="space-y-4 rounded-2xl border border-line bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-claret">Money Lockers</p>
          <h2 className="font-serif text-2xl text-ink">Your wallet</h2>
        </div>
        <button type="button" className="text-xs font-semibold text-claret" onClick={() => void reload()}>
          Refresh
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#eff2f5] bg-[#f5f8fa] p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-mute">Available in wallet</p>
          <p className="mt-1 text-3xl font-bold text-claret">{money(data.wallet.balanceCents, currency)}</p>
        </div>
        <div className="rounded-xl border border-[#eff2f5] bg-[#f5f8fa] p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-mute">In lock products</p>
          <p className="mt-1 text-3xl font-bold text-ink">{money(data.wallet.lockedCents, currency)}</p>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-mute">
        Deposits via STK Push or other methods go to <strong>LedgerlinePress</strong> first. After verification, money
        appears in your wallet or the lock product you selected. Wallet funds are{" "}
        <strong>
          {data.policy.depositWithdrawable
            ? "withdrawable (admin enabled)"
            : "not withdrawable until you lock a product and it matures"}
        </strong>
        , unless LedgerlinePress changes the policy.
      </p>

      {/* Deposit */}
      <section className="space-y-3 rounded-xl border border-line p-4">
        <h3 className="text-sm font-bold text-ink">Deposit</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Amount (KES)">
            <input
              className={inputClass}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 500"
              inputMode="decimal"
            />
          </Field>
          <Field label="Method">
            <select className={inputClass} value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="mpesa_stk">M-Pesa STK Push</option>
              <option value="mpesa_prompt">M-Pesa prompt / till</option>
              <option value="airtel">Airtel Money</option>
              <option value="bank">Bank transfer</option>
              <option value="manual">Manual / other</option>
            </select>
          </Field>
          {(method === "mpesa_stk" || method === "mpesa_prompt" || method === "airtel") && (
            <Field label="Phone">
              <input
                className={inputClass}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="2547…"
              />
            </Field>
          )}
          <Field label="After verification, send to">
            <select
              className={inputClass}
              value={destination}
              onChange={(e) => setDestination(e.target.value as "wallet" | "lock")}
            >
              <option value="wallet">My wallet</option>
              <option value="lock">Lock product (invest)</option>
            </select>
          </Field>
          {destination === "lock" ? (
            <Field label="Lock product">
              <select className={inputClass} value={productId} onChange={(e) => setProductId(e.target.value)}>
                <option value="">Select product…</option>
                {products.map((p: any) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.lockMonths} mo
                  </option>
                ))}
              </select>
            </Field>
          ) : null}
          {method !== "mpesa_stk" ? (
            <Field label="Payment reference (optional until verified)">
              <input
                className={inputClass}
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                placeholder="M-Pesa code / bank ref"
              />
            </Field>
          ) : null}
        </div>
        <button
          type="button"
          className={btnClass}
          disabled={busy}
          onClick={() => {
            setBusy(true);
            setErr("");
            setMsg("");
            const cents = Math.round(Number(amount) * 100);
            void initiateSavingsWalletDepositFn({
              data: {
                amountCents: cents,
                method,
                phone: phone || undefined,
                destination,
                productId: destination === "lock" ? productId : undefined,
                paymentRef: paymentRef || undefined,
              },
            })
              .then((r) => {
                setMsg(r.message);
                setAmount("");
                return reload();
              })
              .catch((e) => setErr(e instanceof Error ? e.message : "Deposit failed"))
              .finally(() => setBusy(false));
          }}
        >
          {method === "mpesa_stk" ? "Send STK Push & deposit" : "Submit deposit"}
        </button>
      </section>

      {/* Transfer wallet → lock */}
      <section className="space-y-3 rounded-xl border border-line p-4">
        <h3 className="text-sm font-bold text-ink">Transfer wallet → lock product</h3>
        <p className="text-xs text-mute">Move available wallet balance into a savings product. Locked until maturity.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Amount (KES)">
            <input
              className={inputClass}
              value={lockAmount}
              onChange={(e) => setLockAmount(e.target.value)}
              placeholder="From wallet balance"
            />
          </Field>
          <Field label="Product">
            <select className={inputClass} value={lockProductId} onChange={(e) => setLockProductId(e.target.value)}>
              <option value="">Select…</option>
              {products.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <button
          type="button"
          className={btnClass}
          disabled={busy}
          onClick={() => {
            setBusy(true);
            setErr("");
            setMsg("");
            void transferWalletToLockFn({
              data: {
                amountCents: Math.round(Number(lockAmount) * 100),
                productId: lockProductId,
              },
            })
              .then((r) => {
                setMsg(r.message);
                setLockAmount("");
                return reload();
              })
              .catch((e) => setErr(e instanceof Error ? e.message : "Transfer failed"))
              .finally(() => setBusy(false));
          }}
        >
          Lock funds
        </button>
      </section>

      {/* Withdraw — gated by admin */}
      <section className="rounded-xl border border-dashed border-line p-4">
        <h3 className="text-sm font-bold text-ink">Withdraw from wallet</h3>
        <p className="mt-1 text-xs text-mute">
          {data.policy.withdrawEnabled && data.policy.depositWithdrawable
            ? "Admin has enabled wallet withdrawals."
            : "Not available for plain deposits. Lock a product, wait for maturity, or wait for LedgerlinePress to enable withdrawal."}
        </p>
        {data.policy.withdrawEnabled && data.policy.depositWithdrawable ? (
          <button
            type="button"
            className="mt-2 text-sm font-semibold text-claret"
            onClick={() => {
              const a = prompt("Amount in KES to withdraw from wallet?");
              if (!a) return;
              void requestSavingsWalletWithdrawFn({
                data: { amountCents: Math.round(Number(a) * 100) },
              })
                .then((r) => {
                  setMsg(r.message);
                  return reload();
                })
                .catch((e) => setErr(e instanceof Error ? e.message : "Withdraw failed"));
            }}
          >
            Request withdrawal
          </button>
        ) : null}
      </section>

      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
      {err ? <p className="text-sm text-red-800">{err}</p> : null}

      <div>
        <h3 className="mb-2 text-sm font-bold text-ink">Recent deposits</h3>
        <ul className="max-h-40 space-y-1 overflow-y-auto text-xs">
          {(data.deposits || []).length === 0 ? (
            <li className="text-mute">No deposits yet.</li>
          ) : (
            (data.deposits || []).map((d: any) => (
              <li key={d.id} className="flex justify-between gap-2 rounded border border-line px-2 py-1.5">
                <span>
                  {money(d.amount_cents, d.currency)} · {d.method} → {d.destination}
                </span>
                <span className="font-semibold text-mute">{d.status}</span>
              </li>
            ))
          )}
        </ul>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-bold text-ink">Ledger</h3>
        <ul className="max-h-40 space-y-1 overflow-y-auto text-xs">
          {(data.ledger || []).length === 0 ? (
            <li className="text-mute">No movements yet.</li>
          ) : (
            (data.ledger || []).map((l: any) => (
              <li key={l.id} className="flex justify-between gap-2 rounded border border-line px-2 py-1.5">
                <span>
                  {l.kind} · {l.note || ""}
                </span>
                <span className={l.amount_cents >= 0 ? "text-emerald-800" : "text-ink"}>
                  {money(l.amount_cents, l.currency)}
                </span>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
