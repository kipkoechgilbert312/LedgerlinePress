import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { hopeCreatorStudioFn } from "@/lib/news/hope-stories-function";
import { creatorAdsStatusFn } from "@/lib/news/ads-manager-function";

const KIND_LABEL: Record<string, string> = { like: "Likes", comment: "Comments", share: "Shares" };
const CATEGORY_LABEL: Record<string, string> = {
  assistance: "Assistance", survival: "Survival", medical: "Medical", education: "Education", community: "Community", other: "Other",
};

function kes(cents: number) {
  return `KSh ${(Number(cents || 0) / 100).toLocaleString()}`;
}

function Tile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-rose-100">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 font-serif text-2xl font-semibold tabular-nums text-[#2a1518]">{typeof value === "number" ? value.toLocaleString() : value}</p>
    </div>
  );
}

/** Hope creator studio: standing, engagement earnings, the rates in force, and every story's numbers. */
export function HopeCreatorStudio() {
  const { user, isPending } = useCurrentUserState();
  const [d, setD] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!user) return;
    hopeCreatorStudioFn().then(setD).catch((e: any) => setErr(e?.message || "Could not load your studio."));
  }, [user?.id]);

  const [adsStatus, setAdsStatus] = useState<any>(null);
  useEffect(() => {
    if (user) creatorAdsStatusFn().then(setAdsStatus).catch(() => setAdsStatus(null));
  }, [user?.id]);

  if (isPending) return <p className="p-8 text-sm text-slate-500">Loading…</p>;
  if (!user) return <RedirectToSignIn />;
  if (err) return <p role="alert" className="p-8 text-sm text-red-800">{err}</p>;
  if (!d) return <p className="p-8 text-sm text-slate-500">Opening your studio…</p>;

  const maxKind = Math.max(1, ...((d.earnings?.byKind || []).map((k: any) => k.cents)));

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-[#2a1518] p-6 text-white sm:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-rose-700/30 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-rose-200">Hope creator studio</p>
            <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Your stories, and what they earn</h1>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
              {d.verified ? <span className="rounded-full bg-green-500/20 px-3 py-1 text-green-100">Verified creator</span> : <span className="rounded-full bg-white/10 px-3 py-1">{d.verificationStatus === "pending" ? "Verification pending" : "Not verified"}</span>}
              {d.banned ? <span className="rounded-full bg-red-500/30 px-3 py-1">Posting suspended</span> : null}
              <span className={"rounded-full px-3 py-1 " + (d.earningsAllowed && d.earningsEnabled ? "bg-amber-400/20 text-amber-100" : "bg-white/10")}>
                {!d.earningsEnabled ? "Engagement earnings paused by the platform" : d.earningsAllowed ? "Engagement earnings on" : "Earnings not enabled on your account"}
              </span>
            </div>
            {d.banned && d.banReason ? <p className="mt-3 max-w-xl text-sm text-rose-100">Reason: {d.banReason}</p> : null}
          </div>
          <div className="text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-200">Earned from engagement</p>
            <p className="mt-1 font-serif text-4xl font-semibold tabular-nums">{kes(d.earnings?.totalCents || 0)}</p>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <Link to="/hope/new" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#2a1518] no-underline">Write a story</Link>
              <Link to="/hope/dashboard" className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white no-underline">Verification</Link>
            </div>
          </div>
        </div>
      </section>

      {adsStatus ? (
        <p className="rounded-xl bg-white px-4 py-3 text-sm text-slate-700 ring-1 ring-rose-100">
          Ads on your stories: <strong>{!adsStatus.allowedByPlatform ? "not enabled for your account" : adsStatus.siteAdsOn ? "enabled by the platform" : "paused site-wide"}</strong>
        </p>
      ) : null}

      {/* Performance */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Tile label="Live stories" value={d.totals.published} />
        <Tile label="Views" value={d.totals.views} />
        <Tile label="Likes" value={d.totals.likes} />
        <Tile label="Comments" value={d.totals.comments} />
        <Tile label="Shares" value={d.totals.shares} />
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Rates */}
        <section className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-rose-100 lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-[#2a1518]">What each action earns</h2>
          <p className="text-sm text-slate-600">Set by the platform. Earned when another reader engages with your story. Once per reader per story.</p>
          <ul className="divide-y divide-rose-100">
            {(d.rates || []).map((r: any) => (
              <li key={r.kind} className="flex items-center justify-between py-3">
                <span className="font-semibold text-[#2a1518]">{KIND_LABEL[r.kind] || r.kind}</span>
                <span className={"tabular-nums " + (r.enabled && r.cents > 0 ? "text-[#2a1518]" : "text-slate-400")}>
                  {r.enabled && r.cents > 0 ? `${kes(r.cents)} each` : "Not paid right now"}
                </span>
              </li>
            ))}
          </ul>
          <div className="space-y-3 pt-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Earnings by type</p>
            {(d.earnings?.byKind || []).length === 0 ? <p className="text-sm text-slate-500">No engagement earnings yet.</p> : null}
            {(d.earnings?.byKind || []).map((k: any) => (
              <div key={k.kind}>
                <div className="flex justify-between text-sm"><span>{KIND_LABEL[k.kind.replace("hope_", "")] || k.kind}</span><span className="tabular-nums">{kes(k.cents)} · {k.count}</span></div>
                <div className="mt-1 h-2 rounded-full bg-rose-50"><div className="h-2 rounded-full bg-gradient-to-r from-rose-700 to-amber-500" style={{ width: `${Math.round((k.cents / maxKind) * 100)}%` }} /></div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent earnings */}
        <section className="rounded-2xl bg-white p-6 ring-1 ring-rose-100 lg:col-span-3">
          <h2 className="font-serif text-xl font-semibold text-[#2a1518]">Recent earnings</h2>
          <ul className="mt-4 divide-y divide-rose-100">
            {(d.earnings?.recent || []).map((e: any, i: number) => (
              <li key={i} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-semibold text-[#2a1518]">{KIND_LABEL[e.kind.replace("hope_", "")] || e.kind}</p>
                  <p className="text-xs text-slate-500">{new Date(e.createdAt).toLocaleString()}</p>
                </div>
                <span className="tabular-nums font-semibold text-green-800">+{kes(e.cents)}</span>
              </li>
            ))}
            {(d.earnings?.recent || []).length === 0 ? <li className="py-6 text-sm text-slate-500">When readers engage with your stories, your earnings appear here.</li> : null}
          </ul>
        </section>
      </div>

      {/* Stories */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-2xl font-semibold text-[#2a1518]">Your stories</h2>
          <p className="text-xs text-slate-500">{d.totals.pending} waiting for review · {d.totals.helpReceivedCents > 0 ? `${kes(d.totals.helpReceivedCents)} received in help` : ""}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {(d.stories || []).map((s: any) => (
            <article key={s.id} className="flex flex-col rounded-2xl bg-white p-5 ring-1 ring-rose-100">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-800">{CATEGORY_LABEL[s.category] || "Hope"}</span>
                <span className={"rounded-full px-2 py-0.5 text-[11px] font-semibold " + (s.status === "published" ? "bg-green-100 text-green-800" : s.status === "pending" ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-700")}>{s.status}</span>
              </div>
              <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-[#2a1518]">{s.title}</h3>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 tabular-nums">
                <span>{s.views} views</span><span>❤️ {s.likes}</span><span>💬 {s.comments}</span><span>↗ {s.shares}</span>
                {s.seekingHelp ? <span>Help goal {kes(s.helpGoalCents)} · raised {kes(s.helpReceivedCents)}</span> : null}
              </p>
              {s.status === "published" ? (
                <Link to="/hope/$id" params={{ id: s.id }} className="mt-4 text-sm font-semibold text-rose-800 no-underline hover:underline">Open story →</Link>
              ) : null}
            </article>
          ))}
          {(d.stories || []).length === 0 ? (
            <div className="rounded-2xl border border-dashed border-rose-200 p-8 text-center md:col-span-2">
              <p className="font-serif text-lg text-[#2a1518]">No stories yet</p>
              <p className="mt-1 text-sm text-slate-500">Write your first story. It is reviewed before it goes live.</p>
              <Link to="/hope/new" className="mt-4 inline-block rounded-full bg-[#2a1518] px-4 py-2 text-sm font-semibold text-white no-underline">Write a story</Link>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
