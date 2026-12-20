/**
 * Premium CV HTML templates inspired by executive, sales, and HR professional resumes.
 * Print-ready A4. Preview may show a lock banner; paid download has no watermark.
 */

export type CvTplPayload = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  summary: string;
  skillsProfile: string;
  experience: Array<{
    title: string;
    company: string;
    location: string;
    start: string;
    end: string;
    scope: string;
    sections: { heading: string; bullets: string[] }[];
    tools: string;
    achievements: string[];
  }>;
  education: Array<{ degree: string; school: string; year: string; detail: string }>;
  personalSkills: string[];
  areasOfExpertise: string;
  skills: string[];
  languages: string[];
  certifications: string[];
  refereeList: Array<{ name: string; title: string; organisation: string; phone: string; email: string }>;
  referees: string;
  templateId?: string;
  tagline?: string;
};

export const CV_TEMPLATES = [
  {
    id: "executive",
    name: "Executive Navy",
    blurb: "Senior leadership — navy header, key qualifications, accomplishments (CEO/COO style).",
  },
  {
    id: "sales",
    name: "Sales & Growth",
    blurb: "Color-bar sections, two-column qualifications, achievement highlights.",
  },
  {
    id: "hr_classic",
    name: "HR Classic",
    blurb: "Clean professional bars, role subsections, select accomplishments with checks.",
  },
  {
    id: "modern_clean",
    name: "Modern Clean",
    blurb: "Centered name, refined serif headings, minimal rules — general professional.",
  },
] as const;

export type CvTemplateId = (typeof CV_TEMPLATES)[number]["id"];

function esc(s: string) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function rich(s: string) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

function contactBits(cv: CvTplPayload) {
  return [cv.location, cv.phone, cv.email, cv.linkedin, cv.website].filter(Boolean).map(esc);
}

function expBlocks(
  cv: CvTplPayload,
  style: "navy" | "sales" | "hr" | "clean",
): string {
  return (cv.experience || [])
    .map((e) => {
      const sections = (e.sections || [])
        .filter((sec) => sec.heading || (sec.bullets || []).some(Boolean))
        .map(
          (sec) =>
            `${sec.heading ? `<p class="subhead">${esc(sec.heading)}</p>` : ""}<ul>${(sec.bullets || [])
              .filter(Boolean)
              .map((b) => `<li>${rich(b)}</li>`)
              .join("")}</ul>`,
        )
        .join("");
      const achievements = (e.achievements || []).filter(Boolean);
      const achLabel =
        style === "sales" ? "SELECTED ACCOMPLISHMENTS" : style === "navy" ? "SELECTED CONTRIBUTIONS" : "SELECT ACHIEVEMENTS";
      const ach =
        achievements.length
          ? `<p class="subhead">${achLabel}</p><ul>${achievements.map((a) => `<li>${rich(a)}</li>`).join("")}</ul>`
          : "";
      if (style === "navy") {
        return `<div class="job">
  <div class="job-head">
    <div><strong>${esc(e.company || e.title)}</strong>${e.location ? ` · ${esc(e.location)}` : ""}</div>
    <span class="dates">${esc(e.start)}${e.end ? " to " + esc(e.end) : ""}</span>
  </div>
  ${e.company && e.title ? `<p class="role-title">${esc(e.title)}</p>` : ""}
  ${e.scope ? `<div class="scope-box">${esc(e.scope)}</div>` : ""}
  ${sections}${ach}
</div>`;
      }
      if (style === "sales") {
        return `<div class="job">
  <div class="job-head">
    <div><strong>${esc(e.company)}</strong>${e.location ? ` · ${esc(e.location)}` : ""}</div>
    <span class="dates">${esc(e.start)}${e.end ? " to " + esc(e.end) : ""}</span>
  </div>
  <p class="role-title">${esc(e.title)}</p>
  ${e.scope ? `<p class="scope"><strong>SCOPE:</strong> ${esc(e.scope)}</p>` : ""}
  ${achievements.length ? `<div class="highlight-box"><strong>ACHIEVEMENT HIGHLIGHTS:</strong> ${rich(achievements[0])}</div>` : ""}
  ${sections}
  ${achievements.length > 1 ? `<p class="subhead">SELECTED ACCOMPLISHMENTS:</p><ul>${achievements.slice(1).map((a) => `<li>${rich(a)}</li>`).join("")}</ul>` : ""}
</div>`;
      }
      // hr / clean
      return `<div class="job">
  <div class="job-head">
    <div><strong class="role-title">${esc(e.title)}</strong>${e.company ? ` | ${esc(e.company)}` : ""}${e.location ? ` | ${esc(e.location)}` : ""}</div>
    <span class="dates">${esc(e.start)}${e.end ? " – " + esc(e.end) : ""}</span>
  </div>
  ${e.scope ? `<p class="scope">${esc(e.scope)}</p>` : ""}
  ${sections}${ach}
</div>`;
    })
    .join("");
}

