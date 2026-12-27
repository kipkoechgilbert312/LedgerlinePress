import { adminRead } from "@/lib/news/admin-read";
/**
 * Desk panel: recipe categories CRUD + approve/edit recipe posts.
 */
import { useEffect, useState } from "react";
import {
  listRecipeCategoriesFn,
  adminSaveRecipeCategoryFn,
  adminDeleteRecipeCategoryFn,
  adminListPendingRecipesFn,
  adminListPublishedRecipesFn,
  adminSetRecipeStatusFn,
  adminUpdateRecipeMetaFn,
} from "@/lib/news/recipe-admin-function";
import { btnClass, inputClass } from "@/components/ui";

export function RecipeKitchenAdminPanel() {
  const [cats, setCats] = useState<any[]>([]);
  const [pending, setPending] = useState<any[]>([]);
  const [published, setPublished] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [label, setLabel] = useState("");
  const [slug, setSlug] = useState("");
  const [desc, setDesc] = useState("");

  async function load() {
    const get = async (run: () => Promise<any>, set: (rows: any[]) => void, name: string) => {
      try {
        const rows = await run();
        if (!Array.isArray(rows)) throw new Error("the server sent no data");
        set(rows);
      } catch (e) {
        setMsg(`Could not load ${name}: ${e instanceof Error ? e.message : "unknown error"}`);
      }
    };
    await Promise.all([
      get(() => adminRead("recipeCategories", () => listRecipeCategoriesFn({ data: { all: true } })), setCats, "categories"),
      get(() => adminListPendingRecipesFn(), setPending, "pending recipes"),
      get(() => adminListPublishedRecipesFn(), setPublished, "published recipes"),
    ]);
  }
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-lg font-semibold">Recipes kitchen</h2>
        <p className="mt-1 text-xs text-mute">
          Manage recipe categories, approve submissions, and edit live recipe metadata. Structured-data checks run before publish.
        </p>
        {msg ? <p className="mt-2 text-sm text-teal-800">{msg}</p> : null}
      </header>

      <section>
        <h3 className="text-sm font-semibold">Recipe categories</h3>
        <p className="text-xs text-mute">Add, edit, or delete categories used on the kitchen hub and SEO.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input className={inputClass} placeholder="Label (e.g. Breakfast)" value={label} onChange={(e) => setLabel(e.target.value)} />
          <input
            className={inputClass}
            placeholder="slug (auto if empty)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
          <input className={inputClass} placeholder="Short description" value={desc} onChange={(e) => setDesc(e.target.value)} />
          <button
            type="button"
            className={btnClass}
            onClick={() => {
              void adminSaveRecipeCategoryFn({
                data: {
                  label,
                  slug: slug || label,
                  description: desc,
                },
              }).then(() => {
                setLabel("");
                setSlug("");
                setDesc("");
                setMsg("Category saved");
                return load();
              });
            }}
          >
            Add category
          </button>
        </div>
        <ul className="mt-4 space-y-2">
          {cats.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-xs">
              <input
                type="checkbox"
                checked={c.enabled !== false}
                title="Enabled"
                onChange={(e) =>
                  void adminSaveRecipeCategoryFn({
                    data: { ...c, enabled: e.target.checked, sortOrder: c.sort_order },
                  }).then(load)
                }
              />
              <input
                className={inputClass + " min-w-[8rem]"}
                defaultValue={c.label}
                onBlur={(e) => {
                  if (e.target.value !== c.label) {
                    void adminSaveRecipeCategoryFn({
                      data: { id: c.id, slug: c.slug, label: e.target.value, description: c.description, sortOrder: c.sort_order, enabled: c.enabled },
                    }).then(() => setMsg("Category updated"));
                  }
                }}
              />
              <span className="text-mute">{c.slug}</span>
              <button
                type="button"
                className="text-red-700 underline"
                onClick={() =>
                  void adminDeleteRecipeCategoryFn({ data: { id: c.id } }).then(() => {
                    setMsg("Category deleted");
                    return load();
                  })
                }
              >
                Delete
              </button>
            </li>
          ))}
          {!cats.length ? <li className="text-xs text-mute">No categories yet — add one above.</li> : null}
        </ul>
      </section>

      <section>
        <h3 className="text-sm font-semibold">Pending recipes (approval queue)</h3>
        <p className="text-xs text-mute">Same review path as articles — approve to publish, or send back for revision.</p>
        <ul className="mt-3 space-y-2">
          {pending.map((r) => (
            <li key={r.id} className="rounded-lg border border-line bg-card px-3 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{r.title}</span>
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900">{r.status}</span>
                <span className="text-mute">{r.author_name}</span>
                <a className="underline" href={`/story/${r.slug}`} target="_blank" rel="noreferrer">
                  Preview
                </a>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <select
                  className={inputClass + " w-40"}
                  defaultValue={r.recipe_category_slug || ""}
                  onChange={(e) =>
                    void adminUpdateRecipeMetaFn({
                      data: { id: r.id, recipeCategorySlug: e.target.value },
                    }).then(() => setMsg("Category assigned"))
                  }
                >
                  <option value="">Recipe category…</option>
                  {cats.filter((c) => c.enabled !== false).map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={btnClass + " bg-emerald-700 text-white"}
                  onClick={() =>
                    void adminSetRecipeStatusFn({ data: { id: r.id, status: "published" } }).then(() => {
                      setMsg("Recipe published");
                      return load();
                    })
                  }
                >
                  Approve & publish
                </button>
                <button
                  type="button"
                  className={btnClass}
                  onClick={() =>
                    void adminSetRecipeStatusFn({ data: { id: r.id, status: "revision" } }).then(() => {
                      setMsg("Sent for revision");
                      return load();
                    })
                  }
                >
                  Needs revision
                </button>
                <button
                  type="button"
                  className="text-red-700 underline"
                  onClick={() =>
                    void adminSetRecipeStatusFn({ data: { id: r.id, status: "rejected" } }).then(load)
                  }
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
          {!pending.length ? <li className="text-xs text-mute">Queue empty — no pending recipes.</li> : null}
        </ul>
      </section>

      <section>
        <h3 className="text-sm font-semibold">Published recipes (editable)</h3>
        <p className="text-xs text-mute">Edit title/category metadata. Full body edits use the story editor / author studio.</p>
        <ul className="mt-3 space-y-2">
          {published.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-xs">
              <input
                className={inputClass + " min-w-[12rem] flex-1"}
                defaultValue={r.title}
                onBlur={(e) => {
                  if (e.target.value !== r.title) {
                    void adminUpdateRecipeMetaFn({ data: { id: r.id, title: e.target.value } }).then(() =>
                      setMsg("Title updated"),
                    );
                  }
                }}
              />
              <select
                className={inputClass + " w-36"}
                defaultValue={r.recipe_category_slug || ""}
                onChange={(e) =>
                  void adminUpdateRecipeMetaFn({
                    data: { id: r.id, recipeCategorySlug: e.target.value },
                  }).then(() => setMsg("Category updated"))
                }
              >
                <option value="">Category…</option>
                {cats.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
              <a className="underline" href={`/story/${r.slug}`} target="_blank" rel="noreferrer">
                Open
              </a>
              <span className="text-mute">
                {r.views || 0} views · {r.likes || 0} likes
              </span>
            </li>
          ))}
          {!published.length ? <li className="text-xs text-mute">No published recipes yet.</li> : null}
        </ul>
      </section>
    </div>
  );
}
