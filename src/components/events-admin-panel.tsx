import { useEffect, useState, type ReactNode } from "react";
import { btnClass, inputClass } from "@/components/ui";
import {
  adminEditEventFn,
  adminEventActionFn,
  adminEventDetailFn,
  adminEventLedgerFn,
  adminEventWithdrawalsFn,
  adminEventsDirectoryFn,
  adminOrganizerActionFn,
  adminOrganizersFn,
  adminProcessEventWithdrawalFn,
  adminPromotionsAndCertificatesFn,
  adminVendorActionFn,
  adminVendorApplicationsFn,
} from "@/lib/news/eventshub-admin-function";

type Sub = "events" | "organizers" | "withdrawals" | "ledger" | "vendors" | "promotions";
const SUBS: [Sub, string][] = [
  ["events", "Events"],
  ["organizers", "Organizers"],
  ["withdrawals", "Withdrawals"],
  ["ledger", "Ledger"],
  ["vendors", "Vendors"],
  ["promotions", "Promotions & certificates"],
];

const EVENT_DONE: Record<string, string> = {
  approve: "Event approved and published.",
  reject: "Event rejected.",
  feature: "Event featured.",
  unfeature: "Event unfeatured.",
  unpublish: "Event moved back to draft.",
  delete: "Event removed.",
};
const ORGANIZER_DONE: Record<string, string> = {
  activate: "Organizer activated.",
  deactivate: "Organizer deactivated.",
  block: "Organizer blocked.",
  unblock: "Organizer unblocked.",
};

const kes = (c: number) => `KES ${((Number(c) || 0) / 100).toLocaleString()}`;
const when = (v: string | null | undefined) => (v ? new Date(v).toLocaleString() : "—");

type Notify = { ok: (m: string) => void; fail: (m: string) => void };

/** Full EventsHub management for admins: events, organizers, money, vendors, promotions. */
export function EventsAdminPanel() {
  const [sub, setSub] = useState<Sub>("events");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const notify: Notify = {
    ok: (m) => {
      setErr("");
      setMsg(m);
    },
    fail: (m) => {
      setMsg("");
      setErr(m);
    },
  };
  return (
    <section className="space-y-5 rounded-2xl border border-line bg-white p-5">
      <div>
        <h2 className="font-serif text-2xl text-ink">EventsHub</h2>
        <p className="text-sm text-mute">Review and edit events, manage organizers, approve payouts, vendors and promotions.</p>
      </div>
      {msg && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p>}
      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p>}
      <nav className="flex flex-wrap gap-2 text-sm">
        {SUBS.map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={btnClass + (sub === k ? " bg-indigo-700 text-white" : "")}
            onClick={() => {
              setMsg("");
              setErr("");
              setSub(k);
            }}
          >
            {label}
          </button>
        ))}
      </nav>
      {sub === "events" && <EventsView notify={notify} />}
      {sub === "organizers" && <OrganizersView notify={notify} />}
      {sub === "withdrawals" && <WithdrawalsView notify={notify} />}
      {sub === "ledger" && <LedgerView notify={notify} />}
      {sub === "vendors" && <VendorsView notify={notify} />}
      {sub === "promotions" && <PromotionsView notify={notify} />}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-mute">{children}</p>;
}

