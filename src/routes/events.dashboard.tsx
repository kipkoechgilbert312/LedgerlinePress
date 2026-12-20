/**
 * EventsHub organizer studio — activation, events, tickets, earnings, withdrawals.
 */
import { useEffect, useRef, useState } from "react";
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
import { serviceKeyFromAuthEmail, isServiceAuthEmail } from "@/lib/auth/service-identity";
import { EventHubStudioShell, type EventTab } from "@/components/eventhub-studio-shell";
import { SiteFrame } from "@/components/site-frame";
import { AuthModalTrigger } from "@/components/auth-modal";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import {
  myEventsHubFn,
  getEventHubSettingsFn,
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
  createPromotionCampaignFn,
  enableQrCheckinFn,
  createSponsorshipOpportunityFn,
  createExhibitorBoothFn,
  approveVendorApplicationFn,
  listServiceProvidersFn,
  createServiceLeadFn,
  subscribeOrganizerFn,
  issueEventHubCertificateFn,
  addMerchandiseFn,
  addPhotoListingFn,
  requestDataReportFn,
  listOrganizerMarketplaceFn,
  checkInTicketFn,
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
  const [tab, setTab] = useState<EventTab>("overview");
  // Clear one-shot redirect guard once we land on the studio
  async function loadMarketplace() {
    try {
      const m = await listOrganizerMarketplaceFn();
      setMarketplace(m);
    } catch { /* */ }
  }

  useEffect(() => {
    void getEventHubSettingsFn().then(setSettingsHub).catch(() => {});
  }, []);

  useEffect(() => {
    if (["exhibitors", "vendors", "sponsorship", "certificates", "merchandise", "photos", "services"].includes(tab)) {
      void loadMarketplace();
    }
  }, [tab]);

  useEffect(() => {
    try {
      sessionStorage.removeItem("ll-events-redirecting");
    } catch { /* */ }
  }, []);
  const [data, setData] = useState<any>(null);
  const [autoApproveEvents, setAutoApproveEvents] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [tickets, setTickets] = useState<any[]>([]);
  const [ledger, setLedger] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [uploading, setUploading] = useState(false);
  const [ticketDraft, setTicketDraft] = useState([
    { name: "Early Bird", priceCents: 50000, capacity: 100 },
    { name: "Regular", priceCents: 100000, capacity: 200 },
    { name: "VIP", priceCents: 300000, capacity: 50 },
  ]);
  const [ticketEventId, setTicketEventId] = useState("");
  const [wdAmount, setWdAmount] = useState("");
  const [marketplace, setMarketplace] = useState<any>(null);
  const [promoKind, setPromoKind] = useState<"featured" | "package" | "banner">("featured");
  const [promoEventId, setPromoEventId] = useState("");
  const [promoDays, setPromoDays] = useState("7");
  const [promoBudget, setPromoBudget] = useState("");
  const [sponsorTitle, setSponsorTitle] = useState("");
  const [sponsorAsk, setSponsorAsk] = useState("");
  const [boothName, setBoothName] = useState("");
  const [boothPrice, setBoothPrice] = useState("");
  const [certName, setCertName] = useState("");
  const [certEventId, setCertEventId] = useState("");
  const [checkinCode, setCheckinCode] = useState("");
  const [merchName, setMerchName] = useState("");
  const [merchPrice, setMerchPrice] = useState("");
  const [settingsHub, setSettingsHub] = useState<any>(null);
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

  // ── Create-event: autosave + draft tracking ─────────────────────────────
  const [eventId, setEventId] = useState<string>("");
  const [eventStatus, setEventStatus] = useState<string>("");
  const eventLocked = eventStatus === "published" || eventStatus === "pending";
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [savedAt, setSavedAt] = useState("");
  const [busy, setBusy] = useState<"" | "draft" | "publish">("");
  const savingRef = useRef(false);
  const queuedRef = useRef(false);
  const lastSavedRef = useRef("");
  const restoredRef = useRef(false);
  const draftKey = user ? `ll-eventhub-draft:${(user as any).id || "me"}` : "";

  // Restore an unsaved local draft once (survives refresh / crash / lost connection).
  useEffect(() => {
    if (!user || restoredRef.current) return;
    restoredRef.current = true;
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d?.form && (d.form.title || d.form.description)) {
        setForm((f) => ({ ...f, ...d.form }));
        if (Array.isArray(d.ticketDraft)) setTicketDraft(d.ticketDraft);
        if (d.eventId) setEventId(String(d.eventId));
        if (d.eventStatus) setEventStatus(String(d.eventStatus));
        lastSavedRef.current = JSON.stringify(d.form);
      }
    } catch {
      /* ignore corrupt local draft */
    }
  }, [user, draftKey]);

  function blankForm() {
    return {
      title: "", description: "", category: "Community", city: "", locationName: "",
      locationAddress: "", startsAt: "", endsAt: "", coverImage: "", gallery: [] as string[],
      chiefGuests: [] as { name: string; title: string; photoUrl: string }[],
      isOnline: false, isFree: true, priceCents: 0, organizerName: "", organizerContact: "",
      payoutMpesa: "", payoutBank: "",
    };
  }

  function startNewEvent() {
    setForm(blankForm());
    setEventId("");
    setEventStatus("");
    setSaveState("idle");
    setSavedAt("");
    lastSavedRef.current = "";
    try {
      if (draftKey) localStorage.removeItem(draftKey);
    } catch { /* */ }
    setMsg("");
    setErr("");
    setTab("create");
  }

  function editEvent(e: any) {
    if (e.status === "pending" || e.status === "published") return;
    setForm({
      ...blankForm(),
      title: e.title || "",
      description: e.description || "",
      category: e.category || "Community",
      city: e.city || "",
      locationName: e.locationName || "",
      locationAddress: e.locationAddress || "",
      startsAt: e.startsAt ? String(e.startsAt).slice(0, 16) : "",
      endsAt: e.endsAt ? String(e.endsAt).slice(0, 16) : "",
      coverImage: e.coverImage || "",
      gallery: Array.isArray(e.gallery) ? e.gallery : [],
      chiefGuests: Array.isArray(e.chiefGuests) ? e.chiefGuests : [],
      isOnline: Boolean(e.isOnline),
      isFree: e.isFree !== false,
      priceCents: Number(e.priceCents) || 0,
      organizerName: e.organizerName || "",
      organizerContact: e.organizerContact || "",
      ...({ body: e.body || "" } as any),
    });
    setEventId(e.id);
    setEventStatus(e.status || "draft");
    lastSavedRef.current = "";
    setSaveState("idle");
    setMsg("");
    setErr("");
    setTab("create");
  }

  function buildPayload(submitForReview: boolean) {
    return {
      id: eventId || undefined,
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
    };
  }

  // Local backup: written shortly after every change.
  useEffect(() => {
    if (!user || !draftKey || tab !== "create") return;
    if (!form.title && !form.description && !(form as any).body) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify({ form, ticketDraft, eventId, eventStatus }));
      } catch { /* storage full / blocked */ }
    }, 700);
    return () => clearTimeout(t);
  }, [form, ticketDraft, eventId, eventStatus, tab, user, draftKey]);

  // Server autosave: drafts only (never touches a live or pending event).
  useEffect(() => {
    if (!user || tab !== "create") return;
    if (form.title.trim().length < 3) return;
    if (eventStatus === "published" || eventStatus === "pending") return;
    const snapshot = JSON.stringify(form);
    if (snapshot === lastSavedRef.current) return;
    const t = setTimeout(() => void autosaveDraft(), 3000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, ticketDraft, tab, user, eventStatus, eventId]);

  async function autosaveDraft() {
    if (savingRef.current) {
      queuedRef.current = true;
      return;
    }
    savingRef.current = true;
    setSaveState("saving");
    const snapshot = JSON.stringify(form);
    try {
      const res: any = await organizerSaveEventFn({ data: buildPayload(false) } as any);
      if (res?.id) setEventId(res.id);
      if (res?.status) setEventStatus(res.status);
      if (!form.isFree && res?.id) {
        await saveTicketTypesFn({
          data: {
            eventId: res.id,
            types: ticketDraft.map((t) => ({ name: t.name, priceCents: t.priceCents, capacity: t.capacity })),
          },
        }).catch(() => null);
      }
      lastSavedRef.current = snapshot;
      setSaveState("saved");
      setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch {
      setSaveState("error");
    } finally {
      savingRef.current = false;
      if (queuedRef.current) {
        queuedRef.current = false;
        setTimeout(() => void autosaveDraft(), 500);
      }
    }
  }

  async function refresh() {
    try {
      const [stats, prof, settings] = await Promise.all([
        myEventsHubFn(),
        getOrganizerProfileFn().catch(() => null),
        getEventHubSettingsFn().catch(() => null),
      ]);
      setData(stats);
      setAutoApproveEvents(settings?.autoApproveEvents === true);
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
      setErr(e?.message || "Could not load studio");
    }
  }

  useEffect(() => {
    if (user) void refresh();
  }, [user]);

  useEffect(() => {
    if (!user) return;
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
  }, [tab, user]);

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

  if (isPending) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-mute">Opening EventsHub…</div>;
  }

  if (!user) {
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
    if (busy) return;
    if (eventLocked) {
      setErr(eventStatus === "published"
        ? "This event is published and is read-only."
        : "This event is under review and cannot be edited until an administrator returns it for editing.");
      return;
    }
    setMsg("");
    setErr("");
    setBusy(submitForReview ? "publish" : "draft");
    // Wait for any in-flight autosave so we never create a second copy of the event.
    for (let i = 0; i < 40 && savingRef.current; i++) await new Promise((r) => setTimeout(r, 150));
    savingRef.current = true;
    try {
      if (form.title.trim().length < 3) throw new Error("Add an event title (at least 3 characters).");
      if (submitForReview && !form.startsAt) throw new Error("Choose a start date and time before publishing.");
      if (needActivation && submitForReview) {
        throw new Error("Activate your account first — fee is shown on the dashboard.");
      }
      const res: any = await organizerSaveEventFn({ data: buildPayload(submitForReview) } as any);
      setEventId(res.id);
      setEventStatus(res.status);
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
      lastSavedRef.current = JSON.stringify(form);
      setSaveState("saved");
      setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      setMsg(
        submitForReview
          ? res.status === "published"
            ? "Event published — it is now live on EventsHub."
            : "Your event is now under review."
          : `Draft saved (${res.status}).`,
      );
      setTicketEventId(res.id);
      if (submitForReview) {
        try {
          if (draftKey) localStorage.removeItem(draftKey);
        } catch { /* */ }
      }
      await refresh();
      setTab("listings");
    } catch (e: any) {
      setErr(e?.message || "Save failed");
    } finally {
      savingRef.current = false;
      setBusy("");
    }
  }


  // Only block clearly different *service* sessions (e.g. author--… synthetic email).
  // Never redirect loops: missing email or EventsHub email is allowed through.
  const authEmail = String((user as any)?.primaryEmail || (user as any)?.email || "");
  if (user && authEmail && isServiceAuthEmail(authEmail)) {
    const key = serviceKeyFromAuthEmail(authEmail);
    if (key && key !== "events") {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#f4f6f9] px-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">EventsHub</p>
          <h1 className="text-xl font-bold text-slate-900">Wrong service account</h1>
          <p className="max-w-sm text-sm text-slate-500">
            You are signed in for another LedgerlinePress service. Use EventsHub organizer sign-in.
          </p>
          <a href="/login/events" className={btnClass + " bg-indigo-700 text-white"}>
            EventsHub organizer sign in
          </a>
        </div>
      );
    }
  }

