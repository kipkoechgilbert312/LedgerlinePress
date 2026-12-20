import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { voterDashboardFn } from "@/lib/news/election-polls-function";

export const Route = createFileRoute("/polls/dashboard")({
  loader: async () => {
    const { getHome } = await import("@/lib/news/api-functions");
    const home = await getHome();
    return { chrome: home.chrome, today: home.today };
  },
  component: VoterDashboard,
});

function kes(cents: number): string {
  return `KSh ${(Number(cents || 0) / 100).toLocaleString()}`;
}

function VoterDashboard() {
  const { chrome, today } = Route.useLoaderData();
  const { user, isPending } = useCurrentUserState();
  const [polls, setPolls] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = () =>
      voterDashboardFn()
        .then((r: any) => { if (!cancelled) setPolls(Array.isArray(r?.polls) ? r.polls : []); })
        .catch((e: any) => { if (!cancelled) setErr(e?.message || "Could not load your dashboard."); })
        .finally(() => { if (!cancelled) setLoaded(true); });
    void load();
    const t = window.setInterval(() => void load(), 30000);
    return () => { cancelled = true; window.clearInterval(t); };
  }, [user?.id]);

  if (isPending) return <SiteFrame chrome={chrome} today={today}><p className="p-8 text-sm text-slate-500">Loading…</p></SiteFrame>;
  if (!user) return <RedirectToSignIn />;

  return (
    <SiteFrame chrome={chrome} today={today}>
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
        <header>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8b1e2d]">Your poll dashboard</p>
          <h1 className="mt-1 font-serif text-4xl font-bold text-[#111]">Results by candidate</h1>
          <p className="mt-2 text-sm text-slate-600">
            Each poll's results are unlocked with the amount the administrator has set. Once you have unlocked a poll, you see the total votes for every candidate.
          </p>
        </header>

        {err ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}
        {loaded && !polls.length && !err ? <p className="text-sm text-slate-500">No polls yet.</p> : null}

        {polls.map((p) => {
          const total = Number(p.totalVotes || 0);
          const live = p.status === "active";
          return (
            <article key={p.id} className="overflow-hidden rounded-2xl border border-black/10 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4">
                <span className={"text-[11px] font-bold uppercase tracking-wider " + (live ? "text-green-700" : "text-slate-500")}>{live ? "Live" : "Closed"}</span>
                {p.endsAt ? <span className="text-[11px] text-slate-500">{live ? "Closes" : "Closed"} {new Date(p.endsAt).toLocaleString()}</span> : null}
              </div>
              <h2 className="px-5 pt-2 font-serif text-xl font-bold text-[#111]">{p.question}</h2>

              {p.unlocked ? (
                <>
                  <ul className="mt-4 space-y-2 px-5">
                    {p.options.map((o: any) => (
                      <li key={o.id} className="relative overflow-hidden rounded-xl border border-black/10 px-4 py-3">
                        <span aria-hidden="true" className="absolute inset-y-0 left-0" style={{ width: `${o.pct || 0}%`, background: (o.partyColor || "#64748b") + "1f" }} />
                        <div className="relative flex items-center gap-3">
                          {o.imageUrl ? (
                            <img src={o.imageUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
                          ) : (
                            <span className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: o.partyColor || "#64748b" }}>
                              {String(o.label || "?").charAt(0)}
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-[#111]">
                              {o.label}
                              {p.myOptionId === o.id ? <span className="ml-2 text-[10px] font-bold uppercase text-green-700">Your vote</span> : null}
                            </p>
                            {o.partyName ? <p className="truncate text-xs text-slate-500">{o.partyName}</p> : null}
                          </div>
                          <div className="text-right">
                            <p className="font-bold tabular-nums text-[#111]">{Number(o.votes || 0).toLocaleString()} votes</p>
                            <p className="text-xs tabular-nums text-slate-500">{o.pct || 0}%</p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="px-5 pb-4 pt-3 text-xs text-slate-500">{total.toLocaleString()} votes in total</p>
                </>
              ) : (
                <div className="mt-4 space-y-3 px-5 pb-5">
                  <p className="rounded-xl bg-[#f7f5f1] px-4 py-3 text-sm text-slate-700">
                    Results are locked. Unlock this poll for <strong>{kes(p.priceCents)}</strong> to see total votes for each candidate.
                  </p>
                  {p.paymentStatus === "pending" ? (
                    <p className="text-xs text-amber-800">Payment pending. Complete the M-Pesa prompt on your phone, then return here.</p>
                  ) : null}
                  <Link to="/polls/$id" params={{ id: p.id }} className="inline-block rounded-full bg-[#111] px-4 py-2 text-sm font-semibold text-white no-underline">
                    Unlock results · {kes(p.priceCents)}
                  </Link>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-black/10 px-5 py-3 text-xs text-slate-500">
                <span>{p.hasVoted ? "✓ You have voted" : live ? "You have not voted yet" : "Voting closed"}</span>
                <Link to="/polls/$id" params={{ id: p.id }} className="font-semibold text-[#111] no-underline">Open poll →</Link>
              </div>
            </article>
          );
        })}
      </div>
    </SiteFrame>
  );
}
