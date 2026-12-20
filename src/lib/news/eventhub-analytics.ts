/** EventsHub analytics rules. Pure: no database or framework. */

export const WINDOW_DAYS = [7, 30, 90, 365] as const;
export type WindowDays = (typeof WINDOW_DAYS)[number];

export function parseWindow(v: unknown): WindowDays {
  const n = Number(v);
  return (WINDOW_DAYS as readonly number[]).includes(n) ? (n as WindowDays) : 30;
}

export function dayKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** One entry per day in the window, oldest first. Days with no sales are shown as zero, not skipped. */
export function dailySeries(days: number, rows: { atMs: number; grossCents: number; tickets: number }[], nowMs: number) {
  const buckets = new Map<string, { day: string; grossCents: number; tickets: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const day = dayKey(nowMs - i * 86_400_000);
    buckets.set(day, { day, grossCents: 0, tickets: 0 });
  }
  for (const r of rows) {
    const b = buckets.get(dayKey(r.atMs));
    if (b) {
      b.grossCents += Math.trunc(r.grossCents) || 0;
      b.tickets += Math.trunc(r.tickets) || 0;
    }
  }
  return [...buckets.values()];
}

export function percent(part: number, whole: number): number {
  if (!whole) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

/** Money in KES for display. Amounts are integer cents. */
export function formatCents(cents: number, currency = "KES"): string {
  return `${currency} ${((Math.trunc(cents) || 0) / 100).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}
