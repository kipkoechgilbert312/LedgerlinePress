/**
 * Admin / employer: publish sample CVs for the jobs homepage gallery.
 */
import { useEffect, useState } from "react";
import {
  listManageSampleCvsFn,
  saveSampleCvFn,
  deleteSampleCvFn,
} from "@/lib/news/api-functions";
import { CV_TEMPLATES } from "@/lib/news/cv-templates";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";

const emptyPayload = {
  fullName: "",
  headline: "",
  email: "sample@example.com",
  phone: "+254 700 000000",
  location: "Nairobi, Kenya",
  linkedin: "",
  website: "",
  summary: "",
  skillsProfile: "",
  experience: [
    {
      title: "",
      company: "",
      location: "",
      start: "",
      end: "Present",
      scope: "",
      sections: [{ heading: "", bullets: [""] }],
      tools: "",
      achievements: [""],
    },
  ],
  education: [{ degree: "", school: "", year: "", detail: "" }],
  personalSkills: [] as string[],
  areasOfExpertise: "",
  skills: [] as string[],
  languages: [] as string[],
  certifications: [] as string[],
  refereeList: [],
  referees: "",
};

export function SampleCvsAdminPanel() {
  const [categories, setCategories] = useState<any[]>([]);
  const [list, setList] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    id: "",
    title: "",
    category: "it",
    summary: "",
    guidance: "",
    templateId: "executive",
    status: "draft",
    sortOrder: "0",
    fullName: "Jane Example",
    headline: "Professional headline",
    summaryBody: "",
    skillsText: "",
    expTitle: "",
    expCompany: "",
    expBullets: "",
  });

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

  async function save(publish: boolean) {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const skills = form.skillsText
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const bullets = form.expBullets
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const payload = {
        ...emptyPayload,
        fullName: form.fullName,
        headline: form.headline,
        summary: form.summaryBody,
        skills,
        experience: [
          {
            title: form.expTitle || "Role title",
            company: form.expCompany || "Company",
            location: "Nairobi",
            start: "2020",
            end: "Present",
            scope: form.summary,
            sections: [{ heading: "Key responsibilities", bullets: bullets.length ? bullets : ["Describe impact with metrics."] }],
            tools: "",
            achievements: bullets.slice(0, 3),
          },
        ],
        education: [{ degree: "Degree", school: "University", year: "2018", detail: "" }],
        templateId: form.templateId,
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
      setMsg(publish ? "Sample CV published to the jobs homepage." : "Sample CV saved as draft.");
      setForm((s) => ({ ...s, id: "" }));
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-claret">Jobs homepage</p>
        <h2 className="mt-1 font-serif text-3xl text-ink">Sample CVs</h2>
        <p className="mt-1 max-w-2xl text-sm text-mute">
          Only admins and employers can publish. Published samples appear on <code>/jobs</code> with writing guidance and a
          professional template preview (Executive, Sales, HR, Modern).
        </p>
      </div>
      {msg ? <p className="text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="text-sm text-claret">{err}</p> : null}

      <form
        className="space-y-3 rounded-2xl border border-line bg-card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save(false);
        }}
      >
        <h3 className="font-serif text-xl">Add / edit sample</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Gallery title">
            <input className={inputClass} required value={form.title} onChange={(e) => setF("title", e.target.value)} placeholder="IT CV — Backend engineer" />
          </Field>
          <Field label="Category">
            <select className={inputClass} value={form.category} onChange={(e) => setF("category", e.target.value)}>
              {(categories.length
                ? categories
                : [{ key: "it", label: "IT CV" }, { key: "health", label: "Health CV" }]
              ).map((c: any) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Short summary (shown above the CV)">
          <textarea
            className={areaClass}
            rows={2}
            required
            value={form.summary}
            onChange={(e) => setF("summary", e.target.value)}
            placeholder="What this sample demonstrates for candidates in this field…"
          />
        </Field>
        <Field label="How this CV should be written (guidance)">
          <textarea
            className={areaClass}
            rows={4}
            value={form.guidance}
            onChange={(e) => setF("guidance", e.target.value)}
            placeholder="Tips: lead with impact metrics, keep the profile dense, use role subsections…"
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Template">
            <select className={inputClass} value={form.templateId} onChange={(e) => setF("templateId", e.target.value)}>
              {CV_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Sort order">
            <input className={inputClass} type="number" value={form.sortOrder} onChange={(e) => setF("sortOrder", e.target.value)} />
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Sample full name">
            <input className={inputClass} value={form.fullName} onChange={(e) => setF("fullName", e.target.value)} />
          </Field>
          <Field label="Headline">
            <input className={inputClass} value={form.headline} onChange={(e) => setF("headline", e.target.value)} />
          </Field>
        </div>
        <Field label="Profile / summary paragraph">
          <textarea className={areaClass} rows={3} value={form.summaryBody} onChange={(e) => setF("summaryBody", e.target.value)} />
        </Field>
        <Field label="Skills (comma-separated)">
          <input className={inputClass} value={form.skillsText} onChange={(e) => setF("skillsText", e.target.value)} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Example role title">
            <input className={inputClass} value={form.expTitle} onChange={(e) => setF("expTitle", e.target.value)} />
          </Field>
          <Field label="Example company">
            <input className={inputClass} value={form.expCompany} onChange={(e) => setF("expCompany", e.target.value)} />
          </Field>
        </div>
        <Field label="Example bullets (one per line)">
          <textarea className={areaClass} rows={4} value={form.expBullets} onChange={(e) => setF("expBullets", e.target.value)} />
        </Field>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={btnLine} disabled={busy}>
            Save draft
          </button>
          <button type="button" className={btnClass + " bg-claret text-white"} disabled={busy} onClick={() => void save(true)}>
            Publish to jobs homepage
          </button>
        </div>
      </form>

      <div>
        <h3 className="font-serif text-xl">Your samples</h3>
        <ul className="mt-3 space-y-3">
          {list.map((s) => (
            <li key={s.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-card p-4">
              <div>
                <p className="font-semibold text-ink">
                  {s.title}{" "}
                  <span className="text-xs font-normal text-mute">
                    · {s.category} · {s.status} · {s.templateId}
                  </span>
                </p>
                <p className="mt-1 text-sm text-mute line-clamp-2">{s.summary}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={btnLine + " text-xs"}
                  onClick={() =>
                    setForm({
                      id: s.id,
                      title: s.title,
                      category: s.category,
                      summary: s.summary,
                      guidance: s.guidance,
                      templateId: s.templateId,
                      status: s.status,
                      sortOrder: String(s.sortOrder || 0),
                      fullName: s.payload?.fullName || "",
                      headline: s.payload?.headline || "",
                      summaryBody: s.payload?.summary || "",
                      skillsText: (s.payload?.skills || []).join(", "),
                      expTitle: s.payload?.experience?.[0]?.title || "",
                      expCompany: s.payload?.experience?.[0]?.company || "",
                      expBullets: (s.payload?.experience?.[0]?.sections?.[0]?.bullets || []).join("\n"),
                    })
                  }
                >
                  Edit
                </button>
                <button
                  type="button"
                  className={btnLine + " text-xs text-red-700"}
                  disabled={busy}
                  onClick={() =>
                    void deleteSampleCvFn({ data: { id: s.id } })
                      .then(() => reload())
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