function EventsView({ notify }: { notify: Notify }) {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [detail, setDetail] = useState<any>(null);
  const [form, setForm] = useState<any>(null);

  const load = () =>
    adminEventsDirectoryFn({ data: { status: status || undefined, q: q || undefined } })
      .then((r: any) => setRows(Array.isArray(r) ? r : []))
      .catch((e: any) => notify.fail(e?.message || "Could not load events"));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function open(id: string) {
    setSelected(id);
    try {
      const d: any = await adminEventDetailFn({ data: { id } });
      setDetail(d);
      setForm({
        ...d.event,
        startsAt: d.event.startsAt ? String(d.event.startsAt).slice(0, 16) : "",
        endsAt: d.event.endsAt ? String(d.event.endsAt).slice(0, 16) : "",
        priceKes: String((d.event.priceCents || 0) / 100),
      });
    } catch (e: any) {
      notify.fail(e?.message || "Could not open event");
    }
  }

  async function save() {
    try {
      await adminEditEventFn({
        data: {
          id: selected,
          patch: {
            title: form.title,
            description: form.description,
            category: form.category,
            city: form.city,
            locationName: form.locationName,
            locationAddress: form.locationAddress,
            startsAt: form.startsAt || null,
            endsAt: form.endsAt || null,
            organizerName: form.organizerName,
            isFree: form.isFree,
            priceCents: Math.round((Number(form.priceKes) || 0) * 100),
          },
        },
      });
      notify.ok("Event saved.");
      await open(selected);
      await load();
    } catch (e: any) {
      notify.fail(e?.message || "Could not save event");
    }
  }

  async function act(id: string, action: string, needsNote = false) {
    let note = "";
    if (needsNote) {
      note = window.prompt(action === "reject" ? "Reason for rejecting this event?" : "Reason?") || "";
      if (note.trim().length < 3) return notify.fail("A reason of at least 3 characters is required.");
    }
    if (action === "delete" && !window.confirm("Delete this event? Events with ticket sales are hidden, not deleted.")) return;
    try {
      await adminEventActionFn({ data: { id, action, note } });
      notify.ok(EVENT_DONE[action] || "Event updated.");
      await load();
      if (selected === id && action !== "delete") await open(id);
      if (action === "delete") {
        setSelected("");
        setDetail(null);
      }
    } catch (e: any) {
      notify.fail(e?.message || "Action failed");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <select className={inputClass + " max-w-[11rem]"} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="pending">Pending review</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="rejected">Rejected</option>
        </select>
        <input
          className={inputClass + " max-w-xs"}
          placeholder="Search title or organizer"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void load();
          }}
        />
        <button type="button" className={btnClass} onClick={() => void load()}>
          Search
        </button>
      </div>

      {!rows.length ? (
        <Empty>No events match these filters.</Empty>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase text-mute">
              <tr>
                <th className="pb-2 pr-3">Event</th>
                <th className="pb-2 pr-3">Organizer</th>
                <th className="pb-2 pr-3">Starts</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2 pr-3">Tickets</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} className="border-t border-line align-top">
                  <td className="py-2 pr-3">
                    <p className="font-medium">{e.title}</p>
                    {e.featured ? <span className="text-xs text-indigo-700">Featured</span> : null}
                  </td>
                  <td className="py-2 pr-3">{e.organizerName || "—"}</td>
                  <td className="py-2 pr-3">{when(e.startsAt)}</td>
                  <td className="py-2 pr-3 capitalize">
                    {e.status}
                    {e.rejectionNote ? <span className="block text-xs text-mute">{e.rejectionNote}</span> : null}
                  </td>
                  <td className="py-2 pr-3">{e.tickets}</td>
                  <td className="space-x-2 py-2 whitespace-nowrap">
                    <button type="button" className="text-xs font-semibold text-indigo-700 underline" onClick={() => void open(e.id)}>
                      Edit
                    </button>
                    {e.status !== "published" && (
                      <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void act(e.id, "approve")}>
                        Approve
                      </button>
                    )}
                    {e.status !== "rejected" && (
                      <button type="button" className="text-xs font-semibold text-red-700 underline" onClick={() => void act(e.id, "reject", true)}>
                        Reject
                      </button>
                    )}
                    {e.status === "published" && (
                      <button type="button" className="text-xs font-semibold text-slate-600 underline" onClick={() => void act(e.id, "unpublish")}>
                        Unpublish
                      </button>
                    )}
                    <button type="button" className="text-xs font-semibold text-amber-700 underline" onClick={() => void act(e.id, e.featured ? "unfeature" : "feature")}>
                      {e.featured ? "Unfeature" : "Feature"}
                    </button>
                    <button type="button" className="text-xs font-semibold text-red-800 underline" onClick={() => void act(e.id, "delete")}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detail && form && selected && (
        <div className="space-y-4 rounded-xl border border-line p-4">
          <h3 className="font-semibold">Edit: {detail.event.title}</h3>
          <div className="grid gap-3 md:grid-cols-2 text-sm">
            <Field label="Title"><input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="Organizer name"><input className={inputClass} value={form.organizerName} onChange={(e) => setForm({ ...form, organizerName: e.target.value })} /></Field>
            <Field label="Category"><input className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
            <Field label="City"><input className={inputClass} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
            <Field label="Venue"><input className={inputClass} value={form.locationName} onChange={(e) => setForm({ ...form, locationName: e.target.value })} /></Field>
            <Field label="Address"><input className={inputClass} value={form.locationAddress} onChange={(e) => setForm({ ...form, locationAddress: e.target.value })} /></Field>
            <Field label="Starts"><input className={inputClass} type="datetime-local" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} /></Field>
            <Field label="Ends"><input className={inputClass} type="datetime-local" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} /></Field>
            <Field label="Free event">
              <select className={inputClass} value={form.isFree ? "yes" : "no"} onChange={(e) => setForm({ ...form, isFree: e.target.value === "yes" })}>
                <option value="yes">Free</option>
                <option value="no">Paid</option>
              </select>
            </Field>
            <Field label="Price (KES)"><input className={inputClass} value={form.priceKes} onChange={(e) => setForm({ ...form, priceKes: e.target.value })} /></Field>
            <div className="md:col-span-2"><Field label="Description"><textarea className={inputClass} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field></div>
          </div>
          <button type="button" className={btnClass + " bg-indigo-700 text-white"} onClick={() => void save()}>Save changes</button>

          <div className="grid gap-4 md:grid-cols-2 text-sm">
            <div>
              <p className="font-semibold">Ticket types</p>
              {!detail.ticketTypes.length ? <Empty>No ticket types.</Empty> : (
                <ul className="divide-y text-xs">
                  {detail.ticketTypes.map((t: any) => (
                    <li key={t.id} className="flex justify-between py-1">
                      <span>{t.name} · {kes(t.priceCents)}</span>
                      <span>{t.sold}{t.capacity != null ? `/${t.capacity}` : ""} sold</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <p className="font-semibold">Recent ticket holders</p>
              {!detail.tickets.length ? <Empty>No tickets issued.</Empty> : (
                <ul className="divide-y text-xs">
                  {detail.tickets.slice(0, 30).map((t: any) => (
                    <li key={t.code} className="flex justify-between py-1">
                      <span>{t.name || t.email || t.code}</span>
                      <span>{t.status}{t.checkedIn ? " · checked in" : ""}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-xs text-mute">{label}<div className="mt-1 text-sm text-ink">{children}</div></label>;
}

function OrganizersView({ notify }: { notify: Notify }) {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const load = () =>
    adminOrganizersFn({ data: { q: q || undefined } })
      .then((r: any) => setRows(Array.isArray(r) ? r : []))
      .catch((e: any) => notify.fail(e?.message || "Could not load organizers"));
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function act(organizerId: string, action: "activate" | "deactivate" | "block" | "unblock") {
    let reason = "";
    if (action === "block") {
      reason = window.prompt("Reason for blocking this organizer?") || "";
      if (reason.trim().length < 3) return notify.fail("A reason of at least 3 characters is required.");
    }
    try {
      await adminOrganizerActionFn({ data: { organizerId, action, reason } });
      notify.ok(ORGANIZER_DONE[action] || "Organizer updated.");
      await load();
    } catch (e: any) {
      notify.fail(e?.message || "Action failed");
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input className={inputClass + " max-w-xs"} placeholder="Search name or user id" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void load(); }} />
        <button type="button" className={btnClass} onClick={() => void load()}>Search</button>
      </div>
      {!rows.length ? <Empty>No organizers yet.</Empty> : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase text-mute">
              <tr>
                <th className="pb-2 pr-3">Organizer</th>
                <th className="pb-2 pr-3">Events</th>
                <th className="pb-2 pr-3">Balance</th>
                <th className="pb-2 pr-3">Pending payout</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.userId} className="border-t border-line align-top">
                  <td className="py-2 pr-3">
                    <p className="font-medium">{o.displayName || "—"}</p>
                    <p className="text-xs text-mute">{o.phone}</p>
                  </td>
                  <td className="py-2 pr-3">{o.events}</td>
                  <td className="py-2 pr-3">{kes(o.balanceCents)}</td>
                  <td className="py-2 pr-3">{kes(o.pendingCents)}</td>
                  <td className="py-2 pr-3">
                    {o.blocked ? <span className="text-red-700">Blocked</span> : o.activated ? "Active" : "Not activated"}
                    {o.blockedReason ? <span className="block text-xs text-mute">{o.blockedReason}</span> : null}
                  </td>
                  <td className="space-x-2 py-2 whitespace-nowrap">
                    {!o.activated && <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void act(o.userId, "activate")}>Activate</button>}
                    {o.activated && <button type="button" className="text-xs font-semibold text-slate-600 underline" onClick={() => void act(o.userId, "deactivate")}>Deactivate</button>}
                    {o.blocked
                      ? <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void act(o.userId, "unblock")}>Unblock</button>
                      : <button type="button" className="text-xs font-semibold text-red-700 underline" onClick={() => void act(o.userId, "block")}>Block</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function WithdrawalsView({ notify }: { notify: Notify }) {
  const [status, setStatus] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const load = () =>
    adminEventWithdrawalsFn({ data: { status: status || undefined } })
      .then((r: any) => setRows(Array.isArray(r) ? r : []))
      .catch((e: any) => notify.fail(e?.message || "Could not load withdrawals"));
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function act(id: string, action: "approve" | "paid" | "reject") {
    let ref = "";
    if (action === "paid") {
      ref = window.prompt("Payment reference (M-Pesa or bank):") || "";
      if (ref.trim().length < 3) return notify.fail("A payment reference is required.");
    }
    if (action === "reject") {
      ref = window.prompt("Reason for rejecting? The funds go back to the organizer.") || "";
      if (ref.trim().length < 3) return notify.fail("A reason is required.");
    }
    try {
      await adminProcessEventWithdrawalFn({ data: { id, action, ref } });
      notify.ok("Withdrawal updated.");
      await load();
    } catch (e: any) {
      notify.fail(e?.message || "Action failed");
    }
  }

  return (
    <div className="space-y-3">
      <select className={inputClass + " max-w-[11rem]"} value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="paid">Paid</option>
        <option value="rejected">Rejected</option>
      </select>
      {!rows.length ? <Empty>No withdrawals match this filter.</Empty> : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase text-mute">
              <tr>
                <th className="pb-2 pr-3">Requested</th>
                <th className="pb-2 pr-3">Organizer</th>
                <th className="pb-2 pr-3">Amount</th>
                <th className="pb-2 pr-3">Destination</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((w) => (
                <tr key={w.id} className="border-t border-line">
                  <td className="py-2 pr-3">{when(w.createdAt)}</td>
                  <td className="py-2 pr-3">{w.organizerName || "—"}</td>
                  <td className="py-2 pr-3">{kes(w.amountCents)}</td>
                  <td className="py-2 pr-3">{w.method} · {w.destination}</td>
                  <td className="py-2 pr-3 capitalize">
                    {w.status}
                    {w.providerRef ? <span className="block font-mono text-xs">{w.providerRef}</span> : null}
                  </td>
                  <td className="space-x-2 py-2 whitespace-nowrap">
                    {w.status === "pending" && <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void act(w.id, "approve")}>Approve</button>}
                    {["pending", "approved"].includes(w.status) && (
                      <>
                        <button type="button" className="text-xs font-semibold text-indigo-700 underline" onClick={() => void act(w.id, "paid")}>Mark paid</button>
                        <button type="button" className="text-xs font-semibold text-red-700 underline" onClick={() => void act(w.id, "reject")}>Reject</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function LedgerView({ notify }: { notify: Notify }) {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    adminEventLedgerFn()
      .then((r: any) => setRows(Array.isArray(r) ? r : []))
      .catch((e: any) => notify.fail(e?.message || "Could not load ledger"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!rows.length) return <Empty>No ledger entries yet.</Empty>;
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="text-xs uppercase text-mute">
          <tr>
            <th className="pb-2 pr-3">Date</th>
            <th className="pb-2 pr-3">Organizer</th>
            <th className="pb-2 pr-3">Kind</th>
            <th className="pb-2 pr-3">Gross</th>
            <th className="pb-2 pr-3">Commission</th>
            <th className="pb-2 pr-3">Net</th>
            <th className="pb-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((l) => (
            <tr key={l.id} className="border-t border-line">
              <td className="py-2 pr-3">{when(l.createdAt)}</td>
              <td className="py-2 pr-3">{l.organizerName || "—"}</td>
              <td className="py-2 pr-3">{l.kind}</td>
              <td className="py-2 pr-3">{kes(l.grossCents)}</td>
              <td className="py-2 pr-3">{kes(l.commissionCents)}</td>
              <td className="py-2 pr-3">{kes(l.netCents)}</td>
              <td className="py-2">{l.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function VendorsView({ notify }: { notify: Notify }) {
  const [rows, setRows] = useState<any[]>([]);
  const load = () =>
    adminVendorApplicationsFn()
      .then((r: any) => setRows(Array.isArray(r) ? r : []))
      .catch((e: any) => notify.fail(e?.message || "Could not load vendor applications"));
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function act(id: string, action: "approve" | "reject") {
    try {
      await adminVendorActionFn({ data: { id, action } });
      notify.ok(action === "approve" ? "Vendor approved." : "Vendor rejected.");
      await load();
    } catch (e: any) {
      notify.fail(e?.message || "Action failed");
    }
  }
  if (!rows.length) return <Empty>No vendor applications yet.</Empty>;
  return (
    <ul className="divide-y text-sm">
      {rows.map((v) => (
        <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <span>
            <span className="font-medium">{v.businessName}</span> · {v.category} · {v.contactEmail} · <span className="capitalize">{v.status}</span> · {kes(v.feeCents)}
          </span>
          {v.status !== "approved" && (
            <span className="space-x-2">
              <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void act(v.id, "approve")}>Approve</button>
              {v.status !== "rejected" && <button type="button" className="text-xs font-semibold text-red-700 underline" onClick={() => void act(v.id, "reject")}>Reject</button>}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

function PromotionsView({ notify }: { notify: Notify }) {
  const [data, setData] = useState<{ promotions: any[]; certificates: any[] } | null>(null);
  useEffect(() => {
    adminPromotionsAndCertificatesFn()
      .then((r: any) => setData(r))
      .catch((e: any) => notify.fail(e?.message || "Could not load promotions"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!data) return <Empty>Loading…</Empty>;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div>
        <p className="mb-2 font-semibold text-sm">Promotion campaigns</p>
        {!data.promotions.length ? <Empty>No campaigns yet.</Empty> : (
          <ul className="divide-y text-sm">
            {data.promotions.map((p) => (
              <li key={p.id} className="py-2">
                <span className="capitalize">{p.kind}</span> · {p.placement || "—"} · {kes(p.feeCents)} · <span className="capitalize">{p.status}</span>
                <span className="block text-xs text-mute">{when(p.startsAt)} → {when(p.endsAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <p className="mb-2 font-semibold text-sm">Certificates issued</p>
        {!data.certificates.length ? <Empty>No certificates issued yet.</Empty> : (
          <ul className="divide-y text-sm">
            {data.certificates.map((c) => (
              <li key={c.id} className="flex justify-between py-2">
                <span>{c.attendee}</span>
                <span className="font-mono text-xs">{c.code} · {new Date(c.issuedAt).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
