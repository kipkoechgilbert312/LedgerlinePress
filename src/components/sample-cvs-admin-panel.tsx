/**
 * Admin/employer Sample CVs — categories, sections, bullets, templates matching public CV builder.
 */
import { useEffect, useState } from "react";
import {
  listManageSampleCvsFn,
  saveSampleCvFn,
  deleteSampleCvFn,
  saveSampleCvCategoryFn,
  deleteSampleCvCategoryFn,
} from "@/lib/news/api-functions";
import { CV_TEMPLATES } from "@/lib/news/cv-templates";
import { BarChart, ChartCard, DonutChart, StatTile } from "@/components/admin-charts";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";

type Section = { heading: string; bullets: string[] };
type Exp = {
  title: string;
  company: string;
  location: string;
  start: string;
  end: string;
  scope: string;
  sections: Section[];
  tools: string;
  achievements: string[];
};

const blankExp = (): Exp => ({
  title: "",
  company: "",
  location: "",
  start: "",
  end: "Present",
  scope: "",
  sections: [{ heading: "Key responsibilities", bullets: [""] }],
  tools: "",
  achievements: [""],
});

function CategoryRow({ cat, count, busy, onRename, onToggle, onDelete }: { cat: any; count: number; busy: boolean; onRename: (label: string) => void; onToggle: (active: boolean) => void; onDelete: () => void }) {
  const [label, setLabel] = useState(cat.label);
  const [askDelete, setAskDelete] = useState(false);
  const active = cat.active !== false;
  return (
    <tr className={active ? "" : "opacity-60"}>
      <td className="px-3 py-2">
        <input className={inputClass + " mt-0"} value={label} aria-label={`Name of ${cat.key}`} onChange={(e) => setLabel(e.target.value)}
          onBlur={() => { if (label.trim() && label.trim() !== cat.label) onRename(label.trim()); }} />
      </td>
      <td className="px-3 py-2 font-mono text-xs text-mute">{cat.key}</td>
      <td className="px-3 py-2 tabular-nums">{count}</td>
      <td className="px-3 py-2">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-mute">
          <input type="checkbox" className="h-4 w-4 rounded border-line text-claret" checked={active} disabled={busy} onChange={(e) => onToggle(e.target.checked)} aria-label={`Show ${cat.key}`} />
          {active ? "Shown" : "Hidden"}
        </label>
      </td>
      <td className="px-3 py-2">
        {askDelete ? (
          <span className="flex flex-wrap items-center gap-2 text-xs">
            <button type="button" disabled={busy} className={btnLine + " text-xs text-red-700"} onClick={() => { setAskDelete(false); onDelete(); }}>Confirm delete</button>
            <button type="button" className={btnLine + " text-xs"} onClick={() => setAskDelete(false)}>Keep</button>
            {count ? <span className="w-full text-amber-800">{count} {count === 1 ? "sample moves" : "samples move"} to General professional.</span> : null}
          </span>
        ) : (
          <button type="button" disabled={busy || cat.key === "general"} className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-40" onClick={() => setAskDelete(true)}>
            {cat.key === "general" ? "Fallback" : "Delete"}
          </button>
        )}
      </td>
    </tr>
  );
}

