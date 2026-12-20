/**
 * Job interest flow: CV match, paid-CV gate, cover letters, applications.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { matchCvToJob, analyzeAtsReadiness, type MatchResult, type AtsReport } from "./cv-match";
import type { CvPayload } from "./services";
import { getOrderByToken } from "./services";
import { getServicePaymentConfig } from "./service-payments";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}
function clean(s: string, max: number) {
  return s.trim().replace(/\s+/g, " ").slice(0, max);
}

export async function getJobCvSettings() {
  const sql = await getSql();
  try {
    await sql`alter table site_settings add column if not exists cv_builder_ads_enabled boolean default true`;
  } catch {
    /* column may already exist or table locked */
  }
  let rows: any[] = [];
  try {
    rows = await sql`
      select
        job_cv_popup_enabled, job_cv_popup_text,
        cv_match_apply_min, cv_match_revamp_below, require_paid_cv_to_apply,
        cover_letter_enabled, cover_letter_free, cover_letter_price_cents,
        cv_builder_free, cv_builder_ads_enabled, currency, country_payment_map
      from site_settings where id = 1
    `;
  } catch {
    rows = await sql`
      select
        job_cv_popup_enabled, job_cv_popup_text,
        cv_match_apply_min, cv_match_revamp_below, require_paid_cv_to_apply,
        cover_letter_enabled, cover_letter_free, cover_letter_price_cents,
        cv_builder_free, currency, country_payment_map
      from site_settings where id = 1
    `;
  }
  const r = rows[0] || {};
  let countryMap: Record<string, string[]> = {};
  try {
    countryMap = JSON.parse(String(r.country_payment_map || "{}"));
  } catch { countryMap = {}; }
  return {
    popupEnabled: r.job_cv_popup_enabled === undefined || r.job_cv_popup_enabled === null ? true : flag(r.job_cv_popup_enabled),
    popupText: text(r.job_cv_popup_text) || "Interested in this role? Build or revamp a professional CV on Ledgerline.",
    applyMin: num(r.cv_match_apply_min) || 70,
    revampBelow: num(r.cv_match_revamp_below) || 65,
    requirePaidCv: r.require_paid_cv_to_apply === undefined || r.require_paid_cv_to_apply === null ? true : flag(r.require_paid_cv_to_apply),
    coverEnabled: r.cover_letter_enabled === undefined || r.cover_letter_enabled === null ? true : flag(r.cover_letter_enabled),
    coverFree: flag(r.cover_letter_free),
    coverPriceCents: num(r.cover_letter_price_cents) || 150000,
    cvBuilderFree: flag(r.cv_builder_free),
    /** Ads on /services/cv-builder — admin toggle */
    cvBuilderAdsEnabled:
      r.cv_builder_ads_enabled === undefined || r.cv_builder_ads_enabled === null
        ? true
        : flag(r.cv_builder_ads_enabled),
    currency: text(r.currency) || "KES",
    countryPaymentMap: countryMap,
  };
}

export async function scoreCvAgainstJob(input: {
  jobId: string;
  payload: CvPayload;
}): Promise<MatchResult & { jobTitle: string }> {
  const sql = await getSql();
  const settings = await getJobCvSettings();
  const jobs = await sql`
    select title, description, requirements, category from jobs where id = ${input.jobId} limit 1
  `;
  if (!jobs[0]) throw new Error("Job not found.");
  const match = matchCvToJob(
    input.payload,
    {
      title: text(jobs[0].title),
      description: text(jobs[0].description),
      requirements: text(jobs[0].requirements),
      category: text(jobs[0].category),
    },
    { applyMin: settings.applyMin, revampBelow: settings.revampBelow },
  );
  return { ...match, jobTitle: text(jobs[0].title) };
}

export async function scoreCvTokenAgainstJob(input: {
  jobId: string;
  token: string;
}): Promise<MatchResult & { jobTitle: string; paidCv: boolean; orderId: string }> {
  const order = await getOrderByToken(input.token);
  if (!order) throw new Error("CV order not found. Create and pay for a CV first if required.");
  const paid = ["paid", "in_progress", "delivered"].includes(order.status);
  const match = await scoreCvAgainstJob({
    jobId: input.jobId,
    payload: order.payload as CvPayload,
  });
  return { ...match, paidCv: paid, orderId: order.id };
}

