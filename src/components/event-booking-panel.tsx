/**
 * Booking panel for an event page (EventsHub homepage booking procedure, sections 2-6, 8).
 * Ticket categories with their own availability, quantity, a total that includes the
 * service fee, attendee details, a refund-policy tick, M-Pesa payment that stays pending
 * until verified, and a status that the buyer can follow and retry safely.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { registerForEventFn } from "@/lib/news/api-functions";
import { bookingStatusFn, startPaidBookingFn } from "@/lib/news/eventshub-completion-function";
import { availability, bookingTotals, canRetry, ticketSelection } from "@/lib/news/event-booking-rules";
import { TicketQr } from "@/components/ticket-qr";

type TicketType = { id: string; name: string; priceCents: number; capacity: number | null; sold: number; maxPerBuyer: number; salesStart: string | null; salesEnd: string | null };
type Status = { bookingRef: string; eventTitle: string; status: string; tone: string; tickets: { code: string; status: string; checkedIn: boolean }[]; canRetry: boolean; totals: { subtotalCents: number; feeCents: number; totalCents: number } };

const POLL_MS = 4000;
const POLL_MAX = 45; // about three minutes
const DEFAULT_POLICY = "Tickets are non-refundable except where the organiser cancels the event or the refund policy above applies. The service fee is never refundable.";

const kes = (cents: number) => `KES ${(cents / 100).toLocaleString("en-KE", { maximumFractionDigits: 0 })}`;

function toneClass(tone: string) {
  return ({
    confirmed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    pending: "bg-amber-50 text-amber-900 ring-amber-200",
    failed: "bg-rose-50 text-rose-800 ring-rose-200",
    refund: "bg-sky-50 text-sky-900 ring-sky-200",
    refunded: "bg-slate-100 text-slate-800 ring-slate-200",
    cancelled: "bg-slate-100 text-slate-700 ring-slate-200",
  } as Record<string, string>)[tone] || "bg-slate-100 text-slate-800 ring-slate-200";
}

export function EventBookingPanel({ event }: { event: any }) {
  const { user } = useCurrentUserState();
  const storageKey = `ll-booking-${event.id}`;
  const types: TicketType[] = useMemo(
    () =>
      event.ticketTypes?.length
        ? event.ticketTypes
        : [{ id: "", name: "Admission", priceCents: Number(event.priceCents) || 0, capacity: null, sold: 0, maxPerBuyer: 10, salesStart: null, salesEnd: null }],
    [event.ticketTypes, event.priceCents],
  );
  const isPaid = event.isFree === false && Number(event.priceCents) > 0 || types.some((t) => t.priceCents > 0);
  const [typeId, setTypeId] = useState<string>(types[0]?.id || "");
  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [mpesa, setMpesa] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const questions: { id: string; label: string; type: "text" | "choice"; required: boolean; options: string[] }[] = event.bookingQuestions || [];
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [status, setStatus] = useState<Status | null>(null);
  const polls = useRef(0);

  const selected = types.find((t) => t.id === typeId) || types[0];
  const remainingType = selected && selected.capacity !== null ? selected.capacity - selected.sold : null;
  const now = Date.now();
  const eventState = availability({
    now,
    startsAt: Date.parse(event.startsAt),
    bookingDeadline: event.bookingDeadline ? Date.parse(event.bookingDeadline) : null,
    eventCapacity: Number(event.capacity) || 0,
    registrationCount: Number(event.registrationCount) || 0,
    reserved: Number(event.reservedPlaces) || 0,
    typeRemaining: remainingType,
    salesOpen: true,
  });
  const sel = selected
    ? ticketSelection({
        enabled: true,
        salesStart: selected.salesStart ? Date.parse(selected.salesStart) : null,
        salesEnd: selected.salesEnd ? Date.parse(selected.salesEnd) : null,
        now,
        quantity: qty,
        maxPerBuyer: selected.maxPerBuyer,
        remaining: remainingType,
      })
    : { ok: false as const, reason: "Choose a ticket." };
  const totals = bookingTotals(selected?.priceCents || 0, qty, Number(event.serviceFeePct) || 0);
  const bookable = eventState.state === "available" || eventState.state === "limited";

  // Prefill for signed-in readers; they can change it.
  useEffect(() => {
    if (user) {
      setName((v) => v || user.displayName || "");
      setEmail((v) => v || user.primaryEmail || "");
    }
  }, [user?.id]);

  // Resume following a booking started earlier (for example after a page refresh).
  useEffect(() => {
    try {
      const ref = window.localStorage.getItem(storageKey);
      if (ref) setStatus((s) => s || ({ bookingRef: ref } as any));
    } catch {
      /* storage unavailable */
    }
  }, [storageKey]);

  // Follow the booking status until the payment is verified or fails.
  useEffect(() => {
    if (!status?.bookingRef) return;
    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      polls.current += 1;
      void bookingStatusFn({ data: { bookingRef: status.bookingRef } })
        .then((s: any) => {
          if (cancelled || !s) return;
          setStatus(s);
          const finished = s.tone !== "pending" || polls.current >= POLL_MAX;
          if (finished) {
            try {
              if (s.tone === "confirmed" || s.tone === "failed" || s.tone === "cancelled" || s.tone === "refunded") window.localStorage.removeItem(storageKey);
            } catch {
              /* ignore */
            }
          } else timer = setTimeout(tick, POLL_MS);
        })
        .catch(() => {
          if (!cancelled) timer = setTimeout(tick, POLL_MS * 2);
        });
    };
    let timer: ReturnType<typeof setTimeout> = setTimeout(tick, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status?.bookingRef]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (!agreed) return setMsg("Please accept the refund policy to continue.");
    if (!sel.ok) return setMsg(sel.reason);
    if (!bookable) return setMsg(eventState.reason);
    setBusy(true);
    try {
      if (!isPaid) {
        const r: any = await registerForEventFn({ data: { eventId: event.id, name, email, phone, answers } });
        setMsg(r?.message || "Registration received.");
      } else {
        const r: any = await startPaidBookingFn({ data: { eventId: event.id, ticketTypeId: selected?.id || "", name, email, phone: mpesa || phone, tickets: qty, answers } });
        try {
          window.localStorage.setItem(storageKey, r.bookingRef);
        } catch {
          /* ignore */
        }
        polls.current = 0;
        setStatus({ bookingRef: r.bookingRef, eventTitle: event.title, status: "Pending payment", tone: "pending", tickets: [], canRetry: false, totals: r.totals });
        setMsg(r.message);
      }
    } catch (ex: any) {
      setMsg(ex?.message || "Booking failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const input = "w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none";
  const stateTone = eventState.state === "available" ? "bg-emerald-50 text-emerald-800" : eventState.state === "limited" ? "bg-amber-50 text-amber-900" : "bg-rose-50 text-rose-800";

  if (event.status === "cancelled") {
    return (
      <section id="book" className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-5">
        <h2 className="font-serif text-xl font-semibold text-rose-900">This event has been cancelled</h2>
        <p className="mt-2 text-sm text-rose-900">Bookings are closed. Paid bookings are refunded through the organiser's approved refund process. See <Link to="/events/tickets" className="font-semibold underline">My tickets</Link> for your booking status.</p>
      </section>
    );
  }

  return (
    <section id="book" className="mt-8 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-semibold text-slate-900">{isPaid ? "Book tickets" : "Register"}</h2>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${stateTone}`}>{eventState.reason}</span>
      </div>
      {event.bookingDeadline ? (
        <p className="mt-1 text-xs text-slate-500">Booking closes {new Date(event.bookingDeadline).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" })}.</p>
      ) : null}

      {status?.bookingRef && status.status ? (
        <div className={`mt-4 rounded-xl p-4 ring-1 ${toneClass(status.tone)}`} role="status" aria-live="polite">
          <p className="font-bold">{status.status}</p>
          <p className="mt-1 text-sm">Booking reference <span className="font-mono font-bold tracking-widest">{status.bookingRef}</span></p>
          {status.tone === "pending" ? <p className="mt-1 text-sm">Enter your M-Pesa PIN on your phone to confirm. Keep this page open, or check back later with your reference.</p> : null}
          {status.tone === "confirmed" && status.tickets?.length ? (
            <ul className="mt-2 space-y-3 text-sm">
              {status.tickets.map((t) => (
                <li key={t.code} className="flex flex-wrap items-center gap-3">
                  <TicketQr code={t.code} size={120} />
                  <div>
                    <p className="font-mono font-bold">{t.code}</p>
                    <p className="text-xs">{t.checkedIn ? "Used" : "Valid. Show this QR code at the entrance."}</p>
                  </div>
                </li>
              ))}
              <li className="pt-1"><Link to="/events/tickets" className="font-semibold underline">Open My tickets</Link></li>
            </ul>
          ) : null}
          {status.canRetry ? <p className="mt-2 text-sm">The payment did not go through. You can try again below. No money was taken twice.</p> : null}
        </div>
      ) : null}

      {eventState.state === "sold_out" || eventState.state === "sales_closed" || eventState.state === "event_started" ? (
        <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{eventState.reason}</p>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-4">
          {isPaid ? (
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-slate-900">Ticket category</legend>
              {types.map((t) => {
                const left = t.capacity === null ? null : t.capacity - t.sold;
                const soldOut = left !== null && left <= 0;
                return (
                  <label key={t.id || t.name} className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 ${typeId === t.id ? "border-indigo-500 ring-2 ring-indigo-200" : "border-slate-200"} ${soldOut ? "opacity-60" : ""}`}>
                    <span className="flex items-center gap-3">
                      <input type="radio" name="ticket" value={t.id} checked={typeId === t.id} disabled={soldOut} onChange={() => { setTypeId(t.id); setQty(1); }} />
                      <span>
                        <span className="block font-semibold text-slate-900">{t.name}</span>
                        <span className="block text-xs text-slate-500">{soldOut ? "Sold out" : left !== null && left <= 10 ? `Only ${left} left` : "Available"} · up to {t.maxPerBuyer} per booking</span>
                      </span>
                    </span>
                    <span className="font-bold text-slate-900">{t.priceCents > 0 ? kes(t.priceCents) : "Free"}</span>
                  </label>
                );
              })}
            </fieldset>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            {isPaid ? (
              <label className="text-sm">
                <span className="mb-1 block font-semibold text-slate-900">Quantity</span>
                <select className={input} value={qty} onChange={(e) => setQty(Number(e.target.value))}>
                  {Array.from({ length: Math.max(1, Math.min(selected?.maxPerBuyer || 10, remainingType ?? 10)) }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
            ) : null}
          </div>

          {isPaid ? (
            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between"><span>Tickets ({qty})</span><span>{kes(totals.subtotalCents)}</span></div>
              <div className="flex justify-between"><span>Service fee{Number(event.serviceFeePct) ? ` (${event.serviceFeePct}%)` : ""}</span><span>{kes(totals.feeCents)}</span></div>
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base font-bold"><span>Total</span><span>{kes(totals.totalCents)}</span></div>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <input className={input} required placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
            <input className={input} required type="email" placeholder="Email for your tickets" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className={input} placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />
            {isPaid ? (
              <input className={input} required placeholder="M-Pesa number, for example 0712 345 678" value={mpesa} onChange={(e) => setMpesa(e.target.value)} />
            ) : null}
          </div>

          <label className="flex items-start gap-2 text-xs text-slate-600">
            <input type="checkbox" className="mt-0.5" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>I have read the refund policy: {event.refundPolicy || DEFAULT_POLICY}</span>
          </label>

          {questions.length ? (
            <fieldset className="space-y-3 rounded-xl border border-slate-200 p-4">
              <legend className="px-1 text-sm font-semibold text-slate-900">Questions from the organiser</legend>
              {questions.map((q) => (
                <label key={q.id} className="block text-sm">
                  <span className="mb-1 block font-medium text-slate-900">{q.label}{q.required ? " *" : ""}</span>
                  {q.type === "choice" ? (
                    <select className={input} required={q.required} value={answers[q.id] || ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}>
                      <option value="">Choose one</option>
                      {q.options.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input className={input} required={q.required} maxLength={300} value={answers[q.id] || ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
                  )}
                </label>
              ))}
            </fieldset>
          ) : null}

          {!sel.ok ? <p className="text-sm text-rose-700">{sel.reason}</p> : null}
          {msg ? <p role="status" className="text-sm text-indigo-800">{msg}</p> : null}

          <button type="submit" disabled={busy || !sel.ok || !bookable || !agreed || (status?.tone === "pending")} className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? "Working…" : isPaid ? `Pay ${kes(totals.totalCents)} with M-Pesa` : event.registrationLabel || "Register free"}
          </button>
          {status?.canRetry ? <p className="text-center text-xs text-slate-500">Retrying creates a new payment request for the same booking.</p> : null}
        </form>
      )}
    </section>
  );
}
