import { useEffect, useState } from "react";
import { getEventhubAnalyticsFn } from "@/lib/news/eventhub-analytics-function";
import { WINDOW_DAYS, formatCents } from "@/lib/news/eventhub-analytics";

/** Staff analytics for EventsHub: sales, platform commission, organizers, events and marketplace. */
export function EventhubAnalyticsPanel() {
  const [days, setDays] = useState<number>(30);
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    setData(null);
    setErr("");
    getEventhubAnalyticsFn({ data: { window: days } })
      .then((r: any) => setData(r))
      .catch((e: any) => setErr(e?.message || "Could not load analytics."));
  }, [days]);

  const k = data?.kpis;
  const max = data ? Math.max(1, ...data.daily.map((d: any) => d.grossCents)) : 1;

  return (
    <section className="max-w-6xl space-y-6 rounded-2xl border border-line bg-white p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-ink">EventsHub analytics</h2>
          <p className="mt-1 text-sm text-mute">Sales, platform commission, organizers and events. Figures are read-only.</p>
        </div>
        <div className="flex gap-2">
          {WINDOW_DAYS.map((d) => (
            <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}
              className={"rounded-full px-3 py-1.5 text-xs font-semibold " + (days === d ? "bg-slate-900 text-white" : "border border-line bg-white text-ink")}>
              {d === 365 ? "1 year" : `${d} days`}
            </button>
          ))}
        </div>
      </div>

      {err ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}
      {!data && !err ? <p className="text-sm text-mute">Loading analytics…</p> : null}

      {data ? (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["Gross sales", formatCents(k.grossCents), k.grossChangePct === null ? "No earlier period to compare" : `${k.grossChangePct >= 0 ? "+" : ""}${k.grossChangePct}% vs previous period`],
              ["Platform commission", formatCents(k.platformCommissionCents), `Processing ${formatCents(k.processingCents)}`],
              ["Organizer net", formatCents(k.organizerNetCents), "Earned by organizers after commission"],
              ["Tickets sold", String(k.ticketsSold), `${k.paidOrders} paid orders · ${k.pendingOrders} pending`],
              ["Free registrations", String(k.freeRegistrations), "Registrations in this period"],
              ["Events created", String(k.eventsCreated), `${k.eventsPublishedNow} published now · ${k.pendingReview} awaiting review`],
              ["Withdrawals paid", formatCents(k.withdrawalsPaidCents), `${k.withdrawalsPendingCount} pending · ${formatCents(k.withdrawalsPendingCents)}`],
              ["Organizers", String(k.organizersTotal), `${k.organizersActive} active`],
            ].map(([label, value, note]) => (
              <div key={String(label)} className="rounded-xl border border-line p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-mute">{label}</p>
                <p className="mt-1 font-serif text-xl font-semibold text-ink">{value}</p>
                <p className="mt-1 text-[11px] text-mute">{note}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-ink">Daily gross sales</h3>
            <div className="flex h-40 items-end gap-[2px] rounded-xl border border-line p-3" role="img" aria-label="Daily gross sales chart">
              {data.daily.map((d: any) => (
                <div key={d.day} className="flex-1 rounded-t bg-indigo-500/80" style={{ height: `${Math.max(2, (d.grossCents / max) * 100)}%` }} title={`${d.day}: ${formatCents(d.grossCents)} · ${d.tickets} tickets`} />
              ))}
            </div>
            <p className="text-[11px] text-mute">Each bar is one day. Days with no sales show as empty.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="font-semibold text-ink">Top events by sales</h3>
              {data.topEvents.length ? (
                <ol className="mt-2 divide-y text-sm">
                  {data.topEvents.map((e: any, i: number) => (
                    <li key={e.id} className="flex items-center justify-between gap-3 py-2">
                      <span className="min-w-0 truncate">{i + 1}. {e.title}</span>
                      <span className="whitespace-nowrap text-right"><strong>{formatCents(e.grossCents)}</strong><span className="block text-[11px] text-mute">{e.tickets} tickets</span></span>
                    </li>
                  ))}
                </ol>
              ) : <p className="mt-2 text-sm text-mute">No ticket sales in this period.</p>}
            </div>
            <div>
              <h3 className="font-semibold text-ink">Top organizers by sales</h3>
              {data.topOrganizers.length ? (
                <ol className="mt-2 divide-y text-sm">
                  {data.topOrganizers.map((o: any, i: number) => (
                    <li key={o.id || i} className="flex items-center justify-between gap-3 py-2">
                      <span className="min-w-0 truncate">{i + 1}. {o.name}</span>
                      <span className="whitespace-nowrap text-right"><strong>{formatCents(o.grossCents)}</strong><span className="block text-[11px] text-mute">net {formatCents(o.netCents)}</span></span>
                    </li>
                  ))}
                </ol>
              ) : <p className="mt-2 text-sm text-mute">No organizer sales in this period.</p>}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-ink">Marketplace records</h3>
            <dl className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-6">
              {Object.entries(data.marketplace).map(([label, n]) => (
                <div key={label} className="rounded-xl border border-line p-3">
                  <dt className="text-[11px] uppercase tracking-wider text-mute">{label.replace(/([A-Z])/g, " $1").toLowerCase()}</dt>
                  <dd className="font-serif text-lg font-semibold text-ink">{String(n)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </>
      ) : null}
    </section>
  );
}
