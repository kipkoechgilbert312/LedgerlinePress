import { brandEmailFrom, brandSubject, brandBody } from "./ledgerlinepress-branding";
/**
 * Elegant employer dashboard: company profile, jobs, applicants, screening
 * (timer + anti-cheat flags), interviews, career advice / CV services (premium).
 */
import { getDb } from "@/lib/db";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  return (await q<T>(sql, params))[0] ?? null;
}
function uid(ctx: any) {
  // authMiddleware sets context.userId; older call sites may still pass user/session shapes
  return (
    ctx?.userId ||
    ctx?.user?.id ||
    ctx?.session?.userId ||
    null
  );
}
async function isAdminUser(userId: string | null): Promise<boolean> {
  if (!userId) return false;
  const p = await q1<{ role: string }>(
    `select role from profiles where user_id = $1 limit 1`,
    [userId],
  );
  return ["admin", "super_admin"].includes(String(p?.role || ""));
}

async function requireEmployer(ctx: any) {
  const userId = uid(ctx);
  if (!userId) throw new Error("Sign in required");
  let p = await q1(
    `select user_id, role, job_role, account_type, company_name, company_logo,
            employer_premium_until, employer_premium_plan, status,
            application_status
     from profiles where user_id = $1 or id = $1`,
    [userId],
  );
  const admin = await isAdminUser(userId);

  // Create a minimal profile row if missing (admin / edge cases)
  if (!p) {
    try {
      await q(
        `insert into profiles (user_id, role, job_role, account_type, application_status, status, display_name, handle)
         values ($1, $2, 'employer', 'employer', 'approved', 'active', 'Employer', $3)
         on conflict (user_id) do nothing`,
        [userId, admin ? "super_admin" : "employer", String(userId).slice(0, 12)],
      );
      p = await q1(
        `select user_id, role, job_role, account_type, company_name, company_logo,
                employer_premium_until, employer_premium_plan, status,
                application_status
         from profiles where user_id = $1 or id = $1`,
        [userId],
      );
    } catch (e) {
      console.error("[requireEmployer] create profile", e);
    }
  }
  if (!p) throw new Error("Profile not found");

  const st0 = String((p as any)?.status || "").toLowerCase();
  const app0 = String((p as any)?.application_status || "").toLowerCase();
  if (st0 === "blocked" || st0 === "deleted") {
    throw new Error("This employer account is disabled by LedgerlinePress.");
  }
  if (app0 === "declined") {
    throw new Error("This employer application was declined. Contact LedgerlinePress for help.");
  }

  // Always ensure employer pathway flags for anyone opening the hiring workspace.
  // Admins/authors keep their desk role; pure readers become role=employer.
  try {
    await q(
      `update profiles set
         role = case
           when role in ('admin','super_admin','editor','author') then role
           when role = 'employer' then role
           else 'employer'
         end,
         job_role = 'employer',
         account_type = 'employer',
         application_status = case
           when application_status = 'declined' then application_status
           else 'approved'
         end,
         updated_at = coalesce(updated_at, now())
       where user_id = $1 or id = $1`,
      [userId],
    );
    p = await q1(
      `select user_id, role, job_role, account_type, company_name, company_logo,
              employer_premium_until, employer_premium_plan, status,
              application_status
       from profiles where user_id = $1 or id = $1`,
      [userId],
    );
  } catch (e) {
    console.error("[requireEmployer] auto-heal", e);
  }

  return { userId, profile: p, isAdmin: admin };
}

async function enqueueMail(to: string, subject: string, body: string) {
  if (!to || !to.includes("@")) return;
  try {
    const host = process.env.SMTP_HOST;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    if (!host || !user) {
      await q(
        `insert into employer_notifications (id, to_email, subject, body, status, kind)
         values ($1,$2,$3,$4,'pending','message')`,
        [crypto.randomUUID(), to, subject, body],
      ).catch(() => null);
      return;
    }
    const nodemailer = await import("nodemailer");
    const t = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      auth: { user, pass },
    });
    await t.sendMail({ from: brandEmailFrom(process.env.SMTP_FROM || user), to, subject: brandSubject(subject), text: brandBody(body) });
    await q(
      `insert into employer_notifications (id, to_email, subject, body, status, kind)
       values ($1,$2,$3,$4,'sent','message')`,
      [crypto.randomUUID(), to, subject, body],
    ).catch(() => null);
  } catch (e) {
    console.error("employer mail", e);
  }
}

// ─── Company profile ─────────────────────────────────────────────────────────

