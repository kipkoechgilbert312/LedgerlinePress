import { ContentMonitorPanel } from "@/components/content-monitor-panel";
import { DashboardShell } from "@/components/dashboard-shell";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  seekerDashboardStatsFn,
  myCvsFn,
  startCvBoostFn,
  listTopCvReviewsFn,
  startTopCvReviewOrderFn,
} from "@/lib/news/cv-seeker-employer-earn-function";
import { SiteFrame } from "@/components/site-frame";
import { RequireAuth } from "@/lib/auth/gates";
import { btnClass } from "@/components/ui";
import { ScreeningAttempt } from "@/components/screening-attempt";
import { readDashCache, writeDashCache, dashCacheKey } from "@/lib/client/dashboard-cache";

export const Route = createFileRoute("/seeker/dashboard")({
  component: () => (
    <RequireAuth redirectTo="/login/seeker" loadingLabel="Opening seeker dashboard…">
      <SeekerDashboard />
    </RequireAuth>
  ),
});

function SeekerDashboard() {
  const [stats, setStats] = useState<any>(() => readDashCache(dashCacheKey("seeker")) || null);
  const [cvs, setCvs] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    void seekerDashboardStatsFn().then(setStats).catch(() => null);
    void myCvsFn().then((r) => setCvs(r as any[])).catch(() => null);
    void listTopCvReviewsFn().then((r) => setReviews(r as any[])).catch(() => null);
  }, []);

  return (
    <SiteFrame>
    <DashboardShell title="Seeker dashboard" subtitle="Applications, CV tools, and opportunities." backHref="/jobs" backLabel="CareerBridge" dashboardKey="account">

      <ContentMonitorPanel title="Content & engagement" contentType="job" />
<div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <div className="border-b border-line bg-card">
          <div className="mx-auto max-w-4xl px-4 py-6">
            <p className="text-[11px] uppercase tracking-widest text-mute">Job seeker</p>
            <h1 className="font-serif text-2xl text-claret">Your career dashboard</h1>
            <p className="text-xs text-mute mt-1">
              Applications, CVs, boosts, and review-only top CV guides from LedgerlinePress.
            </p>
          </div>
        </div>
        <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
          {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs text-mute">Applications</p>
              <p className="text-2xl font-semibold">{stats?.applicationsCount ?? "—"}</p>
            </div>
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs text-mute">Your CVs</p>
              <p className="text-2xl font-semibold">{stats?.cvsCount ?? "—"}</p>
            </div>
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs text-mute">Boosted CVs</p>
              <p className="text-2xl font-semibold">{stats?.boostedCount ?? "—"}</p>
            </div>
          </div>

          <section className="rounded-2xl border bg-card p-5">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold text-sm">Your CVs</h2>
              <Link to="/cv/builder" className="text-xs underline">
                Create / edit CV
              </Link>
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              {cvs.map((c) => (
                <li key={c.id} className="flex flex-wrap justify-between gap-2 border-b border-line py-2">
                  <span>
                    <span className="font-medium">{c.title}</span>
                    <span className="text-mute text-xs ml-2">{c.label}</span>
                    {c.boost_until && new Date(c.boost_until) > new Date() ? (
                      <span className="ml-2 text-[10px] text-amber-700 uppercase">Boosted</span>
                    ) : null}
                  </span>
                  <button
                    type="button"
                    className="text-xs underline"
                    onClick={() =>
                      void startCvBoostFn({ data: { cvId: c.id } })
                        .then((r) =>
                          setMsg(
                            `Boost order ${r.orderId} · ${(r.amountCents / 100).toFixed(0)} KES — pay to rank higher. Unboosted CVs stay visible.`,
                          ),
                        )
                        .catch((e) => setMsg(e?.message || "Failed"))
                    }
                  >
                    Boost visibility
                  </button>
                </li>
              ))}
              {!cvs.length ? (
                <li className="text-xs text-mute">
                  No CV yet.{" "}
                  <Link to="/cv/builder" className="underline">
                    Build one
                  </Link>
                </li>
              ) : null}
            </ul>
          </section>

          <section className="rounded-2xl border bg-card p-5">
            <h2 className="font-semibold text-sm">Applications</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {(stats?.applications || []).map((a: any, i: number) => (
                <li key={a.id || i} className="border-b border-line py-3 space-y-2">
                  <div className="flex items-center gap-3">
                    {a.company_logo ? (
                      <img src={a.company_logo} alt="" className="h-8 w-8 rounded object-contain bg-white border" />
                    ) : (
                      <div className="h-8 w-8 rounded bg-muted" />
                    )}
                    <div>
                      <p className="font-medium">{a.title}</p>
                      <p className="text-xs text-mute">
                        {a.company_name} · {a.status}
                      </p>
                    </div>
                  </div>
                  {a.id && a.job_id ? (
                    <ScreeningAttempt jobId={String(a.job_id)} applicationId={String(a.id)} />
                  ) : null}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border bg-card p-5">
            <h2 className="font-semibold text-sm">Top CVs that helped candidates get hired</h2>
            <p className="text-xs text-mute mt-1">
              Pay to <strong>review</strong> structure and tips — not to download files. Rates set by LedgerlinePress.
            </p>
            <ul className="mt-3 space-y-2">
              {reviews.map((r) => (
                <li key={r.id} className="flex flex-wrap justify-between gap-2 text-sm border-b border-line py-2">
                  <span>
                    <span className="font-medium">{r.title}</span>
                    <span className="text-xs text-mute ml-2">
                      {r.label} · {r.hires_helped} hires helped
                    </span>
                  </span>
                  <button
                    type="button"
                    className={btnClass + " text-xs"}
                    onClick={() =>
                      void startTopCvReviewOrderFn({ data: { reviewId: r.id } })
                        .then((o) =>
                          setMsg(
                            `Review order ${o.orderId} · ${(o.amountCents / 100).toFixed(0)} KES — review only after payment.`,
                          ),
                        )
                        .catch((e) => setMsg(e?.message || "Failed"))
                    }
                  >
                    Review ({(r.price_cents / 100).toFixed(0)} KES)
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </DashboardShell>
    </SiteFrame>
  );
}
