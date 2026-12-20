/**
 * Full analytics suite for every dashboard: engagement charts, earnings charts, calendar.
 */
import { useEffect, useState } from "react";
import { myDashboardAnalyticsFn, myContentMonitorFn } from "@/lib/news/content-monitor-function";
import { DashCard, DashStat } from "@/components/dashboard-shell";
import { LineChart, BarChart, DonutChart } from "@/components/dashboard-charts";
import { DashboardCalendar, type CalEvent } from "@/components/dashboard-calendar";

function money(cents: number, currency = "KES") {
  return `${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
}

export function DashboardAnalyticsSuite({
  showEarnings = true,
  title = "Analytics",
  currency = "KES",
}: {
  showEarnings?: boolean;
  title?: string;
  currency?: string;
}) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void myDashboardAnalyticsFn({ data: { days } })
      .then((d) => {
        if (!d || typeof d !== "object") {
          throw new Error("Dashboard analytics returned no data");
        }
        setData(d);
        setErr("");
      })
      .catch(async () => {
        // Fallback: monitor only
        try {
          const m = await myContentMonitorFn({ data: { days } });
          setData({
            monitor: m,
            earningsSeries: [],
            totalEarnedCents: 0,
            balanceCents: 0,
            calendarEvents: [],
            isEarner: false,
          });
          setErr("");
        } catch (e) {
          setErr(e instanceof Error ? e.message : "Analytics unavailable");
        }
      })
      .finally(() => setLoading(false));
  }, [days]);

  if (loading && !data) {
    return (
      <DashCard title={title}>
        <p className="text-sm text-mute">Loading charts…</p>
      </DashCard>
    );
  }
  if (err && !data) {
    return (
      <DashCard title={title}>
        <p className="text-sm text-amber-900">{err}</p>
      </DashCard>
    );
  }

  const mon = data?.monitor || {};
  const totals = mon.totals || {};
  const engPoints = (mon.series || []).map((s: any) => ({
    x: String(s.day).slice(5, 10),
    y: num(s.views) + num(s.engagement),
  }));
  const earnPoints = (data.earningsSeries || []).map((s: any) => ({
    x: String(s.day).slice(5, 10),
    y: num(s.cents) / 100,
  }));
  const typeBars = (() => {
    const map = new Map<string, number>();
    for (const it of mon.items || []) {
      map.set(it.contentType, (map.get(it.contentType) || 0) + num(it.total));
    }
    return [...map.entries()].map(([label, value]) => ({ label, value }));
  })();
  const donut = [
    { label: "Views", value: num(totals.views), color: "#7f1733" },
    { label: "Likes", value: num(totals.likes), color: "#c45c6a" },
    { label: "Comments", value: num(totals.comments), color: "#8a5a12" },
    { label: "Shares", value: num(totals.shares), color: "#5e564e" },
    { label: "Clicks", value: num(totals.clicks), color: "#2d6a4f" },
  ].filter((s) => s.value > 0);

  const calEvents: CalEvent[] = (data.calendarEvents || []).map((e: any) => ({
    date: e.date,
    label: e.label,
    kind: e.kind,
  }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl text-ink">{title}</h2>
        <div className="flex gap-1">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={
                "rounded-full px-3 py-1 text-[11px] font-semibold " +
                (days === d ? "bg-claret text-paper" : "border border-line text-mute")
              }
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <DashStat label="Views" value={totals.views ?? 0} />
        <DashStat label="Likes" value={totals.likes ?? 0} />
        <DashStat label="Comments" value={totals.comments ?? 0} />
        <DashStat label="Shares" value={totals.shares ?? 0} />
        <DashStat label="Clicks" value={totals.clicks ?? 0} />
        <DashStat label="Reactions" value={totals.reactions ?? 0} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashCard title="Engagement over time" description={`Last ${days} days`}>
          <LineChart points={engPoints} label="Views + interactions" color="#7f1733" />
        </DashCard>
        <DashCard title="Engagement mix">
          {donut.length ? <DonutChart slices={donut} /> : <p className="text-xs text-mute">No breakdown yet.</p>}
        </DashCard>
      </div>

      {typeBars.length ? (
        <DashCard title="By content type">
          <BarChart bars={typeBars} color="#7f1733" />
        </DashCard>
      ) : null}

      {showEarnings && (data.isEarner || earnPoints.length > 0) ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <DashCard title="Earnings" description="Credits in this period">
            <div className="mb-3 grid grid-cols-2 gap-2">
              <DashStat label="Period total" value={money(data.totalEarnedCents || 0, currency)} />
              <DashStat label="Balance" value={money(data.balanceCents || 0, currency)} />
            </div>
            <LineChart points={earnPoints} label="Earnings amount" color="#2d6a4f" />
          </DashCard>
          <DashCard title="Top content" description="By engagement">
            <ul className="max-h-48 divide-y divide-line overflow-auto text-sm">
              {(mon.items || []).slice(0, 8).map((it: any) => (
                <li key={it.contentId} className="flex justify-between gap-2 py-2">
                  <span className="truncate">{it.title || it.contentId}</span>
                  <span className="tabular-nums text-claret">{it.total}</span>
                </li>
              ))}
            </ul>
          </DashCard>
        </div>
      ) : (
        <DashCard title="Top content">
          <ul className="max-h-40 divide-y divide-line overflow-auto text-sm">
            {(mon.items || []).slice(0, 6).map((it: any) => (
              <li key={it.contentId} className="flex justify-between gap-2 py-2">
                <span className="truncate">{it.title || it.contentId}</span>
                <span className="tabular-nums text-claret">{it.total}</span>
              </li>
            ))}
            {!(mon.items || []).length ? <li className="py-3 text-mute text-sm">No content stats yet.</li> : null}
          </ul>
        </DashCard>
      )}

      <DashboardCalendar events={calEvents} title="Activity calendar" />
    </div>
  );
}

function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
