/**
 * Article qualifying window for reader rewards. Pure: no database imports.
 * Lifetime (enabled) means an article keeps qualifying while it is published.
 * Disabled means it qualifies for windowDays after publication; 0 means no limit.
 */
const DAY = 86_400_000;
export const MAX_WINDOW_DAYS = 3650;

export type QualifyingSettings = { evergreenEnabled: boolean; windowDays: number };

export function clampWindowDays(n: unknown): number {
  const v = Math.trunc(Number(n) || 0);
  return Math.min(MAX_WINDOW_DAYS, Math.max(0, v));
}

export function isWithinQualifyingWindow(
  publishedAtMs: number,
  nowMs: number,
  s: QualifyingSettings,
): { ok: boolean; endsAt: number | null } {
  if (!Number.isFinite(publishedAtMs) || !Number.isFinite(nowMs)) return { ok: false, endsAt: null };
  if (s.evergreenEnabled) return { ok: true, endsAt: null };
  const days = clampWindowDays(s.windowDays);
  if (days === 0) return { ok: true, endsAt: null };
  const endsAt = publishedAtMs + days * DAY;
  return { ok: nowMs <= endsAt, endsAt };
}
