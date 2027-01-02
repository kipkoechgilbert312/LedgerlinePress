import { useEffect, useState, type ReactNode } from "react";
import { myAdTimeseriesFn } from "@/lib/news/ad-advertiser";
import { nairobiDay } from "@/lib/news/ad-rules";
import { adStage } from "@/lib/news/ad-lifecycle";
import { LineChart, DonutChart, BarChart } from "@/components/dashboard-charts";
import { AdvIcon } from "@/components/advertiser-layout";

export const money = (cents: number) => `KSh ${(Number(cents || 0) / 100).toLocaleString("en-KE", { maximumFractionDigits: 0 })}`;
export const ctrOf = (views: number, clicks: number) => (views ? `${((clicks / views) * 100).toFixed(2)}%` : "0.00%");
export const errText = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");

/** Inclusive Nairobi date range covering the last `days` days. */
export function dayRange(days: number) {
  return { from: nairobiDay(Date.now() - (days - 1) * 86400000), to: nairobiDay() };
}

export type DayRow = { day: string; views: number; clicks: number };

/** Fills missing days with zeros so charts show a continuous line. */
export function fillDays(from: string, to: string, rows: DayRow[]): DayRow[] {
  const byDay = new Map(rows.map((r) => [String(r.day), r]));
  const out: DayRow[] = [];
  const end = Date.parse(`${to}T00:00:00Z`);
  for (let t = Date.parse(`${from}T00:00:00Z`); t <= end && out.length < 400; t += 86400000) {
    const day = new Date(t).toISOString().slice(0, 10);
    const hit = byDay.get(day);
    out.push({ day, views: Number(hit?.views || 0), clicks: Number(hit?.clicks || 0) });
  }
  return out;
}

export type Kpi = { label: string; value: string; icon?: string; note?: string };

export function Kpis({ items }: { items: Kpi[] }) {
  return (
    <div className="adv-kpis">
      {items.map((k) => (
        <div key={k.label} className="adv-card adv-kpi">
          {k.icon ? <span className="adv-kpi-ico"><AdvIcon name={k.icon} size={20} /></span> : null}
          <div className="adv-min">
            <p className="adv-kpi-lbl">{k.label}</p>
            <p className="adv-kpi-val">{k.value}</p>
            {k.note ? <p className="adv-kpi-note">{k.note}</p> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

/** A titled card that holds one chart or list. */
export function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="adv-card">
      <div className="adv-card-head">
        <h2 className="adv-card-title">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function PeriodFilter({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <select aria-label="Period" className="adv-input" style={{ width: "auto" }} value={value} onChange={(e) => onChange(Number(e.target.value))}>
      <option value={7}>Last 7 days</option>
      <option value={30}>Last 30 days</option>
      <option value={90}>Last 90 days</option>
    </select>
  );
}

const STAGE_COLORS = ["#1d4ed8", "#0b1736", "#60a5fa", "#d97706", "#16a34a", "#94a3b8", "#dc2626", "#7c3aed"];

export function AdOverview({ ads, onNew, onOpen }: { ads: any[]; onNew: () => void; onOpen: (key: string) => void }) {
  const [days, setDays] = useState(30);
  const [series, setSeries] = useState<DayRow[]>([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    const { from, to } = dayRange(days);
    myAdTimeseriesFn({ data: { from, to } })
      .then((rows: any) => {
        setSeries(fillDays(from, to, rows || []));
        setErr("");
      })
      .catch((e) => setErr(errText(e)));
  }, [days]);

  const sum = (k: string, list = ads) => list.reduce((n, a) => n + Number(a[k] || 0), 0);
  const views = sum("impressions");
  const clicks = sum("clicks");
  const paid = ads.filter((a) => a.paid).reduce((n, a) => n + Number(a.price_cents || 0), 0);
  const live = ads.filter((a) => a.status === "live").length;

  const stageCounts = new Map<string, number>();
  for (const a of ads) {
    const label = adStage(a.status).label;
    stageCounts.set(label, (stageCounts.get(label) || 0) + 1);
  }
  const slices = [...stageCounts.entries()].map(([label, value], i) => ({ label, value, color: STAGE_COLORS[i % STAGE_COLORS.length]! }));
  const top = [...ads].sort((a, b) => Number(b.impressions || 0) - Number(a.impressions || 0)).slice(0, 5);
  const rejected = ads.filter((a) => a.status === "rejected").slice(0, 3);

  return (
    <div className="adv-stack">
      {rejected.map((a) => (
        <div key={a.id} className="adv-alert">
          <span>“{a.title}” was rejected: {a.admin_notes || "no reason given"}.</span>
          <button type="button" className="adv-btn-link" onClick={() => onOpen("campaigns")}>Review</button>
        </div>
      ))}

      <div className="adv-toolbar">
        <div className="adv-field is-fixed">
          <span className="adv-label">Period</span>
          <PeriodFilter value={days} onChange={setDays} />
        </div>
        <button type="button" className="adv-btn adv-btn-ghost" onClick={() => onOpen("analytics")}>Open analytics</button>
        <button type="button" className="adv-btn" onClick={onNew}>+ New campaign</button>
      </div>

      <Kpis
        items={[
          { label: "Views", value: views.toLocaleString(), icon: "eye" },
          { label: "Clicks", value: clicks.toLocaleString(), icon: "cursor" },
          { label: "Click rate", value: ctrOf(views, clicks), icon: "analytics" },
          { label: "Live now", value: String(live), icon: "campaigns", note: `${money(paid)} paid so far` },
        ]}
      />

      <div className="adv-grid-2">
        <Panel title="Views per day">
          {err ? <p className="adv-muted">{err}</p> : <LineChart points={series.map((r) => ({ x: r.day.slice(5), y: r.views }))} />}
        </Panel>
        <Panel title="Clicks per day">
          {err ? <p className="adv-muted">{err}</p> : <LineChart points={series.map((r) => ({ x: r.day.slice(5), y: r.clicks }))} color="#0b1736" />}
        </Panel>
      </div>

      <div className="adv-grid-2">
        <Panel title="Campaigns by stage">
          {slices.length ? <DonutChart slices={slices} /> : <p className="adv-muted">No campaigns yet.</p>}
        </Panel>
        <Panel title="Top campaigns by views">
          {top.length ? (
            <BarChart bars={top.map((a) => ({ label: String(a.title).slice(0, 8), value: Number(a.impressions || 0) }))} />
          ) : (
            <p className="adv-muted">No campaigns yet. <button type="button" className="adv-btn-link" onClick={onNew}>Create your first</button>.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
