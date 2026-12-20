/**
 * Unified user dashboard (feature 37)
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { unifiedUserDashboardFn, openSupportTicketFn } from "@/lib/news/publisher-finance-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { myVerificationStatusFn } from "@/lib/news/api-functions";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/account")({
  loader: async () => {
    const home = await getHome();
    return { chrome: home.chrome };
  },
  head: () => ({
    meta: [
      { title: "My account · Ledgerline" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const { chrome } = Route.useLoaderData();
  const user = useCurrentUserState();
  const [data, setData] = useState<any>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");
  const [verif, setVerif] = useState<any>(null);

  useEffect(() => {
    if (user.user) {
      void myVerificationStatusFn().then(setVerif).catch(() => {});
    }
  }, [user.user]);

  async function load() {
    try {
      const d = await unifiedUserDashboardFn();
      setData(d);
    } catch (e) {
      setMsg((e as Error).message);
    }
  }

  async function ticket(e: React.FormEvent) {
    e.preventDefault();
    try {
      await openSupportTicketFn({ data: { subject, body } });
      setMsg("Support ticket opened.");
      setSubject("");
      setBody("");
      await load();
    } catch (err) {
      setMsg((err as Error).message);
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">My account</h1>
        <p className="mt-2 text-slate-600">Wallet, memberships, payments, support — one place.</p>
        {!user.user && (
          <p className="mt-6">
            <Link to="/join" className="text-teal-800 underline">
              Sign in
            </Link>
          </p>
        )}
        {user.user && verif && !verif.dashboardActive && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <h2 className="font-semibold text-amber-900">Dashboard inactive</h2>
            <p className="mt-1 text-sm text-amber-800">
              Your elegant dashboard activates after LedgerlinePress verifies your account.
              {verif.settings?.verificationFeeCents > 0
                ? ` A small fee of ${(verif.settings.verificationFeeCents / 100).toFixed(0)} KES may apply.`
                : ""}
            </p>
            <Link to="/verify-account" className={btnClass + " mt-3 inline-block bg-claret text-white"}>
              Get verified
            </Link>
          </div>
        )}
        {user.user && (!verif || verif.dashboardActive) && (
          <>
            <button type="button" className={btnClass + " mt-4"} onClick={() => void load()}>
              Refresh
            </button>
            {msg && <p className="mt-2 text-sm">{msg}</p>}
            {data && (
              <div className="mt-6 space-y-6">
                <section className="rounded-xl border border-slate-200 p-4">
                  <h2 className="font-semibold">Wallet (KES)</h2>
                  <p className="mt-2 text-sm">
                    Available: {(Number(data.wallet?.available_cents || 0) / 100).toLocaleString()} · Pending:{" "}
                    {(Number(data.wallet?.pending_cents || 0) / 100).toLocaleString()} · Reserved:{" "}
                    {(Number(data.wallet?.reserved_cents || 0) / 100).toLocaleString()} · Withdrawn:{" "}
                    {(Number(data.wallet?.withdrawn_cents || 0) / 100).toLocaleString()}
                  </p>
                </section>
                <section className="rounded-xl border border-slate-200 p-4">
                  <h2 className="font-semibold">Recent payments</h2>
                  <ul className="mt-2 space-y-1 text-sm">
                    {(data.payments || []).map((p: any) => (
                      <li key={String(p.id)}>
                        {String(p.purpose)} · {Number(p.amount_cents) / 100} · {String(p.status)}
                      </li>
                    ))}
                    {!data.payments?.length && <li className="text-slate-500">None yet</li>}
                  </ul>
                </section>
                <section className="rounded-xl border border-slate-200 p-4">
                  <h2 className="font-semibold">Support</h2>
                  <form onSubmit={ticket} className="mt-2 space-y-2">
                    <input className={inputClass + " w-full"} placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} required />
                    <textarea className={areaClass + " w-full"} rows={3} value={body} onChange={(e) => setBody(e.target.value)} required />
                    <button type="submit" className={btnClass}>
                      Open ticket
                    </button>
                  </form>
                  <ul className="mt-3 text-sm">
                    {(data.tickets || []).map((t: any) => (
                      <li key={String(t.id)}>
                        {String(t.subject)} · {String(t.status)}
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}
          </>
        )}
      </div>
    </SiteFrame>
  );
}
