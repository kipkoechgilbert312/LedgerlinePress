/**
 * Creator statements: pure calculation and explanation. No database, no framework.
 * Amounts are integer KES cents. Reference amounts in other currencies are shown
 * only when a rate exists for that currency.
 */

export type EarningStatus = "pending" | "available" | "held" | "paid" | "reversed";

export type EarningRow = {
  id: string;
  articleId: string | null;
  kind: string;
  amountCents: number;
  status: EarningStatus | string;
  note: string;
  createdAtMs: number;
  availableAtMs: number | null;
  reverseReason: string;
};

export type PayoutRow = { id: string; amountCents: number; status: string; period: string; method: string; paidAtMs: number | null };

export type StatementLine = {
  id: string;
  articleId: string | null;
  date: string;
  kind: string;
  amountCents: number;
  status: EarningStatus;
  explanation: string;
  note: string;
};

export type ReferenceAmount = { currency: string; amountCents: number; rate: number };

export type Statement = {
  period: string;
  currency: "KES";
  totals: {
    earnedCents: number;
    pendingCents: number;
    availableCents: number;
    heldCents: number;
    reversedCents: number;
    paidCents: number;
  };
  lifetimeEarnedCents: number;
  byKind: { kind: string; amountCents: number }[];
  lines: StatementLine[];
  holds: StatementLine[];
  reference: ReferenceAmount[];
};

const DAY = 86_400_000;
export const REFERENCE_CURRENCIES = ["USD", "EUR", "GBP", "UGX", "TZS"] as const;

export function parsePeriod(period: string): { startMs: number; endMs: number } | null {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(String(period || ""));
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  return { startMs: Date.UTC(y, mo, 1), endMs: Date.UTC(y, mo + 1, 1) };
}

export function periodOf(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function explainStatus(e: Pick<EarningRow, "status" | "availableAtMs" | "reverseReason">, nowMs: number): string {
  switch (e.status) {
    case "pending":
      return e.availableAtMs && e.availableAtMs > nowMs
        ? `Available on ${new Date(e.availableAtMs).toISOString().slice(0, 10)} after the review period.`
        : "Waiting for the review period to end.";
    case "available":
      return "Ready for payout.";
    case "held":
      return "Held for review. The desk will confirm this amount before it can be paid.";
    case "paid":
      return "Paid out.";
    case "reversed":
      return `Reversed: ${e.reverseReason || "reason not recorded"}.`;
    default:
      return "Status not recognised.";
  }
}

/** Same rule as the exchange module's convertCents: returns null when a rate is missing. */
export function referenceAmount(cents: number, to: string, rates: Record<string, number>, base: string): ReferenceAmount | null {
  const rTo = to === base ? 1 : rates[to];
  if (!rTo || !Number.isFinite(rTo)) return null;
  const rKes = 1;
  return { currency: to, amountCents: Math.round((cents / rKes) * rTo), rate: rTo };
}

export function buildStatement(input: {
  period: string;
  earnings: EarningRow[];
  payouts: PayoutRow[];
  lifetimeEarnedCents: number;
  nowMs: number;
  rates?: Record<string, number>;
  base?: string;
}): Statement {
  const range = parsePeriod(input.period);
  const inPeriod = range ? input.earnings.filter((e) => e.createdAtMs >= range.startMs && e.createdAtMs < range.endMs) : [];

  const totals = { earnedCents: 0, pendingCents: 0, availableCents: 0, heldCents: 0, reversedCents: 0, paidCents: 0 };
  const kinds = new Map<string, number>();
  const lines: StatementLine[] = [];

  for (const e of inPeriod) {
    const amt = Math.trunc(Number(e.amountCents) || 0);
    const status = (["pending", "available", "held", "paid", "reversed"].includes(e.status) ? e.status : "pending") as EarningStatus;
    if (status === "reversed") {
      totals.reversedCents += amt;
    } else {
      totals.earnedCents += amt;
      kinds.set(e.kind, (kinds.get(e.kind) || 0) + amt);
      if (status === "pending") totals.pendingCents += amt;
      if (status === "available") totals.availableCents += amt;
      if (status === "held") totals.heldCents += amt;
      if (status === "paid") totals.paidCents += amt;
    }
    lines.push({
      id: e.id,
      articleId: e.articleId,
      date: new Date(e.createdAtMs).toISOString().slice(0, 10),
      kind: e.kind,
      amountCents: amt,
      status,
      explanation: explainStatus({ status, availableAtMs: e.availableAtMs, reverseReason: e.reverseReason }, input.nowMs),
      note: e.note || "",
    });
  }

  lines.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const holds = lines.filter((l) => l.status === "held");
  const base = input.base || "KES";
  const rates = input.rates || {};
  const reference = REFERENCE_CURRENCIES.map((c) => referenceAmount(totals.earnedCents, c, rates, base)).filter(
    (x): x is ReferenceAmount => x !== null,
  );

  return {
    period: input.period,
    currency: "KES",
    totals,
    lifetimeEarnedCents: Math.trunc(input.lifetimeEarnedCents) || 0,
    byKind: [...kinds.entries()].map(([kind, amountCents]) => ({ kind, amountCents })).sort((a, b) => b.amountCents - a.amountCents),
    lines: lines.slice(0, 500),
    holds,
    reference,
  };
}

export const DAY_MS = DAY;
