import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";
import {
  getServiceFn,
  createOrderFn,
  previewCvHtmlFn,
  downloadCvHtmlFn,
  getPage,
  jobCvSettingsFn,
  analyzeAtsFn,
  matchCvTextFn,
} from "@/lib/news/api-functions";
import { money } from "@/lib/news/format";
import type { CvPayload, CvExperience } from "@/lib/news/services";
import { AutoRotatingAd } from "@/components/ad-slot";

export const Route = createFileRoute("/services/cv-builder")({
  loader: async () => {
    const [service, page, cvSettings] = await Promise.all([
      getServiceFn({ data: { slug: "cv-builder" } }),
      getPage({ data: "about" }),
      jobCvSettingsFn().catch(() => null),
    ]);
    return {
      service,
      chrome: page?.chrome,
      adsEnabled: (cvSettings as any)?.cvBuilderAdsEnabled !== false,
    };
  },
  head: () => ({
    meta: [
      { title: "CV builder · Ledgerline" },
      {
        name: "description",
        content:
          "Build a professional executive-style CV. Preview free. Pay to download — no watermark.",
      },
    ],
  }),
  component: CvBuilderPage,
});

function emptyJob(): CvExperience {
  return {
    title: "",
    company: "",
    location: "",
    start: "",
    end: "",
    scope: "",
    sections: [{ heading: "", bullets: [""] }],
    tools: "",
    achievements: [""],
  };
}

const emptyCv = (): CvPayload => ({
  fullName: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  website: "",
  summary: "",
  skillsProfile: "",
  experience: [emptyJob()],
  education: [{ degree: "", school: "", year: "", detail: "" }],
  personalSkills: [],
  areasOfExpertise: "",
  skills: [],
  languages: [],
  certifications: [],
  refereeList: [{ name: "", title: "", organisation: "", phone: "", email: "" }],
  referees: "Available upon request.",
  templateId: "executive",
  tagline: "",
});

const TEMPLATE_CHOICES = [
  { id: "executive", name: "Executive Navy", blurb: "CEO/COO style — navy banner, key qualifications, selected contributions." },
  { id: "sales", name: "Sales & Growth", blurb: "Color accent bars, two-column qualifications, achievement highlights." },
  { id: "hr_classic", name: "HR Classic", blurb: "Clean title bar, subsection roles, select accomplishments." },
  { id: "modern_clean", name: "Modern Clean", blurb: "Centered name, minimal rules — general professional." },
];

