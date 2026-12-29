/** Desk: EventsHub audit trail and moderation notes. Admins only. */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { addModerationNoteFn, listEventAuditFn } from "@/lib/news/eventshub-completion-function";
import { listEmailOutboxFn, retryEmailFn } from "@/lib/news/events-admin-function";

export const Route = createFileRoute("/desk/eventshub-audit")({
  head: () => ({ meta: [{ title: "EventsHub audit · Desk" }, { name: "robots", content: "noindex" }] }),
  component: EventsHubAudit,
});

function EventsHubAudit() {
  const [eventId, setEventId] = useState("");
  const [rows, setRows] = useState<any[] | null>(null);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const load = (id: string) => listEventAuditFn({ data: { eventId: id } }).then((r: any) => setRows(Array.isArray(r) ? r : [])).catch((e: any) => setMsg(e?.message || "Could not load the audit trail."));
  const [outbox, setOutbox] = useState<any[] | null>(null);
  const [outboxFilter, setOutboxFilter] = useState("failed");
  const loadOutbox = (status: string) => listEmailOutboxFn({ data: { status } }).then((r: any) => setOutbox(Array.isArray(r) ? r : [])).catch((e: any) => setMsg(e?.message || "Could not load the email outbox."));
  useEffect(() => {
    void load("");
    void loadOutbox(outboxFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <h1 className="font-serif text-2xl font-bold">EventsHub audit trail</h1>
      <p className="mt-1 text-sm text-neutral-600">Every moderation, payment, refund and payout action, newest first. Filter by event id, and add notes to an event.</p>
      {msg ? <p role="status" className="mt-3 rounded-md bg-neutral-100 p-2 text-sm">{msg}</p> : null}
      <form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); void load(eventId); }}>
        <label className="text-sm">Event id<input className="ml-2 rounded border px-2 py-1" value={eventId} onChange={(e) => setEventId(e.target.value)} /></label>
        <button type="submit" className="rounded-md border px-3 py-1 text-sm">Filter</button>
      </form>
      <form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (!eventId) { setMsg("Enter an event id to add a note."); return; } void addModerationNoteFn({ data: { eventId, note } }).then(() => { setNote(""); setMsg("Note added."); return load(eventId); }).catch((err: any) => setMsg(err?.message || "Note could not be saved.")); }}>
        <label className="text-sm">Moderation note<input className="ml-2 w-96 rounded border px-2 py-1" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} /></label>
        <button type="submit" className="rounded-md bg-neutral-900 px-3 py-1 text-sm font-bold text-white">Add note</button>
      </form>
      <section className="mt-8 rounded-2xl border p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-semibold">Email outbox</h2>
            <p className="text-xs text-neutral-500">Booking confirmations, refund and cancellation emails. A failed email stays here until it is sent.</p>
          </div>
          <label className="text-xs">Show
            <select className="ml-2 rounded border px-2 py-1" value={outboxFilter} onChange={(e) => { setOutboxFilter(e.target.value); void loadOutbox(e.target.value); }}>
              <option value="failed">failed</option><option value="queued">queued</option><option value="sent">sent</option><option value="all">all</option>
            </select>
          </label>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-xs">
            <thead className="text-neutral-500"><tr><th className="py-1">When</th><th>To</th><th>Subject</th><th>Status</th><th>Attempts</th><th>Reason</th><th></th></tr></thead>
            <tbody>
              {(outbox || []).map((m) => (
                <tr key={m.id} className="border-t">
                  <td className="py-1 whitespace-nowrap">{new Date(m.created_at).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" })}</td>
                  <td>{m.to_address}</td>
                  <td>{m.subject}</td>
                  <td>{m.status}</td>
                  <td>{m.attempts}</td>
                  <td className="max-w-xs">{m.last_error || "—"}</td>
                  <td>{m.status === "failed" ? <button className="underline" onClick={() => void retryEmailFn({ data: { id: m.id } }).then((r: any) => { setMsg(r.outcome === "sent" ? "Email sent." : "Still not sent. Check the SMTP settings."); return loadOutbox(outboxFilter); }).catch((e: any) => setMsg(e?.message || "Retry failed."))}>Retry</button> : null}</td>
                </tr>
              ))}
              {outbox && !outbox.length ? <tr><td colSpan={7} className="py-3 text-neutral-500">Nothing here.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-xs">
          <thead className="text-neutral-500"><tr><th className="py-1">When</th><th>Actor</th><th>Action</th><th>Entity</th><th>Event</th><th>Detail</th></tr></thead>
          <tbody>
            {(rows || []).map((r) => (
              <tr key={r.id} className="border-t">
                <td className="py-1 whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                <td>{r.actor_name || r.actor_id}</td>
                <td>{r.action}</td>
                <td>{r.entity} {r.entity_id}</td>
                <td>{r.event_id || "—"}</td>
                <td className="max-w-md break-words">{typeof r.detail === "string" ? r.detail : JSON.stringify(r.detail)}</td>
              </tr>
            ))}
            {rows && !rows.length ? <tr><td colSpan={6} className="py-4 text-neutral-500">Nothing recorded yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </main>
  );
}
