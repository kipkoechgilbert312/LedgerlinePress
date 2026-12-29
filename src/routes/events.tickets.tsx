/**
 * Attendee ticket history (EventsHub). Signed-in readers see their own tickets. Guests
 * prove a booking with their email and a ticket code or M-Pesa receipt. Refunds can be
 * requested by the account that made the booking.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { guestTicketHistoryFn, myTicketHistoryFn, requestRefundFn } from "@/lib/news/eventshub-completion-function";
import { refundEligibility } from "@/lib/news/eventshub-rules";
import { bookingStatusView } from "@/lib/news/event-booking-rules";
import { btnClass, inputClass } from "@/components/ui";
import { TicketQr } from "@/components/ticket-qr";

export const Route = createFileRoute("/events/tickets")({
  head: () => ({ meta: [{ title: "My tickets · EventsHub" }, { name: "robots", content: "noindex" }] }),
  component: TicketsPage,
});

type Group = { eventId: string; eventTitle: string; eventStartsAt: string; tickets: any[] };

function TicketsPage() {
  const { user, isPending } = useCurrentUserState();
  const [mine, setMine] = useState<Group[] | null>(null);
  const [guest, setGuest] = useState<Group[] | null>(null);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [receipt, setReceipt] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (isPending || !user) return;
    void myTicketHistoryFn().then((g: any) => setMine(Array.isArray(g) ? g : [])).catch((e: any) => setMsg(e?.message || "Could not load your tickets."));
  }, [user?.id, isPending]);

  const refund = (registrationId: string) => {
    const reason = window.prompt("Why do you want a refund? (optional)") ?? "";
    void requestRefundFn({ data: { registrationId, by: "attendee", reason } })
      .then(() => setMsg("Refund requested. The organiser and EventsHub will review it."))
      .catch((e: any) => setMsg(e?.message || "Refund could not be requested."));
  };

  const renderGroups = (groups: Group[], canRefund: boolean) => (
    <div className="mt-4 space-y-4">
      {groups.map((g) => (
        <section key={g.eventId} className="rounded-2xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold text-slate-900">{g.eventTitle}</h3>
          <p className="text-xs text-slate-500">{g.eventStartsAt ? new Date(g.eventStartsAt).toLocaleString() : ""}</p>
          <ul className="mt-2 divide-y divide-slate-100 text-sm">
            {g.tickets.map((t: any) => {
              const eligible = canRefund && t.registrationId && refundEligibility({
                registrationStatus: t.registrationStatus,
                refundStatus: t.refundStatus || "",
                eventStartsAt: g.eventStartsAt ? Date.parse(g.eventStartsAt) : null,
                now: Date.now(),
                ticketStatuses: [t.status],
              }).ok;
              return (
                <li key={t.code} className="flex flex-wrap items-center justify-between gap-3 py-2">
                  <TicketQr code={t.code} size={96} />
                  <span className="font-mono">{t.code}</span>
                  <span className="text-xs uppercase text-slate-600">{t.status === "valid" ? "valid" : t.status}</span>
                  <span className="text-xs text-slate-600">{bookingStatusView(t.registrationStatus, t.refundStatus || "").label}</span>
                  {eligible ? (
                    <button type="button" className="text-xs font-semibold text-rose-700 underline" onClick={() => refund(t.registrationId)}>Request refund</button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );

  return (
    <SiteFrame>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-serif text-2xl font-bold text-slate-900">My tickets</h1>
        <p className="mt-1 text-sm text-slate-600">Your tickets and bookings, grouped by event.</p>
        {msg ? <p role="status" className="mt-3 text-sm text-indigo-800">{msg}</p> : null}

        {user ? (
          mine === null ? <p className="mt-4 text-sm text-slate-500">Loading…</p> : mine.length ? renderGroups(mine, true) : <p className="mt-4 text-sm text-slate-600">No tickets on this account yet.</p>
        ) : (
          <p className="mt-4 text-sm text-slate-600">
            <Link to="/login" className="font-semibold text-indigo-700 underline">Sign in</Link> to see every ticket booked with your account.
          </p>
        )}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="font-semibold text-slate-900">Find a booking without signing in</h2>
          <p className="mt-1 text-xs text-slate-600">Enter the email you booked with, and either a ticket code or the M-Pesa receipt for a paid booking.</p>
          <form
            className="mt-3 grid gap-2 sm:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault();
              setMsg("");
              void guestTicketHistoryFn({ data: { email, code, receipt } })
                .then((g: any) => setGuest(Array.isArray(g) ? g : []))
                .catch((ex: any) => setMsg(ex?.message || "Lookup failed."));
            }}
          >
            <input className={inputClass} required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className={inputClass} placeholder="Ticket code" value={code} onChange={(e) => setCode(e.target.value)} />
            <input className={inputClass} placeholder="M-Pesa receipt" value={receipt} onChange={(e) => setReceipt(e.target.value)} />
            <button type="submit" className={btnClass + " sm:col-span-3"}>Find my tickets</button>
          </form>
          {guest !== null ? (guest.length ? renderGroups(guest, false) : <p className="mt-3 text-sm text-slate-600">No booking matches those details.</p>) : null}
          {guest !== null && guest.length ? (
            <p className="mt-2 text-xs text-slate-600">To request a refund, sign in with the account you booked with, or contact the organiser.</p>
          ) : null}
        </section>
      </main>
    </SiteFrame>
  );
}
