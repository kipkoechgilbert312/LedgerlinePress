/**
 * Premium print-ready CV HTML templates.
 * Styles inspired by executive, sales, and HR professional resumes.
 * locked=true adds a preview banner; paid download uses locked=false (no watermark).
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
    blurb: "CEO/COO style — navy banners, key qualifications grid, accomplishment panels.",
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

function contactLine(cv: CvTplPayload, sep = " | ") {
  return [cv.location, cv.phone, cv.email, cv.linkedin, cv.website].filter(Boolean).map(esc).join(sep);
}

function lockBanner(locked?: boolean) {
  if (!locked) return "";
  return `<div class="lock-banner">PREVIEW — Pay to download a clean, watermark-free CV</div>`;
}

function baseShell(css: string, body: string, locked?: boolean) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Curriculum Vitae</title>
<style>
@page { size: A4; margin: 12mm 14mm; }
* { box-sizing: border-box; }
body { margin: 0; color: #1a1a1a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.lock-banner {
  background: #7f1d1d; color: #fff; text-align: center; font: 700 11px/1.4 system-ui,sans-serif;
  letter-spacing: 0.06em; padding: 8px 12px; margin-bottom: 10px;
}
${css}
@media print {
  .lock-banner { display: none !important; }
  a { color: inherit; text-decoration: none; }
}
</style>
</head>
<body>
${lockBanner(locked)}
${body}
</body>
</html>`;
}

function expHtml(
  cv: CvTplPayload,
  opts: {
    roleClass?: string;
    companyClass?: string;
    bulletClass?: string;
    showScope?: boolean;
    checkMarks?: boolean;
  } = {},
) {
  const roleClass = opts.roleClass || "role";
  const companyClass = opts.companyClass || "company";
  const bulletClass = opts.bulletClass || "";
  return (cv.experience || [])
    .map((e) => {
      const head = `
        <div class="job-head">
          <div>
            <div class="${companyClass}">${esc(e.company)}${e.location ? ` <span class="muted">· ${esc(e.location)}</span>` : ""}</div>
            <div class="${roleClass}">${esc(e.title)}</div>
          </div>
          <div class="dates">${esc(e.start)}${e.end ? ` – ${esc(e.end)}` : ""}</div>
        </div>`;
      const scope = opts.showScope !== false && e.scope ? `<p class="scope">${rich(e.scope)}</p>` : "";
      const sections = (e.sections || [])
        .filter((sec) => sec.heading || (sec.bullets || []).some(Boolean))
        .map((sec) => {
          const h = sec.heading ? `<p class="subhead">${esc(sec.heading)}</p>` : "";
          const ul = `<ul class="${bulletClass}">${(sec.bullets || [])
            .filter(Boolean)
            .map((b) => `<li>${opts.checkMarks ? "✓ " : ""}${rich(b)}</li>`)
            .join("")}</ul>`;
          return h + ul;
        })
        .join("");
      const tools = e.tools ? `<p class="tools"><strong>Tools:</strong> ${esc(e.tools)}</p>` : "";
      const ach =
        (e.achievements || []).filter(Boolean).length > 0
          ? `<p class="subhead">Selected accomplishments</p><ul class="${bulletClass}">${(e.achievements || [])
              .filter(Boolean)
              .map((a) => `<li>${opts.checkMarks ? "✓ " : ""}${rich(a)}</li>`)
              .join("")}</ul>`
          : "";
      return `<div class="job">${head}${scope}${sections}${tools}${ach}</div>`;
    })
    .join("");
}

function eduHtml(cv: CvTplPayload) {
  return (cv.education || [])
    .filter((e) => e.degree || e.school)
    .map(
      (e) =>
        `<div class="edu-row"><strong>${esc(e.degree)}</strong>${e.school ? ` | ${esc(e.school)}` : ""}${
          e.year ? ` | ${esc(e.year)}` : ""
        }${e.detail ? `<div class="muted">${esc(e.detail)}</div>` : ""}</div>`,
    )
    .join("");
}

function skillsGrid(skills: string[], cols = 3) {
  const list = (skills || []).filter(Boolean);
  if (!list.length) return "";
  const items = list.map((s) => `<li>${esc(s)}</li>`).join("");
  return `<ul class="skills-grid cols-${cols}">${items}</ul>`;
}

/** Executive Navy — Eric Jordan style */
function renderExecutive(cv: CvTplPayload, locked?: boolean) {
  const contacts = contactLine(cv);
  const quals = (cv.skills || []).filter(Boolean);
  const css = `
  body { font: 10.5pt/1.35 "Georgia","Times New Roman",serif; }
  .wrap { max-width: 210mm; margin: 0 auto; }
  .name { text-align: center; font-size: 22pt; font-weight: 700; letter-spacing: 0.04em; margin: 0 0 4px; text-transform: uppercase; }
  .contact { text-align: center; font-size: 9pt; color: #333; margin-bottom: 10px; }
  .banner {
    background: #0b2c5c; color: #fff; text-align: center; font: 700 11pt/1.3 system-ui,sans-serif;
    letter-spacing: 0.08em; text-transform: uppercase; padding: 10px 14px; margin: 10px 0 8px;
  }
  .banner.quote { font-style: italic; font-weight: 600; letter-spacing: 0.02em; text-transform: none; font-size: 10pt; }
  .summary { font-size: 10pt; text-align: justify; margin: 0 0 10px; }
  .section-bar {
    background: #0b2c5c; color: #fff; font: 700 10pt system-ui,sans-serif; letter-spacing: 0.1em;
    text-transform: uppercase; padding: 6px 12px; margin: 14px 0 8px;
  }
  .panel {
    background: #eef3f9; border: 1px solid #c5d4e8; padding: 10px 12px; margin: 8px 0 12px;
  }
  .panel h3 { margin: 0 0 6px; font: 700 10pt system-ui,sans-serif; color: #0b2c5c; text-transform: uppercase; letter-spacing: 0.06em; }
  .skills-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2px 16px; list-style: disc; margin: 0; padding-left: 18px; font-size: 9.5pt; }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; }
  .company { font-weight: 700; font-size: 10.5pt; }
  .role { font: 700 10pt system-ui,sans-serif; color: #0b2c5c; text-transform: uppercase; margin-top: 2px; }
  .dates { font-size: 9.5pt; white-space: nowrap; color: #333; }
  .scope { background: #eef3f9; padding: 6px 10px; margin: 6px 0; font-size: 9.5pt; border-left: 3px solid #0b2c5c; }
  .subhead { font: 700 9.5pt system-ui,sans-serif; color: #0b2c5c; text-transform: uppercase; margin: 8px 0 4px; letter-spacing: 0.04em; }
  ul { margin: 4px 0 6px; padding-left: 18px; }
  li { margin-bottom: 3px; }
  .muted { color: #555; font-weight: 400; }
  .edu-row { margin-bottom: 4px; font-size: 10pt; }
  `;
  const body = `
  <div class="wrap">
    <h1 class="name">${esc(cv.fullName || "Your Name")}</h1>
    <div class="contact">${contacts}</div>
    ${cv.headline ? `<div class="banner">${esc(cv.headline)}</div>` : ""}
    ${cv.tagline ? `<div class="banner quote">“${esc(cv.tagline)}”</div>` : ""}
    ${cv.summary ? `<p class="summary">${rich(cv.summary)}</p>` : ""}
    ${
      quals.length
        ? `<div class="panel"><h3>Key qualifications</h3>${skillsGrid(quals, 3)}</div>`
        : ""
    }
    ${
      (cv.personalSkills || []).filter(Boolean).length
        ? `<div class="panel"><h3>Representative accomplishments</h3><ul>${(cv.personalSkills || [])
            .filter(Boolean)
            .map((s) => `<li>${rich(s)}</li>`)
            .join("")}</ul></div>`
        : ""
    }
    <div class="section-bar">Professional experience</div>
    ${expHtml(cv, { showScope: true })}
    ${
      eduHtml(cv)
        ? `<div class="section-bar">Education</div>${eduHtml(cv)}`
        : ""
    }
    ${
      (cv.certifications || []).filter(Boolean).length
        ? `<div class="section-bar">Other credentials</div><ul>${(cv.certifications || [])
            .filter(Boolean)
            .map((c) => `<li>${esc(c)}</li>`)
            .join("")}</ul>`
        : ""
    }
  </div>`;
  return baseShell(css, body, locked);
}

