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

export function SampleCvsAdminPanel() {
  const [categories, setCategories] = useState<any[]>([]);
  const [list, setList] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [catKey, setCatKey] = useState("");
  const [catLabel, setCatLabel] = useState("");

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

  return (
    <section className="space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-claret">Jobs homepage</p>
        <h2 className="mt-1 font-serif text-3xl text-ink">Sample CVs</h2>
        <p className="mt-1 max-w-2xl text-sm text-mute">
          Templates match the public CV builder (Executive, Sales, HR, Modern). Manage categories, experience sections, and
          bullets. Unpublish or delete to remove from <code>/jobs</code>.
        </p>
      </div>
      {msg ? <p className="text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="text-sm text-claret">{err}</p> : null}

      {/* Categories */}
      <div className="rounded-2xl border border-line bg-card p-5">
        <h3 className="font-serif text-xl">CV categories</h3>
        <p className="text-xs text-mute">Admin can add, edit labels, or delete categories.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input className={inputClass + " w-32"} placeholder="key (e.g. nursing)" value={catKey} onChange={(e) => setCatKey(e.target.value)} />
          <input className={inputClass + " min-w-[10rem] flex-1"} placeholder="Label (e.g. Nursing CV)" value={catLabel} onChange={(e) => setCatLabel(e.target.value)} />
          <button
            type="button"
            className={btnClass + " text-sm"}
            disabled={busy || !catKey || !catLabel}
            onClick={() =>
              void saveSampleCvCategoryFn({ data: { key: catKey, label: catLabel } })
                .then((r: any) => {
                  setCategories(r.categories || []);
                  setCatKey("");
                  setCatLabel("");
                  setMsg("Category saved.");
                })
                .catch((e) => setErr(e instanceof Error ? e.message : "Category failed"))
            }
          >
            Add category
          </button>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {categories.map((c: any) => (
            <li key={c.id || c.key} className="flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs">
              <span className="font-semibold">{c.label}</span>
              <span className="text-mute">({c.key})</span>
              <button
                type="button"
                className="ml-1 text-red-700"
                title="Delete category"
                onClick={() =>
                  void deleteSampleCvCategoryFn({ data: { id: c.id || c.key } })
                    .then((r: any) => setCategories(r.categories || []))
                    .catch((e) => setErr(e instanceof Error ? e.message : "Delete failed"))
                }
              >
                ×
              </button>
            </li>
          ))}
        </ul>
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
        <h3 className="font-serif text-xl">Published & drafts</h3>
        <ul className="mt-3 space-y-3">
          {list.map((s) => (
            <li key={s.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-card p-4">
              <div>
                <p className="font-semibold">
                  {s.title}{" "}
                  <span className="text-xs font-normal text-mute">
                    · {s.category} · {s.status} · {s.templateId}
                  </span>
                </p>
                <p className="text-sm text-mute line-clamp-2">{s.summary}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btnLine + " text-xs"} onClick={() => loadSample(s)}>
                  Edit
                </button>
                {s.status === "published" ? (
                  <button
                    type="button"
                    className={btnLine + " text-xs"}
                    disabled={busy}
                    onClick={() =>
                      void saveSampleCvFn({
                        data: {
                          id: s.id,
                          title: s.title,
                          category: s.category,
                          summary: s.summary,
                          guidance: s.guidance,
                          templateId: s.templateId,
                          payload: s.payload,
                          status: "draft",
                        },
                      }).then(() => reload())
                    }
                  >
                    Unpublish
                  </button>
                ) : null}
                <button
                  type="button"
                  className={btnLine + " text-xs text-red-700"}
                  disabled={busy}
                  onClick={() =>
                    void deleteSampleCvFn({ data: { id: s.id } })
                      .then(() => {
                        setMsg("Sample deleted — removed from jobs homepage.");
                        return reload();
                      })
                      .catch((e) => setErr(e instanceof Error ? e.message : "Delete failed"))
                  }
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
