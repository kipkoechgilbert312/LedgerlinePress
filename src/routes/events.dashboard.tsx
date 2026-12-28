import { OrganizerBookingsPanel } from "@/components/organizer-bookings-panel";
import { EventsHubOps } from "@/components/eventshub-ops";
/**
 * EventsHub organizer studio — activation, events, tickets, earnings, withdrawals.
 */
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Ticket,
  Users,
  DollarSign,
  TrendingUp,
  Plus,
  Eye,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { ImageSourceInput } from "@/components/image-source-input";
import { serviceKeyFromAuthEmail, isServiceAuthEmail } from "@/lib/auth/service-identity";
import { EventHubStudioShell, type EventTab } from "@/components/eventhub-studio-shell";
import { SiteFrame } from "@/components/site-frame";
import { AuthModalTrigger } from "@/components/auth-modal";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import {
  myEventsHubFn,
  organizerSaveEventFn,
  getOrganizerProfileFn,
  confirmOrganizerActivationFn,
  saveOrganizerPayoutFn,
  saveTicketTypesFn,
  listOrganizerTicketsFn,
  listOrganizerLedgerFn,
  requestEventWithdrawalFn,
  listOrganizerWithdrawalsFn,
  uploadImageFn,
} from "@/lib/news/api-functions";

export const Route = createFileRoute("/events/dashboard")({
  head: () => ({
    meta: [{ title: "EventsHub Studio · LedgerlinePress" }, { name: "robots", content: "noindex" }],
  }),
  component: Page,
});