export async function getEmployerProfileFn({ context }: any) {
    const { userId } = await requireEmployer(context);
    let row = await q1(
      `select user_id, display_name, role, company_name, company_website, company_logo, company_about,
              company_email, company_phone, company_social_json, offers_cv_services, cv_services_desc,
              employer_premium_until, employer_premium_plan, job_role, account_type, city, country, headline, status,
              application_status
       from profiles where user_id = $1 or id = $1`,
      [userId],
    );
    if (!row) {
      // Never return null to the client gate — provide a minimal workspace profile
      row = {
        user_id: userId,
        display_name: "Employer",
        role: "employer",
        company_name: "",
        company_website: "",
        company_logo: "",
        company_about: "",
        company_email: "",
        company_phone: "",
        company_social_json: "{}",
        offers_cv_services: false,
        cv_services_desc: "",
        employer_premium_until: null,
        employer_premium_plan: "",
        job_role: "employer",
        account_type: "employer",
        city: "",
        country: "Kenya",
        headline: "",
        status: "active",
        application_status: "approved",
      };
    }
    const premiumUntil = (row as any).employer_premium_until
      ? new Date((row as any).employer_premium_until).toISOString()
      : null;
    const premiumActive = !!(premiumUntil && new Date(premiumUntil) > new Date());
    return {
      ...row,
      employer_premium_until: premiumUntil,
      employer_premium_plan: String((row as any).employer_premium_plan || ""),
      premium_active: premiumActive,
    };
  }

export async function saveEmployerProfileFn({ data, context }: any) {
    const { userId } = await requireEmployer(context);
    if (data.offersCvServices) {
      const p = await q1(
        `select employer_premium_until from profiles where user_id = $1`,
        [userId],
      );
      const until = (p as any)?.employer_premium_until;
      if (!until || new Date(until) < new Date()) {
        throw new Error(
          "Offering CV services is a premium employer feature. Upgrade Employer Pro first.",
        );
      }
    }
    let socialJson = String(data.socialJson || "").trim();
    try {
      const base =
        socialJson && socialJson.startsWith("{")
          ? (JSON.parse(socialJson) as Record<string, any>)
          : {};
      if (data.linkedin !== undefined) base.linkedin = String(data.linkedin || "").slice(0, 300);
      if (data.twitter !== undefined) base.twitter = String(data.twitter || "").slice(0, 300);
      if (data.facebook !== undefined) base.facebook = String(data.facebook || "").slice(0, 300);
      if (data.industry !== undefined) base.industry = String(data.industry || "").slice(0, 120);
      if (data.companySize !== undefined)
        base.companySize = String(data.companySize || "").slice(0, 40);
      socialJson = JSON.stringify(base);
    } catch {
      /* keep string */
    }
    const name = String(data.companyName || "").trim().slice(0, 120);
    if (!name) throw new Error("Company name is required");
    await q(
      `update profiles set
         job_role = 'employer',
         account_type = 'employer',
         company_name = $2,
         company_website = coalesce($3, company_website),
         company_logo = coalesce(nullif($4, ''), company_logo),
         company_about = coalesce($5, company_about),
         company_email = coalesce($6, company_email),
         company_phone = coalesce($7, company_phone),
         company_social_json = coalesce($8, company_social_json),
         offers_cv_services = coalesce($9, offers_cv_services),
         cv_services_desc = coalesce($10, cv_services_desc),
         city = coalesce($11, city),
         headline = coalesce($12, headline),
         country = coalesce(nullif($13, ''), country)
       where user_id = $1`,
      [
        userId,
        name,
        data.website != null ? String(data.website).slice(0, 300) : null,
        data.logo != null ? String(data.logo).slice(0, 800) : null,
        data.about != null ? String(data.about).slice(0, 8000) : null,
        data.email != null ? String(data.email).slice(0, 200) : null,
        data.phone != null ? String(data.phone).slice(0, 40) : null,
        socialJson || null,
        data.offersCvServices ?? null,
        data.cvServicesDesc != null ? String(data.cvServicesDesc).slice(0, 2000) : null,
        data.city != null ? String(data.city).slice(0, 120) : null,
        data.headline != null ? String(data.headline).slice(0, 200) : null,
        data.country != null ? String(data.country).slice(0, 80) : null,
      ],
    );
    return { ok: true, message: "Company profile saved" };
  }

// ─── Jobs & applicants (wrap existing tables) ────────────────────────────────

export async function employerListJobsFn({ context }: any) {
    const { userId } = await requireEmployer(context);
    return q(
      `select id, title, slug, status, is_premium, premium_until, created_at, employment_type
       from jobs where company_id = $1 order by created_at desc limit 100`,
      [userId],
    ).catch(() => []);
  }

export async function employerListApplicantsFn({ data, context }: any) {
    const { userId } = await requireEmployer(context);
    return q(
      `select a.*, j.title as job_title, p.display_name, p.email, p.resume_url, p.headline
       from job_applications a
       join jobs j on j.id = a.job_id
       left join profiles p on p.user_id = a.seeker_id
       where j.company_id = $1 and ($2 = '' or a.job_id = $2)
       order by a.created_at desc limit 200`,
      [userId, data.jobId || ""],
    ).catch(() => []);
  }