function eduBlocks(cv: CvTplPayload) {
  return (cv.education || [])
    .map(
      (e) =>
        `<div class="edu"><strong>${esc(e.degree)}</strong>${e.school ? `, ${esc(e.school)}` : ""}${e.year ? ` | ${esc(e.year)}` : ""}${e.detail ? `<br/><span class="muted">${esc(e.detail)}</span>` : ""}</div>`,
    )
    .join("");
}

function lockBanner(locked?: boolean) {
  return locked
    ? `<div class="lock-banner">PREVIEW ONLY — pay the admin-set fee to download a clean CV with no watermark.</div>`
    : "";
}

function shell(title: string, css: string, body: string, locked?: boolean) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(title)} — Curriculum Vitae</title>
<style>
@page { size: A4; margin: 12mm 14mm; }
* { box-sizing: border-box; }
body { margin: 0; background: #fff; color: #111; }
.lock-banner { background: #0f172a; color: #fff; text-align: center; padding: 8px 12px; font-size: 9pt; font-weight: 600; letter-spacing: 0.04em; }
.page { max-width: 210mm; margin: 0 auto; padding: 12mm 14mm; }
${css}
@media print { .lock-banner { display: none !important; } }
</style></head><body>${lockBanner(locked)}<div class="page">${body}</div></body></html>`;
}

function renderExecutive(cv: CvTplPayload, locked?: boolean) {
  const contacts = contactBits(cv).join(" | ");
  const quals = (cv.skills || []).filter(Boolean);
  const qualHtml = quals.length
    ? `<div class="qual-grid">${quals.map((q) => `<div class="qual-item">▪ ${esc(q)}</div>`).join("")}</div>`
    : "";
  const topAch = (cv.experience?.[0]?.achievements || []).filter(Boolean).slice(0, 4);
  const body = `
  <h1 class="name">${esc(cv.fullName || "Your Name")}</h1>
  <p class="contact">${contacts}</p>
  <div class="banner">
    <div class="banner-title">${esc(cv.headline || "SENIOR PROFESSIONAL")}</div>
    ${cv.summary ? `<p class="banner-quote">“${esc(cv.summary.slice(0, 220))}${cv.summary.length > 220 ? "…" : ""}”</p>` : ""}
    ${cv.skillsProfile ? `<p class="banner-body">${esc(cv.skillsProfile)}</p>` : ""}
  </div>
  ${quals.length ? `<h2 class="sec">KEY QUALIFICATIONS</h2>${qualHtml}` : ""}
  ${topAch.length ? `<div class="rep-box"><h2 class="sec-inner">REPRESENTATIVE ACCOMPLISHMENTS</h2><ul>${topAch.map((a) => `<li>${rich(a)}</li>`).join("")}</ul></div>` : ""}
  <h2 class="sec bar">PROFESSIONAL EXPERIENCE</h2>
  ${expBlocks(cv, "navy")}
  ${(cv.education || []).length ? `<h2 class="sec bar">EDUCATION</h2>${eduBlocks(cv)}` : ""}
  ${(cv.certifications || []).filter(Boolean).length ? `<h2 class="sec bar">OTHER CREDENTIALS</h2><p>${(cv.certifications || []).filter(Boolean).map(esc).join(" · ")}</p>` : ""}
  `;
  const css = `
  .name { font-family: Georgia, "Times New Roman", serif; font-size: 22pt; font-weight: 700; letter-spacing: 0.06em; text-align: center; margin: 0 0 4px; text-transform: uppercase; color: #0c2340; }
  .contact { text-align: center; font-size: 9pt; color: #333; margin: 0 0 14px; }
  .banner { background: #0c2340; color: #fff; padding: 14px 16px; margin: 0 0 14px; }
  .banner-title { font-size: 11pt; font-weight: 700; letter-spacing: 0.08em; text-align: center; text-transform: uppercase; margin-bottom: 8px; }
  .banner-quote { font-style: italic; font-size: 9.5pt; text-align: center; margin: 0 0 8px; opacity: 0.95; }
  .banner-body { font-size: 9pt; line-height: 1.45; margin: 0; text-align: center; opacity: 0.92; }
  .sec { font-size: 10pt; font-weight: 700; letter-spacing: 0.12em; color: #0c2340; margin: 16px 0 8px; text-transform: uppercase; }
  .sec.bar { background: #0c2340; color: #fff; padding: 6px 10px; }
  .sec-inner { font-size: 9.5pt; letter-spacing: 0.1em; margin: 0 0 6px; color: #0c2340; }
  .qual-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4px 12px; font-size: 9pt; margin-bottom: 10px; }
  .rep-box { background: #e8eef5; padding: 10px 12px; margin-bottom: 12px; }
  .rep-box ul { margin: 0; padding-left: 16px; }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; gap: 12px; font-size: 9.5pt; }
  .role-title { font-size: 9.5pt; font-weight: 700; color: #0c2340; text-transform: uppercase; margin: 2px 0 4px; }
  .dates { white-space: nowrap; color: #333; font-size: 9pt; }
  .scope-box { background: #e8eef5; padding: 8px 10px; font-size: 9pt; margin: 6px 0; line-height: 1.4; }
  .subhead { font-size: 8.5pt; font-weight: 700; letter-spacing: 0.06em; margin: 8px 0 4px; text-transform: uppercase; color: #0c2340; }
  ul { margin: 0 0 6px; padding-left: 16px; font-size: 9pt; line-height: 1.4; }
  .edu { font-size: 9.5pt; margin-bottom: 4px; }
  .muted { color: #555; font-size: 9pt; }
  `;
  return shell(cv.fullName || "CV", css, body, locked);
}

function renderSales(cv: CvTplPayload, locked?: boolean) {
  const contacts = contactBits(cv);
  const skills = (cv.skills || []).filter(Boolean);
  const half = Math.ceil(skills.length / 2) || 1;
  const body = `
  <div class="topbar">
    <div class="top-left"><h1 class="name">${esc(cv.fullName || "Your Name")}</h1></div>
    <div class="top-right">${contacts.map((c) => `<div>${c}</div>`).join("")}</div>
  </div>
  <div class="accent-row"></div>
  ${cv.tagline || cv.skillsProfile ? `<p class="tagline">${esc(cv.tagline || cv.skillsProfile)}</p>` : ""}
  <h2 class="h-blue">${esc(cv.headline || "PROFESSIONAL")}</h2>
  ${cv.areasOfExpertise ? `<div class="industry">${esc(cv.areasOfExpertise)}</div>` : ""}
  ${cv.summary ? `<p class="summary">${esc(cv.summary)}</p>` : ""}
  <div class="split-head"><span class="h-teal">SALES QUALIFICATIONS</span><span class="h-green"></span></div>
  <div class="qual-2">
    <ul>${skills.slice(0, half).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
    <ul>${skills.slice(half).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
  </div>
  <h2 class="h-blue bar">PROFESSIONAL HISTORY</h2>
  ${expBlocks(cv, "sales")}
  ${(cv.education || []).length ? `<h2 class="h-blue bar">EDUCATION</h2>${eduBlocks(cv)}` : ""}
  `;
  const css = `
  body { font-family: Calibri, "Segoe UI", Arial, sans-serif; font-size: 10pt; }
  .topbar { display: flex; justify-content: space-between; gap: 16px; background: #0c4a6e; color: #fff; margin: -12mm -14mm 0; padding: 16px 18px; }
  .name { margin: 0; font-size: 20pt; font-weight: 700; letter-spacing: 0.04em; }
  .top-right { text-align: right; font-size: 8.5pt; line-height: 1.45; opacity: 0.95; }
  .accent-row { height: 6px; background: linear-gradient(90deg, #c2410c, #ca8a04, #15803d, #1d4ed8); margin: 0 -14mm 10px; }
  .tagline { text-align: center; font-size: 8.5pt; letter-spacing: 0.14em; text-transform: uppercase; color: #334155; margin: 0 0 10px; }
  .h-blue { color: #0c4a6e; font-size: 11pt; font-weight: 700; letter-spacing: 0.06em; margin: 12px 0 6px; text-transform: uppercase; }
  .h-blue.bar { background: #0c4a6e; color: #fff; padding: 6px 10px; }
  .h-teal { background: #0e7490; color: #fff; padding: 5px 10px; font-size: 9.5pt; font-weight: 700; letter-spacing: 0.06em; }
  .industry { background: #e2e8f0; padding: 6px 10px; font-size: 9pt; font-weight: 600; margin-bottom: 8px; }
  .summary { font-size: 9.5pt; line-height: 1.45; margin: 0 0 12px; }
  .split-head { display: flex; margin: 12px 0 6px; }
  .qual-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; margin-bottom: 12px; }
  .qual-2 ul { margin: 0; padding-left: 14px; font-size: 9.5pt; }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; font-size: 9.5pt; }
  .role-title { font-weight: 700; color: #0c4a6e; text-transform: uppercase; font-size: 9.5pt; margin: 2px 0; }
  .scope { font-size: 9pt; margin: 4px 0; }
  .highlight-box { background: #f1f5f9; padding: 8px 10px; font-size: 9pt; margin: 6px 0; }
  .subhead { font-size: 8.5pt; font-weight: 700; margin: 8px 0 4px; letter-spacing: 0.04em; }
  ul { margin: 0 0 6px; padding-left: 16px; font-size: 9pt; line-height: 1.4; }
  .edu { font-size: 9.5pt; margin-bottom: 4px; }
  .muted { color: #555; }
  `;
  return shell(cv.fullName || "CV", css, body, locked);
}

function renderHr(cv: CvTplPayload, locked?: boolean) {
  const contacts = contactBits(cv).join(" | ");
  const body = `
  <h1 class="name">${esc(cv.fullName || "Your Name")}</h1>
  <p class="contact">${contacts}</p>
  <div class="title-bar">${esc(cv.headline || "Professional")}${cv.areasOfExpertise ? ` | ${esc(cv.areasOfExpertise)}` : ""}</div>
  ${cv.summary ? `<p class="summary">${esc(cv.summary)}</p>` : ""}
  ${(cv.skills || []).length ? `<p class="tech"><strong>Technology / skills:</strong> ${(cv.skills || []).map(esc).join(" | ")}</p>` : ""}
  <h2 class="sec">Professional experience</h2>
  ${expBlocks(cv, "hr")}
  ${(cv.education || []).length ? `<h2 class="sec">Education</h2>${eduBlocks(cv)}` : ""}
  ${(cv.certifications || []).filter(Boolean).length ? `<h2 class="sec">Credentials</h2><p>${(cv.certifications || []).filter(Boolean).map(esc).join(" · ")}</p>` : ""}
  `;
  const css = `
  body { font-family: Calibri, Arial, sans-serif; font-size: 10pt; }
  .name { font-family: Georgia, serif; font-size: 22pt; text-align: center; margin: 0 0 4px; color: #1e293b; }
  .contact { text-align: center; font-size: 9pt; margin: 0 0 8px; color: #334155; }
  .title-bar { border: 1px solid #1e293b; text-align: center; padding: 6px 8px; font-weight: 700; font-size: 10pt; margin-bottom: 10px; }
  .summary { font-size: 9.5pt; line-height: 1.45; margin: 0 0 8px; }
  .tech { font-size: 9pt; margin: 0 0 12px; }
  .sec { font-size: 11pt; font-weight: 700; border-bottom: 2px solid #1e293b; padding-bottom: 3px; margin: 14px 0 8px; color: #1e293b; }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; gap: 8px; font-size: 9.5pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; margin-bottom: 4px; }
  .role-title { color: #1e40af; }
  .dates { white-space: nowrap; }
  .subhead { font-size: 9pt; font-weight: 700; color: #1e40af; margin: 6px 0 2px; text-transform: uppercase; letter-spacing: 0.03em; }
  ul { margin: 0 0 6px; padding-left: 16px; font-size: 9pt; line-height: 1.4; }
  .scope { font-size: 9pt; color: #334155; }
  .edu { font-size: 9.5pt; margin-bottom: 4px; }
  .muted { color: #64748b; }
  `;
  return shell(cv.fullName || "CV", css, body, locked);
}

function renderModern(cv: CvTplPayload, locked?: boolean) {
  const contacts = contactBits(cv).join(" · ");
  const body = `
  <h1 class="name">${esc(cv.fullName || "Your Name")}</h1>
  <p class="contact">${contacts}</p>
  ${cv.headline ? `<p class="headline">${esc(cv.headline)}</p>` : ""}
  <hr/>
  ${cv.summary ? `<h2 class="sec">Profile</h2><p class="summary">${esc(cv.summary)}</p>` : ""}
  ${(cv.skills || []).length ? `<h2 class="sec">Skills</h2><p>${(cv.skills || []).map(esc).join(" · ")}</p>` : ""}
  <h2 class="sec">Experience</h2>
  ${expBlocks(cv, "clean")}
  ${(cv.education || []).length ? `<h2 class="sec">Education</h2>${eduBlocks(cv)}` : ""}
  `;
  const css = `
  body { font-family: "Segoe UI", Calibri, Arial, sans-serif; font-size: 10pt; color: #0f172a; }
  .name { font-size: 20pt; font-weight: 700; text-align: center; margin: 0; letter-spacing: 0.02em; }
  .contact { text-align: center; font-size: 9pt; color: #475569; margin: 4px 0 6px; }
  .headline { text-align: center; font-size: 10pt; font-weight: 600; color: #1e40af; margin: 0 0 8px; }
  hr { border: none; border-top: 1.5px solid #0f172a; margin: 8px 0 12px; }
  .sec { font-size: 10pt; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; margin: 14px 0 6px; color: #0f172a; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; }
  .summary { line-height: 1.45; font-size: 9.5pt; }
  .job { margin-bottom: 10px; }
  .job-head { display: flex; justify-content: space-between; font-size: 9.5pt; }
  .role-title { font-weight: 700; }
  .subhead { font-size: 8.5pt; font-weight: 700; margin: 6px 0 2px; }
  ul { margin: 0 0 6px; padding-left: 16px; font-size: 9pt; line-height: 1.4; }
  .edu { font-size: 9.5pt; margin-bottom: 4px; }
  .muted { color: #64748b; }
  `;
  return shell(cv.fullName || "CV", css, body, locked);
}

export function renderPremiumCvHtml(
  cv: CvTplPayload,
  opts?: { locked?: boolean; templateId?: string },
): string {
  const id = String(opts?.templateId || cv.templateId || "executive").toLowerCase();
  if (id === "sales") return renderSales(cv, opts?.locked);
  if (id === "hr_classic" || id === "hr") return renderHr(cv, opts?.locked);
  if (id === "modern_clean" || id === "classic" || id === "modern") return renderModern(cv, opts?.locked);
  return renderExecutive(cv, opts?.locked);
}
