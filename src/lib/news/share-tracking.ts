/** Share tracking rules. Pure: no database or framework. */

export const SHARE_CHANNELS = ["copy", "x", "whatsapp", "facebook", "linkedin", "telegram", "email", "native"] as const;
export type ShareChannel = (typeof SHARE_CHANNELS)[number];

/** Most counted shares one visitor can make on one article in one day, across all channels. */
export const MAX_COUNTED_PER_VISITOR_ARTICLE_DAY = 3;

export function normaliseChannel(v: unknown): ShareChannel | null {
  const s = String(v ?? "").toLowerCase();
  return (SHARE_CHANNELS as readonly string[]).includes(s) ? (s as ShareChannel) : null;
}

/** Whether a new share should be counted, given how many this visitor already had today on this article. */
export function shouldCount(countedToday: number): boolean {
  return countedToday < MAX_COUNTED_PER_VISITOR_ARTICLE_DAY;
}
