import { useEffect, useState } from "react";
import { btnClass, inputClass } from "@/components/ui";
import {
  approveRewardRunFn,
  articleQualityFn,
  computeRewardRunFn,
  creatorRankingsFn,
  getRewardProgrammeFn,
  getRewardRunFn,
  setRewardProgrammeFn,
} from "@/lib/news/reward-programme-function";

const kes = (c: number) => `KES ${((Number(c) || 0) / 100).toLocaleString()}`;
const pctFromBps = (b: number) => (b / 100).toFixed(1);
const currentMonth = () => new Date().toISOString().slice(0, 7);

/** Admin control centre for the creator reward programme. Everything is off until switched on. */
export function RewardProgrammePanel() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [s, setS] = useState<any>(null);
  const [period, setPeriod] = useState(currentMonth());
  const [run, setRun] = useState<any>(null);
  const [rankings, setRankings] = useState<any[]>([]);
  const [quality, setQuality] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () =>
    getRewardProgrammeFn()
      .then((r: any) => {
        const x = r.settings;
        setEnabled(r.enabled === true);
        setS({
          ...x,
          poolBudgetKes: String(x.poolBudgetCents / 100),
          creatorCapPct: String(x.creatorCapBps / 100),
          minPayoutKes: String(x.minPayoutCents / 100),
          creatorBonusCapKes: String(x.creatorBonusCapCents / 100),
          performanceKes: String(x.performance.amountCents / 100),
          trendingKes: String(x.trending.amountCents / 100),
          evergreenKes: String(x.evergreen.amountCents / 100),
          recipeKes: String(x.recipe.amountCents / 100),
        });
      })
      .catch((e: any) => setErr(e?.message || "Could not load the programme."));

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (!period) return;
    void getRewardRunFn({ data: { period } }).then((r: any) => setRun(r || null)).catch(() => setRun(null));
    void creatorRankingsFn({ data: { period } }).then((r: any) => setRankings(Array.isArray(r) ? r : [])).catch(() => setRankings([]));
    void articleQualityFn({ data: { period } }).then((r: any) => setQuality(Array.isArray(r) ? r : [])).catch(() => setQuality([]));
  }, [period]);

  async function save(nextEnabled?: boolean) {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const r: any = await setRewardProgrammeFn({
        data: {
          enabled: nextEnabled,
          settings: {
            poolBudgetCents: Math.round(Number(s.poolBudgetKes || 0) * 100),
            creatorCapBps: Math.round(Number(s.creatorCapPct || 0) * 100),
            minPayoutCents: Math.round(Number(s.minPayoutKes || 0) * 100),
            creatorBonusCapCents: Math.round(Number(s.creatorBonusCapKes || 0) * 100),
            performance: { ...s.performance, amountCents: Math.round(Number(s.performanceKes || 0) * 100) },
            trending: { ...s.trending, amountCents: Math.round(Number(s.trendingKes || 0) * 100) },
            evergreen: { ...s.evergreen, amountCents: Math.round(Number(s.evergreenKes || 0) * 100) },
            recipe: { ...s.recipe, amountCents: Math.round(Number(s.recipeKes || 0) * 100) },
          },
        },
      });
      setEnabled(r.enabled === true);
      setMsg("Saved.");
      await load();
    } catch (e: any) {
      setErr(e?.message || "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function compute() {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      setRun(await computeRewardRunFn({ data: { period } }));
      setMsg("Draft calculated. Review it before approving.");
    } catch (e: any) {
      setErr(e?.message || "Could not calculate.");
    } finally {
      setBusy(false);
    }
  }

  async function approve() {
    if (!window.confirm(`Approve ${period} and credit every creator's amount? This cannot be undone.`)) return;
    setBusy(true);
    setErr("");
    try {
      const r: any = await approveRewardRunFn({ data: { period } });
      setMsg(`Approved. ${r.creditedCreators} creators and ${r.creditedBonuses} bonuses credited.`);
      setRun(await getRewardRunFn({ data: { period } }));
    } catch (e: any) {
      setErr(e?.message || "Could not approve.");
    } finally {
      setBusy(false);
    }
  }

  if (!s || enabled === null) return <p className="text-sm text-mute">{err || "Loading reward programme…"}</p>;

  const field = (label: string, key: string, hint?: string) => (
    <label className="block text-xs text-mute">
      {label}
      <input className={inputClass + " mt-1 w-full"} value={s[key] ?? ""} onChange={(e) => setS({ ...s, [key]: e.target.value })} />
      {hint ? <span className="mt-0.5 block text-[11px] text-mute">{hint}</span> : null}
    </label>
  );
  const rule = (name: string, label: string) => (
    <div className="rounded-xl border border-line p-3">
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={s[name].enabled} onChange={(e) => setS({ ...s, [name]: { ...s[name], enabled: e.target.checked } })} />
        {label}
      </label>
    </div>
  );

  return (
    <section className="space-y-8 rounded-2xl border border-line bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-ink">Creator reward programme</h2>
          <p className="mt-1 text-sm text-mute">
            Off until you switch it on. Every amount, threshold and split is set here. Approved months are credited to creators and show on their statements.
          </p>
        </div>
        <span className={"rounded-full px-3 py-1 text-xs font-semibold ring-1 " + (enabled ? "bg-emerald-50 text-emerald-900 ring-emerald-200" : "bg-slate-100 text-slate-600 ring-slate-200")}>
          {enabled ? "On" : "Off"}
        </span>
      </div>
      {msg ? <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
      {err ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}

      <div className="space-y-4">
        <h3 className="font-semibold text-ink">Monthly pool</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {field("Pool size for each month (KES)", "poolBudgetKes", "The fixed amount shared across creators that month.")}
          {field("Creator cap (% of pool)", "creatorCapPct", "No creator can take more than this share. 0 means no cap.")}
          {field("Minimum payout (KES)", "minPayoutKes", "Smaller amounts stay in reserve for a later month.")}
        </div>
        <p className="text-xs text-mute">
          Split: each creator's share of the month's reader earnings, capped as above. Any excess goes to other creators. If every creator reaches the cap, the rest stays in reserve, and the reserve is shown below so nothing disappears silently.
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold text-ink">Performance rules</h3>
        <p className="text-xs text-mute">Each rule is switched on or off. Bonuses are counted from genuine reads only.</p>
        <div className="grid gap-3 md:grid-cols-2">
          {rule("performance", "Performance bonus")}
          {field("Performance bonus per article (KES)", "performanceKes")}
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <label className="text-xs text-mute">Min completion %
            <input className={inputClass + " mt-1 w-full"} value={s.performance.minCompletionPct} onChange={(e) => setS({ ...s, performance: { ...s.performance, minCompletionPct: Number(e.target.value) } })} />
          </label>
          <label className="text-xs text-mute">Min average reading time (seconds)
            <input className={inputClass + " mt-1 w-full"} value={s.performance.minAvgSeconds} onChange={(e) => setS({ ...s, performance: { ...s.performance, minAvgSeconds: Number(e.target.value) } })} />
          </label>
          <label className="text-xs text-mute">Min qualified reads
            <input className={inputClass + " mt-1 w-full"} value={s.performance.minReads} onChange={(e) => setS({ ...s, performance: { ...s.performance, minReads: Number(e.target.value) } })} />
          </label>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {rule("trending", "Trending bonus")}
          {field("Trending bonus per article (KES)", "trendingKes", "Paid to the most-read articles of the month.")}
          <label className="text-xs text-mute">How many articles count as trending
            <input className={inputClass + " mt-1 w-full"} value={s.trending.topN} onChange={(e) => setS({ ...s, trending: { ...s.trending, topN: Number(e.target.value) } })} />
          </label>
          {rule("evergreen", "Evergreen bonus")}
          {field("Evergreen bonus per article (KES)", "evergreenKes")}
          <label className="text-xs text-mute">Article must be at least this many days old
            <input className={inputClass + " mt-1 w-full"} value={s.evergreen.minAgeDays} onChange={(e) => setS({ ...s, evergreen: { ...s.evergreen, minAgeDays: Number(e.target.value) } })} />
          </label>
          {rule("recipe", "Recipe bonus")}
          {field("Recipe bonus per recipe (KES)", "recipeKes")}
          {field("Max bonus per creator per month (KES)", "creatorBonusCapKes", "0 means no limit.")}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} className={btnClass + " bg-indigo-700 text-white"} onClick={() => void save()}>Save rules</button>
        {enabled ? (
          <button type="button" disabled={busy} className={btnClass} onClick={() => void save(false)}>Switch programme off</button>
        ) : (
          <button type="button" disabled={busy} className={btnClass + " bg-emerald-700 text-white"} onClick={() => void save(true)}>Switch programme on</button>
        )}
      </div>

      <div className="space-y-4 border-t border-line pt-6">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs text-mute">Month
            <input className={inputClass + " mt-1 w-36"} value={period} onChange={(e) => setPeriod(e.target.value)} placeholder="YYYY-MM" />
          </label>
          <button type="button" disabled={busy || !enabled} className={btnClass} onClick={() => void compute()}>Calculate draft</button>
          {run && run.status === "draft" ? (
            <button type="button" disabled={busy} className={btnClass + " bg-emerald-700 text-white"} onClick={() => void approve()}>Approve and credit</button>
          ) : null}
          {run?.status === "approved" ? <span className="text-sm font-semibold text-emerald-800">Approved {run.approvedAt ? String(run.approvedAt).slice(0, 10) : ""}</span> : null}
        </div>

        {run ? (
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-4">
              <div className="rounded-xl border border-line p-3"><p className="text-xs text-mute">Pool</p><p className="font-semibold">{kes(run.poolCents)}</p></div>
              <div className="rounded-xl border border-line p-3"><p className="text-xs text-mute">Allocated to creators</p><p className="font-semibold">{kes(run.allocatedCents)}</p></div>
              <div className="rounded-xl border border-line p-3"><p className="text-xs text-mute">Reserve (not paid this month)</p><p className="font-semibold">{kes(run.reserveCents)}</p></div>
              <div className="rounded-xl border border-line p-3"><p className="text-xs text-mute">Eligible earnings this month</p><p className="font-semibold">{kes(run.eligibleCents)}</p></div>
            </div>
            <p className="text-xs text-mute">Check: allocated + reserve = pool. {run.allocatedCents + run.reserveCents === run.poolCents ? "Reconciles." : "Does not reconcile. Do not approve."}</p>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-xs uppercase text-mute"><tr><th className="pb-2 pr-3">Creator</th><th className="pb-2 pr-3">Eligible</th><th className="pb-2 pr-3">Allocated</th><th className="pb-2 pr-3">Notes</th></tr></thead>
                <tbody>
                  {run.allocations.slice(0, 200).map((a: any) => (
                    <tr key={a.userId} className="border-t border-line">
                      <td className="py-2 pr-3">{a.name || a.userId}</td>
                      <td className="py-2 pr-3">{kes(a.eligibleCents)}</td>
                      <td className="py-2 pr-3 font-semibold">{kes(a.allocatedCents)}</td>
                      <td className="py-2 pr-3 text-xs text-mute">
                        {a.capped ? "Reached the creator cap. " : ""}
                        {a.belowMinimumCents ? `${kes(a.belowMinimumCents)} below minimum, kept in reserve.` : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {run.bonuses.length ? (
              <div>
                <h4 className="font-semibold text-ink">Bonuses this month</h4>
                <ul className="mt-2 divide-y text-sm">
                  {run.bonuses.slice(0, 100).map((b: any, i: number) => (
                    <li key={i} className="flex flex-wrap justify-between gap-2 py-1.5">
                      <span>{b.title || b.articleId} <span className="text-xs text-mute">· {b.kind}</span></span>
                      <span className="font-semibold">{kes(b.amountCents)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-mute">No draft for this month yet. Calculate one to review it.</p>
        )}
      </div>

      <div className="space-y-3 border-t border-line pt-6">
        <h3 className="font-semibold text-ink">Creator rankings this month</h3>
        {rankings.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase text-mute"><tr><th className="pb-2 pr-3">#</th><th className="pb-2 pr-3">Creator</th><th className="pb-2 pr-3">Articles</th><th className="pb-2 pr-3">Qualified reads</th><th className="pb-2 pr-3">Unique readers</th><th className="pb-2 pr-3">Completion</th><th className="pb-2">Avg read</th></tr></thead>
              <tbody>
                {rankings.slice(0, 50).map((r) => (
                  <tr key={r.userId} className="border-t border-line">
                    <td className="py-2 pr-3">{r.rank}</td>
                    <td className="py-2 pr-3">{r.name}</td>
                    <td className="py-2 pr-3">{r.articles}</td>
                    <td className="py-2 pr-3">{r.qualifiedReads.toLocaleString()}</td>
                    <td className="py-2 pr-3">{r.uniqueReaders.toLocaleString()}</td>
                    <td className="py-2 pr-3">{r.completionPct}%</td>
                    <td className="py-2">{r.avgReadSeconds}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-sm text-mute">No reads recorded for this month.</p>}
      </div>

      <div className="space-y-3 border-t border-line pt-6">
        <h3 className="font-semibold text-ink">Article quality this month</h3>
        <p className="text-xs text-mute">
          Score from completion, reading time, unique readers, originality (how much the text overlaps other articles), and a penalty for flagged sessions. Explained in the scoring rules. Read-only.
        </p>
        {quality.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase text-mute"><tr><th className="pb-2 pr-3">Article</th><th className="pb-2 pr-3">Score</th><th className="pb-2 pr-3">Originality</th><th className="pb-2 pr-3">Completion</th><th className="pb-2 pr-3">Avg read</th><th className="pb-2">Qualified reads</th></tr></thead>
              <tbody>
                {quality.slice(0, 50).map((q) => (
                  <tr key={q.articleId} className="border-t border-line">
                    <td className="py-2 pr-3">{q.title}</td>
                    <td className="py-2 pr-3 font-semibold">{q.qualityScore}</td>
                    <td className="py-2 pr-3">{q.originalityPct}%</td>
                    <td className="py-2 pr-3">{q.completionPct}%</td>
                    <td className="py-2 pr-3">{q.avgReadSeconds}s</td>
                    <td className="py-2">{q.qualifiedReads}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-sm text-mute">No article reads recorded for this month.</p>}
      </div>
    </section>
  );
}
