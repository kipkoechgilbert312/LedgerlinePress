/**
 * Match a CV payload against a job posting.
 * Score 0–100 from keyword overlap + section coverage. Suggestions for gaps.
 */
import type { CvPayload } from "./services";

const STOP = new Set(
  "a an the and or for to of in on with by from as at is are be this that will your our their we you it its if than then into over under about after before while during using via per".split(
    " ",
  ),
);

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 2 && !STOP.has(t));
}

function unique(arr: string[]) {
  return [...new Set(arr)];
}

export type MatchResult = {
  score: number;
  advice: "revamp" | "borderline" | "apply";
  message: string;
  jobKeywords: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
};

export function matchCvToJob(
  cv: CvPayload,
  job: { title: string; description: string; requirements: string; category?: string },
  thresholds?: { applyMin?: number; revampBelow?: number },
): MatchResult {
  const applyMin = thresholds?.applyMin ?? 70;
  const revampBelow = thresholds?.revampBelow ?? 65;

  const jobText = [job.title, job.description, job.requirements, job.category || ""].join(" ");
  const jobKw = unique(tokens(jobText)).slice(0, 40);

  const cvParts: string[] = [
    cv.headline || "",
    cv.summary || "",
    cv.skillsProfile || "",
    ...(cv.skills || []),
    cv.areasOfExpertise || "",
    ...(cv.personalSkills || []),
  ];
  for (const e of cv.experience || []) {
    cvParts.push(e.title, e.company, e.scope || "", e.tools || "");
    for (const s of e.sections || []) {
      cvParts.push(s.heading || "", ...(s.bullets || []));
    }
    cvParts.push(...(e.achievements || []));
  }
  for (const ed of cv.education || []) {
    cvParts.push(ed.degree, ed.school, ed.detail || "");
  }
  const cvKw = new Set(tokens(cvParts.join(" ")));

  const matched = jobKw.filter((k) => cvKw.has(k));
  const missing = jobKw.filter((k) => !cvKw.has(k));

  // Score: keyword coverage (70%) + structure (30%)
  const kwScore = jobKw.length ? (matched.length / jobKw.length) * 70 : 35;
  let struct = 0;
  if ((cv.summary || "").length > 80) struct += 8;
  if ((cv.experience || []).length > 0) struct += 10;
  if ((cv.skillsProfile || cv.skills?.length) ) struct += 6;
  if ((cv.education || []).some((e) => e.degree)) struct += 6;
  const score = Math.round(Math.min(100, kwScore + struct));

  let advice: MatchResult["advice"] = "borderline";
  let message = "";
  if (score < revampBelow) {
    advice = "revamp";
    message = `Your CV matches about ${score}% of this role. Below ${revampBelow}% we recommend a CV revamp before applying, or target roles closer to your experience.`;
  } else if (score >= applyMin) {
    advice = "apply";
    message = `Your CV matches about ${score}% of this role. You are in a strong position to apply.`;
  } else {
    message = `Your CV matches about ${score}%. Strengthen missing keywords and scope metrics, then apply.`;
  }

  // Suggestions in Gilbert-style: bold lead-in + concrete metric language
  const suggestions: string[] = [];
  for (const kw of missing.slice(0, 8)) {
    suggestions.push(
      `Add a bullet that proves **${kw}**. Example: "**Delivered ${kw}** across assigned workstreams, documenting outcomes so leadership could track progress end to end."`,
    );
  }
  if (!(cv.experience || []).some((e) => e.scope)) {
    suggestions.push(
      "Add a **Scope** line under each role with metrics (team size, volume, targets). Example: `Team of 6 | 400+ daily transactions | 95% delivery-success target`.",
    );
  }
  if (!(cv.experience || []).some((e) => (e.achievements || []).filter(Boolean).length)) {
    suggestions.push(
      "Add a **SELECT ACHIEVEMENTS** block per role with promotion, satisfaction, or revenue outcomes—similar to: **Promoted from Courier to Service Delivery Coordinator** after consistent results.",
    );
  }
  if (!(cv.skillsProfile || "").length) {
    suggestions.push(
      "Add a **Skills Profile** line under your summary (pipe-separated). Example: `ICT Leadership | Systems Administration | Excel & Microsoft 365 | Customer Experience`.",
    );
  }

  return {
    score,
    advice,
    message,
    jobKeywords: jobKw.slice(0, 20),
    matchedKeywords: matched.slice(0, 20),
    missingKeywords: missing.slice(0, 15),
    suggestions: suggestions.slice(0, 10),
  };
}

/** ATS readiness: structure + parseability (not job-specific). */
export type AtsCheck = {
  id: string;
  label: string;
  pass: boolean;
  weight: number;
  tip: string;
};

export type AtsReport = {
  score: number;
  grade: "A" | "B" | "C" | "D" | "F";
  summary: string;
  checks: AtsCheck[];
  keywordHints: string[];
  nextSteps: string[];
};