function kes(cents: number, currency = "KES") {
  return `${currency} ${(Number(cents) / 100).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function Page() {
  const { user, isPending } = useCurrentUserState();
  // Clear one-shot redirect guard once we land on the studio
  useEffect(() => {
    try {
      sessionStorage.removeItem("ll-events-redirecting");
    } catch { /* */ }
  }, []);
  const [tab, setTab] = useState<EventTab>("overview");
  const [data, setData] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [tickets, setTickets] = useState<any[]>([]);
  const [ledger, setLedger] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [uploading, setUploading] = useState(false);
  // The server is the source of truth for the session. The browser session can lag behind it.
  const [serverSession, setServerSession] = useState<boolean | null>(null);
  const viewerReady = !!user || serverSession === true;
  const [ticketDraft, setTicketDraft] = useState([
    { name: "Early Bird", priceCents: 50000, capacity: 100 },
    { name: "Regular", priceCents: 100000, capacity: 200 },
    { name: "VIP", priceCents: 300000, capacity: 50 },
  ]);
  const [ticketEventId, setTicketEventId] = useState("");
  const [wdAmount, setWdAmount] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Community",
    city: "",
    locationName: "",
    locationAddress: "",
    startsAt: "",
    endsAt: "",
    coverImage: "",
    gallery: [] as string[],
    chiefGuests: [] as { name: string; title: string; photoUrl: string }[],
    isOnline: false,
    isFree: true,
    priceCents: 0,
    organizerName: "",
    organizerContact: "",
    payoutMpesa: "",
    payoutBank: "",
  });
  const [payoutForm, setPayoutForm] = useState({
    displayName: "",
    phone: "",
    payoutMpesa: "",
    payoutBankName: "",
    payoutBankAccount: "",
    payoutBankBranch: "",
  });
  const [activationRef, setActivationRef] = useState("");

  async function refresh() {
    try {
      const [stats, prof] = await Promise.all([
        myEventsHubFn(),
        getOrganizerProfileFn().catch(() => null),
      ]);
      setServerSession(true);
      setData(stats);
      setProfile(prof);
      if (prof) {
        setPayoutForm((f) => ({
          ...f,
          displayName: prof.displayName || f.displayName,
          phone: prof.phone || f.phone,
          payoutMpesa: prof.payoutMpesa || f.payoutMpesa,
          payoutBankName: prof.payoutBankName || f.payoutBankName,
          payoutBankAccount: prof.payoutBankAccount || f.payoutBankAccount,
          payoutBankBranch: prof.payoutBankBranch || f.payoutBankBranch,
        }));
      }
    } catch (e: any) {
      const m = String(e?.message || "");
      // Only a clear "not signed in" from the server means the organiser is signed out.
      if (/sign in|not signed|unauthori[sz]ed/i.test(m)) setServerSession(false);
      setErr(m || "Could not load studio");
    }
  }

  // Request data on mount rather than after the session check returns.
  useEffect(() => {
    void refresh();
  }, [user?.id]);

  useEffect(() => {
    if (!viewerReady) return;
    if (tab === "overview" || tab === "attendees" || tab === "tickets") {
      void listOrganizerTicketsFn()
        .then((r: any) => setTickets(Array.isArray(r) ? r : []))
        .catch(() => setTickets([]));
    }
    if (tab === "overview" || tab === "earnings" || tab === "payments") {
      void listOrganizerLedgerFn()
        .then((r: any) => setLedger(Array.isArray(r) ? r : []))
        .catch(() => setLedger([]));
    }
    if (tab === "withdrawals") {
      void listOrganizerWithdrawalsFn()
        .then((r: any) => setWithdrawals(Array.isArray(r) ? r : []))
        .catch(() => setWithdrawals([]));
    }
  }, [tab, user, serverSession]);

  async function onPickImage(file: File, target: "cover" | "gallery" | number) {
    setUploading(true);
    setErr("");
    try {
      const buf = await file.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let binary = "";
      for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
      const b64 = btoa(binary);
      const res = await uploadImageFn({
        data: {
          contentType: file.type || "image/jpeg",
          fileName: file.name || "event.jpg",
          base64Data: b64,
        },
      } as any);
      const url = (res as any)?.url || (res as any)?.publicUrl || (res as any)?.path || "";
      if (!url) throw new Error("Upload did not return a URL.");
      if (target === "cover") setForm((f) => ({ ...f, coverImage: url }));
      else if (target === "gallery") setForm((f) => ({ ...f, gallery: [...f.gallery, url].slice(0, 8) }));
      else if (typeof target === "number") {
        setForm((f) => {
          const next = [...f.chiefGuests];
          if (next[target]) next[target] = { ...next[target], photoUrl: url };
          return { ...f, chiefGuests: next };
        });
      }
      setMsg("Photo uploaded.");
    } catch (e: any) {
      setErr(e?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  if (isPending || (!viewerReady && serverSession !== false)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6f9] text-sm text-slate-500">
        <div className="text-center">
          <p>Checking your EventsHub session…</p>
          {err ? (
            <>
              <p className="mt-2 text-red-600">{err}</p>
              <button type="button" className="mt-2 rounded-lg border px-3 py-1 text-xs font-semibold text-slate-700" onClick={() => { setErr(""); void refresh(); }}>
                Try again
              </button>
            </>
          ) : null}
        </div>
      </div>
    );
  }

  if (!viewerReady) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f4f6f9] px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
            E
          </div>
          <h1 className="text-xl font-bold text-slate-900">EventsHub Organizer Studio</h1>
          <p className="mt-2 text-sm text-slate-500">
            Sign in with your organizer account to manage events, tickets and payouts.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <a
              href="/login/events"
              className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-700"
            >
              Organizer login
            </a>
            <a
              href="/register/events"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Create organizer account
            </a>
          </div>
          <p className="mt-4 text-[11px] text-slate-400">
            Separate from author, reader and staff logins.
          </p>
        </div>
      </div>
    );
  }

  const events = data?.events || [];
  const currency = profile?.currency || "KES";
  const needActivation = Boolean(profile?.activationRequired);

  async function save(submitForReview: boolean) {
    setMsg("");
    setErr("");
    try {
      if (needActivation && submitForReview) {
        throw new Error("Activate your account first — fee is shown on the dashboard.");
      }
      const res = await organizerSaveEventFn({
        data: {
          title: form.title,
          description: form.description,
          body: (form as any).body || "",
          category: form.category,
          city: form.city,
          locationName: form.locationName,
          locationAddress: form.locationAddress,
          startsAt: form.startsAt,
          endsAt: form.endsAt,
          coverImage: form.coverImage,
          isOnline: form.isOnline,
          isFree: form.isFree,
          priceCents: form.isFree ? 0 : Number(form.priceCents) || 0,
          organizerName: form.organizerName,
          organizerContact: form.organizerContact,
          chiefGuests: form.chiefGuests.filter((g) => g.name.trim()),
          gallery: form.gallery,
          submitForReview,
        },
      });
      // Save ticket types for paid events
      if (!form.isFree && res.id) {
        await saveTicketTypesFn({
          data: {
            eventId: res.id,
            types: ticketDraft.map((t) => ({
              name: t.name,
              priceCents: t.priceCents,
              capacity: t.capacity,
            })),
          },
        }).catch(() => null);
      }
      setMsg(submitForReview ? `Submitted for review (${res.status}).` : `Saved as ${res.status}.`);
      setTicketEventId(res.id);
      await refresh();
      setTab("listings");
    } catch (e: any) {
      setErr(e?.message || "Save failed");
    }
  }


  // Only block clearly different *service* sessions (e.g. author--… synthetic email).
  // Never redirect loops: missing email or EventsHub email is allowed through.
  const authEmail = String((user as any)?.primaryEmail || (user as any)?.email || "");
  if (user && authEmail && isServiceAuthEmail(authEmail)) {
    const key = serviceKeyFromAuthEmail(authEmail);
    if (key && key !== "events") {
      // Soft: allow signed-in users through; organizer tools still gate on profile.
      console.info("[events.dashboard] service path differs; continuing with session");
    }
  }

const activationBanner = needActivation ? (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <strong>Account activation required.</strong> Fee:{" "}
      <strong>{kes(profile?.activationFeeCents, currency)}</strong> (set by admin — visible only in this
      dashboard). Pay via desk-configured methods, then enter your payment reference below and confirm.
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          className={inputClass + " max-w-xs"}
          placeholder="M-Pesa / bank reference"
          value={activationRef}
          onChange={(e) => setActivationRef(e.target.value)}
        />
        <button
          type="button"
          className={btnClass + " bg-amber-700 text-white"}
          onClick={() =>
            void confirmOrganizerActivationFn({ data: { ref: activationRef || `ref-${Date.now()}` } })
              .then(() => {
                setMsg("Payment reference sent. An admin will verify it and activate your account.");
                return refresh();
              })
              .catch((e: any) => setErr(e?.message || "Activation failed"))
          }
        >
          Confirm activation payment
        </button>
      </div>
    </div>
  ) : null;

  return (
    <EventHubStudioShell
      active={tab}
      onTab={setTab}
      welcomeName={(user as any)?.displayName || (user as any)?.primaryEmail || (user as any)?.name || (user as any)?.email || "Organizer"}
      activationBanner={activationBanner}
    >
      {msg ? <p className="mb-3 text-sm text-green-800">{msg}</p> : null}
      {err ? <p className="mb-3 text-sm text-red-700">{err}</p> : null}

      {tab === "overview" ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Overview</h2>
              <p className="mt-0.5 text-sm text-slate-500">Track events, ticket sales, revenue and upcoming activity</p>
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700"
              onClick={() => setTab("create")}
            >
              <Plus className="h-4 w-4" />
              Create event
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Total events", value: data?.total ?? 0, icon: CalendarDays, color: "bg-violet-50 text-violet-600" },
              { label: "Tickets sold", value: data?.registrations ?? tickets.length ?? 0, icon: Ticket, color: "bg-sky-50 text-sky-600" },
              { label: "Gross revenue", value: profile ? kes(profile?.lifetimeGrossCents, currency) : "—", icon: DollarSign, color: "bg-emerald-50 text-emerald-600" },
              { label: "Available balance", value: profile ? kes(profile?.balanceCents, currency) : "—", icon: TrendingUp, color: "bg-indigo-50 text-indigo-600" },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{c.label}</p>
                      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{c.value as any}</p>
                    </div>
                    <div className={"flex h-10 w-10 items-center justify-center rounded-xl " + c.color}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">Ticket sales</h3>
                  <p className="text-xs text-slate-400">Recent ledger volume</p>
                </div>
                <button type="button" className="text-xs font-semibold text-indigo-600 hover:underline" onClick={() => setTab("analytics")}>
                  Full analytics →
                </button>
              </div>
              <div className="flex h-44 items-end gap-2">
                {(ledger.length
                  ? ledger.slice(0, 12).map((row: any) => Math.max(8, Math.min(100, (row.gross_cents || 0) / 5000)))
                  : [28, 52, 38, 70, 48, 82, 55, 42, 65, 35, 50, 40]
                ).map((h: number, i: number) => (
                  <div
                    key={i}
                    className="group relative flex-1 rounded-t-lg bg-gradient-to-t from-indigo-600 to-indigo-400 transition hover:from-indigo-700 hover:to-indigo-500"
                    style={{ height: h + "%" }}
                    title="Sales"
                  >
                    <span className="absolute -top-6 left-1/2 hidden -translate-x-1/2 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-white group-hover:block">
                      {h}%
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-400">
                Bars reflect recent ticket sales volume. Empty state shows a neutral demo pattern.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">Event pipeline</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2.5">
                  <span className="flex items-center gap-2 text-emerald-800"><CheckCircle2 className="h-4 w-4" /> Published</span>
                  <strong className="text-emerald-900">{data?.published ?? 0}</strong>
                </li>
                <li className="flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2.5">
                  <span className="flex items-center gap-2 text-amber-800"><Clock className="h-4 w-4" /> Pending</span>
                  <strong className="text-amber-900">{data?.pending ?? 0}</strong>
                </li>
                <li className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
                  <span className="flex items-center gap-2 text-slate-600"><Eye className="h-4 w-4" /> Drafts</span>
                  <strong>{data?.drafts ?? 0}</strong>
                </li>
                <li className="flex items-center justify-between px-3 pt-1">
                  <span className="text-slate-500">Platform fee</span>
                  <strong>{profile?.settings?.commissionPct ?? 10}%</strong>
                </li>
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <h3 className="mb-3 font-semibold text-slate-900">Recent activity</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-xs uppercase text-slate-400">
                  <tr>
                    <th className="pb-2 pr-3">Type</th>
                    <th className="pb-2 pr-3">Gross</th>
                    <th className="pb-2 pr-3">Net</th>
                    <th className="pb-2">Ref</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.slice(0, 6).map((row: any) => (
                    <tr key={row.id} className="border-t border-slate-50">
                      <td className="py-2 pr-3">{row.kind}</td>
                      <td className="py-2 pr-3">{kes(row.gross_cents, currency)}</td>
                      <td className="py-2 pr-3">{kes(row.net_cents, currency)}</td>
                      <td className="py-2 font-mono text-xs text-slate-400">{(row.provider_ref || row.id || "").slice(0, 12)}</td>
                    </tr>
                  ))}
                  {!ledger.length ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-slate-400">
                        No sales yet — published events and ticket purchases will appear here.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

          {needActivation ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm">
              Activation fee (admin-set): <strong>{kes(profile?.activationFeeCents, currency)}</strong>. Draft freely;
              submit for approval after activation.
            </div>
          ) : (
            <p className="text-sm text-emerald-700">Account active — you can submit events for approval.</p>
          )}
        </div>
      ) : null}

      {tab === "listings" ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">My Events</h2>
              <p className="text-sm text-slate-500">Create, edit, publish and manage all your events</p>
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700"
              onClick={() => setTab("create")}
            >
              <Plus className="h-4 w-4" />
              New event
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {events.map((e: any) => (
              <div key={e.id} className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md">
                <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                  {e.coverImage ? (
                    <img src={e.coverImage} alt="" className="h-full w-full object-cover transition group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-slate-300">
                      <CalendarDays className="h-12 w-12" />
                    </div>
                  )}
                  <span className={
                    "absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white " +
                    (e.status === "published" ? "bg-emerald-500" : e.status === "pending" ? "bg-amber-500" : "bg-slate-500")
                  }>
                    {e.status || "draft"}
                  </span>
                </div>
                <div className="p-4">
                  <p className="line-clamp-1 font-semibold text-slate-900">{e.title}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {e.startsAt?.slice?.(0, 16) || "Date TBD"} · {e.isFree ? "Free" : "Paid"} · {e.registrationCount || 0} reg.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {e.status === "published" ? (
                      <Link to="/event/$slug" params={{ slug: e.slug }} className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100">
                        Public page
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      className="rounded-lg bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      onClick={() => {
                        setTicketEventId(e.id);
                        setTab("tickets");
                      }}
                    >
                      Manage tickets
                    </button>
                    <button
                      type="button"
                      className="rounded-lg bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      onClick={() => setTab("attendees")}
                    >
                      Attendees
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {!events.length ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
              <CalendarDays className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-600">No events yet</p>
              <p className="mt-1 text-xs text-slate-400">Create your first event to start selling tickets</p>
              <button
                type="button"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
                onClick={() => setTab("create")}
              >
                <Plus className="h-4 w-4" /> Create event
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === "create" ? (
        <div className="space-y-3 rounded-2xl border border-indigo-100 bg-white p-5">
          <h2 className="font-semibold">Create event</h2>
          <input className={inputClass + " w-full"} placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea className={areaClass + " w-full"} rows={3} placeholder="Short description (shown on cards)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <textarea className={areaClass + " w-full"} rows={5} placeholder="Full event details — what happens, who should attend, schedule notes" value={(form as any).body || ""} onChange={(e) => setForm({ ...form, body: e.target.value } as any)} />
          <p className="text-xs font-semibold text-slate-600">Where is this event?</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <input className={inputClass} placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <input className={inputClass} placeholder="Town / city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <input className={inputClass} placeholder="Venue name (e.g. KICC, Sarit Centre)" value={form.locationName} onChange={(e) => setForm({ ...form, locationName: e.target.value })} />
            <input className={inputClass} placeholder="Street address / directions" value={form.locationAddress || ""} onChange={(e) => setForm({ ...form, locationAddress: e.target.value })} />
            <input className={inputClass} type="datetime-local" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
            <input className={inputClass} type="datetime-local" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} />
            <input className={inputClass} placeholder="Organizer name" value={form.organizerName} onChange={(e) => setForm({ ...form, organizerName: e.target.value })} />
            <input className={inputClass} placeholder="Contact" value={form.organizerContact} onChange={(e) => setForm({ ...form, organizerContact: e.target.value })} />
            <input className={inputClass} placeholder="Event M-Pesa (paid events)" value={form.payoutMpesa} onChange={(e) => setForm({ ...form, payoutMpesa: e.target.value })} />
            <input className={inputClass} placeholder="Bank details (paid events)" value={form.payoutBank} onChange={(e) => setForm({ ...form, payoutBank: e.target.value })} />
          </div>

          <div className="space-y-3 rounded-xl border border-dashed border-indigo-200 bg-white p-3">
            <div>
              <p className="text-xs font-semibold text-slate-800">1. Event images</p>
              <p className="text-[11px] text-mute">
                Poster and photos of the venue, stage, or activity — not guest portraits.
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-600">Main poster / cover</p>
              <div className="mt-1">
                <ImageSourceInput label="Main poster" disabled={uploading} onFile={(files) => void onPickImage(files[0], "cover")} />
              </div>
              {form.coverImage ? (
                <img src={form.coverImage} alt="Event poster" className="mt-2 h-28 rounded-lg object-cover" />
              ) : null}
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-600">More event photos (gallery)</p>
              <div className="mt-1">
                <ImageSourceInput
                  label="Gallery photo"
                  disabled={uploading}
                  allowMultiple
                  onFile={(files) => {
                    void (async () => {
                      for (const f of files.slice(0, 8)) await onPickImage(f, "gallery");
                    })();
                  }}
                />
              </div>
              {form.gallery.length ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {form.gallery.map((u) => (
                    <img key={u} src={u} alt="Event" className="h-16 w-16 rounded object-cover" />
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-[11px] text-mute">Optional images of the venue or event setup.</p>
              )}
            </div>
            {uploading ? <p className="text-xs text-mute">Uploading…</p> : null}
          </div>

          <div className="space-y-2 rounded-xl border border-indigo-100 bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-700">2. Chief guest portraits</p>
              <button
                type="button"
                className="text-xs font-semibold text-indigo-700 underline"
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    chiefGuests: [...f.chiefGuests, { name: "", title: "", photoUrl: "" }].slice(0, 12),
                  }))
                }
              >
                + Add guest
              </button>
            </div>
            <p className="text-[11px] text-mute">Guest name and portrait only. Use section 1 above for event/venue photos — not the same as guest portraits.</p>
            {form.chiefGuests.map((g, i) => (
              <div key={i} className="flex flex-wrap items-start gap-2 rounded-lg border border-white bg-white p-2">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-slate-100">
                  {g.photoUrl ? <img src={g.photoUrl} alt="" className="h-full w-full object-cover" /> : null}
                </div>
                <div className="min-w-[12rem] flex-1 space-y-1">
                  <input
                    className={inputClass + " w-full"}
                    placeholder="Guest full name"
                    value={g.name}
                    onChange={(e) => {
                      const next = [...form.chiefGuests];
                      next[i] = { ...next[i], name: e.target.value };
                      setForm({ ...form, chiefGuests: next });
                    }}
                  />
                  <input
                    className={inputClass + " w-full"}
                    placeholder="Title / role (optional)"
                    value={g.title}
                    onChange={(e) => {
                      const next = [...form.chiefGuests];
                      next[i] = { ...next[i], title: e.target.value };
                      setForm({ ...form, chiefGuests: next });
                    }}
                  />
                  <ImageSourceInput label="Guest photo" disabled={uploading} onFile={(files) => void onPickImage(files[0], i)} />
                </div>
                <button
                  type="button"
                  className="text-xs text-red-600 underline"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      chiefGuests: f.chiefGuests.filter((_, j) => j !== i),
                    }))
                  }
                >
                  Remove
                </button>
              </div>
            ))}
            {!form.chiefGuests.length ? (
              <p className="text-xs text-mute">No chief guests added yet.</p>
            ) : null}
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isOnline} onChange={(e) => setForm({ ...form, isOnline: e.target.checked })} /> Online event
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isFree} onChange={(e) => setForm({ ...form, isFree: e.target.checked })} /> Free event (no ticket payment)
          </label>

          {!form.isFree ? (
            <div className="space-y-2 rounded-xl bg-slate-50 p-3">
              <p className="text-xs font-semibold">Ticket types (KES cents: 50000 = KES 500)</p>
              {ticketDraft.map((t, i) => (
                <div key={i} className="grid grid-cols-3 gap-2">
                  <input className={inputClass} value={t.name} onChange={(e) => {
                    const next = [...ticketDraft];
                    next[i] = { ...next[i], name: e.target.value };
                    setTicketDraft(next);
                  }} />
                  <input className={inputClass} type="number" value={t.priceCents} onChange={(e) => {
                    const next = [...ticketDraft];
                    next[i] = { ...next[i], priceCents: Number(e.target.value) };
                    setTicketDraft(next);
                  }} />
                  <input className={inputClass} type="number" value={t.capacity} onChange={(e) => {
                    const next = [...ticketDraft];
                    next[i] = { ...next[i], capacity: Number(e.target.value) };
                    setTicketDraft(next);
                  }} />
                </div>
              ))}
              <p className="text-[11px] text-mute">
                After attendees pay (M-Pesa STK / bank as configured), a unique ticket code is issued and sent to
                their email or phone when delivery is configured.
              </p>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnClass} onClick={() => void save(false)}>
              Save draft
            </button>
            <button
              type="button"
              className={btnClass + " bg-indigo-700 text-white"}
              disabled={needActivation}
              onClick={() => void save(true)}
            >
              Submit for approval
            </button>
          </div>
          {needActivation ? (
            <p className="text-xs text-amber-800">Activate your account to submit events for approval.</p>
          ) : null}
        </div>
      ) : null}

      {tab === "tickets" ? (
        <div className="space-y-3">
          <p className="text-sm text-mute">Select an event from My Events → Tickets, or paste event id.</p>
          <input className={inputClass + " w-full"} placeholder="Event ID" value={ticketEventId} onChange={(e) => setTicketEventId(e.target.value)} />
          {ticketDraft.map((t, i) => (
            <div key={i} className="grid grid-cols-3 gap-2">
              <input className={inputClass} value={t.name} onChange={(e) => {
                const next = [...ticketDraft];
                next[i] = { ...next[i], name: e.target.value };
                setTicketDraft(next);
              }} />
              <input className={inputClass} type="number" value={t.priceCents} onChange={(e) => {
                const next = [...ticketDraft];
                next[i] = { ...next[i], priceCents: Number(e.target.value) };
                setTicketDraft(next);
              }} />
              <input className={inputClass} type="number" value={t.capacity} onChange={(e) => {
                const next = [...ticketDraft];
                next[i] = { ...next[i], capacity: Number(e.target.value) };
                setTicketDraft(next);
              }} />
            </div>
          ))}
          <button
            type="button"
            className={btnClass + " bg-indigo-700 text-white"}
            disabled={!ticketEventId}
            onClick={() =>
              void saveTicketTypesFn({
                data: {
                  eventId: ticketEventId,
                  types: ticketDraft.map((t) => ({
                    name: t.name,
                    priceCents: t.priceCents,
                    capacity: t.capacity,
                  })),
                },
              })
                .then(() => setMsg("Ticket types saved."))
                .catch((e: any) => setErr(e?.message || "Failed"))
            }
          >
            Save ticket types
          </button>
        </div>
      ) : null}

      {tab === "attendees" ? (
        <>
        <OrganizerBookingsPanel />
        <div className="overflow-x-auto rounded-2xl border border-indigo-100 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-mute">
              <tr>
                <th className="px-3 py-2">Code</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Event</th>
                <th className="px-3 py-2">Amount</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id} className="border-t border-line">
                  <td className="px-3 py-2 font-mono text-xs">{t.code}</td>
                  <td className="px-3 py-2">
                    {t.attendee_name}
                    <div className="text-[11px] text-mute">{t.attendee_email}</div>
                  </td>
                  <td className="px-3 py-2">{t.event_title}</td>
                  <td className="px-3 py-2">{kes(t.amount_cents, currency)}</td>
                </tr>
              ))}
              {!tickets.length ? (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-mute">
                    No tickets issued yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        </>
      ) : null}

      {tab === "payments" || tab === "earnings" ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border bg-white p-4">
              <p className="text-[11px] uppercase text-mute">Available</p>
              <p className="text-xl font-bold">{profile ? kes(profile?.balanceCents, currency) : "—"}</p>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <p className="text-[11px] uppercase text-mute">Pending</p>
              <p className="text-xl font-bold">{profile ? kes(profile.pendingCents, currency) : "—"}</p>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <p className="text-[11px] uppercase text-mute">Commission rate</p>
              <p className="text-xl font-bold">{profile?.settings?.commissionPct ?? 10}%</p>
            </div>
          </div>
          <ul className="divide-y rounded-2xl border bg-white">
            {ledger.map((row) => (
              <li key={row.id} className="flex justify-between px-3 py-2 text-sm">
                <span>
                  {row.kind} · {row.provider_ref || row.id.slice(0, 8)}
                </span>
                <span>
                  gross {kes(row.gross_cents, currency)} · net {kes(row.net_cents, currency)}
                </span>
              </li>
            ))}
            {!ledger.length ? <li className="px-3 py-6 text-mute">No ledger entries yet.</li> : null}
          </ul>
        </div>
      ) : null}

      {tab === "withdrawals" ? (
        <div className="space-y-3">
          <p className="text-sm">
            Available: <strong>{profile ? kes(profile?.balanceCents, currency) : "—"}</strong>
            {profile?.settings ? (
              <> · Min {kes(profile.settings.minWithdrawalCents, currency)}</>
            ) : null}
          </p>
          <div className="flex flex-wrap gap-2">
            <input className={inputClass} type="number" placeholder="Amount in cents" value={wdAmount} onChange={(e) => setWdAmount(e.target.value)} />
            <button
              type="button"
              className={btnClass + " bg-indigo-700 text-white"}
              onClick={() =>
                void requestEventWithdrawalFn({
                  data: { amountCents: Number(wdAmount), method: "mpesa" },
                })
                  .then(() => {
                    setMsg("Withdrawal requested.");
                    setWdAmount("");
                    return refresh();
                  })
                  .catch((e: any) => setErr(e?.message || "Failed"))
              }
            >
              Request M-Pesa withdrawal
            </button>
          </div>
          <ul className="divide-y rounded-2xl border bg-white">
            {withdrawals.map((w) => (
              <li key={w.id} className="px-3 py-2 text-sm">
                {kes(w.amount_cents, currency)} · {w.status} · {w.destination}
              </li>
            ))}
            {!withdrawals.length ? <li className="px-3 py-6 text-mute">No withdrawals yet.</li> : null}
          </ul>
        </div>
      ) : null}

      {tab === "promotions" ? (
        <p className="rounded-2xl border bg-white p-5 text-sm text-mute">
          Featured and sponsored placements are priced by administrators. Purchase options appear here when desk
          packages are enabled.
        </p>
      ) : null}

      {tab === "analytics" ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-4">
            <p className="text-[11px] uppercase text-mute">Events</p>
            <p className="text-2xl font-bold">{data?.total ?? 0}</p>
          </div>
          <div className="rounded-2xl border bg-white p-4">
            <p className="text-[11px] uppercase text-mute">Registrations</p>
            <p className="text-2xl font-bold">{data?.registrations ?? 0}</p>
          </div>
          <div className="rounded-2xl border bg-white p-4">
            <p className="text-[11px] uppercase text-mute">Tickets</p>
            <p className="text-2xl font-bold">{tickets.length}</p>
          </div>
        </div>
      ) : null}

      {tab === "profile" || tab === "payout" ? (
        <div className="space-y-3 rounded-2xl border bg-white p-5">
          <h2 className="font-semibold">{tab === "payout" ? "Payment settings" : "Organizer profile"}</h2>
          <input className={inputClass + " w-full"} placeholder="Display name" value={payoutForm.displayName} onChange={(e) => setPayoutForm({ ...payoutForm, displayName: e.target.value })} />
          <input className={inputClass + " w-full"} placeholder="Phone" value={payoutForm.phone} onChange={(e) => setPayoutForm({ ...payoutForm, phone: e.target.value })} />
          <input className={inputClass + " w-full"} placeholder="M-Pesa payout number" value={payoutForm.payoutMpesa} onChange={(e) => setPayoutForm({ ...payoutForm, payoutMpesa: e.target.value })} />
          <input className={inputClass + " w-full"} placeholder="Bank name" value={payoutForm.payoutBankName} onChange={(e) => setPayoutForm({ ...payoutForm, payoutBankName: e.target.value })} />
          <input className={inputClass + " w-full"} placeholder="Bank account" value={payoutForm.payoutBankAccount} onChange={(e) => setPayoutForm({ ...payoutForm, payoutBankAccount: e.target.value })} />
          <input className={inputClass + " w-full"} placeholder="Branch" value={payoutForm.payoutBankBranch} onChange={(e) => setPayoutForm({ ...payoutForm, payoutBankBranch: e.target.value })} />
          <button
            type="button"
            className={btnClass + " bg-indigo-700 text-white"}
            onClick={() =>
              void saveOrganizerPayoutFn({ data: payoutForm })
                .then(() => {
                  setMsg("Saved.");
                  return refresh();
                })
                .catch((e: any) => setErr(e?.message || "Failed"))
            }
          >
            Save
          </button>
        </div>
      ) : null}
      <EventsHubOps />
    </EventHubStudioShell>
  );
}
