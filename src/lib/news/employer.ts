/**
 * Employer premium dashboard, job expiry, applicant stats, auto shortlist/reject helpers.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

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

export type EmployerPlan = { id: string; label: string; days: number; priceCents: number };

export async function getEmployerJobSettings() {
  const sql = await getSql();
  const rows = await sql`
    select
      employer_premium_enabled, employer_premium_plans,
      job_default_expiry_days, job_near_expiry_days,
      auto_shortlist_enabled, auto_shortlist_min_score, auto_reject_below_score,
      auto_reject_email_enabled, auto_shortlist_email_enabled,
      reject_email_template, shortlist_email_template, currency
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  let plans: EmployerPlan[] = [];
  try {
    plans = JSON.parse(String(r.employer_premium_plans || "[]"));
  } catch {
    plans = [];
  }
  if (!plans.length) {
    plans = [
      { id: "month", label: "1 month", days: 30, priceCents: 500000 },
      { id: "quarter", label: "3 months", days: 90, priceCents: 1200000 },
      { id: "year", label: "12 months", days: 365, priceCents: 4000000 },
    ];
  }
  return {
    premiumEnabled: r.employer_premium_enabled === undefined || r.employer_premium_enabled === null ? true : flag(r.employer_premium_enabled),
    plans,
    defaultExpiryDays: num(r.job_default_expiry_days) || 30,
    nearExpiryDays: num(r.job_near_expiry_days) || 7,
    autoShortlist: r.auto_shortlist_enabled === undefined || r.auto_shortlist_enabled === null ? true : flag(r.auto_shortlist_enabled),
    shortlistMinScore: num(r.auto_shortlist_min_score) || 70,
    rejectBelowScore: num(r.auto_reject_below_score) || 65,
    rejectEmailEnabled: r.auto_reject_email_enabled === undefined || r.auto_reject_email_enabled === null ? true : flag(r.auto_reject_email_enabled),
    shortlistEmailEnabled: r.auto_shortlist_email_enabled === undefined || r.auto_shortlist_email_enabled === null ? true : flag(r.auto_shortlist_email_enabled),
    rejectTemplate: text(r.reject_email_template),
    shortlistTemplate: text(r.shortlist_email_template),
    currency: text(r.currency) || "KES",
  };
}

export async function userHasEmployerPremium(userId: string): Promise<boolean> {
  const sql = await getSql();
  const rows = await sql`
    select employer_premium_until from profiles where user_id = ${userId}
  `;
  const until = rows[0]?.employer_premium_until;
  if (!until) return false;
  return new Date(String(until)).getTime() > Date.now();
}

/** Close jobs past expires_at / deadline. */
export async function expireStaleJobs(): Promise<number> {
  const sql = await getSql();
  const res = await sql`
    update jobs
    set status = 'closed', updated_at = now()
    where status = 'published'
      and (
        (expires_at is not null and expires_at < now())
        or (deadline is not null and deadline < current_date)
      )
    returning id
  `;
  return res.length;
}

export async function listNearExpiryJobs(userId: string | null, isAdmin: boolean) {
  const sql = await getSql();
  const settings = await getEmployerJobSettings();
  const days = settings.nearExpiryDays;
  if (isAdmin) {
    const rows = await sql`
      select j.id, j.title, j.slug, j.expires_at, j.deadline, j.status, j.application_count,
             coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as company_name
      from jobs j
      left join profiles p on p.user_id = j.company_id
      where j.status = 'published'
        and (
          (j.expires_at is not null and j.expires_at <= now() + (${days} || ' days')::interval)
          or (j.deadline is not null and j.deadline <= current_date + ${days})
        )
      order by coalesce(j.expires_at, j.deadline::timestamptz) asc
      limit 50
    `;
    return rows.map(mapNear);
  }
  if (!userId) return [];
  const rows = await sql`
    select j.id, j.title, j.slug, j.expires_at, j.deadline, j.status, j.application_count,
           coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as company_name
    from jobs j
    left join profiles p on p.user_id = j.company_id
    where j.status = 'published'
      and j.company_id = ${userId}
      and (
        (j.expires_at is not null and j.expires_at <= now() + (${days} || ' days')::interval)
        or (j.deadline is not null and j.deadline <= current_date + ${days})
      )
    order by coalesce(j.expires_at, j.deadline::timestamptz) asc
    limit 50
  `;
  return rows.map(mapNear);
}

function mapNear(r: Record<string, any>) {
  return {
    id: text(r.id),
    title: text(r.title),
    slug: text(r.slug),
    expiresAt: r.expires_at ? text(r.expires_at) : null,
    deadline: r.deadline ? text(r.deadline) : null,
    status: text(r.status),
    applicationCount: num(r.application_count),
    companyName: text(r.company_name),
  };
}

export async function employerApplicantStats(userId: string, isAdmin: boolean) {
  const sql = await getSql();
  await expireStaleJobs();
  if (isAdmin) {
    const rows = await sql`
      select
        count(*)::int as total,
        count(*) filter (where status = 'shortlisted' or auto_decision = 'shortlisted')::int as shortlisted,
        count(*) filter (where status = 'rejected' or auto_decision = 'rejected')::int as rejected,
        count(*) filter (where status in ('applied', 'pending'))::int as pending
      from job_applications
    `;
    const near = await listNearExpiryJobs(null, true);
    return { ...(rows[0] as any), nearExpiry: near, premium: true };
  }
  const premium = await userHasEmployerPremium(userId);
  const rows = await sql`
    select
      count(*)::int as total,
      count(*) filter (where a.status = 'shortlisted' or a.auto_decision = 'shortlisted')::int as shortlisted,
      count(*) filter (where a.status = 'rejected' or a.auto_decision = 'rejected')::int as rejected,
      count(*) filter (where a.status in ('applied', 'pending', 'submitted'))::int as pending
    from job_applications a
    join jobs j on j.id = a.job_id
    join profiles p on p.user_id = j.company_id
    where j.company_id = ${userId}
  `;
  const near = premium ? await listNearExpiryJobs(userId, false) : [];
  return {
    total: num(rows[0]?.total),
    shortlisted: num(rows[0]?.shortlisted),
    rejected: num(rows[0]?.rejected),
    pending: num(rows[0]?.pending),
    nearExpiry: near,
    premium,
  };
}

