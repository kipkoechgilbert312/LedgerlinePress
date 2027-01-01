import { useEffect, useMemo, useState } from "react";
import { myAdTimeseriesFn } from "@/lib/news/ad-advertiser";
import { LineChart } from "@/components/dashboard-charts";
import { AdDelivery } from "@/components/ad-delivery";
import { inputClass } from "@/components/ui";
import { Kpis, dayRange, fillDays, ctrOf, errText, type DayRow } from "@/components/ad-dashboard";

/** Analytics with a date range and a campaign filter, charted per day. */
export function AdAnalytics({ ads }: { ads: any[] }) {
  const [range, setRange] = useState(() => dayRange(30));
  const [adId, setAdId] = useState("");
  const [series, setSeries] = useState<DayRow[]>([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const valid = range.from <= range.to;

  const campaigns = useMemo(() => ads.filter((a) => a.status !== "draft"), [ads]);

  useEffect(() => {
    if (!valid) return;
    setBusy(true);
    myAdTimeseriesFn({ data: { from: range.from, to: range.to, adId } })
      .then((rows: any) => {
        setSeries(fillDays(range.from, range.to, rows || []));
        setErr("");
      })
      .catch((e) => setErr(errText(e)))
      .finally(() => setBusy(false));
  }, [range.from, range.to, adId, valid]);

  const views = series.reduce((n, r) => n + r.views, 0);
  const clicks = series.reduce((n, r) => n + r.clicks, 0);
  const activeDays = series.filter((r) => r.views > 0 || r.clicks > 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block text-mute">From</span>
          <input type="date" aria-label="From" className={inputClass + " h-9 w-auto text-sm"} value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-mute">To</span>
          <input type="date" aria-label="To" className={inputClass + " h-9 w-auto text-sm"} value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-mute">Campaign</span>
          <select aria-label="Campaign" className={inputClass + " h-9 w-auto max-w-xs text-sm"} value={adId} onChange={(e) => setAdId(e.target.value)}>
            <option value="">All campaigns</option>
            {campaigns.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </label>
        <div className="flex gap-2 text-sm">
          {[7, 30, 90].map((n) => (
            <button key={n} type="button" className="border border-line bg-card px-3 py-2 hover:bg-paper" onClick={() => setRange(dayRange(n))}>
              {n} days
            </button>
          ))}
        </div>
      </div>
      {!valid ? <p className="text-sm text-claret">The start date must be before the end date.</p> : null}
      {err ? <p className="text-sm text-claret">{err}</p> : null}

      <Kpis
        items={[
          ["Views", views.toLocaleString()],
          ["Clicks", clicks.toLocaleString()],
          ["Click rate", ctrOf(views, clicks)],
          ["Days with delivery", `${activeDays} of ${series.length}`],
        ]}
      />

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-card p-4">
          <h2 className="mb-2 font-semibold text-ink">Views by day</h2>
          {busy && !series.length ? <p className="text-sm text-mute">Loading…</p> : <LineChart points={series.map((r) => ({ x: r.day.slice(5), y: r.views }))} />}
        </div>
        <div className="rounded-xl border border-line bg-card p-4">
          <h2 className="mb-2 font-semibold text-ink">Clicks by day</h2>
          {busy && !series.length ? <p className="text-sm text-mute">Loading…</p> : <LineChart points={series.map((r) => ({ x: r.day.slice(5), y: r.clicks }))} color="#0b1736" />}
        </div>
      </section>

      <AdDelivery />
    </div>
  );
}
