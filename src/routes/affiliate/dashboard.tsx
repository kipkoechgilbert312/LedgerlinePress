import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { useAffiliateServiceGuard } from "@/components/affiliate-scope";
import {
  myAffiliateDashboardFn,
  createAffiliateCampaignFn,
  requestAffiliateWithdrawalFn,
  exportMyCommissionsCsvFn,
} from "@/lib/affiliate/server-functions";

export const Route = createFileRoute("/affiliate/dashboard")({
  head: () => ({
    meta: [{ title: "Affiliate dashboard · LedgerlinePress" }, { name: "robots", content: "noindex" }],
  }),
  component: AffiliateDashboard,
});

function AffiliateDashboard() {
  const guard = useAffiliateServiceGuard();
  if (guard) return guard;
  return <AffiliateDashboardInner />;
}

function AffiliateDashboardInner() {
  const { user } = useCurrentUserState();
  const [data, setData] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [campaign, setCampaign] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [qrUrl, setQrUrl] = useState("");
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  async function load() {
    setLoadError("");
    try {
      const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Your affiliate dashboard is taking too long. Check your connection and try again.")), 15000),
      );
      const d: any = await Promise.race([myAffiliateDashboardFn(), timeout]);
      setData(d);
      if (Array.isArray(d?.warnings) && d.warnings.length) setMsg(d.warnings.join(" · "));
      if (d?.affiliate?.publicCode) {
        const link = `${typeof window !== "undefined" ? window.location.origin : ""}/ref/${d.affiliate.publicCode}`;
        setQrUrl(
          `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(link)}`,
        );
      }
    } catch (e: any) {
      setLoadError(e?.message || "Your affiliate dashboard could not load.");
    }
  }

  useEffect(() => {
    if (user) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, attempt]);

  if (!user) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-10">
          <p>Sign in to view your affiliate dashboard.</p>
          <Link to="/affiliate" className="text-claret">
            ← Programme home
          </Link>
        </div>
      </SiteFrame>
    );
  }

  if (!data) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-10">
          {loadError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
              <p className="font-semibold">Your affiliate dashboard could not load.</p>
              <p className="mt-1 break-words text-xs">{loadError}</p>
              <button
                type="button"
                className={btnClass + " mt-4"}
                onClick={() => setAttempt((n) => n + 1)}
              >
                Try again
              </button>
            </div>
          ) : (
            <p className="text-mute">Loading your affiliate account…</p>
          )}
        </div>
      </SiteFrame>
    );
  }

  if (!data.affiliate) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-10">
          <p>You are not an affiliate yet.</p>
          <Link to="/affiliate/register" className={btnClass + " mt-4 inline-block no-underline"}>
            Apply now
          </Link>
        </div>
      </SiteFrame>
    );
  }

  const aff = data.affiliate;
  const stats = data.stats || {};
  const bal = stats.balance || {};
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const primaryLink = `${origin}/ref/${aff.publicCode}`;

  return (
    <SiteFrame>
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-serif text-2xl text-ink">Affiliate dashboard</h1>
          <Link to="/affiliate" className="text-sm text-mute no-underline">
            Programme
          </Link>
        </div>

        {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}

        <section className="rounded-2xl border border-line p-4">
          <p className="text-xs uppercase tracking-wider text-mute">Status</p>
          <p className="font-medium capitalize">{aff.status}</p>
          <p className="mt-2 text-sm">
            Your code: <strong>{aff.publicCode}</strong>
          </p>
          <p className="mt-1 text-sm break-all">
            Link:{" "}
            <a href={primaryLink} className="text-claret">
              {primaryLink}
            </a>
          </p>
          <button
            type="button"
            className={btnClass + " mt-2 text-sm"}
            onClick={() => {
              void navigator.clipboard?.writeText(primaryLink);
              setMsg("Link copied");
            }}
          >
            Copy link
          </button>
          {qrUrl ? (
            <div className="mt-4">
              <p className="text-xs text-mute mb-1">QR code</p>
              <img src={qrUrl} alt="Referral QR" width={180} height={180} className="rounded-lg border" />
            </div>
          ) : null}
        </section>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Clicks", stats.totalClicks],
            ["Unique", stats.uniqueClicks],
            ["Referrals", stats.referrals],
            ["Conversions", stats.conversions],
          ].map(([label, val]) => (
            <div key={label as string} className="rounded-xl border border-line p-3 text-center">
              <p className="text-xs text-mute">{label}</p>
              <p className="text-lg font-semibold">{val ?? 0}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-line p-4">
          <h2 className="font-semibold text-sm">Balance (KES)</h2>
          <p className="text-xs text-mute mt-1">Clicks are not earnings. Pending is not withdrawable.</p>
          <ul className="mt-2 text-sm space-y-1">
            <li>Pending: {((bal.pendingCents || 0) / 100).toFixed(0)}</li>
            <li>Available: {((bal.availableCents || 0) / 100).toFixed(0)}</li>
            <li>Paid: {((bal.paidCents || 0) / 100).toFixed(0)}</li>
            <li>Reserved: {((bal.reservedCents || 0) / 100).toFixed(0)}</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-line p-4 space-y-2">
          <h2 className="font-semibold text-sm">Campaign link</h2>
          <input
            className={inputClass}
            placeholder="Campaign name e.g. whatsapp"
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
          />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void createAffiliateCampaignFn({ data: { campaignName: campaign || "campaign" } })
                .then(() => {
                  setMsg("Campaign created");
                  setCampaign("");
                  return load();
                })
                .catch((e) => setMsg(e?.message || "Failed"))
            }
          >
            Create campaign
          </button>
          <ul className="text-sm mt-2 space-y-1">
            {(data.links || []).map((l: any) => (
              <li key={l.id} className="break-all">
                {l.campaignName}: {origin}/ref/{l.code}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-line p-4 space-y-2">
          <h2 className="font-semibold text-sm">Withdraw</h2>
          <input
            className={inputClass}
            type="number"
            placeholder="Amount in KES"
            value={withdrawAmount}
            onChange={(e) => setWithdrawAmount(e.target.value)}
          />
          <button
            type="button"
            className={btnClass}
            onClick={() => {
              const kes = Math.round(Number(withdrawAmount) || 0);
              void requestAffiliateWithdrawalFn({
                data: { amountCents: kes * 100, payoutMethod: aff.payoutMethod, payoutDetails: aff.payoutDetails },
              })
                .then(() => {
                  setMsg("Withdrawal requested");
                  setWithdrawAmount("");
                  return load();
                })
                .catch((e) => setMsg(e?.message || "Failed"));
            }}
          >
            Request withdrawal
          </button>
        </section>

        <section className="rounded-2xl border border-line p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm">Recent commissions</h2>
            <button
              type="button"
              className="text-xs text-claret"
              onClick={() =>
                void exportMyCommissionsCsvFn()
                  .then((r) => {
                    const blob = new Blob([r.csv], { type: "text/csv" });
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = "affiliate-commissions.csv";
                    a.click();
                  })
                  .catch((e) => setMsg(e?.message || "Export failed"))
              }
            >
              Export CSV
            </button>
          </div>
          <ul className="mt-2 text-sm divide-y">
            {(data.commissions || []).slice(0, 20).map((c: any) => (
              <li key={c.id} className="py-2 flex justify-between gap-2">
                <span>
                  {c.eventType || "event"} · {c.status}
                </span>
                <span>{(c.amountCents / 100).toFixed(0)} {c.currency}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </SiteFrame>
  );
}
