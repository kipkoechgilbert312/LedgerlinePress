/**
 * Editorial franchises inside the desk shell. One panel, shown to every desk user with the
 * sections their role allows: admins manage franchises and the homepage debate; editors and
 * admins review submissions; everyone can write, and see their own stories and the rates.
 * The server enforces every permission; this panel only presents the options.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  debateFn,
  debateSaveFn,
  franchiseArchiveFn,
  franchiseDeskFn,
  franchiseReviewFn,
  franchiseSaveFn,
} from "@/lib/news/franchise";
import { ImageUploadField } from "@/components/image-upload-field";
import { FranchiseRates } from "@/components/franchise-rates";
import { useFranchisePolicy } from "@/components/franchise-policy";
import { AdminArticleCompose } from "@/components/admin-article-compose";
import { AuthorSimpleCompose, type AuthorComposePayload } from "@/components/author-simple-compose";
import type { FranchiseOption } from "@/components/franchise-picker";

type Tab = "manage" | "queue" | "write" | "mine" | "debate" | "rates";
type Flash = { text: string; tone: "ok" | "error" } | null;
type Tone = "good" | "warn" | "bad" | "info" | "muted";

const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  pending: "Pending review",
  approved: "Published",
  revision: "Changes requested",
  rejected: "Rejected",
};
const STATUS_TONE: Record<string, Tone> = { draft: "muted", pending: "warn", approved: "good", revision: "info", rejected: "bad" };

const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";
const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#7f1733] focus:outline-none focus:ring-2 focus:ring-[#7f1733]/20";
const btnPrimary = "inline-flex items-center justify-center rounded-lg bg-[#7f1733] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#641229] disabled:cursor-not-allowed disabled:opacity-50";
const btnGhost = "inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50";
const btnDanger = "inline-flex items-center justify-center rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50";
const btnRow = "rounded-md px-2 py-1 text-xs font-semibold transition disabled:opacity-40";
const PILL: Record<Tone, string> = {
  good: "bg-emerald-100 text-emerald-800",
  warn: "bg-amber-100 text-amber-900",
  bad: "bg-rose-100 text-rose-800",
  info: "bg-indigo-100 text-indigo-800",
  muted: "bg-slate-100 text-slate-600",
};

const BLANK_FRANCHISE = {
  id: "", name: "", slug: "", description: "", guidelines: "", cover: "", icon: "", accent: "#be123c",
  sort: 100, seo_title: "", seo_description: "", active: true, submissions: true, homepage: true,
};

const errText = (e: unknown, fallback: string) => (e as { message?: string } | null)?.message || fallback;
const dateText = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-GB") : "");

function Pill({ tone = "muted", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${PILL[tone]}`}>{children}</span>;
}

function Segmented({ value, options, onChange }: { value: Tab; options: [Tab, string, number?][]; onChange: (t: Tab) => void }) {
  return (
    <div role="tablist" aria-label="Franchise sections" className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
      {options.map(([id, text, count]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          onClick={() => onChange(id)}
          className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${value === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
        >
          {text}
          {typeof count === "number" ? <span className="ml-1.5 rounded-full bg-slate-200 px-1.5 text-[11px] text-slate-700">{count}</span> : null}
        </button>
      ))}
    </div>
  );
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block text-xs font-semibold text-slate-600">
      {label}
      {children}
      {hint ? <span className="mt-1 block text-[11px] font-normal text-slate-500">{hint}</span> : null}
    </label>
  );
}

/** Normalises the desk payload so every list is an array, whatever the server sends. */
function normaliseDesk(d: any) {
  if (!d || typeof d !== "object") throw new Error("The franchise desk could not be read. Try again.");
  return {
    admin: !!d.admin,
    reviewer: !!d.reviewer,
    franchises: Array.isArray(d.franchises) ? d.franchises : [],
    mine: Array.isArray(d.mine) ? d.mine : [],
    queue: Array.isArray(d.queue) ? d.queue : [],
  };
}