export async function submitJobApplication(input: {
  jobId: string;
  name: string;
  email: string;
  cvToken?: string;
  coverLetterId?: string;
  coverBody?: string;
  userId?: string;
}): Promise<{ id: string; status: string; matchScore: number; message: string }> {
  const sql = await getSql();
  const settings = await getJobCvSettings();
  const jobs = await sql`select id, title, status from jobs where id = ${input.jobId} limit 1`;
  if (!jobs[0] || text(jobs[0].status) !== "published") throw new Error("Job is not open.");

  let paidCv = false;
  let cvOrderId: string | null = null;
  let matchScore = 0;
  let matchDetail: Record<string, any> = {};

  if (input.cvToken) {
    const order = await getOrderByToken(input.cvToken);
    if (!order) throw new Error("CV not found.");
    paidCv = ["paid", "in_progress", "delivered"].includes(order.status);
    cvOrderId = order.id;
    const match = await scoreCvAgainstJob({ jobId: input.jobId, payload: order.payload as CvPayload });
    matchScore = match.score;
    matchDetail = match as unknown as Record<string, any>;
  }

  if (settings.requirePaidCv && !paidCv) {
    throw new Error(
      "A paid premium CV is required to submit an application through Ledgerline. Build and pay for your CV, or download and apply to the employer yourself.",
    );
  }

  let coverId = input.coverLetterId || null;
  if (settings.coverEnabled && input.coverBody && input.coverBody.trim().length > 20) {
    coverId = crypto.randomUUID();
    await sql`
      insert into cover_letters (id, user_id, title, body, target_role, company, paid)
      values (
        ${coverId}, ${input.userId || null},
        ${"Cover — " + text(jobs[0].title)},
        ${clean(input.coverBody, 8000)},
        ${text(jobs[0].title)},
        ${""},
        ${settings.coverFree}
      )
    `;
  }

  const id = crypto.randomUUID();
  // Prefer richer table columns; fall back gracefully
  try {
    await sql`
      insert into job_applications (
        id, job_id, seeker_id, cover_letter, resume_url, resume_text, status, notes, match_score
      ) values (
        ${id}, ${input.jobId}, ${input.userId || "guest"},
        ${clean(input.coverBody || "", 8000)},
        ${""},
        ${JSON.stringify({ name: input.name, email: input.email, cvOrderId, coverId, matchDetail })} ,
        ${"applied"},
        ${clean(input.name, 80) + " <" + clean(input.email, 120).toLowerCase() + ">"},
        ${matchScore}
      )
    `;
  } catch {
    await sql`
      insert into job_applications (
        id, job_id, user_id, applicant_name, applicant_email,
        cv_order_id, cover_letter_id, match_score, match_detail,
        status, paid_cv, submitted_at
      ) values (
        ${id}, ${input.jobId}, ${input.userId || null},
        ${clean(input.name, 80)}, ${clean(input.email, 120).toLowerCase()},
        ${cvOrderId}, ${coverId}, ${matchScore}, ${JSON.stringify(matchDetail)}::jsonb,
        'applied', ${paidCv}, now()
      )
    `;
  }

  await sql`update jobs set application_count = application_count + 1 where id = ${input.jobId}`;

  let decision: string = "none";
  try {
    const { applyAutoDecision } = await import("./employer");
    decision = await applyAutoDecision({
      applicationId: id,
      matchScore,
      applicantEmail: clean(input.email, 120).toLowerCase(),
      jobTitle: text(jobs[0].title),
    });
  } catch (e) {
    console.error("[job-apply] auto decision", e);
  }

  let message = `Application recorded (match ${matchScore}%).`;
  if (decision === "shortlisted") {
    message = `You meet the role requirements and have been shortlisted for ${text(jobs[0].title)}.`;
  } else if (decision === "rejected") {
    message = `Thank you for applying. We decided to proceed with candidates who more closely match the requirements for ${text(jobs[0].title)}.`;
  }

  return {
    id,
    status: decision === "none" ? "applied" : decision,
    matchScore,
    message,
  };
}

