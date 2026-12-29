/**
 * Booking rules from the EventsHub homepage booking procedure. Pure: no database, no
 * network. The server and the event page both use these, so the total a visitor sees is
 * the total that is charged.
 */

/** Seats held for a pending payment. After this, the hold lapses and the seats return to sale. */
export const RESERVATION_MINUTES = 15;
/** Within this window a second payment for the same booking is refused (no double charge). */
export const RETRY_GUARD_SECONDS = 120;
export const LIMITED_REMAINING = 10;
export const LIMITED_SHARE = 0.15;

export type Totals = { subtotalCents: number; feeCents: number; totalCents: number };

/** Ticket subtotal, the service fee, and the total the visitor pays. Fee is rounded to the cent. */
export function bookingTotals(unitCents: number, tickets: number, feePct: number): Totals {
  const subtotalCents = Math.max(0, Math.round(unitCents)) * Math.max(0, Math.floor(tickets));
  const feeCents = unitCents > 0 && feePct > 0 ? Math.round((subtotalCents * feePct) / 100) : 0;
  return { subtotalCents, feeCents, totalCents: subtotalCents + feeCents };
}

export type Availability =
  | { state: "available"; remaining: number | null; reason: string }
  | { state: "limited"; remaining: number; reason: string }
  | { state: "sold_out"; remaining: 0; reason: string }
  | { state: "sales_closed"; remaining: number | null; reason: string }
  | { state: "event_started"; remaining: number | null; reason: string };

/**
 * What the visitor is told about availability, with the reason. "Sold out" is only shown
 * when the places really are gone; "limited" only when the count is genuinely low.
 */
export function availability(input: {
  now: number;
  startsAt: number;
  bookingDeadline: number | null;
  eventCapacity: number;
  registrationCount: number;
  reserved: number;
  /** Smallest remaining count across enabled ticket types with a limit; null when none is limited. */
  typeRemaining: number | null;
  salesOpen: boolean;
}): Availability {
  if (input.now >= input.startsAt) return { state: "event_started", remaining: null, reason: "This event has started, so booking is closed." };
  if (input.bookingDeadline !== null && input.now >= input.bookingDeadline) return { state: "sales_closed", remaining: null, reason: "The booking deadline has passed." };
  if (!input.salesOpen) return { state: "sales_closed", remaining: null, reason: "Ticket sales are closed for this event." };
  const candidates: number[] = [];
  let capacity = 0;
  if (input.eventCapacity > 0) {
    candidates.push(Math.max(0, input.eventCapacity - input.registrationCount - input.reserved));
    capacity = input.eventCapacity;
  }
  if (input.typeRemaining !== null) candidates.push(Math.max(0, input.typeRemaining));
  if (!candidates.length) return { state: "available", remaining: null, reason: "Tickets are available." };
  const remaining = Math.min(...candidates);
  if (remaining <= 0) return { state: "sold_out", remaining: 0, reason: "Sold out. No tickets are left." };
  const low = remaining <= LIMITED_REMAINING || (capacity > 0 && remaining / capacity <= LIMITED_SHARE);
  if (low) return { state: "limited", remaining, reason: `Only ${remaining} left.` };
  return { state: "available", remaining, reason: "Tickets are available." };
}

export type SelectionCheck = { ok: true } | { ok: false; reason: string };

/** A ticket category selection is valid only if the category is on sale and the quantity fits. */
export function ticketSelection(input: {
  enabled: boolean;
  salesStart: number | null;
  salesEnd: number | null;
  now: number;
  quantity: number;
  maxPerBuyer: number;
  remaining: number | null;
}): SelectionCheck {
  if (!input.enabled) return { ok: false, reason: "That ticket is not available." };
  if (input.salesStart !== null && input.now < input.salesStart) return { ok: false, reason: "Sales for this ticket have not opened yet." };
  if (input.salesEnd !== null && input.now >= input.salesEnd) return { ok: false, reason: "Sales for this ticket have closed." };
  if (!Number.isInteger(input.quantity) || input.quantity < 1) return { ok: false, reason: "Choose at least one ticket." };
  if (input.quantity > input.maxPerBuyer) return { ok: false, reason: `You can book up to ${input.maxPerBuyer} tickets at a time.` };
  if (input.remaining !== null && input.quantity > input.remaining) return { ok: false, reason: input.remaining <= 0 ? "Sold out." : `Only ${input.remaining} left.` };
  return { ok: true };
}

export type BookingStatusView = { label: string; tone: "pending" | "confirmed" | "failed" | "cancelled" | "refund" | "refunded" };

/** The status names the procedure asks for, from the stored booking and refund states. */
export function bookingStatusView(status: string, refundStatus = ""): BookingStatusView {
  if (refundStatus === "refunded" || refundStatus === "refunded_outside" || status === "refunded" || status === "refunded_outside") return { label: "Refunded", tone: "refunded" };
  if (refundStatus === "requested") return { label: "Refund requested", tone: "refund" };
  if (status === "cancelled") return { label: "Cancelled", tone: "cancelled" };
  if (status === "pending_payment") return { label: "Pending payment", tone: "pending" };
  if (status === "paid" || status === "registered") return { label: "Confirmed", tone: "confirmed" };
  if (status === "refund_due") return { label: "Confirmed, refund in progress", tone: "refund" };
  if (status === "payment_failed" || status === "payment_mismatch") return { label: "Failed", tone: "failed" };
  if (status === "expired") return { label: "Expired", tone: "failed" };
  return { label: "Unknown", tone: "pending" };
}

/** A failed or expired booking may be retried, only while sales are still open. */
export function canRetry(status: string, state: Availability["state"]): boolean {
  return (status === "payment_failed" || status === "expired") && (state === "available" || state === "limited");
}

/** Refuses a second payment request while an earlier one may still be waiting for the PIN. */
export function paymentGuard(attemptAtMs: number | null, now: number): { blocked: boolean; waitSeconds: number } {
  if (attemptAtMs === null) return { blocked: false, waitSeconds: 0 };
  const elapsed = (now - attemptAtMs) / 1000;
  if (elapsed < RETRY_GUARD_SECONDS) return { blocked: true, waitSeconds: Math.ceil(RETRY_GUARD_SECONDS - elapsed) };
  return { blocked: false, waitSeconds: 0 };
}

/** A pending payment past its hold has expired and its seats are released. */
export function isHoldExpired(attemptAtMs: number | null, now: number): boolean {
  return attemptAtMs !== null && now - attemptAtMs > RESERVATION_MINUTES * 60_000;
}

/** Human-readable booking reference: 8 characters with no look-alikes (no 0, O, 1, I). */
const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function bookingReference(bytes: Uint8Array): string {
  if (bytes.length < 8) throw new Error("Need 8 random bytes for a booking reference.");
  let out = "";
  for (let i = 0; i < 8; i++) out += REF_ALPHABET[bytes[i] % REF_ALPHABET.length];
  return out;
}

export function isBookingReference(v: unknown): v is string {
  return typeof v === "string" && /^[A-HJ-NP-Z2-9]{8}$/.test(v);
}
