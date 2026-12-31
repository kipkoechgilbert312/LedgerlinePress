import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { myAdCampaignsFn } from "@/lib/news/self-serve-ads-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { RequireAuth } from "@/lib/auth/gates";

export const Route = createFileRoute("/advertise/dashboard")({
  loader: async () => {
    const home = await getHome();
    return { chrome: home.chrome };
  },
  head: () => ({
    meta: [
      { title: "My ad campaigns · Ledgerline" },
      { name: "description", content: "Track impressions, clicks and spend for your Ledgerline advertising campaigns." },
    ],
  }),
  component: AdvertiserDashboardPage,
});

type Campaign = {
  adminNotes?: string;
  id: string;
  businessName: string;
  title: string;
  placementName: string;
  placementIcon: string;
  placementType: string;
  startDate: string;
  endDate: string;
  amountCents: number;
  status: string;
  impressions: number;
  clicks: number;
  imageUrl?: string;
  linkUrl?: string;
};

function statusStyle(status: string) {
  const s = status || "";
  if (s === "live") return "bg-green-100 text-green-900";
  if (s === "paid" || s === "awaiting_payment") return "bg-amber-100 text-amber-900";
  if (s === "pending_review" || s === "pending") return "bg-slate-100 text-slate-800";
  if (s === "rejected" || s === "cancelled") return "bg-red-100 text-red-900";
  if (s === "completed") return "bg-blue-100 text-blue-900";
  return "bg-slate-100 text-slate-700";
}

/** What each status means to the advertiser, in plain words. */
function statusExplanation(c: { status: string; startDate?: string; adminNotes?: string }) {
  switch (c.status) {
    case "pending_review": return "Waiting for our team to review this campaign.";
    case "awaiting_payment": return "Approved. It goes live once payment is confirmed. Contact support if you have already paid.";
    case "scheduled": return `Approved and scheduled${c.startDate ? ` to start ${c.startDate}` : ""}.`;
    case "live": return "Live now.";
    case "paused": return "Paused. It is not being shown.";
    case "rejected": return "Not approved. See the reason below.";
    case "completed": return "Finished.";
    default: return "";
  }
}

function AdvertiserDashboardPage() {
  return (
    <RequireAuth>
      <AdvertiserDashboard />
    </RequireAuth>
  );
}

function AdvertiserDashboard() {
  const { chrome } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [totals, setTotals] = useState({ impressions: 0, clicks: 0, spendCents: 0 });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErr("");
    try {
      const res = await myAdCampaignsFn();
      setCampaigns((res.campaigns || []) as Campaign[]);
      setTotals(res.totals || { impressions: 0, clicks: 0, spendCents: 0 });
    } catch (e: any) {
      setErr(e?.message || "Could not load campaigns");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const ctr =
    totals.impressions > 0
      ? ((totals.clicks / totals.impressions) * 100).toFixed(2)
      : "0.00";

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-4xl px-3 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-claret">Advertiser</p>
            <h1 className="mt-1 font-serif text-3xl text-ink">Campaign dashboard</h1>
            <p className="mt-1 text-sm text-mute">
              Performance for your homepage, category, sponsored article, newsletter and business placements.
            </p>
          </div>
          <div className="flex gap-2">
            <Link to="/advertise" className={btnClass + " text-sm"}>
              + New campaign
            </Link>
            <button type="button" className={btnClass + " text-sm"} onClick={() => void load()} disabled={loading}>
              {loading ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </div>

        {!user ? (
          <p className="mt-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
            <Link to="/join" className="font-medium text-teal-800 underline">
              Sign in
            </Link>{" "}
            to view your campaigns and performance.
          </p>
        ) : (
          <>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-card p-4">
                <p className="text-xs text-mute">Impressions</p>
                <p className="mt-1 font-serif text-2xl text-ink">
                  {totals.impressions.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-card p-4">
                <p className="text-xs text-mute">Clicks · CTR</p>
                <p className="mt-1 font-serif text-2xl text-ink">
                  {totals.clicks.toLocaleString()}{" "}
                  <span className="text-base text-mute">({ctr}%)</span>
                </p>
              </div>
              <div className="rounded-xl border border-line bg-card p-4">
                <p className="text-xs text-mute">Spend (paid / live)</p>
                <p className="mt-1 font-serif text-2xl text-claret">
                  KSh {(totals.spendCents / 100).toLocaleString()}
                </p>
              </div>
            </div>

            {err ? <p className="mt-4 text-sm text-red-700">{err}</p> : null}

            <ul className="mt-8 space-y-3">
              {campaigns.length === 0 && !loading ? (
                <li className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-mute">
                  No campaigns yet.{" "}
                  <Link to="/advertise" className="text-teal-800 underline">
                    Create your first placement
                  </Link>
                  .
                </li>
              ) : null}
              {campaigns.map((c) => {
                const cCtr =
                  c.impressions > 0
                    ? ((c.clicks / c.impressions) * 100).toFixed(2)
                    : "0.00";
                return (
                  <li
                    key={c.id}
                    className="rounded-xl border border-line bg-card p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span>{c.placementIcon || "📢"}</span>
                          <strong className="text-ink">{c.title || c.businessName}</strong>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-medium uppercase ${statusStyle(c.status)}`}
                          >
                            {c.status.replace(/_/g, " ")}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-ink">{statusExplanation(c)}</p>
                        {c.adminNotes ? (
                          <p className="mt-1 rounded-lg bg-paper px-3 py-2 text-xs text-ink">
                            <span className="font-semibold">From our team:</span> {c.adminNotes}
                          </p>
                        ) : null}
                        <p className="mt-1 text-xs text-mute">
                          {c.businessName} · {c.placementName || c.placementType}
                          {c.startDate && c.endDate
                            ? ` · ${c.startDate} → ${c.endDate}`
                            : ""}
                        </p>
                      </div>
                      <p className="text-sm font-medium text-claret">
                        KSh {(c.amountCents / 100).toLocaleString()}
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-mute">
                      <span>
                        Impressions: <strong className="text-ink">{c.impressions.toLocaleString()}</strong>
                      </span>
                      <span>
                        Clicks: <strong className="text-ink">{c.clicks.toLocaleString()}</strong>
                      </span>
                      <span>
                        CTR: <strong className="text-ink">{cCtr}%</strong>
                      </span>
                      {c.linkUrl ? (
                        <a
                          href={c.linkUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-teal-800 underline"
                        >
                          Destination
                        </a>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </SiteFrame>
  );
}