export async function activateEmployerPremium(userId: string, planId: string, paymentRef?: string) {
  const sql = await getSql();
  const settings = await getEmployerJobSettings();
  const plan = settings.plans.find((p) => p.id === planId);
  if (!plan) throw new Error("Unknown plan.");
  const id = crypto.randomUUID();
  const starts = new Date();
  const ends = new Date(starts.getTime() + plan.days * 86400000);
  // extend if already premium
  const existing = await sql`select employer_premium_until from profiles where user_id = ${userId}`;
  let startFrom = starts;
  if (existing[0]?.employer_premium_until) {
    const cur = new Date(String(existing[0].employer_premium_until));
    if (cur.getTime() > Date.now()) startFrom = cur;
  }
  const endsAt = new Date(startFrom.getTime() + plan.days * 86400000);
  await sql`
    insert into employer_premium_orders (
      id, user_id, plan_id, plan_label, days, amount_cents, currency, status, payment_ref, starts_at, ends_at
    ) values (
      ${id}, ${userId}, ${plan.id}, ${plan.label}, ${plan.days}, ${plan.priceCents},
      ${settings.currency}, 'paid', ${paymentRef || ""}, ${starts.toISOString()}, ${endsAt.toISOString()}
    )
  `;
  await sql`
    update profiles set
      employer_premium_until = ${endsAt.toISOString()},
      employer_premium_plan = ${plan.id}
    where user_id = ${userId}
  `;
  return { endsAt: endsAt.toISOString(), plan };
}

/** Apply auto shortlist/reject after match score known. */
export async function applyAutoDecision(input: {
  applicationId: string;
  matchScore: number;
  applicantEmail: string;
  jobTitle: string;
}): Promise<"shortlisted" | "rejected" | "none"> {
  const settings = await getEmployerJobSettings();
  if (!settings.autoShortlist) return "none";
  const sql = await getSql();
  let decision: "shortlisted" | "rejected" | "none" = "none";
  let status = "applied";
  if (input.matchScore >= settings.shortlistMinScore) {
    decision = "shortlisted";
    status = "shortlisted";
  } else if (input.matchScore < settings.rejectBelowScore) {
    decision = "rejected";
    status = "rejected";
  }
  if (decision === "none") return "none";

  await sql`
    update job_applications set
      status = ${status},
      auto_decision = ${decision},
      match_score = ${input.matchScore},
      notified_at = now(),
      updated_at = now()
    where id = ${input.applicationId}
  `;

  // Best-effort email
  try {
    const tpl =
      decision === "shortlisted" ? settings.shortlistTemplate : settings.rejectTemplate;
    const enabled =
      decision === "shortlisted" ? settings.shortlistEmailEnabled : settings.rejectEmailEnabled;
    if (enabled && input.applicantEmail && tpl) {
      const body = tpl.replace(/\{jobTitle\}/g, input.jobTitle);
      const { getTaxSettings } = await import("./tax").catch(() => ({ getTaxSettings: null as any }));
      // reuse SMTP if tax module has settings
      const tax = getTaxSettings ? await getTaxSettings() : null;
      if (tax?.smtpHost && tax?.smtpFromEmail) {
        const nodemailer = await import("nodemailer").catch(() => null);
        if (nodemailer) {
          const sql2 = await getSql();
          const rows = await sql2`select smtp_password, smtp_secure, smtp_user, smtp_port from site_settings where id = 1`;
          const transport = nodemailer.createTransport({
            host: tax.smtpHost,
            port: num(rows[0]?.smtp_port) || 587,
            secure: flag(rows[0]?.smtp_secure),
            auth: tax.smtpUser ? { user: tax.smtpUser, pass: text(rows[0]?.smtp_password) } : undefined,
          });
          await transport.sendMail({
            from: `"${tax.smtpFromName || "Ledgerline Jobs"}" <${tax.smtpFromEmail}>`,
            to: input.applicantEmail,
            subject:
              decision === "shortlisted"
                ? `Shortlisted — ${input.jobTitle}`
                : `Application update — ${input.jobTitle}`,
            text: body,
          });
        }
      }
    }
  } catch (e) {
    console.error("[employer] notify", e);
  }
  return decision;
}

// Server functions
export const employerSettingsFn = createServerFn({ method: "GET" }).handler(async () => {
  const s = await getEmployerJobSettings();
  return s;
});

export const employerStatsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const uid = (context as any).userId as string;
    const rows = await sql`select role from profiles where user_id = ${uid}`;
    const isAdmin = String(rows[0]?.role) === "admin";
    return employerApplicantStats(uid, isAdmin);
  });

export const purchaseEmployerPremiumFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { planId: string; paymentRef?: string }) => input)
  .handler(async ({ context, data }) => {
    // LedgerlinePress can activate; employers activate after payment ref (or free if LedgerlinePress sets 0)
    return activateEmployerPremium((context as any).userId, data.planId, data.paymentRef);
  });

export const expireJobsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
    const n = await expireStaleJobs();
    return { expired: n };
  });
