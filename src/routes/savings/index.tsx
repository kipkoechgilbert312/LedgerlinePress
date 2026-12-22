/**
 * Ledgerline Wealth — Wealth Builder (customer-facing)
 * Premium fixed-term product browsing, returns calculator, portfolio dashboard.
 * Products, rates, and terms are admin-managed via Desk → Savings.
 */
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { StudioShell, type StudioNavItem } from "@/components/studio-shell";
import { DashStat } from "@/components/dashboard-shell";
import { RoleEnhancements } from "@/components/role-dashboard-kit";
import { PayoutMethodCard, usePayout } from "@/components/payout-method-card";
import { dashCacheKey, lastDashUser, readDashCache, rememberDashUser, writeDashCache } from "@/lib/client/dashboard-cache";
import { savingsDepositFn, savingsMineFn, savingsOpenFn, savingsPublicFn, savingsWithdrawFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/savings/")({
  head: () => ({
    meta: [
      { title: "Wealth Builder · Ledgerline Wealth" },
      {
        name: "description",
        content:
          "Fixed-term wealth products from Ledgerline Wealth. Compare rates, estimate returns, and manage locked investments.",
      },
    ],
  }),
  component: WealthBuilderPage,
});

type Product = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  lockMonths: number;
  interestAprBps: number;
  interestType: string;
  minDepositCents: number;
  maxDepositCents: number;
  currency: string;
  active: boolean;
};

type Account = {
  id: string;
  productId: string;
  productName?: string;
  lockMonths?: number;
  interestAprBps?: number;
  status: string;
  principalCents: number;
  interestAccruedCents: number;
  projectedInterestCents: number;
  currency: string;
  openedAt: string;
  maturesAt: string;
  isMature: boolean;
};

