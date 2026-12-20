import { useEffect, useState } from "react";
import { btnClass, inputClass } from "@/components/ui";
import {
  listCommunityCategoriesFn, saveCommunityCategoryFn, deleteCommunityCategoryFn, reorderCommunityCategoriesFn,
  listHomepageSectionsFn, saveHomepageSectionFn, deleteHomepageSectionFn, moveHomepageSectionFn, reorderHomepageSectionsFn,
} from "@/lib/news/community-admin-function";
import { listCommunityQueueFn, moderateCommunityUpdateFn, setEditorialLabelFn } from "@/lib/news/community-updates-function";
import { listAllLocationsFn, saveLocationFn, setLocationStatusFn, mergeLocationsFn } from "@/lib/news/community-locations-function";

const SLOTS = ["centre", "left", "right", "full"];
const LAYOUTS = ["feature", "grid", "list", "spotlight"];
const RANKINGS = ["newest", "featured", "most_discussed", "most_shared", "rising", "editorial"];
const POLICIES = ["open", "review", "verified_only"];
const STATUSES = ["draft", "published", "scheduled", "hidden"];
const KINDS = ["country", "region", "district", "city", "ward"];
const blankCat = { id: "", slug: "", name: "", description: "", icon: "", colour: "", moderationPolicy: "review", enabled: true };
const blankSec = { id: "", title: "", subtitle: "", slot: "centre", layout: "grid", ranking: "newest", itemCount: 4, minItems: 2, status: "draft", publishAt: "", unpublishAt: "", categoryIds: [] as string[], labelKey: "" };
const LABELS = [["good_news", "Good news"], ["untold_story", "Untold story"], ["people_making_a_difference", "People making a difference"], ["community_spotlight", "Community spotlight"]];
const blankLoc = { id: "", parentId: "", kind: "country", name: "", countryCode: "" };

type Tab = "categories" | "sections" | "queue" | "locations";

