import { activateAdCampaignPaid } from "@/lib/news/ad-payment-activation";
/**
 * Career applications, staff capabilities, role dashboards, payment verification.
 */
import { getDb } from "@/lib/db";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "role";
}

// ─── Public careers ─────────────────────────────────────────────────────────

export async function listCareerPositionsFn() {
  try {
    const positions = await q(
      `select id, title, slug, department, location, employment_type, summary, status, show_as_ad
       from career_positions where status = 'open' order by sort_order, created_at desc`,
    );
    return { positions };
  } catch {
    return { positions: [] };
  }
}

export async function getCareerPositionFn({ data }: { data: { slug: string } }) {
    const position = await q1(
      `select * from career_positions where slug = $1 and status = 'open'`,
      [data.slug],
    );
    return { position };
}

export async function submitCareerApplicationFn({ data, context }: { data: any; context?: any }) {
    const userId = (context as any)?.userId || "";
    const id = crypto.randomUUID();
    await q(
      `insert into career_applications
       (id, position_id, user_id, full_name, email, phone, city, country, skills,
        qualifications_md, experience_md, cover_md, portfolio_url, cv_url, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'submitted')`,
      [
        id,
        data.positionId || "",
        userId,
        data.fullName,
        data.email,
        data.phone || "",
        data.city || "",
        data.country || "",
        data.skills || "",
        data.qualificationsMd || "",
        data.experienceMd || "",
        data.coverMd || "",
        data.portfolioUrl || "",
        data.cvUrl || "",
      ],
    );
    return {
      ok: true,
      id,
      message: "Application received. Our team will review and contact you by email.",
    };
}

// ─── Admin: positions, hire, capabilities ───────────────────────────────────