export async function methodsForCountry(countryCode: string): Promise<string[]> {
  const settings = await getJobCvSettings();
  const map = settings.countryPaymentMap || {};
  const code = (countryCode || "DEFAULT").toUpperCase();
  return map[code] || map.DEFAULT || ["paypal", "bank"];
}

// Server functions
export const jobCvSettingsFn = createServerFn({ method: "GET" }).handler(async () => getJobCvSettings());

export const matchCvJobFn = createServerFn({ method: "POST" })
  .validator((input: { jobId: string; payload?: CvPayload; token?: string }) => input)
  .handler(async ({ data }) => {
    if (data.token) return scoreCvTokenAgainstJob({ jobId: data.jobId, token: data.token });
    if (data.payload) return scoreCvAgainstJob({ jobId: data.jobId, payload: data.payload });
    throw new Error("Provide CV payload or paid CV token.");
  });

/** Structural ATS readiness for the CV builder (no job required). */
export const analyzeAtsFn = createServerFn({ method: "POST" })
  .validator((input: { payload: CvPayload }) => input)
  .handler(async ({ data }): Promise<AtsReport> => analyzeAtsReadiness(data.payload));

/** Match CV against a pasted job description (external or internal). */
export const matchCvTextFn = createServerFn({ method: "POST" })
  .validator((input: { payload: CvPayload; jobText: string; jobTitle?: string }) => input)
  .handler(async ({ data }) => {
    const settings = await getJobCvSettings();
    const textBody = String(data.jobText || "").slice(0, 20000);
    const match = matchCvToJob(
      data.payload,
      {
        title: String(data.jobTitle || "Target role").slice(0, 200),
        description: textBody,
        requirements: textBody,
        category: "",
      },
      { applyMin: settings.applyMin, revampBelow: settings.revampBelow },
    );
    return { ...match, jobTitle: String(data.jobTitle || "Target role") };
  });

export const submitJobApplicationFn = createServerFn({ method: "POST" })
  .validator((input: {
    jobId: string;
    name: string;
    email: string;
    cvToken?: string;
    coverLetterId?: string;
    coverBody?: string;
  }) => input)
  .handler(async ({ data, context }) =>
    submitJobApplication({ ...data, userId: (context as any)?.userId }),
  );

export const paymentMethodsForCountryFn = createServerFn({ method: "GET" })
  .validator((input: { country?: string }) => input)
  .handler(async ({ data }) => {
    const methods = await methodsForCountry(data.country || "DEFAULT");
    const cfg = await getServicePaymentConfig();
    // Intersect admin service methods with country map
    const allowed = methods.filter((m) => cfg.methods.includes(m as any) || m === "contact");
    return {
      country: (data.country || "DEFAULT").toUpperCase(),
      methods: allowed.length ? allowed : cfg.methods,
      receiving: cfg.receiving,
      contactHint: "If none of these methods work for you, use the Contact page or email the desk to request another option.",
    };
  });

export const saveCoverLetterFn = createServerFn({ method: "POST" })
  .validator((input: { title: string; body: string; targetRole?: string; company?: string }) => input)
  .handler(async ({ data, context }) => {
    const settings = await getJobCvSettings();
    if (!settings.coverEnabled) throw new Error("Cover letters are disabled by LedgerlinePress.");
    const sql = await getSql();
    const id = crypto.randomUUID();
    await sql`
      insert into cover_letters (id, user_id, title, body, target_role, company, paid)
      values (
        ${id}, ${(context as any)?.userId || null},
        ${clean(data.title, 120)}, ${clean(data.body, 8000)},
        ${clean(data.targetRole || "", 120)}, ${clean(data.company || "", 120)},
        ${settings.coverFree}
      )
    `;
    return {
      id,
      paid: settings.coverFree,
      priceCents: settings.coverPriceCents,
      message: settings.coverFree
        ? "Cover letter saved."
        : "Cover letter saved as draft. Complete payment if required before attaching to an application.",
    };
  });
