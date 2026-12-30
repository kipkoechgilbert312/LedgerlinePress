/**
 * The one Home/Refresh button. Home until the reader starts reading; Refresh while they
 * read; Home again after a refresh. Kept outside React so it survives a page rebuild.
 */
export type ReadingEvent = { type: "arrive"; path: string } | { type: "touch" } | { type: "refreshed" };

export function nextReading(reading: boolean, e: ReadingEvent): boolean {
  if (e.type === "touch") return true;
  if (e.type === "refreshed") return false;
  // Opening a category, section, article or event is reading; the homepage starts fresh.
  return e.path !== "/";
}

let reading = false;
const listeners = new Set<() => void>();

export function sendReading(e: ReadingEvent) {
  const next = nextReading(reading, e);
  if (next === reading) return;
  reading = next;
  listeners.forEach((l) => l());
}
export const isReading = () => reading;
export function watchReading(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
