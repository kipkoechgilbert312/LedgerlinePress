import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { myReferralDashboardFn, trackReferralVisitFn } from "@/lib/news/growth-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { ShareButtons } from "@/components/share-buttons";
import { btnClass, btnLine, inputClass } from "@/components/ui";

export const Route = createFileRoute("/referrals/")({
  validateSearch: (s: Record<string, any>) => ({
    ref: typeof s.ref === "string" ? s.ref : undefined,
  }),
  loader: async () => {
    const home = await getHome();
    return { chrome: home.chrome };
  },
  head: () => ({
    meta: [
      { title: "Refer & earn · Ledgerline" },
      { name: "description", content: "Share your link and earn when people join through you." },
    ],
  }),
  component: ReferralsPage,
});

function money(cents: number, cur = "KES") {
  return `${cur} ${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
}

function ReferralsPage() {
  const { chrome } = Route.useLoaderData();
  const search = Route.useSearch();
  const { user } = useCurrentUserState();
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (search.ref) {
      void trackReferralVisitFn({
        data: {
          code: search.ref,
          path: "/referrals",
          visitorKey: typeof window !== "undefined" ? localStorage.getItem("vid") || "" : "",
        },
      });
    }
  }, [search.ref]);

  useEffect(() => {
    if (!user) return;
    void myReferralDashboardFn()
      .then(setData)
      .catch((e) => setErr(String(e?.message || e)));
  }, [user]);

  if (!user) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <h1 className="font-serif text-2xl text-claret">Refer &amp; earn</h1>
          <p className="mt-2 text-mute">Create an account to get your referral link and track earnings.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/join" className={btnClass}>Register</Link>
            <Link to="/login" className={btnLine}>Sign in</Link>
          </div>
          <p className="mt-4 text-sm">
            <Link to="/how-it-works/$key" params={{ key: "referrals" }} className="text-claret underline">
              How it works
            </Link>
          </p>
        </div>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-serif text-2xl text-claret">Referral dashboard</h1>
        <p className="mt-1 text-sm text-mute">
          Share your link. When people join or complete qualifying actions, you can earn (LedgerlinePress rates).
        </p>
        {err ? <p className="mt-3 text-sm text-red-700">{err}</p> : null}

        {data ? (
          <>
            <div className="mt-6 rounded-xl border border-line bg-card p-4">
              <p className="text-xs font-semibold uppercase text-mute">Your link</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <input className={inputClass + " flex-1 min-w-[200px]"} readOnly value={data.link} />
                <button
                  type="button"
                  className={btnClass}
                  onClick={() => void navigator.clipboard?.writeText(data.link)}
                >
                  Copy
                </button>
              </div>
              <p className="mt-1 text-xs text-mute">Code: <strong>{data.code}</strong></p>
              <ShareButtons
                className="mt-4"
                url={data.link}
                title="Join me on Ledgerline"
                entityType="referral"
                entityId={data.code}
                referralCode={data.code}
              />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-line bg-card p-3">
                <div className="text-xs text-mute">Visits</div>
                <div className="text-xl font-bold">{data.stats.visits}</div>
              </div>
              <div className="rounded-xl border border-line bg-card p-3">
                <div className="text-xs text-mute">Conversions</div>
                <div className="text-xl font-bold">{data.stats.conversions}</div>
              </div>
              <div className="rounded-xl border border-line bg-card p-3">
                <div className="text-xs text-mute">Viral coeff.</div>
                <div className="text-xl font-bold">{data.stats.viralCoefficient}</div>
              </div>
              <div className="rounded-xl border border-line bg-card p-3">
                <div className="text-xs text-mute">Earned</div>
                <div className="text-xl font-bold">{money(data.stats.earnedCents, data.settings.currency)}</div>
              </div>
            </div>

            {data.settings.enabled ? (
              <p className="mt-3 text-sm text-mute">
                Bonuses (admin): signup {money(data.settings.signupBonusCents, data.settings.currency)} ·
                provider {money(data.settings.providerBonusCents, data.settings.currency)} ·
                customer {money(data.settings.customerBonusCents, data.settings.currency)}
              </p>
            ) : (
              <p className="mt-3 text-sm text-amber-800">Referral program is currently paused by LedgerlinePress.</p>
            )}

            {data.features?.length ? (
              <ul className="mt-4 text-xs text-mute">
                {data.features.map((f: any) => (
                  <li key={f.key}>{f.label}: {f.enabled ? "on" : "off"}</li>
                ))}
              </ul>
            ) : null}

            <div className="mt-6">
              <h2 className="font-semibold">Recent activity</h2>
              <ul className="mt-2 space-y-1 text-sm">
                {(data.recent || []).map((r: any, i: number) => (
                  <li key={i} className="rounded border border-line bg-card px-3 py-2">
                    {r.path || "/"} · {r.converted ? `converted (${r.convertType})` : "visit"} ·{" "}
                    {r.createdAt ? new Date(r.createdAt).toLocaleString() : ""}
                  </li>
                ))}
                {!data.recent?.length ? <li className="text-mute">No visits yet — share your link.</li> : null}
              </ul>
            </div>
          </>
        ) : (
          <p className="mt-8 text-mute">Loading dashboard…</p>
        )}
      </div>
    </SiteFrame>
  );
}