function CvBuilderPage() {
  const { service, chrome, adsEnabled } = Route.useLoaderData() as {
    service: any;
    chrome: any;
    adsEnabled?: boolean;
  };
  const [cv, setCv] = useState<CvPayload>(emptyCv);
  const [personalText, setPersonalText] = useState("");
  const [langsText, setLangsText] = useState("");
  const [certsText, setCertsText] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const [token, setToken] = useState("");
  const [orderId, setOrderId] = useState("");
  const [payPhone, setPayPhone] = useState("");
  const [paid, setPaid] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [step, setStep] = useState<"edit" | "preview" | "pay">("edit");
  const [ats, setAts] = useState<any>(null);
  const [jobMatch, setJobMatch] = useState<any>(null);
  const [jobText, setJobText] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [atsBusy, setAtsBusy] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const { getTypographyFn } = await import("@/lib/news/typography-function");
        const t = await getTypographyFn();
        setCv((c) => ({
          ...c,
          themeFont: c.themeFont || t.cvBodyFont,
          themeHeadingFont: c.themeHeadingFont || t.cvHeadingFont,
          nameSizePt: c.nameSizePt || Math.round(t.cvNameSizePx * 0.75),
          sectionSizePt: c.sectionSizePt || Math.round(t.cvSectionSizePx * 0.75),
          bodySizePt: c.bodySizePt || Math.round(t.cvBodySizePx * 0.75),
          lineHeight: c.lineHeight || t.cvLineHeight,
          sectionSpacingPx: c.sectionSpacingPx || t.cvSectionSpacingPx,
        }));
      } catch {
        /* */
      }
    })();
  }, []);

  const priceLabel = service ? money(service.priceCents, service.currency) : "—";

  function buildPayload(): CvPayload {
    return {
      ...cv,
      personalSkills: personalText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      languages: langsText
        .split(/[,;]/)
        .map((s) => s.trim())
        .filter(Boolean),
      certifications: certsText
        .split(/[,;]/)
        .map((s) => s.trim())
        .filter(Boolean),
    };
  }

  async function runAts() {
    setAtsBusy(true);
    setErr("");
    try {
      const payload = buildPayload();
      setCv(payload);
      const report = await analyzeAtsFn({ data: { payload } });
      setAts(report);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "ATS check failed.");
    } finally {
      setAtsBusy(false);
    }
  }

  async function runJobMatch() {
    if (!jobText.trim()) {
      setErr("Paste a job description to match against.");
      return;
    }
    setAtsBusy(true);
    setErr("");
    try {
      const payload = buildPayload();
      setCv(payload);
      const match = await matchCvTextFn({
        data: { payload, jobText: jobText.trim(), jobTitle: jobTitle.trim() || undefined },
      });
      setJobMatch(match);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Job match failed.");
    } finally {
      setAtsBusy(false);
    }
  }

  async function doPreview() {
    setBusy(true);
    setErr("");
    try {
      const payload = buildPayload();
      setCv(payload);
      // Refresh ATS alongside preview so users see score before pay
      try {
        const report = await analyzeAtsFn({ data: { payload } });
        setAts(report);
      } catch {
        /* non-blocking */
      }
      const res = await previewCvHtmlFn({ data: { payload, locked: true } });
      setPreviewHtml(res.html);
      setStep("preview");
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Preview failed.");
    } finally {
      setBusy(false);
    }
  }

  async function createAndPay() {
    if (!service) return;
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const payload = buildPayload();
      const order = await createOrderFn({
        data: {
          serviceId: service.id,
          customerName: payload.fullName || "CV customer",
          customerEmail: payload.email || "customer@example.com",
          customerPhone: payload.phone,
          brief: "CV builder self-serve",
          payload: payload as unknown as Record<string, any>,
        },
      });
      setToken(((order as any).downloadToken));
      setOrderId((order as any).id);
      setPayPhone(payload.phone || "");
      setStep("pay");
      setMsg(
        `Order ${((order as any).id).slice(0, 8)} created. Pay ${money(((order as any).amountCents), ((order as any).currency))}. After the desk confirms payment, download unlocks — no watermark.`,
      );
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Could not create order.");
    } finally {
      setBusy(false);
    }
  }

  async function unlockDownload() {
    if (!token) return;
    setBusy(true);
    setErr("");
    try {
      const res = await downloadCvHtmlFn({ data: { token } });
      setPaid(true);
      const blob = new Blob([res.html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.filename || "CV.html";
      a.click();
      URL.revokeObjectURL(url);
      setMsg("Download started. Open the file → Print → Save as PDF. No watermark.");
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Payment not confirmed yet.");
    } finally {
      setBusy(false);
    }
  }

  function updateJob(i: number, patch: Partial<CvExperience>) {
    const experience = [...cv.experience];
    experience[i] = { ...experience[i], ...patch };
    setCv({ ...cv, experience });
  }

  /* chrome optional — SiteFrame supplies defaults */

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-5xl">
        <Link to="/services" className="text-sm text-mute">
          ← Services
        </Link>
        <h1 className="mt-2 font-serif text-4xl">Professional CV builder</h1>
        <p className="mt-2 text-mute">
          Premium professional layouts (executive, sales, HR, modern). Build, review on-screen, then
          pay the admin-set fee to download a clean CV with <strong>no watermark</strong>. Use it for
          LedgerlinePress job applications or external employers. Download price:{" "}
          <strong>{priceLabel}</strong>
        </p>

        {adsEnabled ? (
          <div className="mt-4">
            <AutoRotatingAd placement="jobs" slotIndex={0} className="rounded-xl border border-line bg-card px-3 py-3" />
          </div>
        ) : null}

        {step === "edit" && (
          <div className="mt-8 space-y-6">
            <section className="rounded border border-line bg-card p-4 space-y-3">
              <h2 className="font-serif text-xl">ATS optimization</h2>
              <p className="text-sm text-mute">
                Check how applicant tracking systems will read your CV, then paste a job description to align keywords.
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btnLine} disabled={atsBusy} onClick={() => void runAts()}>
                  {atsBusy ? "Checking…" : "Run ATS score"}
                </button>
              </div>
              {ats ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">ATS readiness</p>
                      <p className="font-serif text-3xl font-bold text-slate-900">
                        {ats.score}
                        <span className="text-lg text-slate-500">/100</span>
                        <span className="ml-2 text-base font-semibold text-blue-800">Grade {ats.grade}</span>
                      </p>
                      <p className="mt-1 text-sm text-slate-600">{ats.summary}</p>
                    </div>
                  </div>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {(ats.checks || []).map((c: any) => (
                      <li
                        key={c.id}
                        className={
                          "rounded-lg border px-3 py-2 text-xs " +
                          (c.pass ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-950")
                        }
                      >
                        <span className="font-semibold">{c.pass ? "✓" : "!"} {c.label}</span>
                        {!c.pass ? <span className="mt-1 block opacity-90">{c.tip}</span> : null}
                      </li>
                    ))}
                  </ul>
                  {(ats.nextSteps || []).length ? (
                    <div className="mt-3">
                      <p className="text-xs font-bold uppercase text-slate-500">Next steps</p>
                      <ul className="mt-1 list-disc pl-5 text-sm text-slate-700">
                        {ats.nextSteps.map((s: string, i: number) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {(ats.keywordHints || []).length ? (
                    <p className="mt-3 text-xs text-slate-500">
                      Detected terms: {(ats.keywordHints as string[]).join(" · ")}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="border-t border-line pt-3 space-y-2">
                <p className="text-sm font-semibold text-slate-900">Match a job description</p>
                <input
                  className={inputClass}
                  placeholder="Job title (optional)"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
                <textarea
                  className={areaClass}
                  rows={5}
                  placeholder="Paste the full job description / requirements from LedgerlinePress or any external site…"
                  value={jobText}
                  onChange={(e) => setJobText(e.target.value)}
                />
                <button type="button" className={btnLine} disabled={atsBusy} onClick={() => void runJobMatch()}>
                  {atsBusy ? "Matching…" : "Score against this job"}
                </button>
                {jobMatch ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                    <p className="font-semibold text-slate-900">
                      Match {jobMatch.score}% · {jobMatch.advice === "apply" ? "Ready to apply" : jobMatch.advice === "revamp" ? "Revamp recommended" : "Borderline"}
                    </p>
                    <p className="mt-1 text-slate-600">{jobMatch.message}</p>
                    {(jobMatch.missingKeywords || []).length ? (
                      <p className="mt-2 text-xs text-amber-800">
                        Missing keywords to weave in: {(jobMatch.missingKeywords as string[]).slice(0, 12).join(", ")}
                      </p>
                    ) : null}
                    {(jobMatch.matchedKeywords || []).length ? (
                      <p className="mt-1 text-xs text-emerald-800">
                        Matched: {(jobMatch.matchedKeywords as string[]).slice(0, 12).join(", ")}
                      </p>
                    ) : null}
                    {(jobMatch.suggestions || []).length ? (
                      <ul className="mt-2 list-disc pl-5 text-xs text-slate-700">
                        {(jobMatch.suggestions as string[]).slice(0, 5).map((s, i) => (
                          <li key={i}>{s.replace(/\*\*/g, "")}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </section>

            <section className="rounded border border-line bg-card p-4 space-y-3">
              <h2 className="font-serif text-xl">Choose a premium template</h2>
              <p className="text-sm text-mute">
                Layouts inspired by professional executive, sales, and HR resumes. Preview free; download after payment.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {TEMPLATE_CHOICES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCv({ ...cv, templateId: t.id })}
                    className={
                      "rounded-xl border p-3 text-left transition " +
                      (cv.templateId === t.id
                        ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                        : "border-line bg-white hover:border-slate-400")
                    }
                  >
                    <span className="block text-sm font-semibold">{t.name}</span>
                    <span
                      className={
                        "mt-1 block text-xs " + (cv.templateId === t.id ? "text-white/80" : "text-mute")
                      }
                    >
                      {t.blurb}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded border border-line bg-card p-4 space-y-3">
              <h2 className="font-serif text-xl">CV fonts &amp; sizes</h2>
              <p className="text-sm text-mute">
                Choose how your CV looks. Subheadings (section titles like Experience) use the heading font and size.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm">
                  Body font
                  <select
                    className="mt-1 w-full border border-line bg-paper px-2 py-2"
                    value={cv.themeFont || "Calibri"}
                    onChange={(e) => setCv({ ...cv, themeFont: e.target.value })}
                  >
                    {["Calibri","Arial","Georgia","Times New Roman","Garamond","Verdana","Tahoma","Segoe UI","Helvetica","Roboto","Open Sans","Lato","Source Sans 3"].map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  Heading font
                  <select
                    className="mt-1 w-full border border-line bg-paper px-2 py-2"
                    value={cv.themeHeadingFont || cv.themeFont || "Calibri"}
                    onChange={(e) => setCv({ ...cv, themeHeadingFont: e.target.value })}
                  >
                    {["Calibri","Arial","Georgia","Times New Roman","Garamond","Verdana","Tahoma","Segoe UI","Helvetica","Roboto","Open Sans","Lato","Source Sans 3","Playfair Display","Merriweather"].map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  Name size (pt)
                  <input type="number" min={12} max={28} className="mt-1 w-full border border-line bg-paper px-2 py-2"
                    value={cv.nameSizePt ?? 16}
                    onChange={(e) => setCv({ ...cv, nameSizePt: Number(e.target.value) || 16 })} />
                </label>
                <label className="text-sm">
                  Section heading size (pt)
                  <input type="number" min={9} max={16} className="mt-1 w-full border border-line bg-paper px-2 py-2"
                    value={cv.sectionSizePt ?? 10.5}
                    onChange={(e) => setCv({ ...cv, sectionSizePt: Number(e.target.value) || 10.5 })} />
                </label>
                <label className="text-sm">
                  Body text size (pt)
                  <input type="number" min={8} max={14} className="mt-1 w-full border border-line bg-paper px-2 py-2"
                    value={cv.bodySizePt ?? 10}
                    onChange={(e) => setCv({ ...cv, bodySizePt: Number(e.target.value) || 10 })} />
                </label>
                <label className="text-sm">
                  Line height
                  <input type="number" min={1.1} max={2} step={0.05} className="mt-1 w-full border border-line bg-paper px-2 py-2"
                    value={cv.lineHeight ?? 1.38}
                    onChange={(e) => setCv({ ...cv, lineHeight: Number(e.target.value) || 1.38 })} />
                </label>
                <label className="text-sm">
                  Section spacing (px)
                  <input type="number" min={6} max={28} className="mt-1 w-full border border-line bg-paper px-2 py-2"
                    value={cv.sectionSpacingPx ?? 14}
                    onChange={(e) => setCv({ ...cv, sectionSpacingPx: Number(e.target.value) || 14 })} />
                </label>
              </div>
            </section>
            <section className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name">
                <input
                  className={inputClass}
                  value={cv.fullName}
                  onChange={(e) => setCv({ ...cv, fullName: e.target.value })}
                  placeholder="GILBERT KIPKOECH"
                />
              </Field>
              <Field label="Headline">
                <input
                  className={inputClass}
                  value={cv.headline}
                  onChange={(e) => setCv({ ...cv, headline: e.target.value })}
                  placeholder="ICT & Digital Systems Professional | 6+ Years Experience"
                />
              </Field>
              <Field label="Email">
                <input
                  className={inputClass}
                  value={cv.email}
                  onChange={(e) => setCv({ ...cv, email: e.target.value })}
                />
              </Field>
              <Field label="Phone">
                <input
                  className={inputClass}
                  value={cv.phone}
                  onChange={(e) => setCv({ ...cv, phone: e.target.value })}
                  placeholder="+254 …"
                />
              </Field>
              <Field label="Location">
                <input
                  className={inputClass}
                  value={cv.location}
                  onChange={(e) => setCv({ ...cv, location: e.target.value })}
                  placeholder="Nairobi, Kenya"
                />
              </Field>
              <Field label="LinkedIn / portfolio (optional)">
                <input
                  className={inputClass}
                  value={cv.linkedin}
                  onChange={(e) => setCv({ ...cv, linkedin: e.target.value })}
                />
              </Field>
            </section>

            <Field label="Professional summary (use **bold** for emphasis)">
              <textarea
                className={areaClass}
                rows={6}
                value={cv.summary}
                onChange={(e) => setCv({ ...cv, summary: e.target.value })}
                placeholder="Insightful, results-driven professional whose **notable success** lies in…"
              />
            </Field>

            <Field label="Skills profile (single line, separate with | )">
              <textarea
                className={areaClass}
                rows={3}
                value={cv.skillsProfile}
                onChange={(e) => setCv({ ...cv, skillsProfile: e.target.value })}
                placeholder="ICT Leadership | Systems & Network Administration | Excel & Microsoft 365 | …"
              />
            </Field>

            <h2 className="font-serif text-2xl">Professional experience</h2>
            {cv.experience.map((job, i) => (
              <div key={i} className="space-y-3 border border-line p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-mute">Role {i + 1}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    className={inputClass}
                    placeholder="Job title"
                    value={job.title}
                    onChange={(e) => updateJob(i, { title: e.target.value })}
                  />
                  <input
                    className={inputClass}
                    placeholder="Company"
                    value={job.company}
                    onChange={(e) => updateJob(i, { company: e.target.value })}
                  />
                  <input
                    className={inputClass}
                    placeholder="Location"
                    value={job.location}
                    onChange={(e) => updateJob(i, { location: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      className={inputClass}
                      placeholder="Start"
                      value={job.start}
                      onChange={(e) => updateJob(i, { start: e.target.value })}
                    />
                    <input
                      className={inputClass}
                      placeholder="End / Present"
                      value={job.end}
                      onChange={(e) => updateJob(i, { end: e.target.value })}
                    />
                  </div>
                </div>
                <Field label="Scope (metrics line)">
                  <input
                    className={inputClass}
                    placeholder="Team of 6 | 400+ daily transactions | 95% delivery-success target"
                    value={job.scope}
                    onChange={(e) => updateJob(i, { scope: e.target.value })}
                  />
                </Field>

                {(job.sections || []).map((sec, si) => (
                  <div key={si} className="space-y-2 border border-line/60 bg-paper/50 p-3">
                    <input
                      className={inputClass}
                      placeholder="Subsection heading (e.g. CARGO HANDLING, SHIPMENT PROCESSING & DATA ACCURACY)"
                      value={sec.heading}
                      onChange={(e) => {
                        const sections = [...(job.sections || [])];
                        sections[si] = { ...sec, heading: e.target.value };
                        updateJob(i, { sections });
                      }}
                    />
                    <textarea
                      className={areaClass}
                      rows={4}
                      placeholder={"Bullets — one per line. Use **bold** at the start of a point.\n**Govern data integrity** across four live platforms…"}
                      value={(sec.bullets || []).join("\n")}
                      onChange={(e) => {
                        const sections = [...(job.sections || [])];
                        sections[si] = { ...sec, bullets: e.target.value.split("\n") };
                        updateJob(i, { sections });
                      }}
                    />
                  </div>
                ))}
                <button
                  type="button"
                  className={btnLine}
                  onClick={() =>
                    updateJob(i, {
                      sections: [...(job.sections || []), { heading: "", bullets: [""] }],
                    })
                  }
                >
                  + Add subsection
                </button>

                <Field label="Tools & systems">
                  <input
                    className={inputClass}
                    placeholder="Freightware Online, Excel, Microsoft 365…"
                    value={job.tools}
                    onChange={(e) => updateJob(i, { tools: e.target.value })}
                  />
                </Field>
                <Field label="Select achievements (one per line, **bold** supported)">
                  <textarea
                    className={areaClass}
                    rows={4}
                    value={(job.achievements || []).join("\n")}
                    onChange={(e) => updateJob(i, { achievements: e.target.value.split("\n") })}
                  />
                </Field>
              </div>
            ))}
            <button
              type="button"
              className={btnLine}
              onClick={() => setCv({ ...cv, experience: [...cv.experience, emptyJob()] })}
            >
              + Add role
            </button>

            <h2 className="font-serif text-2xl">Skills and competence</h2>
            <Field label="Personal skills & attributes (one per line)">
              <textarea
                className={areaClass}
                rows={5}
                value={personalText}
                onChange={(e) => setPersonalText(e.target.value)}
                placeholder="**Leadership and management:** allocates work, covers shifts…"
              />
            </Field>
            <Field label="Areas of expertise (single block, use | between topics)">
              <textarea
                className={areaClass}
                rows={3}
                value={cv.areasOfExpertise}
                onChange={(e) => setCv({ ...cv, areasOfExpertise: e.target.value })}
                placeholder="Strategic Planning | ICT Leadership | Network Security | …"
              />
            </Field>

            <h2 className="font-serif text-2xl">Education</h2>
            {cv.education.map((ed, i) => (
              <div key={i} className="grid gap-2 border border-line p-4 sm:grid-cols-2">
                <input
                  className={inputClass}
                  placeholder="Qualification"
                  value={ed.degree}
                  onChange={(e) => {
                    const education = [...cv.education];
                    education[i] = { ...ed, degree: e.target.value };
                    setCv({ ...cv, education });
                  }}
                />
                <input
                  className={inputClass}
                  placeholder="Institution"
                  value={ed.school}
                  onChange={(e) => {
                    const education = [...cv.education];
                    education[i] = { ...ed, school: e.target.value };
                    setCv({ ...cv, education });
                  }}
                />
                <input
                  className={inputClass}
                  placeholder="Years"
                  value={ed.year}
                  onChange={(e) => {
                    const education = [...cv.education];
                    education[i] = { ...ed, year: e.target.value };
                    setCv({ ...cv, education });
                  }}
                />
                <input
                  className={inputClass}
                  placeholder="Key areas / detail"
                  value={ed.detail}
                  onChange={(e) => {
                    const education = [...cv.education];
                    education[i] = { ...ed, detail: e.target.value };
                    setCv({ ...cv, education });
                  }}
                />
              </div>
            ))}
            <button
              type="button"
              className={btnLine}
              onClick={() =>
                setCv({
                  ...cv,
                  education: [...cv.education, { degree: "", school: "", year: "", detail: "" }],
                })
              }
            >
              + Add education
            </button>

            <Field label="Languages (comma-separated)">
              <input className={inputClass} value={langsText} onChange={(e) => setLangsText(e.target.value)} />
            </Field>
            <Field label="Certifications (comma-separated)">
              <input className={inputClass} value={certsText} onChange={(e) => setCertsText(e.target.value)} />
            </Field>
            <h2 className="font-serif text-2xl">Referees</h2>
            <p className="text-sm text-mute">Add referees if available. Leave blank to show “Available upon request.”</p>
            {(cv.refereeList || []).map((ref, i) => (
              <div key={i} className="grid gap-2 border border-line p-4 sm:grid-cols-2">
                <input className={inputClass} placeholder="Name" value={ref.name}
                  onChange={(e) => {
                    const refereeList = [...(cv.refereeList || [])];
                    refereeList[i] = { ...ref, name: e.target.value };
                    setCv({ ...cv, refereeList });
                  }} />
                <input className={inputClass} placeholder="Title" value={ref.title}
                  onChange={(e) => {
                    const refereeList = [...(cv.refereeList || [])];
                    refereeList[i] = { ...ref, title: e.target.value };
                    setCv({ ...cv, refereeList });
                  }} />
                <input className={inputClass} placeholder="Organisation" value={ref.organisation}
                  onChange={(e) => {
                    const refereeList = [...(cv.refereeList || [])];
                    refereeList[i] = { ...ref, organisation: e.target.value };
                    setCv({ ...cv, refereeList });
                  }} />
                <input className={inputClass} placeholder="Phone" value={ref.phone}
                  onChange={(e) => {
                    const refereeList = [...(cv.refereeList || [])];
                    refereeList[i] = { ...ref, phone: e.target.value };
                    setCv({ ...cv, refereeList });
                  }} />
                <input className={inputClass} placeholder="Email" value={ref.email}
                  onChange={(e) => {
                    const refereeList = [...(cv.refereeList || [])];
                    refereeList[i] = { ...ref, email: e.target.value };
                    setCv({ ...cv, refereeList });
                  }} />
              </div>
            ))}
            <button type="button" className={btnLine} onClick={() => setCv({
              ...cv,
              refereeList: [...(cv.refereeList || []), { name: "", title: "", organisation: "", phone: "", email: "" }],
            })}>+ Add referee</button>
            <Field label="Fallback line (if no named referees)">
              <input className={inputClass} value={cv.referees}
                onChange={(e) => setCv({ ...cv, referees: e.target.value })} />
            </Field>

            <button type="button" className={btnClass} disabled={busy} onClick={() => void doPreview()}>
              Preview CV
            </button>
            {err ? <p className="text-sm text-claret">{err}</p> : null}
          </div>
        )}

        {step === "preview" && (
          <div className="mt-8 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnLine} onClick={() => setStep("edit")}>
                Edit details
              </button>
              <button type="button" className={btnClass} disabled={busy} onClick={() => void createAndPay()}>
                Continue to payment ({priceLabel})
              </button>
            </div>
            {ats ? (
              <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                ATS readiness <strong>{ats.score}/100</strong> (grade {ats.grade}).{" "}
                {ats.score < 70 ? "Improve flagged items before applying at scale." : "Structure looks solid for most ATS parsers."}
              </p>
            ) : null}
            <p className="text-sm text-mute">
              Preview shows a notice bar. Paid download has no watermark and matches this layout.
            </p>
            <iframe title="CV preview" className="h-[75vh] w-full border border-line bg-white" srcDoc={previewHtml} />
            {adsEnabled ? (
              <AutoRotatingAd placement="jobs" slotIndex={1} className="rounded-xl border border-line bg-card px-3 py-3" />
            ) : null}
            {err ? <p className="text-sm text-claret">{err}</p> : null}
          </div>
        )}

        {step === "pay" && (
          <MultiPayStep
            priceLabel={priceLabel}
            orderId={orderId}
            token={token}
            payPhone={payPhone}
            setPayPhone={setPayPhone}
            busy={busy}
            setBusy={setBusy}
            msg={msg}
            setMsg={setMsg}
            err={err}
            setErr={setErr}
            paid={paid}
            setPaid={setPaid}
            unlockDownload={unlockDownload}
            onBack={() => setStep("preview")}
          />
        )}
      </div>
    </SiteFrame>
  );
}


function MultiPayStep(props: {
  priceLabel: string;
  orderId: string;
  token: string;
  payPhone: string;
  setPayPhone: (v: string) => void;
  busy: boolean;
  setBusy: (v: boolean) => void;
  msg: string;
  setMsg: (v: string) => void;
  err: string;
  setErr: (v: string) => void;
  paid: boolean;
  setPaid: (v: boolean) => void;
  unlockDownload: () => Promise<void>;
  onBack: () => void;
}) {
  const [cfg, setCfg] = useState<Awaited<ReturnType<typeof import("@/lib/news/service-payments").getServicePaymentConfig>> | null>(null);
  const [method, setMethod] = useState<string>("mpesa");
  const [bankRef, setBankRef] = useState("");
  const [usdtRef, setUsdtRef] = useState("");

  useEffect(() => {
    void (async () => {
      const { servicePaymentConfigFn, paymentMethodsForCountryFn } = await import("@/lib/news/api-functions");
      const c = await servicePaymentConfigFn();
      setCfg(c);
      let country = "DEFAULT";
      try {
        const geo = await fetch("https://ipapi.co/json/").then((r) => r.json());
        if (geo?.country_code) country = geo.country_code;
      } catch { /* */ }
      try {
        const pm = await paymentMethodsForCountryFn({ data: { country } });
        if (pm.methods?.length) {
          setCfg({ ...c, methods: pm.methods as any });
          setMethod(pm.methods[0]);
          return;
        }
      } catch { /* */ }
      if (c.methods?.length) setMethod(c.methods[0]);
    })();
  }, []);

  async function pollUntilPaid() {
    const { serviceOrderStatusFn, downloadCvHtmlFn } = await import("@/lib/news/api-functions");
    let tries = 0;
    const poll = async () => {
      tries += 1;
      const st = await serviceOrderStatusFn({ data: { token: props.token } });
      if (st?.unlocked) {
        props.setPaid(true);
        props.setMsg(
          "Payment confirmed. Your CV is downloading to this device and is being emailed to the address on your order (when SMTP is configured).",
        );
        // Always auto-download to phone/desktop after successful payment
        try {
          const res = await downloadCvHtmlFn({ data: { token: props.token } });
          const blob = new Blob([res.html], { type: "text/html;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = res.filename || "CV.html";
          a.rel = "noopener";
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          props.setMsg(
            "Payment confirmed — CV downloaded to your device. A copy is also emailed to you when mail is configured.",
          );
        } catch {
          props.setMsg(
            "Payment confirmed. Tap Download CV below if the file did not start automatically. A copy is emailed when mail is configured.",
          );
        }
        return;
      }
      if (tries < 40) setTimeout(() => void poll(), 3000);
      else props.setMsg("Still waiting for confirmation. You can retry Download once paid.");
    };
    setTimeout(() => void poll(), 3000);
  }

  async function payMpesa() {
    props.setBusy(true); props.setErr(""); props.setMsg("");
    try {
      const { initiateServicePaymentFn } = await import("@/lib/news/api-functions");
      await initiateServicePaymentFn({ data: { orderId: props.orderId, phone: props.payPhone } });
      props.setMsg("STK push sent. Enter your M-Pesa PIN. Download unlocks when payment is confirmed.");
      void pollUntilPaid();
    } catch (ex) {
      props.setErr(ex instanceof Error ? ex.message : "M-Pesa STK failed.");
    } finally {
      props.setBusy(false);
    }
  }

  async function payPaypal() {
    props.setBusy(true); props.setErr(""); props.setMsg("");
    try {
      const origin = window.location.origin;
      const { createPaypalServiceOrderFn } = await import("@/lib/news/api-functions");
      const res = await createPaypalServiceOrderFn({
        data: {
          orderId: props.orderId,
          returnUrl: `${origin}/services/paypal-return`,
          cancelUrl: `${origin}/services/cv-builder`,
        },
      });
      window.location.href = res.approveUrl;
    } catch (ex) {
      props.setErr(ex instanceof Error ? ex.message : "PayPal failed.");
      props.setBusy(false);
    }
  }

  async function submitBank() {
    props.setBusy(true); props.setErr(""); props.setMsg("");
    try {
      const { submitManualPaymentRefFn } = await import("@/lib/news/api-functions");
      await submitManualPaymentRefFn({
        data: { orderId: props.orderId, method: "bank", reference: bankRef },
      });
      props.setMsg("Bank reference submitted. The desk will confirm (or auto-confirm if matched). You can poll download.");
      void pollUntilPaid();
    } catch (ex) {
      props.setErr(ex instanceof Error ? ex.message : "Could not save reference.");
    } finally {
      props.setBusy(false);
    }
  }

  async function submitUsdt() {
    props.setBusy(true); props.setErr(""); props.setMsg("");
    try {
      const { submitManualPaymentRefFn } = await import("@/lib/news/api-functions");
      await submitManualPaymentRefFn({
        data: { orderId: props.orderId, method: "usdt", reference: usdtRef },
      });
      props.setMsg("Crypto reference submitted. Waiting for desk confirmation.");
      void pollUntilPaid();
    } catch (ex) {
      props.setErr(ex instanceof Error ? ex.message : "Could not save reference.");
    } finally {
      props.setBusy(false);
    }
  }

  const methods = cfg?.methods || ["mpesa"];
  const recv = cfg?.receiving;

  return (
    <div className="mt-8 space-y-4 border border-line p-6">
      <h2 className="font-serif text-2xl">Payment</h2>
      <p className="text-sm text-mute">
        Amount: <strong>{props.priceLabel}</strong>. After payment is confirmed, your CV downloads to this device and is emailed to the order address. M-Pesa and PayPal can confirm automatically.
      </p>
      <div className="flex flex-wrap gap-2">
        {methods.map((m) => (
          <button
            key={m}
            type="button"
            className={method === m ? btnClass : btnLine}
            onClick={() => setMethod(m)}
          >
            {m === "mpesa" ? "M-Pesa" : m === "paypal" ? "PayPal" : m === "bank" ? "Bank" : "USDT"}
          </button>
        ))}
      </div>

      {method === "mpesa" && (
        <div className="space-y-3">
          {recv?.mpesaTill || recv?.mpesaPaybill || recv?.mpesaPhone ? (
            <p className="text-xs text-mute">
              Till: {recv.mpesaTill || "—"} · Paybill: {recv.mpesaPaybill || "—"}
              {recv.mpesaPaybillAccount ? ` (acc ${recv.mpesaPaybillAccount})` : ""} · Phone: {recv.mpesaPhone || "—"}
            </p>
          ) : null}
          <Field label="M-Pesa phone (2547XXXXXXXX)">
            <input className={inputClass} value={props.payPhone} onChange={(e) => props.setPayPhone(e.target.value)} />
          </Field>
          <button type="button" className={btnClass} disabled={props.busy || !props.orderId} onClick={() => void payMpesa()}>
            Pay with M-Pesa (STK)
          </button>
        </div>
      )}

      {method === "paypal" && (
        <div className="space-y-3">
          <p className="text-sm text-mute">You will be redirected to PayPal to complete payment. Return here to download after confirmation.</p>
          <button type="button" className={btnClass} disabled={props.busy || !props.orderId || !cfg?.paypalEnabled} onClick={() => void payPaypal()}>
            Pay with PayPal
          </button>
          {!cfg?.paypalEnabled ? <p className="text-xs text-claret">PayPal is not configured by LedgerlinePress yet.</p> : null}
        </div>
      )}

      {method === "bank" && (
        <div className="space-y-3">
          {recv?.bankName ? (
            <p className="text-sm text-mute">
              {recv.bankName} · {recv.bankAccountName} · {recv.bankAccountNumber}
              {recv.bankBranch ? ` · ${recv.bankBranch}` : ""}
            </p>
          ) : (
            <p className="text-sm text-mute">Transfer to the bank account published by the desk, then enter the reference below.</p>
          )}
          <Field label="Bank transfer reference">
            <input className={inputClass} value={bankRef} onChange={(e) => setBankRef(e.target.value)} placeholder="Bank ref / transaction code" />
          </Field>
          <button type="button" className={btnClass} disabled={props.busy || !bankRef} onClick={() => void submitBank()}>
            Submit bank reference
          </button>
        </div>
      )}

      {method === "usdt" && (
        <div className="space-y-3">
          <p className="text-sm text-mute">{recv?.notes || "Send USDT to the wallet provided by the desk, then paste the transaction hash."}</p>
          <Field label="Transaction hash / reference">
            <input className={inputClass} value={usdtRef} onChange={(e) => setUsdtRef(e.target.value)} />
          </Field>
          <button type="button" className={btnClass} disabled={props.busy || !usdtRef} onClick={() => void submitUsdt()}>
            Submit crypto reference
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <button type="button" className={btnClass} disabled={props.busy || !props.token} onClick={() => void props.unlockDownload()}>
          {props.paid ? "Download again" : "Download CV (when paid)"}
        </button>
        <button type="button" className={btnLine} onClick={props.onBack}>Back to preview</button>
      </div>
      {props.msg ? <p className="text-sm text-green-800">{props.msg}</p> : null}
      {props.err ? <p className="text-sm text-claret">{props.err}</p> : null}
    </div>
  );
}
