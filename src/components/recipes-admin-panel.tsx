import { useEffect, useState } from "react";
import { btnClass } from "@/components/ui";
import { getRecipeProgrammeFn, listPublicRecipesFn, setRecipeProgrammeFn } from "@/lib/news/recipe-programme-function";

/** Admin switch for author recipe submissions, with a view of what readers see. */
export function RecipesAdminPanel() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getRecipeProgrammeFn()
      .then((s: any) => setEnabled(s?.authorRecipesEnabled === true))
      .catch((e: any) => setErr(e?.message || "Could not load the recipe setting."));
    void listPublicRecipesFn({ data: { sort: "latest", limit: 60 } })
      .then((r: any) => setCount(Array.isArray(r) ? r.length : 0))
      .catch(() => setCount(0));
  }, []);

  async function toggle(next: boolean) {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const r: any = await setRecipeProgrammeFn({ data: { enabled: next } });
      setEnabled(r?.authorRecipesEnabled === true);
      setMsg(next ? "Authors can now submit recipes." : "Recipe submissions are closed for authors.");
    } catch (e: any) {
      setErr(e?.message || "Could not change the setting.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="max-w-2xl space-y-5 rounded-2xl border border-line bg-white p-6">
      <div>
        <h2 className="font-serif text-2xl text-ink">Recipes</h2>
        <p className="mt-1 text-sm text-mute">
          Open or close recipe submissions for author accounts. Submitted recipes go through the same review as articles.
        </p>
      </div>
      {msg ? <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
      {err ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line p-4">
        <div>
          <p className="font-semibold text-ink">Author recipe submissions</p>
          <p className="text-xs text-mute">
            {enabled === null ? "Loading…" : enabled ? "Open to authors" : "Closed to authors"}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" disabled={busy || enabled === true} onClick={() => void toggle(true)} className={btnClass + " bg-emerald-700 text-white disabled:opacity-50"}>
            Enable
          </button>
          <button type="button" disabled={busy || enabled === false} onClick={() => void toggle(false)} className={btnClass + " disabled:opacity-50"}>
            Disable
          </button>
        </div>
      </div>

      <p className="text-sm text-mute">
        Published recipes on the public page: <strong className="text-ink">{count === null ? "…" : count}</strong>
      </p>
    </section>
  );
}
