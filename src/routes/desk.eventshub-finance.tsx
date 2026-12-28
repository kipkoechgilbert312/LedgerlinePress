/** Desk: EventsHub payout approvals and refund decisions. Admins only; every action is audited. */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { decideRefundFn, decideWithdrawalFn, listAdminFinanceFn, resolveRefundDueFn } from "@/lib/news/eventshub-completion-function";

export const Route = createFileRoute("/desk/eventshub-finance")({
  head: () => ({ meta: [{ title: "EventsHub payouts & refunds · Desk" }, { name: "robots", content: "noindex" }] }),
  component: EventsHubFinance,
});

const money = (c: number) => `KES ${(Number(c || 0) / 100).toLocaleString()}`;

function EventsHubFinance() {
  const [data, setData] = useState<{ withdrawals: any[]; refunds: any[] } | null>(null);
  const [msg, setMsg] = useState("");
  const load = () => listAdminFinanceFn().then((d: any) => setData(d)).catch((e: any) => setMsg(e?.message || "Could not load."));
  useEffect(() => {
    void load();
  }, []);

  const act = (p: Promise<unknown>, ok: string) =>
    p.then(() => {
      setMsg(ok);
      return load();
    }).catch((e: any) => setMsg(e?.message || "Action failed."));

  const ask = (label: string) => window.prompt(label) ?? "";

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <h1 className="font-serif text-2xl font-bold">EventsHub payouts and refunds</h1>
      <p className="mt-1 max-w-3xl text-sm text-neutral-600">
        Approve a payout, then send the money and record its reference. A refund needs the reference of the money sent back. Every decision is recorded in the audit trail.
      </p>
      {msg ? <p role="status" className="mt-3 rounded-md bg-neutral-100 p-2 text-sm">{msg}</p> : null}
      {!data ? <p className="mt-4 text-sm text-neutral-500">Loading…</p> : null}

      {data ? (
        <>
          <section className="mt-6">
            <h2 className="text-lg font-semibold">Payout requests</h2>
            <table className="mt-2 w-full text-left text-sm">
              <thead className="text-xs uppercase text-neutral-500"><tr><th className="py-1">Organiser</th><th>Amount</th><th>Method</th><th>Destination</th><th>Status</th><th>Reference</th><th></th></tr></thead>
              <tbody>
                {data.withdrawals.map((w) => (
                  <tr key={w.id} className="border-t">
                    <td className="py-1">{w.organizer_name || w.organizer_id}</td>
                    <td>{money(w.amount_cents)}</td>
                    <td>{w.method}</td>
                    <td className="text-xs">{w.destination}</td>
                    <td>{w.status}</td>
                    <td className="text-xs">{w.provider_ref || "—"}</td>
                    <td className="space-x-2 whitespace-nowrap">
                      {w.status === "pending" ? (
                        <>
                          <button className="underline" onClick={() => void act(decideWithdrawalFn({ data: { withdrawalId: w.id, action: "approve" } }), "Payout approved.")}>Approve</button>
                          <button className="text-rose-700 underline" onClick={() => { const note = ask("Reason for rejecting (optional)"); void act(decideWithdrawalFn({ data: { withdrawalId: w.id, action: "reject", note } }), "Payout rejected. Funds returned to the organiser."); }}>Reject</button>
                        </>
                      ) : null}
                      {w.status === "approved" ? (
                        <>
                          <button className="underline" onClick={() => { const ref = ask("Payment reference of the money sent"); if (ref) void act(decideWithdrawalFn({ data: { withdrawalId: w.id, action: "mark_paid", providerRef: ref } }), "Payout marked paid."); }}>Mark paid</button>
                          <button className="text-rose-700 underline" onClick={() => void act(decideWithdrawalFn({ data: { withdrawalId: w.id, action: "reject" } }), "Payout rejected. Funds returned to the organiser.")}>Reject</button>
                        </>
                      ) : null}
                    </td>
                  </tr>
                ))}
                {!data.withdrawals.length ? <tr><td colSpan={7} className="py-4 text-neutral-500">No payout requests.</td></tr> : null}
              </tbody>
            </table>
          </section>

          <section className="mt-8">
            <h2 className="text-lg font-semibold">Paid but no place (refund due)</h2>
            <p className="mt-1 text-xs text-neutral-600">These were paid after the event had filled, so the organiser was not credited. Refund them through your M-Pesa channel, then record the reference here.</p>
            <table className="mt-2 w-full text-left text-sm">
              <thead className="text-xs uppercase text-neutral-500"><tr><th className="py-1">Event</th><th>Attendee</th><th>Amount</th><th>Receipt</th><th></th></tr></thead>
              <tbody>
                {(data.refundDue || []).map((b: any) => (
                  <tr key={b.id} className="border-t">
                    <td className="py-1">{b.event_title}</td>
                    <td className="text-xs">{b.attendee_name}<br />{b.attendee_email}</td>
                    <td>{money(b.amount_cents)}</td>
                    <td className="text-xs">{b.payment_ref || "—"}</td>
                    <td>
                      <button className="underline" onClick={() => {
                        const ref = ask("Reference of the refund you sent");
                        if (!ref) return;
                        const note = ask("Note (optional)");
                        void act(resolveRefundDueFn({ data: { registrationId: b.id, providerRef: ref, note } }), "Refund recorded.");
                      }}>Record refund sent</button>
                    </td>
                  </tr>
                ))}
                {!(data.refundDue || []).length ? <tr><td colSpan={5} className="py-4 text-neutral-500">Nothing waiting.</td></tr> : null}
              </tbody>
            </table>
          </section>

          <section className="mt-8">
            <h2 className="text-lg font-semibold">Refund requests</h2>
            <table className="mt-2 w-full text-left text-sm">
              <thead className="text-xs uppercase text-neutral-500"><tr><th className="py-1">Event</th><th>Attendee</th><th>Amount</th><th>Requested by</th><th>Status</th><th>Reference</th><th></th></tr></thead>
              <tbody>
                {data.refunds.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="py-1">{r.event_title || r.event_id}</td>
                    <td className="text-xs">{r.attendee_name}<br />{r.attendee_email}</td>
                    <td>{money(r.amount_cents)}</td>
                    <td className="text-xs">{r.requested_role}</td>
                    <td>{r.status}</td>
                    <td className="text-xs">{r.provider_ref || "—"}</td>
                    <td className="space-x-2 whitespace-nowrap">
                      {r.status === "requested" ? (
                        <>
                          <button className="underline" onClick={() => { const ref = ask("Refund payment reference (the money sent back)"); if (ref) void act(decideRefundFn({ data: { requestId: r.id, action: "approve", providerRef: ref } }), "Refund recorded and places released."); }}>Approve and record refund</button>
                          <button className="text-rose-700 underline" onClick={() => void act(decideRefundFn({ data: { requestId: r.id, action: "reject" } }), "Refund rejected.")}>Reject</button>
                        </>
                      ) : null}
                    </td>
                  </tr>
                ))}
                {!data.refunds.length ? <tr><td colSpan={7} className="py-4 text-neutral-500">No refund requests.</td></tr> : null}
              </tbody>
            </table>
          </section>
        </>
      ) : null}
    </main>
  );
}