export async function adminSaveCareerPositionFn({ data, context }: { data: any; context?: any }) {
    const id = data.id || crypto.randomUUID();
    const slug = slugify(data.title) + (data.id ? "" : "-" + Date.now().toString(36));
    const caps = JSON.stringify(data.capabilities || []);
    if (data.id) {
      await q(
        `update career_positions set title=$2, department=$3, location=$4, employment_type=$5,
         summary=$6, requirements_md=$7, responsibilities_md=$8, role_on_hire=$9,
         capabilities_json=$10, status=$11, show_as_ad=$12, updated_at=now() where id=$1`,
        [
          data.id,
          data.title,
          data.department || "",
          data.location || "",
          data.employmentType || "contract",
          data.summary || "",
          data.requirementsMd || "",
          data.responsibilitiesMd || "",
          data.roleOnHire || "editor",
          caps,
          data.status || "open",
          !!data.showAsAd,
        ],
      );
    } else {
      await q(
        `insert into career_positions
         (id, title, slug, department, location, employment_type, summary, requirements_md,
          responsibilities_md, role_on_hire, capabilities_json, status, show_as_ad)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        [
          id,
          data.title,
          slug,
          data.department || "",
          data.location || "Remote / Kenya",
          data.employmentType || "contract",
          data.summary || "",
          data.requirementsMd || "",
          data.responsibilitiesMd || "",
          data.roleOnHire || "editor",
          caps,
          data.status || "open",
          !!data.showAsAd,
        ],
      );
    }
    return { ok: true, id };
}

export async function adminListCareerApplicationsFn(_args?: { context?: any }) {
    const apps = await q(
      `select a.*, p.title as position_title
       from career_applications a
       left join career_positions p on p.id = a.position_id
       order by a.created_at desc limit 200`,
    );
    return { applications: apps };
}

/** Hire applicant: set profile role + grant capabilities → desk dashboard tabs appear by role */
export async function adminHireApplicantFn({ data, context }: { data: any; context?: any }) {
    const adminId = (context as any)?.userId || "";
    const app = await q1(`select * from career_applications where id = $1`, [data.applicationId]);
    if (!app) throw new Error("Application not found");
    const position = app.position_id
      ? await q1(`select * from career_positions where id = $1`, [app.position_id])
      : null;
    const role = data.role || position?.role_on_hire || "editor";
    let caps: string[] = data.capabilities || [];
    if (!caps.length && position?.capabilities_json) {
      try {
        caps = JSON.parse(position.capabilities_json);
      } catch {
        caps = [];
      }
    }
    const targetUserId = data.userId || app.user_id;
    if (!targetUserId) {
      throw new Error("Applicant has no account. Ask them to register, then link user id.");
    }
    // Assign role on profile
    await q(`update profiles set role = $2 where user_id = $1`, [targetUserId, role]).catch(
      async () => {
        // profiles may use id
        await q(`update profiles set role = $2 where id = $1`, [targetUserId, role]);
      },
    );
    for (const c of caps) {
      await q(
        `insert into staff_capabilities (id, user_id, capability, granted_by)
         values ($1,$2,$3,$4) on conflict (user_id, capability) do nothing`,
        [crypto.randomUUID(), targetUserId, c, adminId],
      );
    }
    await q(
      `update career_applications set status = 'hired', hired_user_id = $2, admin_note = coalesce($3, admin_note), updated_at = now()
       where id = $1`,
      [app.id, targetUserId, data.adminNote ?? null],
    );
    return {
      ok: true,
      message: `Hired with role "${role}". Desk dashboard tabs follow staff role + capabilities.`,
    };
}

export async function adminGrantCapabilityFn({ data, context }: { data: any; context?: any }) {
    await q(
      `insert into staff_capabilities (id, user_id, capability, granted_by)
       values ($1,$2,$3,$4) on conflict (user_id, capability) do nothing`,
      [crypto.randomUUID(), data.userId, data.capability, (context as any)?.userId || ""],
    );
    return { ok: true };
}

export async function getMyCapabilitiesFn({ context }: { context?: any } = {}) {
    const userId = (context as any)?.userId;
    if (!userId) return { capabilities: [] };
    const rows = await q(`select capability from staff_capabilities where user_id = $1`, [userId]);
    return { capabilities: rows.map((r: any) => r.capability) };
}

/** Scoped dashboard metrics for staff */
export async function getStaffDashboardFn({ context }: { context?: any } = {}) {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required");
    const caps = (
      await q(`select capability from staff_capabilities where user_id = $1`, [userId])
    ).map((r: any) => r.capability);
    const profile = await q1(
      `select role, display_name, handle from profiles where user_id = $1 or id = $1 limit 1`,
      [userId],
    );
    const isAdmin = profile?.role === "admin" || profile?.role === "super_admin";
    const metrics: Record<string, any> = {};

    if (isAdmin || caps.includes("classifieds")) {
      metrics.classifieds = await q1(
        `select
           count(*) filter (where status = 'pending')::int as pending,
           count(*) filter (where status = 'live')::int as live,
           count(*) filter (where status = 'expired')::int as expired
         from classified_listings`,
      ).catch(() => ({ pending: 0, live: 0, expired: 0 }));
    }
    if (isAdmin || caps.includes("predictions")) {
      metrics.predictions = await q1(
        `select
           count(*) filter (where status = 'live')::int as live,
           coalesce(sum(unlocks),0)::int as unlocks,
           coalesce(sum(views),0)::int as views
         from football_predictions`,
      ).catch(() => ({ live: 0, unlocks: 0, views: 0 }));
    }
    if (isAdmin || caps.includes("courses")) {
      metrics.courses = await q1(
        `select count(*) filter (where published)::int as published from courses`,
      ).catch(() => ({ published: 0 }));
      metrics.enrollments = await q1(
        `select count(*)::int as c from course_enrollments`,
      ).catch(() => ({ c: 0 }));
    }
    if (isAdmin || caps.includes("house_ads") || caps.includes("ads_pages")) {
      metrics.ads = await q1(
        `select
           count(*) filter (where status = 'live')::int as live,
           count(*) filter (where status = 'pending')::int as pending,
           coalesce(sum(clicks),0)::int as clicks
         from house_ads`,
      ).catch(() => ({ live: 0, pending: 0, clicks: 0 }));
    }
    if (isAdmin || caps.includes("subscribers")) {
      metrics.subscribers = await q1(
        `select count(*)::int as c from subscribers`,
      ).catch(() =>
        q1(`select count(*)::int as c from newsletter_subscriptions`).catch(() => ({ c: 0 })),
      );
    }
    if (isAdmin || caps.includes("analytics")) {
      metrics.stk = await q1(
        `select
           count(*) filter (where status = 'paid')::int as paid,
           count(*) filter (where status = 'prompted')::int as prompted
         from stk_payment_intents`,
      ).catch(() => ({ paid: 0, prompted: 0 }));
    }

    return {
      profile,
      capabilities: caps,
      metrics,
      deskPath: "/desk",
    };
}

// ─── Payment verification (foreign / non-M-Pesa) ────────────────────────────

export async function submitPaymentVerificationFn({ data, context }: { data: any; context?: any }) {
    const userId = (context as any)?.userId || "";
    const id = crypto.randomUUID();
    await q(
      `insert into payment_verifications
       (id, user_id, feature_key, ref_id, amount_cents, method_code, proof_url, proof_ref, payer_note, country, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending')`,
      [
        id,
        userId,
        data.featureKey,
        data.refId || "",
        data.amountCents,
        data.methodCode,
        data.proofUrl || "",
        data.proofRef || "",
        data.payerNote || "",
        data.country || "",
      ],
    );
    return {
      ok: true,
      id,
      message:
        "Payment submitted for verification. Admin will confirm before access is unlocked. M-Pesa STK usually unlocks automatically when enabled.",
    };
}

export async function adminListPaymentVerificationsFn(_args?: { context?: any }) {
    const rows = await q(
      `select * from payment_verifications order by created_at desc limit 200`,
    );
    return { verifications: rows };
}

export async function adminResolvePaymentVerificationFn({ data, context }: { data: any; context?: any }) {
    const row = await q1(`select * from payment_verifications where id = $1`, [data.id]);
    if (!row) throw new Error("Not found");
    await q(
      `update payment_verifications set status = $2, admin_note = coalesce($3, admin_note), resolved_at = now()
       where id = $1`,
      [data.id, data.status, data.adminNote ?? null],
    );
    if (data.status === "approved") {
      // Fulfill common features
      if (["ad_wallet_deposit", "advertiser_activation"].includes(row.feature_key) && row.ref_id) {
        const { creditAdWallet } = await import("@/lib/news/ad-wallet.server");
        // Keyed by the transaction code, so the same payment cannot be approved twice.
        const code = String(row.proof_ref || "").trim().toUpperCase();
        await creditAdWallet(String(row.ref_id), Number(row.amount_cents || 0), `manual:${code || row.id}`, "Deposit confirmed by admin");
      }
      if (row.feature_key === "predictions" && row.ref_id) {
        await q(
          `insert into prediction_unlocks (id, prediction_id, user_id, amount_cents, payment_method, payment_ref)
           values ($1,$2,$3,$4,$5,$6) on conflict do nothing`,
          [
            crypto.randomUUID(),
            row.ref_id,
            row.user_id,
            row.amount_cents,
            row.method_code,
            row.proof_ref,
          ],
        ).catch(() => null);
      }
      if (row.feature_key === "courses" && row.ref_id) {
        await q(
          `update course_enrollments set access_granted = true, paid_cents = $3, payment_method = $4, payment_ref = $5
           where course_id = $1 and user_id = $2`,
          [row.ref_id, row.user_id, row.amount_cents, row.method_code, row.proof_ref],
        ).catch(() => null);
      }
      if (row.feature_key === "advertiser_activation" && row.ref_id) {
        await q(
          `update advertiser_profiles set activation_paid_at = now(), updated_at = now()
           where user_id = $1 and coalesce(nullif(activation_fee_cents, 0), (select advertiser_deposit_cents from site_settings where id = 1), 0) > 0
         and coalesce(nullif(activation_fee_cents, 0), (select advertiser_deposit_cents from site_settings where id = 1), 0) <= $2 and activation_paid_at is null`,
          [row.ref_id, Number(row.amount_cents || 0)],
        ).catch(() => null);
      }
      if (row.feature_key === "ads" && row.ref_id) {
        await activateAdCampaignPaid(row.ref_id, String(row.method_code || "manual"), String(row.proof_ref || ""));
      }
    }
    return { ok: true };
}

export async function getFeatureAutoPaymentFn({ data }: { data: any }) {
    const row = await q1(`select * from feature_auto_payment where feature_key = $1`, [
      data.featureKey,
    ]);
    return {
      autoConfirmStk: row?.auto_confirm_stk !== false,
      requireVerifyNonMpesa: row?.require_verify_non_mpesa !== false,
      requireVerifyForeign: row?.require_verify_foreign !== false,
      enabled: row?.enabled !== false,
    };
}
