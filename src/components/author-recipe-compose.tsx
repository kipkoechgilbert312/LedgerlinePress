/**
 * Author recipe composer — title, photo, category (admin-managed list),
 * cuisine/course/difficulty, times, servings, ingredients, method, tips.
 * Saves as draft or submits to the same desk review as articles.
 */
import { useEffect, useState } from "react";
import { OperaThumbPicker } from "@/components/opera-style-editor";
import { areaClass, btnClass, btnLine, inputClass } from "@/components/ui";
import { listRecipeCategoriesFn } from "@/lib/news/recipe-admin-function";
import { authorSubmitRecipeFn } from "@/lib/news/author-recipe-function";

type CatOption = { slug: string; label: string };

const COURSES = ["Breakfast", "Lunch", "Dinner", "Side", "Snack", "Dessert", "Drink"];

function numberOr(v: string, fallback: number) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function AuthorRecipeCompose({
  onSubmitted,
}: {
  onSubmitted?: (status: "draft" | "pending") => void;
}) {
  const [recipeId, setRecipeId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState("");
  const [dek, setDek] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [cats, setCats] = useState<CatOption[]>([]);
  const [cuisine, setCuisine] = useState("");
  const [course, setCourse] = useState("");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [servings, setServings] = useState("4");
  const [prepMin, setPrepMin] = useState("15");
  const [cookMin, setCookMin] = useState("30");
  const [calories, setCalories] = useState("");
  const [ingredients, setIngredients] = useState<string[]>(["", ""]);
  const [steps, setSteps] = useState<string[]>(["", ""]);
  const [tips, setTips] = useState("");
  const [nutritionNote, setNutritionNote] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [thumbMode, setThumbMode] = useState<"single" | "triple">("single");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [working, setWorking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void listRecipeCategoriesFn()
      .then((rows: any) => {
        if (cancelled || !Array.isArray(rows)) return;
        setCats(rows.filter((r: any) => r.enabled !== false).map((r: any) => ({ slug: String(r.slug), label: String(r.label) })));
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  function updateList(list: string[], setList: (v: string[]) => void, i: number, value: string) {
    const next = [...list];
    next[i] = value;
    setList(next);
  }

  async function run(status: "draft" | "pending") {
    setErr("");
    setMsg("");
    if (!title.trim()) return setErr("Add a recipe title.");
    const cleanIngs = ingredients.map((s) => s.trim()).filter(Boolean);
    const cleanSteps = steps.map((s) => s.trim()).filter(Boolean);
    const cleanPhotos = photos.filter(Boolean);
    if (status === "pending") {
      if (!cleanPhotos.length) return setErr("Add at least one photo of the finished dish.");
      if (!categorySlug) return setErr("Choose a recipe category.");
      if (cleanIngs.length < 2) return setErr("Add at least 2 ingredients.");
      if (cleanSteps.length < 2) return setErr("Add at least 2 method steps.");
    }
    const prep = numberOr(prepMin, 0);
    const cook = numberOr(cookMin, 0);
    setWorking(true);
    try {
      const res: any = await authorSubmitRecipeFn({
        data: {
          id: recipeId,
          title: title.trim(),
          dek: dek.trim(),
          categorySlug,
          photos: cleanPhotos,
          status,
          recipe: {
            prepTimeMin: prep,
            cookTimeMin: cook,
            totalTimeMin: prep + cook,
            servings: Math.max(1, numberOr(servings, 4)),
            difficulty,
            cuisine: cuisine.trim(),
            course: course.trim(),
            calories: numberOr(calories, 0),
            ingredients: cleanIngs,
            steps: cleanSteps,
            tips: tips.trim(),
            nutritionNote: nutritionNote.trim(),
          },
        },
      });
      if (res?.id) setRecipeId(String(res.id));
      if (status === "draft") {
        setMsg("Recipe draft saved. Submit it for review when it's ready.");
      } else {
        setMsg("Recipe submitted for review.");
        onSubmitted?.("pending");
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save recipe");
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col bg-white pb-10">
      <div className="border-b border-line px-4 py-3">
        <p className="text-sm font-semibold text-[#1a73e8]">New recipe</p>
        <p className="mt-1 text-[11px] text-mute">
          Recipes go through the same review as articles. Photos and clear steps help your recipe get approved and read.
        </p>
      </div>

      <div className="flex-1 space-y-5 px-4 py-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Recipe title</label>
          <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Sukuma wiki with garlic and tomato" />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Short description</label>
          <textarea className={areaClass} rows={2} value={dek} onChange={(e) => setDek(e.target.value)} placeholder="One or two lines that make people want to cook it." />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Category</label>
            <select className={inputClass} value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)}>
              <option value="">Choose a category…</option>
              {cats.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Course</label>
            <input className={inputClass} list="recipe-course-options" value={course} onChange={(e) => setCourse(e.target.value)} placeholder="Dinner, Breakfast…" />
            <datalist id="recipe-course-options">
              {COURSES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Cuisine</label>
            <input className={inputClass} value={cuisine} onChange={(e) => setCuisine(e.target.value)} placeholder="Kenyan, Coastal, Italian…" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Difficulty</label>
            <select className={inputClass} value={difficulty} onChange={(e) => setDifficulty(e.target.value as any)}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Prep (min)</label>
            <input className={inputClass} type="number" min={0} value={prepMin} onChange={(e) => setPrepMin(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Cook (min)</label>
            <input className={inputClass} type="number" min={0} value={cookMin} onChange={(e) => setCookMin(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Servings</label>
            <input className={inputClass} type="number" min={1} value={servings} onChange={(e) => setServings(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Calories / serving</label>
            <input className={inputClass} type="number" min={0} value={calories} onChange={(e) => setCalories(e.target.value)} placeholder="Optional" />
          </div>
        </div>

        <div>
          <p className="mb-1 text-sm font-medium text-ink">Photos</p>
          <OperaThumbPicker
            mode={thumbMode}
            onModeChange={(m) => {
              setThumbMode(m);
              setPhotos((p) => p.slice(0, m === "triple" ? 3 : 1));
            }}
            photos={photos}
            onPhotosChange={setPhotos}
          />
          <p className="mt-1 text-xs text-slate-500">Use a clear photo of the finished dish. The first photo is the cover.</p>
        </div>

        <div>
          <p className="mb-1 text-sm font-medium text-ink">Ingredients</p>
          <div className="space-y-2">
            {ingredients.map((ing, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className={inputClass}
                  value={ing}
                  onChange={(e) => updateList(ingredients, setIngredients, i, e.target.value)}
                  placeholder={`Ingredient ${i + 1} — e.g. 2 tbsp cooking oil`}
                />
                {ingredients.length > 2 ? (
                  <button type="button" className={btnLine} onClick={() => setIngredients(ingredients.filter((_, j) => j !== i))}>
                    ✕
                  </button>
                ) : null}
              </div>
            ))}
          </div>
          <button type="button" className={btnLine + " mt-2"} onClick={() => setIngredients([...ingredients, ""])}>
            + Add ingredient
          </button>
        </div>

        <div>
          <p className="mb-1 text-sm font-medium text-ink">Method</p>
          <div className="space-y-2">
            {steps.map((st, i) => (
              <div key={i} className="flex gap-2">
                <span className="mt-2 w-6 shrink-0 text-sm font-bold text-orange-700">{i + 1}.</span>
                <textarea
                  className={areaClass}
                  rows={2}
                  value={st}
                  onChange={(e) => updateList(steps, setSteps, i, e.target.value)}
                  placeholder="One clear action per step"
                />
                {steps.length > 2 ? (
                  <button type="button" className={btnLine} onClick={() => setSteps(steps.filter((_, j) => j !== i))}>
                    ✕
                  </button>
                ) : null}
              </div>
            ))}
          </div>
          <button type="button" className={btnLine + " mt-2"} onClick={() => setSteps([...steps, ""])}>
            + Add step
          </button>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Chef's tips</label>
          <textarea className={areaClass} rows={3} value={tips} onChange={(e) => setTips(e.target.value)} placeholder="Substitutions, timing tricks, serving ideas…" />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Nutrition note</label>
          <input className={inputClass} value={nutritionNote} onChange={(e) => setNutritionNote(e.target.value)} placeholder="e.g. Approximate values, per serving" />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button type="button" className={btnLine + " w-full sm:w-auto"} disabled={working} onClick={() => void run("draft")}>
            {working ? "Saving…" : "Save draft"}
          </button>
          <button type="button" className={btnClass + " w-full sm:flex-1"} disabled={working} onClick={() => void run("pending")}>
            {working ? "Submitting…" : recipeId ? "Submit recipe for review" : "Submit recipe"}
          </button>
        </div>
        {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
        {err ? <p className="text-sm text-red-800">{err}</p> : null}
      </div>
    </div>
  );
}
