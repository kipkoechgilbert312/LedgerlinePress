/** Organiser: bookings to your events, with refund requests where the rules allow. */
import { useEffect, useState } from "react";
import { organizerRegistrationsFn, requestRefundFn } from "@/lib/news/eventshub-completion-function";
import { refundEligibility } from "@/lib/news/eventshub-rules";
import { btnClass } from "@/components/ui";

export function OrganizerBookingsPanel({ startsAtById }: { startsAtById?: Record<string, string> }) {
  const [rows, setRows] = useState<any[] | null>(null);
  const [msg, setMsg] = useState("");
  const load = () => organizerRegistrationsFn().then((r: any) => setRows(Array.isArray(r) ? r : [])).catch((e: any) => setMsg(e?.message || "Could not load bookings."));
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const request = (id: string) => {
    const reason = window.prompt("Reason for the refund (optional)") ?? "";
    void requestRefundFn({ data: { registrationId: id, by: "organiser", reason } })
      .then(() => {
        setMsg("Refund requested. EventsHub will review it.");
        void load();
      })
      .catch((e: any) => setMsg(e?.message || "Refund could not be requested."));
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="font-semibold text-slate-900">Bookings and refunds</h2>
      {msg ? <p role="status" className="mt-2 text-sm text-indigo-800">{msg}</p> : null}
      {rows === null ? <p className="mt-2 text-sm text-slate-500">Loading…</p> : null}
      {rows && !rows.length ? <p className="mt-2 text-sm text-slate-600">No bookings yet.</p> : null}
      {rows && rows.length ? (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-500">
              <tr><th className="py-1">Attendee</th><th>Event</th><th>Tickets</th><th>Amount (cents)</th><th>Status</th><th>Refund</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const startsAt = startsAtById?.[String(r.event_id)] || "";
                const eligible = refundEligibility({
                  registrationStatus: String(r.status),
                  refundStatus: String(r.refund_status || ""),
                  eventStartsAt: startsAt ? Date.parse(startsAt) : null,
                  now: Date.now(),
                  ticketStatuses: [],
                }).ok;
                return (
                  <tr key={r.id} className="border-t border-slate-100">
                    <td className="py-1">{r.attendee_name}<br /><span className="text-slate-500">{r.attendee_email}</span></td>
                    <td>{r.event_title}</td>
                    <td>{r.tickets}</td>
                    <td>{r.amount_cents}</td>
                    <td>{r.status}</td>
                    <td>
                      {r.refund_status ? r.refund_status : eligible ? (
                        <button type="button" className={btnClass + " text-xs"} onClick={() => request(String(r.id))}>Request refund</button>
                      ) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