function SampleRow({ sample, categoryLabel, categoryActive, busy, onEdit, onStatus, onDelete }: { sample: any; categoryLabel: string; categoryActive: boolean; busy: boolean; onEdit: () => void; onStatus: (s: "draft" | "published") => void; onDelete: () => void }) {
  const [askDelete, setAskDelete] = useState(false);
  const live = sample.status === "published";
  return (
    <tr>
      <td className="px-3 py-3">
        <p className="font-semibold text-ink">{sample.title}</p>
        <p className="line-clamp-1 max-w-md text-xs text-mute">{sample.summary}</p>
      </td>
      <td className="px-3 py-3">
        <span>{categoryLabel}</span>
        {!categoryActive ? <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">Hidden</span> : null}
      </td>
      <td className="px-3 py-3">
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${live ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{live ? "Published" : "Draft"}</span>
      </td>
      <td className="px-3 py-3 text-xs text-mute">{sample.templateId}</td>
      <td className="px-3 py-3 tabular-nums text-xs text-mute">{sample.sortOrder ?? 0}</td>
      <td className="px-3 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={btnLine + " text-xs"} onClick={onEdit}>Edit</button>
          <button type="button" disabled={busy} className={btnLine + " text-xs"} onClick={() => onStatus(live ? "draft" : "published")}>{live ? "Unpublish" : "Publish"}</button>
          {askDelete ? (
            <span className="flex items-center gap-2 text-xs">
              <button type="button" disabled={busy} className={btnLine + " text-xs text-red-700"} onClick={() => { setAskDelete(false); onDelete(); }}>Confirm delete</button>
              <button type="button" className={btnLine + " text-xs"} onClick={() => setAskDelete(false)}>Keep</button>
            </span>
          ) : (
            <button type="button" disabled={busy} className="text-xs font-semibold text-red-700 hover:underline" onClick={() => setAskDelete(true)}>Delete</button>
          )}
        </div>
      </td>
    </tr>
  );
}

export function SampleCvsAdminPanel() {
  const [categories, setCategories] = useState<any[]>([]);
  const [list, setList] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [catKey, setCatKey] = useState("");
  const [catLabel, setCatLabel] = useState("");
  const [query, setQuery] = useState("");

  const [form, setForm] = useState({
    id: "",
    title: "",
    category: "it",
    summary: "",
    guidance: "",
    templateId: "executive",
    status: "draft",
    sortOrder: "0",
    fullName: "",
    headline: "",
    email: "sample@example.com",
    phone: "+254 700 000000",
    location: "Nairobi, Kenya",
    linkedin: "",
    website: "",
    summaryBody: "",
    skillsProfile: "",
    skillsText: "",
    tagline: "",
    areasOfExpertise: "",
  });
  const [experience, setExperience] = useState<Exp[]>([blankExp()]);
  const [education, setEducation] = useState([{ degree: "", school: "", year: "", detail: "" }]);

  async function reload() {
    const data = await listManageSampleCvsFn();
    setCategories(data.categories || []);
    setList(data.samples || []);
  }

  useEffect(() => {
    void reload().catch((e) => setErr(e instanceof Error ? e.message : "Load failed"));
  }, []);

  // The editor must always point at a category that exists.
  useEffect(() => {
    if (categories.length && !categories.some((c: any) => c.key === form.category)) {
      setForm((f) => ({ ...f, category: categories[0].key }));
    }
  }, [categories]);

  function setF(k: string, v: string) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  function updateExp(i: number, patch: Partial<Exp>) {
    setExperience((rows) => rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }

  function updateSection(ei: number, si: number, patch: Partial<Section>) {
    setExperience((rows) =>
      rows.map((r, idx) => {
        if (idx !== ei) return r;
        const sections = r.sections.map((s, j) => (j === si ? { ...s, ...patch } : s));
        return { ...r, sections };
      }),
    );
  }

  function updateBullet(ei: number, si: number, bi: number, value: string) {
    setExperience((rows) =>
      rows.map((r, idx) => {
        if (idx !== ei) return r;
        const sections = r.sections.map((s, j) => {
          if (j !== si) return s;
          const bullets = s.bullets.map((b, k) => (k === bi ? value : b));
          return { ...s, bullets };
        });
        return { ...r, sections };
      }),
    );
  }

  async function save(publish: boolean) {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const skills = form.skillsText
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const payload = {
        fullName: form.fullName,
        headline: form.headline,
        email: form.email,
        phone: form.phone,
        location: form.location,
        linkedin: form.linkedin,
        website: form.website,
        summary: form.summaryBody,
        skillsProfile: form.skillsProfile,
        experience: experience.map((e) => ({
          ...e,
          sections: e.sections.map((s) => ({
            heading: s.heading,
            bullets: s.bullets.map((b) => b.trim()).filter(Boolean),
          })),
          achievements: e.achievements.map((a) => a.trim()).filter(Boolean),
        })),
        education: education.filter((e) => e.degree || e.school),
        personalSkills: [],
        areasOfExpertise: form.areasOfExpertise,
        skills,
        languages: [],
        certifications: [],
        refereeList: [],
        referees: "",
        templateId: form.templateId,
        tagline: form.tagline,
      };
      await saveSampleCvFn({
        data: {
          id: form.id || undefined,
          title: form.title || `${form.category} sample CV`,
          category: form.category,
          summary: form.summary,
          guidance: form.guidance,
          templateId: form.templateId,
          payload: payload as any,
          status: publish ? "published" : form.status || "draft",
          sortOrder: Number(form.sortOrder) || 0,
        },
      });
      setMsg(publish ? "Published to jobs homepage (same templates as CV builder)." : "Draft saved.");
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  function loadSample(s: any) {
    setForm({
      id: s.id,
      title: s.title,
      category: s.category,
      summary: s.summary,
      guidance: s.guidance,
      templateId: s.templateId || "executive",
      status: s.status,
      sortOrder: String(s.sortOrder || 0),
      fullName: s.payload?.fullName || "",
      headline: s.payload?.headline || "",
      email: s.payload?.email || "",
      phone: s.payload?.phone || "",
      location: s.payload?.location || "",
      linkedin: s.payload?.linkedin || "",
      website: s.payload?.website || "",
      summaryBody: s.payload?.summary || "",
      skillsProfile: s.payload?.skillsProfile || "",
      skillsText: (s.payload?.skills || []).join(", "),
      tagline: s.payload?.tagline || "",
      areasOfExpertise: s.payload?.areasOfExpertise || "",
    });
    setExperience(
      s.payload?.experience?.length
        ? s.payload.experience.map((e: any) => ({
            ...blankExp(),
            ...e,
            sections: e.sections?.length ? e.sections : [{ heading: "", bullets: [""] }],
            achievements: e.achievements?.length ? e.achievements : [""],
          }))
        : [blankExp()],
    );
    setEducation(s.payload?.education?.length ? s.payload.education : [{ degree: "", school: "", year: "", detail: "" }]);
  }

  const labelOf = (key: string) => categories.find((c: any) => c.key === key)?.label || key;

  async function addCategory() {
    const key = catKey.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    const label = catLabel.trim();
    if (!key || !label) return setErr("Enter a key and a name for the category.");
    if (categories.some((c: any) => c.key === key)) return setErr("A category with that key already exists.");
    setBusy(true);
    try {
      const r: any = await saveSampleCvCategoryFn({ data: { key, label, active: true, sortOrder: categories.length + 1 } });
      setCategories(r.categories || []);
      setCatKey("");
      setCatLabel("");
      setErr("");
      setMsg(`“${label}” added.`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "The category could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function saveCategory(c: any) {
    const label = String(c.label || "").trim();
    if (!label) return setErr("A category needs a name.");
    setBusy(true);
    try {
      const r: any = await saveSampleCvCategoryFn({ data: { id: c.id, key: c.key, label, active: c.active !== false, sortOrder: Number(c.sortOrder) || 0 } });
      setCategories(r.categories || []);
      setErr("");
      setMsg(c.active === false ? `“${label}” is hidden from the jobs page.` : `“${label}” saved.`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "The category could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteCategory(c: any) {
    setBusy(true);
    try {
      const r: any = await deleteSampleCvCategoryFn({ data: { id: c.id || c.key } });
      setCategories(r.categories || []);
      setErr("");
      setMsg(`“${c.label}” deleted. Its samples moved to General professional.`);
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "The category could not be deleted.");
    } finally {
      setBusy(false);
    }
  }

  async function setSampleStatus(x: any, status: "draft" | "published") {
    setBusy(true);
    try {
      await saveSampleCvFn({
        data: { id: x.id, title: x.title, category: x.category, summary: x.summary, guidance: x.guidance, templateId: x.templateId, payload: x.payload, status, sortOrder: Number(x.sortOrder) || 0 },
      });
      setErr("");
      setMsg(status === "published" ? `“${x.title}” is live on the jobs page.` : `“${x.title}” is now a draft and hidden from readers.`);
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "The status could not be changed.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteSample(x: any) {
    setBusy(true);
    try {
      await deleteSampleCvFn({ data: { id: x.id } });
      setErr("");
      setMsg(`“${x.title}” deleted. It has been removed from the jobs page.`);
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "The sample could not be deleted.");
    } finally {
      setBusy(false);
    }
  }

  const published = list.filter((x) => x.status === "published").length;
  const drafts = list.length - published;
  const activeCats = categories.filter((c: any) => c.active !== false).length;
  const perCat = categories
    .map((c: any) => ({ label: c.label, value: list.filter((x) => x.category === c.key).length }))
    .filter((x) => x.value > 0);
  const shown = list.filter((x) => !query.trim() || `${x.title} ${x.category} ${x.summary}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-claret">Jobs homepage</p>
          <h2 className="mt-1 font-serif text-3xl text-ink">Sample CVs</h2>
          <p className="mt-1 max-w-2xl text-sm text-mute">
            Published samples appear on the jobs page under their category. Drafts stay hidden until you publish them. Templates match the public CV builder.
          </p>
        </div>
        <a href="/jobs" target="_blank" rel="noreferrer" className={btnLine}>View the jobs page ↗</a>
      </div>

      {msg ? <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900 ring-1 ring-emerald-200">{msg}</p> : null}
      {err ? <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-900 ring-1 ring-rose-200">{err}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Published" value={published} tone="good" hint="Live on the jobs page" />
        <StatTile label="Drafts" value={drafts} hint="Not visible to readers" />
        <StatTile label="Active categories" value={activeCats} hint={`${categories.length - activeCats} hidden`} />
        <StatTile label="Total samples" value={list.length} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard title="Samples per category" subtitle="Published and drafts together">
          <BarChart data={perCat} ariaLabel="Sample CVs per category" format={(n) => Math.round(n).toLocaleString("en-KE")} />
        </ChartCard>
        <ChartCard title="Published or draft" subtitle="Share of all samples">
          <DonutChart slices={[{ label: "Published", value: published }, { label: "Drafts", value: drafts }]} ariaLabel="Published and draft samples" />
        </ChartCard>
      </div>

      {/* Categories */}
      <div className="rounded-2xl border border-line bg-card p-5">
        <h3 className="text-sm font-bold text-ink">Categories</h3>
        <p className="mt-0.5 text-xs text-mute">Each category is a filter on the jobs page. Hiding a category keeps its samples but stops showing them. Deleting one moves its samples to General professional.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1.4fr_auto] md:items-end">
          <Field label="Key (letters and numbers)">
            <input className={inputClass} placeholder="e.g. nursing" value={catKey} onChange={(e) => setCatKey(e.target.value)} />
          </Field>
          <Field label="Name shown on the site">
            <input className={inputClass} placeholder="e.g. Nursing CV" value={catLabel} onChange={(e) => setCatLabel(e.target.value)} />
          </Field>
          <button type="button" className={btnClass} disabled={busy} onClick={() => addCategory()}>Add category</button>
        </div>
        <div className="mt-4 overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-paper text-[11px] font-bold uppercase tracking-wide text-mute">
              <tr>
                <th className="px-3 py-2 text-left">Name</th>
                <th className="px-3 py-2 text-left">Key</th>
                <th className="px-3 py-2 text-left">Samples</th>
                <th className="px-3 py-2 text-left">Shown</th>
                <th className="px-3 py-2 text-left"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {categories.map((c: any) => (
                <CategoryRow
                  key={c.key}
                  cat={c}
                  count={list.filter((x) => x.category === c.key).length}
                  busy={busy}
                  onRename={(label) => saveCategory({ ...c, label })}
                  onToggle={(active) => saveCategory({ ...c, active })}
                  onDelete={() => deleteCategory(c)}
                />
              ))}
              {!categories.length ? <tr><td colSpan={5} className="px-3 py-6 text-center text-mute">No categories yet.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor */}
      <div className="space-y-4 rounded-2xl border border-line bg-card p-5">
        <h3 className="font-serif text-xl">{form.id ? "Edit sample CV" : "New sample CV"}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Gallery title">
            <input className={inputClass} value={form.title} onChange={(e) => setF("title", e.target.value)} />
          </Field>
          <Field label="Category">
            <select className={inputClass} value={form.category} onChange={(e) => setF("category", e.target.value)}>
              {categories.map((c: any) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Template (same as homepage CV builder)">
            <select className={inputClass} value={form.templateId} onChange={(e) => setF("templateId", e.target.value)}>
              {CV_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.blurb}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Sort order">
            <input className={inputClass} type="number" value={form.sortOrder} onChange={(e) => setF("sortOrder", e.target.value)} />
          </Field>
        </div>
        <Field label="Summary (above the CV on /jobs)">
          <textarea className={areaClass} rows={2} value={form.summary} onChange={(e) => setF("summary", e.target.value)} />
        </Field>
        <Field label="How this CV should be written">
          <textarea className={areaClass} rows={3} value={form.guidance} onChange={(e) => setF("guidance", e.target.value)} />
        </Field>

        <h4 className="pt-2 font-semibold text-ink">Header & profile</h4>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Full name">
            <input className={inputClass} value={form.fullName} onChange={(e) => setF("fullName", e.target.value)} />
          </Field>
          <Field label="Headline">
            <input className={inputClass} value={form.headline} onChange={(e) => setF("headline", e.target.value)} />
          </Field>
          <Field label="Email">
            <input className={inputClass} value={form.email} onChange={(e) => setF("email", e.target.value)} />
          </Field>
          <Field label="Phone">
            <input className={inputClass} value={form.phone} onChange={(e) => setF("phone", e.target.value)} />
          </Field>
          <Field label="Location">
            <input className={inputClass} value={form.location} onChange={(e) => setF("location", e.target.value)} />
          </Field>
          <Field label="Tagline (sales/exec banners)">
            <input className={inputClass} value={form.tagline} onChange={(e) => setF("tagline", e.target.value)} />
          </Field>
        </div>
        <Field label="Professional summary">
          <textarea className={areaClass} rows={3} value={form.summaryBody} onChange={(e) => setF("summaryBody", e.target.value)} />
        </Field>
        <Field label="Skills (comma-separated)">
          <input className={inputClass} value={form.skillsText} onChange={(e) => setF("skillsText", e.target.value)} />
        </Field>
        <Field label="Skills profile line (HR template)">
          <input className={inputClass} value={form.skillsProfile} onChange={(e) => setF("skillsProfile", e.target.value)} />
        </Field>
        <Field label="Areas of expertise (sales template industry line)">
          <input className={inputClass} value={form.areasOfExpertise} onChange={(e) => setF("areasOfExpertise", e.target.value)} />
        </Field>

        <h4 className="pt-2 font-semibold text-ink">Experience · sections · bullets</h4>
        {experience.map((exp, ei) => (
          <div key={ei} className="space-y-3 rounded-xl border border-line bg-paper/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-ink">Role {ei + 1}</p>
              <button
                type="button"
                className="text-xs font-semibold text-red-700"
                onClick={() => setExperience((rows) => rows.filter((_, i) => i !== ei))}
              >
                Delete role
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input className={inputClass} placeholder="Job title" value={exp.title} onChange={(e) => updateExp(ei, { title: e.target.value })} />
              <input className={inputClass} placeholder="Company" value={exp.company} onChange={(e) => updateExp(ei, { company: e.target.value })} />
              <input className={inputClass} placeholder="Location" value={exp.location} onChange={(e) => updateExp(ei, { location: e.target.value })} />
              <div className="flex gap-2">
                <input className={inputClass} placeholder="Start" value={exp.start} onChange={(e) => updateExp(ei, { start: e.target.value })} />
                <input className={inputClass} placeholder="End" value={exp.end} onChange={(e) => updateExp(ei, { end: e.target.value })} />
              </div>
            </div>
            <textarea
              className={areaClass}
              rows={2}
              placeholder="Scope / context line"
              value={exp.scope}
              onChange={(e) => updateExp(ei, { scope: e.target.value })}
            />
            {exp.sections.map((sec, si) => (
              <div key={si} className="rounded-lg border border-line/80 bg-card p-3">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <input
                    className={inputClass}
                    placeholder="Section heading (e.g. HR Administration)"
                    value={sec.heading}
                    onChange={(e) => updateSection(ei, si, { heading: e.target.value })}
                  />
                  <button
                    type="button"
                    className="text-xs text-red-700"
                    onClick={() =>
                      setExperience((rows) =>
                        rows.map((r, i) =>
                          i === ei ? { ...r, sections: r.sections.filter((_, j) => j !== si) } : r,
                        ),
                      )
                    }
                  >
                    Delete section
                  </button>
                </div>
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-mute">Bullets</p>
                {sec.bullets.map((b, bi) => (
                  <div key={bi} className="mb-1 flex gap-2">
                    <span className="mt-2 text-xs text-mute">•</span>
                    <input
                      className={inputClass + " flex-1"}
                      value={b}
                      placeholder="Bullet point — use **bold** for emphasis"
                      onChange={(e) => updateBullet(ei, si, bi, e.target.value)}
                    />
                    <button
                      type="button"
                      className="text-xs text-red-700"
                      onClick={() =>
                        updateSection(ei, si, {
                          bullets: sec.bullets.filter((_, k) => k !== bi),
                        })
                      }
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className={btnLine + " mt-1 text-xs"}
                  onClick={() => updateSection(ei, si, { bullets: [...sec.bullets, ""] })}
                >
                  + Add bullet
                </button>
              </div>
            ))}
            <button
              type="button"
              className={btnLine + " text-xs"}
              onClick={() =>
                setExperience((rows) =>
                  rows.map((r, i) =>
                    i === ei ? { ...r, sections: [...r.sections, { heading: "", bullets: [""] }] } : r,
                  ),
                )
              }
            >
              + Add section
            </button>
            <Field label="Selected accomplishments (one per line)">
              <textarea
                className={areaClass}
                rows={3}
                value={exp.achievements.join("\n")}
                onChange={(e) => updateExp(ei, { achievements: e.target.value.split("\n") })}
              />
            </Field>
          </div>
        ))}
        <button type="button" className={btnLine} onClick={() => setExperience((rows) => [...rows, blankExp()])}>
          + Add experience role
        </button>

        <h4 className="pt-2 font-semibold">Education</h4>
        {education.map((ed, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-4">
            <input className={inputClass} placeholder="Degree" value={ed.degree} onChange={(e) => setEducation((rows) => rows.map((r, j) => (j === i ? { ...r, degree: e.target.value } : r)))} />
            <input className={inputClass} placeholder="School" value={ed.school} onChange={(e) => setEducation((rows) => rows.map((r, j) => (j === i ? { ...r, school: e.target.value } : r)))} />
            <input className={inputClass} placeholder="Year" value={ed.year} onChange={(e) => setEducation((rows) => rows.map((r, j) => (j === i ? { ...r, year: e.target.value } : r)))} />
            <input className={inputClass} placeholder="Detail" value={ed.detail} onChange={(e) => setEducation((rows) => rows.map((r, j) => (j === i ? { ...r, detail: e.target.value } : r)))} />
          </div>
        ))}
        <button type="button" className={btnLine + " text-xs"} onClick={() => setEducation((r) => [...r, { degree: "", school: "", year: "", detail: "" }])}>
          + Education row
        </button>

        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          <button type="button" className={btnLine} disabled={busy} onClick={() => void save(false)}>
            Save draft
          </button>
          <button type="button" className={btnClass + " bg-claret text-white"} disabled={busy} onClick={() => void save(true)}>
            Publish to jobs homepage
          </button>
          {form.id ? (
            <button
              type="button"
              className={btnLine}
              disabled={busy}
              onClick={() => {
                setForm((s) => ({ ...s, id: "", status: "draft" }));
                setExperience([blankExp()]);
              }}
            >
              New blank
            </button>
          ) : null}
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-xl text-ink">Samples</h3>
          <input type="search" aria-label="Search samples" className={inputClass + " w-64"} placeholder="Search title, category or summary" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="mt-3 overflow-x-auto rounded-xl border border-line bg-card">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-paper text-[11px] font-bold uppercase tracking-wide text-mute">
              <tr>
                <th className="px-3 py-2 text-left">Sample</th>
                <th className="px-3 py-2 text-left">Category</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Template</th>
                <th className="px-3 py-2 text-left">Order</th>
                <th className="px-3 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((x) => (
                <SampleRow
                  key={x.id}
                  sample={x}
                  categoryLabel={labelOf(x.category)}
                  categoryActive={categories.some((c: any) => c.key === x.category && c.active !== false)}
                  busy={busy}
                  onEdit={() => loadSample(x)}
                  onStatus={(status) => setSampleStatus(x, status)}
                  onDelete={() => deleteSample(x)}
                />
              ))}
              {!shown.length ? <tr><td colSpan={6} className="px-3 py-8 text-center text-mute">{list.length ? "No samples match that search." : "No samples yet. Create the first one below."}</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
