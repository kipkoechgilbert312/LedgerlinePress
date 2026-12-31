/**
 * Author view of franchise earnings and performance: the current franchise reward rates, the
 * headline numbers, performance by franchise, and each franchise story's reads, likes,
 * comments, shares and earnings. Shows only the author's own stories.
 */
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { authorFranchiseStatsFn } from "@/lib/news/franchise";
import { FranchiseRates } from "@/components/franchise-rates";
import { useFranchisePolicy } from "@/components/franchise-policy";

type Stats = Awaited<ReturnType<typeof authorFranchiseStatsFn>>;

const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";
const kes = (cents: number) => `KES ${(Number(cents || 0) / 100).toLocaleString("en-KE", { maximumFractionDigits: 2 })}`;
const num = (n: number) => Number(n || 0).toLocaleString("en-KE");
const dateText = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-GB") : "—");

const STATUS: Record<string, { label: string; cls: string }> = {
  approved: { label: "Published", cls: "bg-emerald-100 text-emerald-800" },
  pending: { label: "In review", cls: "bg-amber-100 text-amber-900" },
  revision: { label: "Changes requested", cls: "bg-indigo-100 text-indigo-800" },
  rejected: { label: "Rejected", cls: "bg-rose-100 text-rose-800" },
  draft: { label: "Draft", cls: "bg-slate-100 text-slate-600" },
};

function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className={`${card} p-4`}>
      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function AuthorFranchisePanel() {
  const [data, setData] = useState<Stats | null>(null);
  const [err, setErr] = useState("");
  const fp = useFranchisePolicy();

  useEffect(() => {
    let live = true;
    Promise.resolve()
      .then(() => authorFranchiseStatsFn())
      .then((d: any) => {
        if (!live) return;
        if (!d || typeof d !== "object") throw new Error("The franchise figures could not be read.");
        setData({
          rates: Array.isArray(d.rates) ? d.rates : [],
          totals: d.totals || { stories: 0, published: 0, inReview: 0, views: 0, likes: 0, comments: 0, shares: 0, earnedCents: 0 },
          byFranchise: Array.isArray(d.byFranchise) ? d.byFranchise : [],
          stories: Array.isArray(d.stories) ? d.stories : [],
        } as Stats);
      })
      .catch((e: any) => live && setErr(e?.message || "Your franchise figures could not be loaded."));
    return () => {
      live = false;
    };
  }, []);

  if (err) return <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800 ring-1 ring-rose-200">{err}</p>;
  if (!data) return <p className="text-sm text-slate-500">Loading your franchise performance…</p>;

  const t = data.totals;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Franchise performance</h2>
          <p className="text-sm text-slate-500">Your franchise stories, how they perform, and what they earn. Franchise stories earn more than normal articles.</p>
        </div>
        {fp.loaded && fp.canCreate ? (
          <Link to="/author/compose" search={{ format: "franchise" }} className="rounded-full bg-rose-700 px-4 py-2 text-sm font-semibold text-white no-underline shadow-sm hover:bg-rose-800">
            ◆ Write a franchise story
          </Link>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <Stat label="Published" value={num(t.published)} />
        <Stat label="In review" value={num(t.inReview)} />
        <Stat label="Reads" value={num(t.views)} />
        <Stat label="Likes" value={num(t.likes)} />
        <Stat label="Comments & shares" value={num(t.comments + t.shares)} hint={`${num(t.comments)} comments · ${num(t.shares)} shares`} />
        <Stat label="Franchise earnings" value={kes(t.earnedCents)} />
      </div>

      <FranchiseRates />

      <section aria-labelledby="fr-by-franchise" className="space-y-3">
        <h3 id="fr-by-franchise" className="text-base font-bold text-slate-900">Performance by franchise</h3>
        {data.byFranchise.length ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {data.byFranchise.map((f) => (
              <article key={f.franchiseId} className={`${card} p-4`} style={{ borderTopWidth: 4, borderTopColor: f.accent }}>
                <p className="font-bold text-slate-900">{f.franchise}</p>
                <p className="mt-0.5 text-xs text-slate-500">{num(f.stories)} {f.stories === 1 ? "story" : "stories"} · {num(f.published)} published</p>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div><dt className="text-[10px] font-bold uppercase text-slate-500">Reads</dt><dd className="font-bold text-slate-900">{num(f.views)}</dd></div>
                  <div><dt className="text-[10px] font-bold uppercase text-slate-500">Likes</dt><dd className="font-bold text-slate-900">{num(f.likes)}</dd></div>
                  <div><dt className="text-[10px] font-bold uppercase text-slate-500">Earned</dt><dd className="font-bold text-emerald-700">{kes(f.earnedCents)}</dd></div>
                </dl>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
            You have not written a franchise story yet. Your franchise figures appear here once you do.
          </p>
        )}
      </section>

      <section aria-labelledby="fr-stories" className="space-y-3">
        <h3 id="fr-stories" className="text-base font-bold text-slate-900">Your franchise stories</h3>
        {data.stories.length ? (
          <div className={`${card} overflow-x-auto`}>
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Story</th>
                  <th className="px-4 py-2.5">Franchise</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Reads</th>
                  <th className="px-4 py-2.5 text-right">Likes</th>
                  <th className="px-4 py-2.5 text-right">Comments</th>
                  <th className="px-4 py-2.5 text-right">Shares</th>
                  <th className="px-4 py-2.5 text-right">Earned</th>
                  <th className="px-4 py-2.5">Published</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.stories.map((s) => {
                  const st = STATUS[s.status] || { label: s.status, cls: "bg-slate-100 text-slate-600" };
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {s.status === "approved" && s.slug ? (
                          <a href={`/story/${s.slug}`} className="no-underline hover:underline">{s.title}</a>
                        ) : (
                          s.title
                        )}
                      </td>
                      <td className="px-4 py-3"><span className="font-semibold" style={{ color: s.accent }}>{s.franchise}</span></td>
                      <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${st.cls}`}>{st.label}</span></td>
                      <td className="px-4 py-3 text-right tabular-nums">{num(s.views)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{num(s.likes)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{num(s.comments)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{num(s.shares)}</td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums text-emerald-700">{kes(s.earnedCents)}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{dateText(s.publishedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}
