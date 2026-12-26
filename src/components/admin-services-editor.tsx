/**
 * Admin: full editor for premium services (price, discount, description, highlights),
 * and the CV revamp order panel (customer email, uploaded CV, delivery).
 */
import { useEffect, useState } from "react";
import { listAllServicesFn, saveServiceFn, updateOrderStatusFn } from "@/lib/news/api-functions";
import { adminListRevampOrdersFn, adminGetRevampFileFn } from "@/lib/news/revamp-orders-function";
import { money } from "@/lib/news/format";

type Svc = {
  id?: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  highlights: string[];
  category: string;
  serviceType: string;
  priceCents: number;
  currency: string;
  discountPercent: number;
  discountLabel: string;
  discountEndsAt: string | null;
  deliveryNote: string;
  active: boolean;
  featured: boolean;
  sortOrder: number;
  salesHeadline: string;
  salesPoints: string;
  guarantee: string;
  turnaroundText: string;
  paymentNote: string;
  faq: string;
  ctaLabel: string;
  allowAttachments: boolean;
};

const EMPTY: Svc = {
  slug: "",
  title: "",
  summary: "",
  body: "",
  highlights: [],
  category: "career",
  serviceType: "order",
  priceCents: 0,
  currency: "KES",
  discountPercent: 0,
  discountLabel: "",
  discountEndsAt: null,
  deliveryNote: "",
  active: true,
  featured: false,
  sortOrder: 0,
  salesHeadline: "",
  salesPoints: "",
  guarantee: "",
  turnaroundText: "",
  paymentNote: "",
  faq: "",
  ctaLabel: "",
  allowAttachments: true,
};

const field = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-claret";
const label = "mb-1 block text-xs font-semibold text-mute";

