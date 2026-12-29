/**
 * Desk: EventsHub events management. Every event with its numbers, filters, one event in
 * detail (categories, bookings, refunds), approve/reject/feature, cancellation with refunds,
 * and an attendee export. Admins only; every change is audited.
 */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { adminModerateEventFn } from "@/lib/news/eventshub-function";
import { adminCancelEventFn, adminEventDetailFn, adminExportAttendeesFn, adminListEventsFn, adminUpdateEventTermsFn } from "@/lib/news/events-admin-function";

type QDraft = { id: string; label: string; type: "text" | "choice"; required: boolean; optionsText: string };
const blankQuestion = (): QDraft => ({ id: "", label: "", type: "text", required: false, optionsText: "" });

export const Route = createFileRoute("/desk/eventshub-events")({
  head: () => ({ meta: [{ title: "EventsHub events · Desk" }, { name: "robots", content: "noindex" }] }),
  component: EventsManagement,
});

const STATUSES = ["all", "pending", "published", "rejected", "cancelled", "archived", "draft"];
const kes = (cents: number) => `KES ${(Number(cents || 0) / 100).toLocaleString("en-KE")}`;

function StatusPill({ status }: { status: string }) {
  const tone: Record<string, string> = {
    published: "bg-emerald-100 text-emerald-800",
    pending: "bg-amber-100 text-amber-900",
    rejected: "bg-rose-100 text-rose-800",
    cancelled: "bg-slate-200 text-slate-800",
    draft: "bg-slate-100 text-slate-600",
    archived: "bg-slate-100 text-slate-500",
  };
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${tone[status] || "bg-slate-100"}`}>{status}</span>;
}

function EventsManagement() {
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [events, setEvents] = useState<any[] | null>(null);
  const [detail, setDetail] = useState<any | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [questions, setQuestions] = useState<QDraft[]>([]);

  const load = () =>
    adminListEventsFn({ data: { status, query } })
      .then((r: any) => setEvents(Array.isArray(r) ? r : []))
      .catch((e: any) => setMsg(e?.message || "Could not load events."));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const open = (id: string) =>
    adminEventDetailFn({ data: { eventId: id } })
      .then((d: any) => {
        setDetail(d);
        setQuestions((d.event.bookingQuestions || []).map((q: any) => ({ id: q.id, label: q.label, type: q.type, required: q.required, optionsText: (q.options || []).join(", ") })));
      })
      .catch((e: any) => setMsg(e?.message || "Could not open the event."));

  const act = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true);
    try {
      await fn();
      setMsg(ok);
      await load();
      if (detail) await open(detail.event.id);
    } catch (e: any) {
      setMsg(e?.message || "Action failed.");
    } finally {
      setBusy(false);
    }
  };

  const moderate = (id: string, action: "approve" | "reject" | "feature" | "unfeature") => {
    const note = action === "reject" ? window.prompt("Reason for rejecting (the organiser sees it)") ?? "" : "";
    return act(() => adminModerateEventFn({ data: { id, action, note } } as any), `Event ${action === "feature" ? "featured" : action === "unfeature" ? "unfeatured" : action + "d"}.`);
  };

  const cancel = (id: string) => {
    const reason = window.prompt("Reason for cancelling. Every paid attendee gets a refund request, and attendees see this reason.") ?? "";
    if (!reason.trim()) return;
    if (!window.confirm("Cancel this event? This cannot be undone.")) return;
    return act(() => adminCancelEventFn({ data: { eventId: id, reason } }), "Event cancelled. Refund requests are waiting in EventsHub finance.");
  };

  const exportCsv = async (id: string, title: string) => {
    const csv: string = await adminExportAttendeesFn({ data: { eventId: id } } as any);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendees-${title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <h1 className="font-serif text-2xl font-bold">EventsHub events</h1>
      <p className="mt-1 text-sm text-neutral-600">Every event, its bookings and money, with the actions an administrator needs. Each action is recorded in the audit trail.</p>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="text-sm">Status
          <select className="ml-2 rounded border px-2 py-1" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); void load(); }}>
          <label className="text-sm">Search
            <input className="ml-2 rounded border px-2 py-1" placeholder="Title, organiser or slug" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <button type="submit" className="rounded border px-3 py-1 text-sm">Search</button>
        </form>
      </div>

      {msg ? <p role="status" className="mt-3 rounded-md bg-neutral-100 p-2 text-sm">{msg}</p> : null}
      {!events ? <p className="mt-4 text-sm text-neutral-500">Loading…</p> : null}

      {events ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-xs">
            <thead className="text-neutral-500">
              <tr className="border-b">
                <th className="py-2">Event</th><th>Organiser</th><th>Starts</th><th>Status</th>
                <th>Tickets sold</th><th>Revenue</th><th>Pending pay</th><th>Checked in</th><th>Refunds open</th><th>Flags</th><th></th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id} className="border-b align-top">
                  <td className="py-2 font-medium">{e.title}<br /><span className="text-neutral-500">{e.isFree ? "Free" : kes(e.priceCents)}{e.capacity ? ` · capacity ${e.capacity}` : ""}</span></td>
                  <td>{e.organizer || "—"}</td>
                  <td className="whitespace-nowrap">{e.startsAt ? new Date(e.startsAt).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" }) : "—"}</td>
                  <td><StatusPill status={e.status} /></td>
                  <td>{e.ticketsSold}</td>
                  <td>{kes(e.revenueCents)}</td>
                  <td>{e.pendingPayments}</td>
                  <td>{e.checkedIn}</td>
                  <td className={e.refundsOpen ? "font-bold text-rose-700" : ""}>{e.refundsOpen}</td>
                  <td className="space-x-1">{e.featured ? <span className="rounded bg-indigo-100 px-1">featured</span> : null}{e.editorPick ? <span className="rounded bg-amber-100 px-1">pick</span> : null}</td>
                  <td className="space-x-2 whitespace-nowrap">
                    <button className="underline" onClick={() => void open(e.id)}>Details</button>
                    {e.status === "pending" ? <button className="underline" disabled={busy} onClick={() => void moderate(e.id, "approve")}>Approve</button> : null}
                    {e.status === "pending" ? <button className="text-rose-700 underline" disabled={busy} onClick={() => void moderate(e.id, "reject")}>Reject</button> : null}
                    {e.status === "published" ? <button className="underline" disabled={busy} onClick={() => void moderate(e.id, e.featured ? "unfeature" : "feature")}>{e.featured ? "Unfeature" : "Feature"}</button> : null}
                  </td>
                </tr>
              ))}
              {!events.length ? <tr><td colSpan={11} className="py-6 text-neutral-500">No events match.</td></tr> : null}
            </tbody>
          </table>
        </div>
      ) : null}

      {detail ? (
        <section className="mt-8 rounded-2xl border p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-bold">{detail.event.title}</h2>
              <p className="text-sm text-neutral-600"><StatusPill status={detail.event.status} /> · {detail.event.organizer || "No organiser name"} · {detail.event.startsAt ? new Date(detail.event.startsAt).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" }) : ""}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="rounded border px-3 py-1 text-sm" onClick={() => void exportCsv(detail.event.id, detail.event.title)}>Export attendees (CSV)</button>
              {detail.event.status !== "cancelled" ? <button className="rounded border border-rose-300 px-3 py-1 text-sm text-rose-800" disabled={busy} onClick={() => void cancel(detail.event.id)}>Cancel event</button> : null}
              <button className="rounded border px-3 py-1 text-sm" onClick={() => setDetail(null)}>Close</button>
            </div>
          </div>

          <form
            className="mt-6 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const bookingQuestions = JSON.stringify(questions.map((q) => ({ id: q.id, label: q.label, type: q.type, required: q.required, options: q.optionsText.split(",").map((x) => x.trim()).filter(Boolean) })));
              void act(() => adminUpdateEventTermsFn({ data: { eventId: detail.event.id, refundPolicy: String(f.get("refundPolicy") || ""), directionsUrl: String(f.get("directionsUrl") || ""), bookingDeadline: String(f.get("bookingDeadline") || ""), bookingQuestions } }), "Terms and questions saved. Attendees see them before paying.");
            }}
          >
            <h3 className="font-semibold sm:col-span-2">Booking terms shown to attendees</h3>
            <label className="text-xs sm:col-span-2">Refund policy
              <textarea name="refundPolicy" defaultValue={detail.event.refundPolicy} rows={3} className="mt-1 w-full rounded border px-2 py-1 text-sm" placeholder="Leave empty to show the standard policy." />
            </label>
            <label className="text-xs">Directions (https link)
              <input name="directionsUrl" defaultValue={detail.event.directionsUrl} className="mt-1 w-full rounded border px-2 py-1 text-sm" placeholder="https://maps.google.com/..." />
            </label>
            <label className="text-xs">Booking closes
              <input name="bookingDeadline" type="datetime-local" defaultValue={detail.event.bookingDeadline ? detail.event.bookingDeadline.slice(0, 16) : ""} className="mt-1 w-full rounded border px-2 py-1 text-sm" />
            </label>
            <div className="sm:col-span-2 space-y-2 rounded-lg border bg-white p-3">
              <h4 className="text-sm font-semibold">Questions for attendees (up to 8)</h4>
              <p className="text-xs text-neutral-500">Text questions take a short answer. Choice questions need at least two options, separated by commas.</p>
              {questions.map((q, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-[2fr_1fr_auto_2fr_auto] sm:items-center">
                  <input aria-label={`Question ${i + 1} label`} className="rounded border px-2 py-1 text-sm" placeholder="Question" value={q.label} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                  <select aria-label={`Question ${i + 1} type`} className="rounded border px-2 py-1 text-sm" value={q.type} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, type: e.target.value as "text" | "choice" } : x)))}>
                    <option value="text">Short answer</option>
                    <option value="choice">Choice</option>
                  </select>
                  <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={q.required} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, required: e.target.checked } : x)))} /> Required</label>
                  <input aria-label={`Question ${i + 1} options`} disabled={q.type !== "choice"} className="rounded border px-2 py-1 text-sm disabled:bg-neutral-100" placeholder="Options, comma separated" value={q.optionsText} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, optionsText: e.target.value } : x)))} />
                  <button type="button" className="text-xs text-rose-700 underline" onClick={() => setQuestions(questions.filter((_, j) => j !== i))}>Remove</button>
                </div>
              ))}
              {questions.length < 8 ? <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => setQuestions([...questions, blankQuestion()])}>Add question</button> : null}
            </div>
            <div className="sm:col-span-2"><button type="submit" disabled={busy} className="rounded bg-neutral-900 px-3 py-1.5 text-sm font-bold text-white disabled:opacity-50">Save terms and questions</button></div>
          </form>

          <h3 className="mt-6 font-semibold">Ticket categories</h3>
          <table className="mt-2 w-full text-left text-xs">
            <thead className="text-neutral-500"><tr><th className="py-1">Name</th><th>Price</th><th>Sold</th><th>Capacity</th><th>Per buyer</th><th>On sale</th></tr></thead>
            <tbody>
              {detail.types.map((t: any) => (
                <tr key={t.id} className="border-t"><td className="py-1">{t.name}</td><td>{t.priceCents ? kes(t.priceCents) : "Free"}</td><td>{t.sold}</td><td>{t.capacity ?? "No limit"}</td><td>{t.maxPerBuyer}</td><td>{t.enabled ? "Yes" : "No"}</td></tr>
              ))}
              {!detail.types.length ? <tr><td colSpan={6} className="py-2 text-neutral-500">No ticket categories. The event uses its default price.</td></tr> : null}
            </tbody>
          </table>

          <h3 className="mt-6 font-semibold">Bookings ({detail.bookings.length})</h3>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-xs">
              <thead className="text-neutral-500"><tr><th className="py-1">Reference</th><th>Attendee</th><th>Tickets</th><th>Subtotal</th><th>Fee</th><th>Status</th><th>Checked in</th><th>Receipt</th></tr></thead>
              <tbody>
                {detail.bookings.map((b: any) => (
                  <tr key={b.id} className="border-t">
                    <td className="py-1 font-mono">{b.bookingRef || "—"}</td>
                    <td>{b.name}<br /><span className="text-neutral-500">{b.email}</span></td>
                    <td>{b.tickets}</td>
                    <td>{kes(b.subtotalCents)}</td>
                    <td>{kes(b.feeCents)}</td>
                    <td>{b.statusLabel}</td>
                    <td>{b.checkedIn}</td>
                    <td className="font-mono">{b.paymentRef || "—"}</td>
                  </tr>
                ))}
                {!detail.bookings.length ? <tr><td colSpan={8} className="py-2 text-neutral-500">No bookings yet.</td></tr> : null}
              </tbody>
            </table>
          </div>

          <h3 className="mt-6 font-semibold">Refund requests ({detail.refunds.length})</h3>
          <ul className="mt-2 space-y-1 text-xs">
            {detail.refunds.map((r: any) => <li key={r.id}>{kes(r.amountCents)} · {r.status} · requested by {r.requestedBy} · {r.reason || "no reason"}{r.providerRef ? ` · ref ${r.providerRef}` : ""}</li>)}
            {!detail.refunds.length ? <li className="text-neutral-500">None.</li> : null}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