export function analyzeAtsReadiness(cv: CvPayload): AtsReport {
  const checks: AtsCheck[] = [];

  const hasName = Boolean((cv.fullName || "").trim());
  checks.push({
    id: "name",
    label: "Full name in plain text",
    pass: hasName,
    weight: 8,
    tip: "Put your legal name at the top — ATS systems index the first large text block as the candidate name.",
  });

  const hasEmail = /@/.test(cv.email || "");
  checks.push({
    id: "email",
    label: "Email address",
    pass: hasEmail,
    weight: 10,
    tip: "Include a professional email. ATS parsers extract contact fields from the header.",
  });

  const hasPhone = (cv.phone || "").replace(/\D/g, "").length >= 9;
  checks.push({
    id: "phone",
    label: "Phone number",
    pass: hasPhone,
    weight: 6,
    tip: "Add a reachable phone number with country code where possible.",
  });

  const summaryLen = (cv.summary || "").trim().length;
  checks.push({
    id: "summary",
    label: "Professional summary (80+ characters)",
    pass: summaryLen >= 80,
    weight: 10,
    tip: "Write 3–5 sentences covering target role, years of experience, and core strengths.",
  });

  const skillsCount = (cv.skills || []).filter(Boolean).length + tokens(cv.skillsProfile || "").length;
  checks.push({
    id: "skills",
    label: "Skills list (5+ terms)",
    pass: skillsCount >= 5,
    weight: 12,
    tip: "List skills as plain terms (Excel, Payroll, SAP). Avoid skill bars or icons — ATS cannot read them.",
  });

  const roles = (cv.experience || []).filter((e) => (e.title || e.company || "").trim());
  checks.push({
    id: "experience",
    label: "At least one work role",
    pass: roles.length >= 1,
    weight: 14,
    tip: "Each role needs job title, employer, and dates in plain text for work-history timelines.",
  });

  const datedRoles = roles.filter((e) => (e.start || "").trim());
  checks.push({
    id: "dates",
    label: "Dates on work history",
    pass: roles.length > 0 && datedRoles.length === roles.length,
    weight: 8,
    tip: "Use clear dates (e.g. Jan 2020 – Present). Missing dates often lower ATS ranking.",
  });

  const metricBullets = roles.some((e) =>
    [...(e.achievements || []), ...(e.sections || []).flatMap((s) => s.bullets || [])].some((b) =>
      /\d|%|KES|USD|\$|million|team of/i.test(b || ""),
    ),
  );
  checks.push({
    id: "metrics",
    label: "Quantified achievements",
    pass: metricBullets,
    weight: 10,
    tip: "Add numbers: revenue, %, headcount, volumes. Example: “Cut onboarding time 30% for 120 hires.”",
  });

  const hasEdu = (cv.education || []).some((e) => (e.degree || e.school || "").trim());
  checks.push({
    id: "education",
    label: "Education section",
    pass: hasEdu,
    weight: 8,
    tip: "Include degree, institution, and year. Many ATS filters require an education block.",
  });

  const headlineOk = (cv.headline || "").trim().length >= 8;
  checks.push({
    id: "headline",
    label: "Target role / headline",
    pass: headlineOk,
    weight: 8,
    tip: "Use a clear target title (e.g. “Human Resources Manager | 15+ Years Healthcare”).",
  });

  const longEnough =
    summaryLen +
      (cv.experience || []).reduce(
        (n, e) =>
          n +
          (e.scope || "").length +
          (e.achievements || []).join(" ").length +
          (e.sections || []).reduce((m, s) => m + (s.bullets || []).join(" ").length, 0),
        0,
      ) >
    400;
  checks.push({
    id: "depth",
    label: "Enough content for parsing",
    pass: longEnough,
    weight: 6,
    tip: "Expand roles with 3–6 bullets each describing actions and results.",
  });

  const totalWeight = checks.reduce((s, c) => s + c.weight, 0) || 1;
  const earned = checks.reduce((s, c) => s + (c.pass ? c.weight : 0), 0);
  const score = Math.round((earned / totalWeight) * 100);

  let grade: AtsReport["grade"] = "F";
  if (score >= 90) grade = "A";
  else if (score >= 78) grade = "B";
  else if (score >= 65) grade = "C";
  else if (score >= 50) grade = "D";

  const failed = checks.filter((c) => !c.pass);
  const nextSteps = failed.slice(0, 5).map((c) => c.tip);
  if (!nextSteps.length) {
    nextSteps.push(
      "Structure looks ATS-friendly. Paste a job description to align keywords for a specific role.",
    );
  }

  const keywordHints = unique([
    ...tokens(cv.headline || ""),
    ...tokens(cv.skillsProfile || ""),
    ...(cv.skills || []).flatMap((s) => tokens(s)),
  ]).slice(0, 18);

  let summary = `ATS readiness ${score}/100 (grade ${grade}).`;
  if (score >= 85) summary += " Structure is strong for most applicant tracking systems.";
  else if (score >= 65) summary += " Fix flagged items so parsers can extract your experience cleanly.";
  else summary += " Complete contact, skills, dated roles, and metrics before applying at scale.";

  return { score, grade, summary, checks, keywordHints, nextSteps };
}
