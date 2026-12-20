/**
 * Time-of-day greeting for post-login dashboards.
 * Uses the visitor's local clock (client) or optional Date override (tests).
 */
export function timeOfDayGreeting(now = new Date()): "Good morning" | "Good afternoon" | "Good evening" {
  const h = now.getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

/** e.g. "Good morning, Gilbert" */
export function personalGreeting(displayName?: string | null, now = new Date()): string {
  const g = timeOfDayGreeting(now);
  const first = (displayName || "").trim().split(/\s+/)[0];
  if (first) return `${g}, ${first}`;
  return g;
}
