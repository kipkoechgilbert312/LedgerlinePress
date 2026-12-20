/**
 * Month calendar for dashboard — content activity & payout markers.
 */
import { useMemo, useState } from "react";

export type CalEvent = {
  date: string; // YYYY-MM-DD
  label: string;
  kind?: "engagement" | "earning" | "payout" | "content" | "other";
};

const KIND_COLOR: Record<string, string> = {
  engagement: "bg-claret/20 text-claret",
  earning: "bg-emerald-100 text-emerald-900",
  payout: "bg-amber-100 text-amber-950",
  content: "bg-sky-100 text-sky-900",
  other: "bg-line text-mute",
};

export function DashboardCalendar({
  events = [],
  title = "Calendar",
}: {
  events?: CalEvent[];
  title?: string;
}) {
  const [cursor, setCursor] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const { cells, label } = useMemo(() => {
    const firstDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const list: { day: number | null; key: string; dateStr?: string }[] = [];
    for (let i = 0; i < firstDow; i++) list.push({ day: null, key: `e${i}` });
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      list.push({ day: d, key: dateStr, dateStr });
    }
    const label = cursor.toLocaleString(undefined, { month: "long", year: "numeric" });
    return { cells: list, label };
  }, [year, month, cursor]);

  const byDate = useMemo(() => {
    const m = new Map<string, CalEvent[]>();
    for (const ev of events) {
      const k = String(ev.date).slice(0, 10);
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(ev);
    }
    return m;
  }, [events]);

  const [selected, setSelected] = useState<string | null>(null);
  const selectedEvents = selected ? byDate.get(selected) || [] : [];

  return (
    <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="font-serif text-lg text-ink">{title}</h3>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="rounded-full border border-line px-2 py-1 text-xs"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
          >
            ←
          </button>
          <span className="min-w-[8rem] text-center text-xs font-semibold">{label}</span>
          <button
            type="button"
            className="rounded-full border border-line px-2 py-1 text-xs"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
          >
            →
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-mute">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((c) => {
          if (c.day == null) return <div key={c.key} className="aspect-square" />;
          const evs = byDate.get(c.dateStr!) || [];
          const isSel = selected === c.dateStr;
          const isToday = c.dateStr === new Date().toISOString().slice(0, 10);
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => setSelected(c.dateStr!)}
              className={
                "relative aspect-square rounded-lg border text-xs transition " +
                (isSel ? "border-claret bg-claret/10" : "border-transparent hover:border-line") +
                (isToday ? " ring-1 ring-claret/40" : "")
              }
            >
              <span className="font-medium">{c.day}</span>
              {evs.length ? (
                <span className="absolute bottom-1 left-1/2 flex -translate-x-1/2 gap-0.5">
                  {evs.slice(0, 3).map((e, i) => (
                    <span
                      key={i}
                      className={
                        "h-1 w-1 rounded-full " +
                        (e.kind === "earning"
                          ? "bg-emerald-600"
                          : e.kind === "payout"
                            ? "bg-amber-600"
                            : "bg-claret")
                      }
                    />
                  ))}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      {selected ? (
        <div className="mt-3 border-t border-line pt-3">
          <p className="text-[11px] font-semibold text-mute">{selected}</p>
          <ul className="mt-1 space-y-1">
            {selectedEvents.length ? (
              selectedEvents.map((e, i) => (
                <li key={i} className={`rounded-md px-2 py-1 text-xs ${KIND_COLOR[e.kind || "other"]}`}>
                  {e.label}
                </li>
              ))
            ) : (
              <li className="text-xs text-mute">No events this day.</li>
            )}
          </ul>
        </div>
      ) : (
        <p className="mt-3 text-[11px] text-mute">Select a day to see engagement, earnings, or payouts.</p>
      )}
    </div>
  );
}