export function AdminServiceEditor() {
  const [list, setList] = useState<any[]>([]);
  const [editing, setEditing] = useState<Svc | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const rows: any = await listAllServicesFn();
    setList(Array.isArray(rows) ? rows : []);
  }
  useEffect(() => {
    void load().catch((e) => setErr(e instanceof Error ? e.message : "Could not load services"));
  }, []);

  function edit(s: any) {
    setEditing({
      id: s.id,
      slug: s.slug,
      title: s.title,
      summary: s.summary || "",
      body: s.body || "",
      highlights: s.highlights || [],
      category: s.category || "career",
      serviceType: s.serviceType || "order",
      priceCents: s.priceCents || 0,
      currency: s.currency || "KES",
      discountPercent: s.discountPercent || 0,
      discountLabel: s.discountLabel || "",
      discountEndsAt: s.discountEndsAt || null,
      deliveryNote: s.deliveryNote || "",
      active: s.active !== false,
      featured: !!s.featured,
      sortOrder: s.sortOrder || 0,
      salesHeadline: s.salesHeadline || "",
      salesPoints: (s.salesPoints || []).join("\n"),
      guarantee: s.guarantee || "",
      turnaroundText: s.turnaroundText || "",
      paymentNote: s.paymentNote || "",
      faq: (s.faq || []).map((f: { q: string; a: string }) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n"),
      ctaLabel: s.ctaLabel || "",
      allowAttachments: s.allowAttachments !== false,
    });
    setMsg("");
    setErr("");
  }

  async function save() {
    if (!editing) return;
    if (!editing.title.trim()) return setErr("Add a title.");
    if (!editing.summary.trim()) return setErr("Add a short summary (one or two sentences that explain the benefit).");
    if (editing.body.trim().length < 120) return setErr("Add a full description (at least a few sentences) so customers know what they get.");
    if (!editing.salesHeadline.trim()) return setErr("Add the headline customers read first (the promise that makes them order).");
    setBusy(true);
    setErr("");
    try {
      await saveServiceFn({
        data: {
          id: editing.id,
          title: editing.title.trim(),
          slug: editing.slug || editing.title,
          summary: editing.summary.trim(),
          body: editing.body.trim(),
          highlights: editing.highlights.join("\n"),
          category: editing.category,
          serviceType: editing.serviceType,
          priceCents: Math.round(Number(editing.priceCents) || 0),
          currency: editing.currency,
          discountPercent: Math.round(Number(editing.discountPercent) || 0),
          discountLabel: editing.discountLabel,
          discountEndsAt: editing.discountEndsAt || null,
          deliveryNote: editing.deliveryNote,
          active: editing.active,
          featured: editing.featured,
          sortOrder: Number(editing.sortOrder) || 0,
          salesHeadline: editing.salesHeadline.trim(),
          salesPoints: editing.salesPoints,
          guarantee: editing.guarantee.trim(),
          turnaroundText: editing.turnaroundText.trim(),
          paymentNote: editing.paymentNote.trim(),
          faq: editing.faq,
          ctaLabel: editing.ctaLabel.trim(),
          allowAttachments: editing.allowAttachments,
        } as any,
      });
      setMsg("Service saved. The page updates straight away.");
      setEditing(null);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  const priceNow = editing ? Math.round((editing.priceCents * (100 - Math.min(90, editing.discountPercent))) / 100) : 0;

  return (
    <div className="rounded-2xl border border-line bg-card p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl text-ink">Services, prices and discounts</h3>
          <p className="text-xs text-mute">Edit what customers see on the services page. Prices and discounts apply to new orders.</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY })}
          className="h-10 rounded-full bg-claret px-4 text-sm font-semibold text-white"
        >
          + New service
        </button>
      </div>

      {msg ? <p className="text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="text-sm text-rose-700">{err}</p> : null}

      <ul className="divide-y divide-line rounded-xl border border-line">
        {list.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="font-semibold text-ink">{s.title} {s.active ? "" : <span className="text-xs text-mute">(hidden)</span>}</p>
              <p className="text-xs text-mute">
                {s.serviceType} · {money(s.priceCents, s.currency)}
                {s.discountPercent > 0 ? ` · ${s.discountPercent}% off → ${money(s.effectivePriceCents, s.currency)}` : ""}
              </p>
            </div>
            <button type="button" onClick={() => edit(s)} className="h-9 rounded-full border border-line px-4 text-xs font-semibold text-ink hover:bg-paper">
              Edit
            </button>
          </li>
        ))}
        {!list.length ? <li className="px-4 py-6 text-sm text-mute">No services yet. Create one to show it on the services page.</li> : null}
      </ul>

      {editing ? (
        <div className="space-y-4 rounded-xl border border-claret/30 bg-paper p-5">
          <p className="font-semibold text-ink">{editing.id ? "Edit service" : "New service"}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className={label}>Title</span>
              <input className={field} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div>
              <span className={label}>Web address (slug)</span>
              <input className={field} value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="generated from title" />
            </div>
            <div>
              <span className={label}>Type</span>
              <select className={field} value={editing.serviceType} onChange={(e) => setEditing({ ...editing, serviceType: e.target.value })}>
                <option value="order">Order (delivered by the desk)</option>
                <option value="cv_revamp">CV revamp (customer uploads CV after payment)</option>
                <option value="cv_builder">CV builder (interactive)</option>
              </select>
            </div>
            <div>
              <span className={label}>Category</span>
              <select className={field} value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {["career", "writing", "design", "consulting", "other"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
            <span className={label}>Short summary (shown on the listing, 1–2 sentences)</span>
            <textarea className={field} rows={2} value={editing.summary} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} />
          </div>
          <div>
            <span className={label}>Full description (“## Heading” for sections, “- ” for bullets, “1. ” for steps)</span>
            <textarea className={field} rows={12} value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })} />
          </div>
          <div>
            <span className={label}>Highlights (one per line, shown with a tick)</span>
            <textarea className={field} rows={4} value={editing.highlights.join("\n")} onChange={(e) => setEditing({ ...editing, highlights: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) })} />
          </div>

          <div className="space-y-4 rounded-xl border border-claret/20 bg-white p-4">
            <p className="text-sm font-semibold text-ink">Order page copy (what makes people order)</p>
            <div>
              <span className={label}>Headline customers read first</span>
              <input className={field} value={editing.salesHeadline} onChange={(e) => setEditing({ ...editing, salesHeadline: e.target.value })} placeholder="e.g. Turn your current CV into the one that gets the interview call" />
            </div>
            <div>
              <span className={label}>“What you get” points (one per line)</span>
              <textarea className={field} rows={5} value={editing.salesPoints} onChange={(e) => setEditing({ ...editing, salesPoints: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <span className={label}>Guarantee</span>
                <textarea className={field} rows={2} value={editing.guarantee} onChange={(e) => setEditing({ ...editing, guarantee: e.target.value })} />
              </div>
              <div>
                <span className={label}>Payment note (shown beside the price)</span>
                <textarea className={field} rows={2} value={editing.paymentNote} onChange={(e) => setEditing({ ...editing, paymentNote: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <span className={label}>Turnaround (e.g. Delivered within 2 to 5 working days)</span>
                <input className={field} value={editing.turnaroundText} onChange={(e) => setEditing({ ...editing, turnaroundText: e.target.value })} />
              </div>
              <div>
                <span className={label}>Order button text</span>
                <input className={field} value={editing.ctaLabel} onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })} placeholder="e.g. Get my revamped CV" />
              </div>
            </div>
            <div>
              <span className={label}>Questions and answers (blocks separated by a blank line: “Q: …” then “A: …”)</span>
              <textarea className={field} rows={6} value={editing.faq} onChange={(e) => setEditing({ ...editing, faq: e.target.value })} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <span className={label}>Price (KES, in cents)</span>
              <input type="number" className={field} value={editing.priceCents} onChange={(e) => setEditing({ ...editing, priceCents: Number(e.target.value) })} />
              <p className="mt-1 text-[11px] text-mute">{money(editing.priceCents, editing.currency)}</p>
            </div>
            <div>
              <span className={label}>Discount (%)</span>
              <input type="number" min={0} max={90} className={field} value={editing.discountPercent} onChange={(e) => setEditing({ ...editing, discountPercent: Number(e.target.value) })} />
            </div>
            <div>
              <span className={label}>Discount label</span>
              <input className={field} value={editing.discountLabel} onChange={(e) => setEditing({ ...editing, discountLabel: e.target.value })} placeholder="e.g. Launch offer" />
            </div>
            <div>
              <span className={label}>Discount ends (optional)</span>
              <input type="datetime-local" className={field} value={editing.discountEndsAt ? editing.discountEndsAt.slice(0, 16) : ""} onChange={(e) => setEditing({ ...editing, discountEndsAt: e.target.value ? new Date(e.target.value).toISOString() : null })} />
            </div>
          </div>
          <p className="text-xs text-mute">Customer pays: <strong className="text-ink">{money(priceNow, editing.currency)}</strong></p>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <span className={label}>Delivery note</span>
              <input className={field} value={editing.deliveryNote} onChange={(e) => setEditing({ ...editing, deliveryNote: e.target.value })} placeholder="e.g. Delivered within 48 hours" />
            </div>
            <div>
              <span className={label}>Order on listing</span>
              <input type="number" className={field} value={editing.sortOrder} onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })} />
            </div>
            <div className="flex items-end gap-5 pb-2 text-sm text-ink">
              <label className="flex items-center gap-2"><input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />Visible</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} />Featured</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={editing.allowAttachments} onChange={(e) => setEditing({ ...editing, allowAttachments: e.target.checked })} />Accepts CV attachment</label>
            </div>
          </div>

          <div className="flex gap-3">
            <button type="button" disabled={busy} onClick={() => void save()} className="h-11 rounded-full bg-claret px-6 text-sm font-semibold text-white disabled:opacity-60">
              {busy ? "Saving…" : "Save service"}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="h-11 rounded-full border border-line px-5 text-sm font-semibold text-ink">Cancel</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AdminRevampSubmissions() {
  const [orders, setOrders] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const rows: any = await adminListRevampOrdersFn();
    setOrders(Array.isArray(rows) ? rows : []);
  }
  useEffect(() => {
    void load().catch((e) => setErr(e instanceof Error ? e.message : "Could not load orders"));
  }, []);

  async function download(fileId: string) {
    setBusy(true);
    setErr("");
    try {
      const f: any = await adminGetRevampFileFn({ data: { fileId } });
      if (!f) throw new Error("File not found");
      const bytes = Uint8Array.from(atob(f.dataBase64), (c) => c.charCodeAt(0));
      // Always saved as a download (never rendered inline in the admin page).
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = f.filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Download failed");
    } finally {
      setBusy(false);
    }
  }

  async function markDelivered(id: string) {
    setBusy(true);
    try {
      await updateOrderStatusFn({ data: { id, status: "delivered" } });
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not update");
    } finally {
      setBusy(false);
    }
  }

  const statusTone: Record<string, string> = {
    pending_payment: "bg-amber-100 text-amber-900",
    paid: "bg-emerald-100 text-emerald-900",
    in_progress: "bg-sky-100 text-sky-900",
    delivered: "bg-slate-200 text-slate-800",
  };

  return (
    <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
      <div>
        <h3 className="font-serif text-xl text-ink">CV revamp orders</h3>
        <p className="text-xs text-mute">Each customer pays first, then uploads their current CV. Download the CV and reply to the customer&apos;s email.</p>
      </div>
      {err ? <p className="text-sm text-rose-700">{err}</p> : null}
      {!orders.length ? <p className="text-sm text-mute">No CV revamp orders yet.</p> : null}
      <ul className="space-y-3">
        {orders.map((o) => (
          <li key={o.id} className="rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-ink">{o.customerName || "Customer"} · <a href={`mailto:${o.customerEmail}`} className="text-claret">{o.customerEmail}</a></p>
                <p className="text-xs text-mute">
                  {o.customerPhone ? `${o.customerPhone} · ` : ""}{money(o.amountCents, o.currency)} · ordered {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : ""}
                </p>
                {o.brief ? <p className="mt-2 text-sm text-ink/80">Target: {o.brief}</p> : null}
              </div>
              <span className={"rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide " + (statusTone[o.status] || "bg-slate-100 text-slate-700")}>
                {o.status.replace("_", " ")}
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {o.files.length ? (
                o.files.map((f: any) => (
                  <div key={f.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-paper px-3 py-2 text-sm">
                    <span className="truncate text-ink">📄 {f.filename} <span className="text-xs text-mute">({Math.round(f.sizeBytes / 1024)} KB)</span></span>
                    <button type="button" disabled={busy} onClick={() => void download(f.id)} className="h-8 rounded-full bg-claret px-4 text-xs font-semibold text-white disabled:opacity-60">
                      Download CV
                    </button>
                  </div>
                ))
              ) : o.pendingFileCount ? (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  {o.pendingFileCount} CV attached. It will open here once the customer&apos;s payment is confirmed.
                </p>
              ) : (
                <p className="text-xs text-mute">No CV attached to this order.</p>
              )}
            </div>

            {o.files.length && o.status !== "delivered" ? (
              <div className="mt-3 flex justify-end">
                <button type="button" disabled={busy} onClick={() => void markDelivered(o.id)} className="h-9 rounded-full border border-line px-4 text-xs font-semibold text-ink disabled:opacity-60">
                  Mark delivered
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
