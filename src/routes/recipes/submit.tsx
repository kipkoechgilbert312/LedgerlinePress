import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass, areaClass, Field } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getRecipeProgrammeFn, submitAuthorRecipeFn } from "@/lib/news/recipe-programme-function";
import { uploadImageFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/recipes/submit")({
  head: () => ({ meta: [{ title: "Submit a recipe · LedgerlinePress" }, { name: "robots", content: "noindex" }] }),
  component: SubmitRecipe,
});

const EMPTY = {
  title: "",
  dek: "",
  category: "lifestyle",
  coverUrl: "",
  prepTimeMin: "15",
  cookTimeMin: "30",
  servings: "4",
  difficulty: "easy",
  cuisine: "",
  course: "",
  tips: "",
  nutritionNote: "",
};

function SubmitRecipe() {
  const { user, isPending } = useCurrentUserState();
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [ingredients, setIngredients] = useState<string[]>(["", "", ""]);
  const [steps, setSteps] = useState<string[]>(["", ""]);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<string[]>([]);
  const [done, setDone] = useState<"draft" | "submitted" | "">("");

  useEffect(() => {
    void getRecipeProgrammeFn().then((s: any) => setEnabled(s?.authorRecipesEnabled === true)).catch(() => setEnabled(false));
  }, []);

  async function onCover(file: File) {
    setUploading(true);
    setErr([]);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
      const res: any = await uploadImageFn({
        data: { contentType: file.type || "image/jpeg", fileName: file.name || "recipe.jpg", base64Data: btoa(binary) },
      } as any);
      const url = res?.url || res?.publicUrl || res?.path || "";
      if (!url) throw new Error("The photo did not upload. Try again.");
      setForm((f) => ({ ...f, coverUrl: url }));
    } catch (e: any) {
      setErr([e?.message || "Photo upload failed."]);
    } finally {
      setUploading(false);
    }
  }

  async function save(submit: boolean) {
    setBusy(true);
    setErr([]);
    setMsg("");
    try {
      const r: any = await submitAuthorRecipeFn({
        data: { ...form, ingredients, steps, submit, prepTimeMin: Number(form.prepTimeMin), cookTimeMin: Number(form.cookTimeMin), servings: Number(form.servings) },
      });
      setDone(submit ? "submitted" : "draft");
      setMsg(submit ? "Thank you. Your recipe is with the desk for review." : "Draft saved.");
      void r;
    } catch (e: any) {
      setErr(String(e?.message || "Could not save the recipe.").split(". ").filter(Boolean).map((s) => (s.endsWith(".") ? s : s + ".")));
    } finally {
      setBusy(false);
    }
  }

  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (isPending || enabled === null) {
    return <SiteFrame><p className="p-8 text-sm text-[#64748B]">Loading…</p></SiteFrame>;
  }
  if (!user) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="font-serif text-2xl text-[#07152D]">Sign in to submit a recipe</h1>
          <a href="/login?redirect=/recipes/submit" className={btnClass + " mt-6 inline-block bg-[#176BFF] text-white"}>Sign in</a>
        </div>
      </SiteFrame>
    );
  }
  if (!enabled) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="font-serif text-2xl text-[#07152D]">Recipe submissions are closed for now</h1>
          <p className="mt-2 text-sm text-[#64748B]">The desk has not opened recipes to authors yet. Check back soon.</p>
          <Link to="/recipes" className="mt-6 inline-block text-sm font-semibold text-[#176BFF] underline">Back to recipes</Link>
        </div>
      </SiteFrame>
    );
  }
  if (done) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="font-serif text-2xl text-[#07152D]">{done === "submitted" ? "Recipe submitted" : "Draft saved"}</h1>
          <p className="mt-2 text-sm text-[#64748B]">{msg}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/recipes" className={btnClass}>All recipes</Link>
            <button type="button" className={btnClass} onClick={() => { setDone(""); setForm(EMPTY); setIngredients(["", "", ""]); setSteps(["", ""]); }}>
              Submit another
            </button>
          </div>
        </div>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#176BFF]">Creator studio</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#07152D]">Submit a recipe</h1>
        <p className="mt-1 text-sm text-[#64748B]">Clear steps and a good photo help readers cook with confidence. Recipes are reviewed before they are published.</p>

        {err.length ? (
          <ul className="mt-5 space-y-1 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            {err.map((e) => <li key={e}>{e}</li>)}
          </ul>
        ) : null}

        <form className="mt-6 space-y-8" onSubmit={(e) => e.preventDefault()}>
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-[#07152D]">The basics</h2>
            <Field label="Recipe title">
              <input className={inputClass + " w-full"} value={form.title} onChange={set("title")} placeholder="Coconut rice with black beans" />
            </Field>
            <Field label="Short description">
              <textarea className={areaClass + " w-full"} rows={2} value={form.dek} onChange={set("dek")} placeholder="What makes this recipe worth cooking?" />
            </Field>
            <Field label="Cover photo">
              <input type="file" accept="image/*" disabled={uploading} onChange={(e) => { const f = e.target.files?.[0]; if (f) void onCover(f); }} className="block w-full text-sm" />
              {uploading ? <p className="mt-1 text-xs text-[#64748B]">Uploading…</p> : null}
              {form.coverUrl ? <img src={form.coverUrl} alt="Cover preview" className="mt-3 h-40 rounded-xl object-cover" /> : null}
            </Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Prep (minutes)"><input className={inputClass} type="number" min={0} value={form.prepTimeMin} onChange={set("prepTimeMin")} /></Field>
              <Field label="Cook (minutes)"><input className={inputClass} type="number" min={0} value={form.cookTimeMin} onChange={set("cookTimeMin")} /></Field>
              <Field label="Servings"><input className={inputClass} type="number" min={1} value={form.servings} onChange={set("servings")} /></Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Difficulty">
                <select className={inputClass} value={form.difficulty} onChange={set("difficulty")}>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </Field>
              <Field label="Cuisine"><input className={inputClass} value={form.cuisine} onChange={set("cuisine")} placeholder="Kenyan, Italian…" /></Field>
              <Field label="Course"><input className={inputClass} value={form.course} onChange={set("course")} placeholder="Dinner, breakfast…" /></Field>
            </div>
          </section>

          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-[#07152D]">Ingredients</h2>
              <button type="button" className="text-xs font-semibold text-[#176BFF]" onClick={() => setIngredients((x) => [...x, ""])}>+ Add ingredient</button>
            </div>
            {ingredients.map((v, i) => (
              <input key={i} className={inputClass + " w-full"} value={v} placeholder={`Ingredient ${i + 1}, for example "2 cups rice"`} onChange={(e) => setIngredients((x) => x.map((y, j) => (j === i ? e.target.value : y)))} />
            ))}
          </section>

          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-[#07152D]">Method</h2>
              <button type="button" className="text-xs font-semibold text-[#176BFF]" onClick={() => setSteps((x) => [...x, ""])}>+ Add step</button>
            </div>
            {steps.map((v, i) => (
              <div key={i} className="flex gap-2">
                <span className="mt-2 w-6 shrink-0 text-sm font-semibold text-[#64748B]">{i + 1}.</span>
                <textarea className={areaClass + " w-full"} rows={2} value={v} onChange={(e) => setSteps((x) => x.map((y, j) => (j === i ? e.target.value : y)))} />
              </div>
            ))}
          </section>

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-[#07152D]">Tips and notes</h2>
            <Field label="Cook's tips"><textarea className={areaClass + " w-full"} rows={3} value={form.tips} onChange={set("tips")} /></Field>
            <Field label="Nutrition note (optional)"><input className={inputClass + " w-full"} value={form.nutritionNote} onChange={set("nutritionNote")} /></Field>
          </section>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" disabled={busy || uploading} onClick={() => void save(false)} className={btnClass}>Save draft</button>
            <button type="button" disabled={busy || uploading} onClick={() => void save(true)} className={btnClass + " bg-[#176BFF] text-white hover:bg-[#12366A]"}>
              {busy ? "Submitting…" : "Submit for review"}
            </button>
          </div>
        </form>
      </div>
    </SiteFrame>
  );
}