export function FranchiseDeskPanel() {
  const [desk, setDesk] = useState<ReturnType<typeof normaliseDesk> | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [tab, setTab] = useState<Tab | null>(null);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<Flash>(null);
  const fp = useFranchisePolicy();

  const [editing, setEditing] = useState<any>(null);
  const [writeKey, setWriteKey] = useState(0);
  const [edit, setEdit] = useState<any>(null);
  const [confirmArchive, setConfirmArchive] = useState("");
  const [find, setFind] = useState({ franchise: "", author: "", since: "", status: "pending" });
  const [review, setReview] = useState<{ id: string; decision: "revision" | "rejected"; note: string } | null>(null);

  const load = () =>
    franchiseDeskFn()
      .then((d: any) => {
        const n = normaliseDesk(d);
        setDesk(n);
        setLoadErr("");
        setTab((t) => t ?? (n.reviewer && n.queue.some((s: any) => s.status === "pending") ? "queue" : n.admin ? "manage" : "write"));
      })
      .catch((e) => setLoadErr(errText(e, "The franchise desk could not be loaded.")));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Runs a server action, reports the result, and reloads the desk. Returns whether it worked. */
  const run = async (job: () => Promise<unknown>, ok: string, after?: () => void) => {
    setBusy(true);
    try {
      await job();
      setFlash({ text: ok, tone: "ok" });
      after?.();
      await load();
      return true;
    } catch (e) {
      setFlash({ text: errText(e, "Something went wrong. Try again."), tone: "error" });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const pendingCount = useMemo(() => (desk?.queue || []).filter((s: any) => s.status === "pending").length, [desk]);
  const franchiseNames = useMemo(() => [...new Set<string>((desk?.queue || []).map((s: any) => String(s.franchise || "")).filter(Boolean))], [desk]);

  if (loadErr) {
    return (
      <div className="mx-auto max-w-3xl space-y-3">
        <h1 className="text-2xl font-bold text-[#181c32]">Editorial franchises</h1>
        <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800 ring-1 ring-rose-200">{loadErr}</p>
        <button type="button" className={btnGhost} onClick={() => { setLoadErr(""); void load(); }}>Try again</button>
      </div>
    );
  }
  if (!desk) return <p className="text-sm text-slate-500">Loading franchises…</p>;

  const options: [Tab, string, number?][] = [];
  if (desk.admin) options.push(["manage", "Franchises", desk.franchises.length]);
  if (desk.reviewer) options.push(["queue", "Review queue", pendingCount]);
  // Authors can write only while the admin keeps franchise creation switched on.
  const canWrite = desk.reviewer || fp.canCreate;
  if (canWrite) options.push(["write", "Write a story"]);
  options.push(["mine", "My stories", desk.mine.length]);
  if (desk.admin) options.push(["debate", "Homepage debate"]);
  options.push(["rates", "Reward rates"]);
  const active: Tab = tab && options.some(([id]) => id === tab) ? tab : options[0][0];

  // Writing: the same article form as the author and admin composers, with the franchise choice.
  const writeOptions: FranchiseOption[] = desk.franchises
    .filter((f: any) => f.active && !f.archived && (desk.admin || f.submissions))
    .map((f: any) => ({ id: f.id, name: f.name, icon: f.icon, accent: f.accent, description: f.description, guidelines: f.guidelines }));

  /** After a save: a new draft keeps its id so the next save updates it; anything else starts a fresh form. */
  function afterSave(payload: { title: string; bodyHtml: string; photos: string[]; thumbMode: "single" | "triple"; topic: string; dek?: string; franchiseId?: string; status?: string; id?: string }, res: any, ok: string) {
    setFlash({ text: ok, tone: "ok" });
    if (payload.status === "draft" && res?.id) {
      setEditing({ id: res.id, title: payload.title, bodyHtml: payload.bodyHtml, photos: payload.photos, thumbMode: payload.thumbMode, topic: payload.topic, dek: payload.dek || "", franchiseId: payload.franchiseId || "", status: "draft" });
    } else {
      setEditing(null);
    }
    setWriteKey((k) => k + 1);
    void load();
  }

  async function saveAuthorStory(payload: AuthorComposePayload) {
    const { authorSubmitArticleFn } = await import("@/lib/news/author-compose-function");
    const res: any = await authorSubmitArticleFn({
      data: {
        title: payload.title,
        bodyHtml: payload.bodyHtml,
        photos: payload.photos,
        thumbMode: payload.thumbMode,
        topic: payload.topic,
        status: payload.status || "pending",
        id: payload.id,
        dek: payload.dek,
        franchiseId: payload.franchiseId,
      },
    });
    afterSave(payload, res, payload.status === "draft" ? "Draft saved." : "Franchise story sent for review.");
  }

  async function saveAdminStory(payload: any, action: "draft" | "review" | "publish") {
    const { adminSaveArticleFn } = await import("@/lib/news/author-compose-function");
    const res: any = await adminSaveArticleFn({
      data: {
        id: payload.id,
        title: payload.title,
        dek: payload.dek,
        bodyHtml: payload.bodyHtml,
        photos: payload.photos,
        topic: payload.topic,
        premium: payload.premium,
        monetized: payload.monetized,
        status: payload.status,
        coverUrl: payload.coverUrl,
        franchiseId: payload.franchiseId,
      },
    });
    afterSave(payload, res, action === "draft" ? "Draft saved." : "Franchise story published.");
  }

  // Review ----------------------------------------------------------------
  const filteredQueue = desk.queue.filter(
    (s: any) =>
      (!find.franchise || s.franchise === find.franchise) &&
      (!find.status || s.status === find.status) &&
      String(s.author || "").toLowerCase().includes(find.author.trim().toLowerCase()) &&
      (!find.since || Date.parse(s.created_at) >= Date.parse(find.since)),
  );

  function submitReview() {
    if (!review) return;
    if (review.decision === "revision" && !review.note.trim()) return setFlash({ text: "Tell the author what to change.", tone: "error" });
    void run(
      () => franchiseReviewFn({ data: { id: review.id, decision: review.decision, note: review.note.trim() } }),
      review.decision === "revision" ? "Changes requested from the author." : "Story rejected.",
      () => setReview(null),
    );
  }

  // Franchises ------------------------------------------------------------
  function saveFranchise() {
    if (!edit) return;
    if (!String(edit.name || "").trim()) return setFlash({ text: "Give the franchise a name.", tone: "error" });
    void run(() => franchiseSaveFn({ data: edit }), "Franchise saved.", () => setEdit(null));
  }

  const field = (obj: any, set: (v: any) => void, key: string, label: string, opts: { rows?: number; type?: string; hint?: string } = {}) => (
    <Field label={label} hint={opts.hint}>
      {opts.rows ? (
        <textarea rows={opts.rows} className={input} value={obj[key] ?? ""} onChange={(e) => set({ ...obj, [key]: e.target.value })} />
      ) : (
        <input type={opts.type || "text"} className={input + (opts.type === "color" ? " h-10 p-1" : "")} value={obj[key] ?? ""} onChange={(e) => set({ ...obj, [key]: e.target.value })} />
      )}
    </Field>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7f1733]">Editorial</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#181c32]">Editorial franchises</h1>
          <p className="mt-1 max-w-3xl text-sm text-[#7e8299]">
            Original series with their own perspective. Write for a franchise, follow submissions through review, and see the reward rates.
          </p>
        </div>
      </div>

      {flash ? (
        <div role={flash.tone === "error" ? "alert" : "status"} className={`flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm ring-1 ${flash.tone === "error" ? "bg-rose-50 text-rose-900 ring-rose-200" : "bg-emerald-50 text-emerald-900 ring-emerald-200"}`}>
          <span>{flash.text}</span>
          <button type="button" className="shrink-0 text-xs font-semibold opacity-70 hover:opacity-100" onClick={() => setFlash(null)}>Dismiss</button>
        </div>
      ) : null}

      <Segmented value={active} options={options} onChange={(t) => { setTab(t); setFlash(null); }} />

      {/* Franchises (admins) */}
      {active === "manage" && desk.admin ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">{desk.franchises.length} franchises. Archived franchises stay on the site for existing stories but accept no new ones.</p>
            <button type="button" className={btnPrimary} onClick={() => setEdit({ ...BLANK_FRANCHISE })}>Add franchise</button>
          </div>

          {edit ? (
            <section className={`${card} space-y-4 border-slate-900 p-5`} aria-label={edit.id ? "Edit franchise" : "New franchise"}>
              <h2 className="text-base font-bold text-slate-900">{edit.id ? "Edit franchise" : "New franchise"}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {field(edit, setEdit, "name", "Name")}
                {field(edit, setEdit, "slug", "Web address", { hint: "Leave empty to create it from the name." })}
                {field(edit, setEdit, "description", "Short description")}
                {field(edit, setEdit, "icon", "Icon (emoji)")}
                {field(edit, setEdit, "accent", "Accent colour", { type: "color" })}
                {field(edit, setEdit, "sort", "Display order", { type: "number" })}
                {field(edit, setEdit, "seo_title", "SEO title")}
                {field(edit, setEdit, "seo_description", "SEO description")}
              </div>
              {field(edit, setEdit, "guidelines", "Editorial guidelines for writers", { rows: 4 })}
              <ImageUploadField label="Cover image" value={edit.cover || ""} onChange={(cover) => setEdit((e: any) => ({ ...e, cover }))} />
              <div className="flex flex-wrap gap-4 text-sm text-slate-700">
                {([["active", "Active"], ["submissions", "Writers may submit"], ["homepage", "Show on homepage"]] as const).map(([k, l]) => (
                  <label key={k} className="flex items-center gap-2">
                    <input type="checkbox" className="rounded border-slate-300" checked={!!edit[k]} onChange={(e) => setEdit({ ...edit, [k]: e.target.checked })} />
                    {l}
                  </label>
                ))}
              </div>
              <div className="flex gap-2">
                <button type="button" disabled={busy} className={btnPrimary} onClick={saveFranchise}>{busy ? "Saving…" : "Save franchise"}</button>
                <button type="button" className={btnGhost} onClick={() => setEdit(null)}>Cancel</button>
              </div>
            </section>
          ) : null}

          <div className="grid gap-3 md:grid-cols-2">
            {desk.franchises.map((f: any) => (
              <article key={f.id} className={`${card} flex flex-col gap-3 p-4`} style={{ borderTopWidth: 4, borderTopColor: f.accent || "#be123c" }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{f.icon} {f.name}</p>
                    <p className="text-xs text-slate-500">{f.description || "No description"}</p>
                  </div>
                  <Pill tone={f.archived ? "muted" : f.active ? "good" : "warn"}>{f.archived ? "Archived" : f.active ? "Active" : "Disabled"}</Pill>
                </div>
                <p className="text-xs text-slate-500">{f.published ?? 0} published · {f.pending ?? 0} pending review</p>
                <div className="mt-auto flex flex-wrap items-center gap-1 border-t border-slate-100 pt-3">
                  <a href={`/franchises/${f.slug}`} target="_blank" rel="noreferrer" className={`${btnRow} text-slate-700 hover:bg-slate-100`}>View page</a>
                  <button type="button" className={`${btnRow} text-[#7f1733] hover:bg-[#7f1733]/10`} onClick={() => setEdit({ ...BLANK_FRANCHISE, ...f })}>Edit</button>
                  {confirmArchive === f.id ? (
                    <>
                      <button type="button" disabled={busy} className={`${btnRow} text-rose-700 hover:bg-rose-50`} onClick={() => { setConfirmArchive(""); void run(() => franchiseArchiveFn({ data: { id: f.id, archived: !f.archived } }), f.archived ? "Franchise restored." : "Franchise archived."); }}>
                        Confirm {f.archived ? "restore" : "archive"}
                      </button>
                      <button type="button" className={`${btnRow} text-slate-600 hover:bg-slate-100`} onClick={() => setConfirmArchive("")}>Keep</button>
                    </>
                  ) : (
                    <button type="button" className={`${btnRow} text-slate-600 hover:bg-slate-100`} onClick={() => setConfirmArchive(f.id)}>{f.archived ? "Restore" : "Archive"}</button>
                  )}
                </div>
              </article>
            ))}
            {!desk.franchises.length ? <p className="text-sm text-slate-500">No franchises yet. Add the first one.</p> : null}
          </div>
        </div>
      ) : null}

      {/* Review queue (editors and admins) */}
      {active === "queue" && desk.reviewer ? (
        <div className="space-y-4">
          <div className={`${card} grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4`}>
            <Field label="Franchise">
              <select className={input} value={find.franchise} onChange={(e) => setFind({ ...find, franchise: e.target.value })}>
                <option value="">All franchises</option>
                {franchiseNames.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select className={input} value={find.status} onChange={(e) => setFind({ ...find, status: e.target.value })}>
                <option value="">All statuses</option>
                {["pending", "approved", "revision", "rejected"].map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
              </select>
            </Field>
            <Field label="Author">
              <input className={input} placeholder="Name contains…" value={find.author} onChange={(e) => setFind({ ...find, author: e.target.value })} />
            </Field>
            <Field label="Submitted since">
              <input type="date" className={input} value={find.since} onChange={(e) => setFind({ ...find, since: e.target.value })} />
            </Field>
          </div>

          <p className="text-sm text-slate-500">{filteredQueue.length} {filteredQueue.length === 1 ? "story" : "stories"} shown</p>

          {filteredQueue.map((s: any) => (
            <details key={s.id} className={`${card} p-4`} open={s.status === "pending" && filteredQueue.length <= 3}>
              <summary className="cursor-pointer list-none">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">{s.title}</span>
                  <Pill tone={STATUS_TONE[s.status] || "muted"}>{STATUS_LABEL[s.status] || s.status}</Pill>
                </div>
                <p className="mt-1 text-xs text-slate-500">{s.franchise} · {s.author || "Unknown author"} · {dateText(s.created_at)}</p>
              </summary>

              <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                {s.image ? <img src={s.image} alt="" className="max-h-72 w-full rounded-xl object-cover" loading="lazy" /> : null}
                {s.dek ? <p className="font-semibold text-slate-800">{s.dek}</p> : null}
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{s.body}</p>

                {s.status === "pending" ? (
                  review && review.id === s.id ? (
                    <div className="space-y-2 rounded-xl bg-slate-50 p-3">
                      <Field label={review.decision === "revision" ? "What should the author change? (required)" : "Reason for rejecting (optional)"}>
                        <textarea rows={3} className={input} value={review.note} onChange={(e) => setReview({ ...review, note: e.target.value })} />
                      </Field>
                      <div className="flex gap-2">
                        <button type="button" disabled={busy} className={review.decision === "rejected" ? btnDanger : btnPrimary} onClick={submitReview}>
                          {review.decision === "revision" ? "Send changes request" : "Reject story"}
                        </button>
                        <button type="button" className={btnGhost} onClick={() => setReview(null)}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={busy} className={btnPrimary} onClick={() => void run(() => franchiseReviewFn({ data: { id: s.id, decision: "approved", note: "" } }), "Story approved and published.")}>Approve and publish</button>
                      <button type="button" disabled={busy} className={btnGhost} onClick={() => setReview({ id: s.id, decision: "revision", note: "" })}>Request changes</button>
                      <button type="button" disabled={busy} className={btnGhost} onClick={() => setReview({ id: s.id, decision: "rejected", note: "" })}>Reject</button>
                    </div>
                  )
                ) : null}
              </div>
            </details>
          ))}
          {!filteredQueue.length ? <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No stories match these filters.</p> : null}
        </div>
      ) : null}

      {/* Writing: the article form, with the franchise choice */}
      {active === "write" && !canWrite ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Franchise stories are closed to authors right now. Your editor can reopen them.
        </p>
      ) : null}

      {active === "write" && canWrite ? (
        <div className="max-w-3xl">
          {desk.admin ? (
            <AdminArticleCompose
              key={editing?.id ? `edit-${editing.id}` : `new-${writeKey}`}
              initial={editing ?? undefined}
              franchises={writeOptions}
              franchiseMode="required"
              onSave={saveAdminStory}
            />
          ) : (
            <AuthorSimpleCompose
              key={editing?.id ? `edit-${editing.id}` : `new-${writeKey}`}
              initial={editing ?? undefined}
              franchises={writeOptions}
              franchiseMode="required"
              onSubmit={saveAuthorStory}
            />
          )}
        </div>
      ) : null}

      {/* My stories */}
      {active === "mine" ? (
        <section className="space-y-3">
          {desk.mine.map((s: any) => (
            <article key={s.id} className={`${card} flex flex-wrap items-start justify-between gap-3 p-4`}>
              <div className="min-w-0">
                <p className="font-bold text-slate-900">{s.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{s.franchise_name || ""}</p>
                {s.editor_note ? <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">Editor: {s.editor_note}</p> : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Pill tone={STATUS_TONE[s.status] || "muted"}>{STATUS_LABEL[s.status] || s.status}</Pill>
                {["draft", "revision", "rejected"].includes(s.status) ? (
                  <button
                    type="button"
                    className={btnGhost}
                    onClick={() => {
                      setEditing({ id: s.id, title: s.title || "", bodyHtml: s.body || "", photos: s.image ? [s.image] : [], thumbMode: "single", topic: "", dek: s.dek || "", franchiseId: s.franchise_id || "", status: s.status });
                      setWriteKey((k) => k + 1);
                      setTab("write");
                      setFlash({ text: "Editing your story. Save to keep your changes.", tone: "ok" });
                    }}
                  >
                    Edit
                  </button>
                ) : null}
              </div>
            </article>
          ))}
          {!desk.mine.length ? <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">You have not written a franchise story yet.</p> : null}
        </section>
      ) : null}

      {/* Debate (admins) */}
      {active === "debate" && desk.admin ? <DebateEditor busy={busy} onSave={(p) => run(() => debateSaveFn({ data: p }), p.question.trim() ? "Debate updated." : "Debate closed.")} /> : null}

      {/* Rates */}
      {active === "rates" ? <FranchiseRates /> : null}
    </div>
  );
}

function DebateEditor({ busy, onSave }: { busy: boolean; onSave: (p: { question: string; yes: string; no: string }) => Promise<boolean> }) {
  const [current, setCurrent] = useState<any>(null);
  const [form, setForm] = useState({ question: "", yes: "", no: "" });
  const [err, setErr] = useState("");
  useEffect(() => {
    debateFn()
      .then((d: any) => {
        setCurrent(d || null);
        if (d) setForm({ question: d.question || "", yes: d.yes_label || "", no: d.no_label || "" });
      })
      .catch(() => setErr("The current debate could not be loaded."));
  }, []);
  const total = current ? Number(current.yes || 0) + Number(current.no || 0) : 0;
  return (
    <section className={`${card} max-w-2xl space-y-4 p-5`}>
      <div>
        <h2 className="text-base font-bold text-slate-900">The Great Kenyan Debate</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          {current ? `Live now: "${current.question}" · ${total} ${total === 1 ? "vote" : "votes"}` : "No debate is live right now."}
        </p>
      </div>
      {err ? <p role="alert" className="text-sm text-rose-800">{err}</p> : null}
      <Field label="Question" hint="Leave empty and save to close the current debate.">
        <input className={input} value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First answer"><input className={input} value={form.yes} onChange={(e) => setForm({ ...form, yes: e.target.value })} /></Field>
        <Field label="Second answer"><input className={input} value={form.no} onChange={(e) => setForm({ ...form, no: e.target.value })} /></Field>
      </div>
      <button type="button" disabled={busy} className={btnPrimary} onClick={() => void onSave(form)}>Save debate</button>
    </section>
  );
}
