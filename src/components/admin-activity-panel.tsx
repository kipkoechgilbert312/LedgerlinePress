/**
 * Admin: live activity across the site. Refreshes every 30 seconds and can be filtered by type.
 */
import { useEffect, useMemo, useState } from "react";
import { adminActivityFn } from "@/lib/news/admin-activity-function";
import { relativeTime, money } from "@/lib/news/format";
import { BarChart, ChartCard, DonutChart, LineChart, StatTile } from "@/components/admin-charts";

type Ev = {
  id: string;
  at: string;
  kind: "visit" | "like" | "comment" | "save" | "follow" | "share" | "reaction" | "reward" | "signup";
  actorName: string;
  target: string;
  detail: string;
};

const FILTERS: { id: Ev["kind"] | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "visit", label: "Visits" },
  { id: "like", label: "Likes" },
  { id: "reaction", label: "Reactions" },
  { id: "comment", label: "Comments" },
  { id: "save", label: "Saves" },
  { id: "follow", label: "Follows" },
  { id: "share", label: "Shares" },
  { id: "reward", label: "Rewards" },
  { id: "signup", label: "Sign-ups" },
];

const TONE: Record<Ev["kind"], string> = {
  visit: "bg-sky-100 text-sky-800",
  like: "bg-rose-100 text-rose-700",
  reaction: "bg-fuchsia-100 text-fuchsia-700",
  comment: "bg-indigo-100 text-indigo-700",
  save: "bg-amber-100 text-amber-800",
  follow: "bg-emerald-100 text-emerald-800",
  share: "bg-teal-100 text-teal-800",
  reward: "bg-yellow-100 text-yellow-900",
  signup: "bg-slate-200 text-slate-800",
};

function sentence(e: Ev): string {
  switch (e.kind) {
    case "visit":
      return `${e.detail ? `Visitor from ${e.detail}` : "A visitor"} viewed ${e.target || "the site"}`;
    case "like":
      return `${e.actorName} liked “${e.target}”`;
    case "reaction":
      return `${e.actorName} reacted ${e.detail} to “${e.target}”`;
    case "comment":
      return `${e.actorName} commented on “${e.target}”${e.detail ? `: ${e.detail}` : ""}`;
    case "save":
      return `${e.actorName} saved “${e.target}”`;
    case "follow":
      return `${e.actorName} followed ${e.detail === "author" ? "an author" : e.detail || "a topic"}`;
    case "share":
      return `${e.actorName} shared “${e.target}”${e.detail ? ` via ${e.detail}` : ""}`;
    case "reward":
      return `${e.actorName} earned a reward (${e.target.replace(/_/g, " ")}): ${money(Math.round(Number(e.detail) * 100), "KES")}`;
    case "signup":
      return `${e.actorName} created an account`;
  }
}

export function AdminActivityPanel() {
  const [events, setEvents] = useState<Ev[]>([]);
  const [filter, setFilter] = useState<Ev["kind"] | "all">("all");
  const [err, setErr] = useState("");
  const [loaded, setLoaded] = useState(false);

  async function load() {
    try {
      const rows: any = await adminActivityFn();
      setEvents(Array.isArray(rows) ? rows : []);
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load activity");
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), 30000);
    return () => window.clearInterval(t);
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const e of events) c[e.kind] = (c[e.kind] || 0) + 1;
    return c;
  }, [events]);

  const shown = filter === "all" ? events : events.filter((e) => e.kind === filter);

  const trend = useMemo(() => {
    const buckets = Array.from({ length: 24 }, (_, i) => {
      const start = new Date(Date.now() - (23 - i) * 3600e3);
      return { label: start.toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" }), value: 0 };
    });
    for (const e of events) {
      const idx = 23 - Math.floor((Date.now() - Date.parse(e.at)) / 3600e3);
      if (idx >= 0 && idx < 24) buckets[idx].value++;
    }
    return buckets;
  }, [events]);
  const mix = useMemo(
    () => FILTERS.filter((f) => f.id !== "all").map((f) => ({ label: f.label, value: (counts as Record<string, number>)[f.id as string] || 0 })).filter((x) => x.value > 0),
    [counts],
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-claret">Live</p>
          <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">Activity</h2>
          <p className="mt-1 text-sm text-mute">Everything people do on the site, newest first. Refreshes every 30 seconds.</p>
        </div>
        <button type="button" onClick={() => void load()} className="h-9 rounded-full border border-line px-4 text-xs font-semibold text-ink hover:bg-paper">
          Refresh
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Events in feed" value={events.length.toLocaleString("en-KE")} hint="Latest activity loaded" />
        <StatTile label="Visits" value={(counts.visit || 0).toLocaleString("en-KE")} />
        <StatTile label="Sign-ups" value={(counts.signup || 0).toLocaleString("en-KE")} tone="good" />
        <StatTile label="Rewards paid" value={(counts.reward || 0).toLocaleString("en-KE")} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard title="Last 24 hours" subtitle="Events per hour" className="xl:col-span-2">
          <LineChart data={trend} format={(n) => Math.round(n).toLocaleString("en-KE")} ariaLabel="Events per hour over the last 24 hours" />
        </ChartCard>
        <ChartCard title="Mix of activity" subtitle="Share by type">
          <DonutChart slices={mix.map((m) => ({ label: m.label, value: m.value }))} ariaLabel="Share of activity by type" />
        </ChartCard>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const n = f.id === "all" ? events.length : (counts as Record<string, number>)[f.id as string] || 0;
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition " +
                (active ? "bg-ink text-white shadow" : "bg-white text-ink ring-1 ring-line hover:bg-paper")
              }
            >
              {f.label} <span className={active ? "text-white/70" : "text-mute"}>{n}</span>
            </button>
          );
        })}
      </div>

      {err ? <p className="text-sm text-rose-700">{err}</p> : null}
      {!loaded ? <p className="text-sm text-mute">Loading activity…</p> : null}
      {loaded && !shown.length && !err ? <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-mute">No activity in this view yet.</p> : null}

      <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        {shown.map((e) => (
          <li key={e.id} className="flex items-start gap-4 px-5 py-3.5">
            <span className={"mt-0.5 shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide " + TONE[e.kind as Ev["kind"]]}>{e.kind}</span>
            <p className="min-w-0 flex-1 text-sm leading-relaxed text-ink">{sentence(e)}</p>
            <time dateTime={e.at} className="shrink-0 text-xs text-mute">{relativeTime(e.at)}</time>
          </li>
        ))}
      </ol>
    </section>
  );
}
