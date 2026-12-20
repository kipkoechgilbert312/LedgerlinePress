/** Category reward rates. Pure. 10000 basis points = 1.0x. */
export const DEFAULT_MULTIPLIER_BPS = 10000;
export const MAX_MULTIPLIER_BPS = 50000;

export function clampMultiplierBps(n: unknown): number {
  const v = Math.trunc(Number(n));
  if (!Number.isFinite(v)) return DEFAULT_MULTIPLIER_BPS;
  return Math.min(MAX_MULTIPLIER_BPS, Math.max(0, v));
}

/** Applies a multiplier to an amount in integer cents, rounding down so no amount is ever over-paid. */
export function applyCategoryRate(cents: number, multiplierBps: number): number {
  const base = Math.max(0, Math.trunc(Number(cents) || 0));
  return Math.floor((base * clampMultiplierBps(multiplierBps)) / 10000);
}

export function rateFor(category: string, rates: { category: string; multiplierBps: number; enabled: boolean }[]): number {
  const row = rates.find((r) => r.category === category);
  if (!row || !row.enabled) return DEFAULT_MULTIPLIER_BPS;
  return clampMultiplierBps(row.multiplierBps);
}