/** Community admin: categories, homepage sections, the review queue and the location directory. */
export function CommunityAdminPanel() {
  const [tab, setTab] = useState<Tab>("queue");
  const [cats, setCats] = useState<any[]>([]);
  const [secs, setSecs] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [locs, setLocs] = useState<any[]>([]);
  const [cat, setCat] = useState<any>(blankCat);
  const [sec, setSec] = useState<any>(blankSec);
  const [loc, setLoc] = useState<any>(blankLoc);
  const [merge, setMerge] = useState({ sourceId: "", targetId: "" });
  const [dragId, setDragId] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const loadAll = () => {
    listCommunityCategoriesFn().then((r: any) => setCats(Array.isArray(r) ? r : [])).catch((e: any) => setErr(e?.message || "Could not load categories."));
    listHomepageSectionsFn().then((r: any) => setSecs(Array.isArray(r) ? r : [])).catch((e: any) => setErr(e?.message || "Could not load sections."));
    listCommunityQueueFn().then((r: any) => setQueue(Array.isArray(r) ? r : [])).catch(() => setQueue([]));
    listAllLocationsFn().then((r: any) => setLocs(Array.isArray(r) ? r : [])).catch(() => setLocs([]));
  };
  useEffect(() => { loadAll(); }, []);

  async function run(fn: () => Promise<any>, ok: string, after?: () => void) {
    setErr(""); setMsg("");
    try { await fn(); setMsg(ok); after?.(); loadAll(); }
    catch (e: any) { setErr(e?.message || "Something went wrong."); }
  }

  async function moveCat(i: number, dir: -1 | 1) {
    const ids = cats.map((c) => c.id); const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    await run(() => reorderCommunityCategoriesFn({ data: { ids } }), "Order saved.");
  }

  /** Drag a section onto another in the same slot: the slot's order is rewritten in one save. */
  async function dropSection(targetId: string, slot: string) {
    if (!dragId || dragId === targetId) return setDragId("");
    const inSlot = secs.filter((s) => s.slot === slot).map((s) => s.id);
    const from = inSlot.indexOf(dragId), to = inSlot.indexOf(targetId);
    if (from < 0 || to < 0) return setDragId("");
    inSlot.splice(to, 0, inSlot.splice(from, 1)[0]);
    setDragId("");
    await run(() => reorderHomepageSectionsFn({ data: { slot, ids: inSlot } }), "Order saved.");
  }

  const f = (set: (x: any) => void, cur: any) => (k: string) => (e: any) => set({ ...cur, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const pending = queue.length;
  const tabs: [Tab, string][] = [["queue", `Review queue (${pending})`], ["categories", "Categories"], ["sections", "Homepage sections"], ["locations", "Locations"]];

  return (
    <section className="max-w-6xl space-y-6 rounded-2xl border border-line bg-white p-6">
      <div>
        <h2 className="font-serif text-2xl text-ink">Community</h2>
        <p className="mt-1 text-sm text-mute">Review submissions, manage categories and homepage sections, and keep the location directory.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {tabs.map(([t, label]) => (
          <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}
            className={"rounded-full px-4 py-2 text-xs font-semibold " + (tab === t ? "bg-slate-900 text-white" : "border border-line text-ink")}>{label}</button>
        ))}
      </div>
      {msg ? <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
      {err ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}

      {tab === "queue" ? (
        <div className="space-y-3">
          {queue.length ? queue.map((q) => (
            <article key={q.id} className="space-y-2 rounded-xl border border-line p-4">
              <p className="text-xs text-mute">{q.categoryName} · {q.authorName}{q.verifiedReporter ? " · verified reporter (priority)" : ""} · {new Date(q.createdAt).toLocaleString()}</p>
              <p className="whitespace-pre-line text-sm text-ink">{q.body}</p>
              {q.imageUrl ? <p className="text-xs text-mute">Photo: {q.imageUrl}</p> : null}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btnClass + " bg-emerald-700 text-white"} onClick={() => run(() => moderateCommunityUpdateFn({ data: { id: q.id, action: "approve" } }), "Published.")}>Approve</button>
                <button type="button" className={btnClass} onClick={() => run(() => moderateCommunityUpdateFn({ data: { id: q.id, action: "feature" } }), "Featured.")}>Feature</button>
                <button type="button" className={btnClass} onClick={() => { if (window.confirm("Reject this update?")) void run(() => moderateCommunityUpdateFn({ data: { id: q.id, action: "reject" } }), "Rejected."); }}>Reject</button>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="text-xs text-mute">Editor labels:</span>
                {LABELS.map(([key, name]) => (
                  <button key={key} type="button" className={btnClass} onClick={() => run(() => setEditorialLabelFn({ data: { id: q.id, label: key, on: true } }), `Labelled ${name}.`)}>{name}</button>
                ))}
              </div>
            </article>
          )) : <p className="text-sm text-mute">Nothing is waiting for review.</p>}
        </div>
      ) : null}

      {tab === "categories" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-2">
            {cats.length ? cats.map((c, i) => (
              <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{c.name} {!c.enabled ? <span className="text-xs text-mute">(disabled)</span> : null}</p>
                  <p className="text-xs text-mute">{c.slug} · {c.moderationPolicy} · {c.updateCount} updates</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" className={btnClass} onClick={() => moveCat(i, -1)} aria-label="Move up">↑</button>
                  <button type="button" className={btnClass} onClick={() => moveCat(i, 1)} aria-label="Move down">↓</button>
                  <button type="button" className={btnClass} onClick={() => setCat(c)}>Edit</button>
                  <button type="button" className={btnClass} onClick={() => { if (window.confirm(`Delete ${c.name}?`)) void run(() => deleteCommunityCategoryFn({ data: { id: c.id } }), "Category deleted."); }}>Delete</button>
                </div>
              </div>
            )) : <p className="text-sm text-mute">No categories yet. Add the first one.</p>}
          </div>
          <div className="space-y-3 rounded-xl border border-line p-4">
            <p className="font-semibold text-ink">{cat.id ? "Edit category" : "New category"}</p>
            <input className={inputClass + " w-full"} placeholder="Name" value={cat.name} onChange={f(setCat, cat)("name")} />
            <input className={inputClass + " w-full"} placeholder="Slug, e.g. good-news" value={cat.slug} onChange={f(setCat, cat)("slug")} />
            <textarea className={inputClass + " w-full"} rows={2} placeholder="Description" value={cat.description} onChange={f(setCat, cat)("description")} />
            <div className="grid grid-cols-2 gap-2">
              <input className={inputClass} placeholder="Icon" value={cat.icon} onChange={f(setCat, cat)("icon")} />
              <input className={inputClass} placeholder="#176BFF" value={cat.colour} onChange={f(setCat, cat)("colour")} />
            </div>
            <select className={inputClass + " w-full"} value={cat.moderationPolicy} onChange={f(setCat, cat)("moderationPolicy")}>
              {POLICIES.map((p) => <option key={p} value={p}>{p.replace("_", " ")}</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={cat.enabled} onChange={f(setCat, cat)("enabled")} /> Enabled</label>
            <div className="flex gap-2">
              <button type="button" className={btnClass + " bg-indigo-700 text-white"} onClick={() => run(() => saveCommunityCategoryFn({ data: cat }), "Category saved.", () => setCat(blankCat))}>Save</button>
              {cat.id ? <button type="button" className={btnClass} onClick={() => setCat(blankCat)}>Cancel</button> : null}
            </div>
          </div>
        </div>
      ) : null}

      {tab === "sections" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <p className="text-xs text-mute">Drag a section onto another in the same slot to reorder it. The arrows also work.</p>
            {SLOTS.map((slot) => (
              <div key={slot}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-mute">{slot}</p>
                <ul className="space-y-2">
                  {secs.filter((s) => s.slot === slot).map((s) => (
                    <li key={s.id} draggable
                      onDragStart={() => setDragId(s.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => { e.preventDefault(); void dropSection(s.id, slot); }}
                      className={"flex cursor-grab items-center justify-between gap-3 rounded-xl border border-line p-3 " + (dragId === s.id ? "opacity-50" : "")}>
                      <div className="min-w-0">
                        <p className="font-semibold text-ink">{s.title}</p>
                        <p className="text-xs text-mute">{s.layout} · {s.ranking} · shows {s.itemCount} (min {s.minItems}) · {s.status}</p>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button type="button" className={btnClass} onClick={() => run(() => moveHomepageSectionFn({ data: { id: s.id, direction: "up" } }), "Order saved.")} aria-label="Move up">↑</button>
                        <button type="button" className={btnClass} onClick={() => run(() => moveHomepageSectionFn({ data: { id: s.id, direction: "down" } }), "Order saved.")} aria-label="Move down">↓</button>
                        <button type="button" className={btnClass} onClick={() => setSec({ ...s, publishAt: s.publishAt || "", unpublishAt: s.unpublishAt || "" })}>Edit</button>
                        <button type="button" className={btnClass} onClick={() => { if (window.confirm(`Delete ${s.title}?`)) void run(() => deleteHomepageSectionFn({ data: { id: s.id } }), "Section deleted."); }}>Delete</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="space-y-3 rounded-xl border border-line p-4">
            <p className="font-semibold text-ink">{sec.id ? "Edit section" : "New section"}</p>
            <input className={inputClass + " w-full"} placeholder="Title, e.g. The Stories Everyone Is Sharing" value={sec.title} onChange={f(setSec, sec)("title")} />
            <input className={inputClass + " w-full"} placeholder="Subtitle (optional)" value={sec.subtitle} onChange={f(setSec, sec)("subtitle")} />
            <div className="grid grid-cols-2 gap-2">
              <select className={inputClass} value={sec.slot} onChange={f(setSec, sec)("slot")}>{SLOTS.map((x) => <option key={x}>{x}</option>)}</select>
              <select className={inputClass} value={sec.layout} onChange={f(setSec, sec)("layout")}>{LAYOUTS.map((x) => <option key={x}>{x}</option>)}</select>
              <select className={inputClass} value={sec.ranking} onChange={f(setSec, sec)("ranking")}>{RANKINGS.map((x) => <option key={x}>{x}</option>)}</select>
              <select className={inputClass} value={sec.status} onChange={f(setSec, sec)("status")}>{STATUSES.map((x) => <option key={x}>{x}</option>)}</select>
              <label className="text-xs text-mute">Show<input className={inputClass + " mt-1 w-full"} type="number" min={1} max={12} value={sec.itemCount} onChange={f(setSec, sec)("itemCount")} /></label>
              <label className="text-xs text-mute">Minimum to appear<input className={inputClass + " mt-1 w-full"} type="number" min={1} max={12} value={sec.minItems} onChange={f(setSec, sec)("minItems")} /></label>
              <label className="text-xs text-mute">Starts<input className={inputClass + " mt-1 w-full"} type="datetime-local" value={sec.publishAt ? String(sec.publishAt).slice(0, 16) : ""} onChange={(e) => setSec({ ...sec, publishAt: e.target.value ? new Date(e.target.value).toISOString() : "" })} /></label>
              <label className="text-xs text-mute">Ends<input className={inputClass + " mt-1 w-full"} type="datetime-local" value={sec.unpublishAt ? String(sec.unpublishAt).slice(0, 16) : ""} onChange={(e) => setSec({ ...sec, unpublishAt: e.target.value ? new Date(e.target.value).toISOString() : "" })} /></label>
            </div>
            <div>
              <p className="mb-1 text-xs text-mute">Categories</p>
              <div className="flex flex-wrap gap-2">
                {cats.map((c) => {
                  const on = sec.categoryIds.includes(c.id);
                  return (
                    <button key={c.id} type="button" aria-pressed={on}
                      onClick={() => setSec({ ...sec, categoryIds: on ? sec.categoryIds.filter((x: string) => x !== c.id) : [...sec.categoryIds, c.id] })}
                      className={"rounded-full px-3 py-1 text-xs font-semibold " + (on ? "bg-slate-900 text-white" : "border border-line text-ink")}>{c.name}</button>
                  );
                })}
              </div>
            </div>
            {sec.ranking === "editorial" ? (
              <select className={inputClass + " w-full"} value={sec.labelKey || ""} onChange={f(setSec, sec)("labelKey")}>
                <option value="">Choose the editor label this section shows</option>
                {LABELS.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </select>
            ) : null}
            <div className="flex gap-2">
              <button type="button" className={btnClass + " bg-indigo-700 text-white"}
                onClick={() => run(() => saveHomepageSectionFn({ data: { ...sec, itemCount: Number(sec.itemCount), minItems: Number(sec.minItems), publishAt: sec.publishAt || null, unpublishAt: sec.unpublishAt || null, labelKey: sec.labelKey || null } }), "Section saved.", () => setSec(blankSec))}>Save section</button>
              {sec.id ? <button type="button" className={btnClass} onClick={() => setSec(blankSec)}>Cancel</button> : null}
            </div>
          </div>
        </div>
      ) : null}

      {tab === "locations" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-2">
            {locs.length ? locs.map((l) => (
              <div key={l.id} className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{l.name} <span className="text-xs text-mute">· {l.kind}{l.countryCode ? ` · ${l.countryCode}` : ""}</span></p>
                  <p className="text-xs text-mute">{l.status}{l.mergedIntoId ? " · merged" : ""}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" className={btnClass} onClick={() => setLoc({ id: l.id, parentId: l.parentId || "", kind: l.kind, name: l.name, countryCode: l.countryCode })}>Edit</button>
                  {l.status === "active" ? <button type="button" className={btnClass} onClick={() => run(() => setLocationStatusFn({ data: { id: l.id, status: "disabled" } }), "Location disabled.")}>Disable</button> : null}
                  {l.status === "disabled" ? <button type="button" className={btnClass} onClick={() => run(() => setLocationStatusFn({ data: { id: l.id, status: "active" } }), "Location enabled.")}>Enable</button> : null}
                </div>
              </div>
            )) : <p className="text-sm text-mute">No locations yet. Start with a country.</p>}
          </div>
          <div className="space-y-4">
            <div className="space-y-3 rounded-xl border border-line p-4">
              <p className="font-semibold text-ink">{loc.id ? "Edit location" : "New location"}</p>
              <div className="grid grid-cols-2 gap-2">
                <select className={inputClass} value={loc.kind} onChange={f(setLoc, loc)("kind")}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
                <input className={inputClass} placeholder="Country code (KE)" value={loc.countryCode} onChange={f(setLoc, loc)("countryCode")} />
              </div>
              <select className={inputClass + " w-full"} value={loc.parentId} onChange={f(setLoc, loc)("parentId")}>
                <option value="">No parent (countries only)</option>
                {locs.filter((p) => p.status === "active" && p.id !== loc.id).map((p) => <option key={p.id} value={p.id}>{p.name} ({p.kind})</option>)}
              </select>
              <input className={inputClass + " w-full"} placeholder="Name" value={loc.name} onChange={f(setLoc, loc)("name")} />
              <div className="flex gap-2">
                <button type="button" className={btnClass + " bg-indigo-700 text-white"} onClick={() => run(() => saveLocationFn({ data: { ...loc, parentId: loc.parentId || null } }), "Location saved.", () => setLoc(blankLoc))}>Save location</button>
                {loc.id ? <button type="button" className={btnClass} onClick={() => setLoc(blankLoc)}>Cancel</button> : null}
              </div>
            </div>
            <div className="space-y-3 rounded-xl border border-line p-4">
              <p className="font-semibold text-ink">Merge duplicates</p>
              <p className="text-xs text-mute">Users and updates on the first location move to the second. The first is kept as merged. Both must be the same kind.</p>
              <select className={inputClass + " w-full"} value={merge.sourceId} onChange={(e) => setMerge({ ...merge, sourceId: e.target.value })}>
                <option value="">Duplicate (will be merged away)</option>
                {locs.filter((l) => l.status === "active").map((l) => <option key={l.id} value={l.id}>{l.name} ({l.kind})</option>)}
              </select>
              <select className={inputClass + " w-full"} value={merge.targetId} onChange={(e) => setMerge({ ...merge, targetId: e.target.value })}>
                <option value="">Keep this one</option>
                {locs.filter((l) => l.status === "active").map((l) => <option key={l.id} value={l.id}>{l.name} ({l.kind})</option>)}
              </select>
              <button type="button" className={btnClass} disabled={!merge.sourceId || !merge.targetId}
                onClick={() => { if (window.confirm("Merge these locations? This cannot be undone from here.")) void run(() => mergeLocationsFn({ data: merge }), "Locations merged.", () => setMerge({ sourceId: "", targetId: "" })); }}>
                Merge
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