/** Sales & Growth — Whitman Carley style */
function renderSales(cv: CvTplPayload, locked?: boolean) {
  const contacts = [cv.location, cv.phone, cv.email, cv.linkedin, cv.website].filter(Boolean);
  const skills = (cv.skills || []).filter(Boolean);
  const half = Math.ceil(skills.length / 2) || 1;
  const left = skills.slice(0, half);
  const right = skills.slice(half);
  const css = `
  body { font: 10pt/1.4 "Calibri", "Segoe UI", system-ui, sans-serif; }
  .wrap { max-width: 210mm; margin: 0 auto; }
  .header {
    background: #0a3d62; color: #fff; padding: 18px 20px 14px; display: flex; justify-content: space-between; gap: 16px;
  }
  .header .name { font-size: 22pt; font-weight: 800; letter-spacing: 0.04em; margin: 0; }
  .header .contact { font-size: 9pt; text-align: right; line-height: 1.5; opacity: 0.95; }
  .tag-row {
    background: #0d4a75; color: #d6e8f5; text-align: center; font-size: 8.5pt; letter-spacing: 0.18em;
    text-transform: uppercase; padding: 6px 10px; font-weight: 700;
  }
  .accent { height: 6px; background: linear-gradient(90deg,#c0392b 0 25%, #27ae60 25% 50%, #8e44ad 50% 75%, #f1c40f 75% 100%); }
  .pad { padding: 12px 18px; }
  h2.sec {
    color: #0a3d62; font-size: 11pt; letter-spacing: 0.08em; text-transform: uppercase;
    border-bottom: 2px solid #0a3d62; padding-bottom: 4px; margin: 14px 0 8px;
  }
  h2.sec.bar {
    background: #0a3d62; color: #fff; border: 0; padding: 6px 12px; margin: 14px -18px 10px;
  }
  .headline { font-size: 12pt; font-weight: 800; color: #0a3d62; margin: 0 0 4px; text-transform: uppercase; }
  .industry { background: #e8eef3; padding: 4px 10px; font-weight: 700; font-size: 9.5pt; margin: 0 0 8px; display: inline-block; }
  .summary { margin: 0 0 10px; text-align: justify; }
  .qual-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; }
  .qual-grid ul { margin: 0; padding-left: 16px; }
  .qual-grid li { margin-bottom: 3px; }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; gap: 10px; }
  .company { font-weight: 800; font-size: 11pt; }
  .role { font-weight: 800; color: #0a3d62; text-transform: uppercase; font-size: 9.5pt; margin-top: 2px; }
  .dates { font-weight: 700; white-space: nowrap; }
  .scope { background: #f0f4f8; padding: 8px 10px; margin: 6px 0; border-left: 4px solid #0a3d62; font-size: 9.5pt; }
  .subhead { font-weight: 800; color: #0a3d62; text-transform: uppercase; font-size: 9pt; letter-spacing: 0.04em; margin: 8px 0 4px; }
  ul { margin: 4px 0; padding-left: 18px; }
  li { margin-bottom: 3px; }
  .muted { color: #555; font-weight: 400; }
  .edu-row { margin-bottom: 4px; }
  `;
  const body = `
  <div class="wrap">
    <div class="header">
      <h1 class="name">${esc(cv.fullName || "Your Name")}</h1>
      <div class="contact">${contacts.map(esc).join("<br/>")}</div>
    </div>
    ${cv.tagline ? `<div class="tag-row">${esc(cv.tagline)}</div>` : `<div class="tag-row">Personable · Articulate · Organized · Results-driven</div>`}
    <div class="accent"></div>
    <div class="pad">
      ${cv.headline ? `<div class="headline">${esc(cv.headline)}</div>` : ""}
      ${cv.areasOfExpertise ? `<div class="industry">${esc(cv.areasOfExpertise)}</div>` : ""}
      ${cv.summary ? `<p class="summary">${rich(cv.summary)}</p>` : ""}
      ${
        skills.length
          ? `<h2 class="sec bar">Sales qualifications</h2>
      <div class="qual-grid">
        <ul>${left.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        <ul>${right.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      </div>`
          : ""
      }
      <h2 class="sec bar">Professional history</h2>
      ${expHtml(cv, { showScope: true })}
      ${eduHtml(cv) ? `<h2 class="sec bar">Education</h2>${eduHtml(cv)}` : ""}
    </div>
    <div class="accent"></div>
  </div>`;
  return baseShell(css, body, locked);
}

/** HR Classic — Dawn Cappuccino style */
function renderHr(cv: CvTplPayload, locked?: boolean) {
  const contacts = contactLine(cv);
  const css = `
  body { font: 10.5pt/1.4 "Georgia", "Times New Roman", serif; }
  .wrap { max-width: 210mm; margin: 0 auto; padding: 0 4px; }
  .name { text-align: center; font-size: 26pt; font-weight: 700; margin: 0 0 4px; font-variant: small-caps; letter-spacing: 0.02em; }
  .contact { text-align: center; font-size: 9pt; color: #333; margin-bottom: 8px; }
  .title-bar {
    border: 1.5px solid #222; text-align: center; font: 700 11pt system-ui,sans-serif;
    padding: 6px 10px; margin: 8px 0 10px; text-transform: uppercase; letter-spacing: 0.04em;
  }
  .summary { text-align: justify; margin: 0 0 10px; font-size: 10pt; }
  .tech { font-size: 9.5pt; margin: 0 0 10px; }
  .sec-bar {
    background: #5b7c99; color: #fff; text-align: center; font: 700 11pt system-ui,sans-serif;
    letter-spacing: 0.08em; text-transform: uppercase; padding: 5px 10px; margin: 14px 0 8px;
  }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 2px; }
  .company { font-weight: 700; font-size: 10.5pt; }
  .role { font: 700 10pt system-ui,sans-serif; color: #1e3a5f; text-transform: uppercase; }
  .dates { font-weight: 600; white-space: nowrap; font-size: 10pt; }
  .subhead { font: 700 9.5pt system-ui,sans-serif; color: #1e3a5f; text-decoration: underline; margin: 8px 0 4px; }
  ul { margin: 2px 0 6px; padding-left: 18px; }
  li { margin-bottom: 3px; }
  .checks li { list-style: none; margin-left: -6px; }
  .muted { color: #444; font-weight: 400; }
  .edu-row { margin-bottom: 4px; }
  `;
  const body = `
  <div class="wrap">
    <h1 class="name">${esc(cv.fullName || "Your Name")}</h1>
    <div class="contact">${contacts}</div>
    ${cv.headline ? `<div class="title-bar">${esc(cv.headline)}</div>` : ""}
    ${cv.summary ? `<p class="summary">${rich(cv.summary)}</p>` : ""}
    ${cv.skillsProfile ? `<p class="tech"><strong>Technology profile:</strong> ${esc(cv.skillsProfile)}</p>` : ""}
    <div class="sec-bar">Professional experience</div>
    ${expHtml(cv, { checkMarks: true, showScope: true, bulletClass: "checks" })}
    ${eduHtml(cv) ? `<div class="sec-bar">Education</div>${eduHtml(cv)}` : ""}
    ${
      (cv.certifications || []).filter(Boolean).length
        ? `<div class="sec-bar">Certifications</div><ul>${(cv.certifications || [])
            .filter(Boolean)
            .map((c) => `<li>${esc(c)}</li>`)
            .join("")}</ul>`
        : ""
    }
  </div>`;
  return baseShell(css, body, locked);
}

/** Modern clean */
function renderModern(cv: CvTplPayload, locked?: boolean) {
  const contacts = contactLine(cv, " · ");
  const css = `
  body { font: 10.5pt/1.45 "Georgia", serif; color: #111; }
  .wrap { max-width: 200mm; margin: 0 auto; }
  .name { text-align: center; font-size: 24pt; margin: 0 0 4px; letter-spacing: 0.02em; }
  .headline { text-align: center; font: 600 11pt system-ui,sans-serif; color: #333; margin: 0 0 4px; }
  .contact { text-align: center; font-size: 9pt; color: #444; margin-bottom: 14px; }
  hr { border: 0; border-top: 1px solid #ccc; margin: 12px 0; }
  h2 { font: 700 10pt system-ui,sans-serif; letter-spacing: 0.12em; text-transform: uppercase; color: #222; margin: 14px 0 6px; }
  .summary { text-align: justify; margin-bottom: 10px; }
  .job { margin-bottom: 12px; }
  .job-head { display: flex; justify-content: space-between; }
  .company { font-weight: 700; }
  .role { font-style: italic; color: #333; }
  .dates { color: #555; font-size: 9.5pt; }
  ul { margin: 4px 0; padding-left: 18px; }
  li { margin-bottom: 3px; }
  .skills-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2px 12px; list-style: disc; padding-left: 18px; }
  .edu-row { margin-bottom: 4px; }
  .muted { color: #555; }
  `;
  const body = `
  <div class="wrap">
    <h1 class="name">${esc(cv.fullName || "Your Name")}</h1>
    ${cv.headline ? `<div class="headline">${esc(cv.headline)}</div>` : ""}
    <div class="contact">${contacts}</div>
    <hr/>
    ${cv.summary ? `<h2>Profile</h2><p class="summary">${rich(cv.summary)}</p>` : ""}
    ${(cv.skills || []).filter(Boolean).length ? `<h2>Skills</h2>${skillsGrid(cv.skills, 3)}` : ""}
    <h2>Experience</h2>
    ${expHtml(cv)}
    ${eduHtml(cv) ? `<h2>Education</h2>${eduHtml(cv)}` : ""}
  </div>`;
  return baseShell(css, body, locked);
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
