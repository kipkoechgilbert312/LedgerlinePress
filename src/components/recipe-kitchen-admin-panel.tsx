/**
 * Recipes kitchen (admin). Manages the categories that shape the public recipes page, the review
 * queue for submitted recipes, and the live recipes. Every action reports success or the real
 * error. Publishing needs ingredients and method steps; the server enforces it.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { adminRead } from "@/lib/news/admin-read";
import {
  listRecipeCategoriesFn,
  adminSaveRecipeCategoryFn,
  adminDeleteRecipeCategoryFn,
  adminListPendingRecipesFn,
  adminListPublishedRecipesFn,
  adminSetRecipeStatusFn,
  adminUpdateRecipeMetaFn,
} from "@/lib/news/recipe-admin-function";
import { BarChart, ChartCard, DonutChart, StatTile } from "@/components/admin-charts";

type Cat = { id: string; slug: string; label: string; description: string; sort_order: number; enabled: boolean };
type Recipe = {
  id: string;
  slug: string;
  title: string;
  status: string;
  recipe_category_slug?: string | null;
  author_name?: string;
  created_at?: string;
  updated_at?: string;
  published_at?: string;
  views?: number;
  likes?: number;
};
type Flash = { text: string; tone: "ok" | "error" } | null;
type Tab = "queue" | "categories" | "published";

const card = "rounded-2xl border border-line bg-white shadow-sm";
const input = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus:border-claret focus:outline-none focus:ring-2 focus:ring-claret/15";
const btnPrimary = "inline-flex items-center justify-center rounded-lg bg-claret px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50";
const btnGhost = "inline-flex items-center justify-center rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-ink transition hover:bg-paper disabled:opacity-50";
const btnDanger = "inline-flex items-center justify-center rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50";
const th = "px-3 py-2.5 text-[11px] font-bold uppercase tracking-wide text-mute";
const td = "px-3 py-3 align-top text-sm text-ink";

const errText = (e: unknown, fallback: string) => (e as { message?: string } | null)?.message || fallback;
const dateText = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-GB") : "—");
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

function Pill({ tone, children }: { tone: "good" | "warn" | "bad" | "muted"; children: ReactNode }) {
  const cls = { good: "bg-emerald-100 text-emerald-800", warn: "bg-amber-100 text-amber-900", bad: "bg-rose-100 text-rose-800", muted: "bg-slate-100 text-slate-600" }[tone];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${cls}`}>{children}</span>;
}

function Segmented({ value, options, onChange }: { value: Tab; options: [Tab, string][]; onChange: (t: Tab) => void }) {
  return (
    <div role="tablist" aria-label="Recipe kitchen sections" className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
      {options.map(([id, text]) => (
        <button key={id} type="button" role="tab" aria-selected={value === id} onClick={() => onChange(id)}
          className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${value === id ? "bg-white text-ink shadow-sm" : "text-mute hover:text-ink"}`}>
          {text}
        </button>
      ))}
    </div>
  );
}

function CategoryRow({ cat, count, busy: isBusy, onSave, onDelete }: { cat: Cat; count: number; busy: boolean; onSave: (p: Partial<Cat>) => void; onDelete: () => void }) {
  const [label, setLabel] = useState(cat.label);
  const [desc, setDesc] = useState(cat.description || "");
  const [order, setOrder] = useState(String(cat.sort_order ?? 100));
  const [askDelete, setAskDelete] = useState(false);
  const dirty = label.trim() !== cat.label || desc !== (cat.description || "") || Number(order) !== Number(cat.sort_order);
  return (
    <tr className={cat.enabled === false ? "opacity-60" : ""}>
      <td className={td}>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-mute">
          <input type="checkbox" className="h-4 w-4 rounded border-line text-claret" checked={cat.enabled !== false} disabled={isBusy}
            onChange={(e) => onSave({ enabled: e.target.checked })} aria-label={`Show ${cat.label}`} />
          {cat.enabled === false ? "Hidden" : "Shown"}
        </label>
      </td>
      <td className={td}>
        <input className={input + " mt-0"} value={label} aria-label={`Name of ${cat.label}`} onChange={(e) => setLabel(e.target.value)} />
        <p className="mt-1 font-mono text-[11px] text-mute">/{cat.slug}</p>
      </td>
      <td className={td}><input className={input + " mt-0"} value={desc} placeholder="Shown under the section title" aria-label={`Description of ${cat.label}`} onChange={(e) => setDesc(e.target.value)} /></td>
      <td className={td}><input type="number" min={0} max={9999} className={input + " mt-0 w-24"} value={order} aria-label={`Order of ${cat.label}`} onChange={(e) => setOrder(e.target.value)} /></td>
      <td className={td + " tabular-nums"}>{count}</td>
      <td className={td}>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled={!dirty || isBusy} className={btnGhost}
            onClick={() => {
              const o = Math.round(Number(order));
              if (!Number.isFinite(o) || o < 0 || o > 9999) return;
              onSave({ label: label.trim(), description: desc.trim(), sort_order: o });
            }}>Save</button>
          {askDelete ? (
            <span className="flex items-center gap-2 text-xs">
              <button type="button" disabled={isBusy} className={btnDanger} onClick={() => { setAskDelete(false); onDelete(); }}>Confirm delete</button>
              <button type="button" className={btnGhost} onClick={() => setAskDelete(false)}>Keep</button>
            </span>
          ) : (
            <button type="button" disabled={isBusy} className="text-sm font-semibold text-rose-700 hover:underline" onClick={() => setAskDelete(true)}>Delete</button>
          )}
        </div>
        {askDelete && count ? <p className="mt-1 text-xs text-amber-800">{count} published {count === 1 ? "recipe is" : "recipes are"} in this category. They stay published but leave this section.</p> : null}
      </td>
    </tr>
  );
}

export function RecipeKitchenAdminPanel() {
  const [cats, setCats] = useState<Cat[]>([]);
  const [pending, setPending] = useState<Recipe[]>([]);
  const [published, setPublished] = useState<Recipe[]>([]);
  const [loadErr, setLoadErr] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tab>("queue");
  const [flash, setFlash] = useState<Flash>(null);
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState("");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState({ label: "", slug: "", description: "", sortOrder: "100" });
  const [draftErr, setDraftErr] = useState("");

  async function load() {
    const errors: string[] = [];
    const get = async <T,>(name: string, run: () => Promise<T>): Promise<T | null> => {
      try {
        const rows = await run();
        if (!Array.isArray(rows)) throw new Error("the server sent no data");
        return rows;
      } catch (e) {
        errors.push(`${name}: ${errText(e, "unknown error")}`);
        return null;
      }
    };
    const [c, p, pub] = await Promise.all([
      get("categories", () => adminRead("recipeCategories", () => listRecipeCategoriesFn({ data: { all: true } }))),
      get("pending recipes", () => adminListPendingRecipesFn()),
      get("published recipes", () => adminListPublishedRecipesFn()),
    ]);
    if (c) setCats(c as Cat[]);
    if (p) setPending(p as Recipe[]);
    if (pub) setPublished(pub as Recipe[]);
    setLoadErr(errors.join(" · "));
    setLoaded(true);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Runs a server action, reports the real result, and refreshes the lists. */
  async function run(job: () => Promise<unknown>, ok: string): Promise<boolean> {
    setBusy(true);
    try {
      await job();
      setFlash({ text: ok, tone: "ok" });
      await load();
      return true;
    } catch (e) {
      setFlash({ text: errText(e, "The change was not saved. Try again."), tone: "error" });
      return false;
    } finally {
      setBusy(false);
    }
  }

  const liveCats = useMemo(() => cats.filter((c) => c.enabled !== false), [cats]);
  const countFor = (slug: string) => published.filter((r) => r.recipe_category_slug === slug).length;
  const totalViews = published.reduce((s, r) => s + Number(r.views || 0), 0);
  const unassigned = published.filter((r) => !r.recipe_category_slug).length;

  const viewsByCategory = useMemo(() => {
    const rows = liveCats.map((c) => ({
      label: c.label,
      value: published.filter((r) => r.recipe_category_slug === c.slug).reduce((s, r) => s + Number(r.views || 0), 0),
    }));
    if (unassigned) rows.push({ label: "No category", value: published.filter((r) => !r.recipe_category_slug).reduce((s, r) => s + Number(r.views || 0), 0) });
    return rows.filter((r) => r.value > 0);
  }, [liveCats, published, unassigned]);

  const recipesPerCategory = useMemo(
    () => [...liveCats.map((c) => ({ label: c.label, value: countFor(c.slug) })), ...(unassigned ? [{ label: "No category", value: unassigned }] : [])].filter((r) => r.value > 0),
    [liveCats, published, unassigned],
  );

  const matches = (r: Recipe) => !query.trim() || `${r.title} ${r.author_name || ""}`.toLowerCase().includes(query.trim().toLowerCase());

  function addCategory() {
    const label = draft.label.trim();
    const slug = slugify(draft.slug.trim() || label);
    if (!label) return setDraftErr("Give the category a name, for example Breakfast.");
    if (!slug) return setDraftErr("The web address needs letters or numbers.");
    if (cats.some((c) => c.slug === slug)) return setDraftErr("Another category already uses that web address.");
    const order = Math.round(Number(draft.sortOrder));
    if (!Number.isFinite(order) || order < 0 || order > 9999) return setDraftErr("Display order must be between 0 and 9999.");
    setDraftErr("");
    void run(
      () => adminSaveRecipeCategoryFn({ data: { label, slug, description: draft.description.trim(), sortOrder: order, enabled: true } }),
      `Category “${label}” added. It appears on the recipes page once it has recipes.`,
    ).then((ok) => ok && setDraft({ label: "", slug: "", description: "", sortOrder: "100" }));
  }

  function saveCategory(c: Cat, patch: Partial<Cat>) {
    const next = { ...c, ...patch };
    if (!next.label.trim()) return setFlash({ text: "A category needs a name.", tone: "error" });
    void run(
      () => adminSaveRecipeCategoryFn({ data: { id: c.id, slug: c.slug, label: next.label.trim(), description: next.description, sortOrder: next.sort_order, enabled: next.enabled } }),
      patch.enabled === undefined ? "Category saved." : next.enabled ? "Category shown on the recipes page." : "Category hidden from the recipes page.",
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-claret">Content</p>
          <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">Recipes kitchen</h2>
          <p className="mt-1 max-w-3xl text-sm text-mute">
            Approve submitted recipes, group them into categories, and manage what the public recipes page shows. A recipe needs ingredients and method steps before it can be published.
          </p>
        </div>
        <a href="/recipes" target="_blank" rel="noreferrer" className={btnGhost}>View the recipes page ↗</a>
      </div>

      {flash ? (
        <div role={flash.tone === "error" ? "alert" : "status"} className={`flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm ring-1 ${flash.tone === "error" ? "bg-rose-50 text-rose-900 ring-rose-200" : "bg-emerald-50 text-emerald-900 ring-emerald-200"}`}>
          <span>{flash.text}</span>
          <button type="button" className="shrink-0 text-xs font-semibold opacity-70 hover:opacity-100" onClick={() => setFlash(null)}>Dismiss</button>
        </div>
      ) : null}
      {loadErr ? <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800 ring-1 ring-rose-200">Could not load everything: {loadErr}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Published recipes" value={published.length.toLocaleString("en-KE")} />
        <StatTile label="Awaiting review" value={pending.length} tone={pending.length ? "alert" : undefined} />
        <StatTile label="Categories shown" value={liveCats.length} hint={`${cats.length - liveCats.length} hidden`} tone="good" />
        <StatTile label="Total views" value={totalViews.toLocaleString("en-KE")} hint={unassigned ? `${unassigned} recipes without a category` : "Every recipe has a category"} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard title="Views by category" subtitle="Where readers spend their time">
          <BarChart data={viewsByCategory} ariaLabel="Recipe views by category" format={(n) => Math.round(n).toLocaleString("en-KE")} />
        </ChartCard>
        <ChartCard title="Recipes per category" subtitle="How the published recipes are spread">
          <DonutChart slices={recipesPerCategory} ariaLabel="Published recipes per category" />
        </ChartCard>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented value={tab} onChange={setTab} options={[["queue", `Review queue (${pending.length})`], ["categories", `Categories (${cats.length})`], ["published", `Published (${published.length})`]]} />
        {tab === "published" ? (
          <input type="search" aria-label="Search published recipes" className={input + " mt-0 w-64"} placeholder="Search title or author" value={query} onChange={(e) => setQuery(e.target.value)} />
        ) : null}
      </div>

      {tab === "queue" ? (
        <div className="space-y-3">
          {!loaded ? <p className="text-sm text-mute">Loading…</p> : null}
          {pending.map((r) => (
            <article key={r.id} className={`${card} p-4 sm:p-5`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-ink">{r.title || "Untitled recipe"}</p>
                  <p className="mt-0.5 text-xs text-mute">{r.author_name || "Author"} · submitted {dateText(r.updated_at || r.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Pill tone={r.status === "revision" ? "muted" : "warn"}>{r.status === "revision" ? "Revision requested" : "Awaiting review"}</Pill>
                  <a href={`/story/${r.slug}`} target="_blank" rel="noreferrer" className="text-xs font-semibold text-claret hover:underline">Preview ↗</a>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-end gap-3">
                <label className="block text-xs font-semibold text-mute">
                  Category
                  <select className={input + " w-56"} value={r.recipe_category_slug || ""} disabled={busy}
                    onChange={(e) => void run(() => adminUpdateRecipeMetaFn({ data: { id: r.id, recipeCategorySlug: e.target.value, clearCategory: e.target.value === "" } }), "Category set.")}>
                    <option value="">No category</option>
                    {liveCats.map((c) => <option key={c.id} value={c.slug}>{c.label}</option>)}
                  </select>
                </label>
                <button type="button" disabled={busy} className={btnPrimary} onClick={() => void run(() => adminSetRecipeStatusFn({ data: { id: r.id, status: "published" } }), "Recipe published. It is live on the recipes page.")}>Approve & publish</button>
                <button type="button" disabled={busy} className={btnGhost} onClick={() => void run(() => adminSetRecipeStatusFn({ data: { id: r.id, status: "revision" } }), "Sent back to the author for changes.")}>Needs revision</button>
                {confirmId === `reject-${r.id}` ? (
                  <span className="flex items-center gap-2">
                    <button type="button" disabled={busy} className={btnDanger} onClick={() => { setConfirmId(""); void run(() => adminSetRecipeStatusFn({ data: { id: r.id, status: "rejected" } }), "Recipe rejected."); }}>Confirm reject</button>
                    <button type="button" className={btnGhost} onClick={() => setConfirmId("")}>Keep</button>
                  </span>
                ) : (
                  <button type="button" disabled={busy} className="text-sm font-semibold text-rose-700 hover:underline" onClick={() => setConfirmId(`reject-${r.id}`)}>Reject</button>
                )}
              </div>
            </article>
          ))}
          {loaded && !pending.length ? <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-sm text-mute">No recipes are waiting for review.</p> : null}
        </div>
      ) : null}

      {tab === "categories" ? (
        <div className="space-y-6">
          <section className={`${card} p-5`}>
            <h3 className="text-sm font-bold text-ink">Add a category</h3>
            <p className="mt-0.5 text-xs text-mute">Each category becomes a section on the recipes page, filled with the recipes assigned to it.</p>
            <div className="mt-4 grid gap-3 md:grid-cols-[1.2fr_1fr_2fr_auto_auto] md:items-end">
              <label className="block text-xs font-semibold text-mute">Name
                <input className={input} placeholder="e.g. Breakfast" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} />
              </label>
              <label className="block text-xs font-semibold text-mute">Web address
                <input className={input} placeholder={draft.label ? slugify(draft.label) : "auto from name"} value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
              </label>
              <label className="block text-xs font-semibold text-mute">Description
                <input className={input} placeholder="One line shown under the section title" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
              </label>
              <label className="block text-xs font-semibold text-mute">Order
                <input type="number" min={0} max={9999} className={input + " w-24"} value={draft.sortOrder} onChange={(e) => setDraft({ ...draft, sortOrder: e.target.value })} />
              </label>
              <button type="button" disabled={busy} className={btnPrimary} onClick={addCategory}>Add category</button>
            </div>
            {draftErr ? <p role="alert" className="mt-2 text-sm text-rose-700">{draftErr}</p> : null}
          </section>

          <section className={`${card} overflow-x-auto`}>
            <table className="w-full min-w-[860px]">
              <thead className="bg-paper">
                <tr>
                  <th className={th}>Shown</th>
                  <th className={th}>Name</th>
                  <th className={th}>Description</th>
                  <th className={th}>Order</th>
                  <th className={th}>Recipes</th>
                  <th className={th}></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {cats.map((c) => (
                  <CategoryRow key={c.id} cat={c} count={countFor(c.slug)} busy={busy}
                    onSave={(patch) => saveCategory(c, patch)}
                    onDelete={() => void run(() => adminDeleteRecipeCategoryFn({ data: { id: c.id } }), `“${c.label}” deleted. Its recipes stay published but leave this section.`)} />
                ))}
                {loaded && !cats.length ? <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-mute">No categories yet. Add the first one above.</td></tr> : null}
              </tbody>
            </table>
          </section>
        </div>
      ) : null}

      {tab === "published" ? (
        <section className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[860px]">
            <thead className="bg-paper">
              <tr>
                <th className={th}>Recipe</th>
                <th className={th}>Category</th>
                <th className={th}>Published</th>
                <th className={th}>Views</th>
                <th className={th}>Likes</th>
                <th className={th}></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {published.filter(matches).map((r) => (
                <tr key={r.id}>
                  <td className={td}>
                    <input className={input + " mt-0 min-w-[14rem]"} defaultValue={r.title} aria-label={`Title of ${r.title}`}
                      onBlur={(e) => {
                        const v = e.target.value.trim();
                        if (!v) { e.target.value = r.title; return setFlash({ text: "A recipe needs a title.", tone: "error" }); }
                        if (v !== r.title) void run(() => adminUpdateRecipeMetaFn({ data: { id: r.id, title: v } }), "Title saved.");
                      }} />
                    <p className="mt-1 text-xs text-mute">{r.author_name || "Author"}</p>
                  </td>
                  <td className={td}>
                    <select className={input + " mt-0 w-44"} value={r.recipe_category_slug || ""} aria-label={`Category of ${r.title}`} disabled={busy}
                      onChange={(e) => void run(() => adminUpdateRecipeMetaFn({ data: { id: r.id, recipeCategorySlug: e.target.value, clearCategory: e.target.value === "" } }), "Category saved.")}>
                      <option value="">No category</option>
                      {liveCats.map((c) => <option key={c.id} value={c.slug}>{c.label}</option>)}
                    </select>
                  </td>
                  <td className={td + " text-xs"}>{dateText(r.published_at)}</td>
                  <td className={td + " tabular-nums"}>{Number(r.views || 0).toLocaleString("en-KE")}</td>
                  <td className={td + " tabular-nums"}>{Number(r.likes || 0).toLocaleString("en-KE")}</td>
                  <td className={td}><a href={`/story/${r.slug}`} target="_blank" rel="noreferrer" className="text-xs font-semibold text-claret hover:underline">Open ↗</a></td>
                </tr>
              ))}
              {loaded && !published.filter(matches).length ? <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-mute">{published.length ? "No recipes match that search." : "No published recipes yet."}</td></tr> : null}
            </tbody>
          </table>
        </section>
      ) : null}
    </div>
  );
}