const activationBanner = needActivation ? (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <strong>Account activation required.</strong> Fee:{" "}
      <strong>{kes(profile.activationFeeCents, currency)}</strong> (set by admin — visible only in this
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
                setMsg("Activation recorded. Staff may still verify the payment.");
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
      welcomeName={(user as any).name || (user as any).email || "Organizer"}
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
              onClick={startNewEvent}
            >
              <Plus className="h-4 w-4" />
              Create event
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Total events", value: data?.total ?? 0, icon: CalendarDays, color: "bg-violet-50 text-violet-600" },
              { label: "Tickets sold", value: data?.registrations ?? tickets.length ?? 0, icon: Ticket, color: "bg-sky-50 text-sky-600" },
              { label: "Gross revenue", value: profile ? kes(profile.lifetimeGrossCents, currency) : "—", icon: DollarSign, color: "bg-emerald-50 text-emerald-600" },
              { label: "Available balance", value: profile ? kes(profile.balanceCents, currency) : "—", icon: TrendingUp, color: "bg-indigo-50 text-indigo-600" },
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
              Activation fee (admin-set): <strong>{kes(profile.activationFeeCents, currency)}</strong>. Draft freely;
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
              onClick={startNewEvent}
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
                    {e.status === "pending" ? "Under review" : e.status || "draft"}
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
                    {e.status === "draft" || e.status === "rejected" ? (
                    <button
                      type="button"
                      className="rounded-lg bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      onClick={() => editEvent(e)}
                    >
                      Edit
                    </button>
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
                onClick={startNewEvent}
              >
                <Plus className="h-4 w-4" /> Create event
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === "create" ? (
        <div className="space-y-3 rounded-2xl border border-indigo-100 bg-white p-5">
          <h2 className="font-semibold">{eventId ? "Edit event" : "Create event"}{eventStatus ? ` · ${eventStatus}` : ""}</h2>
            <fieldset disabled={eventLocked} className="contents">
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
              <input
                type="file"
                accept="image/*"
                className="mt-1 block w-full text-sm"
                disabled={uploading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void onPickImage(f, "cover");
                }}
              />
              {form.coverImage ? (
                <img src={form.coverImage} alt="Event poster" className="mt-2 h-28 rounded-lg object-cover" />
              ) : null}
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-600">More event photos (gallery)</p>
              <input
                type="file"
                accept="image/*"
                multiple
                className="mt-1 block w-full text-sm"
                disabled={uploading}
                onChange={(e) => {
                  const files = e.target.files;
                  if (!files) return;
                  void (async () => {
                    for (const f of Array.from(files).slice(0, 8)) await onPickImage(f, "gallery");
                  })();
                }}
              />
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
                  <input
                    type="file"
                    accept="image/*"
                    className="block w-full text-xs"
                    disabled={uploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void onPickImage(f, i);
                    }}
                  />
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

            </fieldset>
            <div className="flex flex-wrap items-center gap-2">
              {eventLocked ? (
                <p className={`w-full rounded-lg p-3 text-sm ${
                  eventStatus === "published"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-amber-50 text-amber-800"
                }`}>
                  {eventStatus === "published"
                    ? "Published — this event is live and read-only. You cannot edit it."
                    : "Under review — editing is locked until an administrator returns the event for editing."}
                </p>
              ) : (
                <>
                  <button type="button" className={btnClass}
                    disabled={busy !== "" || uploading}
                    onClick={() => void save(false)}>
                    {busy === "draft" ? "Saving…" : "Save draft"}
                  </button>
                  <button type="button"
                    className={btnClass + " bg-indigo-700 text-white"}
                    disabled={busy !== "" || uploading}
                    onClick={() => void save(true)}>
                    {busy === "publish" ? (autoApproveEvents ? "Publishing…" : "Submitting…") : autoApproveEvents ? "Publish event" : "Submit for review"}
                  </button>
                  <span className="ml-auto text-xs text-slate-500" aria-live="polite">
                    {saveState === "saving" ? "Autosaving…"
                      : saveState === "saved" ? `Draft autosaved ${savedAt}`
                      : saveState === "error" ? "Autosave failed — your work is kept on this device"
                      : form.title.trim().length >= 3 ? "Autosave on"
                      : "Add a title to start autosaving"}
                  </span>
                </>
              )}
              <button type="button"
                className="text-xs text-slate-500 underline"
                onClick={startNewEvent}>
                Start new event
              </button>
            </div>
          {err ? <p className="text-sm text-red-700">{err}</p> : null}
          {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
          {needActivation ? (
            <p className="text-xs text-amber-800">
              Activate your account (banner above) before publishing. Drafts save and autosave freely.
            </p>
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
      ) : null}

      {tab === "payments" || tab === "earnings" ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border bg-white p-4">
              <p className="text-[11px] uppercase text-mute">Available</p>
              <p className="text-xl font-bold">{profile ? kes(profile.balanceCents, currency) : "—"}</p>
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
            Available: <strong>{profile ? kes(profile.balanceCents, currency) : "—"}</strong>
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
        <div className="space-y-4">
          <div className="rounded-2xl border bg-white p-5 space-y-3">
            <h2 className="font-semibold">Promote event (A2–A4)</h2>
            <p className="text-sm text-mute">Featured / package / banner. Default featured fee KES {((settingsHub?.featuredFeeCents || 100000) / 100).toLocaleString()}.</p>
            <select className={inputClass + " w-full"} value={promoEventId} onChange={(e) => setPromoEventId(e.target.value)}>
              <option value="">Select event</option>
              {(data?.events || []).map((e: any) => (
                <option key={e.id} value={e.id}>{e.title}</option>
              ))}
            </select>
            <select className={inputClass + " w-full"} value={promoKind} onChange={(e) => setPromoKind(e.target.value as any)}>
              <option value="featured">Featured</option>
              <option value="package">Promotion package</option>
              <option value="banner">Banner</option>
            </select>
            <input className={inputClass + " w-full"} placeholder="Days" value={promoDays} onChange={(e) => setPromoDays(e.target.value)} />
            <input className={inputClass + " w-full"} placeholder="Budget cents (package/banner)" value={promoBudget} onChange={(e) => setPromoBudget(e.target.value)} />
            <button type="button" className={btnClass + " bg-indigo-700 text-white"} onClick={() => {
              if (!promoEventId) return setErr("Select an event");
              void createPromotionCampaignFn({ data: { eventId: promoEventId, kind: promoKind, days: Number(promoDays) || 7, budgetCents: Number(promoBudget) || undefined } })
                .then((r: any) => { setMsg(`Promotion OK. Fee KES ${(r.feeCents || 0) / 100}`); return refresh(); })
                .catch((e: any) => setErr(e?.message || "Failed"));
            }}>Submit promotion</button>
          </div>
          <div className="rounded-2xl border bg-white p-5 space-y-2">
            <h3 className="font-semibold text-sm">QR check-in (B9)</h3>
            <button type="button" className={btnClass + " bg-emerald-700 text-white"} onClick={() => {
              if (!promoEventId) return setErr("Select an event");
              void enableQrCheckinFn({ data: { eventId: promoEventId } })
                .then((r: any) => setMsg(`QR enabled. Fee KES ${(r.feeCents || 0) / 100}`))
                .catch((e: any) => setErr(e?.message || "Failed"));
            }}>Enable QR check-in</button>
            <div className="flex gap-2 pt-2">
              <input className={inputClass + " flex-1"} placeholder="Ticket code" value={checkinCode} onChange={(e) => setCheckinCode(e.target.value)} />
              <button type="button" className={btnClass + " bg-slate-800 text-white"} onClick={() =>
                void checkInTicketFn({ data: { code: checkinCode } }).then((r: any) => setMsg(`Checked in: ${r.attendeeName || r.ticketId}`)).catch((e: any) => setErr(e?.message || "Failed"))
              }>Check in</button>
            </div>
          </div>
        </div>
      ) : null}

      {tab === "exhibitors" ? (
        <div className="rounded-2xl border bg-white p-5 space-y-3">
          <h2 className="font-semibold">Exhibitor booths (C12)</h2>
          <select className={inputClass + " w-full"} value={promoEventId} onChange={(e) => setPromoEventId(e.target.value)}>
            <option value="">Select event</option>
            {(data?.events || []).map((e: any) => (<option key={e.id} value={e.id}>{e.title}</option>))}
          </select>
          <input className={inputClass + " w-full"} placeholder="Booth name" value={boothName} onChange={(e) => setBoothName(e.target.value)} />
          <input className={inputClass + " w-full"} placeholder="Price (cents)" value={boothPrice} onChange={(e) => setBoothPrice(e.target.value)} />
          <button type="button" className={btnClass + " bg-indigo-700 text-white"} onClick={() => {
            if (!promoEventId || !boothName) return setErr("Event and name required");
            void createExhibitorBoothFn({ data: { eventId: promoEventId, name: boothName, priceCents: Number(boothPrice) || 100000 } })
              .then(() => { setMsg("Booth created"); setBoothName(""); return loadMarketplace(); })
              .catch((e: any) => setErr(e?.message || "Failed"));
          }}>Add booth</button>
          <ul className="text-sm space-y-1">{(marketplace?.booths || []).map((b: any) => (
            <li key={b.id} className="flex justify-between border-b py-1"><span>{b.name}</span><span>KES {(Number(b.price_cents) / 100).toLocaleString()} · {b.booked}/{b.capacity || 1}</span></li>
          ))}</ul>
        </div>
      ) : null}

      {tab === "vendors" ? (
        <div className="rounded-2xl border bg-white p-5 space-y-3">
          <h2 className="font-semibold">Vendor applications (C13)</h2>
          <ul className="text-sm space-y-2">{(marketplace?.vendors || []).map((v: any) => (
            <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 border rounded-xl p-3">
              <div><p className="font-medium">{v.business_name}</p><p className="text-xs text-mute">{v.category} · {v.status}</p></div>
              {(v.status === "pending" || v.status === "approved") ? (
                <button type="button" className={btnClass + " bg-emerald-700 text-white text-xs"} onClick={() =>
                  void approveVendorApplicationFn({ data: { applicationId: v.id } })
                    .then(() => { setMsg("Vendor paid"); return loadMarketplace(); })
                    .catch((e: any) => setErr(e?.message || "Failed"))
                }>Approve & mark paid</button>
              ) : null}
            </li>
          ))}
          {!(marketplace?.vendors || []).length ? <li className="text-mute">No applications yet.</li> : null}
          </ul>
        </div>
      ) : null}

      {tab === "sponsorship" ? (
        <div className="rounded-2xl border bg-white p-5 space-y-3">
          <h2 className="font-semibold">Sponsorship (C11)</h2>
          <select className={inputClass + " w-full"} value={promoEventId} onChange={(e) => setPromoEventId(e.target.value)}>
            <option value="">Select event</option>
            {(data?.events || []).map((e: any) => (<option key={e.id} value={e.id}>{e.title}</option>))}
          </select>
          <input className={inputClass + " w-full"} placeholder="Title" value={sponsorTitle} onChange={(e) => setSponsorTitle(e.target.value)} />
          <input className={inputClass + " w-full"} placeholder="Asking cents" value={sponsorAsk} onChange={(e) => setSponsorAsk(e.target.value)} />
          <button type="button" className={btnClass + " bg-indigo-700 text-white"} onClick={() => {
            if (!promoEventId || !sponsorTitle) return setErr("Required");
            void createSponsorshipOpportunityFn({ data: { eventId: promoEventId, title: sponsorTitle, askingCents: Number(sponsorAsk) || 50000, tier: "gold" } })
              .then(() => { setMsg("Opportunity published"); setSponsorTitle(""); return loadMarketplace(); })
              .catch((e: any) => setErr(e?.message || "Failed"));
          }}>Publish</button>
          <ul className="text-sm space-y-1">{(marketplace?.sponsors || []).map((s: any) => (
            <li key={s.id} className="border-b py-1 flex justify-between"><span>{s.title}</span><span>KES {(Number(s.asking_cents) / 100).toLocaleString()}</span></li>
          ))}</ul>
        </div>
      ) : null}

      {tab === "services" ? (
        <div className="rounded-2xl border bg-white p-5 space-y-3">
          <h2 className="font-semibold">Service providers (C14)</h2>
          <button type="button" className={btnClass + " bg-slate-800 text-white"} onClick={() =>
            void listServiceProvidersFn({ data: {} }).then((rows: any) => setMarketplace((m: any) => ({ ...(m || {}), providers: rows }))).catch((e: any) => setErr(e?.message || "Failed"))
          }>Load providers</button>
          <ul className="text-sm space-y-2">{(marketplace?.providers || []).map((pr: any) => (
            <li key={pr.id} className="flex justify-between border rounded-xl p-3">
              <div><p className="font-medium">{pr.display_name}</p><p className="text-xs text-mute">{pr.category}</p></div>
              <button type="button" className={btnClass + " text-xs bg-indigo-600 text-white"} onClick={() =>
                void createServiceLeadFn({ data: { providerId: pr.id, eventId: promoEventId || undefined } })
                  .then((r: any) => setMsg(`Lead fee KES ${(r.feeCents || 0) / 100}`))
                  .catch((e: any) => setErr(e?.message || "Failed"))
              }>Request lead</button>
            </li>
          ))}</ul>
        </div>
      ) : null}

      {tab === "certificates" ? (
        <div className="rounded-2xl border bg-white p-5 space-y-3">
          <h2 className="font-semibold">Certificates (D18)</h2>
          <select className={inputClass + " w-full"} value={certEventId} onChange={(e) => setCertEventId(e.target.value)}>
            <option value="">Select event</option>
            {(data?.events || []).map((e: any) => (<option key={e.id} value={e.id}>{e.title}</option>))}
          </select>
          <input className={inputClass + " w-full"} placeholder="Attendee name" value={certName} onChange={(e) => setCertName(e.target.value)} />
          <button type="button" className={btnClass + " bg-indigo-700 text-white"} onClick={() => {
            if (!certEventId || !certName) return setErr("Required");
            void issueEventHubCertificateFn({ data: { eventId: certEventId, attendeeName: certName } })
              .then((r: any) => { setMsg(`Cert ${r.certificateCode}`); setCertName(""); return loadMarketplace(); })
              .catch((e: any) => setErr(e?.message || "Failed"));
          }}>Issue certificate</button>
          <ul className="text-sm space-y-1">{(marketplace?.certificates || []).map((c: any) => (
            <li key={c.id} className="border-b py-1">{c.attendee_name} · {c.certificate_code}</li>
          ))}</ul>
        </div>
      ) : null}

      {tab === "subscriptions" ? (
        <div className="rounded-2xl border bg-white p-5 space-y-3">
          <h2 className="font-semibold">Subscriptions (D16)</h2>
          <p className="text-sm text-mute">Pro KES {((settingsHub?.subscriptionProCents || 99900) / 100).toLocaleString()}/mo · Business KES {((settingsHub?.subscriptionBusinessCents || 249900) / 100).toLocaleString()}/mo</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnClass + " bg-indigo-600 text-white"} onClick={() =>
              void subscribeOrganizerFn({ data: { plan: "professional" } })
                .then((r: any) => setMsg(`Pro until ${r.endsAt}`)).catch((e: any) => setErr(e?.message || "Failed"))
            }>Professional</button>
            <button type="button" className={btnClass + " bg-violet-700 text-white"} onClick={() =>
              void subscribeOrganizerFn({ data: { plan: "business" } })
                .then((r: any) => setMsg(`Business until ${r.endsAt}`)).catch((e: any) => setErr(e?.message || "Failed"))
            }>Business</button>
          </div>
        </div>
      ) : null}

      {tab === "merchandise" ? (
        <div className="rounded-2xl border bg-white p-5 space-y-3">
          <h2 className="font-semibold">Merchandise (E22)</h2>
          <select className={inputClass + " w-full"} value={promoEventId} onChange={(e) => setPromoEventId(e.target.value)}>
            <option value="">Select event</option>
            {(data?.events || []).map((e: any) => (<option key={e.id} value={e.id}>{e.title}</option>))}
          </select>
          <input className={inputClass + " w-full"} placeholder="Item name" value={merchName} onChange={(e) => setMerchName(e.target.value)} />
          <input className={inputClass + " w-full"} placeholder="Price cents" value={merchPrice} onChange={(e) => setMerchPrice(e.target.value)} />
          <button type="button" className={btnClass + " bg-indigo-700 text-white"} onClick={() => {
            if (!promoEventId || !merchName) return setErr("Required");
            void addMerchandiseFn({ data: { eventId: promoEventId, name: merchName, priceCents: Number(merchPrice) || 150000, stock: 50 } })
              .then(() => { setMsg("Listed"); setMerchName(""); return loadMarketplace(); })
              .catch((e: any) => setErr(e?.message || "Failed"));
          }}>List item</button>
          <ul className="text-sm space-y-1">{(marketplace?.merch || []).map((m: any) => (
            <li key={m.id} className="border-b py-1 flex justify-between"><span>{m.name}</span><span>KES {(Number(m.price_cents) / 100).toLocaleString()}</span></li>
          ))}</ul>
        </div>
      ) : null}

      {tab === "photos" ? (
        <div className="rounded-2xl border bg-white p-5 space-y-3">
          <h2 className="font-semibold">Photo sales (E21) & data reports (E25)</h2>
          <select className={inputClass + " w-full"} value={promoEventId} onChange={(e) => setPromoEventId(e.target.value)}>
            <option value="">Select event</option>
            {(data?.events || []).map((e: any) => (<option key={e.id} value={e.id}>{e.title}</option>))}
          </select>
          <button type="button" className={btnClass + " bg-indigo-700 text-white"} onClick={() => {
            if (!promoEventId) return setErr("Select event");
            void addPhotoListingFn({ data: { eventId: promoEventId, imageUrl: "/placeholder-photo.jpg", title: "Event photo", priceCents: 50000 } })
              .then(() => { setMsg("Photo listed"); return loadMarketplace(); })
              .catch((e: any) => setErr(e?.message || "Failed"));
          }}>Add photo listing</button>
          <ul className="text-sm space-y-1">{(marketplace?.photos || []).map((ph: any) => (
            <li key={ph.id} className="border-b py-1 flex justify-between"><span>{ph.title || ph.id}</span><span>KES {(Number(ph.price_cents) / 100).toLocaleString()}</span></li>
          ))}</ul>
          <button type="button" className={btnClass + " bg-slate-700 text-white"} onClick={() => {
            if (!promoEventId) return setErr("Select event");
            void requestDataReportFn({ data: { eventId: promoEventId } })
              .then((r: any) => setMsg(`Report ready. Tickets: ${r.payload?.ticketsSold ?? 0}`))
              .catch((e: any) => setErr(e?.message || "Failed"));
          }}>Generate data report</button>
        </div>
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
    </EventHubStudioShell>
  );
}
