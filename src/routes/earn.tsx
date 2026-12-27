import { ReaderWallet } from "@/components/finance-operations";
import { ContentMonitorPanel } from "@/components/content-monitor-panel";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import {
  readerDashboardFn,
  requestReaderPayoutFn,
  startEarnDepositFn,
} from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, btnLine, inputClass, Field } from "@/components/ui";
import { DashboardAd } from "@/components/dashboard-ad";
import { requestAccountDeleteFn, setMyCountryFn, myPaymentMethodsFn } from "@/lib/news/api-functions";
import { EarningsEligibilityNotice } from "@/components/earnings-eligibility-notice";
import { listEarningsProgrammesFn, getMyWalletFn } from "@/lib/news/platform-core-function";

export const Route = createFileRoute("/earn")({
  loader: async () => {
    const home = await getHome();
    return { chrome: home.chrome };
  },
  head: () => ({
    meta: [
      { title: "Reader Rewards · Ledgerline" },
      { name: "description", content: "Reader Rewards, sharing, and inviting friends." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EarnDashboardPage,
});

function money(cents: number, currency: string) {
  return `${(cents / 100).toFixed(2)} ${currency}`;
}

function EarnDashboardPage() {
  const { chrome } = Route.useLoaderData();
  const { user, isPending } = useCurrentUserState();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [programmeList, setProgrammeList] = useState<any[]>([]);
  const [wallet, setWallet] = useState<any>(null);
  async function load() {
    try {
      const d = await readerDashboardFn();
      setData(d);
      setError("");
      const [progs, w] = await Promise.all([
        listEarningsProgrammesFn().catch(() => null),
        getMyWalletFn().catch(() => null),
      ]);
      const list = Array.isArray(progs) ? progs : (progs as any)?.programmes;
      setProgrammeList(Array.isArray(list) ? list : []);
      setWallet(w);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load dashboard.");
      setData(null);
    }
  }

  useEffect(() => {
    if (user?.id) void load();
  }, [user?.id]);

  const programmes = programmeList;
  if (isPending) {
    return (
      <SiteFrame chrome={chrome}>
        <p className="py-12 text-center text-mute">Loading…</p>
      </SiteFrame>
    );
  }

  if (!user) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-lg px-4 py-12 text-center">
          <h1 className="font-serif text-3xl">Earn with Ledgerline</h1>
          <p className="mt-3 text-mute">
            Sign in to see programmes you may qualify for — rewards follow eligible activity and admin rules, not visits alone.
          </p>
          <Link to="/join" className={btnClass + " mt-6 inline-block"}>
            Create account
          </Link>
          <Link to="/login" className={btnLine + " mt-3 ml-2 inline-block"}>
            Sign in
          </Link>
        </div>
      </SiteFrame>
    );
  }

  if (!data) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-lg px-4 py-12">
          <p className="text-claret">{error || "Loading your earnings…"}</p>
          <button type="button" className={btnLine + " mt-4"} onClick={() => void load()}>
            Retry
          </button>
        </div>
      </SiteFrame>
    );
  }

  const s = data.settings;
  const p = data.profile;
  const inviteUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/register/reader?ref=${p.referralCode}`
      : `/register/reader?ref=${p.referralCode}`;

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="font-serif text-3xl">Reader dashboard</h1>
        <div className="mt-3">
          <EarningsEligibilityNotice />
        </div>
        <section className="mt-6 rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Active programmes</h2>
          <p className="mt-1 text-xs text-slate-500">These are real administrator-configured programmes. Eligibility is required — nothing is paid for visiting alone.</p>
          <ul className="mt-3 space-y-3">
            {programmes.length === 0 ? (
              <li className="text-sm text-slate-500">No active programmes right now. Check back after admin publishes one.</li>
            ) : (
              programmes.map((p: any) => (
                <li key={p.id} className="rounded-xl border border-slate-100 px-3 py-2">
                  <p className="font-medium text-sm">{p.name}
                    <span className="ml-2 text-xs text-slate-500">{(p.rewardCents/100).toFixed(2)} KES base</span>
                  </p>
                  <p className="text-xs text-slate-600">{p.description}</p>
                  {p.rulesMd ? <p className="mt-1 text-[11px] text-slate-500 whitespace-pre-wrap">{p.rulesMd}</p> : null}
                </li>
              ))
            )}
          </ul>
          {wallet ? (
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
              <div className="rounded-lg bg-slate-50 p-2"><p className="text-xs text-slate-500">Pending</p><p className="font-semibold">{((wallet.balance?.pendingCents||0)/100).toFixed(2)}</p></div>
              <div className="rounded-lg bg-slate-50 p-2"><p className="text-xs text-slate-500">Available</p><p className="font-semibold">{((wallet.balance?.availableCents||0)/100).toFixed(2)}</p></div>
              <div className="rounded-lg bg-slate-50 p-2"><p className="text-xs text-slate-500">Paid</p><p className="font-semibold">{((wallet.balance?.paidCents||0)/100).toFixed(2)}</p></div>
            </div>
          ) : null}
        </section>
        <div className="hidden">
        </div>
        <div className="mb-6"><ContentMonitorPanel title="Your activity & content" defaultDays={30} /></div>
          <DashboardAd surface="earn" />
        <p className="mt-1 text-sm text-mute">
          Simple view of reading rewards. Writers still use the full Desk for story earnings.
        </p>

        {/* Status */}
        <div className="mt-6 rounded-lg border border-line bg-card p-4">
          <p className="text-sm font-semibold">
            Account status:{" "}
            <span className={p.earnStatus === "approved" ? "text-green-700" : "text-amber-700"}>
              {p.earnStatus}
            </span>
          </p>
          {p.earnStatus !== "approved" ? (
            <div className="mt-3 space-y-3 text-sm">
              <p className="text-mute">{s.verifyInfo}</p>
              {s.verifyDepositEnabled ? (
                <form
                  className="space-y-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setBusy(true);
                    setNote("");
                    void startEarnDepositFn({ data: { purpose: "reader", phone } })
                      .then((res) => {
                        setNote(res.message);
                        if (res.ok) void load();
                      })
                      .finally(() => setBusy(false));
                  }}
                >
                  <Field label={`M-Pesa number (deposit ${money(s.verifyDepositCents, s.currency)})`}>
                    <input
                      className={inputClass}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07xxxxxxxx"
                      required
                    />
                  </Field>
                  <button type="submit" className={btnClass} disabled={busy}>
                    Pay deposit for instant approval
                  </button>
                </form>
              ) : null}
              <p className="text-xs text-mute">
                Or wait for admin review. Admins approve from Desk → People → Earn approvals.
              </p>
            </div>
          ) : null}
        </div>

        {/* Balances */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-line p-4">
            <p className="text-xs uppercase text-mute">Balance</p>
            <p className="mt-1 font-serif text-2xl">{money(data.balanceCents, s.currency)}</p>
          </div>
          <div className="rounded-lg border border-line p-4">
            <p className="text-xs uppercase text-mute">Pending</p>
            <p className="mt-1 font-serif text-2xl">{money(data.pendingCents, s.currency)}</p>
          </div>
          <div className="rounded-lg border border-line p-4">
            <p className="text-xs uppercase text-mute">Paid out</p>
            <p className="mt-1 font-serif text-2xl">{money(data.paidOutCents, s.currency)}</p>
          </div>
        </div>

        {/* Activity counts */}
        <div className="mt-6 grid gap-3 sm:grid-cols-4 text-center text-sm">
          <div className="rounded border border-line p-3">
            <p className="text-2xl font-semibold">{data.articlesRead}</p>
            <p className="text-mute">Articles read</p>
          </div>
          <div className="rounded border border-line p-3">
            <p className="text-2xl font-semibold">{data.articlesShared}</p>
            <p className="text-mute">Shared</p>
          </div>
          <div className="rounded border border-line p-3">
            <p className="text-2xl font-semibold">{data.articlesLiked}</p>
            <p className="text-mute">Liked</p>
          </div>
          <div className="rounded border border-line p-3">
            <p className="text-2xl font-semibold">{data.articlesReacted}</p>
            <p className="text-mute">Reacted</p>
          </div>
        </div>

        <div className="mt-6"><ReaderWallet /></div>

        {/* Withdraw */}
        <div className="mt-6 rounded-lg border border-line p-4">
          <h2 className="font-semibold">Withdraw to M-Pesa</h2>
          <p className="mt-1 text-sm text-mute">
            Minimum: {money(s.minPayoutCents, s.currency)}. Available when your account is approved.
          </p>
          <form
            className="mt-3 flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setBusy(true);
              setNote("");
              void requestReaderPayoutFn({ data: { mpesaPhone: phone } })
                .then((res) => {
                  setNote(res.message);
                  if (res.ok) void load();
                })
                .finally(() => setBusy(false));
            }}
          >
            <Field label="M-Pesa phone">
              <input
                className={inputClass}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="07xxxxxxxx"
                required
              />
            </Field>
            <button type="submit" className={btnClass} disabled={busy || !data.canWithdraw}>
              Request withdrawal
            </button>
          </form>
        </div>

        {/* Invite friends */}
        {s.inviteEnabled ? (
          <div className="mt-6 rounded-lg border border-line p-4">
            <h2 className="font-semibold">Invite a friend</h2>
            <p className="mt-1 text-sm text-mute">
              Share your link. When they join and start using the site, you both get a bonus
              (you: {money(s.inviteBonusCents, s.currency)}, them: {money(s.welcomeBonusCents, s.currency)}).
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input className={inputClass + " flex-1"} readOnly value={inviteUrl} />
              <button
                type="button"
                className={btnLine}
                onClick={() => {
                  void navigator.clipboard?.writeText(inviteUrl);
                  setNote("Invite link copied.");
                }}
              >
                Copy link
              </button>
            </div>
          </div>
        ) : null}

        {/* Author deposit note */}
        {p.role === "author" || p.role === "subscriber" ? (
          <div className="mt-6 rounded-lg border border-line bg-card/50 p-4 text-sm">
            <h2 className="font-semibold">Authors</h2>
            <p className="mt-1 text-mute">{s.authorVerifyInfo}</p>
            {s.authorVerifyDepositEnabled && p.earnStatus !== "approved" ? (
              <button
                type="button"
                className={btnLine + " mt-2"}
                disabled={busy}
                onClick={() => {
                  setBusy(true);
                  void startEarnDepositFn({ data: { purpose: "author", phone } })
                    .then((res) => setNote(res.message))
                    .finally(() => setBusy(false));
                }}
              >
                Author deposit ({money(s.authorVerifyDepositCents, s.currency)})
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Recent */}
        <div className="mt-6">
          <h2 className="font-semibold">Recent activity</h2>
          <ul className="mt-2 divide-y divide-line text-sm">
            {(data.recent || []).length === 0 ? (
              <li className="py-3 text-mute">No earnings yet. Read an article to start.</li>
            ) : (
              data.recent.map((r: any, i: number) => (
                <li key={i} className="flex justify-between gap-2 py-2">
                  <span>
                    {r.kind}
                    {r.title ? ` · ${r.title}` : ""}
                  </span>
                  <span className="shrink-0 text-mute">{money(r.amountCents, s.currency)}</span>
                </li>
              ))
            )}
          </ul>
        </div>

        {note ? <p className="mt-4 text-sm text-green-800">{note}</p> : null}
        {error ? <p className="mt-2 text-sm text-claret">{error}</p> : null}
      </div>

        <div className="mt-10 rounded-lg border border-line bg-card p-4">

        <div className="mt-6 rounded-lg border border-line bg-card p-4">
          <h2 className="font-serif text-xl">Payout country & methods</h2>
          <p className="mt-1 text-sm text-mute">We show payment methods available for your country (M-Pesa in Kenya, Paystack in Nigeria, PayPal/bank/USDT worldwide, etc.).</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <input id="earn-country" className={inputClass + " w-24"} placeholder="KE" defaultValue="KE" maxLength={2} />
            <button type="button" className={btnClass} onClick={() => {
              const el = document.getElementById("earn-country") as HTMLInputElement | null;
              const country = (el?.value || "KE").toUpperCase();
              void setMyCountryFn({ data: { country } }).then((r) => {
                alert(`Country ${r.country}. Methods: ${(r.methods || []).map((m: any) => m.name).join(", ")}`);
              });
            }}>Save country</button>
          </div>
        </div>

          <h2 className="font-serif text-xl">Request account deletion</h2>
          <p className="mt-1 text-sm text-mute">You cannot delete your account yourself. Submit a reason; LedgerlinePress staff will review.</p>
          <button
            type="button"
            className={btnLine + " mt-2"}
            onClick={() => {
              const reason = prompt("Why do you want your account deleted?");
              if (!reason) return;
              void requestAccountDeleteFn({ data: { reason } }).then((m) => alert(String(m)));
            }}
          >
            Request deletion
          </button>
        </div>
</SiteFrame>
  );
}