function money(cents: number, currency = "KES") {
  return `${(Number(cents) / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

function aprPct(bps: number) {
  return (Number(bps) / 100).toFixed(2);
}

/** Simple interest for lock period: principal * (apr) * (months/12) */
function estimateInterest(principalCents: number, aprBps: number, lockMonths: number, type: string) {
  const p = Math.max(0, principalCents);
  const years = Math.max(0, lockMonths) / 12;
  const rate = Math.max(0, aprBps) / 10000;
  if (type === "none" || rate <= 0 || years <= 0) return 0;
  if (type === "compound") {
    // Annual compound approximation over fractional years
    return Math.round(p * (Math.pow(1 + rate, years) - 1));
  }
  return Math.round(p * rate * years);
}

function maturityDate(lockMonths: number) {
  const d = new Date();
  d.setMonth(d.getMonth() + Math.max(1, lockMonths));
  return d.toISOString().slice(0, 10);
}

type Tab = "overview" | "explore" | "portfolio" | "deposit" | "withdraw" | "payments";

const NAV: StudioNavItem<Tab>[] = [
  { id: "overview", label: "Dashboard", icon: "▦" },
  { id: "explore", label: "Products", icon: "✎" },
  { id: "portfolio", label: "My portfolio", icon: "☰" },
  { id: "deposit", label: "Deposit", icon: "◈" },
  { id: "withdraw", label: "Withdrawals", icon: "↓" },
  { id: "payments", label: "Payout method", icon: "💳" },
];

function WealthBuilderPage() {
  const { user, isPending } = useCurrentUserState();
  const [settings, setSettings] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [tab, setTab] = useState<Tab>("overview");
  const [selected, setSelected] = useState<Product | null>(null);
  const [calcAmount, setCalcAmount] = useState("10000");
  const [accept, setAccept] = useState(false);
  const [holderName, setHolderName] = useState("");
  const [holderPhone, setHolderPhone] = useState("");
  const [payoutDestination, setPayoutDestination] = useState("");
  const [refCode, setRefCode] = useState("");
  const [depAccount, setDepAccount] = useState("");
  const [depAmount, setDepAmount] = useState("");
  const [depMethod, setDepMethod] = useState("mpesa_stk");
  const [depPhone, setDepPhone] = useState("");
  const [depRef, setDepRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [mpesaOk, setMpesaOk] = useState(false);

  const currency = settings?.currency || "KES";

  // Returning members get the studio straight away, without waiting for the session check.
  const [returning, setReturning] = useState(false);
  const [mineLoaded, setMineLoaded] = useState(false);
  const signedIn = Boolean(user) || (isPending && returning);

  useEffect(() => {
    const owner = lastDashUser();
    let warm = false;
    try {
      warm = Boolean(sessionStorage.getItem("ll-dash-warm"));
    } catch {
      /* blocked storage */
    }
    setReturning(Boolean(owner) || warm);
  }, []);

  useEffect(() => {
    const owner = user?.id || lastDashUser();
    const cached = owner ? readDashCache<any>(dashCacheKey("savings", owner)) : null;
    if (cached) applyMine(cached);
    else if (user?.id) applyMine({});
  }, [user?.id]);

  function applyMine(r: any) {
    setAccounts(r.accounts || []);
    setDeposits(r.deposits || []);
    setWithdrawals(r.withdrawals || []);
    setMineLoaded(Boolean(r.accounts));
  }

  async function loadPublic() {
    const r: any = await savingsPublicFn();
    setSettings(r.settings || {});
    setProducts(Array.isArray(r.products) ? r.products : []);
  }

  async function loadMine() {
    if (!user) return null;
    const r: any = await savingsMineFn();
    applyMine({ ...r, accounts: r.accounts || [] });
    rememberDashUser(user.id);
    writeDashCache(dashCacheKey("savings", user.id), {
      accounts: r.accounts || [],
      deposits: r.deposits || [],
      withdrawals: r.withdrawals || [],
    });
    if (r.products?.length) setProducts(r.products);
    if (r.settings) setSettings((s: any) => ({ ...s, ...r.settings }));
    return r;
  }

  useEffect(() => {
    void loadPublic().catch(() => null);
  }, []);

  useEffect(() => {
    if (user) void loadMine().catch(() => null);
  }, [user?.id]);

  useEffect(() => {
    // Soft probe: if STK config missing, UI still offers manual methods
    setMpesaOk(true);
  }, []);

  const calcCents = Math.round(Number(calcAmount) * 100) || 0;
  const est = useMemo(() => {
    if (!selected) return { interest: 0, maturity: 0 };
    const interest = estimateInterest(
      calcCents,
      selected.interestAprBps,
      selected.lockMonths,
      selected.interestType || "simple",
    );
    return { interest, maturity: calcCents + interest };
  }, [selected, calcCents]);

  const portfolio = useMemo(() => {
    const active = accounts.filter((a) => a.status === "active" || a.status === "locked");
    const principal = active.reduce((s, a) => s + (a.principalCents || 0), 0);
    const accrued = active.reduce((s, a) => s + (a.interestAccruedCents || 0), 0);
    const projected = active.reduce((s, a) => s + (a.projectedInterestCents || 0), 0);
    const matured = accounts.filter((a) => a.isMature || a.status === "matured");
    const pendingDep = deposits.filter((d) => d.status === "pending" || d.status === "stk_sent");
    return { principal, accrued, projected, matured, pendingDep, active };
  }, [accounts, deposits]);

  async function openInvestment() {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      if (!user) throw new Error("Sign in to open an investment.");
      if (!selected) throw new Error("Select a product.");
      if (!accept) throw new Error("Accept the product terms to continue.");
      if (!holderName.trim() || !holderPhone.trim()) throw new Error("Enter holder name and phone.");
        const res: any = await savingsOpenFn({
        data: {
          productId: selected.id,
          acceptTerms: true,
          referralCode: refCode || undefined,
          holderName: holderName.trim(),
          holderPhone: holderPhone.trim(),
          payoutDestination: payoutDestination.trim() || undefined,
        },
      });
      setMsg(res.message || "Investment account opened. Make a verified deposit to fund it.");
      const mine = await loadMine();
      const id = res.account?.id || mine?.accounts?.[0]?.id;
      if (id) setDepAccount(id);
      setTab("deposit");
      setAccept(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not open investment.");
    } finally {
      setBusy(false);
    }
  }

  async function submitDeposit() {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const cents = Math.round(Number(depAmount) * 100);
      if (!depAccount) throw new Error("Select an investment account.");
      if (!Number.isFinite(cents) || cents <= 0) throw new Error("Enter a valid amount.");
        const res: any = await savingsDepositFn({
        data: {
          accountId: depAccount,
          amountCents: cents,
          method: depMethod,
          paymentRef: depRef || undefined,
          phone: depPhone || undefined,
        },
      });
      setMsg(res.message || `Deposit ${res.status || "pending"}.`);
      setDepAmount("");
      setDepRef("");
      await loadMine();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Deposit failed.");
    } finally {
      setBusy(false);
    }
  }

  async function requestWithdraw(accountId: string) {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
        const res: any = await savingsWithdrawFn({
        data: { accountId, destination: payoutDestination || undefined },
      });
      setMsg(res.message || "Withdrawal requested.");
      await loadMine();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Withdrawal failed.");
    } finally {
      setBusy(false);
    }
  }

  const enabled = settings?.enabled !== false;

  const panels = (
    <>
            {msg ? (
              <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-900">
                {msg}
              </p>
            ) : null}
            {err ? (
              <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-900">{err}</p>
            ) : null}

            {tab === "explore" ? (
              <div id="wb-products" className="space-y-8">
                {products.length === 0 ? (
                  <p className="text-sm text-slate-600">No products are published yet. The desk will list them here when ready.</p>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2">
                    {products.map((p) => (
                      <article
                        key={p.id}
                        className={
                          "flex flex-col rounded-2xl border bg-white p-5 shadow-sm transition " +
                          (selected?.id === p.id ? "border-teal-500 ring-2 ring-teal-500/30" : "border-slate-200")
                        }
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                          {p.lockMonths} month{p.lockMonths === 1 ? "" : "s"} · {aprPct(p.interestAprBps)}% APR
                        </p>
                        <h2 className="mt-1 font-serif text-2xl text-slate-900">{p.name}</h2>
                        {p.summary ? <p className="mt-2 text-sm text-slate-600">{p.summary}</p> : null}
                        <ul className="mt-4 space-y-1 text-sm text-slate-700">
                          <li>
                            Min {money(p.minDepositCents || settings?.minDepositCents || 0, p.currency || currency)}
                            {p.maxDepositCents > 0 ? ` · Max ${money(p.maxDepositCents, p.currency || currency)}` : ""}
                          </li>
                          <li>Interest: {p.interestType === "compound" ? "Compound" : p.interestType === "none" ? "None" : "Simple"}</li>
                          <li>Estimated maturity from today: {maturityDate(p.lockMonths)}</li>
                        </ul>
                        <button
                          type="button"
                          className="mt-5 rounded-xl bg-[#0b1220] px-4 py-2.5 text-sm font-semibold text-white"
                          onClick={() => {
                            setSelected(p);
                            setCalcAmount(String(Math.max((p.minDepositCents || 100000) / 100, 1000)));
                          }}
                        >
                          Select & estimate returns
                        </button>
                      </article>
                    ))}
                  </div>
                )}

                {selected ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="font-serif text-2xl text-slate-900">{selected.name}</h3>
                    {selected.description ? (
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                        {selected.description}
                      </p>
                    ) : null}
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      <Field label="Investment amount">
                        <input
                          className={inputClass}
                          inputMode="decimal"
                          value={calcAmount}
                          onChange={(e) => setCalcAmount(e.target.value)}
                        />
                      </Field>
                      <div className="rounded-xl bg-slate-50 p-4 text-sm">
                        <p className="text-slate-500">Estimated interest (illustrative)</p>
                        <p className="mt-1 text-2xl font-semibold text-slate-900">
                          {money(est.interest, selected.currency || currency)}
                        </p>
                        <p className="mt-2 text-slate-500">Estimated maturity value</p>
                        <p className="text-lg font-semibold text-teal-800">
                          {money(est.maturity, selected.currency || currency)}
                        </p>
                        <p className="mt-2 text-xs text-slate-500">
                          Estimates are not a guarantee. Final interest follows product rules and confirmed deposits only.
                        </p>
                      </div>
                    </div>

                    {!signedIn ? (
                      <p className="mt-6 text-sm text-slate-600">
                        <Link to="/login/savings" className="font-semibold text-teal-800 underline">
                          Sign in
                        </Link>{" "}
                        or{" "}
                        <Link to="/register/savings" className="font-semibold text-teal-800 underline">
                          create a Wealth Builder account
                        </Link>{" "}
                        to invest.
                      </p>
                    ) : (
                      <div className="mt-6 space-y-3 border-t border-slate-100 pt-6">
                        <Field label="Account holder full name">
                          <input className={inputClass} value={holderName} onChange={(e) => setHolderName(e.target.value)} />
                        </Field>
                        <Field label="Phone">
                          <input className={inputClass} value={holderPhone} onChange={(e) => setHolderPhone(e.target.value)} />
                        </Field>
                        <Field label="Payout destination (optional)">
                          <input
                            className={inputClass}
                            value={payoutDestination}
                            onChange={(e) => setPayoutDestination(e.target.value)}
                            placeholder="M-Pesa number or bank details"
                          />
                        </Field>
                        <Field label="Referral code (optional)">
                          <input className={inputClass} value={refCode} onChange={(e) => setRefCode(e.target.value)} />
                        </Field>
                        <label className="flex items-start gap-2 text-sm text-slate-700">
                          <input
                            type="checkbox"
                            className="mt-1"
                            checked={accept}
                            onChange={(e) => setAccept(e.target.checked)}
                          />
                          <span>
                            I accept the product terms and understand funds remain locked until maturity unless the product
                            allows early withdrawal.
                          </span>
                        </label>
                        <button
                          type="button"
                          disabled={busy}
                          className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                          onClick={() => void openInvestment()}
                        >
                          {busy ? "Opening…" : "Open investment"}
                        </button>
                      </div>
                    )}
                  </div>
                ) : null}

                {(settings?.howItWorks || settings?.termsHtml) ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {settings?.howItWorks ? (
                      <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <h3 className="font-serif text-xl text-slate-900">How it works</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{settings.howItWorks}</p>
                      </div>
                    ) : null}
                    {settings?.termsHtml ? (
                      <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <h3 className="font-serif text-xl text-slate-900">Terms</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{settings.termsHtml}</p>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}

            {tab === "portfolio" ? (
              <div className="space-y-6">
                {!signedIn ? (
                  <p className="text-sm text-slate-600">
                    <Link to="/login/savings" className="font-semibold text-teal-800 underline">
                      Sign in
                    </Link>{" "}
                    to view your portfolio.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                        <p className="text-xs text-slate-500">Confirmed capital</p>
                        <p className="mt-1 text-lg font-semibold">{money(portfolio.principal, currency)}</p>
                      </div>
                      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                        <p className="text-xs text-slate-500">Accrued interest</p>
                        <p className="mt-1 text-lg font-semibold">{money(portfolio.accrued, currency)}</p>
                      </div>
                      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                        <p className="text-xs text-slate-500">Projected interest</p>
                        <p className="mt-1 text-lg font-semibold">{money(portfolio.projected, currency)}</p>
                      </div>
                      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                        <p className="text-xs text-slate-500">Pending deposits</p>
                        <p className="mt-1 text-lg font-semibold">{portfolio.pendingDep.length}</p>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <h3 className="font-serif text-xl">Active investments</h3>
                      {accounts.length === 0 ? (
                        <p className="mt-2 text-sm text-slate-600">No investments yet.</p>
                      ) : (
                        <ul className="mt-4 divide-y divide-slate-100">
                          {accounts.map((a) => (
                            <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm">
                              <div>
                                <p className="font-semibold text-slate-900">{a.productName || "Product"}</p>
                                <p className="text-xs text-slate-500">
                                  Principal {money(a.principalCents, a.currency)} · Matures{" "}
                                  {String(a.maturesAt).slice(0, 10)} · {a.status}
                                  {a.isMature ? " · mature" : ""}
                                </p>
                              </div>
                              <button
                                type="button"
                                className={btnLine + " text-xs"}
                                onClick={() => {
                                  setDepAccount(a.id);
                                  setTab("deposit");
                                }}
                              >
                                Deposit
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <h3 className="font-serif text-xl">Deposit history</h3>
                      <ul className="mt-3 space-y-2 text-sm">
                        {deposits.length === 0 ? (
                          <li className="text-slate-500">No deposits yet.</li>
                        ) : (
                          deposits.slice(0, 20).map((d: any) => (
                            <li key={d.id} className="flex justify-between gap-2">
                              <span>
                                {money(d.amountCents || d.amount_cents, d.currency || currency)} · {d.method} ·{" "}
                                {d.status}
                              </span>
                              <span className="text-xs text-slate-500">
                                {String(d.createdAt || d.created_at || "").slice(0, 10)}
                              </span>
                            </li>
                          ))
                        )}
                      </ul>
                    </div>
                  </>
                )}
              </div>
            ) : null}

            {tab === "deposit" ? (
              <div className="max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="font-serif text-2xl">Fund an investment</h3>
                <p className="text-sm text-slate-600">
                  Confirmed balances update only after verified payment. STK Push initiation is not payment confirmation.
                </p>
                {!signedIn ? (
                  <Link to="/login/savings" className="font-semibold text-teal-800 underline">
                    Sign in to deposit
                  </Link>
                ) : (
                  <>
                    <Field label="Investment account">
                      <select className={inputClass} value={depAccount} onChange={(e) => setDepAccount(e.target.value)}>
                        <option value="">Select…</option>
                        {accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {(a.productName || "Product") + " · " + money(a.principalCents, a.currency)}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Amount">
                      <input className={inputClass} inputMode="decimal" value={depAmount} onChange={(e) => setDepAmount(e.target.value)} />
                    </Field>
                    <Field label="Payment method">
                      <select className={inputClass} value={depMethod} onChange={(e) => setDepMethod(e.target.value)}>
                        {mpesaOk ? <option value="mpesa_stk">M-Pesa STK Push</option> : null}
                        <option value="mpesa">M-Pesa (manual reference)</option>
                        <option value="bank">Bank transfer</option>
                        <option value="other">Other</option>
                      </select>
                    </Field>
                    {depMethod === "mpesa_stk" || depMethod === "mpesa" ? (
                      <Field label="M-Pesa phone">
                        <input
                          className={inputClass}
                          value={depPhone}
                          onChange={(e) => setDepPhone(e.target.value)}
                          placeholder="07… or 254…"
                        />
                      </Field>
                    ) : null}
                    {depMethod !== "mpesa_stk" ? (
                      <Field label="Payment reference (optional until paid)">
                        <input className={inputClass} value={depRef} onChange={(e) => setDepRef(e.target.value)} />
                      </Field>
                    ) : null}
                    <button
                      type="button"
                      disabled={busy}
                      className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                      onClick={() => void submitDeposit()}
                    >
                      {busy ? "Submitting…" : depMethod === "mpesa_stk" ? "Send STK Push" : "Submit deposit"}
                    </button>
                  </>
                )}
              </div>
            ) : null}

            {tab === "withdraw" ? (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="font-serif text-2xl">Withdrawals</h3>
                <p className="text-sm text-slate-600">
                  Locked principal is only withdrawable at maturity unless the product allows early exit. Admin processes
                  payouts.
                </p>
                {!signedIn ? (
                  <Link to="/login/savings" className="font-semibold text-teal-800 underline">
                    Sign in
                  </Link>
                ) : accounts.filter((a) => a.isMature || a.status === "matured").length === 0 ? (
                  <p className="text-sm text-slate-600">No matured investments available to withdraw yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {accounts
                      .filter((a) => a.isMature || a.status === "matured")
                      .map((a) => (
                        <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-3 text-sm">
                          <span>
                            {a.productName} · {money(a.principalCents + a.interestAccruedCents, a.currency)}
                          </span>
                          <button
                            type="button"
                            className={btnClass + " text-xs"}
                            disabled={busy}
                            onClick={() => void requestWithdraw(a.id)}
                          >
                            Request withdrawal
                          </button>
                        </li>
                      ))}
                  </ul>
                )}
                {withdrawals.length > 0 ? (
                  <div className="pt-4">
                    <h4 className="font-semibold">Withdrawal history</h4>
                    <ul className="mt-2 space-y-1 text-sm text-slate-600">
                      {withdrawals.slice(0, 15).map((w: any) => (
                        <li key={w.id}>
                          {money(w.totalCents || w.total_cents, w.currency || currency)} · {w.status}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}

    </>
  );

  if (signedIn) {
    return (
      <SignedInStudio
        tab={tab}
        setTab={setTab}
        name={holderName || user?.displayName || "Member"}
        ready={mineLoaded}
        enabled={enabled}
        currency={currency}
        portfolio={portfolio}
        hasAccounts={accounts.length > 0}
      >
        {panels}
      </SignedInStudio>
    );
  }

  return (
    <SiteFrame>
      <div className="min-h-screen bg-[#f4f6f8]">
        {/* Hero */}
        <section className="border-b border-slate-200 bg-gradient-to-br from-[#0b1220] via-[#122033] to-[#0f2744] text-white">
          <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-300/90">Ledgerline Wealth</p>
            <h1 className="mt-3 max-w-2xl font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
              Wealth Builder
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Fixed-term products with clear rates, durations and maturity values. Choose a product, review estimated
              returns, deposit through verified payment channels, and track your portfolio.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                className="rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-[#0b1220] hover:bg-teal-400"
                onClick={() => {
                  setTab("explore");
                  document.getElementById("wb-products")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Explore products
              </button>
              {user ? (
                <button
                  type="button"
                  className="rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                  onClick={() => setTab("portfolio")}
                >
                  My portfolio
                </button>
              ) : (
                <Link
                  to="/login/savings"
                  className="rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10"
                >
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </section>

        {!enabled ? (
          <div className="mx-auto max-w-5xl px-4 py-10">
            <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
              Wealth Builder is temporarily unavailable. Please check back later.
            </p>
          </div>
        ) : (
          <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
            {/* Tabs */}
            <div className="mb-6 flex flex-wrap gap-2">
              {(
                [
                  ["explore", "Products"],
                  ["portfolio", "Portfolio"],
                  ["deposit", "Deposit"],
                  ["withdraw", "Withdraw"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={
                    "rounded-full px-4 py-1.5 text-sm font-semibold transition " +
                    (tab === id ? "bg-[#0b1220] text-white" : "bg-white text-slate-700 ring-1 ring-slate-200")
                  }
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            {panels}

            <p className="mt-10 text-center text-xs text-slate-500">
              Ledgerline Wealth is operated by LedgerlinePress. Product terms, rates and availability are set by the
              administrator. This is not a bank deposit guarantee unless stated in the product terms.
            </p>
          </div>
        )}
      </div>
    </SiteFrame>
  );
}

/** Signed-in workspace: same layout as the reporter dashboard. */
function SignedInStudio({
  tab,
  setTab,
  name,
  ready,
  enabled,
  currency,
  portfolio,
  hasAccounts,
  children,
}: {
  tab: Tab;
  setTab: (t: Tab) => void;
  name: string;
  ready: boolean;
  enabled: boolean;
  currency: string;
  portfolio: { principal: number; accrued: number; projected: number; pendingDep: unknown[] };
  hasAccounts: boolean;
  children: React.ReactNode;
}) {
  const payout = usePayout();
  const show = (cents: number) => (ready ? money(cents, currency) : "—");
  return (
    <StudioShell
      nav={NAV}
      subtitle="Wealth Builder Studio"
      shortName="WB"
      fallbackName="Member"
      verifiedLabel="Verified member"
      statusLabel="Member"
      actionLabel="+ New investment"
      onAction={() => setTab("explore")}
      active={tab}
      onTab={setTab}
      welcomeName={name}
    >
      <div className="space-y-4">
        {!enabled ? (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950">
            Wealth Builder is temporarily unavailable. Please check back later.
          </p>
        ) : null}
        {tab === "overview" ? (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <DashStat label="Confirmed capital" value={show(portfolio.principal)} />
              <DashStat label="Accrued interest" value={show(portfolio.accrued)} />
              <DashStat label="Projected interest" value={show(portfolio.projected)} />
              <DashStat label="Pending deposits" value={ready ? portfolio.pendingDep.length : "—"} />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnClass + " bg-claret text-sm text-white"} onClick={() => setTab("explore")}>
                Explore products
              </button>
              <button type="button" className={btnClass + " text-sm"} onClick={() => setTab("deposit")}>
                Deposit
              </button>
              <button type="button" className={btnClass + " text-sm"} onClick={() => setTab("payments")}>
                Payout method
              </button>
            </div>
            <RoleEnhancements
              title="Get started"
              items={[
                { label: "Open your first investment", done: hasAccounts },
                { label: "Fund it with a verified deposit", done: portfolio.principal > 0 },
                { label: "Add a payout method", done: payout.saved },
              ]}
            />
          </>
        ) : null}
        {tab === "payments" ? <PayoutMethodCard payout={payout} /> : null}
        {/* Hidden rather than unmounted so messages and form input survive tab changes. */}
        <div hidden={tab === "payments" || !enabled}>{children}</div>
      </div>
    </StudioShell>
  );
}