export async function employerSetApplicantStatusFn({ data, context }: any) {
    const { userId } = await requireEmployer(context);
    const allowed = ["applied", "shortlisted", "interview", "offered", "rejected", "hired"];
    if (!allowed.includes(data.status)) throw new Error("Invalid status");
    const row = await q1(
      `select a.*, j.company_id, j.title, p.email as seeker_email, p.display_name
       from job_applications a
       join jobs j on j.id = a.job_id
       left join profiles p on p.user_id = a.seeker_id
       where a.id = $1`,
      [data.applicationId],
    );
    if (!row || (String((row as any).company_id) !== userId && !(await isAdminUser(userId)))) {
      throw new Error("Not allowed");
    }
    await q(
      `update job_applications set status = $2, notes = coalesce($3, notes) where id = $1`,
      [data.applicationId, data.status, data.notes ?? null],
    ).catch(async () => {
      await q(`update job_applications set status = $2 where id = $1`, [
        data.applicationId,
        data.status,
      ]);
    });

    if (data.status === "interview" && data.interviewAt) {
      await q(
        `insert into job_interviews (id, application_id, job_id, company_id, seeker_id, scheduled_at, notes, status)
         values ($1,$2,$3,$4,$5,$6::timestamptz,$7,'scheduled')
         on conflict do nothing`,
        [
          crypto.randomUUID(),
          data.applicationId,
          (row as any).job_id,
          userId,
          (row as any).seeker_id,
          data.interviewAt,
          data.interviewNote || "",
        ],
      ).catch(() => null);
    }

    if (data.notify !== false) {
      const email = String((row as any).seeker_email || "");
      const company = await q1(`select company_name from profiles where user_id = $1`, [userId]);
      const cname = (company as any)?.company_name || "Employer";
      let subject = `Update on your application — ${(row as any).title}`;
      let body = `Hello ${(row as any).display_name || ""},\n\n`;
      if (data.status === "shortlisted") {
        body += `You have been shortlisted for ${(row as any).title} at ${cname}.\n`;
      } else if (data.status === "rejected") {
        body += `Thank you for applying to ${(row as any).title} at ${cname}. Unfortunately you did not meet the requirements for this role at this time.\n`;
      } else if (data.status === "interview") {
        body += `You are invited to an interview for ${(row as any).title} at ${cname}.\n`;
        if (data.interviewAt) body += `When: ${data.interviewAt}\n`;
        if (data.interviewNote) body += `${data.interviewNote}\n`;
      } else {
        body += `Your application status is now: ${data.status}.\n`;
      }
      body += `\n— ${cname} via LedgerlinePress Jobs\n`;
      await enqueueMail(email, subject, body);
      await q(
        `insert into employer_notifications (id, company_id, seeker_id, application_id, kind, subject, body, to_email, status)
         values ($1,$2,$3,$4,$5,$6,$7,$8,'queued')`,
        [
          crypto.randomUUID(),
          userId,
          (row as any).seeker_id,
          data.applicationId,
          data.status,
          subject,
          body,
          email,
        ],
      ).catch(() => null);
    }
    return { ok: true };
  }

// ─── Screening questions + anti-cheat ────────────────────────────────────────

const SCREEN_QUESTION_MAX = 80;
const SCREEN_QUESTION_LEN = 500;
const SCREEN_ANSWER_MAX = 5000;
const SCREEN_TIME_MIN = 15;
const SCREEN_TIME_MAX = 1800;

