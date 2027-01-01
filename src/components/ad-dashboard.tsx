import { useEffect, useState } from "react";
import { myAdTimeseriesFn } from "@/lib/news/ad-advertiser";
import { nairobiDay } from "@/lib/news/ad-rules";
import { adStage } from "@/lib/news/ad-lifecycle";
import { LineChart, DonutChart, BarChart } from "@/components/dashboard-charts";
import { btnClass, inputClass } from "@/components/ui";

export type NavItem = [string, string];

const ICONS: Record<string, string> = {
  overview: "▦",
  campaigns: "◎",
  billing: "▤",
  profile: "◉",
  support: "?",
  analytics: "▥",
  creatives: "▣",
};

/** Vertical navigation down the left side of the dashboard, on every screen size. */
export function AdNav({ tabs, tab, onPick }: { tabs: NavItem[]; tab: string; onPick: (key: string) => void }) {
  return (
    <nav aria-label="Advertiser dashboard" className="w-40 shrink-0 sm:w-56">
      <ul className="sticky top-4 space-y-1 border border-line bg-card p-2">
        {tabs.map(([key, label]) => {
          const active = tab === key;
          return (
            <li key={key}>
              <button
                type="button"
                onClick={() => onPick(key)}
                aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm font-medium ${
                  active ? "bg-ink text-paper" : "text-ink hover:bg-paper"
                }`}
              >
                <span aria-hidden className="w-4 text-center">{ICONS[key] || "•"}</span>
                <span>{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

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

export function Kpis({ items }: { items: [string, string][] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-xl border border-line bg-card p-4">
          <p className="text-xs text-mute">{label}</p>
          <p className="mt-1 font-serif text-2xl text-ink">{value}</p>
        </div>
      ))}
    </div>
  );
}

export function PeriodFilter({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <select aria-label="Period" className={inputClass + " h-9 w-auto text-sm"} value={value} onChange={(e) => onChange(Number(e.target.value))}>
      <option value={7}>Last 7 days</option>
      <option value={30}>Last 30 days</option>
      <option value={90}>Last 90 days</option>
    </select>
  );
}

const STAGE_COLORS = ["#7f1733", "#0b1736", "#2563eb", "#d97706", "#16a34a", "#94a3b8", "#dc2626", "#475569"];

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
    <div className="space-y-6">
      {rejected.map((a) => (
        <p key={a.id} className="rounded-lg border border-claret/30 bg-claret/5 px-3 py-2 text-sm">
          “{a.title}” was rejected: {a.admin_notes || "no reason given"}.{" "}
          <button type="button" className="underline" onClick={() => onOpen("campaigns")}>Review</button>
        </p>
      ))}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-mute">Your campaigns at a glance.</p>
        <div className="flex gap-2">
          <PeriodFilter value={days} onChange={setDays} />
          <button type="button" className={btnClass + " h-9 text-sm"} onClick={onNew}>+ New campaign</button>
        </div>
      </div>

      <Kpis
        items={[
          ["Views", views.toLocaleString()],
          ["Clicks", clicks.toLocaleString()],
          ["Click rate", ctrOf(views, clicks)],
          ["Live now", String(live)],
        ]}
      />
      <p className="text-sm text-mute">Paid so far: <strong className="text-ink">{money(paid)}</strong></p>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-card p-4">
          <h2 className="mb-2 font-semibold text-ink">Views per day</h2>
          {err ? <p className="text-sm text-claret">{err}</p> : <LineChart points={series.map((r) => ({ x: r.day.slice(5), y: r.views }))} />}
        </div>
        <div className="rounded-xl border border-line bg-card p-4">
          <h2 className="mb-2 font-semibold text-ink">Clicks per day</h2>
          {err ? null : <LineChart points={series.map((r) => ({ x: r.day.slice(5), y: r.clicks }))} color="#0b1736" />}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-card p-4">
          <h2 className="mb-3 font-semibold text-ink">Campaigns by stage</h2>
          {slices.length ? <DonutChart slices={slices} /> : <p className="text-sm text-mute">No campaigns yet.</p>}
        </div>
        <div className="rounded-xl border border-line bg-card p-4">
          <h2 className="mb-3 font-semibold text-ink">Top campaigns by views</h2>
          {top.length ? (
            <BarChart bars={top.map((a) => ({ label: String(a.title).slice(0, 8), value: Number(a.impressions || 0) }))} />
          ) : (
            <p className="text-sm text-mute">No campaigns yet. <button type="button" className="underline" onClick={onNew}>Create your first</button>.</p>
          )}
        </div>
      </section>
    </div>
  );
}
