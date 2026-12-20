import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass } from "@/components/ui";
import { CreatorStatementView } from "@/components/creator-statement-view";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  getMyStatementFn,
  getStatementsEnabledFn,
  listMyStatementPeriodsFn,
} from "@/lib/news/creator-statements-function";

export const Route = createFileRoute("/author/statements")({
  head: () => ({ meta: [{ title: "Your statements · LedgerlinePress" }, { name: "robots", content: "noindex" }] }),
  component: StatementsPage,
});

function StatementsPage() {
  const { user, isPending } = useCurrentUserState();
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [periods, setPeriods] = useState<string[]>([]);
  const [period, setPeriod] = useState("");
  const [statement, setStatement] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    void getStatementsEnabledFn().then((r: any) => setEnabled(r?.enabled !== false)).catch(() => setEnabled(true));
  }, []);

  useEffect(() => {
    if (!user || enabled !== true) return;
    void listMyStatementPeriodsFn()
      .then((p: any) => {
        const list: string[] = Array.isArray(p) ? p : [];
        setPeriods(list);
        setPeriod((cur) => cur || list[0] || "");
      })
      .catch((e: any) => setErr(e?.message || "Could not load your months."));
  }, [user, enabled]);

  useEffect(() => {
    if (!user || !period || enabled !== true) return;
    setErr("");
    setStatement(null);
    void getMyStatementFn({ data: { period } })
      .then((s: any) => setStatement(s))
      .catch((e: any) => setErr(e?.message || "Could not load this statement."));
  }, [user, period, enabled]);

  if (isPending) return <SiteFrame><p className="p-8 text-sm text-slate-500">Loading…</p></SiteFrame>;
  if (!user) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="font-serif text-2xl text-[#07152D]">Sign in to see your statements</h1>
          <a href="/login?redirect=/author/statements" className={btnClass + " mt-6 inline-block bg-[#176BFF] text-white"}>Sign in</a>
        </div>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#176BFF]">Creator studio</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#07152D]">Your statements</h1>
        <p className="mt-1 text-sm text-slate-500">
          Every amount, where it came from, and why it has its current status. Amounts are in KES. Other currencies are shown as approximate reference amounts.
        </p>

        {enabled === false ? (
          <p className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            Creator statements are paused right now. Your earnings are unchanged; the desk will announce when statements return.
          </p>
        ) : null}

        {enabled === true && periods.length > 0 ? (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <label className="text-sm text-slate-600" htmlFor="period">Month</label>
            <select id="period" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" value={period} onChange={(e) => setPeriod(e.target.value)}>
              {periods.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        ) : null}

        {enabled === true && periods.length === 0 && !err ? (
          <p className="mt-8 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            No earnings yet. Your statement appears here after your first qualifying read.
          </p>
        ) : null}

        {err ? <p className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">{err}</p> : null}
        {statement ? <div className="mt-8"><CreatorStatementView s={statement} /></div> : null}
      </div>
    </SiteFrame>
  );
}