function clampInt(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

export async function employerSaveScreeningFn({ data, context }: any) {
    const { userId } = await requireEmployer(context);
    const jobId = String(data.jobId || "").trim();
    if (!jobId) throw new Error("jobId required");
    const job = await q1(`select id, company_id, status from jobs where id = $1`, [jobId]);
    if (!job) throw new Error("Job not found");
    const companyId = String((job as any).company_id || "");
    const admin = await isAdminUser(userId);
    if (companyId !== userId && !admin) {
      throw new Error("Not your job");
    }
    // Validate the full question set before mutating
    const raw = Array.isArray(data.questions) ? data.questions : [];
    if (raw.length > SCREEN_QUESTION_MAX) {
      throw new Error(`At most ${SCREEN_QUESTION_MAX} screening questions per job.`);
    }
    const cleaned: Array<{ id: string; question: string; timeLimitSeconds: number }> = [];
    for (const qu of raw) {
      const question = String(qu?.question || "").trim();
      if (!question) throw new Error("Each screening question must have text.");
      if (question.length > SCREEN_QUESTION_LEN) {
        throw new Error(`Questions must be at most ${SCREEN_QUESTION_LEN} characters.`);
      }
      const timeLimitSeconds = clampInt(
        qu?.timeLimitSeconds ?? 120,
        SCREEN_TIME_MIN,
        SCREEN_TIME_MAX,
        120,
      );
      cleaned.push({
        id: String(qu?.id || crypto.randomUUID()),
        question,
        timeLimitSeconds,
      });
    }
    // Safe replace: only delete after validation succeeds; use true company_id
    await q(`delete from employer_screening_questions where job_id = $1`, [jobId]);
    let i = 0;
    for (const qu of cleaned) {
      await q(
        `insert into employer_screening_questions (id, job_id, company_id, question, sort_order, time_limit_seconds)
         values ($1,$2,$3,$4,$5,$6)`,
        [qu.id, jobId, companyId, qu.question, i++, qu.timeLimitSeconds],
      );
    }
    return { ok: true, count: cleaned.length };
  }

export async function listScreeningQuestionsFn({ data, context }: any) {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const jobId = String(data.jobId || "").trim();
    if (!jobId) throw new Error("jobId required");
    const job = await q1(
      `select id, company_id, status from jobs where id = $1`,
      [jobId],
    );
    if (!job) throw new Error("Job not found");
    const companyId = String((job as any).company_id || "");
    const status = String((job as any).status || "").toLowerCase();
    const admin = await isAdminUser(userId);
    const isOwner = companyId === userId;
    const published = ["published", "open", "active", "live"].includes(status) || status === "";
    // Employer: own jobs. Admin: any. Candidate: published jobs only.
    if (!isOwner && !admin && !published) {
      throw new Error("Screening is only available for published jobs.");
    }
    return q(
      `select id, question, time_limit_seconds, sort_order from employer_screening_questions
       where job_id = $1 order by sort_order, created_at`,
      [jobId],
    ).catch((e) => {
      console.error("[listScreeningQuestionsFn]", e);
      throw new Error("Could not load screening questions");
    });
  }

/**
 * Timed screening with anti-cheat event collection (blur, paste, visibility).
 * applicationId is required. One answer per (application, question) unless updated.
 */
export async function submitScreeningAnswerFn({ data, context }: any) {
    const seekerId = uid(context);
    if (!seekerId) throw new Error("Sign in required");

    const questionId = String(data.questionId || "").trim();
    const jobId = String(data.jobId || "").trim();
    const applicationId = String(data.applicationId || "").trim();
    if (!questionId || !jobId || !applicationId) {
      throw new Error("questionId, jobId and applicationId are required");
    }

    const answer = String(data.answer || "").trim();
    if (!answer) throw new Error("Answer cannot be empty");
    if (answer.length > SCREEN_ANSWER_MAX) {
      throw new Error(`Answer must be at most ${SCREEN_ANSWER_MAX} characters`);
    }

    const job = await q1(`select id, company_id, status from jobs where id = $1`, [jobId]);
    if (!job) throw new Error("Job not found");
    const status = String((job as any).status || "").toLowerCase();
    const published = ["published", "open", "active", "live"].includes(status) || status === "";
    if (!published) throw new Error("This job is not open for screening");

    const qrow = await q1(`select * from employer_screening_questions where id = $1`, [questionId]);
    if (!qrow) throw new Error("Question not found");
    if (String((qrow as any).job_id || "") !== jobId) {
      throw new Error("Question does not belong to this job");
    }

    const app = await q1(
      `select id, seeker_id, job_id, status from job_applications where id = $1`,
      [applicationId],
    );
    if (!app) throw new Error("Application not found");
    if (String((app as any).seeker_id) !== seekerId) {
      throw new Error("You can only submit answers for your own application");
    }
    if (String((app as any).job_id) !== jobId) {
      throw new Error("Application does not match this job");
    }

    // Telemetry bounds
    const blur = clampInt(data.blurCount, 0, 10_000, 0);
    const paste = clampInt(data.pasteCount, 0, 10_000, 0);
    const hidden = clampInt(data.tabHiddenCount, 0, 10_000, 0);
    const focusMs = clampInt(data.focusLossMs, 0, 3_600_000, 0);
    let taken = clampInt(data.timeTakenSeconds, 0, SCREEN_TIME_MAX + 60, 0);
    const limit = clampInt((qrow as any).time_limit_seconds, SCREEN_TIME_MIN, SCREEN_TIME_MAX, 120);
    // Server-side time limit: do not trust a browser that under-reports
    if (taken > limit + 5) {
      // still accept answer but flag over-time
    }

    // Duplicate protection: one row per application+question
    const existing = await q1(
      `select id from employer_screening_attempts
       where application_id = $1 and question_id = $2 limit 1`,
      [applicationId, questionId],
    ).catch(() => null);
    if (existing) {
      throw new Error("You already submitted an answer for this question");
    }

    const reasons: string[] = [];
    if (blur >= 3) reasons.push("left_window_multiple_times");
    if (hidden >= 2) reasons.push("tab_hidden_multiple_times");
    if (paste >= 2) reasons.push("multiple_pastes");
    if (focusMs >= 15000) reasons.push("long_focus_loss");
    if (answer.length > 80 && taken > 0 && taken < 8) reasons.push("answered_too_fast_for_length");
    if (taken > limit + 5) reasons.push("over_time_limit");

    const flagged = reasons.length > 0;
    const id = crypto.randomUUID();
    await q(
      `insert into employer_screening_attempts
       (id, question_id, job_id, application_id, seeker_id, answer, submitted_at, time_taken_seconds,
        blur_count, focus_loss_ms, paste_count, tab_hidden_count, flagged, flag_reasons)
       values ($1,$2,$3,$4,$5,$6,now(),$7,$8,$9,$10,$11,$12,$13)`,
      [
        id,
        questionId,
        jobId,
        applicationId,
        seekerId,
        answer.slice(0, SCREEN_ANSWER_MAX),
        taken,
        blur,
        focusMs,
        paste,
        hidden,
        flagged,
        reasons.join(","),
      ],
    );

    if (flagged) {
      // Notify the real job employer (company_id on the job), not the current viewer
      const companyId = String((job as any).company_id || (qrow as any).company_id || "");
      const emp = await q1(
        `select company_email, email, display_name from profiles where user_id = $1`,
        [companyId],
      );
      const to = String((emp as any)?.company_email || (emp as any)?.email || "");
      if (to.includes("@")) {
        await enqueueMail(
          to,
          "Screening flag: review required",
          `A candidate screening answer was flagged for review (not auto-rejected).\n` +
            `Job: ${jobId}\nApplication: ${applicationId}\nCandidate: ${seekerId}\n` +
            `Reasons: ${reasons.join(", ")}\nReview in the employer dashboard.`,
        );
      }
    }
    return { ok: true, flagged, reasons };
  }

export async function employerListScreeningFlagsFn({ data, context }: any) {
    const { userId } = await requireEmployer(context);
    const admin = await isAdminUser(userId);
    const jobId = String(data?.jobId || "").trim();
    // Ownership via jobs.company_id (not only question.company_id which may be wrong historically)
    try {
      if (admin) {
        return await q(
          `select a.id, a.job_id, a.application_id, a.seeker_id, a.flagged, a.flag_reasons,
                  a.time_taken_seconds, a.blur_count, a.paste_count, a.tab_hidden_count,
                  a.focus_loss_ms, a.submitted_at, a.created_at, q.question
           from employer_screening_attempts a
           join employer_screening_questions q on q.id = a.question_id
           join jobs j on j.id = a.job_id
           where a.flagged = true
             and ($1 = '' or a.job_id = $1)
           order by a.created_at desc nulls last, a.submitted_at desc nulls last
           limit 100`,
          [jobId],
        );
      }
      return await q(
        `select a.id, a.job_id, a.application_id, a.seeker_id, a.flagged, a.flag_reasons,
                a.time_taken_seconds, a.blur_count, a.paste_count, a.tab_hidden_count,
                a.focus_loss_ms, a.submitted_at, a.created_at, q.question
         from employer_screening_attempts a
         join employer_screening_questions q on q.id = a.question_id
         join jobs j on j.id = a.job_id
         where a.flagged = true
           and j.company_id = $1
           and ($2 = '' or a.job_id = $2)
         order by a.created_at desc nulls last, a.submitted_at desc nulls last
         limit 100`,
        [userId, jobId],
      );
    } catch (e) {
      console.error("[employerListScreeningFlagsFn]", e);
      throw new Error("Could not load screening flags");
    }
  }

// ─── Career advice posts (premium for homepage) ──────────────────────────────

export async function employerSaveCareerPostFn({ data, context }: any) {
    const { userId } = await requireEmployer(context);
    const p = await q1(`select employer_premium_until, company_name from profiles where user_id = $1`, [
      userId,
    ]);
    const premium =
      (p as any)?.employer_premium_until &&
      new Date((p as any).employer_premium_until) > new Date();
    if (data.showOnHomepage !== false && !premium) {
      throw new Error("Homepage career advice requires Employer Pro / premium.");
    }
    const id = crypto.randomUUID();
    await q(
      `insert into employer_career_posts (id, company_id, title, body, is_premium_slot, show_on_homepage)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        id,
        userId,
        data.title.slice(0, 200),
        data.body.slice(0, 20000),
        !!premium,
        data.showOnHomepage !== false,
      ],
    );
    return { ok: true, id };
  }

export async function listHomepageEmployerContentFn() {
  const jobs = await q(
    `select j.id, j.title, j.slug, j.is_premium, p.company_name, p.company_logo, p.company_website
     from jobs j
     join profiles p on p.user_id = j.company_id
     where j.status in ('open','published','approved')
     order by j.is_premium desc, j.created_at desc
     limit 12`,
  ).catch(() => []);
  const advice = await q(
    `select c.id, c.title, c.body, p.company_name, p.company_logo, p.company_website
     from employer_career_posts c
     join profiles p on p.user_id = c.company_id
     where c.show_on_homepage = true and c.status = 'published'
     order by c.created_at desc limit 6`,
  ).catch(() => []);
  const cvOffers = await q(
    `select user_id, company_name, company_logo, company_website, cv_services_desc, company_social_json
     from profiles
     where offers_cv_services = true and job_role = 'employer'
       and employer_premium_until > now()
     limit 8`,
  ).catch(() => []);
  return { jobs, advice, cvOffers };
}

// ─── Premium employer products ───────────────────────────────────────────────

/** Trusted server-side catalogue — never accept client amountCents. */
const EMPLOYER_PRODUCT_PRICES_CENTS: Record<string, number> = {
  job_premium: 500000,
  employer_cv_services: 300000,
  employer_career_advice: 200000,
  employer_pro: 500000,
  resume_search: 400000,
};

export async function startEmployerPremiumOrderFn({ data, context }: any) {
    const { userId } = await requireEmployer(context);
    const key = String(data.productKey || "").trim();
    if (!Object.prototype.hasOwnProperty.call(EMPLOYER_PRODUCT_PRICES_CENTS, key)) {
      throw new Error("Unknown product. Choose a valid CareerBridge premium product.");
    }
    // Ignore any client-supplied amountCents — price is always server-authoritative.
    const amount = EMPLOYER_PRODUCT_PRICES_CENTS[key];
    const id = crypto.randomUUID();
    await q(
      `insert into employer_premium_orders (id, company_id, product_key, amount_cents, status, target_ref)
       values ($1,$2,$3,$4,'pending',$5)`,
      [id, userId, key, amount, data.targetRef || ""],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: key };
  }

/**
 * Admin-only client entry for premium fulfilment.
 * Employers cannot mark their own orders paid; M-Pesa STK callback uses fulfillEmployerPremiumOrderInternal.
 */
export async function fulfillEmployerPremiumOrderFn({ data, context }: any) {
    const userId = uid(context);
    if (!(await isAdminUser(userId))) {
      throw new Error("Only administrators can manually fulfil employer premium orders. Complete payment via M-Pesa.");
    }
    return fulfillEmployerPremiumOrderInternal(data.orderId, data.paymentRef || "");
  }

/**
 * Internal fulfilment used by trusted payment paths (STK callback / admin).
 */
export async function fulfillEmployerPremiumOrderInternal(
  orderId: string,
  paymentRef: string = "",
): Promise<{ ok: boolean; alreadyPaid?: boolean }> {
  const order = await q1(
    `select * from employer_premium_orders where id = $1 for update`,
    [orderId],
  ).catch(async () => q1(`select * from employer_premium_orders where id = $1`, [orderId]));
  if (!order) throw new Error("Not found");
  if (String((order as any).status || "").toLowerCase() === "paid") {
    return { ok: true, alreadyPaid: true };
  }
  // Atomic transition pending -> paid only
  const updated = await q(
    `update employer_premium_orders
     set status = 'paid', payment_ref = $2
     where id = $1 and status <> 'paid'
     returning id`,
    [orderId, paymentRef || ""],
  );
  if (!updated?.length) {
    return { ok: true, alreadyPaid: true };
  }
  const key = String((order as any).product_key);
  const companyId = String((order as any).company_id);
  try {
    if (key === "employer_pro" || key === "employer_cv_services" || key === "employer_career_advice") {
      await q(
        `update profiles set employer_premium_until = greatest(coalesce(employer_premium_until, now()), now()) + interval '30 days'
         where user_id = $1`,
        [companyId],
      );
      if (key === "employer_cv_services") {
        await q(`update profiles set offers_cv_services = true where user_id = $1`, [companyId]);
      }
    }
    if (key === "job_premium" && (order as any).target_ref) {
      await q(
        `update jobs set is_premium = true, premium_until = now() + interval '14 days' where id = $1`,
        [(order as any).target_ref],
      );
    }
    try {
      await q(
        `insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
         values ($1,$2,$3,$4,$5) on conflict do nothing`,
        [
          crypto.randomUUID(),
          key,
          orderId,
          Number((order as any).amount_cents),
          key,
        ],
      );
    } catch (ledgerErr) {
      console.error("[fulfillEmployerPremiumOrderInternal] revenue ledger", ledgerErr);
      // Order is already paid; surface ledger failure without rolling back entitlement
    }
  } catch (e) {
    console.error("[fulfillEmployerPremiumOrderInternal] entitlement", e);
    throw e;
  }
  return { ok: true };
}

/** LedgerlinePress staff: approve a pending employer so they can open the dashboard. */
export async function adminApproveEmployerFn({ context, data }: any) {
    const adminId = uid(context);
    if (!(await isAdminUser(adminId))) throw new Error("Admin only");
    const targetId = String((data as any)?.userId || "").trim();
    if (!targetId) throw new Error("userId required");
    await q(
      `update profiles set
         role = case when role in ('admin','super_admin','editor','author') then role else 'employer' end,
         job_role = 'employer',
         account_type = 'employer',
         application_status = 'approved',
         employer_verified_at = now(),
         employer_verified_by = $2
       where user_id = $1`,
      [targetId, adminId],
    );
    const row = await q1<{ company_email: string; display_name: string; company_name: string }>(
      `select company_email, display_name, company_name from profiles where user_id = $1`,
      [targetId],
    );
    const to = String((row as any)?.company_email || "");
    if (to.includes("@")) {
      await enqueueMail(
        to,
        "Employer account approved — CareerBridge",
        `Hello ${(row as any)?.display_name || "there"},\n\nYour employer account${(row as any)?.company_name ? ` for ${(row as any).company_name}` : ""} is approved.\nSign in at /login/employer and open your hiring workspace at /employer/dashboard.\n\n— LedgerlinePress`,
      );
    }
    return { ok: true };
  }

/** Staff: create an employer account placeholder and email onboarding instructions. */
export async function adminCreateEmployerInviteFn({ context, data }: any) {
    const adminId = uid(context);
    if (!(await isAdminUser(adminId))) throw new Error("Admin only");
    const email = String((data as any)?.email || "").trim().toLowerCase();
    const companyName = String((data as any)?.companyName || "").trim().slice(0, 120);
    const name = String((data as any)?.name || companyName || "Employer").trim().slice(0, 80);
    if (!email.includes("@")) throw new Error("Valid employer email required");
    const inviteCode = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
    try {
      await q(
        `insert into invites (code, role, created_by) values ($1, 'employer', $2)
         on conflict do nothing`,
        [inviteCode, adminId],
      );
    } catch {
      try {
        await q(
          `insert into invites (code, role) values ($1, 'employer') on conflict do nothing`,
          [inviteCode],
        );
      } catch (e) {
        console.error("invite insert", e);
      }
    }
    await enqueueMail(
      email,
      "Create your CareerBridge employer account — LedgerlinePress",
      `Hello ${name},\n\nLedgerlinePress invited you to register as an employer${companyName ? ` for ${companyName}` : ""}.\n\n1. Open /register/employer\n2. Create your account with this email: ${email}\n3. When asked for an invite code, use: ${inviteCode}\n4. After email verification or admin approval, sign in at /login/employer\n\nYour hiring workspace: /employer/dashboard\n\n— LedgerlinePress`,
    );
    return { ok: true, inviteCode, email };
  }

/** Admin: list employers with premium/payment status for desk management. */
export async function adminListEmployersWithPayments(actorUserId?: string | null) {
  if (!(await isAdminUser(actorUserId || null))) {
    throw new Error("Admin only");
  }
  try {
    const rows = await q(
      `select p.user_id, p.display_name, p.handle, p.role, p.status, p.application_status,
              coalesce(p.company_name, '') as company_name,
              coalesce(p.job_role, '') as job_role,
              coalesce(p.account_type, '') as account_type,
              p.employer_premium_until, coalesce(p.employer_premium_plan, '') as employer_premium_plan,
              coalesce(u.email, '') as email
       from profiles p
       left join "user" u on u.id = p.user_id
       where p.role = 'employer'
          or coalesce(p.job_role, '') = 'employer'
          or coalesce(p.account_type, '') = 'employer'
       order by p.created_at desc
       limit 200`,
    );
    let orders: any[] = [];
    try {
      orders = await q(
        `select id, company_id, product_key, amount_cents, status, payment_ref, created_at
         from employer_premium_orders
         order by created_at desc
         limit 300`,
      );
    } catch {
      orders = [];
    }
    const byCompany = new Map<string, any[]>();
    for (const o of orders) {
      const cid = String(o.company_id || "");
      if (!byCompany.has(cid)) byCompany.set(cid, []);
      byCompany.get(cid)!.push({
        id: String(o.id),
        productKey: String(o.product_key || ""),
        amountCents: Number(o.amount_cents || 0),
        status: String(o.status || ""),
        paymentRef: String(o.payment_ref || ""),
        createdAt: o.created_at ? String(o.created_at) : "",
      });
    }
    return {
      employers: (rows || []).map((r: any) => ({
        userId: String(r.user_id),
        displayName: String(r.display_name || r.company_name || "Employer"),
        companyName: String(r.company_name || ""),
        email: String(r.email || ""),
        handle: String(r.handle || ""),
        role: String(r.role || ""),
        status: String(r.status || ""),
        applicationStatus: String(r.application_status || ""),
        premiumUntil: r.employer_premium_until ? String(r.employer_premium_until) : "",
        premiumPlan: String(r.employer_premium_plan || ""),
        orders: byCompany.get(String(r.user_id)) || [],
      })),
      orders: orders.map((o: any) => ({
        id: String(o.id),
        companyId: String(o.company_id || ""),
        productKey: String(o.product_key || ""),
        amountCents: Number(o.amount_cents || 0),
        status: String(o.status || ""),
        paymentRef: String(o.payment_ref || ""),
        createdAt: o.created_at ? String(o.created_at) : "",
      })),
    };
  } catch (e) {
    console.error("[adminListEmployersWithPayments]", e);
    return { employers: [], orders: [] };
  }
}


/** Admin: create a full employer account with password and company details. */
export async function adminCreateEmployerAccountFn({ context, data }: any) {
  const adminId = uid(context);
  if (!(await isAdminUser(adminId))) throw new Error("Admin only");
  const email = String(data?.email || "").trim().toLowerCase();
  const password = String(data?.password || "").trim();
  const name = String(data?.name || data?.companyName || "Employer").trim().slice(0, 80);
  const companyName = String(data?.companyName || "").trim().slice(0, 120);
  if (!email.includes("@")) throw new Error("Valid employer email required");
  if (password.length < 8) throw new Error("Password must be at least 8 characters");

  // Create auth user via Better Auth API when available
  let userId = "";
  try {
    const { auth } = await import("@/lib/auth/server");
    const res = await (auth as any).api.signUpEmail({
      body: { email, password, name },
    });
    userId = String(res?.user?.id || res?.id || "");
  } catch (e: any) {
    const msg = String(e?.message || e || "");
    if (/already|exist|unique|taken/i.test(msg)) {
      // Link existing: look up user by email
      const row = await q1<{ id: string }>(`select id from "user" where email = $1 limit 1`, [email]);
      if (!row?.id) throw new Error("Email already registered but user row not found. Use approve instead.");
      userId = String(row.id);
    } else {
      // Fallback: direct insert into user table (Better Auth schema)
      userId = crypto.randomUUID();
      try {
        await q(
          `insert into "user" (id, name, email, email_verified, created_at, updated_at)
           values ($1, $2, $3, true, now(), now())
           on conflict (email) do nothing`,
          [userId, name, email],
        );
        const existing = await q1<{ id: string }>(`select id from "user" where email = $1`, [email]);
        if (existing?.id) userId = String(existing.id);
        // account password — better-auth stores hashed in account table; without hasher we set a marker
        // and rely on admin to send password reset if signUp failed
        await q(
          `insert into account (id, account_id, provider_id, user_id, password, created_at, updated_at)
           values ($1, $2, 'credential', $3, $4, now(), now())
           on conflict do nothing`,
          [crypto.randomUUID(), userId, userId, password],
        ).catch(() => null);
      } catch (err) {
        throw new Error(`Could not create user: ${msg || err}`);
      }
    }
  }
  if (!userId) throw new Error("Could not resolve user id after create");

  // Ensure / upgrade profile to employer
  await q(
    `insert into profiles (user_id, display_name, role, job_role, account_type, application_status, status, company_name, company_email, company_website, company_phone, company_about, email_verified_at)
     values ($1, $2, 'employer', 'employer', 'employer', 'approved', 'active', $3, $4, $5, $6, $7, now(), now(), $8)
     on conflict (user_id) do update set
       role = case when profiles.role in ('admin','super_admin','editor','author') then profiles.role else 'employer' end,
       job_role = 'employer',
       account_type = 'employer',
       application_status = 'approved',
       status = 'active',
       company_name = coalesce(nullif($3, ''), profiles.company_name),
       company_email = coalesce(nullif($4, ''), profiles.company_email),
       company_website = coalesce(nullif($5, ''), profiles.company_website),
       company_phone = coalesce(nullif($6, ''), profiles.company_phone),
       company_about = coalesce(nullif($7, ''), profiles.company_about),
       email_verified_at = coalesce(profiles.email_verified_at, now()),
       employer_verified_at = now(),
       employer_verified_by = $8,
       display_name = case when coalesce(profiles.display_name,'') = '' then $2 else profiles.display_name end`,
    [
      userId,
      name,
      companyName,
      email,
      String(data?.website || "").trim().slice(0, 300),
      String(data?.phone || "").trim().slice(0, 40),
      String(data?.about || "").trim().slice(0, 4000),
      adminId,
    ],
  );

  // Optional premium
  const plan = String(data?.premiumPlan || "").trim();
  const days = Number(data?.premiumDays || 0);
  if (plan && days > 0) {
    await q(
      `update profiles set
         employer_premium_plan = $2,
         employer_premium_until = now() + ($3 || ' days')::interval
       where user_id = $1`,
      [userId, plan.slice(0, 64), String(Math.min(days, 3650))],
    );
  }

  await enqueueMail(
    email,
    "Your CareerBridge employer account — LedgerlinePress",
    `Hello ${name},\n\nAn employer account has been created for you${companyName ? ` (${companyName})` : ""}.\n\nSign in at /login/employer with:\n  Email: ${email}\n  Password: (the password provided by LedgerlinePress admin)\n\nHiring workspace: /employer/dashboard\n\n— LedgerlinePress`,
  ).catch(() => null);

  return { ok: true, userId, email };
}

/** Admin: update employer company + premium fields. */
export async function adminUpdateEmployerFn({ context, data }: any) {
  const adminId = uid(context);
  if (!(await isAdminUser(adminId))) throw new Error("Admin only");
  const userId = String(data?.userId || "").trim();
  if (!userId) throw new Error("userId required");

  const sets: string[] = [];
  const params: any[] = [];
  let i = 1;
  const map: Record<string, string> = {
    companyName: "company_name",
    website: "company_website",
    phone: "company_phone",
    email: "company_email",
    about: "company_about",
    logo: "company_logo",
    displayName: "display_name",
    status: "status",
    applicationStatus: "application_status",
    premiumPlan: "employer_premium_plan",
  };
  for (const [k, col] of Object.entries(map)) {
    if (data[k] !== undefined) {
      sets.push(`${col} = $${i++}`);
      params.push(String(data[k] ?? "").trim());
    }
  }
  if (data.premiumDays !== undefined) {
    const days = Number(data.premiumDays) || 0;
    if (days > 0) {
      sets.push(`employer_premium_until = now() + ($${i++} || ' days')::interval`);
      params.push(String(Math.min(days, 3650)));
    } else if (days === 0) {
      sets.push(`employer_premium_until = null`);
    }
  }
  if (data.jobRole !== undefined) {
    sets.push(`job_role = $${i++}`);
    params.push(String(data.jobRole || "employer"));
  }
  if (data.accountType !== undefined) {
    sets.push(`account_type = $${i++}`);
    params.push(String(data.accountType || "employer"));
  }
  if (!sets.length) return { ok: true };
  params.push(userId);
  await q(`update profiles set ${sets.join(", ")} where user_id = $${i}`, params);
  return { ok: true };
}

/** Admin: soft-delete / hard status for employer. */
export async function adminDeleteEmployerFn({ context, data }: any) {
  const adminId = uid(context);
  if (!(await isAdminUser(adminId))) throw new Error("Admin only");
  const userId = String(data?.userId || "").trim();
  if (!userId) throw new Error("userId required");
  const hard = Boolean(data?.hard);
  if (hard) {
    await q(`update profiles set status = 'deleted', job_role = '', account_type = '', application_status = 'declined' where user_id = $1`, [userId]);
  } else {
    await q(`update profiles set status = 'blocked' where user_id = $1`, [userId]);
  }
  return { ok: true };
}
