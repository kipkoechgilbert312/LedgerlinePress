import { useEffect, useMemo, useState } from "react";
import { myAdTimeseriesFn } from "@/lib/news/ad-advertiser";
import { LineChart } from "@/components/dashboard-charts";
import { AdDelivery } from "@/components/ad-delivery";
import { Kpis, Panel, dayRange, fillDays, ctrOf, errText, type DayRow } from "@/components/ad-dashboard";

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
    <div className="adv-stack">
      <div className="adv-toolbar">
        <div className="adv-field is-fixed">
          <span className="adv-label">From</span>
          <input type="date" aria-label="From" className="adv-input" style={{ width: "auto" }} value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} />
        </div>
        <div className="adv-field is-fixed">
          <span className="adv-label">To</span>
          <input type="date" aria-label="To" className="adv-input" style={{ width: "auto" }} value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
        </div>
        <div className="adv-field">
          <span className="adv-label">Campaign</span>
          <select aria-label="Campaign" className="adv-input" value={adId} onChange={(e) => setAdId(e.target.value)}>
            <option value="">All campaigns</option>
            {campaigns.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </div>
        <div className="adv-row">
          {[7, 30, 90].map((n) => (
            <button key={n} type="button" className="adv-btn adv-btn-ghost adv-btn-sm" onClick={() => setRange(dayRange(n))}>{n} days</button>
          ))}
        </div>
      </div>
      {!valid ? <p className="adv-notice" style={{ background: "#fff1f2", borderColor: "#fecdd3", color: "#881337" }}>The start date must be before the end date.</p> : null}
      {err ? <p className="adv-notice" style={{ background: "#fff1f2", borderColor: "#fecdd3", color: "#881337" }}>{err}</p> : null}

      <Kpis
        items={[
          { label: "Views", value: views.toLocaleString(), icon: "eye" },
          { label: "Clicks", value: clicks.toLocaleString(), icon: "cursor" },
          { label: "Click rate", value: ctrOf(views, clicks), icon: "analytics" },
          { label: "Days with delivery", value: `${activeDays} of ${series.length}`, icon: "overview" },
        ]}
      />

      <div className="adv-grid-2">
        <Panel title="Views by day">
          {busy && !series.length ? <p className="adv-muted">Loading…</p> : <LineChart points={series.map((r) => ({ x: r.day.slice(5), y: r.views }))} />}
        </Panel>
        <Panel title="Clicks by day">
          {busy && !series.length ? <p className="adv-muted">Loading…</p> : <LineChart points={series.map((r) => ({ x: r.day.slice(5), y: r.clicks }))} color="#0b1736" />}
        </Panel>
      </div>

      <section className="adv-card">
        <div className="adv-card-head"><h2 className="adv-card-title">Delivery settings and campaign performance</h2></div>
        <div className="adv-scroll"><AdDelivery /></div>
      </section>
    </div>
  );
}
